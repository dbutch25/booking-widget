import { PaymentMethodFormSchema } from '@/app/(steps)/confirm-and-book/add-new-payment-method/_components'
import {
    AddCartCardPaymentMethodInput,
    AddCartSelectedGiftCardItemInput,
    CartBookableItem,
    CartItemCardPaymentMethod,
    CartSummary,
    CategoryType,
    CreateCartGiftCardItemEmailFulfillmentInput,
    SelectCartPaymentMethodInput,
    TakeCartOwnershipInput,
    UpdateCartInput,
    UpdateCartSelectedGiftCardItemInput,
} from '@/lib/graphql/types'
import {
    AvailableItems,
    CartSelectedItems,
    useCartStore,
} from '@/lib/zustand/stores/cart'
import { useGlobalStore } from '@/lib/zustand/stores/global'
import { useLocationStore } from '@/lib/zustand/stores/location'
import { AnalyticsEventPayload } from '@/lib/zustand/stores/types'
import { useUserStore } from '@/lib/zustand/stores/user'
import { BLVD_ERROR, FORMATTED_ERROR } from '@/utils/constant'
import { formatErrorMessage, formatPrice } from '@/utils/helpers'
import { useAnalytics, useRedirect } from '@/utils/hooks'
import { logger } from '@/utils/logger'
import { TZDate } from '@date-fns/tz'
import { useMutation } from '@tanstack/react-query'
import { format as formatDate } from 'date-fns'
import { useState } from 'react'
import { useShallow } from 'zustand/shallow'
import { useBusinessConfig } from '../queries/business-config.client'
import { useBusinessLocation } from '../queries/business-location.client'
import { getCartAction } from '../queries/cart.server'
import { RedirectFromConfirmationInput } from '../types'
import {
    addCartOfferAction,
    addCartPaymentMethodAction,
    addCartSelectedGiftCardItemAction,
    addSelectedBookableItemAction,
    addSelectedPurchasableItemAction,
    cartClearAction,
    checkoutCartAction,
    createCartAction,
    createCartGiftCardItemEmailFulfillmentAction,
    redirectFromConfirmationAction,
    removeCartOfferAction,
    removeSelectedBookableItemAction,
    reserveCartBookableItemsAction,
    selectCartPaymentMethodAction,
    takeCartOwnershipAction,
    tokenizeCreditCardAction,
    updateCartAction,
    updateCartSelectedGiftCardItemAction,
    updateSelectedBookableItemAction,
} from './cart.server'
import { useTriggerKlaviyoEvent } from './klaviyo'
import { sendMetaConversionEventAction } from './meta.server'

export const useCreateCart = () => {
    const redirect = useRedirect()
    const { data: config } = useBusinessConfig()
    const { clientInformation } = useUserStore(
        useShallow((state) => ({
            clientInformation: state.clientInformation,
        }))
    )
    const { getCartAsync } = useGetCart()
    const { updateCartId } = useCartStore(
        useShallow((state) => ({
            updateCartId: state.updateCartId,
        }))
    )
    const { updateToastMessage } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
        }))
    )
    const { mutate: createCart, isPending } = useMutation({
        mutationKey: ['create-cart'],
        mutationFn: (locationId: string) => {
            return createCartAction(locationId)
        },
        onError: (error, variables) => {
            updateToastMessage(
                FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                'error'
            )
            logger.error('create-cart mutation failed', {
                variables,
                error,
            })
        },
        onSuccess: async (response) => {
            if (!response.ok) {
                updateToastMessage(formatErrorMessage(response.error), 'error')
            }

            if (response.ok && response.data?.createCart?.cart.id) {
                const cartId = response.data.createCart.cart.id
                updateCartId(cartId)
                await getCartAsync(cartId)
                if (clientInformation?.client.email) {
                    redirect('service-menu')
                } else {
                    redirect('login')
                }
            }
        },
    })

    return { createCart, isLoading: isPending }
}

