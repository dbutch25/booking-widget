import { Client, fetchExchange, ssrExchange } from '@urql/core'
import { authExchange } from '@urql/exchange-auth'
import { cache } from 'react'
import { getBlvdClientEndpoint, getClientToken } from './_helpers'

const isServerSide = typeof window === 'undefined'

const ssr = ssrExchange({
    isClient: !isServerSide,
})

const urqlClientMap = cache(() => new Map<string, Client>())()

export function getUrqlClient() {
    const businessId = process.env.NEXT_PUBLIC_BLVD_BUSINESS_ID ?? ''
    const apiKey = process.env.BLVD_API_KEY ?? ''
    if (urqlClientMap.has(businessId)) {
        return urqlClientMap.get(businessId)!
    }

    const client = new Client({
        url: getBlvdClientEndpoint(),
        exchanges: [
            authExchange(async (utils) => {
                const token = getClientToken(apiKey)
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

    urqlClientMap.set(businessId, client)

    return client
}

export function getUserUrqlClient(businessId: string, userToken: string) {
    const client = new Client({
        url: getBlvdClientEndpoint(),
        exchanges: [
            authExchange(async (utils) => {
                return {
                    addAuthToOperation(operation) {
                        return utils.appendHeaders(operation, {
                            Authorization: `Basic ${userToken}`,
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

    return client
}
