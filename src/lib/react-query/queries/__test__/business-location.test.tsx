import { BusinessLocationsQuery } from '@/lib/graphql/types'
import { InfiniteData, useInfiniteQuery } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { getQueryClient } from '../..'
import { ReactQueryProvider } from '../../provider'
import { ServerActionResponse } from '../../types'
import {
    businessLocationOptions,
    businessLocationTransformer,
} from '../business-location'
import { getBusinessLocationAction } from '../business-location.action'
import { useBusinessLocation } from '../business-location.client'

jest.mock('../business-config.client', () => {
    return {
        useBusinessConfig: () => ({
            isLoading: false,
            error: null,
            data: {
                theme: {
                    primary: '',
                    secondary: '',
                },
                feature: {
                    locationCollapsible: null,
                    filterServices: true,
                },
                businessId: 'myoDetox',
                businessName: 'myoDetox',
                logoSrc: '',
            },
        }),
    }
})

//Mock urqlClient.query method
jest.mock('../../../urql')

jest.mock('../business-location.action', () => ({
    getBusinessLocationAction: jest.fn(),
}))

jest.mock('react', () => {
    const testCache = <T extends (...args: Array<unknown>) => unknown>(
        func: T
    ) => func
    const originalModule = jest.requireActual('react')
    return {
        ...originalModule,
        cache: testCache,
    }
})

jest.mock('next/navigation', () => {
    const originalModule = jest.requireActual('next/navigation')
    return {
        ...originalModule,
        useRouter: jest.fn(),
    }
})

const DUMMY_RESPONSE = [
    {
        ok: true,
        data: {
            business: {
                locations: {
                    edges: [
                        {
                            node: {
                                address: {
                                    city: 'Bryn Mawr',
                                    line1: '925 West Lancaster Ave',
                                    line2: 'Suite 115',
                                    province: null,
                                    state: 'PA',
                                    zip: '19010',
                                },
                                id: 'urn:blvd:Location:a944a1ce-ad5f-4526-9e83-cef2d6f3d464',
                                name: 'Santa Monica',
                            },
                        },
                        {
                            node: {
                                address: {
                                    city: 'Bryn Mawr',
                                    line1: '925 West Lancaster Ave',
                                    line2: 'Suite 117',
                                    province: null,
                                    state: 'PA',
                                    zip: '19010',
                                },
                                id: 'urn:blvd:Location:b848e8f9-1d3d-4d90-8bdd-2b9516c52f75',
                                name: 'Dev Bryn Mawr',
                            },
                        },
                        {
                            node: {
                                address: {
                                    city: 'Brooklyn',
                                    line1: '166 Smith St',
                                    line2: null,
                                    province: null,
                                    state: 'NY',
                                    zip: '11201',
                                },
                                id: 'urn:blvd:Location:3bf3c550-4578-4860-ad40-03e1e8297217',
                                name: 'Dev Cobble Hill',
                            },
                        },
                        {
                            node: {
                                address: {
                                    city: 'Brooklyn',
                                    line1: '441 Glen Cove Road',
                                    line2: null,
                                    province: null,
                                    state: 'NY',
                                    zip: '11577',
                                },
                                id: 'urn:blvd:Location:d91e3caf-a29a-42b2-8de5-c75a91f552b1',
                                name: 'Dev Roslyn',
                            },
                        },
                    ],
                    pageInfo: {
                        endCursor: 'YXJyYXljb25uZWN0aW9uOjM=',
                        hasNextPage: false,
                    },
                },
                tz: 'America/Los_Angeles',
                onlineGiftCardSettings: {
                    __typename: 'OnlineGiftCardSettings',
                    giftCardDesigns: [
                        {
                            id: 'bfc7b70a-441c-485b-99b9-55b229f2052c',
                            design: {
                                __typename: 'GiftCardDesign',
                                backgroundColor: '#FFFFFF',
                                foregroundText: null,
                                id: '7844aa76-aee5-4c95-8e17-32f440733670',
                                image: null,
                                name: 'Logo White Background',
                            },
                            selected: true,
                        },
                    ],
                },
            },
        },
    },
]