export const useGetCart = () => {
    const { data: config } = useBusinessConfig()
    const { updateCartStore } = useCartStore(
        useShallow((state) => ({
            updateCartStore: state.updateCartStore,
        }))
    )
    const { updateToastMessage } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
        }))
    )
    const {
        error: cartError,
        mutate: getCart,
        mutateAsync: getCartAsync,
    } = useMutation({
        mutationKey: [`get-cart`],
        mutationFn: (cartId: string) => {
            return getCartAction(cartId ?? '')
        },
        onError: (error, cartId) => {
            updateToastMessage(
                FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                'error'
            )
            logger.error('get-cart mutation failed', {
                cartId,
                error,
            })
        },
        onSuccess: (response) => {
            if (response.ok && response.data) {
                const { cart } = response.data
                if (cart?.availableCategories) {
                    const availableItems = cart?.availableCategories?.flatMap(
                        (category) =>
                            category.availableItems.map((item) => ({
                                ...item,
                                categoryType: category.categoryType,
                                categoryName: category.name,
                            }))
                    )

                    const serviceCategories = Array.from(
                        new Set(
                            cart?.availableCategories
                                .filter(
                                    (category) =>
                                        category.categoryType ===
                                        CategoryType.Service
                                )
                                .map((category) => category.name)
                                .filter((category) => !!category)
                        )
                    )

                    const availableCategories = Array.from(
                        new Set(
                            cart?.availableCategories
                                .map((category) => category.categoryType)
                                .filter((category) => !!category)
                        )
                    )
                    updateCartStore({
                        ...response.data,
                        availableCategories,
                        serviceCategories,
                        availableItems:
                            availableItems as unknown as AvailableItems[],
                    })
                }
            } else {
                updateToastMessage(
                    FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                    'error'
                )
            }
        },
    })

    return {
        cartError,
        getCart,
        getCartAsync,
    }
}

export const useAddSelectedBookableItem = () => {
    const { data: config } = useBusinessConfig()
    const {
        cartId,
        selectedStaff,
        selectedItems,
        updateCart,
        locationName,
        updateSelectedService,
    } = useCartStore(
        useShallow((state) => ({
            cartId: state.cartId,
            selectedStaff: state.selectedStaff,
            selectedItems: state.cart?.selectedItems,
            updateCart: state.updateCart,
            locationName: state.cart?.location?.name,
            updateSelectedService: state.updateSelectedService,
        }))
    )
    const { updateToastMessage } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
        }))
    )
    const sendEvent = useAnalytics()

    const { mutate: addSelectedBookableItem, isPending } = useMutation({
        mutationKey: [
            'add-selected-bookable-item',
            {
                cartId,
                selectedService:
                    selectedItems && selectedItems.length > 0
                        ? selectedItems[0].id
                        : '',
                selectedStaff,
            },
        ],
        mutationFn: ({
            itemId,
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            itemName,
            isAddOn = false,
        }: {
            itemId: string
            itemName: string
            isAddOn?: boolean
        }) => {
            return addSelectedBookableItemAction(
                cartId ?? '',
                itemId,
                !isAddOn && selectedItems && selectedItems.length > 0
            )
        },
        onError: (error, variables) => {
            updateToastMessage(
                FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                'error'
            )
            logger.error('add-selected-bookable-item mutation failed', {
                variables,
                error,
                isAddonAlt: selectedItems && selectedItems.length > 0,
            })
        },
        onSuccess: (response, variables) => {
            if (response.ok) {
                if (!variables.isAddOn) {
                    /** Analytic event starts */
                    sendEvent('service_selected', {
                        location_name: locationName,
                        treatment_name_selected: variables.itemName,
                    })
                    /** Analytic event ends */
                }
                updateCart({
                    selectedItems:
                        response.data?.addCartSelectedBookableItem?.cart
                            .selectedItems,
                    summary:
                        response.data?.addCartSelectedBookableItem?.cart
                            .summary,
                })
                if (!variables.isAddOn) {
                    updateSelectedService(
                        response.data?.addCartSelectedBookableItem?.cart
                            .selectedItems[0] as CartBookableItem
                    )
                }
            } else {
                updateToastMessage(
                    FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                    'error'
                )
            }
        },
    })

    return { addSelectedBookableItem, isLoading: isPending }
}

export const useAddSelectedPurchasableItem = () => {
    const { data: config } = useBusinessConfig()
    const { updateToastMessage, serviceCategory } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
            serviceCategory: state.serviceCategory,
        }))
    )
    const { cartId, selectedItems, updateCart, locationName } = useCartStore(
        useShallow((state) => ({
            cartId: state.cartId,
            selectedItems: state.cart?.selectedItems,
            updateCart: state.updateCart,
            locationName: state.cart?.location?.name,
        }))
    )
    const sendEvent = useAnalytics()

    const { mutate: addSelectedPurchasableItem, isPending } = useMutation({
        mutationKey: [
            'add-selected-purchasable-item',
            {
                cartId,
            },
        ],
        mutationFn: ({
            itemId, // eslint-disable-next-line @typescript-eslint/no-unused-vars
            itemName,
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            price,
        }: {
            itemId: string
            itemName: string
            price: number
        }) => {
            return addSelectedPurchasableItemAction(
                cartId ?? '',
                itemId,
                selectedItems && selectedItems.length > 0
            )
        },
        onError: (error, variables) => {
            updateToastMessage(
                FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                'error'
            )
            logger.error('add-selected-purchasable-item mutation failed', {
                cartId,
                clearCart: selectedItems && selectedItems.length > 0,
                variables,
                error,
            })
        },
        onSuccess: (response, variables) => {
            if (response.ok) {
                /** Analytics Starts */
                const payload: Partial<AnalyticsEventPayload> = {
                    location_name: locationName,
                }
                if (serviceCategory === CategoryType.MembershipPlan) {
                    payload.membership_selected = variables.itemName
                    sendEvent('membership_selected', payload)
                }
                if (serviceCategory === CategoryType.Package) {
                    payload.package_selected = variables.itemName
                    payload.package_price = formatPrice(variables.price)
                    sendEvent('package_selected', payload)
                }
                /** Analytics Ends */
                updateCart({
                    selectedItems: response.data?.addCartSelectedPurchasableItem
                        ?.cart.selectedItems as CartSelectedItems,
                    summary:
                        response.data?.addCartSelectedPurchasableItem?.cart
                            .summary,
                })
            } else {
                updateToastMessage(
                    FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                    'error'
                )
            }
        },
    })

    return { addSelectedPurchasableItem, isLoading: isPending }
}

