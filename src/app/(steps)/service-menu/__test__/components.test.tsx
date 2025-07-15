import '@testing-library/jest-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import { CategoryType } from '../../../../lib/graphql/types'
import { useGlobalStore } from '../../../../lib/zustand/stores/global'
import { ServiceMenuItem } from '../_components'

const ITEM = CategoryType.Service

jest.mock('../../../../lib/zustand/stores/global', () => ({
    useGlobalStore: jest.fn(),
}))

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

const setMenuType = jest.fn()

describe('Service Menu Components', () => {
    beforeEach(() => {
        jest.resetAllMocks()
        // Mock global Zustand store
        ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
            serviceCategory: undefined,
            setServiceCategory: setMenuType,
        })
    })
    test('render one item', () => {
        render(<ServiceMenuItem id={ITEM} item={ITEM} />)

        expect(screen.getByText(ITEM)).toBeInTheDocument()
    })
    test('should select on click', () => {
        render(<ServiceMenuItem id={ITEM} item={ITEM} />)

        // Click on menu item
        fireEvent.click(screen.getByText(ITEM))

        // Check if the setLocation function was called
        expect(setMenuType).toHaveBeenCalledWith(ITEM)
    })
})
