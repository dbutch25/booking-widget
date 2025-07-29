'use client'

import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Typography } from '@/components/ui/typography'
import { useTokenizeCreditCard } from '@/lib/react-query/mutations/cart'
import { formatCardNumber, formatExpirationDate } from '@/utils/helpers'
import {
    CARD_EXPIRATION,
    CARD_NUMBER_REGEX,
    CARD_NUMBER_REGEX_AMEX,
    CARD_NUMBER_REGEX_DINERS,
} from '@/utils/regex'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

const formSchema = z
    .object({
        name: z.string().min(2, 'Please enter valid name'),
        cardNumber: z.string().refine(
            (value) => {
                if (CARD_NUMBER_REGEX.test(value)) {
                    return true
                }
                const cardNumber = value.replaceAll(' ', '')
                const isDiners = CARD_NUMBER_REGEX_DINERS.test(cardNumber)
                return isDiners
            },
            {
                message: 'Please enter a valid credit card number',
            }
        ),
        expiration: z.string().regex(CARD_EXPIRATION, {
            message: 'Please enter a valid card expiration',
        }),
        securityCode: z
            .string()
            .min(3, 'Please enter a valid security code')
            .max(4, 'Please enter a valid security code'),
        postalCode: z
            .string()
            .min(5, 'Please enter a valid postal code')
            .max(5, 'Please enter a valid postal code'),
    })
    .refine(
        (data) => {
            const cardNumber = data.cardNumber.replaceAll(' ', '')
            const isAmex = CARD_NUMBER_REGEX_AMEX.test(cardNumber)
            return isAmex
                ? data.securityCode.length === 4
                : data.securityCode.length === 3
        },
        {
            message: 'Please enter a valid security code',
            path: ['securityCode'],
        }
    )

export type PaymentMethodFormSchema = z.infer<typeof formSchema>

export const AddNewPaymentMethodForm = () => {
    const { tokenizeCreditCard } = useTokenizeCreditCard()
    const form = useForm<PaymentMethodFormSchema>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: '',
            cardNumber: '',
            expiration: '',
            securityCode: '',
            postalCode: '',
        },
    })

    const { setValue } = form
    const { errors } = form.formState

    const onSubmit = async (values: PaymentMethodFormSchema) => {
        tokenizeCreditCard(values)
    }

    const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const input = formatCardNumber(e.target.value)
        setValue('cardNumber', input, { shouldValidate: true })
    }

    const handleExpirationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const input = formatExpirationDate(e.target.value)
        setValue('expiration', input, { shouldValidate: true })
    }

    return (
        <div className="pt-2">
            <Typography
                variant={'heading'}
                asElement="h3"
                weight={'semi-bold'}
                className="pb-4"
            >
                Add Payment Method
            </Typography>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="pb-6">
                    <div>
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem className="mb-4">
                                    <FormControl>
                                        <Input
                                            label="Name on Card"
                                            errorMessage={errors.name?.message}
                                            {...field}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="cardNumber"
                            render={({ field }) => (
                                <FormItem className="mb-4">
                                    <FormControl>
                                        <Input
                                            label="Credit Card Number"
                                            errorMessage={
                                                errors.cardNumber?.message
                                            }
                                            {...field}
                                            onChange={handleCardNumberChange}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                        <div className="grid grid-cols-2 gap-3">
                            <FormField
                                control={form.control}
                                name="expiration"
                                render={({ field }) => (
                                    <FormItem className="mb-4">
                                        <FormControl>
                                            <Input
                                                label="Expiration"
                                                errorMessage={
                                                    errors.expiration?.message
                                                }
                                                placeholder="MM/YY"
                                                maxLength={5}
                                                {...field}
                                                onChange={
                                                    handleExpirationChange
                                                }
                                            />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="securityCode"
                                render={({ field }) => (
                                    <FormItem className="mb-4">
                                        <FormControl>
                                            <Input
                                                label="Security Code"
                                                errorMessage={
                                                    errors.securityCode?.message
                                                }
                                                {...field}
                                            />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                        </div>
                        <FormField
                            control={form.control}
                            name="postalCode"
                            render={({ field }) => (
                                <FormItem className="mb-4">
                                    <FormControl>
                                        <Input
                                            label="Postal Code"
                                            errorMessage={
                                                errors.postalCode?.message
                                            }
                                            {...field}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                    </div>
                    <div className="left-0 bottom-0 fixed w-full z-10">
                        <div className="p-6 max-widget-width">
                            <Button type="submit" size={'full'}>
                                Save
                            </Button>
                        </div>
                    </div>
                </form>
            </Form>
        </div>
    )
}
