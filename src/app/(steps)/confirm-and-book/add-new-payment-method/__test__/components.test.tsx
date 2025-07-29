import { ReactQueryProvider } from '@/lib/react-query/provider'
import '@testing-library/jest-dom'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useTokenizeCreditCard } from '../../../../../lib/react-query/mutations/cart'
import { useBusinessConfig } from '../../../../../lib/react-query/queries/business-config.client'
import { AddNewPaymentMethodForm } from '../_components'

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

jest.mock('../../../../../lib/react-query/queries/business-config.client')

jest.mock('next/navigation', () => ({
    useRouter: jest.fn(),
    useParams: jest.fn(),
}))

jest.mock('../../../../../lib/react-query/mutations/cart', () => ({
    useTokenizeCreditCard: jest.fn(),
}))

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

describe('Add new payment method', () => {
    const tokenizeCreditCardMock = jest.fn()
    beforeEach(() => {
        jest.clearAllMocks()

        mockedBusinessConfig.mockImplementation(() => mockConfigData)
        ;(useTokenizeCreditCard as jest.Mock).mockReturnValue({
            tokenizeCreditCard: tokenizeCreditCardMock,
        })
    })

    it('renders component', () => {
        render(
            <ReactQueryProvider>
                <AddNewPaymentMethodForm />
            </ReactQueryProvider>
        )

        expect(screen.getByText('Add Payment Method')).toBeInTheDocument()
    })

    it('renders all input fields', () => {
        render(
            <ReactQueryProvider>
                <AddNewPaymentMethodForm />
            </ReactQueryProvider>
        )

        expect(screen.getByLabelText('Name on Card')).toBeInTheDocument()
        expect(screen.getByLabelText('Credit Card Number')).toBeInTheDocument()
        expect(screen.getByLabelText('Expiration')).toBeInTheDocument()
        expect(screen.getByLabelText('Security Code')).toBeInTheDocument()
        expect(screen.getByLabelText('Postal Code')).toBeInTheDocument()
        expect(
            screen.getByRole('button', { name: /save/i })
        ).toBeInTheDocument()
    })

    it('shows validation errors on submit with empty fields', async () => {
        render(
            <ReactQueryProvider>
                <AddNewPaymentMethodForm />
            </ReactQueryProvider>
        )
        fireEvent.click(screen.getByRole('button', { name: /save/i }))

        await waitFor(() => {
            expect(
                screen.getByText('Please enter valid name')
            ).toBeInTheDocument()
            expect(
                screen.getByText('Please enter a valid credit card number')
            ).toBeInTheDocument()
            expect(
                screen.getByText('Please enter a valid card expiration')
            ).toBeInTheDocument()
            expect(
                screen.getByText('Please enter a valid security code')
            ).toBeInTheDocument()
            expect(
                screen.getByText('Please enter a valid postal code')
            ).toBeInTheDocument()
        })
    })

    it('submits form when valid', async () => {
        render(
            <ReactQueryProvider>
                <AddNewPaymentMethodForm />
            </ReactQueryProvider>
        )

        fireEvent.input(screen.getByLabelText('Name on Card'), {
            target: { value: 'Jane Doe' },
        })
        fireEvent.input(screen.getByLabelText('Credit Card Number'), {
            target: { value: '4111 1111 1111 1111' },
        })
        fireEvent.input(screen.getByLabelText('Expiration'), {
            target: { value: '12/25' },
        })
        fireEvent.input(screen.getByLabelText('Security Code'), {
            target: { value: '123' },
        })
        fireEvent.input(screen.getByLabelText('Postal Code'), {
            target: { value: '12345' },
        })

        fireEvent.click(screen.getByRole('button', { name: /save/i }))

        await waitFor(() => {
            expect(tokenizeCreditCardMock).toHaveBeenCalledWith({
                name: 'Jane Doe',
                cardNumber: '4111 1111 1111 1111',
                expiration: '12/25',
                securityCode: '123',
                postalCode: '12345',
            })
        })
    })

    it('validates AMEX card has 4-digit security code', async () => {
        render(
            <ReactQueryProvider>
                <AddNewPaymentMethodForm />
            </ReactQueryProvider>
        )

        fireEvent.input(screen.getByLabelText('Name on Card'), {
            target: { value: 'Jane Doe' },
        })
        fireEvent.input(screen.getByLabelText('Credit Card Number'), {
            target: { value: '3782 822463 10005' }, // Amex
        })
        fireEvent.input(screen.getByLabelText('Expiration'), {
            target: { value: '12/25' },
        })
        fireEvent.input(screen.getByLabelText('Security Code'), {
            target: { value: '123' }, // invalid for Amex
        })
        fireEvent.input(screen.getByLabelText('Postal Code'), {
            target: { value: '12345' },
        })

        fireEvent.click(screen.getByRole('button', { name: /save/i }))

        await waitFor(() => {
            expect(
                screen.getByText('Please enter a valid security code')
            ).toBeInTheDocument()
        })
    })
})
