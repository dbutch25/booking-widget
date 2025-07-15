import { ReactQueryProvider } from '@/lib/react-query/provider'
import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import { CategoryType } from '../../../../lib/graphql/types'
import { useBusinessConfig } from '../../../../lib/react-query/queries/business-config.client'
import { useGlobalStore } from '../../../../lib/zustand/stores/global'
import { CategoryItemCard, CategoryTypeSwitch } from '../_components'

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
        logoSrc: '',
        businessSecretKey: '',
    },
}

// Mock Zustand global store
jest.mock('../../../../lib/zustand/stores/global', () => ({
    useGlobalStore: jest.fn(),
}))

jest.mock(
    '../../../../lib/react-query/queries/business-location.client',
    () => ({
        useBusinessLocation: jest.fn(),
    })
)

jest.mock('../../../../lib/react-query/queries/business-config.client')

const mockedBusinessConfig = jest.mocked(useBusinessConfig)

describe('CategoryTypeSwitch', () => {
    beforeEach(() => {
        mockedBusinessConfig.mockReturnValue(mockConfigData)
    })

    it('renders ServiceList when categoryType is Service', () => {
        ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
            categoryType: CategoryType.Service,
        })

        render(
            <ReactQueryProvider>
                <CategoryTypeSwitch />
            </ReactQueryProvider>
        )

        expect(screen.getByText('Select Session Type')).toBeInTheDocument()
    })

    it('renders MembershipList with Membership heading when categoryType is MembershipPlan', () => {
        ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
            categoryType: CategoryType.MembershipPlan,
        })

        render(
            <ReactQueryProvider>
                <CategoryTypeSwitch />
            </ReactQueryProvider>
        )

        expect(screen.getByText('Select a Membership')).toBeInTheDocument()
    })

    it('renders MembershipList with Package heading when categoryType is Package', () => {
        ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
            categoryType: CategoryType.Package,
        })

        render(
            <ReactQueryProvider>
                <CategoryTypeSwitch />
            </ReactQueryProvider>
        )

        expect(screen.getByText('Buy a Package')).toBeInTheDocument()
    })

    it('renders fallback message for unrecognized category type', () => {
        ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
            categoryType: 'UNKNOWN',
        })

        render(
            <ReactQueryProvider>
                <CategoryTypeSwitch />
            </ReactQueryProvider>
        )

        expect(screen.getByText('Not Implemented')).toBeInTheDocument()
    })
})

describe('CategoryItemCard', () => {
    it('renders name, price, and description safely', () => {
        render(
            <ReactQueryProvider>
                <CategoryItemCard
                    name="First Service"
                    price={12500}
                    duration={90}
                    description="Relieves tension"
                />
            </ReactQueryProvider>
        )

        expect(screen.getByText('First Service')).toBeInTheDocument()
        expect(screen.getByText('$125.00')).toBeInTheDocument()
        expect(screen.getByText('90 min')).toBeInTheDocument()
        expect(screen.getByText('Relieves tension')).toBeInTheDocument()
    })

    it('does not render duration if not provided', () => {
        render(
            <ReactQueryProvider>
                <CategoryItemCard
                    name="Facial"
                    price={90}
                    description="Great for skin hydration."
                />
            </ReactQueryProvider>
        )

        expect(screen.queryByText(/min/)).not.toBeInTheDocument()
    })
})
