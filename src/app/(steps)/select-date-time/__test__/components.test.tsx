import '@testing-library/jest-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import { useBusinessLocation } from '../../../../lib/react-query/queries/business-location.client'
import {
    useGetCartBookableTimes,
    useGetStaffVariant,
} from '../../../../lib/react-query/queries/cart'
import { useCartStore } from '../../../../lib/zustand/stores/cart'
import { DateSelection, StylistSelection, TimeSelection } from '../_components'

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
jest.mock(
    '../../../../lib/react-query/queries/business-location.client',
    () => ({
        useBusinessLocation: jest.fn(),
    })
)

jest.mock('../../../../lib/react-query/queries/cart', () => ({
    useGetStaffVariant: jest.fn(),
    useGetCartBookableTimes: jest.fn(),
}))

jest.mock('../../../../lib/zustand/stores/cart', () => ({
    useCartStore: jest.fn(),
}))

describe('Select Date and Time', () => {
    beforeEach(() => {
        ;(useGetStaffVariant as jest.Mock).mockReturnValue({
            staffVariant: [
                {
                    id: '1',
                    staff: {
                        id: 'staff-1',
                        firstName: 'John',
                        lastName: 'Doe',
                    },
                },
                {
                    id: '2',
                    staff: {
                        id: 'staff-2',
                        firstName: 'Jane',
                        lastName: 'Smith',
                    },
                },
            ],
        })
        ;(useCartStore as unknown as jest.Mock).mockReturnValue({
            selectedStaff: { id: 'any', name: 'Any' },
            updateSelectedStaff: jest.fn(),
            selectedDate: new Date('2025-01-13'),
        })
    })

    it('renders the select dropdown with staff options', () => {
        render(<StylistSelection />)

        expect(screen.getByText('Any Professional')).toBeInTheDocument()
    })

    it('renders calendar and dates', () => {
        render(<DateSelection />)

        expect(screen.getByText('January')).toBeInTheDocument()
    })

    it('updates selected date on click', () => {
        const mockUpdateSelectedDate = jest.fn()
        ;(useCartStore as unknown as jest.Mock).mockReturnValue({
            selectedDate: new Date('2025-01-01'),
            updateSelectedDate: mockUpdateSelectedDate,
        })

        render(<DateSelection />)

        fireEvent.click(screen.getByText('01')) // Example date
        expect(mockUpdateSelectedDate).toHaveBeenCalled()
    })

    it('Date selection renders spinner while loading', () => {
        ;(useGetCartBookableTimes as jest.Mock).mockReturnValue({
            cartBookableTimes: null,
            isCartBookableTimesPending: true,
        })

        render(<TimeSelection />)
        expect(screen.getByRole('status')).toBeInTheDocument() // Spinner
    })

    it('renders no availability message', () => {
        ;(useGetCartBookableTimes as jest.Mock).mockReturnValue({
            cartBookableTimes: {
                morning: [],
                afternoon: [],
                evening: [],
            },
            isCartBookableTimesPending: false,
        })

        render(<TimeSelection />)
        expect(
            screen.getByText('Please select another date or')
        ).toBeInTheDocument()
    })

    it('renders available time slots', () => {
        ;(useBusinessLocation as unknown as jest.Mock).mockReturnValue({
            tz: 'America/Los_Angeles',
            locations: [],
        })
        ;(useGetCartBookableTimes as jest.Mock).mockReturnValue({
            cartBookableTimes: {
                morning: [{ id: '1', startTime: '2023-11-01T09:00:00Z' }],
                afternoon: [],
                evening: [],
            },
            isCartBookableTimesPending: false,
        })

        render(<TimeSelection />)
        expect(screen.getByText('Morning')).toBeInTheDocument()
    })
})
