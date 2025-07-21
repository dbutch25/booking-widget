'use client'

import { Button } from '@/components/ui/button'
import { Typography } from '@/components/ui/typography'
import {
    CartAvailableGiftCardItem,
    CategoryType,
    Client,
} from '@/lib/graphql/types'
import {
    useAddSelectedBookableItem,
    useAddStaffVariant,
    useCartClear,
    useCheckoutCart,
    useCreateCart,
    useReserveCartBookableItems,
} from '@/lib/react-query/mutations/cart'
import { useTriggerKlaviyoEvent } from '@/lib/react-query/mutations/klaviyo'

import { cn } from '@/lib/tailwind'
import { useCartStore } from '@/lib/zustand/stores/cart'
import { DEFAULT_PROFESSIONAL } from '@/lib/zustand/stores/constant'
import { useGlobalStore } from '@/lib/zustand/stores/global'
import { useLocationStore } from '@/lib/zustand/stores/location'
import { AnalyticsEventPayload } from '@/lib/zustand/stores/types'
import { useUserStore } from '@/lib/zustand/stores/user'
import { formatPrice } from '@/utils/helpers'
import {
    useAnalytics,
    useRedirect,
    useUpdateCartClientInformation,
} from '@/utils/hooks'
import { useMutationState } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useShallow } from 'zustand/shallow'