export const useRemoveSelectedBookableItem = () => {
    const { cartId, updateCart, summary } = useCartStore(
        useShallow((state) => ({
            cartId: state.cartId,
            updateCart: state.updateCart,
            summary: state.cart?.summary,
        }))
    )
    const { reserveCartBookableItems } = useReserveCartBookableItems()
    const { updateToastMessage, currentStep } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
            currentStep: state.currentStep,
        }))
    )
    const { mutate: removeSelectedBookableItem, isPending } = useMutation({
        mutationKey: ['remove-selected-bookable-item', cartId],
        mutationFn: ({ itemId }: { itemId: string }) => {
            return removeSelectedBookableItemAction(cartId ?? '', itemId)
        },
        onError: (error) => {
            updateToastMessage(error.message, 'error')
        },
        onSuccess: (response) => {
            if (response.ok) {
                updateCart({
                    selectedItems:
                        response.data?.removeCartSelectedItem?.cart
                            .selectedItems,
                    summary: {
                        ...summary,
                        ...(response.data?.removeCartSelectedItem?.cart
                            .summary as CartSummary),
                    },
                    errors: response.data?.removeCartSelectedItem?.cart.errors,
                })

                const updatedCart = response.data?.removeCartSelectedItem?.cart
                if (
                    currentStep === 'confirm-and-book' &&
                    updatedCart?.selectedItems &&
                    updatedCart?.selectedItems.length > 0
                ) {
                    reserveCartBookableItems()
                }
            } else {
                updateToastMessage(response.error, 'error')
            }
        },
    })

    return { removeSelectedBookableItem, isLoading: isPending }
}

export const useReserveCartBookableItems = () => {
    const redirect = useRedirect()
    const { data: config } = useBusinessConfig()
    const { cartId, selectedTime, updateCart, location, selectedService } =
        useCartStore(
            useShallow((state) => ({
                cartId: state.cartId,
                selectedTime: state.selectedTime,
                updateCart: state.updateCart,
                location: state.cart?.location,
                selectedService: state.cart?.selectedItems,
            }))
        )
    const { updateToastMessage, currentStep } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
            currentStep: state.currentStep,
        }))
    )
    const { triggerKlaviyoEvent } = useTriggerKlaviyoEvent()

    const { mutate: reserveCartBookableItems } = useMutation({
        mutationKey: ['reserve-cart-bookable-item', { cartId, selectedTime }],
        mutationFn: () => {
            return reserveCartBookableItemsAction(
                cartId ?? '',
                selectedTime?.id ?? ''
            )
        },
        onError: (error) => {
            updateToastMessage(
                FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                'error'
            )
            logger.error('reserve-cart-bookable-item mutation failed', {
                error,
                cartId: cartId ?? '',
                selectedTime: selectedTime?.id ?? '',
            })
        },
        onSuccess: (response) => {
            if (!response.ok) {
                updateToastMessage(formatErrorMessage(response.error), 'error')
            }

            if (
                response.ok &&
                response.data?.reserveCartBookableItems?.cart.startTime
            ) {
                const updatedCart = response.data.reserveCartBookableItems.cart
                updateCart({
                    selectedItems: updatedCart.selectedItems,
                    startTime: updatedCart.startTime,
                    startTimeId: updatedCart.startTimeId,
                    summary: updatedCart.summary,
                    errors: updatedCart.errors,
                })
                if (currentStep === 'confirm-and-book') {
                    return
                }
                // Analytics starts
                if (
                    selectedTime?.time &&
                    selectedService &&
                    selectedService?.length > 0
                ) {
                    triggerKlaviyoEvent({
                        event: 'Confirm Screen Viewed',
                        properties: {
                            location_selected: location?.name,
                            treatment_selected: selectedService[0].item.name,
                        },
                    })
                }
                // Analytics ends

                redirect('confirm-and-book')
            }
        },
    })

    return { reserveCartBookableItems }
}

