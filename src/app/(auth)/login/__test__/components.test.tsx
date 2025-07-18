import { ReactQueryProvider } from '@/lib/react-query/provider'
import '@testing-library/jest-dom'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { usePathname, useRouter } from 'next/navigation'
import { useSendVerificationCode } from '../../../../lib/react-query/mutations/auth'
import { LoginForm } from '../_components'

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

// Mock the useSendVerificationCode hook
jest.mock('../../../../lib/react-query/mutations/auth', () => ({
    useSendVerificationCode: jest.fn(),
}))

// Mock the useRouter hook
jest.mock('next/navigation', () => ({
    useRouter: jest.fn(),
    useParams: jest.fn(),
    usePathname: jest.fn(),
}))

describe('Login Form Component', () => {
    const mockRouterPush = jest.fn()
    const sendVerificationViaEmail = jest.fn()
    const sendVerificationViaPhoneNumber = jest.fn()

    beforeEach(() => {
        // Reset mock function calls
        jest.clearAllMocks()

        // Mock useRouter
        ;(useRouter as jest.Mock).mockReturnValue({
            push: mockRouterPush,
        })
        ;(usePathname as jest.Mock).mockReturnValue('/path')
        ;(useSendVerificationCode as jest.Mock).mockReturnValue({
            isEmailVerificationIsPending: false,
            sendVerificationViaEmail,
            isPhoneNumberVerificationIsPending: false,
            sendVerificationViaPhoneNumber,
        })
    })

    test('renders the LoginForm with input and button', () => {
        render(
            <ReactQueryProvider>
                <LoginForm />
            </ReactQueryProvider>
        )

        expect(screen.getByText('Log In or Sign Up')).toBeInTheDocument()
        expect(
            screen.getByLabelText('Phone Number or Email')
        ).toBeInTheDocument()
        expect(screen.getByText('Continue')).toBeInTheDocument()
    })

    test('validates email input and enables submit button', async () => {
        render(
            <ReactQueryProvider>
                <LoginForm />
            </ReactQueryProvider>
        )

        const input = screen.getByLabelText('Phone Number or Email')
        const submitButton = screen.getByText('Continue')

        fireEvent.change(input, { target: { value: 'test@example.com' } })

        await waitFor(() => expect(submitButton).not.toBeDisabled())
    })

    test('calls email verification handler on valid email submission', async () => {
        render(
            <ReactQueryProvider>
                <LoginForm />
            </ReactQueryProvider>
        )

        const input = screen.getByLabelText('Phone Number or Email')
        const submitButton = screen.getByText('Continue')

        fireEvent.change(input, { target: { value: 'test@example.com' } })

        await waitFor(() => {
            expect(submitButton).not.toBeDisabled()
            fireEvent.click(submitButton)
            expect(sendVerificationViaEmail).toHaveBeenCalledWith(
                'test@example.com'
            )
        })
    })
})
