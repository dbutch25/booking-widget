'use client'

import { Account as AccountIcon } from '@/assets/icons/account'
import { BlueCheckIcon } from '@/assets/icons/blue-check'
import { Calendar as CalendarIcon } from '@/assets/icons/calendar'
import { CardMembership as CardMembershipIcon } from '@/assets/icons/card-membership'
import { GiftCard as GiftCardIcon } from '@/assets/icons/gift-card'
import LocationPin from '@/assets/icons/location-pin'
import { Spa as SpaIcon } from '@/assets/icons/spa'
import { Button } from '@/components/ui/button'
import { Typography } from '@/components/ui/typography'
import {
    CartAvailableBookableItem,
    CartBookableItem,
    CategoryType,
} from '@/lib/graphql/types'
import { useRedirectFromConfirmation } from '@/lib/react-query/mutations/cart'
import { useBusinessConfig } from '@/lib/react-query/queries/business-config.client'
import { useBusinessLocation } from '@/lib/react-query/queries/business-location.client'
import { cn } from '@/lib/tailwind'
import { useCartStore } from '@/lib/zustand/stores/cart'
import { useGlobalStore } from '@/lib/zustand/stores/global'
import { useLocationStore } from '@/lib/zustand/stores/location'
import { convertToHoursMinutes, formatPrice } from '@/utils/helpers'
import { TZDate } from '@date-fns/tz'
import { addMinutes, format, parse, parseISO } from 'date-fns'
import Link from 'next/link'
import { useMemo } from 'react'
import { useShallow } from 'zustand/shallow'
import { GiftCardDesign } from '../gift-card/_components'
import { ConfirmationSkeleton } from './_skeleton'

const ConfirmationCopy = {
    [CategoryType.GiftCard]: {
        title: 'Gift Card Purchased',
        copy: 'A thoughtful surprise is on its way',
    },
    [CategoryType.MembershipPlan]: {
        title: 'Membership Purchased',
        copy: 'Please check your email for additional details.',
    },
    [CategoryType.Service]: {
        title: 'Session Confirmed',
        copy: 'We look forward to seeing you!',
    },
    [CategoryType.Package]: {
        title: 'Package Purchased',
        copy: 'Please check your email for additional details.',
    },
    [CategoryType.Product]: {
        title: 'Product Purchased',
        copy: 'Please check your email for additional details.',
    },
}

const ConfirmationHeader = () => {
    const { serviceCategory } = useGlobalStore()
    if (!serviceCategory) {
        return null
    }
    return (
        <div className="p-6 pb-8 text-center bg-surface-secondary">
            <BlueCheckIcon className="!w-10 !h-10 mx-auto text-primary" />
            <Typography
                variant={'heading'}
                weight={'semi-bold'}
                className="py-2"
            >
                {ConfirmationCopy[serviceCategory].title}
            </Typography>
            <Typography variant={'body'}>
                {ConfirmationCopy[serviceCategory].copy}
            </Typography>
        </div>
    )
}

const RenderServiceAddons = ({
    serviceAddons,
    serviceSelectedItems,
}: {
    serviceAddons: Array<CartAvailableBookableItem>
    serviceSelectedItems: Array<CartBookableItem>
}) => {
    return (
        <>
            {serviceAddons.map((item) => {
                const uuid = item.id.split(':').at(-2)
                const selectedAddon = serviceSelectedItems.find(
                    (selectedItem) =>
                        selectedItem.item.id === `urn:blvd:Service:${uuid}`
                )
                if (!uuid || !selectedAddon) {
                    return null
                }
                return (
                    <Typography variant={'body'} key={item.id}>
                        + {selectedAddon.item.name}
                    </Typography>
                )
            })}
        </>
    )
}

