import { ReactQueryProvider } from '@/lib/react-query/provider'
import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import { usePasswordLessSignIn } from '../../../../lib/react-query/mutations/auth'
import { useBusinessConfig } from '../../../../lib/react-query/queries/business-config.client'
import { VerificationForm } from '../_components'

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
    usePasswordLessSignIn: jest.fn(),
}))

// Mock the useRouter hook
jest.mock('next/navigation', () => ({
    useRouter: jest.fn(),
    useParams: jest.fn(),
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

describe('Verification Form Component', () => {
    const mockRouterPush = jest.fn()
    const sendVerificationViaEmail = jest.fn()

    beforeEach(() => {
        // Reset mock function calls
        jest.clearAllMocks()

        mockedBusinessConfig.mockImplementation(() => mockConfigData)

        // Mock useRouter
        ;(useRouter as jest.Mock).mockReturnValue({
            push: mockRouterPush,
        })
        ;(usePasswordLessSignIn as jest.Mock).mockReturnValue({
            isPasswordLessSignIn: false,
            sendVerificationViaEmail,
        })
    })

    test('renders the VerificationForm with input and button', () => {
        render(
            <ReactQueryProvider>
                <VerificationForm />
            </ReactQueryProvider>
        )

        expect(screen.getByText('Enter 6-digit code')).toBeInTheDocument()
        expect(
            screen.getByRole('button', { name: 'Continue' })
        ).toBeInTheDocument()
    })
})
