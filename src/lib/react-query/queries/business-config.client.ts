'use client'

import { useQuery } from '@tanstack/react-query'
import { businessConfigOptions } from './business-config'

export const useBusinessConfig = () => {
    const { isLoading, error, data } = useQuery(businessConfigOptions())
    return { isLoading, error, data }
}
