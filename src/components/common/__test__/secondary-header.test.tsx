import { ReactQueryProvider } from '@/lib/react-query/provider'
import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import { usePathname, useRouter } from 'next/navigation'
import { SecondaryHeader, Stepper } from '../secondary-header'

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
    default: ({ src, alt, ...rest }: { src: string; alt?: string }) => {
        return <img src={src} alt={alt ?? 'image'} {...rest} />
    },
}))

// Mock the useRouter hook
jest.mock('next/navigation', () => ({
    useRouter: jest.fn(),
    useParams: jest.fn(),
    usePathname: jest.fn(),
}))

describe('Secondary Header', () => {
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

    it('renders SecondaryHeader', () => {
        render(
            <ReactQueryProvider>
                <SecondaryHeader />
            </ReactQueryProvider>
        )
        expect(screen.getByTestId('secondary-header')).toBeInTheDocument()
    })

    describe('Step Components', () => {
        test('renders current number of steps', () => {
            render(<Stepper activeSteps={3} />)
            const steps = screen.getAllByRole('progressbar')
            expect(steps.length).toBe(3)
        })

        test('applies the correct class for active steps', () => {
            render(<Stepper activeSteps={2} />)

            const steps = screen.getAllByRole('progressbar')

            // Verify active steps
            steps.forEach((step, index) => {
                if (index < 2) {
                    expect(step).toHaveClass('bg-primary') // Active steps.
                } else {
                    expect(step).toHaveClass('bg-surface-tertiary') // Inactive steps.
                }
            })
        })
    })
})
