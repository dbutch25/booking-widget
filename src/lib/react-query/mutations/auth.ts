import { SignUpFormType } from '@/app/(auth)/sign-up/_components'
import { AuthenticatedClient, CategoryType, Client } from '@/lib/graphql/types'
import { useCartStore } from '@/lib/zustand/stores/cart'
import { useGlobalStore } from '@/lib/zustand/stores/global'
import { useUserStore } from '@/lib/zustand/stores/user'
import { BLVD_ERROR, FORMATTED_ERROR } from '@/utils/constant'
import { addCountryCode, formatErrorMessage } from '@/utils/helpers'
import {
    useAnalytics,
    useRedirect,
    useUpdateCartClientInformation,
} from '@/utils/hooks'
import { logger } from '@/utils/logger'
import { useMutation } from '@tanstack/react-query'
import { useShallow } from 'zustand/shallow'
import { useBusinessConfig } from '../queries/business-config.client'
import {
    createNewUserAction,
    passwordLessAuthSignInAction,
    sendVerificationCodeViaEmailAction,
    sendVerificationCodeViaPhoneNumberAction,
} from './auth.server'
import { useReserveCartBookableItems } from './cart'
import { useSubscribeKlaviyo } from './klaviyo'

/**
 *
 * This function handled sending verification code to Email or SMS
 * On success, store requestId in global state and navigate to verification screen
 * Handle error, on empty response redirect to sign in screen
 *
 * @returns Actions to send verification code and loading state
 */
export const useSendVerificationCode = () => {
    const redirect = useRedirect()
    const { updateToastMessage, currentStep } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
            currentStep: state.currentStep,
        }))
    )
    const { updateRequestId } = useUserStore(
        useShallow((state) => ({
            updateRequestId: state.updateRequestId,
        }))
    )
    const { data: config } = useBusinessConfig()

    const handleRequestId = (requestId: string) => {
        updateRequestId(requestId)
        if (
            currentStep === 'confirm-and-book' ||
            currentStep === 'sign-up-confirm-and-book'
        ) {
            redirect('verification-code-confirm-and-book')
        } else {
            redirect('verification-code')
        }
    }

    const handleError = (errorMessage: string) => {
        if (errorMessage.includes(BLVD_ERROR.INVALID_USER)) {
            if (currentStep === 'confirm-and-book') {
                redirect('sign-up-confirm-and-book')
            } else {
                redirect('sign-up')
            }
        } else {
            logger.error(
                'Error while running useSendVerification',
                errorMessage
            )
            updateToastMessage(formatErrorMessage(errorMessage), 'error')
        }
    }

    const {
        mutate: sendVerificationViaPhoneNumber,
        isPending: isPhoneNumberVerificationIsPending,
    } = useMutation({
        mutationKey: ['verification-by-phone-number'],
        mutationFn: (phoneNumber: string) => {
            return sendVerificationCodeViaPhoneNumberAction(phoneNumber)
        },
        retry: false,
        onError: (error, variables) => {
            updateToastMessage(
                FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                'error'
            )
            logger.error('verification-by-phone-number mutation failed', {
                error,
                variables,
            })
        },
        onSuccess: (response) => {
            if (!response.ok) {
                handleError(response.error)
            }

            if (
                response.ok &&
                response.data?.clientPasswordlessAuthSendVerificationCodeToSms
                    ?.requestId
            ) {
                handleRequestId(
                    response.data
                        .clientPasswordlessAuthSendVerificationCodeToSms
                        .requestId
                )
            }
        },
    })

    const {
        mutate: sendVerificationViaEmail,
        isPending: isEmailVerificationIsPending,
    } = useMutation({
        mutationKey: ['verification-by-email'],
        mutationFn: (email: string) => {
            return sendVerificationCodeViaEmailAction(email)
        },
        retry: false,
        onError: (error, variables) => {
            updateToastMessage(
                FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                'error'
            )
            logger.error('verification-by-email mutation failed', {
                error,
                variables,
            })
        },
        onSuccess: (response) => {
            if (!response.ok) {
                handleError(response.error)
            }
            if (
                response.ok &&
                response.data?.clientPasswordlessAuthSendVerificationCodeToEmail
                    ?.requestId
            ) {
                handleRequestId(
                    response.data
                        .clientPasswordlessAuthSendVerificationCodeToEmail
                        .requestId
                )
            }
        },
    })
    return {
        sendVerificationViaEmail,
        isEmailVerificationIsPending,
        sendVerificationViaPhoneNumber,
        isPhoneNumberVerificationIsPending,
    }
}

