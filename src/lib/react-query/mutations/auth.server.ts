'use server'

import { getConfig } from '@/actions/config'
import { SignUpFormType } from '@/app/(auth)/sign-up/_components'
import { createUserMutation } from '@/lib/graphql/mutations/create-user.graphql'
import {
    ClientPasswordlessAuthMultiClientSignInDocument,
    ClientPasswordlessAuthSendVerificationCodeToEmailDocument,
    ClientPasswordlessAuthSendVerificationCodeToSmsDocument,
    RequestSource,
} from '@/lib/graphql/types'
import { getUrqlClient } from '@/lib/urql'
import { getAdminUrqlClient } from '@/lib/urql/index.server'
import { handleActionResponse } from '@/utils/helpers'

export const sendVerificationCodeViaEmailAction = async (email: string) => {
    const response = await getUrqlClient().mutation(
        ClientPasswordlessAuthSendVerificationCodeToEmailDocument,
        {
            email,
            requestSource: RequestSource.Login,
        }
    )

    return handleActionResponse(response)
}

export const sendVerificationCodeViaPhoneNumberAction = async (
    phoneNumber: string
) => {
    const response = await getUrqlClient().mutation(
        ClientPasswordlessAuthSendVerificationCodeToSmsDocument,
        {
            phoneNumber,
            requestSource: RequestSource.Login,
        }
    )

    return handleActionResponse(response)
}

export const passwordLessAuthSignInAction = async (
    code: string,
    requestId: string
) => {
    const response = await getUrqlClient().mutation(
        ClientPasswordlessAuthMultiClientSignInDocument,
        {
            code,
            requestId,
        }
    )

    return handleActionResponse(response)
}

export const createNewUserAction = async (data: SignUpFormType) => {
    const config = await getConfig()

    const response = await getAdminUrqlClient(
        config.businessId,
        config.businessApiKey,
        config.businessSecretKey
    )
        .mutation(createUserMutation, {
            firstName: data.firstName,
            lastName: data.lastName,
            phoneNumber: data.phoneNumber,
            email: data.email,
        })
        .toPromise()

    return handleActionResponse(response)
}
