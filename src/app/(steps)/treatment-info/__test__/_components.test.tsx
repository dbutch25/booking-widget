import { ReactQueryProvider } from '@/lib/react-query/provider'
import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import { usePathname, useRouter } from 'next/navigation'
import { TreatmentInfo } from '../_components'
import { TREATMENTS } from '../constants'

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

// Mock the useRouter hook
jest.mock('next/navigation', () => ({
    useRouter: jest.fn(),
    useParams: jest.fn(),
    usePathname: jest.fn(),
}))

describe('Treatment Info', () => {
    const mockRouterPush = jest.fn()

    beforeEach(() => {
        // Reset mock function calls
        jest.clearAllMocks()

        // Mock useRouter
        ;(useRouter as jest.Mock).mockReturnValue({
            push: mockRouterPush,
        })
        ;(usePathname as jest.Mock).mockReturnValue('/path')
    })

    it('renders treatment info', () => {
        render(
            <ReactQueryProvider>
                <TreatmentInfo />
            </ReactQueryProvider>
        )
        expect(screen.getByText('Treatment Information')).toBeInTheDocument()
    })

    it('renders SecondaryHeader with location', () => {
        render(
            <ReactQueryProvider>
                <TreatmentInfo />
            </ReactQueryProvider>
        )
        expect(screen.getByTestId('secondary-header')).toBeInTheDocument()
    })

    it('renders the list of treatments', () => {
        render(
            <ReactQueryProvider>
                <TreatmentInfo />
            </ReactQueryProvider>
        )
        TREATMENTS.forEach((treatment) => {
            expect(screen.getByText(treatment)).toBeInTheDocument()
        })
    })
})
