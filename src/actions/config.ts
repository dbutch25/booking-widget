'use server'

import { ConfigSchema } from '@/lib/zod/configSchema'
import { cache } from 'react'

export const getConfig = cache(async () => {
    const config: ConfigSchema = {
        businessName: 'MyoDetox',
        businessId: process.env.NEXT_PUBLIC_BLVD_BUSINESS_ID ?? '',
        businessApiKey: process.env.BLVD_API_KEY ?? '',
        businessSecretKey: process.env.BLVD_API_SECRET ?? '',
        gtmId: process.env.NEXT_PUBLIC_GTM_ID ?? '',
        feature: {
            locationCollapsible: 'state',
            filterServices: true,
        },
    }

    return config
})
