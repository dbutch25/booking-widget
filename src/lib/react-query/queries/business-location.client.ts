'use client'
import { useInfiniteQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { businessLocationOptions } from './business-location'

export const useBusinessLocation = () => {
    const { isLoading, error, data, hasNextPage, fetchNextPage, isFetching } =
        useInfiniteQuery(businessLocationOptions())

    useEffect(() => {
        if (hasNextPage && !isFetching) {
            fetchNextPage()
        }
    }, [hasNextPage, isFetching, fetchNextPage])

    return {
        isLoading: isFetching || isLoading,
        error,
        data,
        hasNextPage,
    }
}
