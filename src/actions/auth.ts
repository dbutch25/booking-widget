'use server'

import { ServerActionResponse } from '@/lib/react-query/types'
import { refreshUserToken } from '@/lib/urql/_helpers'
import { getConfig } from './config'

export const refreshTokenAction = async (
    clientId: string
): Promise<ServerActionResponse<string>> => {
    try {
        const config = await getConfig()

        const sanitizedClientId = clientId.replace('urn:blvd:Client:', '')

        const newToken = refreshUserToken(
            config.businessId,
            config.businessApiKey,
            config.businessSecretKey,
            sanitizedClientId
        )

        return { ok: true, data: newToken }
    } catch (e) {
        if (e instanceof Error) {
            return { ok: false, error: e.message }
        }
        return { ok: false, error: 'Something went wrong! Please try again.' }
    }
}