export const useAddStaffVariant = () => {
    const { data: config } = useBusinessConfig()
    const { updateToastMessage } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
        }))
    )
    const { cartId, selectedService, selectedStaff, updateSelectedService } =
        useCartStore(
            useShallow((state) => ({
                cartId: state.cartId,
                selectedService: state.selectedService,
                selectedStaff: state.selectedStaff,
                updateSelectedService: state.updateSelectedService,
            }))
        )
    const { mutate: addStaffVariant } = useMutation({
        mutationKey: [
            'add-staff-variant',
            { cartId, selectedStaff, selectedService },
        ],
        mutationFn: () => {
            return updateSelectedBookableItemAction({
                id: cartId ?? '',
                itemId: selectedService?.id ?? '',
                itemStaffVariantId: selectedStaff.id,
            })
        },
        onError: (error) => {
            updateToastMessage(
                FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                'error'
            )
            logger.error('add-staff-variant mutation failed', {
                error,
                cartId: cartId ?? '',
                itemId: selectedService?.id ?? '',
                itemStaffVariantId: selectedStaff.id,
            })
        },
        onSuccess: (response) => {
            if (!response.ok) {
                updateToastMessage(formatErrorMessage(response.error), 'error')
            }

            if (
                response.ok &&
                response.data?.updateCartSelectedBookableItem?.cart
                    .selectedItems
            ) {
                /**
                 * To update query client for get-cart key here
                 */
                updateSelectedService(
                    response.data?.updateCartSelectedBookableItem?.cart
                        .selectedItems[0] as CartBookableItem
                )
            }
        },
    })

    return { addStaffVariant }
}

export const useCartClear = (onSuccessCallback?: () => void) => {
    const { data: config } = useBusinessConfig()
    const { updateToastMessage } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
        }))
    )
    const { cartId, updateCart, summary } = useCartStore(
        useShallow((state) => ({
            cartId: state.cartId,
            updateCart: state.updateCart,
            summary: state.cart?.summary,
        }))
    )
    const { mutate: cartClear, mutateAsync } = useMutation({
        mutationKey: ['cart-clear', cartId],
        mutationFn: () => {
            return cartClearAction(cartId ?? '')
        },
        onError: (error) => {
            updateToastMessage(
                FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                'error'
            )
            logger.error('cart-clear mutation failed', {
                error,
                cartId: cartId ?? '',
            })
        },
        onSuccess: (response) => {
            if (response.ok) {
                updateCart({
                    selectedItems: response.data?.cartClear?.cart
                        .selectedItems as CartSelectedItems,
                    summary: {
                        ...summary,
                        ...(response.data?.cartClear?.cart
                            .summary as CartSummary),
                    },
                    errors: response.data?.cartClear?.cart.errors,
                })

                if (onSuccessCallback) {
                    onSuccessCallback()
                }
            } else {
                updateToastMessage(formatErrorMessage(response.error), 'error')
            }
        },
    })

    return { cartClear, clearCartAsync: mutateAsync }
}

export const useUpdateCart = () => {
    const { data: config } = useBusinessConfig()
    const { updateToastMessage } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
        }))
    )
    const { cartId, updateCartValue, cart } = useCartStore(
        useShallow((state) => ({
            cartId: state.cartId,
            updateCartValue: state.updateCart,
            cart: state.cart,
        }))
    )
    const { mutate: updateCart } = useMutation({
        mutationKey: ['update-cart', cartId],
        mutationFn: (input: UpdateCartInput) => {
            return updateCartAction(input)
        },
        onError: (error, variables) => {
            updateToastMessage(
                FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                'error'
            )
            logger.error('update-cart mutation failed', {
                error,
                variables,
            })
        },
        onSuccess: (response) => {
            if (!response.ok) {
                updateToastMessage(formatErrorMessage(response.error), 'error')
            }
            if (response.ok && response.data?.updateCart?.cart) {
                const updatedCart = response.data.updateCart.cart
                updateCartValue({
                    ...cart,
                    ...updatedCart,
                })
            }
        },
    })

    return { updateCart }
}

export const useTokenizeCreditCard = () => {
    const { data: config } = useBusinessConfig()
    const { updateToastMessage } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
        }))
    )
    const redirect = useRedirect()
    const { cartId } = useCartStore(
        useShallow((state) => ({
            cartId: state.cartId,
        }))
    )
    const { addCartPaymentMethod } = useAddCartPaymentMethod()

    const handleError = (errorMessage: string) => {
        if (errorMessage.includes(BLVD_ERROR.BAD_REQUEST)) {
            updateToastMessage(FORMATTED_ERROR.INVALID_CARD, 'error')
        } else {
            updateToastMessage(formatErrorMessage(errorMessage), 'error')
        }
    }

    const { mutate: tokenizeCreditCard } = useMutation({
        mutationKey: ['generate-card-token'],
        mutationFn: (values: PaymentMethodFormSchema) => {
            return tokenizeCreditCardAction(values)
        },
        onError: (error, variables) => {
            updateToastMessage(
                FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                'error'
            )
            logger.error('generate-card-token mutation failed', {
                error,
                variables,
            })
        },
        onSuccess: (response) => {
            if (!response.ok) {
                handleError(response.error ?? '')
            }
            if (response.ok && response.data?.token) {
                addCartPaymentMethod({
                    id: cartId ?? '',
                    token: response.data.token,
                })
                redirect('confirm-and-book')
            }
        },
    })

    return { tokenizeCreditCard }
}

