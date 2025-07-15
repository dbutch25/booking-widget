import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Input } from '../input'

describe('Input Component', () => {
    it('renders without crashing', () => {
        render(<Input />)
        const input = screen.getByRole('textbox')
        expect(input).toBeInTheDocument()
    })

    it('renders with a placeholder when no label is provided', () => {
        render(<Input placeholder="Enter text" />)
        const input = screen.getByPlaceholderText('Enter text')
        expect(input).toBeInTheDocument()
    })

    it('renders with a label', () => {
        render(<Input label="Username" />)
        const label = screen.getByText('Username')
        expect(label).toBeInTheDocument()
        const input = screen.getByRole('textbox')
        expect(input).toHaveAttribute('placeholder', ' ')
    })

    it('associates the input with the label', () => {
        render(<Input label="Password" id="password-input" />)
        const label = screen.getByText('Password')
        expect(label).toHaveAttribute('for', 'password-input')
        const input = screen.getByRole('textbox')
        expect(input).toHaveAttribute('id', 'password-input')
    })

    it('displays an error message when provided', () => {
        render(<Input errorMessage="This field is required" />)
        const errorMessage = screen.getByText('This field is required')
        expect(errorMessage).toBeInTheDocument()
    })

    it('applies the danger variant styles when there is an error message', () => {
        render(<Input errorMessage="Invalid input" />)
        const input = screen.getByRole('textbox')
        expect(input).toHaveClass('border-border-destructive')
    })

    it('calls onChange handler when typing', async () => {
        const onChangeMock = jest.fn()
        render(<Input onChange={onChangeMock} />)
        const input = screen.getByRole('textbox')
        await userEvent.type(input, 'test')
        expect(onChangeMock).toHaveBeenCalledTimes(4) // 'test' is 4 characters
    })

    it('supports the `widthSize` variant', () => {
        render(<Input widthSize="md" />)
        const input = screen.getByRole('textbox')
        expect(input).toHaveClass('w-auto')
    })

    it('supports custom classes', () => {
        render(<Input className="custom-class" />)
        const input = screen.getByRole('textbox')
        expect(input).toHaveClass('custom-class')
    })

    it('renders custom attributes', () => {
        render(<Input aria-label="Custom Input" />)
        const input = screen.getByLabelText('Custom Input')
        expect(input).toBeInTheDocument()
    })
})
