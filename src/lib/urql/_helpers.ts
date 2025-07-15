import crypto from 'crypto'

export const getClientToken = (apiKey: string) => {
    return `Basic ${btoa(apiKey + ':')}`
}

export const getAdminToken = (
    businessId: string,
    apiKey: string,
    secretKey: string
) => {
    const prefix = 'blvd-admin-v1'
    const timestamp = Math.floor(Date.now() / 1000)

    const payload = `${prefix}${businessId}${timestamp}`
    const raw_key = Buffer.from(secretKey, 'base64')
    const hmac = crypto.createHmac('sha256', raw_key)
    hmac.update(payload)
    const signature = hmac.digest('base64')
    const token = `${signature}${payload}`
    const http_basic_payload = `${apiKey}:${token}`
    const http_basic_credentials =
        Buffer.from(http_basic_payload).toString('base64')

    return `Basic ${http_basic_credentials}`
}

export const getBlvdClientEndpoint = () =>
    `${process.env.NEXT_PUBLIC_BLVD_ENDPOINT}/${process.env.NEXT_PUBLIC_BLVD_BUSINESS_ID}/client`

export const getBlvdAdminEndpoint = () =>
    `${process.env.NEXT_PUBLIC_BLVD_ENDPOINT}/${process.env.NEXT_PUBLIC_BLVD_BUSINESS_ID}/admin`

export const refreshUserToken = (
    businessId: string,
    apiKey: string,
    secretKey: string,
    clientId: string
) => {
    const prefix = 'blvd-client-v1'
    const timestamp = Math.floor(Date.now() / 1000)
    const payload = `${prefix}${businessId}${clientId}${timestamp}`
    const raw_key = Buffer.from(secretKey, 'base64')
    const signature = crypto
        .createHmac('sha256', raw_key)
        .update(payload, 'utf8')
        .digest('base64')

    const token = `${signature}${payload}`
    const http_basic_payload = `${apiKey}:${token}`
    const http_basic_credentials = Buffer.from(
        http_basic_payload,
        'utf8'
    ).toString('base64')

    return http_basic_credentials
}
