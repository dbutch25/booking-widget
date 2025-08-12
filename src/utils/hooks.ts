import { refreshTokenAction } from '@/actions/auth'
import { Client } from '@/lib/graphql/types'
import {
    useTakeCartOwnership,
    useUpdateCart,
} from '@/lib/react-query/mutations/cart'
import { useBusinessConfig } from '@/lib/react-query/queries/business-config.client'
import { useCartStore } from '@/lib/zustand/stores/cart'
import { useGlobalStore } from '@/lib/zustand/stores/global'
import {
    AnalyticsEventPayload,
    AnalyticsEvents,
    CurrentStepType as NextStep,
} from '@/lib/zustand/stores/types'
import { useUserStore } from '@/lib/zustand/stores/user'
import { sendGTMEvent } from '@next/third-parties/google'
import { differenceInMilliseconds } from 'date-fns'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useTransition } from 'react'
import { useShallow } from 'zustand/shallow'
import { ROUTES, TOKEN_EXP_TIME } from './constant'
import { logger } from './logger'

export const useRedirect = () => {
    const pathname = usePathname()
    const prevPath = useRef(pathname)
    const { updateCurrentStep, setIsNavigating } = useGlobalStore(
        useShallow((state) => ({
            updateCurrentStep: state.updateCurrentStep,
            setIsNavigating: state.setIsNavigating,
        }))
    )
    const [isNavigating, startTransition] = useTransition()
    const sendEvent = useAnalytics()
    const { locationName } = useCartStore(
        useShallow((state) => ({
            locationName: state.cart?.location?.name,
        }))
    )

    useEffect(() => {
        setIsNavigating(isNavigating)
    }, [isNavigating, setIsNavigating])

    /**
     * Reset flag when path changes (i.e., navigation completes)
     * This is back up logic as at times useTransition doesn't update flag
     */
    useEffect(() => {
        if (prevPath.current !== pathname) {
            setIsNavigating(false)
            prevPath.current = pathname
        }
    }, [pathname, setIsNavigating])

    const router = useRouter()

    const redirectTo = (nextStep: NextStep) =>
        startTransition(() => {
            const payload: Partial<AnalyticsEventPayload> = {
                location_name: locationName,
            }
            updateCurrentStep(nextStep)
            switch (nextStep) {
                case 'select-location':
                    router.push(ROUTES.SELECT_LOCATION)
                    break

                case 'login':
                    router.push(ROUTES.LOGIN)
                    break

                case 'verification-code-confirm-and-book':
                case 'verification-code':
                    router.push(ROUTES.VERIFICATION_CODE)
                    break

                case 'sign-up-confirm-and-book':
                case 'sign-up':
                    router.push(ROUTES.SIGN_UP)
                    break

                case 'service-menu':
                    router.push(ROUTES.SERVICE_MENU)
                    break

                case 'gift-card-amount-selection':
                    router.push(ROUTES.GIFT_CARD_AMOUNT_SELECTION)
                    break

                case 'gift-card-details':
                    router.push(ROUTES.GIFT_CARD_DETAILS)
                    break

                case 'gift-card-customization':
                    router.push(ROUTES.GIFT_CARD_CUSTOMIZATION)
                    break

                case 'select-services':
                    router.push(ROUTES.SELECT_SERVICES)
                    break

                case 'select-date-time':
                    /** Analytics Starts */
                    sendEvent('date_and_time_viewed', payload)
                    /** Analytics Ends */ router.push(ROUTES.SELECT_DATE_TIME)
                    break

                case 'treatment-info':
                    router.push(ROUTES.TREATMENT_INFO)
                    break

                case 'treatment-info-change-date':
                    router.push(ROUTES.TREATMENT_INFO_CHANGE_DATE)
                    break

                case 'confirm-and-book':
                    /** Analytics Starts */
                    sendEvent('confirm_and_book_screen_viewed', payload)
                    /** Analytics Ends */ router.push(ROUTES.CONFIRM_AND_BOOK)
                    break

                case 'add-new-payment-method':
                    router.push(ROUTES.ADD_NEW_PAYMENT_METHOD)
                    break

                case 'confirmation':
                    router.push(ROUTES.CONFIRMATION)
                    break

                default:
                    break
            }
        })

    return (nextStep: NextStep) => {
        redirectTo(nextStep)
    }
}

