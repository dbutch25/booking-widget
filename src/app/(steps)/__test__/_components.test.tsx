import { ReactQueryProvider } from '@/lib/react-query/provider'
import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import { useBusinessConfig } from '../../../lib/react-query/queries/business-config.client'
import { useGlobalStore } from '../../../lib/zustand/stores/global'
import { useLocationStore } from '../../../lib/zustand/stores/location'
import { StepContinue } from '../_components'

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

jest.mock('../../../lib/zustand/stores/global', () => ({
    useGlobalStore: jest.fn(),
}))

jest.mock('../../../lib/react-query/queries/business-config.client')

jest.mock('../../../lib/zustand/stores/location', () => ({
    useLocationStore: jest.fn(),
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
        businessApiKey: '',
        logoSrc: '',
        businessSecretKey: '',
    },
}

describe('StepContinue Component', () => {
    const mockUseGlobalStore = {
        currentStep: 'select-location',
        setIsNavigating: () => {},
    }

    const mockUseLocationStore = {
        locationId: null,
    }

    beforeEach(() => {
        jest.clearAllMocks()
        ;(useGlobalStore as unknown as jest.Mock).mockReturnValue(
            mockUseGlobalStore
        )
        ;(useLocationStore as unknown as jest.Mock).mockReturnValue(
            mockUseLocationStore
        )
        mockedBusinessConfig.mockReturnValue(mockConfigData)
    })

    test('renders "Continue" button when location is not selected', () => {
        render(
            <ReactQueryProvider>
                <StepContinue />
            </ReactQueryProvider>
        )

        const button = screen.getByRole('button', { name: 'Continue' })
        expect(button).toBeInTheDocument()
        expect(button).toBeDisabled() // Should be disabled when locationId is null
    })

    test('enables "Continue" button when location is selected', () => {
        ;(useLocationStore as unknown as jest.Mock).mockReturnValue({
            locationId: '123',
        })
        render(
            <ReactQueryProvider>
                <StepContinue />
            </ReactQueryProvider>
        )

        const button = screen.getByRole('button', { name: 'Continue' })
        expect(button).toBeEnabled()
    })

    test('renders "Yes" and "No" buttons for treatment-info step', () => {
        mockUseGlobalStore.currentStep = 'treatment-info'
        render(
            <ReactQueryProvider>
                <StepContinue />
            </ReactQueryProvider>
        )

        const yesButton = screen.getByRole('button', { name: 'Yes' })
        const noButton = screen.getByRole('button', { name: 'No' })

        expect(yesButton).toBeInTheDocument()
        expect(noButton).toBeInTheDocument()
    })
})
