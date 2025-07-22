import { BusinessLocationsQuery } from '@/lib/graphql/types'
import { InfiniteData, infiniteQueryOptions } from '@tanstack/react-query'
import { ServerActionResponse } from '../types'
import { getBusinessLocationAction } from './business-location.action'

const DEFAULT_TIMEZONE = 'America/Los_Angeles'

export const businessLocationTransformer = ({
    pages: response,
}: InfiniteData<
    ServerActionResponse<BusinessLocationsQuery | undefined>,
    string
>) => {
    if (!response) {
        return {
            tz: DEFAULT_TIMEZONE,
            locations: [],
            onlineGiftCardSettings: [],
        }
    }

    let timeZone = DEFAULT_TIMEZONE

    const onlineGiftCardSettings = response.flatMap((entry) => {
        if (!entry.ok) {
            return []
        }

        if (entry.data?.business?.onlineGiftCardSettings?.giftCardDesigns) {
            return entry.data.business.onlineGiftCardSettings.giftCardDesigns.flatMap(
                (edge) => {
                    if (edge) {
                        return {
                            id: edge.id,
                            design: edge.design,
                            selected: edge.selected,
                        }
                    }
                    return []
                }
            )
        }
    })

    const locations = response.flatMap((entry) => {
        if (!entry.ok) {
            return []
        }
        if (entry.data?.business?.tz) {
            timeZone = entry.data.business.tz
        }

        if (entry.data?.business?.locations?.edges) {
            return entry.data.business.locations.edges.flatMap((edge) => {
                if (edge?.node) {
                    return {
                        id: edge.node.id,
                        name: edge.node.name,
                        address: edge.node.address,
                        phoneNumber: edge.node.phoneNumber,
                        tz: edge.node.tz,
                    }
                }
                return []
            })
        }
        return []
    })

    return { tz: timeZone, locations, onlineGiftCardSettings }
}

export type BusinessLocationData = ReturnType<
    typeof businessLocationTransformer
>['locations'][number]

export const businessLocationOptions = () =>
    infiniteQueryOptions({
        queryKey: ['all-business-location'],
        queryFn: ({ pageParam }) => getBusinessLocationAction(pageParam),
        initialPageParam: '',
        getNextPageParam: (lastPage) => {
            if (
                lastPage.ok &&
                lastPage.data?.business?.locations?.pageInfo.hasNextPage &&
                lastPage.data?.business.locations.pageInfo.endCursor
            ) {
                return lastPage.data.business.locations.pageInfo.endCursor
            }
            return null
        },
        select: businessLocationTransformer,
        staleTime: 15 * 60 * 1000, // 15 minutes: necessary due to infinite query
    })
