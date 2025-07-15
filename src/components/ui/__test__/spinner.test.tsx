import '@testing-library/jest-dom'
import { render } from '@testing-library/react'
import Spinner from '../spinner'

describe('Spinner component', () => {
    test('Renders without crashing', () => {
        const { container } = render(<Spinner />)
        expect(container).toBeInTheDocument()
    })
})