const DUMMY_MULTIPAGE_RESPONSE = [
    {
        ok: true,
        data: {
            business: {
                locations: {
                    edges: [
                        {
                            node: {
                                address: {
                                    city: 'Bryn Mawr',
                                    line1: '925 West Lancaster Ave',
                                    line2: 'Suite 115',
                                    province: null,
                                    state: 'PA',
                                    zip: '19010',
                                },
                                id: 'urn:blvd:Location:a944a1ce-ad5f-4526-9e83-cef2d6f3d464',
                                name: 'Santa Monica',
                            },
                        },
                        {
                            node: {
                                address: {
                                    city: 'Bryn Mawr',
                                    line1: '925 West Lancaster Ave',
                                    line2: 'Suite 117',
                                    province: null,
                                    state: 'PA',
                                    zip: '19010',
                                },
                                id: 'urn:blvd:Location:b848e8f9-1d3d-4d90-8bdd-2b9516c52f75',
                                name: 'Dev Bryn Mawr',
                            },
                        },
                    ],
                    pageInfo: {
                        endCursor: 'YXJyYXljb25uZWN0aW9uOjM=',
                        hasNextPage: true,
                    },
                },
                tz: 'America/Los_Angeles',
                onlineGiftCardSettings: {
                    __typename: 'OnlineGiftCardSettings',
                    giftCardDesigns: [
                        {
                            id: 'bfc7b70a-441c-485b-99b9-55b229f2052c',
                            design: {
                                __typename: 'GiftCardDesign',
                                backgroundColor: '#FFFFFF',
                                foregroundText: null,
                                id: '7844aa76-aee5-4c95-8e17-32f440733670',
                                image: null,
                                name: 'Logo White Background',
                            },
                            selected: true,
                        },
                    ],
                },
            },
        },
    },
    {
        ok: true,
        data: {
            business: {
                locations: {
                    edges: [
                        {
                            node: {
                                address: {
                                    city: 'Brooklyn',
                                    line1: '166 Smith St',
                                    line2: null,
                                    province: null,
                                    state: 'NY',
                                    zip: '11201',
                                },
                                id: 'urn:blvd:Location:3bf3c550-4578-4860-ad40-03e1e8297217',
                                name: 'Dev Cobble Hill',
                            },
                        },
                        {
                            node: {
                                address: {
                                    city: 'Brooklyn',
                                    line1: '441 Glen Cove Road',
                                    line2: null,
                                    province: null,
                                    state: 'NY',
                                    zip: '11577',
                                },
                                id: 'urn:blvd:Location:d91e3caf-a29a-42b2-8de5-c75a91f552b1',
                                name: 'Dev Roslyn',
                            },
                        },
                    ],
                    pageInfo: {
                        endCursor: 'YXJyYXljb25uZWN0aW9uOjM=',
                        hasNextPage: false,
                    },
                },
                tz: 'America/Los_Angeles',
                onlineGiftCardSettings: {
                    __typename: 'OnlineGiftCardSettings',
                    giftCardDesigns: [],
                },
            },
        },
    },
]

const DUMMY_RESPONSE_TRANSFORMED = {
    tz: 'America/Los_Angeles',
    locations: [
        {
            id: 'urn:blvd:Location:a944a1ce-ad5f-4526-9e83-cef2d6f3d464',
            name: 'Santa Monica',
            address: {
                city: 'Bryn Mawr',
                line1: '925 West Lancaster Ave',
                line2: 'Suite 115',
                province: null,
                state: 'PA',
                zip: '19010',
            },
        },
        {
            id: 'urn:blvd:Location:b848e8f9-1d3d-4d90-8bdd-2b9516c52f75',
            name: 'Dev Bryn Mawr',
            address: {
                city: 'Bryn Mawr',
                line1: '925 West Lancaster Ave',
                line2: 'Suite 117',
                province: null,
                state: 'PA',
                zip: '19010',
            },
        },
        {
            id: 'urn:blvd:Location:3bf3c550-4578-4860-ad40-03e1e8297217',
            name: 'Dev Cobble Hill',
            address: {
                city: 'Brooklyn',
                line1: '166 Smith St',
                line2: null,
                province: null,
                state: 'NY',
                zip: '11201',
            },
        },
        {
            id: 'urn:blvd:Location:d91e3caf-a29a-42b2-8de5-c75a91f552b1',
            name: 'Dev Roslyn',
            address: {
                city: 'Brooklyn',
                line1: '441 Glen Cove Road',
                line2: null,
                province: null,
                state: 'NY',
                zip: '11577',
            },
        },
    ],
    onlineGiftCardSettings: [
        {
            id: 'bfc7b70a-441c-485b-99b9-55b229f2052c',
            design: {
                __typename: 'GiftCardDesign',
                backgroundColor: '#FFFFFF',
                foregroundText: null,
                id: '7844aa76-aee5-4c95-8e17-32f440733670',
                image: null,
                name: 'Logo White Background',
            },
            selected: true,
        },
    ],
}

