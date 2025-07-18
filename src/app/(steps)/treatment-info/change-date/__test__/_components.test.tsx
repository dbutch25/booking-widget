import { ReactQueryProvider } from '@/lib/react-query/provider'
import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import { usePathname, useRouter } from 'next/navigation'
import { TreatmentInfoChangeDate } from '../_components'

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
                <TreatmentInfoChangeDate />
            </ReactQueryProvider>
        )
        expect(screen.getByText('Treatment Information')).toBeInTheDocument()
    })

    it('renders treatment info with change date information', () => {
        render(
            <ReactQueryProvider>
                <TreatmentInfoChangeDate />
            </ReactQueryProvider>
        )
        expect(
            screen.getByText(
                'Please select an appointment date that is at least 14 days from your recent treatment.'
            )
        ).toBeInTheDocument()
    })
})