export const useAddCartPaymentMethod = () => {
    const { data: config } = useBusinessConfig()
    const { updateToastMessage } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
        }))
    )
    const { cartId, updatePaymentMethods, updateCart } = useCartStore(
        useShallow((state) => ({
            cartId: state.cartId,
            updatePaymentMethods: state.updatePaymentMethods,
            updateCart: state.updateCart,
        }))
    )
    const { userToken } = useUserStore(
        useShallow((state) => ({
            userToken: state.clientInformation?.token,
        }))
    )

    const { mutate: addCartPaymentMethod } = useMutation({
        mutationKey: ['add-cart-payment-method', cartId],
        mutationFn: (values: AddCartCardPaymentMethodInput) => {
            return addCartPaymentMethodAction(values, userToken ?? '')
        },
        onError: (error, variables) => {
            updateToastMessage(
                FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                'error'
            )
            logger.error('add-cart-payment-method mutation failed', {
                error,
                variables,
                userToken,
            })
        },
        onSuccess: (response) => {
            if (!response.ok) {
                updateToastMessage(
                    formatErrorMessage(response.error ?? ''),
                    'error'
                )
            }
            if (response.ok && response.data?.addCartCardPaymentMethod) {
                const updatedCart = response.data.addCartCardPaymentMethod.cart
                updatePaymentMethods(
                    updatedCart.availablePaymentMethods as CartItemCardPaymentMethod[]
                )
                updateCart({
                    selectedItems:
                        response.data.addCartCardPaymentMethod.cart
                            .selectedItems,
                    errors: response.data.addCartCardPaymentMethod.cart.errors,
                    availablePaymentMethods:
                        response.data.addCartCardPaymentMethod.cart
                            .availablePaymentMethods,
                })
            }
        },
    })

    return { addCartPaymentMethod }
}

export const useTakeCartOwnership = () => {
    const { data: config } = useBusinessConfig()
    const { updateToastMessage } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
        }))
    )
    const redirect = useRedirect()
    const { userToken, logoutUser } = useUserStore(
        useShallow((state) => ({
            userToken: state.clientInformation?.token,
            logoutUser: state.logoutUser,
        }))
    )

    const handleLogout = () => {
        logoutUser()
        redirect('select-location')
    }

    const { cartId, updatePaymentMethods, updateCart } = useCartStore(
        useShallow((state) => ({
            cartId: state.cartId,
            updatePaymentMethods: state.updatePaymentMethods,
            updateCart: state.updateCart,
        }))
    )

    const { mutate: takeCartOwnership } = useMutation({
        mutationKey: ['take-cart-ownership', cartId],
        mutationFn: (values: TakeCartOwnershipInput) => {
            return takeCartOwnershipAction(values, userToken ?? '')
        },
        onError: (error, variables) => {
            updateToastMessage(
                FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                'error'
            )
            logger.error('take-cart-ownership mutation failed', {
                error,
                variables,
                userToken,
            })
            handleLogout()
        },
        onSuccess: (response, variables) => {
            if (!response.ok) {
                updateToastMessage(
                    formatErrorMessage(FORMATTED_ERROR.SESSION_EXPIRED),
                    'error'
                )
                logger.error('take-cart-ownership mutation failed', {
                    error: response.error,
                    variables,
                    userToken,
                })
                handleLogout()
            }
            if (response.ok && response.data?.takeCartOwnership) {
                const updatedCart = response.data.takeCartOwnership.cart
                updatePaymentMethods(
                    updatedCart.availablePaymentMethods as CartItemCardPaymentMethod[]
                )
                updateCart({
                    selectedItems: updatedCart.selectedItems,
                    errors: updatedCart.errors,
                    availablePaymentMethods:
                        updatedCart.availablePaymentMethods,
                })
            } else {
                handleLogout()
            }
        },
    })

    return { takeCartOwnership }
}