describe('businessLocationTransformer', () => {
    test('should return an empty array when data is an empty list', () => {
        const result = businessLocationTransformer({
            pages: [],
            pageParams: [],
        })
        expect(result).toEqual({
            locations: [],
            tz: 'America/Los_Angeles',
            onlineGiftCardSettings: [],
        })
    })

    test('should correctly transform data when business and locations exist', () => {
        const input = {
            pages: DUMMY_RESPONSE,
            pageParams: [],
        }

        const result = businessLocationTransformer(
            input as InfiniteData<
                ServerActionResponse<BusinessLocationsQuery | undefined>,
                string
            >
        )
        expect(result).toEqual(DUMMY_RESPONSE_TRANSFORMED)
    })

    test('should ignore invalid nodes and return empty for missing node fields', () => {
        const result = businessLocationTransformer({
            pageParams: [],
            pages: [
                {
                    ok: true,
                    data: {
                        business: {
                            locations: {
                                pageInfo: {
                                    hasNextPage: false,
                                },
                                edges: [{}],
                            },
                            tz: 'America/Los_Angeles',
                            onlineGiftCardSettings: {
                                giftCardDesigns: [],
                            },
                        },
                    },
                },
            ],
        })
        expect(result).toEqual({
            locations: [],
            tz: 'America/Los_Angeles',
            onlineGiftCardSettings: [],
        })
    })

    test('should handle multiple pages of data', () => {
        const input = {
            pages: DUMMY_MULTIPAGE_RESPONSE,
            pageParams: [],
        }

        const result = businessLocationTransformer(
            input as InfiniteData<
                ServerActionResponse<BusinessLocationsQuery | undefined>,
                string
            >
        )

        expect(result).toEqual(DUMMY_RESPONSE_TRANSFORMED)
    })
})

describe('businessLocationOptions', () => {
    beforeEach(() => {
        jest.resetAllMocks()
        getQueryClient().clear()
    })

    test('should fetch data and return transformed locations', async () => {
        ;(getBusinessLocationAction as jest.Mock).mockReturnValue(
            DUMMY_RESPONSE[0]
        )

        const { result } = renderHook(
            () => useInfiniteQuery(businessLocationOptions()),
            {
                wrapper: ReactQueryProvider,
            }
        )

        // Initially true
        expect(result.current.isLoading).toBeTruthy()

        await waitFor(() => {
            // Wait for this to be false
            expect(result.current.isLoading).toBeFalsy()
        })

        // check response against transformed response
        expect(result.current.data).toEqual(DUMMY_RESPONSE_TRANSFORMED)
    })

    test('useBusinessLocation hook', async () => {
        // First mock has nextPage as true, calling the query again
        // Second mock has nextPage as false the query ends here
        ;(getBusinessLocationAction as jest.Mock)
            .mockReturnValueOnce(DUMMY_MULTIPAGE_RESPONSE[0])
            .mockReturnValueOnce(DUMMY_MULTIPAGE_RESPONSE[1])
        const { result } = renderHook(() => useBusinessLocation(), {
            wrapper: ReactQueryProvider,
        })

        await waitFor(() => {
            // Wait for hasNextPage and isLoading to be false, thats when
            // all the values have been fetched
            expect(result.current.hasNextPage).toBeFalsy()
            expect(result.current.isLoading).toBeFalsy()
        })

        // check response against transformed response
        expect(result.current.data).toEqual(DUMMY_RESPONSE_TRANSFORMED)
    })
})
