import { CategoryType } from '@/lib/graphql/types'
import { ReactQueryProvider } from '@/lib/react-query/provider'
import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import { useBusinessConfig } from '../../../../lib/react-query/queries/business-config.client'
import { useBusinessLocation } from '../../../../lib/react-query/queries/business-location.client'
import { useCartStore } from '../../../../lib/zustand/stores/cart'
import { useGlobalStore } from '../../../../lib/zustand/stores/global'
import { useLocationStore } from '../../../../lib/zustand/stores/location'
import { Confirmation } from '../_components'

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

jest.mock('../../../../lib/react-query/queries/business-config.client')

// Mock the useRouter hook
jest.mock('next/navigation', () => ({
    useRouter: jest.fn(),
    useParams: jest.fn(),
    usePathname: jest.fn(),
}))

jest.mock('../../../../lib/zustand/stores/global', () => ({
    useGlobalStore: jest.fn(),
}))

jest.mock('../../../../lib/zustand/stores/cart', () => ({
    useCartStore: jest.fn(),
}))

jest.mock('../../../../lib/zustand/stores/location', () => ({
    useLocationStore: jest.fn(),
}))

jest.mock(
    '../../../../lib/react-query/queries/business-location.client',
    () => ({
        useBusinessLocation: jest.fn(),
    })
)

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
        businessSecretKey: '',
        businessApiKey: '',
        logoSrc: '',
    },
}

describe('Confirmation screen', () => {
    const mockUseGlobalStore = {
        serviceCategory: CategoryType.Service,
        setIsNavigating: () => {},
    }
    const mockUseLocationStore = {
        locationId: null,
    }

    beforeEach(() => {
        jest.clearAllMocks()

        mockedBusinessConfig.mockImplementation(() => mockConfigData)

        // mock global store
        ;(useGlobalStore as unknown as jest.Mock).mockReturnValue(
            mockUseGlobalStore
        )

        // mock cart store
        ;(useCartStore as unknown as jest.Mock).mockReturnValue({
            selectedDate: new Date('2025-04-10'),
            selectedTime: { time: '2025-04-10T15:00:00Z' },
        })

        // mock business location
        ;(useBusinessLocation as unknown as jest.Mock).mockReturnValue({
            tz: 'America/Los_Angeles',
            locations: [],
        })
        ;(useLocationStore as unknown as jest.Mock).mockReturnValue(
            mockUseLocationStore
        )
    })

    it('renders confirmation screen', () => {
        render(
            <ReactQueryProvider>
                <Confirmation />
            </ReactQueryProvider>
        )

        expect(screen.getByText('Session Confirmed')).toBeInTheDocument()
    })
})
