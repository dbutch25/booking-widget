'use client'

import { AddCard } from '@/assets/icons/add-card'
import { Calendar as CalendarIcon } from '@/assets/icons/calendar'
import { ChevronSmallRight } from '@/assets/icons/chevron-small-right'
import { Close } from '@/assets/icons/close'
import { EditMinusIcon } from '@/assets/icons/edit-minus'
import AmericanExpressCard from '@/assets/images/payment-methods/american-express.png'
import DinersClubCard from '@/assets/images/payment-methods/diners-club.png'
import DiscoverCard from '@/assets/images/payment-methods/discover.png'
import JcbCard from '@/assets/images/payment-methods/jcb.png'
import MasterCard from '@/assets/images/payment-methods/mastercard.png'
import VisaCard from '@/assets/images/payment-methods/visa.png'
import { SecondaryHeader } from '@/components/common/secondary-header'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Typography } from '@/components/ui/typography'
import {
    CartBookableItem,
    CartItemCardPaymentMethod,
    CategoryType,
} from '@/lib/graphql/types'
import {
    useAddCartOffer,
    useCartClear,
    useRemoveCartOffer,
    useRemoveSelectedBookableItem,
    useSelectCartPaymentMethod,
} from '@/lib/react-query/mutations/cart'
import { useBusinessConfig } from '@/lib/react-query/queries/business-config.client'
import { useBusinessLocation } from '@/lib/react-query/queries/business-location.client'
import { ExtendedCardBrand } from '@/lib/react-query/types'
import { cn } from '@/lib/tailwind'
import { useCartStore } from '@/lib/zustand/stores/cart'
import { useGlobalStore } from '@/lib/zustand/stores/global'
import { useLocationStore } from '@/lib/zustand/stores/location'
import { useUserStore } from '@/lib/zustand/stores/user'
import { FORMATTED_ERROR } from '@/utils/constant'
import { formatPrice, isValidCardExpiration } from '@/utils/helpers'
import { useRedirect } from '@/utils/hooks'
import { TZDate } from '@date-fns/tz'
import { zodResolver } from '@hookform/resolvers/zod'
import { format, format as formatDate, parse } from 'date-fns'
import Image from 'next/image'
import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useShallow } from 'zustand/shallow'
import { LoginForm } from '../../(auth)/login/_components'
import { GiftCardDesign } from '../gift-card/_components'

const promoCodeFormSchema = z.object({
    promoCode: z.string().min(1, 'Please enter promo code'),
})

type PromoCodeFormSchema = z.infer<typeof promoCodeFormSchema>

export const SecondaryHeaderComponent = () => {
    const { serviceCategory } = useGlobalStore(
        useShallow((state) => ({
            serviceCategory: state.serviceCategory,
        }))
    )

    return (
        <SecondaryHeader
            stepCount={3}
            showLocation={serviceCategory !== CategoryType.GiftCard}
        />
    )
}

