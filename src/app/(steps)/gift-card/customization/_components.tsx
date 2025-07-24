'use client'

import { SecondaryHeader } from '@/components/common/secondary-header'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form'
import { Textarea } from '@/components/ui/textarea'
import { Typography } from '@/components/ui/typography'
import {
    CategoryType,
    CreateCartGiftCardItemEmailFulfillmentInput,
    GiftCardDesign as GiftCardDesignType,
} from '@/lib/graphql/types'
import { useCreateCartGiftCardItemEmailFulfillment } from '@/lib/react-query/mutations/cart'
import { useBusinessLocation } from '@/lib/react-query/queries/business-location.client'
import { cn } from '@/lib/tailwind'
import { useCartStore } from '@/lib/zustand/stores/cart'
import { useGlobalStore } from '@/lib/zustand/stores/global'
import { useLocationStore } from '@/lib/zustand/stores/location'
import { formatPrice } from '@/utils/helpers'
import { TZDate } from '@date-fns/tz'
import { zodResolver } from '@hookform/resolvers/zod'
import { format } from 'date-fns'
import Image from 'next/image'
import { useEffect, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useShallow } from 'zustand/shallow'
import { GiftCardDesign } from '../_components'

const formSchema = z.object({
    messageFromSender: z
        .string()
        .min(0)
        .max(1000, 'Only 1000 characters allowed.'),
})

type FormSchema = z.infer<typeof formSchema>

export const GiftCardCustomization = () => {
    const {
        giftEmailFulfillment,
        giftCardAmount,
        updateGiftEmailFulfillment,
        giftCardDesign,
        updateGiftCardDesign,
    } = useCartStore(
        useShallow((state) => ({
            giftEmailFulfillment: state.giftEmailFulfillment,
            giftCardAmount: state.giftCardAmount,
            updateGiftEmailFulfillment: state.updateGiftEmailFulfillment,
            giftCardDesign: state.giftCardDesign,
            updateGiftCardDesign: state.updateGiftCardDesign,
        }))
    )
    const { serviceCategory } = useGlobalStore(
        useShallow((state) => ({
            serviceCategory: state.serviceCategory,
        }))
    )
    const form = useForm<FormSchema>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            messageFromSender: '',
        },
    })

    const { errors } = form.formState
    const { data: businessData } = useBusinessLocation()
    const giftCardDesignOptions = useMemo(() => {
        if (businessData?.onlineGiftCardSettings) {
            return businessData?.onlineGiftCardSettings.filter(
                (item) => item?.selected
            )
        }
        return []
    }, [businessData?.onlineGiftCardSettings])
    const { tz } = useLocationStore()

    const { createCartGiftCardItemEmailFulfillment } =
        useCreateCartGiftCardItemEmailFulfillment()

    const { selectedGiftCardDesign } = useCartStore(
        useShallow((state) => ({
            selectedGiftCardDesign: state.giftCardDesign,
        }))
    )

    useEffect(() => {
        if (
            serviceCategory === CategoryType.GiftCard &&
            !selectedGiftCardDesign?.id &&
            giftCardDesignOptions.length > 0
        ) {
            updateGiftCardDesign(
                giftCardDesignOptions[0]?.design as GiftCardDesignType
            )
        }
    }, [serviceCategory, selectedGiftCardDesign, giftCardDesignOptions])

    const onSubmit = async (values: FormSchema) => {
        const payload: CreateCartGiftCardItemEmailFulfillmentInput = {
            ...(giftEmailFulfillment as CreateCartGiftCardItemEmailFulfillmentInput),
            messageFromSender: values.messageFromSender,
            deliveryDate: format(
                new TZDate(
                    giftEmailFulfillment?.deliveryDate,
                    tz ?? businessData?.tz
                ),
                'yyyy-MM-dd'
            ),
        }
        updateGiftEmailFulfillment(payload)
        createCartGiftCardItemEmailFulfillment(payload)
    }

    return (
        <div className="relative overflow-scroll">
            <SecondaryHeader stepCount={3} />
            <div className="p-6">
                <Typography
                    variant={'heading'}
                    asElement="h3"
                    weight={'semi-bold'}
                    className="pb-4"
                >
                    Customize Gift Card
                </Typography>
                <GiftCardDesign />
                <div className="flex flex-wrap gap-2 items-center justify-center pb-4">
                    {giftCardDesignOptions.map((item) => {
                        if (!item) {
                            return null
                        }
                        return (
                            <button
                                className={cn(
                                    `w-9 h-9 rounded-full border border-[${item?.design.backgroundColor}] bg-[${item?.design.backgroundColor}]`,
                                    {
                                        'border-border-primary':
                                            giftCardDesign?.id ===
                                            item.design.id,
                                    }
                                )}
                                key={item?.id}
                                onClick={() =>
                                    updateGiftCardDesign(
                                        item.design as GiftCardDesignType
                                    )
                                }
                            >
                                {item?.design.image && (
                                    <Image
                                        src={item.design.image}
                                        alt="Gift cards"
                                        width={36}
                                        height={36}
                                        className="object-cover w-full h-full rounded-full"
                                    />
                                )}
                            </button>
                        )
                    })}
                </div>
                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="section-padding-bottom"
                    >
                        <FormField
                            control={form.control}
                            name="messageFromSender"
                            render={({ field }) => (
                                <FormItem className="mb-4">
                                    <FormControl>
                                        <Textarea
                                            label="Add a personalized message"
                                            errorMessage={
                                                errors.messageFromSender
                                                    ?.message
                                            }
                                            {...field}
                                        />
                                    </FormControl>
                                    <Typography
                                        variant={'body-small'}
                                        className="text-text-secondary text-right"
                                    >
                                        {field.value.length}/1000
                                    </Typography>
                                </FormItem>
                            )}
                        />

                        {giftCardDesign && (
                            <div className="fixed bottom-0 left-0 w-full z-10">
                                <div className="grid grid-cols-2 gap-2 max-widget-width items-center p-6">
                                    <div className="flex flex-col gap-1">
                                        <Typography
                                            variant={'subtitle'}
                                            weight={'semi-bold'}
                                        >
                                            {formatPrice(giftCardAmount)}
                                        </Typography>
                                        <Typography
                                            variant={'body-small'}
                                            className="text-text-secondary"
                                        >
                                            Gift Card
                                        </Typography>
                                    </div>
                                    <Button type="submit">Continue</Button>
                                </div>
                            </div>
                        )}
                    </form>
                </Form>
            </div>
        </div>
    )
}
