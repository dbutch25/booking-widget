'use client'

import { useUserStore } from '@/lib/zustand/stores/user'
import { logger } from '@/utils/logger'
import { useMutation } from '@tanstack/react-query'
import { useShallow } from 'zustand/shallow'

const CREATE_EVENT = `https://a.klaviyo.com/client/events/?company_id=${process.env.NEXT_PUBLIC_KLAVIYO_APP_ID}`
const SUBSCRIBE = `https://a.klaviyo.com/client/subscriptions/?company_id=${process.env.NEXT_PUBLIC_KLAVIYO_APP_ID}`

const HEADER = {
    accept: 'application/json',
    revision: `${process.env.NEXT_PUBLIC_KLAVIYO_REVISION}`,
    'content-type': 'application/json',
}

export type KLAVIYO_EVENTS =
    | 'Booking Started'
    | 'Confirm Screen Viewed'
    | 'Booking Completed'
    | 'Gift Card Selected'

export type KLAVIYO_PAYLOAD = {
    first_name: string
    last_name: string
    email: string
    phone_number: string
    location_selected: string
    treatment_selected: string
    appointment_date: string
    appointment_time: string
}

export const useTriggerKlaviyoEvent = () => {
    const { client } = useUserStore(
        useShallow((state) => ({
            client: state.clientInformation?.client,
        }))
    )

    const user = {
        first_name: client?.firstName,
        last_name: client?.lastName,
        email: client?.email,
        phone_number: client?.mobilePhone,
    }

    const { mutate: triggerKlaviyoEvent } = useMutation({
        mutationKey: ['klaviyo-trigger-event'],
        mutationFn: async ({
            event,
            properties,
        }: {
            event: KLAVIYO_EVENTS
            properties: Partial<KLAVIYO_PAYLOAD>
        }) => {
            const payload = {
                data: {
                    type: 'event',
                    attributes: {
                        properties: {
                            ...user,
                            ...properties,
                        },
                        metric: {
                            data: {
                                type: 'metric',
                                attributes: {
                                    name: event,
                                    service: 'string',
                                },
                            },
                        },
                        profile: {
                            data: {
                                type: 'profile',
                                attributes: { ...user },
                                id: '',
                            },
                        },
                        time: new Date().toISOString(),
                    },
                },
            }

            const options = {
                method: 'POST',
                headers: HEADER,
                body: JSON.stringify(payload),
            }

            const response = await fetch(CREATE_EVENT, options)

            if (response.ok) {
                return true
            } else {
                logger.error('klaviyo-trigger-event')
                return false
            }
        },
        onError: (error) => {
            logger.error('klaviyo-trigger-event', {
                error,
            })
        },
    })

    return { triggerKlaviyoEvent }
}

export const useSubscribeKlaviyo = () => {
    const { mutate: subscribeToKlaviyo } = useMutation({
        mutationKey: ['klaviyo-subscribe-call'],
        mutationFn: async ({
            values,
        }: {
            values: {
                email: string
                firstName: string
                lastName: string
                mobilePhone: string
            }
        }) => {
            const payload = {
                data: {
                    type: 'subscription',
                    attributes: {
                        custom_source: 'Marketing Event',
                        profile: {
                            data: {
                                type: 'profile',
                                attributes: {
                                    email: values.email,
                                    first_name: values.firstName,
                                    last_name: values.lastName,
                                    phone_number: values.mobilePhone,
                                    properties: {
                                        email: {
                                            marketing: {
                                                consent: 'SUBSCRIBED',
                                            },
                                        },
                                        sms_consent: {
                                            marketing: {
                                                consent: 'SUBSCRIBED',
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                    relationships: {
                        list: {
                            data: {
                                type: 'list',
                                id: process.env
                                    .NEXT_PUBLIC_KLAVIYO_RELATIONSHIP_ID,
                            },
                        },
                    },
                },
            }

            const options = {
                method: 'POST',
                headers: HEADER,
                body: JSON.stringify(payload),
            }

            const response = await fetch(SUBSCRIBE, options)

            if (response.ok) {
                return true
            } else {
                logger.error('klaviyo-subscribe-call')
                return false
            }
        },
        onError: (error) => {
            logger.error('klaviyo-subscribe-call', {
                error,
            })
        },
    })

    return { subscribeToKlaviyo }
}
