import {
    FetchQueryOptions,
    HydrationBoundary,
    QueryKey,
} from '@tanstack/react-query'
import { PropsWithChildren } from 'react'
import { getDehydrateState } from '.'

export const Hydrate = async <
    TQueryFnData = unknown,
    TError = Error,
    TData = TQueryFnData,
    TQueryKey extends QueryKey = QueryKey,
>({
    children,
    options,
}: PropsWithChildren<{
    options: FetchQueryOptions<TQueryFnData, TError, TData, TQueryKey>
}>) => {
    const hydrateState = await getDehydrateState(options)
    return (
        <HydrationBoundary state={hydrateState}>{children}</HydrationBoundary>
    )
}
