'use server'

import { CartClientInformation } from '@/lib/graphql/types'
import { hashSHA256 } from '@/utils/helpers'

const META_CONVERSION_API = `https://graph.facebook.com/v23.0/${process.env.PIXEL_ID}/events?access_token=${process.env.ACCESS_TOKEN}`

export const sendMetaConversionEventAction = async ({
    eventName,
    client,
    custom_data,
}: {
    eventName: string
    client: CartClientInformation
    custom_data?: Record<string, string | number | object>
}) => {
    const hashedEmail = await hashSHA256(client.email.trim().toLowerCase())
    const hashedPhone = await hashSHA256(client.phoneNumber.trim())
    const hashedFirstName = await hashSHA256(
        (client.firstName as string).trim()
    )
    const hashedLastName = await hashSHA256((client.lastName as string).trim())

    const payload = {
        data: [
            {
                event_name: eventName,
                event_time: Math.floor(Date.now() / 1000),
                action_source: 'website',
                user_data: {
                    em: hashedEmail,
                    ph: hashedPhone,
                    fn: hashedFirstName,
                    ln: hashedLastName,
                },
                custom_data: {
                    ...custom_data,
                },
            },
        ],
    }

    const response = await fetch(META_CONVERSION_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    })

    const json = await response.json()

    if (response.ok) {
        return { ok: true, data: json }
    } else {
        console.error('Meta Conversion API error:', json)
        return { ok: false, error: json }
    }
}
