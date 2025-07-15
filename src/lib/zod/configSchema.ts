import { z } from 'zod'

export type ConfigSchema = z.infer<typeof configSchema>

export const configSchema = z.object({
    businessName: z.string(),
    businessId: z.string(),
    businessApiKey: z.string(),
    businessSecretKey: z.string(),
    gtmId: z.string().optional(),
    feature: z.object({
        locationCollapsible: z
            .enum(['line1', 'line2', 'province', 'city', 'state', 'zip'])
            .nullable(),
        filterServices: z.boolean().nullable(),
    }),
})
