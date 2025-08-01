import {
    CartAvailableBookableItem,
    CartBookableTime,
    CartBookableTimesQuery,
    GetStaffVariantQuery,
} from '@/lib/graphql/types'
import { useCartStore } from '@/lib/zustand/stores/cart'
import { DEFAULT_PROFESSIONAL } from '@/lib/zustand/stores/constant'
import { useLocationStore } from '@/lib/zustand/stores/location'
import { TZDate } from '@date-fns/tz'
import { useQuery } from '@tanstack/react-query'
import { format as formatDate } from 'date-fns'
import { useEffect } from 'react'
import { useShallow } from 'zustand/shallow'
import { ServerActionResponse, SortedBookableTimes } from '../types'
import { useBusinessLocation } from './business-location.client'
import {
    getCartBookableTimesAction,
    GetCartBookableTimesActionProps,
    getStaffVariantAction,
} from './cart.server'

const staffVariantTransformer = (
    data: ServerActionResponse<GetStaffVariantQuery | undefined> | null
) => {
    if (!data?.ok) {
        return null
    }
    if (data.data?.cart?.availableItem) {
        const availableItem = data.data.cart
            .availableItem as CartAvailableBookableItem
        return availableItem.staffVariants
    }
    return null
}

export const useGetStaffVariant = () => {
    const { cartId, selectedItems } = useCartStore(
        useShallow((state) => ({
            cartId: state.cartId,
            selectedItems: state.cart?.selectedItems,
        }))
    )
    const {
        data: staffVariant,
        isPending: isGetStaffVariantPending,
        error: staffVariantError,
    } = useQuery({
        queryKey: ['get-staff-variant', { cartId, selectedItems }],
        queryFn: () => {
            if (!cartId && !selectedItems) {
                throw new Error('Cart information not available')
            }
            return getStaffVariantAction(
                cartId ?? '',
                selectedItems?.[0]?.item?.id ?? ''
            )
        },
        retry: 3,
        select: staffVariantTransformer,
    })

    return {
        staffVariant,
        isGetStaffVariantPending,
        staffVariantError,
    }
}

const getCartBookableTimesTransformer = (
    response: ServerActionResponse<CartBookableTimesQuery | undefined> | null,
    tz: string
): SortedBookableTimes | null => {
    if (!response || !response.ok || !response.data) {
        return null
    }
    const data = response.data
    if (data.cartBookableTimes) {
        const morning: Array<CartBookableTime> = []
        const afternoon: Array<CartBookableTime> = []
        const evening: Array<CartBookableTime> = []
        data.cartBookableTimes.forEach((item) => {
            const h = parseInt(formatDate(new TZDate(item.startTime, tz), 'H'))
            if (h < 12) {
                morning.push(item as CartBookableTime)
            } else if (h < 17) {
                afternoon.push(item as CartBookableTime)
            } else {
                evening.push(item as CartBookableTime)
            }
        })
        return {
            morning,
            afternoon,
            evening,
        }
    }
    return null
}

export const useGetCartBookableTimes = () => {
    const { data: businessLocationData } = useBusinessLocation()
    const { tz } = useLocationStore()
    const { cartId, selectedDate, selectedStaff, selectedService } =
        useCartStore(
            useShallow((state) => ({
                cartId: state.cartId,
                selectedDate: state.selectedDate,
                selectedStaff: state.selectedStaff,
                selectedService: state.selectedService,
            }))
        )
    const {
        data: response,
        isPending: isCartBookableTimesPending,
        error: cartBookableTimesError,
        refetch: getCartBookableTimes,
    } = useQuery({
        queryKey: [
            `get-cart-bookable-times`,
            { cartId, selectedDate, selectedStaff, selectedService },
        ],
        queryFn: () => {
            const payload: GetCartBookableTimesActionProps = {
                cartId: cartId ?? '',
                searchDate: formatDate(selectedDate, 'yyyy-MM-dd'),
                tz: businessLocationData?.tz ?? '',
            }

            if (selectedStaff.id !== DEFAULT_PROFESSIONAL.id) {
                payload.staffVariantIds = [selectedStaff.id]
            }

            return getCartBookableTimesAction(payload)
        },
        retry: 3,
        select: (data) =>
            getCartBookableTimesTransformer(
                data,
                tz ?? businessLocationData?.tz ?? ''
            ),
    })

    useEffect(() => {
        getCartBookableTimes()
    }, [selectedDate, selectedStaff, getCartBookableTimes])

    return {
        cartBookableTimes: response,
        isCartBookableTimesPending,
        cartBookableTimesError,
    }
}