export const BookingDetails = () => {
    const serviceCategory = useGlobalStore(
        useShallow((state) => state.serviceCategory)
    )
    const { data: businessLocationData } = useBusinessLocation()
    const { tz } = useLocationStore()
    const { selectedDate, selectedTime, offers, summary } = useCartStore(
        useShallow((state) => ({
            selectedDate: state.selectedDate,
            selectedTime: state.selectedTime,
            offers: state.cart?.offers ?? [],
            summary: state.cart?.summary,
        }))
    )

    const sectionTitle = useMemo(() => {
        if (serviceCategory === CategoryType.Service) {
            return 'Services'
        } else if (serviceCategory === CategoryType.GiftCard) {
            return 'Gift Card Details'
        } else {
            return 'Order Details'
        }
    }, [serviceCategory])

    const redirect = useRedirect()

    const { removeCartOffer } = useRemoveCartOffer()

    const handleRemoveCartOffer = async (id: string) => {
        removeCartOffer(id)
    }

    const handleEditServices = () => {
        if (serviceCategory === CategoryType.GiftCard) {
            redirect('gift-card-amount-selection')
        } else {
            redirect('select-services')
        }
    }

    return (
        <div className="p-6">
            <Typography
                variant={'heading'}
                asElement="h3"
                weight={'semi-bold'}
                className="pb-4"
            >
                {serviceCategory === CategoryType.Service
                    ? 'Confirm & Book'
                    : 'Review & Purchase'}
            </Typography>
            {serviceCategory === CategoryType.Service && (
                <div className="flex gap-3 mb-8">
                    <CalendarIcon />
                    <div className="flex-1">
                        <Typography variant={'body'}>
                            {formatDate(selectedDate, 'EEEE, LLLL do')}
                        </Typography>
                        <Typography variant={'body'}>
                            {selectedTime?.time &&
                                formatDate(
                                    new TZDate(
                                        selectedTime.time,
                                        tz ?? businessLocationData?.tz
                                    ),
                                    'h:mm aa'
                                )}
                        </Typography>
                    </div>
                    <Button
                        variant={'link'}
                        size={'small'}
                        className="text-text-primary hover:text-primary !min-w-0 px-0"
                        onClick={() => redirect('select-date-time')}
                    >
                        Edit
                    </Button>
                </div>
            )}
            <div className="flex mb-4 items-center">
                <Typography
                    variant={'subtitle'}
                    weight={'semi-bold'}
                    className="flex-1"
                >
                    {sectionTitle}
                </Typography>
                <Button
                    variant={'link'}
                    size={'small'}
                    className="text-text-primary hover:text-primary !min-w-0 px-0"
                    onClick={handleEditServices}
                >
                    Edit
                </Button>
            </div>
            <div className="border-b border-border-secondary mb-6 pb-6 flex flex-col gap-4">
                {serviceCategory === CategoryType.Service && (
                    <ServiceItemDetails />
                )}
                {serviceCategory === CategoryType.GiftCard && (
                    <GiftCardDetails />
                )}
                {serviceCategory === CategoryType.MembershipPlan && (
                    <PurchasableItemDetails />
                )}
                {serviceCategory === CategoryType.Package && (
                    <PurchasableItemDetails />
                )}
            </div>

            <div className="grid grid-cols-[1fr_auto] gap-2 items-end">
                <Typography variant={'body'}>Subtotal</Typography>
                <Typography variant={'body'} className="text-right">
                    {formatPrice(summary?.subtotal ?? 0)}
                </Typography>
                {offers.length > 0 && (
                    <>
                        <div className="flex flex-col gap-2">
                            {offers.map((promo) => (
                                <div className="flex gap-3" key={promo.id}>
                                    <button
                                        onClick={() =>
                                            handleRemoveCartOffer(promo.id)
                                        }
                                        className="cursor-pointer"
                                    >
                                        <EditMinusIcon />
                                    </button>
                                    <Typography
                                        variant={'body'}
                                        className="text-success"
                                    >
                                        Promo: {promo.code}
                                    </Typography>
                                </div>
                            ))}
                        </div>
                        <Typography
                            variant={'body'}
                            className="text-right text-success"
                        >
                            -{formatPrice(summary?.discountAmount ?? 0)}
                        </Typography>
                    </>
                )}
                <Typography variant={'body'}>Tax</Typography>
                <Typography variant={'body'} className="text-right">
                    {formatPrice(summary?.taxAmount ?? 0)}
                </Typography>
                <Typography variant={'body'} weight={'semi-bold'}>
                    Total
                </Typography>
                <Typography
                    variant={'body'}
                    weight={'semi-bold'}
                    className="text-right"
                >
                    {formatPrice(summary?.total ?? 0)}
                </Typography>
            </div>
        </div>
    )
}