export const useSelectCartPaymentMethod = () => {
    const { data: config } = useBusinessConfig()
    const { updateToastMessage } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
        }))
    )
    const { cartId, updateCart } = useCartStore(
        useShallow((state) => ({
            cartId: state.cartId,
            updateCart: state.updateCart,
        }))
    )

    const { mutate: selectCartPaymentMethod } = useMutation({
        mutationKey: ['select-cart-payment-method', cartId],
        mutationFn: (values: SelectCartPaymentMethodInput) => {
            return selectCartPaymentMethodAction(values)
        },
        onError: (error, variables) => {
            updateToastMessage(
                FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                'error'
            )
            logger.error('select-cart-payment-method mutation failed', {
                error,
                variables,
                vartId: cartId,
            })
        },
        onSuccess: (response) => {
            if (!response.ok) {
                updateToastMessage(
                    formatErrorMessage(response.error ?? ''),
                    'error'
                )
            }
            if (response.ok && response.data?.selectCartPaymentMethod) {
                const updatedCart = response.data.selectCartPaymentMethod.cart
                updateCart({
                    selectedItems: updatedCart.selectedItems,
                    errors: updatedCart.errors,
                })
            }
        },
    })

    return { selectCartPaymentMethod }
}

export const useCheckoutCart = () => {
    const redirect = useRedirect()
    const { data: config } = useBusinessConfig()
    const { updateToastMessage, serviceCategory } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
            serviceCategory: state.serviceCategory,
        }))
    )
    const { cartId, locationName, giftCardAmount, location, client } =
        useCartStore(
            useShallow((state) => ({
                cartId: state.cartId,
                locationName: state.cart?.location?.name,
                giftCardAmount: state.giftCardAmount,
                location: state.cart?.location,
                client: state.cart?.clientInformation,
            }))
        )
    const sendEvent = useAnalytics()
    const { triggerKlaviyoEvent } = useTriggerKlaviyoEvent()
    const { data: businessLocationData } = useBusinessLocation()
    const { tz } = useLocationStore()

    const { mutate: checkoutCart } = useMutation({
        mutationKey: ['checkout-cart', cartId],
        mutationFn: () => {
            return checkoutCartAction({
                id: cartId ?? '',
            })
        },
        onError: (error) => {
            updateToastMessage(
                FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                'error'
            )
            logger.error('checkout-cart mutation failed', {
                error,
                cartId: cartId,
            })
        },
        onSuccess: (response) => {
            if (!response.ok) {
                updateToastMessage(
                    formatErrorMessage(response.error ?? ''),
                    'error'
                )
            }
            if (response.ok && response.data?.checkoutCart) {
                /** Analytics Starts */
                const updatedCart = response.data.checkoutCart.cart
                const purchasedItem = updatedCart.selectedItems[0]
                const payload: Partial<AnalyticsEventPayload> = {
                    location_name: locationName,
                    amount: updatedCart.summary.subtotal / 100,
                }
                if (serviceCategory === CategoryType.Service) {
                    payload.appointment_booked = purchasedItem.item.name
                    payload.appointment_date_and_time = updatedCart.startTime
                    sendEvent('appointment_booked', payload)
                    // Klaviyo event starts
                    triggerKlaviyoEvent({
                        event: 'Booking Completed',
                        properties: {
                            location_selected: location?.name,
                            treatment_selected:
                                updatedCart.selectedItems[0].item.name,
                            appointment_date: formatDate(
                                updatedCart.startTime,
                                'EEEE, LLLL do'
                            ), // Wednesday, January 29th
                            appointment_time: formatDate(
                                new TZDate(
                                    updatedCart.startTime,
                                    tz ?? businessLocationData?.tz
                                ),
                                'h:mm aa'
                            ),
                        },
                    })
                    if (client) {
                        sendMetaConversionEventAction({
                            eventName: 'Purchase',
                            client,
                            custom_data: {
                                content_type: 'service',
                                value: updatedCart.summary.subtotal / 100,
                                currency: 'USD',
                                contents: [
                                    {
                                        id: purchasedItem.item.name,
                                        quantity: 1,
                                    },
                                ],
                            },
                        })
                    }
                    // Klaviyo event ends
                }
                if (serviceCategory === CategoryType.MembershipPlan) {
                    payload.membership_selected = purchasedItem.item.name
                    sendEvent('membership_purchased', payload)
                }
                if (serviceCategory === CategoryType.Package) {
                    payload.package_selected = purchasedItem.item.name
                    payload.package_price = formatPrice(purchasedItem.price)
                    sendEvent('package_purchased', payload)
                }
                if (serviceCategory === CategoryType.GiftCard) {
                    payload.gift_card_amount = formatPrice(giftCardAmount)
                    sendEvent('gift_card_purchased', payload)
                }
                /** Analytics Ends */
                redirect('confirmation')
            }
        },
    })

    return { checkoutCart }
}

