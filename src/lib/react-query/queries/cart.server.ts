'use server'

import {
    CartBookableTimesDocument,
    CartBookableTimesQueryVariables,
    GetCartInitDocument,
    GetStaffVariantDocument,
} from '@/lib/graphql/types'
import { getUrqlClient } from '@/lib/urql'
import { handleActionResponse } from '@/utils/helpers'

export const getStaffVariantAction = async (cartId: string, itemId: string) => {
    const response = await getUrqlClient().query(GetStaffVariantDocument, {
        cartId,
        itemId,
    })

    return handleActionResponse(response)
}

export const getCartAction = async (cartId: string) => {
    const response = await getUrqlClient().query(GetCartInitDocument, {
        cartId,
    })

    return handleActionResponse(response)
}

export type GetCartBookableTimesActionProps = {
    cartId: string
    searchDate: string
    tz: string
    staffVariantIds?: string | string[]
}

export const getCartBookableTimesAction = async ({
    cartId,
    searchDate,
    tz,
    staffVariantIds,
}: GetCartBookableTimesActionProps) => {
    if (!cartId || !searchDate) {
        throw new Error('Invalid Cart')
    }

    const payload: CartBookableTimesQueryVariables = {
        cartId,
        searchDate,
        tz,
    }

    if (staffVariantIds) {
        payload.staffVariantIds = staffVariantIds
    }

    const response = await getUrqlClient().query(
        CartBookableTimesDocument,
        payload
    )

    return handleActionResponse(response)
}
