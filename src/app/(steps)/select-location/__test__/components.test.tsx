import { States } from '@/utils/states'
import '@testing-library/jest-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import { useBusinessConfig } from '../../../../lib/react-query/queries/business-config.client'
import { useBusinessLocation } from '../../../../lib/react-query/queries/business-location.client'
import { useLocationStore } from '../../../../lib/zustand/stores/location'
import { LocationList } from '../_components'

// Mocking Zustand store
jest.mock('../../../../lib/zustand/stores/location')

// Mocking `useBusinessLocation` React Query hook
jest.mock('../../../../lib/react-query/queries/business-location.client')

jest.mock('../../../../utils/constant')

jest.mock('../../../../lib/react-query/queries/business-config.client')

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

const mockLocationStore = jest.mocked(useLocationStore)

const mockedBusinessLocation = jest.mocked(useBusinessLocation)

const mockedBusinessConfig = jest.mocked(useBusinessConfig)

const mockConfigData = {
    isLoading: false,
    error: null,
    data: {
        feature: {
            locationCollapsible: null,
            filterServices: true,
        },
        businessId: '',
        businessName: '',
        businessApiKey: '',
        businessSecretKey: '',
    },
}

describe('LocationList Component', () => {
    // Reset mocks before each test
    beforeEach(() => {
        jest.clearAllMocks()
        mockedBusinessConfig.mockImplementation(() => mockConfigData)
    })

    // Test Loading State
    test('renders loading skeleton', () => {
        mockedBusinessLocation.mockImplementation(() => ({
            data: undefined,
            error: null,
            isLoading: true,
            hasNextPage: false,
        }))

        render(<LocationList />)

        // Checking if loading skeleton is displayed
        expect(screen.getByTestId('location-list-skeleton')).toBeInTheDocument()
    })

    // Test Error State
    test('renders error message', () => {
        mockedBusinessLocation.mockImplementation(() => ({
            data: undefined,
            error: new Error('Error fetching locations'),
            isLoading: false,
            hasNextPage: false,
        }))

        render(<LocationList />)

        // Checking if the error message is rendered
        expect(screen.getByText('Error')).toBeInTheDocument()
    })

    // Test Empty Data State
    test('renders no data available message', () => {
        mockedBusinessLocation.mockImplementation(() => ({
            data: {
                tz: 'America/Los_Angeles',
                locations: [],
            },
            error: null,
            isLoading: false,
            hasNextPage: false,
        }))

        render(<LocationList />)

        // Checking if "No Data Available" message is rendered
        expect(screen.getByText('Oops! No Data Available')).toBeInTheDocument()
    })

    // Test Location List Rendering (With Data)
    test('renders location list correctly', () => {
        const mockData = {
            tz: 'America/Los_Angeles',
            locations: [
                {
                    id: '1',
                    name: 'Location 1',
                    address: {
                        line1: '123 Main St',
                        city: 'City A',
                        state: 'State A',
                        zip: '12345',
                    },
                    phoneNumber: '+19824445563',
                    tz: 'America/New_York',
                },
                {
                    id: '2',
                    name: 'Location 2',
                    address: {
                        line1: '456 Elm St',
                        city: 'City B',
                        state: 'State B',
                        zip: '67890',
                    },
                    phoneNumber: '+19824445563',
                    tz: 'America/New_York',
                },
            ],
        }

        mockedBusinessLocation.mockImplementation(() => ({
            data: mockData,
            error: null,
            isLoading: false,
            hasNextPage: false,
        }))

        // Mocking Zustand store behavior
        mockLocationStore.mockImplementation(() => ({
            locationId: '1',
            setLocation: jest.fn(),
            unsetLocation: jest.fn(),
        }))

        render(<LocationList />)

        // Check if location names are rendered
        mockData.locations.forEach((location) => {
            expect(screen.getByText(location.name)).toBeInTheDocument()
            expect(
                screen.getByText(
                    `${location.address.line1}, ${location.address.city}, ${location.address.state}, ${location.address.zip}`
                )
            ).toBeInTheDocument()
        })
    })

    // Test Interaction (Location Selection)
    describe('should select and unselect location on click', () => {
        const mockData = {
            tz: 'America/Los_Angeles',
            locations: [
                {
                    id: '1',
                    name: 'Location 1',
                    address: {
                        line1: '123 Main St',
                        city: 'City A',
                        state: 'State A',
                        zip: '12345',
                    },
                    phoneNumber: '+19824445563',
                    tz: 'America/New_York',
                },
                {
                    id: '2',
                    name: 'Location 2',
                    address: {
                        line1: '456 Elm St',
                        city: 'City B',
                        state: 'State B',
                        zip: '67890',
                    },
                    phoneNumber: '+19824445563',
                    tz: 'America/New_York',
                },
            ],
        }

        const mockSetLocation = jest.fn()
        const mockUnsetLocation = jest.fn()

        mockedBusinessLocation.mockImplementation(() => ({
            data: mockData,
            error: null,
            isLoading: false,
            hasNextPage: false,
        }))

        test('should select on click', () => {
            // Mock Zustand store's set and unset location actions
            mockLocationStore.mockImplementation(() => ({
                locationId: '',
                setLocation: mockSetLocation,
                unsetLocation: mockUnsetLocation,
            }))

            render(<LocationList />)

            // Click on the first location
            fireEvent.click(screen.getByText('Location 1'))

            // Check if the setLocation function was called
            expect(mockSetLocation).toHaveBeenCalledWith(
                '1',
                'Location 1',
                '123 Main St, City A, State A, 12345',
                '+19824445563',
                'America/New_York'
            )
        })

        test('should unselect on click', () => {
            // Mock Zustand store's set and unset location actions
            mockLocationStore.mockImplementation(() => ({
                locationId: '1',
                setLocation: mockSetLocation,
                unsetLocation: mockUnsetLocation,
            }))

            render(<LocationList />)

            // Click on the same location again to unselect
            fireEvent.click(screen.getByText('Location 1'))

            // Check if unsetLocation function was called
            expect(mockUnsetLocation).toHaveBeenCalled()
        })
    })

    // Test Accordion with Region Aggregation (Collapsible Key)
    describe('renders locations grouped by state when collapsible key is "state"', () => {
        // Reset mocks before each test
        beforeEach(() => {
            jest.resetAllMocks()
            mockedBusinessConfig.mockImplementation(() => ({
                ...mockConfigData,
                data: {
                    ...mockConfigData.data,
                    feature: {
                        locationCollapsible: 'state',
                    },
                },
            }))
            const mockData = {
                tz: 'America/Los_Angeles',
                locations: [
                    {
                        id: '1',
                        name: 'Location 1',
                        address: { state: 'CA' },
                    },
                    {
                        id: '2',
                        name: 'Location 2',
                        address: { state: 'NY' },
                    },
                    {
                        id: '3',
                        name: 'Location 3',
                        address: { state: 'CA' },
                    },
                ],
            }

            mockedBusinessLocation.mockImplementation(() => ({
                data: mockData,
                error: null,
                isLoading: false,
                hasNextPage: false,
            }))

            mockLocationStore.mockImplementation(() => ({
                locationId: '',
                setLocation: jest.fn(),
                unsetLocation: jest.fn(),
            }))
        })

        test('should only show state names', () => {
            render(<LocationList />)

            // Check if accordion groups are created for different states
            expect(screen.getByText(States['CA'])).toBeInTheDocument()
            expect(screen.getByText(States['NY'])).toBeInTheDocument()

            // Location should be hidden from start
            expect(screen.queryByText('Location 1')).toBeNull()
            expect(screen.queryByText('Location 2')).toBeNull()
            expect(screen.queryByText('Location 3')).toBeNull()
        })

        test('should open accordian and display relevant location', () => {
            render(<LocationList />)

            // Check if accordion groups are created for different states
            expect(screen.getByText(States['CA'])).toBeInTheDocument()
            expect(screen.getByText(States['NY'])).toBeInTheDocument()

            // Location should be hidden from start
            expect(screen.queryByText('Location 1')).toBeNull()
            expect(screen.queryByText('Location 2')).toBeNull()
            expect(screen.queryByText('Location 3')).toBeNull()

            // open accordian for CA
            fireEvent.click(screen.getByText(States['CA']))

            // only locations with CA state should be in the document
            expect(screen.queryByText('Location 1')).toBeInTheDocument()
            expect(screen.queryByText('Location 2')).toBeNull()
            expect(screen.queryByText('Location 3')).toBeInTheDocument()
        })
    })
})