export const useAddCartOffer = () => {
    const { data: config } = useBusinessConfig()
    const { updateToastMessage } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
        }))
    )
    const { cartId, updateCart } = useCartStore(
        useShallow((state) => ({
            cartId: state.cartId,
            updateCart: state.updateCart,
        }))
    )
    const [customError, setCustomError] = useState('')

    const { mutate: addCartOffer } = useMutation({
        mutationKey: ['add-cart-offer', cartId],
        mutationFn: (offerCode: string) => {
            return addCartOfferAction({
                id: cartId ?? '',
                offerCode,
            })
        },
        onError: (error, variables) => {
            updateToastMessage(
                FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                'error'
            )
            logger.error('add-cart-offer mutation failed', {
                error,
                variables,
                cartId: cartId,
            })
        },
        onSuccess: (response) => {
            if (!response.ok) {
                if (response.error.includes(BLVD_ERROR.INVALID_CART_OFFER)) {
                    setCustomError(FORMATTED_ERROR.INVALID_CART_OFFER)
                    return false
                }
                updateToastMessage(
                    formatErrorMessage(response.error ?? ''),
                    'error'
                )
            }
            if (response.ok && response.data?.addCartOffer) {
                setCustomError('')
                const updatedCart = response.data.addCartOffer.cart
                updateCart({
                    offers: updatedCart.offers,
                    summary: updatedCart.summary,
                    errors: updatedCart.errors,
                })
            }
        },
    })

    return { addCartOffer, addCartOfferError: customError }
}

export const useRemoveCartOffer = () => {
    const { data: config } = useBusinessConfig()
    const { updateToastMessage } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
        }))
    )
    const { cartId, updateCart } = useCartStore(
        useShallow((state) => ({
            cartId: state.cartId,
            updateCart: state.updateCart,
        }))
    )

    const { mutate: removeCartOffer } = useMutation({
        mutationKey: ['remove-cart-offer', cartId],
        mutationFn: (offerId: string) => {
            return removeCartOfferAction({
                id: cartId ?? '',
                offerId,
            })
        },
        onError: (error, variables) => {
            updateToastMessage(
                FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                'error'
            )
            logger.error('checkout-cart mutation failed', {
                error,
                variables,
                cardId: cartId,
            })
        },
        onSuccess: (response) => {
            if (!response.ok) {
                updateToastMessage(
                    formatErrorMessage(response.error ?? ''),
                    'error'
                )
            }
            if (response.ok && response.data?.removeCartOffer) {
                const updatedCart = response.data.removeCartOffer.cart
                updateCart({
                    offers: updatedCart.offers,
                    summary: updatedCart.summary,
                    errors: updatedCart.errors,
                })
            }
        },
    })

    return { removeCartOffer }
}

export const useAddCartSelectedGiftCardItem = () => {
    const { clearCartAsync } = useCartClear()
    const { data: config } = useBusinessConfig()
    const { updateToastMessage } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
        }))
    )
    const redirect = useRedirect()
    const { cartId, selectedItems, updateCart } = useCartStore(
        useShallow((state) => ({
            cartId: state.cartId,
            selectedItems: state.cart?.selectedItems,
            updateCart: state.updateCart,
        }))
    )
    const { mutate: addCartSelectedGiftCardItem } = useMutation({
        mutationKey: ['add-cart-selected-gift-card-item', cartId],
        mutationFn: async (values: AddCartSelectedGiftCardItemInput) => {
            /**
             * Only one gift card is allowed per cart
             * Hence clear cart and then add gift cart item
             */
            if (selectedItems && selectedItems.length > 0) {
                await clearCartAsync()
            }
            return addCartSelectedGiftCardItemAction(values)
        },
        onError: (error, variables) => {
            updateToastMessage(
                FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                'error'
            )
            logger.error('add-cart-selected-gift-card-item mutation failed', {
                error,
                variables,
            })
        },
        onSuccess: (response) => {
            if (!response.ok) {
                updateToastMessage(
                    formatErrorMessage(response.error ?? ''),
                    'error'
                )
            }
            if (response.ok && response.data?.addCartSelectedGiftCardItem) {
                const updatedCart =
                    response.data.addCartSelectedGiftCardItem.cart
                updateCart({
                    selectedItems: updatedCart.selectedItems,
                    summary: updatedCart.summary,
                    errors: updatedCart.errors,
                })
                redirect('gift-card-details')
            }
        },
    })
    return { addCartSelectedGiftCardItem }
}

