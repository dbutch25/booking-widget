import '@testing-library/jest-dom'
import { render } from '@testing-library/react'
import { Button } from '../button'

describe('Button component', () => {
    test('Renders without crashing', () => {
        const { container } = render(<Button>Button</Button>)
        expect(container).toBeInTheDocument()
    })

    test('Renders default variants', () => {
        const { getByText } = render(<Button>Button</Button>)
        const btn = getByText('Button')
        expect(btn).toHaveClass(
            'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm text-base font-semibold leading-[22px]'
        )
    })

    test('Renders destructive variant', () => {
        const { getByText } = render(
            <Button variant={'destructive'}>Button</Button>
        )
        const btn = getByText('Button')
        expect(btn).toHaveClass(
            'bg-destructive text-destructive-foreground hover:bg-destructive/90'
        )
    })

    test('Renders outline variant', () => {
        const { getByText } = render(
            <Button variant={'outline'}>Button</Button>
        )
        const btn = getByText('Button')
        expect(btn).toHaveClass('border-2 border-primary text-primary bg-white')
    })

    test('Renders secondary variant', () => {
        const { getByText } = render(
            <Button variant={'secondary'}>Button</Button>
        )
        const btn = getByText('Button')
        expect(btn).toHaveClass(
            'bg-secondary text-secondary-foreground hover:bg-secondary/80'
        )
    })

    test('Renders ghost variant', () => {
        const { getByText } = render(<Button variant={'ghost'}>Button</Button>)
        const btn = getByText('Button')
        expect(btn).toHaveClass('text-primary hover:bg-secondary')
    })

    test('Renders link variant', () => {
        const { getByText } = render(<Button variant={'link'}>Button</Button>)
        const btn = getByText('Button')
        expect(btn).toHaveClass('text-primary underline underline-offset-4')
    })

    test('Renders full size button variant', () => {
        const { getByText } = render(<Button size={'full'}>Button</Button>)
        const btn = getByText('Button')
        expect(btn).toHaveClass('w-full py-[18px]')
    })

    test('allows custom classes to be added', () => {
        const { getByText } = render(
            <Button className="custom-class">Custom Class Badge</Button>
        )
        const btn = getByText('Custom Class Badge')
        expect(btn).toHaveClass('custom-class')
    })

    test('renders custom HTML attributes', () => {
        const { getByText } = render(
            <Button id="custom-id">Custom ID Button</Button>
        )
        const btn = getByText('Custom ID Button')
        expect(btn).toHaveAttribute('id', 'custom-id')
    })
})
