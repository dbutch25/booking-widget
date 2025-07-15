import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import { useAddCartSelectedGiftCardItem } from '../../../../lib/react-query/mutations/cart'
import { useBusinessConfig } from '../../../../lib/react-query/queries/business-config.client'
import { useCartStore } from '../../../../lib/zustand/stores/cart'
import { AmountSelection } from '../amount-selection/_components'

jest.mock('../../../../lib/react-query/mutations/cart', () => ({
    useAddCartSelectedGiftCardItem: jest.fn(),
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

jest.mock('../../../../lib/react-query/queries/business-config.client')

jest.mock('next/navigation', () => ({
    useRouter: jest.fn(),
    useParams: jest.fn(),
}))

jest.mock('../../../../lib/zustand/stores/cart', () => ({
    useCartStore: jest.fn(),
}))

const mockedBusinessConfig = jest.mocked(useBusinessConfig)

jest.mock('next/image', () => ({
    __esModule: true,
    default: ({ src, alt, ...rest }: { src: string; alt?: string }) => {
        return <img src={src} alt={alt ?? 'image'} {...rest} />
    },
}))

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

const mockAddItem = jest.fn()

const mockGiftCardItem = {
    id: 'gc-123',
    categoryType: 'GIFT_CARD',
    giftCardMin: 500,
    giftCardMax: 10000,
    allowCustomAmounts: true,
    pricePresets: [1000, 2000, 3000],
}

describe('Gift card design component', () => {
    beforeEach(() => {
        jest.clearAllMocks()

        mockedBusinessConfig.mockImplementation(() => mockConfigData)

        // mock cart store
        ;(useCartStore as unknown as jest.Mock).mockReturnValue({
            giftCardDesign: {
                backgroundColor: '#ffffff',
                foregroundText: '#111111',
                image: null,
            },
            giftCardAmount: 100,
            updateGiftCardAmount: jest.fn(),
            availableItems: [mockGiftCardItem],
            cartId: 'cart-1',
        })
        ;(useAddCartSelectedGiftCardItem as jest.Mock).mockReturnValue({
            addCartSelectedGiftCardItem: mockAddItem,
        })
    })

    it('renders preset buttons and custom input', () => {
        render(<AmountSelection />)

        // Preset buttons
        expect(screen.getByText('$10')).toBeInTheDocument()
        expect(screen.getByText('$20')).toBeInTheDocument()
        expect(screen.getByText('$30')).toBeInTheDocument()

        // Custom amount input
        expect(screen.getByLabelText('Custom Amount')).toBeInTheDocument()
    })

    it('shows "Coming Soon" if no gift card item exists', () => {
        ;(useCartStore as unknown as jest.Mock).mockImplementation((selector) =>
            selector({
                giftCardAmount: 0,
                updateGiftCardAmount: jest.fn(),
                availableItems: [],
                cartId: 'cart-1',
            })
        )

        render(<AmountSelection />)

        expect(screen.getByText('Coming Soon')).toBeInTheDocument()
    })
})
