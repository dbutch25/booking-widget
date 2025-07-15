import '@testing-library/jest-dom'
import { render } from '@testing-library/react'
import { Skeleton } from '../skeleton'

describe('Skeleton component', () => {
    test('Renders without crashing', () => {
        const { container } = render(<Skeleton />)
        expect(container).toBeInTheDocument()
    })
})
