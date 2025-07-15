import { getConfig } from '@/actions/config'
import { queryOptions } from '@tanstack/react-query'

export const businessConfigOptions = () => {
    return queryOptions({
        queryKey: ['config'],
        queryFn: () => getConfig(),
        staleTime: 1000 * 60 * 60 * 24, // 1 day,
    })
}