const AppointmentDateAndTime = () => {
    const { selectedTime, selectedDate, selectedItems } = useCartStore(
        useShallow((state) => ({
            selectedTime: state.selectedTime,
            selectedDate: state.selectedDate,
            selectedItems: state.cart?.selectedItems,
        }))
    )
    const { data: businessLocationData } = useBusinessLocation()
    const { tz } = useLocationStore()
    const { data: businessConfig } = useBusinessConfig()

    if (!selectedTime) {
        return null
    }

    const duration = selectedItems?.reduce(
        (acc, item) =>
            acc +
            (item.item as CartAvailableBookableItem).listDurationRange.max,
        0
    )
    const utcStartDate = new TZDate(
        parseISO(selectedTime?.time ?? '').getTime(),
        tz ?? businessLocationData?.tz
    )
    const utcEndDate = addMinutes(utcStartDate, duration ?? 0)
    const calendarStartTime = format(utcStartDate, "yyyyMMdd'T'HHmmss")
    const calendarEndTime = format(utcEndDate, "yyyyMMdd'T'HHmmss")

    return (
        <div className="flex gap-3 mb-8">
            <CalendarIcon />
            <div className="flex-1">
                <Typography variant={'body'}>
                    {/* Wednesday, January 29th */}
                    {format(selectedDate ?? '', 'EEEE, LLLL do')}
                </Typography>
                <Typography variant={'body'}>
                    {format(
                        new TZDate(
                            selectedTime?.time ?? '',
                            tz ?? businessLocationData?.tz
                        ),
                        'h:mm aa'
                    )}
                </Typography>
                <Link
                    href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${businessConfig?.businessName} Appointment&dates=${calendarStartTime}/${calendarEndTime}&ctz=${businessLocationData?.tz}`}
                    target="_blank"
                >
                    <Button
                        variant={'link'}
                        size={'small'}
                        className="text-text-primary hover:text-primary !min-w-0 px-0 text-[14px]"
                    >
                        Add to Calendar
                    </Button>
                </Link>
            </div>
        </div>
    )
}

const AppointmentDetails = () => {
    const { serviceCategory } = useGlobalStore()
    const { addressLine, locationName } = useLocationStore(
        useShallow((state) => ({
            locationName: state.locationName,
            addressLine: state.addressLine,
        }))
    )
    const { giftEmailFulfillment, selectedItems } = useCartStore(
        useShallow((state) => ({
            giftEmailFulfillment: state.giftEmailFulfillment,
            selectedItems: state.cart?.selectedItems,
        }))
    )
    const selectedServicesIds = useMemo(() => {
        const serviceAddons: Array<string> = []
        const services: Array<string> = []
        if (selectedItems && selectedItems.length > 0) {
            selectedItems.forEach((service) => {
                services.push(service.item.id)
                service.addons.forEach((serviceAddonItem) => {
                    const uuid = serviceAddonItem.id.split(':').at(-2)
                    if (uuid) {
                        serviceAddons.push(`urn:blvd:Service:${uuid}`)
                    }
                })
            })
        }
        return { serviceAddons, services }
    }, [selectedItems])

    if (!serviceCategory) {
        return null
    }

    const formateDeliveryDate = (date: string) => {
        const parsedDate = parse(date, 'yyyy-MM-dd', new Date())
        const formattedDate = format(parsedDate, 'EEEE, LLLL do')
        return formattedDate
    }

    return (
        <div className="py-6 border-b border-border-secondary">
            {/* Appointment Date time */}
            {serviceCategory === CategoryType.Service && (
                <AppointmentDateAndTime />
            )}
            {/* Membership Details */}
            {serviceCategory === CategoryType.MembershipPlan &&
                selectedItems &&
                selectedItems.length > 0 && (
                    <>
                        {selectedItems.map((item) => (
                            <div className="flex gap-3 mb-8" key={item.id}>
                                <CardMembershipIcon />
                                <div className="flex-1">
                                    <Typography
                                        variant={'body'}
                                        weight={'semi-bold'}
                                        className="pb-2"
                                    >
                                        {item.item.name}
                                    </Typography>
                                    <Typography variant={'body'}>
                                        {formatPrice(item.price)}
                                    </Typography>
                                </div>
                            </div>
                        ))}
                    </>
                )}
            {serviceCategory === CategoryType.GiftCard && (
                <>
                    {giftEmailFulfillment && (
                        <>
                            <GiftCardDesign />
                            <div className="flex gap-3 mb-8">
                                <AccountIcon />
                                <div className="flex-1">
                                    <Typography
                                        variant={'body'}
                                        weight={'semi-bold'}
                                        className="pb-2"
                                    >
                                        To:{' '}
                                        <span className="font-normal">
                                            {
                                                giftEmailFulfillment?.recipientName
                                            }{' '}
                                            (
                                            {
                                                giftEmailFulfillment?.recipientEmail
                                            }
                                            )
                                        </span>
                                    </Typography>
                                    <Typography
                                        variant={'body'}
                                        weight={'semi-bold'}
                                        className="pb-2"
                                    >
                                        From:{' '}
                                        <span className="font-normal">
                                            {giftEmailFulfillment?.senderName}
                                        </span>
                                    </Typography>
                                </div>
                            </div>
                            {giftEmailFulfillment?.messageFromSender && (
                                <div className="flex gap-3 mb-8">
                                    <GiftCardIcon />
                                    <div className="flex-1 max-w-[calc(100%-36px)]">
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
                                            {
                                                giftEmailFulfillment.messageFromSender
                                            }
                                        </Typography>
                                    </div>
                                </div>
                            )}
                            <div className="flex gap-3">
                                <CalendarIcon />
                                <div className="flex-1">
                                    <Typography
                                        variant={'body'}
                                        weight={'semi-bold'}
                                        className="pb-2"
                                    >
                                        Send Date:{' '}
                                        <span className="font-normal">
                                            {formateDeliveryDate(
                                                giftEmailFulfillment.deliveryDate
                                            )}
                                        </span>
                                    </Typography>
                                </div>
                            </div>
                        </>
                    )}
                </>
            )}
            {/* Location Details */}
            {serviceCategory !== CategoryType.GiftCard && (
                <div
                    className={cn('flex gap-3', {
                        'mb-8': serviceCategory === CategoryType.Service,
                    })}
                >
                    <LocationPin className="!w-6 !h-6" />
                    <div className="flex-1">
                        <Typography
                            variant={'body'}
                            weight={'semi-bold'}
                            className="pb-2"
                        >
                            {locationName}
                        </Typography>
                        <Typography variant={'body'}>{addressLine}</Typography>
                        <Link
                            target="_blank"
                            href={`https://www.google.com/maps/place/${addressLine}`}
                        >
                            <Button
                                variant={'link'}
                                size={'small'}
                                className="text-text-primary hover:text-primary !min-w-0 px-0 text-[14px]"
                            >
                                Get Directions
                            </Button>
                        </Link>
                    </div>
                </div>
            )}
            {/* Service Details */}
            {serviceCategory === CategoryType.Service && (
                <div className="flex gap-3">
                    <SpaIcon />
                    {selectedItems?.map((service) => {
                        if (
                            selectedServicesIds.serviceAddons.includes(
                                service.item.id
                            )
                        ) {
                            return null
                        }
                        return (
                            <div className="flex-1" key={service.id}>
                                <Typography
                                    variant={'body'}
                                    weight={'semi-bold'}
                                    className="pb-2"
                                >
                                    {service.item.name}{' '}
                                    <span className="font-normal">
                                        {convertToHoursMinutes(
                                            (
                                                service.item as CartAvailableBookableItem
                                            ).listDurationRange.max
                                        )}
                                    </span>
                                </Typography>
                                {service.addons &&
                                    service.addons.length > 0 && (
                                        <RenderServiceAddons
                                            serviceAddons={
                                                service.addons as CartAvailableBookableItem[]
                                            }
                                            serviceSelectedItems={
                                                selectedItems as CartBookableItem[]
                                            }
                                        />
                                    )}
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

const WhatNext = () => {
    return (
        <div className="py-6 flex flex-col gap-3 border-b border-border-secondary">
            <SpaIcon />
            <Typography variant={'subtitle'} weight={'semi-bold'}>
                First Session
            </Typography>
            <Typography variant={'body-small'}>
                Be sure to fill out your intake form prior to arrival for a
                speedy check-in.
            </Typography>
            <div>
                <Link
                    href="https://blvd.app/@myodetox/appointments"
                    target="_blank"
                >
                    <Button
                        variant={'default'}
                        size={'small'}
                        className="mt-2 h-[42px]"
                    >
                        Intake Form
                    </Button>
                </Link>
            </div>
        </div>
    )
}

const BuyGiftCard = () => {
    const { serviceCategory } = useGlobalStore(
        useShallow((state) => ({
            serviceCategory: state.serviceCategory,
        }))
    )
    const { locationId } = useLocationStore(
        useShallow((state) => ({
            locationId: state.locationId,
        }))
    )
    const { redirectFromConfirmation } = useRedirectFromConfirmation()

    const redirectToGiftFlow = async () => {
        redirectFromConfirmation({
            categoryType: CategoryType.GiftCard,
            locationId: locationId ?? '',
            nextStep: 'gift-card-amount-selection',
        })
    }

    return (
        <div
            className={cn('py-6 flex flex-col gap-3', {
                'border-b border-border-secondary':
                    serviceCategory === CategoryType.Service,
            })}
        >
            <GiftCardIcon />
            <Typography variant={'subtitle'} weight={'semi-bold'}>
                Give the Gift of FutureProof
            </Typography>
            <Typography variant={'body-small'}>
                Buy a gift card which they can redeem for any services or a
                membership purchase.
            </Typography>
            <div>
                <Button
                    variant={'outline'}
                    size={'small'}
                    className="mt-2 !min-w-0"
                    onClick={redirectToGiftFlow}
                >
                    Buy a Gift Card
                </Button>
            </div>
        </div>
    )
}

const BookAppointment = () => {
    const { locationId } = useLocationStore(
        useShallow((state) => ({
            locationId: state.locationId,
        }))
    )
    const { redirectFromConfirmation } = useRedirectFromConfirmation()

    const redirectToGiftServiceFlow = async () => {
        redirectFromConfirmation({
            categoryType: CategoryType.Service,
            locationId: locationId ?? '',
            nextStep: 'select-services',
        })
    }

    return (
        <div className="py-6 flex flex-col gap-3 border-b border-border-secondary">
            <SpaIcon />
            <Typography variant={'subtitle'} weight={'semi-bold'}>
                Treat Yourself
            </Typography>
            <Typography variant={'body-small'}>
                Schedule an appointment today.
            </Typography>
            <div>
                <Button
                    variant={'outline'}
                    size={'small'}
                    className="mt-2 !min-w-0"
                    onClick={redirectToGiftServiceFlow}
                >
                    Book an Appointment
                </Button>
            </div>
        </div>
    )
}

const RenderConfirmationComponents = () => {
    const { serviceCategory } = useGlobalStore()
    if (serviceCategory === CategoryType.Service) {
        return (
            <>
                <WhatNext />
                <BuyGiftCard />
            </>
        )
    }

    if (serviceCategory === CategoryType.GiftCard)
        return (
            <>
                <BookAppointment />
            </>
        )
    if (serviceCategory === CategoryType.MembershipPlan)
        return (
            <>
                <BookAppointment />
                <BuyGiftCard />
            </>
        )

    return null
}

export const Confirmation = () => {
    const { isLoading } = useGlobalStore(
        useShallow((state) => ({
            isLoading: state.isLoading,
        }))
    )

    if (isLoading) {
        return <ConfirmationSkeleton />
    }

    return (
        <>
            <ConfirmationHeader />
            <div className="px-6">
                <AppointmentDetails />
                <RenderConfirmationComponents />
            </div>
        </>
    )
}
