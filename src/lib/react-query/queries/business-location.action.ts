'use server'

import { BusinessLocationsDocument } from '@/lib/graphql/types'
import { getUrqlClient } from '@/lib/urql'
import { handleActionResponse } from '@/utils/helpers'

export const getBusinessLocationAction = async (pageParam?: string) => {
    if (pageParam && pageParam !== '') {
        const response = await getUrqlClient()
            .query(BusinessLocationsDocument, {
                take: 20,
                endCursor: pageParam,
            })
            .toPromise()
        return handleActionResponse(response)
    } else {
        const response = await getUrqlClient()
            .query(BusinessLocationsDocument, {
                take: 20,
            })
            .toPromise()
        return handleActionResponse(response)
    }
}
