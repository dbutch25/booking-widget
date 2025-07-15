import '@testing-library/jest-dom'
import { render } from '@testing-library/react'
import { Typography } from '../typography'

describe('Typography component', () => {
    test('Renders without crashing', () => {
        const { container } = render(<Typography>Lorem ipsum</Typography>)
        expect(container).toBeInTheDocument()
    })

    test('Renders default variants', () => {
        const { getByText } = render(<Typography>Typography</Typography>)
        const typography = getByText('Typography')
        expect(typography).toHaveClass('font-inter')
    })

    test('Renders heading XL variant', () => {
        const { getByText } = render(
            <Typography variant={'heading-xl'}>Heading XL</Typography>
        )
        const typography = getByText('Heading XL')
        expect(typography).toHaveClass(
            'text-[32px] leading-[38px] tracking[-2%]'
        )
    })

    test('Renders heading and semi-bold variants', () => {
        const { getByText } = render(
            <Typography variant={'heading'} weight={'semi-bold'}>
                Heading
            </Typography>
        )
        const typography = getByText('Heading')
        expect(typography).toHaveClass(
            'text-2xl leading-[28px] tracking[-2%] font-semibold'
        )
    })

    test('Renders body small variant', () => {
        const { getByText } = render(
            <Typography variant={'body-small'}>Body Small</Typography>
        )
        const typography = getByText('Body Small')
        expect(typography).toHaveClass('text-[14px] leading-5')
    })

    test('Renders body and destructive variants', () => {
        const { getByText } = render(
            <Typography variant={'body'} intent={'destructive'}>
                Error Message
            </Typography>
        )
        const typography = getByText('Error Message')
        expect(typography).toHaveClass(
            'text-base leading-[22px] text-destructive'
        )
    })

    test('Renders body and success variants', () => {
        const { getByText } = render(
            <Typography variant={'body'} intent={'success'}>
                Success Message
            </Typography>
        )
        const typography = getByText('Success Message')
        expect(typography).toHaveClass('text-base leading-[22px] text-success')
    })

    test('allows custom classes to be added', () => {
        const { getByText } = render(
            <Typography className="custom-class">
                Custom Class Heading
            </Typography>
        )
        const btn = getByText('Custom Class Heading')
        expect(btn).toHaveClass('custom-class')
    })

    test('renders custom HTML attributes', () => {
        const { getByText } = render(
            <Typography id="custom-id">Custom ID Body</Typography>
        )
        const btn = getByText('Custom ID Body')
        expect(btn).toHaveAttribute('id', 'custom-id')
    })
})
