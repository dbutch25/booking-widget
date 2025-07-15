'use server'

import { getConfig } from '@/actions/config'
import { PaymentMethodFormSchema } from '@/app/(steps)/confirm-and-book/add-new-payment-method/_components'
import {
    AddCartCardPaymentMethodDocument,
    AddCartCardPaymentMethodInput,
    AddCartOfferDocument,
    AddCartOfferInput,
    AddCartSelectedBookableItemDocument,
    AddCartSelectedGiftCardItemDocument,
    AddCartSelectedGiftCardItemInput,
    AddCartSelectedPurchasableItemDocument,
    AuthenticatedClient,
    CheckoutCartDocument,
    CheckoutCartInput,
    ClearCartDocument,
    CreateCartDocument,
    CreateCartGiftCardItemEmailFulfillmentDocument,
    CreateCartGiftCardItemEmailFulfillmentInput,
    RemoveCartOfferDocument,
    RemoveCartOfferInput,
    RemoveCartSelectedBookableItemDocument,
    ReserveCartBookableItemsDocument,
    SelectCartPaymentMethodDocument,
    SelectCartPaymentMethodInput,
    TakeCartOwnershipDocument,
    TakeCartOwnershipInput,
    UpdateCartDocument,
    UpdateCartInput,
    UpdateCartSelectedBookableItemDocument,
    UpdateCartSelectedBookableItemInput,
    UpdateCartSelectedGiftCardItemDocument,
    UpdateCartSelectedGiftCardItemInput,
} from '@/lib/graphql/types'
import { getUrqlClient, getUserUrqlClient } from '@/lib/urql'
import { FORMATTED_ERROR } from '@/utils/constant'
import { handleActionResponse } from '@/utils/helpers'
import { TokenizeCreditCard } from '../types'

export const createCartAction = async (locationId: string) => {
    const response = await getUrqlClient().mutation(CreateCartDocument, {
        locationId,
    })

    return handleActionResponse(response)
}

export const addSelectedBookableItemAction = async (
    cartId: string,
    itemId: string,
    clearCart = false
) => {
    const urqlClient = getUrqlClient()

    if (clearCart) {
        await urqlClient.mutation(ClearCartDocument, {
            input: {
                id: cartId,
            },
        })
    }

    const response = await urqlClient.mutation(
        AddCartSelectedBookableItemDocument,
        {
            input: {
                id: cartId,
                itemId,
            },
        }
    )

    return handleActionResponse(response)
}

export const addSelectedPurchasableItemAction = async (
    cartId: string,
    itemId: string,
    clearCart = false
) => {
    const urqlClient = getUrqlClient()

    if (clearCart) {
        await urqlClient.mutation(ClearCartDocument, {
            input: {
                id: cartId,
            },
        })
    }

    const response = await urqlClient.mutation(
        AddCartSelectedPurchasableItemDocument,
        {
            input: {
                id: cartId,
                itemId,
            },
        }
    )

    return handleActionResponse(response)
}

export const removeSelectedBookableItemAction = async (
    cartId: string,
    itemId: string
) => {
    const urqlClient = getUrqlClient()

    const response = await urqlClient.mutation(
        RemoveCartSelectedBookableItemDocument,
        {
            input: {
                id: cartId,
                itemId,
            },
        }
    )
    return handleActionResponse(response)
}

export const updateSelectedBookableItemAction = async (
    input: UpdateCartSelectedBookableItemInput
) => {
    const response = await getUrqlClient().mutation(
        UpdateCartSelectedBookableItemDocument,
        {
            input,
        }
    )

    return handleActionResponse(response)
}

export const reserveCartBookableItemsAction = async (
    cartId: string,
    timeId: string
) => {
    const response = await getUrqlClient().mutation(
        ReserveCartBookableItemsDocument,
        {
            input: {
                id: cartId,
                bookableTimeId: timeId,
            },
        }
    )

    return handleActionResponse(response)
}

export const cartClearAction = async (cartId: string) => {
    const response = await getUrqlClient().mutation(ClearCartDocument, {
        input: {
            id: cartId,
        },
    })

    return handleActionResponse(response)
}

export const updateCartAction = async (input: UpdateCartInput) => {
    const response = await getUrqlClient().mutation(UpdateCartDocument, {
        input,
    })

    return handleActionResponse(response)
}

