import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import { useBusinessConfig } from '../../lib/react-query/queries/business-config.client'
import { Header } from '../_components'

jest.mock('../../lib/react-query/queries/business-config.client')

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

jest.mock('next/image', () => ({
    __esModule: true,
    default: ({
        src,
        alt,
        ...rest
    }: {
        src: string
        alt?: string
        priority?: boolean
    }) => {
        delete rest.priority // this is a next/image attribute, can not be passed into img
        return <img src={src} alt={alt ?? 'image'} {...rest} />
    },
}))

// Mock the useRouter hook
jest.mock('next/navigation', () => {
    const originalModule = jest.requireActual('next/navigation')
    return {
        ...originalModule,
        useRouter: jest.fn(),
    }
})

describe('Header', () => {
    const mockRouterPush = jest.fn()

    beforeEach(() => {
        // Reset mock function calls
        jest.clearAllMocks()

        // Mock useRouter
        ;(useRouter as jest.Mock).mockReturnValue({
            push: mockRouterPush,
        })

        mockedBusinessConfig.mockReturnValue(mockConfigData)
    })

    test('renders the logo', () => {
        render(<Header />)
        const logo = screen.getByAltText('Logo')
        expect(logo).toBeInTheDocument()
    })
})
