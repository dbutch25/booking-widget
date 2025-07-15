import '@testing-library/jest-dom'
import { fireEvent, render } from '@testing-library/react'
import { Calendar } from '../calendar'

describe('Calendar', () => {
    it('renders correctly', () => {
        const { getByText } = render(
            <Calendar defaultMonth={new Date('2025-01-01')} />
        )
        expect(getByText('January 2025')).toBeInTheDocument()
    })

    it('handles month navigation', () => {
        const { getByRole } = render(<Calendar />)
        const nextButton = getByRole('next-month')
        fireEvent.click(nextButton)
    })
})