export const usePasswordLessSignIn = () => {
    const redirect = useRedirect()
    const { data: config } = useBusinessConfig()
    const { requestId, updateClientInformation } = useUserStore(
        useShallow((state) => ({
            requestId: state.requestId,
            updateClientInformation: state.updateClientInformation,
        }))
    )
    const { updateToastMessage, currentStep, serviceCategory } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
            currentStep: state.currentStep,
            serviceCategory: state.serviceCategory,
        }))
    )
    const { reserveCartBookableItems } = useReserveCartBookableItems()
    const updateCartClientInformation = useUpdateCartClientInformation()
    const { cartId, locationName } = useCartStore(
        useShallow((state) => ({
            cartId: state.cartId,
            locationName: state.cart?.location?.name,
        }))
    )
    const sendEvent = useAnalytics()

    const { mutate: passwordLessSignIn, isPending: isPasswordLessSignIn } =
        useMutation({
            mutationKey: ['password-less-signin'],
            mutationFn: (code: string) => {
                return passwordLessAuthSignInAction(code, requestId)
            },

            onError: (error, variables) => {
                updateToastMessage(
                    FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                    'error'
                )
                logger.error('password-less-signin mutation failed', {
                    error,
                    variables,
                })
            },
            onSuccess: async (response) => {
                if (!response.ok) {
                    updateToastMessage(
                        formatErrorMessage(response.error),
                        'error'
                    )
                }
                if (
                    response.ok &&
                    response.data?.clientPasswordlessAuthMultiClientSignIn
                        ?.clients &&
                    response.data?.clientPasswordlessAuthMultiClientSignIn
                        ?.clients.length > 0
                ) {
                    const authenticatedClient =
                        response.data.clientPasswordlessAuthMultiClientSignIn
                            .clients[0]
                    /** Analytic event starts */
                    sendEvent(
                        'user_sign_in',
                        {
                            location_name: locationName,
                            first_name:
                                authenticatedClient.client.firstName ?? '',
                            last_name:
                                authenticatedClient.client.lastName ?? '',
                            email_id: authenticatedClient.client.email ?? '',
                        },
                        true
                    )
                    /** Analytic event ends */
                    updateClientInformation(
                        authenticatedClient as AuthenticatedClient
                    )
                    if (
                        currentStep === 'sign-up-confirm-and-book' ||
                        currentStep === 'verification-code-confirm-and-book'
                    ) {
                        /**
                         * Take cart ownership if user is logged in
                         *
                         * In this case user logged in on confirm and book screen
                         */
                        updateCartClientInformation(
                            cartId ?? '',
                            authenticatedClient.client as Client
                        )
                        /**
                         * Need to reserve bookable time again as if user takes cart ownership
                         * after selecting time, BLVD
                         */
                        if (serviceCategory === CategoryType.Service) {
                            reserveCartBookableItems()
                        }
                        redirect('confirm-and-book')
                    } else {
                        redirect('service-menu')
                    }
                }
            },
        })

    return { passwordLessSignIn, isPasswordLessSignIn }
}

export const useCreateUser = () => {
    const { updateToastMessage } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
        }))
    )
    const { sendVerificationViaEmail } = useSendVerificationCode()
    const { data: config } = useBusinessConfig()
    const sendEvent = useAnalytics()
    const { locationName } = useCartStore(
        useShallow((state) => ({
            locationName: state.cart?.location?.name,
        }))
    )
    const { subscribeToKlaviyo } = useSubscribeKlaviyo()

    const { mutate: createUser, isPending: isCreateUserPending } = useMutation({
        mutationKey: ['create-user'],
        mutationFn: (data: SignUpFormType) => {
            return createNewUserAction(data)
        },
        onError: (error, variables) => {
            updateToastMessage(
                FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                'error'
            )
            logger.error('create-user mutation failed', {
                error,
                variables,
            })
        },
        onSuccess: (response, variables) => {
            if (!response.ok) {
                updateToastMessage(formatErrorMessage(response.error), 'error')
            }

            if (response.ok && response.data?.createClient.client.id) {
                /** Analytic event starts */
                sendEvent(
                    'account_created',
                    {
                        location_name: locationName,
                        first_name: variables.firstName,
                        last_name: variables.lastName,
                        email_id: variables.email,
                    },
                    true
                )
                if (variables.newsLetter) {
                    subscribeToKlaviyo({
                        values: {
                            email: variables.email,
                            firstName: variables.firstName,
                            lastName: variables.lastName,
                            mobilePhone: addCountryCode(variables.phoneNumber),
                        },
                    })
                }
                /** Analytic event ends */

                sendVerificationViaEmail(variables.email)
            }
        },
    })

    return { createUser, isCreateUserPending }
}
