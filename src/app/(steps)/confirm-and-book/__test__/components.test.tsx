import { ReactQueryProvider } from '@/lib/react-query/provider'
import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import { CategoryType } from '../../../../lib/graphql/types'
import { useBusinessConfig } from '../../../../lib/react-query/queries/business-config.client'
import { useBusinessLocation } from '../../../../lib/react-query/queries/business-location.client'
import { useCartStore } from '../../../../lib/zustand/stores/cart'
import { useGlobalStore } from '../../../../lib/zustand/stores/global'
import { BookingDetails, Payment } from '../_components'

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

jest.mock(
    '../../../../lib/react-query/queries/business-location.client',
    () => ({
        useBusinessLocation: jest.fn(),
    })
)

jest.mock('../../../../lib/react-query/queries/business-config.client')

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

describe('Confirm and Book', () => {
    const mockUseGlobalStore = {
        serviceCategory: CategoryType.GiftCard,
        setIsNavigating: () => {},
        currentStep: 'confirm-and-book',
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
            giftEmailFulfillment: {
                senderName: 'Alice',
                recipientName: 'Bob',
                recipientEmail: 'bob@example.com',
                deliveryDate: '2025-04-12T00:00:00Z',
                messageFromSender: 'Enjoy your gift!',
            },
            paymentMethods: [
                {
                    id: 'card1',
                    __typename: 'CartItemCardPaymentMethod',
                    cardBrand: 'Visa',
                    cardLast4: '4242',
                    cardExpMonth: 12,
                    cardExpYear: 2025,
                },
            ],
            summary: {
                subtotal: 10000,
                discountAmount: 1000,
                taxAmount: 500,
                total: 9500,
            },
            offers: [{ id: 'offer-1', code: 'SAVE10' }],
        })

        // mock business location
        ;(useBusinessLocation as unknown as jest.Mock).mockReturnValue({
            tz: 'America/Los_Angeles',
            locations: [],
        })
    })

    it('renders booking details with correct data', () => {
        mockUseGlobalStore.serviceCategory = CategoryType.GiftCard

        render(
            <ReactQueryProvider>
                <BookingDetails />
            </ReactQueryProvider>
        )

        expect(screen.getByText(/Review & Purchase/i)).toBeInTheDocument()
        expect(screen.getByText('Order Details')).toBeInTheDocument()
    })

    it('displays promo codes and pricing correctly', () => {
        render(
            <ReactQueryProvider>
                <BookingDetails />
            </ReactQueryProvider>
        )

        expect(screen.getByText(/Promo: SAVE10/i)).toBeInTheDocument()
        expect(screen.getByText(/-\$10\.00/)).toBeInTheDocument()
        expect(screen.getByText(/Subtotal/)).toBeInTheDocument()
        expect(screen.getByText(/\$100\.00/)).toBeInTheDocument()
        expect(screen.getByText(/Tax/)).toBeInTheDocument()
        expect(screen.getByText(/\$5\.00/)).toBeInTheDocument()
        expect(screen.getByText(/Total/)).toBeInTheDocument()
        expect(screen.getByText(/\$95\.00/)).toBeInTheDocument()
    })

    it('renders add new payment button', () => {
        render(
            <ReactQueryProvider>
                <Payment />
            </ReactQueryProvider>
        )
        expect(screen.getByText(/Add new payment method/)).toBeInTheDocument()
    })
})