export const useCreateCartGiftCardItemEmailFulfillment = () => {
    const { data: config } = useBusinessConfig()
    const { updateToastMessage } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
        }))
    )
    const { updateCartSelectedGiftCardItem } =
        useUpdateCartSelectedGiftCardItem()
    const { cartId, giftCardDesign, updateCart } = useCartStore(
        useShallow((state) => ({
            cartId: state.cartId,
            giftCardDesign: state.giftCardDesign,
            updateCart: state.updateCart,
        }))
    )
    const { mutate: createCartGiftCardItemEmailFulfillment } = useMutation({
        mutationKey: ['create-cart-gift-card-item-email-fulfillment', cartId],
        mutationFn: async (
            values: CreateCartGiftCardItemEmailFulfillmentInput
        ) => {
            return createCartGiftCardItemEmailFulfillmentAction(values)
        },
        onError: (error, variables) => {
            updateToastMessage(
                FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                'error'
            )
            logger.error(
                'create-cart-gift-card-item-email-fulfillment mutation error',
                {
                    variables,
                    error,
                    cartId: cartId,
                }
            )
        },
        onSuccess: (response, variables) => {
            if (!response.ok) {
                updateToastMessage(
                    formatErrorMessage(response.error ?? ''),
                    'error'
                )
            }
            if (
                response.ok &&
                response.data?.createCartGiftCardItemEmailFulfillment
            ) {
                const updatedCart =
                    response.data.createCartGiftCardItemEmailFulfillment.cart
                updateCart({
                    selectedItems: updatedCart.selectedItems,
                    summary: updatedCart.summary,
                    errors: updatedCart.errors,
                })

                updateCartSelectedGiftCardItem({
                    id: variables.id,
                    itemId: variables.itemId,
                    giftCardDesignId: giftCardDesign?.id,
                })
            }
        },
    })
    return { createCartGiftCardItemEmailFulfillment }
}

export const useUpdateCartSelectedGiftCardItem = () => {
    const { data: config } = useBusinessConfig()
    const { updateToastMessage } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
        }))
    )
    const redirect = useRedirect()
    const { cartId, updateCart } = useCartStore(
        useShallow((state) => ({
            cartId: state.cartId,
            updateCart: state.updateCart,
        }))
    )
    const { mutate: updateCartSelectedGiftCardItem } = useMutation({
        mutationKey: ['create-cart-gift-card-item-email-fulfillment', cartId],
        mutationFn: async (values: UpdateCartSelectedGiftCardItemInput) => {
            return updateCartSelectedGiftCardItemAction(values)
        },
        onError: (error, variables) => {
            updateToastMessage(
                FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                'error'
            )
            logger.error(
                'create-cart-gift-card-item-email-fulfillment mutation failed',
                {
                    error,
                    variables,
                }
            )
        },
        onSuccess: (response) => {
            if (!response.ok) {
                updateToastMessage(
                    formatErrorMessage(response.error ?? ''),
                    'error'
                )
            }
            if (response.ok && response.data?.updateCartSelectedGiftCardItem) {
                const updatedCart =
                    response.data.updateCartSelectedGiftCardItem.cart
                updateCart({
                    selectedItems: updatedCart.selectedItems,
                    summary: updatedCart.summary,
                    errors: updatedCart.errors,
                })

                redirect('confirm-and-book')
            }
        },
    })
    return { updateCartSelectedGiftCardItem }
}

export const useRedirectFromConfirmation = () => {
    const { data: config } = useBusinessConfig()
    const { updateToastMessage, setIsLoading } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
            setIsLoading: state.setIsLoading,
        }))
    )
    const { getCartAsync } = useGetCart()
    const { clientInformation } = useUserStore(
        useShallow((state) => ({
            clientInformation: state.clientInformation,
        }))
    )
    const { updateCartId, updatePaymentMethods } = useCartStore(
        useShallow((state) => ({
            updateCartId: state.updateCartId,
            updatePaymentMethods: state.updatePaymentMethods,
        }))
    )
    const { setServiceCategory } = useGlobalStore(
        useShallow((state) => ({
            setServiceCategory: state.setServiceCategory,
        }))
    )
    const redirect = useRedirect()

    const { mutate: redirectFromConfirmation } = useMutation({
        mutationKey: ['redirect-from-confirmation'],
        mutationFn: (values: RedirectFromConfirmationInput) => {
            setIsLoading(true)
            return redirectFromConfirmationAction(
                values.locationId,
                clientInformation
            )
        },
        onError: (error, variables) => {
            updateToastMessage(
                FORMATTED_ERROR.GENERIC(config?.businessName ?? ''),
                'error'
            )
            setIsLoading(false)
            logger.error('redirect-from-confirmation mutation failed', {
                error,
                variables,
            })
        },
        onSuccess: async (response, variables) => {
            if (!response.ok) {
                updateToastMessage(
                    formatErrorMessage(response.error ?? ''),
                    'error'
                )
            }
            if (response.ok && response.data?.takeCartOwnership) {
                const cartId = response.data.takeCartOwnership.cart.id
                updateCartId(cartId)
                await getCartAsync(cartId)
                setServiceCategory(variables.categoryType)
                redirect(variables.nextStep)
                updatePaymentMethods(
                    response.data.takeCartOwnership.cart
                        .availablePaymentMethods as CartItemCardPaymentMethod[]
                )
                setIsLoading(false)
            }
        },
    })

    return { redirectFromConfirmation }
}
