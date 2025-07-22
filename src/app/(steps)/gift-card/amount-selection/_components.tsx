'use client'

import { SecondaryHeader } from '@/components/common/secondary-header'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Typography } from '@/components/ui/typography'
import { CartAvailableGiftCardItem, CategoryType } from '@/lib/graphql/types'
import { useAddCartSelectedGiftCardItem } from '@/lib/react-query/mutations/cart'
import { cn } from '@/lib/tailwind'
import { useCartStore } from '@/lib/zustand/stores/cart'
import { formatPrice } from '@/utils/helpers'
import { GIFT_CARD_AMOUNT } from '@/utils/regex'
import { zodResolver } from '@hookform/resolvers/zod'
import { ChangeEvent } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useShallow } from 'zustand/shallow'

const formSchema = z.object({
    giftAmount: z.string(),
})

type FormSchema = z.infer<typeof formSchema>

export const AmountSelection = () => {
    const { giftCardAmount, updateGiftCardAmount, availableItems, cartId } =
        useCartStore(
            useShallow((state) => ({
                giftCardAmount: state.giftCardAmount,
                updateGiftCardAmount: state.updateGiftCardAmount,
                availableItems: state.availableItems,
                cartId: state.cartId,
            }))
        )
    const form = useForm<FormSchema>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            giftAmount: '',
        },
    })
    const { addCartSelectedGiftCardItem } = useAddCartSelectedGiftCardItem()

    const { setValue, setError } = form

    const { errors } = form.formState

    const giftCardItem = availableItems.find(
        (item) => item.categoryType === CategoryType.GiftCard
    ) as CartAvailableGiftCardItem | null | undefined

    const handleSelectPreset = (amount: number) => {
        updateGiftCardAmount(amount)
        setValue('giftAmount', '')
        setError('giftAmount', {
            message: '',
        })
    }

    if (!giftCardItem) {
        return (
            <div>
                <SecondaryHeader stepCount={1} />
                <Typography
                    className="text-center mt-10"
                    variant="heading"
                    weight="semi-bold"
                >
                    Coming Soon
                </Typography>
            </div>
        )
    }

    const onSubmit = async () => {
        addCartSelectedGiftCardItem({
            id: cartId ?? '',
            itemId: giftCardItem.id,
            itemPrice: giftCardAmount,
        })
    }

    const handleCustomAmount = (e: ChangeEvent<HTMLInputElement>) => {
        const max = giftCardItem.giftCardMax
        const min = giftCardItem.giftCardMin
        const value = e.target.value.replace('$', '')
        const formattedAmount = parseFloat(value) * 100
        const formattedValue = `$${value}`
        setValue('giftAmount', formattedValue)
        updateGiftCardAmount(formattedAmount)
        if (!value) {
            updateGiftCardAmount(0)
            setValue('giftAmount', '')
        }
        if (formattedAmount > max || formattedAmount < min) {
            setError('giftAmount', {
                message: `Enter a custom amount between ${formatPrice(min)} and ${formatPrice(max)}.`,
            })
        } else if (!GIFT_CARD_AMOUNT.test(formattedValue)) {
            setError('giftAmount', {
                message: 'Please enter valid gift card amount',
            })
        } else {
            setError('giftAmount', {
                message: '',
            })
        }
    }

    return (
        <div className="relative">
            <SecondaryHeader stepCount={1} />
            <div className="p-6">
                <Typography
                    variant={'heading'}
                    asElement="h3"
                    weight={'semi-bold'}
                    className="pb-4"
                >
                    Select Gift Card Amount
                </Typography>
                <Typography
                    variant={'heading-xl'}
                    weight={'semi-bold'}
                    className={cn('pt-8 pb-8', {
                        'text-destructive': errors.giftAmount?.message,
                    })}
                >
                    {formatPrice(giftCardAmount)} USD
                </Typography>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        {giftCardItem.pricePresets && (
                            <div className="grid grid-cols-5 gap-3">
                                {giftCardItem.pricePresets
                                    .toSorted((a, b) => a - b)
                                    .map((item) => (
                                        <Button
                                            key={item}
                                            variant={'outline'}
                                            type="button"
                                            className={cn(
                                                'min-w-0 !py-[14px] !px-2 border border-border-secondary text-text-primary',
                                                {
                                                    'bg-text-primary text-white border-text-primary':
                                                        giftCardAmount === item,
                                                }
                                            )}
                                            onClick={() =>
                                                handleSelectPreset(item)
                                            }
                                        >
                                            ${item / 100}
                                        </Button>
                                    ))}
                            </div>
                        )}
                        {giftCardItem.allowCustomAmounts && (
                            <FormField
                                control={form.control}
                                name="giftAmount"
                                render={({ field }) => (
                                    <FormItem className="my-4">
                                        <FormControl>
                                            <Input
                                                label="Custom Amount"
                                                errorMessage={
                                                    errors.giftAmount?.message
                                                }
                                                {...field}
                                                onChange={handleCustomAmount}
                                            />
                                        </FormControl>
                                        {!errors.giftAmount?.message && (
                                            <Typography
                                                variant={'body-small'}
                                                className="text-text-secondary !mt-1"
                                            >
                                                Enter a custom amount between{' '}
                                                {formatPrice(
                                                    giftCardItem.giftCardMin
                                                )}{' '}
                                                and{' '}
                                                {formatPrice(
                                                    giftCardItem.giftCardMax
                                                )}
                                                .
                                            </Typography>
                                        )}
                                    </FormItem>
                                )}
                            />
                        )}
                        {!errors.giftAmount?.message && (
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
                                    <Button
                                        type="submit"
                                        disabled={!giftCardAmount}
                                    >
                                        Continue
                                    </Button>
                                </div>
                            </div>
                        )}
                    </form>
                </Form>
            </div>
        </div>
    )
}