export const tokenizeCreditCardAction = async (
    values: PaymentMethodFormSchema
) => {
    const config = await getConfig()

    const exp = values.expiration.split('/')
    const expMonth = exp[0]
    const expYear = exp[1]
    const response = await fetch(
        process.env.NEXT_PUBLIC_BLVD_TOKENIZATION_API ?? '',
        {
            headers: {
                accept: 'application/json',
                'content-type': 'application/json',
            },
            body: JSON.stringify({
                card: {
                    name: values.name,
                    number: values.cardNumber.replaceAll(' ', ''),
                    cvv: values.securityCode,
                    exp_month: parseInt(expMonth),
                    exp_year: parseInt(expYear),
                    address_postal_code: values.postalCode,
                },
            }),
            method: 'POST',
        }
    )
    const data = await response.json()

    if (!response.ok) {
        return {
            error: response.statusText,
            ok: false,
        }
    }

    if (data) {
        return {
            data: data as TokenizeCreditCard,
            ok: true,
        }
    }
    return {
        error: FORMATTED_ERROR.GENERIC(config?.businessName),
        ok: false,
    }
}

export const addCartPaymentMethodAction = async (
    input: AddCartCardPaymentMethodInput,
    userToken: string
) => {
    const config = await getConfig()

    const response = await getUserUrqlClient(
        config.businessId,
        userToken
    ).mutation(AddCartCardPaymentMethodDocument, {
        input,
    })

    return handleActionResponse(response)
}

export const takeCartOwnershipAction = async (
    input: TakeCartOwnershipInput,
    userToken: string
) => {
    const config = await getConfig()

    const response = await getUserUrqlClient(
        config.businessId,
        userToken
    ).mutation(TakeCartOwnershipDocument, {
        input,
    })

    return handleActionResponse(response)
}

export const selectCartPaymentMethodAction = async (
    input: SelectCartPaymentMethodInput
) => {
    const response = await getUrqlClient().mutation(
        SelectCartPaymentMethodDocument,
        {
            input,
        }
    )

    return handleActionResponse(response)
}

export const checkoutCartAction = async (input: CheckoutCartInput) => {
    const response = await getUrqlClient().mutation(CheckoutCartDocument, {
        input,
    })

    return handleActionResponse(response)
}

export const addCartOfferAction = async (input: AddCartOfferInput) => {
    const response = await getUrqlClient().mutation(AddCartOfferDocument, {
        input,
    })

    return handleActionResponse(response)
}

export const removeCartOfferAction = async (input: RemoveCartOfferInput) => {
    const response = await getUrqlClient().mutation(RemoveCartOfferDocument, {
        input,
    })

    return handleActionResponse(response)
}

export const addCartSelectedGiftCardItemAction = async (
    input: AddCartSelectedGiftCardItemInput
) => {
    const response = await getUrqlClient().mutation(
        AddCartSelectedGiftCardItemDocument,
        {
            input,
        }
    )
    return handleActionResponse(response)
}

export const createCartGiftCardItemEmailFulfillmentAction = async (
    input: CreateCartGiftCardItemEmailFulfillmentInput
) => {
    const response = await getUrqlClient().mutation(
        CreateCartGiftCardItemEmailFulfillmentDocument,
        {
            input,
        }
    )
    return handleActionResponse(response)
}

export const updateCartSelectedGiftCardItemAction = async (
    input: UpdateCartSelectedGiftCardItemInput
) => {
    const response = await getUrqlClient().mutation(
        UpdateCartSelectedGiftCardItemDocument,
        {
            input,
        }
    )
    return handleActionResponse(response)
}

/**
 *
 * @param locationId
 * @param client
 * @param userToken
 *
 * This action performs multiple actions.
 * If user clicks on buy gift card/membership/services from confirmation
 * then we need to create cart first, update client information to cart
 * and take cart ownership
 *
 * Once all these mutations are performed then only we can redirect user to
 * intended flow screen to continue with booking
 *
 * @returns takeCartOwnershipResponse
 */
export const redirectFromConfirmationAction = async (
    locationId: string,
    clientInformation: AuthenticatedClient | null
) => {
    const config = await getConfig()

    /**
     * Create new cart first
     */
    const createCartResponse = await createCartAction(locationId)

    if (!createCartResponse.ok) {
        return {
            error: FORMATTED_ERROR.GENERIC(config.businessName),
            ok: false,
        }
    }

    const cartId = createCartResponse.data?.createCart?.cart.id ?? ''

    /**
     * Update client information on cart
     */
    const updateCartResponse = await updateCartAction({
        id: cartId,
        clientInformation: {
            email: clientInformation?.client?.email,
            firstName: clientInformation?.client?.firstName,
            lastName: clientInformation?.client?.lastName,
            phoneNumber: clientInformation?.client?.mobilePhone,
        },
    })

    if (!updateCartResponse.ok) {
        return {
            error: FORMATTED_ERROR.GENERIC(config.businessName),
            ok: false,
        }
    }

    /**
     * Take cart ownership
     */
    const takeCartOwnershipResponse = await takeCartOwnershipAction(
        {
            id: cartId,
        },
        clientInformation?.token ?? ''
    )

    if (!takeCartOwnershipResponse.ok) {
        return {
            error: FORMATTED_ERROR.GENERIC(config.businessName),
            ok: false,
        }
    }

    return {
        ok: true,
        data: takeCartOwnershipResponse.data,
    }
}
