import '@testing-library/jest-dom'
import { render } from '@testing-library/react'
import { Badge } from '../badge'

describe('Badge Component', () => {
    test('Renders without crashing', () => {
        const { container } = render(<Badge>Test Badge</Badge>)
        expect(container).toBeInTheDocument()
    })

    test('Rendering default variants (dark and large)', () => {
        const { getByText } = render(<Badge>Default Badge</Badge>)
        const badge = getByText('Default Badge')
        expect(badge).toHaveClass(
            'bg-surface-inverse text-white px-4 py-2 text-base font-semibold'
        )
    })

    test('Rendering the light variant', () => {
        const { getByText } = render(<Badge variant="light">Light Badge</Badge>)
        const badge = getByText('Light Badge')
        expect(badge).toHaveClass('bg-surface-secondary text-text-primary')
    })

    test('Rendering the small size', () => {
        const { getByText } = render(<Badge size="small">Small Badge</Badge>)
        const badge = getByText('Small Badge')
        expect(badge).toHaveClass('px-4 py-1 text-[14px] font-normal')
    })

    test('Rendering light variant and small size together', () => {
        const { getByText } = render(
            <Badge variant="light" size="small">
                Custom Badge
            </Badge>
        )
        const badge = getByText('Custom Badge')
        expect(badge).toHaveClass(
            'bg-surface-secondary text-text-primary px-4 py-1 text-[14px] font-normal'
        )
    })

    test('allows custom classes to be added', () => {
        const { getByText } = render(
            <Badge className="custom-class">Custom Class Badge</Badge>
        )
        const badge = getByText('Custom Class Badge')
        expect(badge).toHaveClass('custom-class')
    })

    test('renders custom HTML attributes', () => {
        const { getByText } = render(
            <Badge id="custom-id">Custom ID Badge</Badge>
        )
        const badge = getByText('Custom ID Badge')
        expect(badge).toHaveAttribute('id', 'custom-id')
    })

    test('renders children content', () => {
        const { getByText } = render(<Badge>Child Content</Badge>)
        expect(getByText('Child Content')).toBeInTheDocument()
    })
})