export const useUpdateCartClientInformation = () => {
    const { updateCart } = useUpdateCart()
    const { takeCartOwnership } = useTakeCartOwnership()

    return (cartId: string, client: Client) => {
        updateCart({
            id: cartId,
            clientInformation: {
                email: client?.email,
                firstName: client?.firstName,
                lastName: client?.lastName,
                phoneNumber: client?.mobilePhone,
            },
        })
        takeCartOwnership({
            id: cartId,
        })
    }
}

/**
 * Custom hook to manage token refresh based on the expiration time and business configuration.
 * It listens for changes in the user token and expiration and ensures the token is refreshed when necessary.
 * The hook also ensures that a refresh token request is made periodically (set in constants) or when the current token has expired.
 *
 * This hook will refresh the token when:
 * - The token or its expiration is absent.
 * - The token has expired.
 *
 * A timeout is set to refresh the token in a given period or based on the expiration time.
 * The hook will clean up the timeout when the component using it is unmounted or when dependencies change.
 *
 * @example
 * useRefreshToken();
 * // This hook automatically manages token refreshing; no need to return anything from it.
 */
export const useRefreshToken = () => {
    const { data } = useBusinessConfig()

    const { clientId, setToken, token, exp } = useUserStore(
        useShallow((state) => ({
            clientId: state.clientInformation?.client.id,
            setToken: state.setToken,
            token: state.clientInformation?.token,
            exp: state.tokenExp,
        }))
    )

    useEffect(() => {
        let timeout: NodeJS.Timeout | null = null
        if (!data?.businessId || !clientId) {
            return () => {}
        }
        const clearTO = () => {
            if (timeout) {
                clearTimeout(timeout)
            }
        }

        const refreshAndSetToken = async () => {
            const tokenResponse = await refreshTokenAction(clientId)
            if (tokenResponse.ok) {
                setToken(tokenResponse.data)
                clearTO()
                timeout = setTimeout(refreshAndSetToken, TOKEN_EXP_TIME)
            } else {
                //NOTE: highly unlikely this will fail since
                logger.error('Failed to refresh user token', {
                    clientId,
                    error: tokenResponse.error,
                })
                clearTO()
                timeout = setTimeout(refreshAndSetToken, 5 * 60 * 1000) // retry in 5 minutes
            }
        }

        if (!token || !exp) {
            refreshAndSetToken()
            return clearTO
        }

        const timeoutCountDown = differenceInMilliseconds(exp, new Date())

        if (timeoutCountDown < 0) {
            refreshAndSetToken()
        } else {
            clearTO()
            timeout = setTimeout(refreshAndSetToken, timeoutCountDown)
        }

        return clearTO
    }, [token, exp, clientId, data, setToken])
}

/**
 * useAnalytics is a custom hook that handles Google Tag Manager (GTM) events.
 * It takes an event name and an optional payload, and sends the event to GTM.
 *
 * User details will be initiated in this hook, so that it can be used
 * across the application without needing to pass user information around.
 */

export const useAnalytics = () => {
    const { client } = useUserStore(
        useShallow((state) => ({
            client: state.clientInformation?.client,
        }))
    )

    return (
        event: AnalyticsEvents,
        value: Partial<AnalyticsEventPayload>,
        skipUser: boolean = false
    ) => {
        if (client?.id && !skipUser) {
            value.first_name = client?.firstName ?? ''
            value.last_name = client?.lastName ?? ''
            value.email_id = client?.email ?? ''
        }
        let payload: {
            event: string
            eventProps?: Partial<AnalyticsEventPayload>
        } = {
            event,
        }

        if (value) {
            payload = {
                ...payload,
                eventProps: {
                    ...value,
                    timestamp: new Date().toString(),
                },
            }
        }
        sendGTMEvent(payload)
    }
}