const GiftCardDetails = () => {
    const { giftEmailFulfillment } = useCartStore(
        useShallow((state) => ({
            giftEmailFulfillment: state.giftEmailFulfillment,
        }))
    )

    const formateDeliveryDate = (date: string) => {
        const parsedDate = parse(date, 'yyyy-MM-dd', new Date())
        const formattedDate = format(parsedDate, 'EEEE, LLLL do')
        return formattedDate
    }

    return (
        <>
            <GiftCardDesign />
            <div className="flex flex-col gap-2">
                <div className="flex gap-3">
                    <Typography variant={'body'}>From</Typography>
                    <Typography variant={'body'} className="text-right flex-1">
                        {giftEmailFulfillment?.senderName}
                    </Typography>
                </div>
                <div className="flex gap-3">
                    <Typography variant={'body'}>Recipient Name</Typography>
                    <Typography variant={'body'} className="text-right flex-1">
                        {giftEmailFulfillment?.recipientName}
                    </Typography>
                </div>
                <div className="flex gap-3">
                    <Typography variant={'body'}>Recipient Email</Typography>
                    <Typography variant={'body'} className="text-right flex-1">
                        {giftEmailFulfillment?.recipientEmail}
                    </Typography>
                </div>
                <div className="flex gap-3">
                    <Typography variant={'body'}>Send Date</Typography>
                    <Typography variant={'body'} className="text-right flex-1">
                        {formateDeliveryDate(
                            giftEmailFulfillment?.deliveryDate
                        )}
                    </Typography>
                </div>
                {giftEmailFulfillment?.messageFromSender && (
                    <div className="flex gap-3 pt-4">
                        <div className="flex-1 overflow-hidden">
                            <Typography
                                variant={'body'}
                                weight={'semi-bold'}
                                className="pb-2"
                            >
                                Personalized Message
                            </Typography>
                            <Typography
                                variant={'body'}
                                className="break-words"
                            >
                                {giftEmailFulfillment.messageFromSender}
                            </Typography>
                        </div>
                    </div>
                )}
            </div>
        </>
    )
}

