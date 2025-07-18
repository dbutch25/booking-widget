import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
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

jest.mock('next/navigation', () => ({
    useRouter: jest.fn(),
    useParams: jest.fn(),
    usePathname: jest.fn(),
}))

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

describe('Header', () => {
    beforeEach(() => {
        // Reset mock function calls
        jest.clearAllMocks()
        mockedBusinessConfig.mockReturnValue(mockConfigData)
    })

    test('renders the logo', () => {
        render(<Header />)
        const logo = screen.getByAltText('Logo')
        expect(logo).toBeInTheDocument()
    })
})
