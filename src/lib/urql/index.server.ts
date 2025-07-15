import { Client, fetchExchange, ssrExchange } from '@urql/core'
import { authExchange } from '@urql/exchange-auth'
import { cache } from 'react'
import { getAdminToken, getBlvdAdminEndpoint } from './_helpers'

const isServerSide = typeof window === 'undefined'

const ssr = ssrExchange({
    isClient: !isServerSide,
})

const urqlAdminClientMap = cache(() => new Map<string, Client>())()

export const getAdminUrqlClient = (
    businessId: string,
    apiKey: string,
    secretKey: string
) => {
    if (urqlAdminClientMap.has(businessId)) {
        return urqlAdminClientMap.get(businessId)!
    }

    const client = new Client({
        url: getBlvdAdminEndpoint(),
        exchanges: [
            authExchange(async (utils) => {
                const token = getAdminToken(businessId, apiKey, secretKey)
                return {
                    addAuthToOperation(operation) {
                        if (!token) return operation
                        return utils.appendHeaders(operation, {
                            Authorization: token,
                        })
                    },
                    didAuthError(error) {
                        return error.response?.status === 401
                    },
                    async refreshAuth() {
                        //NOSONAR // TODO: If there is auth error, how to handle it?
                    },
                }
            }),
            ssr,
            fetchExchange,
        ],
    })

    urqlAdminClientMap.set(businessId, client)

    return client
}