const PurchasableItemDetails = () => {
    const { selectedItems } = useCartStore(
        useShallow((state) => ({
            selectedItems: state.cart?.selectedItems,
        }))
    )
    const selectedItem = useMemo(() => {
        if (selectedItems && selectedItems.length > 0) {
            const [selectedItem] = selectedItems

            return selectedItem
        }
        return null
    }, [selectedItems])

    return (
        <>
            {selectedItem && (
                <div className="flex gap-3 relative" key={selectedItem.item.id}>
                    <div className="flex-1">
                        <div className={cn('flex justify-between')}>
                            <Typography variant={'body'}>
                                {selectedItem.item.name}
                            </Typography>
                            <Typography variant={'body'}>
                                {formatPrice(selectedItem.price)}
                            </Typography>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

const ServiceItemDetails = () => {
    const { selectedItems } = useCartStore(
        useShallow((state) => ({
            selectedItems: state.cart?.selectedItems,
        }))
    )
    const [mutatingId, setMutatingId] = useState<string>()
    const selectedServices = useMemo(() => {
        const addOns: Array<string> = []
        const services: Array<string> = [] // Services
        if (selectedItems && selectedItems.length > 0) {
            selectedItems.forEach((item) => {
                services.push(item.item.id)
                item.addons.forEach((addOnItem) => {
                    const uuid = addOnItem.id.split(':').at(-2)
                    if (uuid) {
                        addOns.push(`urn:blvd:Service:${uuid}`)
                    }
                })
            })
        }
        return { addOns, services }
    }, [selectedItems])

    const { removeSelectedBookableItem } = useRemoveSelectedBookableItem()

    const { cartClear } = useCartClear()

    const redirect = useRedirect()

    const handleRemoveAddon = (itemId: string) => {
        setMutatingId(itemId)
        removeSelectedBookableItem({
            itemId,
        })
    }

    const handleRemoveService = (itemId: string) => {
        setMutatingId(itemId)
        cartClear()
        redirect('service-menu')
    }

    return (
        <>
            {selectedItems && (
                <>
                    {selectedItems.map((service) => {
                        if (selectedServices.addOns.includes(service.item.id)) {
                            return null
                        }
                        const clinician =
                            (service as CartBookableItem).selectedStaffVariant
                                ?.staff ?? ''
                        return (
                            <div
                                className="flex gap-3 relative"
                                key={service.item.id}
                            >
                                <button
                                    onClick={() =>
                                        handleRemoveService(service.id)
                                    }
                                    className="cursor-pointer"
                                >
                                    <EditMinusIcon />
                                </button>
                                <div className="flex-1">
                                    <div
                                        className={cn('flex justify-between', {
                                            'mb-3': service.addons.length > 0,
                                        })}
                                    >
                                        <Typography variant={'body'}>
                                            {service.item.name}{' '}
                                            {clinician &&
                                                `with ${clinician.displayName}`}
                                        </Typography>
                                        <Typography variant={'body'}>
                                            {formatPrice(service.price)}
                                        </Typography>
                                    </div>
                                    {service.addons.length > 0 &&
                                        service.addons.map((serviceAddons) => {
                                            const uuid = serviceAddons.id
                                                .split(':')
                                                .at(-2)
                                            const selectedAddon =
                                                selectedItems.find(
                                                    (selectedItem) =>
                                                        selectedItem.item.id ===
                                                        `urn:blvd:Service:${uuid}`
                                                )
                                            if (!uuid || !selectedAddon) {
                                                return null
                                            }

                                            return (
                                                <div
                                                    key={serviceAddons.id}
                                                    className={cn(
                                                        'flex justify-between items-center'
                                                    )}
                                                >
                                                    <Typography
                                                        variant={'body'}
                                                        className="rounded-full bg-surface-secondary p-2 px-4 flex items-center gap-2 relative"
                                                    >
                                                        <label>
                                                            {serviceAddons.name}
                                                        </label>
                                                        <button
                                                            onClick={() =>
                                                                handleRemoveAddon(
                                                                    selectedAddon.id
                                                                )
                                                            }
                                                            disabled={
                                                                selectedAddon.id ===
                                                                mutatingId
                                                            }
                                                            className="cursor-pointer"
                                                        >
                                                            <Close />
                                                        </button>
                                                        {mutatingId ===
                                                            selectedAddon.id && (
                                                            <div className="z-10 pointer-events-none bg-slate-200 opacity-90 animate-pulse absolute inset-0 rounded-full" />
                                                        )}
                                                    </Typography>
                                                    <Typography
                                                        variant={'body'}
                                                    >
                                                        {formatPrice(
                                                            serviceAddons
                                                                .listPriceRange
                                                                .max
                                                        )}
                                                    </Typography>
                                                </div>
                                            )
                                        })}
                                    {mutatingId === service.id && (
                                        <div className="z-10 pointer-events-none bg-slate-200 opacity-90 animate-pulse absolute inset-0 rounded" />
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </>
            )}
        </>
    )
}

export const PromoCode = () => {
    const { addCartOffer, addCartOfferError } = useAddCartOffer()
    const form = useForm<PromoCodeFormSchema>({
        resolver: zodResolver(promoCodeFormSchema),
        defaultValues: {
            promoCode: '',
        },
    })
    const { offers } = useCartStore(
        useShallow((state) => ({
            offers: state.cart?.offers,
        }))
    )
    const { updateToastMessage } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
        }))
    )
    const appliedCodes = useMemo(() => {
        const codes: Array<string> = []
        offers?.forEach(
            (item) => item.applied && codes.push(item.code.toUpperCase())
        )
        return codes
    }, [offers])

    const { errors, isValid } = form.formState

    const onSubmit = async (values: PromoCodeFormSchema) => {
        const code = values.promoCode.toUpperCase()
        if (appliedCodes.includes(code)) {
            updateToastMessage(
                FORMATTED_ERROR.ALREADY_APPLIED_OFFER(values.promoCode),
                'info'
            )
        }
        addCartOffer(values.promoCode)
        form.reset()
    }

    return (
        <div className="p-6 py-0">
            <Form {...form}>
                <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="relative"
                >
                    <FormField
                        control={form.control}
                        name="promoCode"
                        render={({ field }) => (
                            <FormItem className="mb-4">
                                <FormControl>
                                    <Input
                                        label="Enter promo code"
                                        errorMessage={
                                            errors.promoCode?.message ??
                                            addCartOfferError
                                        }
                                        {...field}
                                    />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                    {isValid && (
                        <Button
                            type="submit"
                            variant={'link'}
                            size={'small'}
                            className="text-text-primary hover:text-primary !min-w-0 px-0 absolute right-4 top-2"
                        >
                            <Typography>Apply</Typography>
                        </Button>
                    )}
                </form>
            </Form>
        </div>
    )
}

export const Authentication = () => {
    const { clientInformation } = useUserStore(
        useShallow((state) => ({
            clientInformation: state.clientInformation,
        }))
    )

    if (clientInformation?.client.id) {
        return null
    }

    return <LoginForm fromConfirmAndBook />
}

const getCardImage = (c: string) => {
    const card = c?.toUpperCase()

    switch (card) {
        case ExtendedCardBrand.AmericanExpress:
        case ExtendedCardBrand.Amex:
            return AmericanExpressCard

        case ExtendedCardBrand.Discover:
            return DiscoverCard

        case ExtendedCardBrand.Mastercard:
            return MasterCard

        case ExtendedCardBrand.DC:
        case ExtendedCardBrand.DinersClub:
            return DinersClubCard

        case ExtendedCardBrand.Jcb:
            return JcbCard

        default:
            return VisaCard
    }
}

export const Payment = () => {
    const { data: config } = useBusinessConfig()
    const redirect = useRedirect()
    const { clientInformation } = useUserStore(
        useShallow((state) => ({
            clientInformation: state.clientInformation,
        }))
    )
    const { updateToastMessage, serviceCategory } = useGlobalStore(
        useShallow((state) => ({
            updateToastMessage: state.updateToastMessage,
            serviceCategory: state.serviceCategory,
        }))
    )
    const [showAllPaymentMethods, setShowAllPaymentMethods] = useState(false)
    const { paymentMethods, selectedItems, cartId } = useCartStore(
        useShallow((state) => ({
            paymentMethods: state.paymentMethods,
            selectedItems: state.cart?.selectedItems,
            cartId: state.cartId,
        }))
    )
    const activeCard = useMemo(() => {
        return (
            (selectedItems && // NOSONAR
                selectedItems.length > 0 && // NOSONAR
                selectedItems[0].selectedPaymentMethod && // NOSONAR
                (
                    selectedItems[0]
                        .selectedPaymentMethod as CartItemCardPaymentMethod
                ).id) ||
            null
        )
    }, [selectedItems])

    const { selectCartPaymentMethod } = useSelectCartPaymentMethod()

    const handleAddNewPaymentMethod = () => {
        if (clientInformation?.client.id) {
            redirect('add-new-payment-method')
        } else {
            updateToastMessage(FORMATTED_ERROR.LOGIN_REQUIRED, 'info')
        }
    }

    const handleSelectPaymentMethod = (value: string) => {
        const card = paymentMethods?.find((item) => item.id === value)
        if (card?.__typename !== 'CartItemCardPaymentMethod') {
            return
        }
        if (
            !isValidCardExpiration(
                card.cardExpMonth.toString(),
                (card.cardExpYear % 100).toString()
            )
        ) {
            updateToastMessage(FORMATTED_ERROR.EXPIRED_PAYMENT_METHOD, 'error')
            return
        }
        selectCartPaymentMethod({
            id: cartId ?? '',
            paymentMethodId: value,
        })
    }

    const getPaymentCopy = () => {
        switch (serviceCategory) {
            case CategoryType.GiftCard:
                return `Your card will be charged immediately upon purchasing a gift card. Saved payment methods can only be deleted by a ${config?.businessName} staff member. Please call or visit a ${config?.businessName} location for assistance. Expired payment methods will automatically be removed.`

            case CategoryType.Package:
                return `Your card will be charged immediately upon purchasing a package. Saved payment methods can only be deleted by a ${config?.businessName} staff member. Please call or visit a ${config?.businessName} location for assistance. Expired payment methods will automatically be removed.`

            default:
                return `Your card won’t be charged until after your session is complete. Saved payment methods can only be deleted by a ${config?.businessName} staff member. Please call or visit a ${config?.businessName} location for assistance. Expired payment methods will automatically be removed.`
        }
    }

    return (
        <div className="px-6">
            <div className="flex items-center justify-between">
                <Typography variant={'subtitle'} weight={'semi-bold'}>
                    Pay With
                </Typography>
                {!showAllPaymentMethods && paymentMethods.length > 4 && (
                    <Button
                        variant={'link'}
                        size={'small'}
                        className="min-w-0 text-text-primary font-normal px-0"
                        onClick={() => setShowAllPaymentMethods(true)}
                    >
                        View All
                    </Button>
                )}
            </div>
            <div className="bg-surface-secondary p-4 rounded-sm my-4">
                <Typography>{getPaymentCopy()}</Typography>
            </div>
            {cartId && paymentMethods && (
                <RadioGroup
                    className="pb-3"
                    value={activeCard ?? ''}
                    onValueChange={(value) => handleSelectPaymentMethod(value)}
                >
                    {paymentMethods.map((card, index) => {
                        if (card.__typename !== 'CartItemCardPaymentMethod') {
                            return null
                        }
                        if (index > 3 && !showAllPaymentMethods) {
                            return null
                        }
                        return (
                            <div
                                key={card.id}
                                className="flex items-center space-x-2 py-1"
                            >
                                <RadioGroupItem value={card.id} id={card.id} />
                                <Label
                                    htmlFor={card.id}
                                    className="flex items-center gap-2 w-full cursor-pointer"
                                >
                                    <Image
                                        src={getCardImage(card.cardBrand)}
                                        alt={card.cardBrand}
                                        width={48}
                                        height={32}
                                    />
                                    <span>
                                        <Typography variant={'body-small'}>
                                            ...{card.cardLast4}
                                        </Typography>
                                        <Typography
                                            variant={'body-xs'}
                                            className={cn(
                                                'text-text-secondary',
                                                {
                                                    'text-destructive':
                                                        !isValidCardExpiration(
                                                            card.cardExpMonth.toString(),
                                                            (
                                                                card.cardExpYear %
                                                                100
                                                            ).toString()
                                                        ),
                                                }
                                            )}
                                        >
                                            Exp.{' '}
                                            {`${card.cardExpMonth}/${card.cardExpYear}`}
                                        </Typography>
                                    </span>
                                </Label>
                            </div>
                        )
                    })}
                </RadioGroup>
            )}
            <Button
                variant={'ghost'}
                size={'full'}
                className="px-0 flex justify-between text-text-primary font-normal items-center hover:bg-transparent hover:text-primary"
                onClick={handleAddNewPaymentMethod}
            >
                <span className="flex gap-2 items-center">
                    <AddCard className="!w-6 !h-6" />
                    <span className="cursor-pointer">
                        Add new payment method
                    </span>
                </span>
                <ChevronSmallRight className="!w-6 !h-6" />
            </Button>
        </div>
    )
}

export const Policies = () => {
    const serviceCategory = useGlobalStore(
        useShallow((state) => state.serviceCategory)
    )

    if (serviceCategory !== CategoryType.Service) {
        return null
    }

    return (
        <div className="p-6 pt-3">
            <div className="mb-6">
                <Typography
                    variant={'body'}
                    weight={'semi-bold'}
                    className="mb-2"
                >
                    Cancellation Policy
                </Typography>
                <Typography>
                    Please note: Cancellations with less than 24 hours notice &
                    no-shows result in a charge of 100% of your session total.
                </Typography>
            </div>
            <div>
                <Typography
                    variant={'body'}
                    weight={'semi-bold'}
                    className="mb-2"
                >
                    Communication
                </Typography>
                <Typography>
                    By booking this appointment, you agree to receive text and
                    emails with appointment reminders, account updates, news and
                    special offers. Texts will be sent via auto-SMS. Consent is
                    optional. You can unsubscribe from an email anytime by
                    clicking unsubscribe, and opt out of marketing texts anytime
                    by replying NO PROMOS or all text communication by replying
                    STOP. Text HELP for more info. Message frequency may vary.
                    SMS and data rates may apply.
                </Typography>
            </div>
        </div>
    )
}
