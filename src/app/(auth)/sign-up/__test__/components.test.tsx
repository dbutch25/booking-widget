import { ReactQueryProvider } from '@/lib/react-query/provider'
import '@testing-library/jest-dom'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { usePathname, useRouter } from 'next/navigation'
import {
    useCreateUser,
    useSendVerificationCode,
} from '../../../../lib/react-query/mutations/auth'
import { useBusinessConfig } from '../../../../lib/react-query/queries/business-config.client'
import { SignUpForm } from '../_components'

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

// Mock hooks
jest.mock('../../../../lib/react-query/mutations/auth', () => ({
    useSendVerificationCode: jest.fn(),
    useCreateUser: jest.fn(),
}))

// Mock the useRouter hook
jest.mock('next/navigation', () => ({
    useRouter: jest.fn(),
    useParams: jest.fn(),
    usePathname: jest.fn(),
}))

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

describe('Sign Up Form Component', () => {
    const mockRouterPush = jest.fn()
    const sendVerificationViaEmail = jest.fn()
    const sendVerificationViaPhoneNumber = jest.fn()
    const createUser = jest.fn()

    beforeEach(() => {
        // Reset mock function calls
        jest.clearAllMocks()

        mockedBusinessConfig.mockImplementation(() => mockConfigData)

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
        ;(useCreateUser as jest.Mock).mockReturnValue({
            isCreateUserPending: false,
            createUser,
        })
    })

    test('renders the SignUpForm with input and button', () => {
        render(
            <ReactQueryProvider>
                <SignUpForm />
            </ReactQueryProvider>
        )

        expect(screen.getByText('Create an account')).toBeInTheDocument()
        expect(screen.getByLabelText('First Name')).toBeInTheDocument()
        expect(screen.getByLabelText('Last Name')).toBeInTheDocument()
        expect(screen.getByLabelText('Email')).toBeInTheDocument()
        expect(screen.getByLabelText('Phone Number')).toBeInTheDocument()
        expect(
            screen.getByRole('button', { name: 'Continue' })
        ).toBeInTheDocument()
    })

    test('validates input and enables submit button', async () => {
        render(
            <ReactQueryProvider>
                <SignUpForm />
            </ReactQueryProvider>
        )

        fireEvent.change(screen.getByLabelText('First Name'), {
            target: { value: 'John' },
        })
        fireEvent.change(screen.getByLabelText('Last Name'), {
            target: { value: 'Doe' },
        })
        fireEvent.change(screen.getByLabelText('Email'), {
            target: { value: 'john@example.com' },
        })
        fireEvent.change(screen.getByLabelText('Phone Number'), {
            target: { value: '+15556667788' },
        })

        const submitButton = screen.getByText('Continue')

        await waitFor(() => expect(submitButton).not.toBeDisabled())
    })

    test('calls create new user function on valid submission', async () => {
        render(
            <ReactQueryProvider>
                <SignUpForm />
            </ReactQueryProvider>
        )

        fireEvent.change(screen.getByLabelText('First Name'), {
            target: { value: 'John' },
        })
        fireEvent.change(screen.getByLabelText('Last Name'), {
            target: { value: 'Doe' },
        })
        fireEvent.change(screen.getByLabelText('Email'), {
            target: { value: 'john@example.com' },
        })
        fireEvent.change(screen.getByLabelText('Phone Number'), {
            target: { value: '+15556667788' },
        })

        const submitButton = screen.getByText('Continue')

        // Wait until the button is enabled
        await waitFor(() => expect(submitButton).not.toBeDisabled())

        fireEvent.click(submitButton)

        await waitFor(() => {
            expect(createUser).toHaveBeenCalledWith(
                expect.objectContaining({
                    firstName: 'John',
                    lastName: 'Doe',
                    email: 'john@example.com',
                    phoneNumber: '+15556667788',
                    newsLetter: false,
                })
            )
        })
    })
})
