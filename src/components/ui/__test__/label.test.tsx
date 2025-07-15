import '@testing-library/jest-dom'
import { render } from '@testing-library/react'
import { Label } from '../label'

describe('Label component', () => {
    test('Renders without crashing', () => {
        const { container } = render(<Label>Lorem ipsum</Label>)
        expect(container).toBeInTheDocument()
    })

    test('Renders default variants', () => {
        const { getByText } = render(<Label>Label</Label>)
        const label = getByText('Label')
        expect(label).toHaveClass('text-sm font-medium')
    })
})
