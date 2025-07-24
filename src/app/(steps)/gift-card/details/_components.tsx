'use client'

import { Calendar as CalendarIcon } from '@/assets/icons/calendar'
import { SecondaryHeader } from '@/components/common/secondary-header'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import { Typography } from '@/components/ui/typography'
import { CartAvailableGiftCardItem } from '@/lib/graphql/types'
import { cn } from '@/lib/tailwind'
import { useCartStore } from '@/lib/zustand/stores/cart'
import { useUserStore } from '@/lib/zustand/stores/user'
import { formatPrice, manualDateFormatting } from '@/utils/helpers'
import { useRedirect } from '@/utils/hooks'
import { EMAIL_REGEX } from '@/utils/regex'
import { zodResolver } from '@hookform/resolvers/zod'
import { format } from 'date-fns'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useShallow } from 'zustand/shallow'

const formSchema = z.object({
    fromName: z
        .string({ required_error: 'From name required' })
        .min(2, 'From name required'),
    recipientName: z
        .string({ required_error: "Recipient's name is required" })
        .min(2, "Recipient's name is required"),
    recipientEmail: z
        .string({
            message: "Recipient's email is required",
        })
        .regex(EMAIL_REGEX, {
            message: 'Valid email required',
        }),
    sendDate: z.date({
        required_error: 'Send date is required',
    }),
})

type FormSchema = z.infer<typeof formSchema>

export const GiftCardDetails = () => {
    const { clientInformation } = useUserStore(
        useShallow((state) => ({
            clientInformation: state.clientInformation,
        }))
    )
    const {
        giftCardAmount,
        updateGiftEmailFulfillment,
        selectedItems,
        cartId,
        giftEmailFulfillment,
    } = useCartStore(
        useShallow((state) => ({
            giftCardAmount: state.giftCardAmount,
            updateGiftEmailFulfillment: state.updateGiftEmailFulfillment,
            selectedItems: state.cart?.selectedItems,
            cartId: state.cartId,
            giftEmailFulfillment: state.giftEmailFulfillment,
        }))
    )
    const form = useForm<FormSchema>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            fromName: giftEmailFulfillment?.senderName ?? '',
            recipientEmail: giftEmailFulfillment?.recipientEmail ?? '',
            recipientName: giftEmailFulfillment?.recipientName ?? '',
        },
    })

    const [isCalendarOpen, setIsCalendarOpen] = useState<boolean>(false)
    const redirect = useRedirect()
    const { errors } = form.formState

    const giftCardItem =
        selectedItems &&
        (selectedItems.find(
            (item) => item.__typename === 'CartGiftCardItem'
        ) as CartAvailableGiftCardItem | null | undefined)

    useEffect(() => {
        if (
            clientInformation?.client.firstName &&
            clientInformation?.client.lastName
        ) {
            form.setValue(
                'fromName',
                `${clientInformation?.client.firstName ?? ''} ${clientInformation?.client.lastName ?? ''}`
            )
        }
    }, [clientInformation])

    const onSubmit = async (values: FormSchema) => {
        // console added for US timezone testing
        console.log('Gift card details', values.sendDate)
        console.log(manualDateFormatting(values.sendDate))
        /** Updating it to store as gift card message is in next screen */
        updateGiftEmailFulfillment({
            id: cartId ?? '',
            itemId: giftCardItem?.id ?? '',
            recipientEmail: values.recipientEmail,
            recipientName: values.recipientName,
            senderName: values.fromName,
            deliveryDate: manualDateFormatting(values.sendDate),
            messageFromSender: '',
        })
        redirect('gift-card-customization')
    }

    return (
        <div className="relative section-padding-bottom overflow-auto">
            <SecondaryHeader stepCount={2} />
            <div className="p-6">
                <Typography
                    variant={'heading'}
                    asElement="h3"
                    weight={'semi-bold'}
                    className="pb-4"
                >
                    Gift Card Details
                </Typography>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <Typography
                            variant={'subtitle'}
                            asElement="h4"
                            weight={'semi-bold'}
                            className="py-4"
                        >
                            Who is this gift card from?
                        </Typography>

                        <FormField
                            control={form.control}
                            name="fromName"
                            render={({ field }) => (
                                <FormItem className="mb-4">
                                    <FormControl>
                                        <Input
                                            label="From"
                                            errorMessage={
                                                errors.fromName?.message
                                            }
                                            {...field}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />

                        <Typography
                            variant={'subtitle'}
                            asElement="h4"
                            weight={'semi-bold'}
                            className="pb-4"
                        >
                            Who is this gift card for?
                        </Typography>

                        <FormField
                            control={form.control}
                            name="recipientName"
                            render={({ field }) => (
                                <FormItem className="mb-4">
                                    <FormControl>
                                        <Input
                                            label="Recipient’s name"
                                            errorMessage={
                                                errors.recipientName?.message
                                            }
                                            {...field}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="recipientEmail"
                            render={({ field }) => (
                                <FormItem className="mb-4">
                                    <FormControl>
                                        <Input
                                            label="Recipient’s email"
                                            errorMessage={
                                                errors.recipientEmail?.message
                                            }
                                            {...field}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />

                        <Typography
                            variant={'subtitle'}
                            asElement="h4"
                            weight={'semi-bold'}
                            className="pb-4"
                        >
                            When do you want us to send it?
                        </Typography>

                        <FormField
                            control={form.control}
                            name="sendDate"
                            render={({ field }) => (
                                <FormItem className="mb-4">
                                    <Popover open={isCalendarOpen}>
                                        <PopoverTrigger
                                            asChild
                                            onClick={() =>
                                                setIsCalendarOpen(true)
                                            }
                                        >
                                            <FormControl>
                                                <Button
                                                    variant={'outline'}
                                                    size={'full'}
                                                    className={cn(
                                                        'px-4 py-4 border border-border-secondary text-neutral-80',
                                                        {
                                                            'text-text-primary':
                                                                field.value,
                                                            'border-border-destructive':
                                                                errors.sendDate
                                                                    ?.message,
                                                        }
                                                    )}
                                                >
                                                    {field.value ? (
                                                        format(
                                                            field.value,
                                                            'PPP'
                                                        )
                                                    ) : (
                                                        <span>Pick a date</span>
                                                    )}
                                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                </Button>
                                            </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent
                                            className="w-auto p-0"
                                            align="start"
                                            onInteractOutside={() =>
                                                setIsCalendarOpen(false)
                                            }
                                            onPointerDownOutside={() =>
                                                setIsCalendarOpen(false)
                                            }
                                        >
                                            <Calendar
                                                mode="single"
                                                onDayClick={() =>
                                                    setIsCalendarOpen(false)
                                                }
                                                selected={field.value}
                                                onSelect={field.onChange}
                                                disabled={{
                                                    before: new Date(),
                                                }}
                                                initialFocus
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="fixed bottom-0 left-0 w-full z-10">
                            <div className="max-widget-width grid grid-cols-2 gap-2 items-center  p-6">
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
                    </form>
                </Form>
            </div>
        </div>
    )
}