export const StepContinue = () => {
    const { createCart } = useCreateCart()
    const redirect = useRedirect()
    const sendEvent = useAnalytics()

    const pendingMutation = useMutationState({
        filters: { status: 'pending' },
        select: (mutation) => mutation.state.status,
    })
    const { reserveCartBookableItems } = useReserveCartBookableItems()
    const { currentStep, serviceCategory, isNavigating } = useGlobalStore(
        useShallow((state) => ({
            currentStep: state.currentStep,
            serviceCategory: state.serviceCategory,
            isNavigating: state.isNavigating,
        }))
    )
    const { addSelectedBookableItem } = useAddSelectedBookableItem()
    const { checkoutCart } = useCheckoutCart()
    const { clientInformation } = useUserStore(
        useShallow((state) => ({
            clientInformation: state.clientInformation,
        }))
    )
    const { locationId } = useLocationStore(
        useShallow((state) => ({
            locationId: state.locationId,
        }))
    )
    const {
        selectedTime,
        selectedService,
        selectedStaff,
        resetCart,
        updateGiftCardAmount,
        selectedItems,
        errors,
        cartId,
        availableItems,
        summary,
        location,
    } = useCartStore(
        useShallow((state) => ({
            selectedTime: state.selectedTime,
            selectedService: state.selectedService,
            selectedStaff: state.selectedStaff,
            resetCart: state.resetCart,
            updateGiftCardAmount: state.updateGiftCardAmount,
            selectedItems: state.cart?.selectedItems,
            errors: state.cart?.errors,
            cartId: state.cartId,
            availableItems: state.availableItems,
            summary: state.cart?.summary,
            location: state.cart?.location,
        }))
    )
    const { addStaffVariant } = useAddStaffVariant()
    const { cartClear, clearCartAsync } = useCartClear()
    const handleTreatmentYes = () => {
        redirect('treatment-info-change-date')
    }
    const updateCartClientInformation = useUpdateCartClientInformation()
    const { triggerKlaviyoEvent } = useTriggerKlaviyoEvent()

    const getLabel = useMemo(() => {
        if (currentStep === 'treatment-info-change-date') {
            return 'Change Date'
        }
        if (currentStep === 'confirm-and-book') {
            if (serviceCategory === CategoryType.Service) {
                return 'Book'
            }
            return 'Purchase'
        }
        return 'Continue'
    }, [currentStep])

    const shouldBeDisabled = useMemo(() => {
        if (isNavigating) {
            return true
        }

        switch (currentStep) {
            case 'select-location':
                return !locationId

            case 'service-menu':
                return !serviceCategory

            case 'select-services':
                return !(selectedItems && selectedItems.length > 0)

            case 'select-date-time':
                return !selectedTime?.id

            case 'treatment-info-change-date':
                return false // Enabled all time

            case 'confirm-and-book':
                return errors?.length !== 0
            case 'treatment-info':
                return false
            default:
                return true
        }
    }, [
        currentStep,
        locationId,
        serviceCategory,
        errors,
        selectedTime?.id,
        isNavigating,
        selectedItems,
    ])

    const handleSelectDateAndTime = () => {
        /**
         * If any professional is selected and other staff is assigned to service
         * Then clear cart and add service again without staff variant
         */
        if (
            selectedStaff.id === DEFAULT_PROFESSIONAL.id &&
            selectedService &&
            selectedService.selectedStaffVariant?.id
        ) {
            cartClear()
            addSelectedBookableItem({
                itemId: selectedService?.item.id ?? '',
                itemName: selectedService.item.name,
            })
        } else if (selectedStaff.id !== DEFAULT_PROFESSIONAL.id) {
            /**
             * if selected service has no staff assigned
             */
            if (
                (selectedService && !selectedService.selectedStaffVariant) ||
                (selectedService &&
                    selectedService.selectedStaffVariant &&
                    selectedService.selectedStaffVariant.id !==
                        selectedStaff.id)
            ) {
                addStaffVariant()
            }
        }
        reserveCartBookableItems()
    }

    const handleContinueServiceMenu = async () => {
        /**
         * Take cart ownership if user is logged in
         *
         * In this case user logged in before confirm and book screen
         */
        if (cartId && clientInformation?.token) {
            updateCartClientInformation(
                cartId ?? '',
                clientInformation.client as Client // NOSONAR
            )
        }
        if (selectedItems && selectedItems.length > 0) {
            const item = availableItems.find(
                (i) =>
                    i.categoryType === serviceCategory &&
                    i.id === selectedItems[0].item.id
            )
            if (!item) {
                await clearCartAsync()
            }
        }
        /** Analytics Starts */
        const payload: Partial<AnalyticsEventPayload> = {
            location_name: location?.name,
            page_name_view: serviceCategory,
        }
        if (serviceCategory === CategoryType.Service) {
            sendEvent('service_menu_viewed', payload)
            triggerKlaviyoEvent({
                event: 'Booking Started',
                properties: {
                    location_selected: location?.name,
                },
            })
        }
        if (
            serviceCategory === CategoryType.MembershipPlan ||
            serviceCategory === CategoryType.Product ||
            serviceCategory === CategoryType.Package
        ) {
            sendEvent('product_menu_viewed', payload)
        }
        /** Analytics Ends */

        if (serviceCategory === CategoryType.GiftCard) {
            /** Analytics Starts */
            sendEvent('gift_card_selected', payload)
            triggerKlaviyoEvent({
                event: 'Gift Card Selected',
                properties: {
                    location_selected: location?.name,
                },
            })
            /** Analytics Ends */
            const giftCardItem = availableItems.find(
                (item) => item.categoryType === CategoryType.GiftCard
            ) as CartAvailableGiftCardItem | null | undefined
            if (giftCardItem?.pricePresets) {
                const firstOption = giftCardItem.pricePresets.toSorted(
                    (a, b) => a - b
                )[0]
                updateGiftCardAmount(firstOption)
            }
            redirect('gift-card-amount-selection')
            return false
        }
        redirect('select-services')
    }

    const handleContinue = async () => {
        switch (currentStep) {
            case 'select-location':
                if (locationId) {
                    if (locationId !== location?.id) {
                        resetCart()
                    }
                    createCart(locationId)
                }
                break

            case 'service-menu':
                handleContinueServiceMenu()
                break

            case 'select-services':
                switch (serviceCategory) {
                    case CategoryType.Service:
                        redirect('select-date-time')
                        break
                    case CategoryType.MembershipPlan:
                    case CategoryType.Package:
                        redirect('confirm-and-book')
                        break
                    default:
                        redirect('select-date-time')
                }
                break
            case 'treatment-info-change-date':
                redirect('select-date-time')
                break

            case 'treatment-info':
                redirect('confirm-and-book')
                break

            case 'select-date-time':
                handleSelectDateAndTime()
                break

            case 'confirm-and-book':
                /** Analytics Starts */
                sendEvent('book_now_clicked', {
                    location_name: location?.name,
                    appointment_date_and_time: selectedTime?.time,
                })
                /** Analytics Ends */
                checkoutCart()
                break

            default:
                break
        }
    }

    switch (currentStep) {
        case 'treatment-info':
            return (
                <article
                    className={cn(
                        'w-full fixed bottom-[-150px] left-0 transition-all origin-bottom overflow-hidden',
                        {
                            'bottom-0': !shouldBeDisabled,
                        }
                    )}
                >
                    <div className="mx-auto max-w-[522px] bg-white px-6 py-6 flex gap-2 items-center justify-between"></div>
                    <Button
                        size="full"
                        onClick={handleTreatmentYes}
                        variant={'outline'}
                    >
                        Yes
                    </Button>
                    <Button
                        size="full"
                        onClick={handleContinue}
                        className="border-2 border-primary"
                    >
                        No
                    </Button>
                </article>
            )
        case 'select-services':
            return (
                <article
                    className={cn(
                        'w-full fixed bottom-[-150px] left-0 transition-all origin-bottom overflow-hidden',
                        {
                            'bottom-0': !shouldBeDisabled,
                        }
                    )}
                >
                    <div className="flex gap-4 mx-auto max-w-[522px] bg-white px-6 py-6">
                        <div className="flex-1 flex flex-col justify-center ">
                            <Typography variant="subtitle" weight="semi-bold">
                                {formatPrice(summary?.subtotal || 0)}
                            </Typography>
                            <Typography
                                variant="body-small"
                                className="text-neutral-80"
                            >
                                {serviceCategory === CategoryType.Service && (
                                    <>
                                        <span>1 service</span>
                                        {selectedItems &&
                                            selectedItems.length > 1 && (
                                                <span>
                                                    {' '}
                                                    • {selectedItems.length -
                                                        1}{' '}
                                                    add-ons
                                                </span>
                                            )}
                                    </>
                                )}
                                {serviceCategory ===
                                    CategoryType.MembershipPlan && (
                                    <span>Membership</span>
                                )}
                                {serviceCategory === CategoryType.Package && (
                                    <span>Package</span>
                                )}
                            </Typography>
                        </div>
                        <Button
                            className="flex-1"
                            size="full"
                            disabled={
                                shouldBeDisabled || pendingMutation.length > 0
                            }
                            onClick={handleContinue}
                        >
                            {getLabel}
                        </Button>
                    </div>
                </article>
            )
        case 'add-new-payment-method':
        case 'confirmation':
            return null
        case 'select-location':
        case 'service-menu':
        case 'select-date-time':
        default:
            return (
                <article
                    className={cn(
                        'w-full fixed bottom-[-150px] left-0 transition-all origin-bottom overflow-hidden',
                        {
                            'bottom-0': !shouldBeDisabled,
                        }
                    )}
                >
                    <div className="mx-auto max-w-[522px] bg-white px-6 py-6">
                        <Button
                            size="full"
                            disabled={
                                shouldBeDisabled || pendingMutation.length > 0
                            }
                            onClick={handleContinue}
                        >
                            {pendingMutation.length > 0
                                ? 'Loading...'
                                : getLabel}
                        </Button>
                    </div>
                </article>
            )
    }
}
