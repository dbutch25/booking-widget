'use client'

import { Button } from '@/components/ui/button'
import { Typography } from '@/components/ui/typography'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { SecondaryHeader } from '@/components/common/secondary-header'
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormMessage,
} from '@/components/ui/form'
import {
    InputOTP,
    InputOTPGroup as OTPGroup,
    InputOTPSlot as OTPSlot,
} from '@/components/ui/input-otp'
import Spinner from '@/components/ui/spinner'
import { usePasswordLessSignIn } from '@/lib/react-query/mutations/auth'
import { cn } from '@/lib/tailwind'
import { useLocationStore } from '@/lib/zustand/stores/location'
import { formatPhoneNumber } from '@/utils/helpers'
import { useShallow } from 'zustand/shallow'

const formSchema = z.object({
    pin: z.string().min(6, {
        message: 'Incorrect code. Please try again.',
    }),
})

type FormSchema = z.infer<typeof formSchema>

export const VerificationForm = () => {
    const { isPasswordLessSignIn, passwordLessSignIn } = usePasswordLessSignIn()
    const form = useForm<FormSchema>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            pin: '',
        },
    })
    const { locationName, address, phoneNumber } = useLocationStore(
        useShallow((state) => ({
            locationName: state.locationName,
            address: state.addressLine,
            phoneNumber: state.phoneNumber,
        }))
    )

    const { isValid } = form.formState

    const onSubmit = (data: FormSchema) => {
        const code = JSON.parse(JSON.stringify(data.pin, null, 2))
        if (code) {
            passwordLessSignIn(code)
        }
    }

    return (
        <div>
            <Form {...form}>
                <SecondaryHeader />
                <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="p-6 pt-0"
                >
                    <Typography
                        variant={'heading'}
                        weight={'semi-bold'}
                        className="py-3"
                    >
                        Enter 6-digit code
                    </Typography>
                    <Typography variant={'body'} className="pb-6">
                        Enter the one-time password sent to the phone number or
                        email provided.
                    </Typography>
                    <div className="flex mb-6 gap-4">
                        <FormField
                            control={form.control}
                            name="pin"
                            render={({ field }) => (
                                <FormItem className="w-full">
                                    <FormControl>
                                        <InputOTP
                                            maxLength={6}
                                            {...field}
                                            className="flex items-center justify-between"
                                        >
                                            <OTPGroup>
                                                <OTPSlot index={0} />
                                            </OTPGroup>
                                            <OTPGroup>
                                                <OTPSlot index={1} />
                                            </OTPGroup>
                                            <OTPGroup>
                                                <OTPSlot index={2} />
                                            </OTPGroup>
                                            <OTPGroup>
                                                <OTPSlot index={3} />
                                            </OTPGroup>
                                            <OTPGroup>
                                                <OTPSlot index={4} />
                                            </OTPGroup>
                                            <OTPGroup>
                                                <OTPSlot index={5} />
                                            </OTPGroup>
                                        </InputOTP>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                    <Button
                        size={'full'}
                        type="submit"
                        disabled={!isValid}
                        className={`${cn('', { 'py-[13px]': isPasswordLessSignIn })}`}
                    >
                        {isPasswordLessSignIn ? <Spinner /> : 'Continue'}
                    </Button>
                    <Button size={'full'} variant={'link'} className="my-4">
                        Resend Code
                    </Button>
                    <div className="bg-surface-secondary p-4 rounded-sm text-center">
                        <Typography weight={'semi-bold'} className="pb-1">
                            Not receiving code?
                        </Typography>
                        <Typography className="pb-5">
                            Call our clinic directly to schedule your session.
                        </Typography>
                        <Typography weight={'semi-bold'} className="pb-1">
                            {locationName}
                        </Typography>
                        {address && (
                            <Typography className="pb-1">{address}</Typography>
                        )}
                        {phoneNumber && (
                            <a href={`tel:${phoneNumber}`}>
                                <Button variant={'link'}>
                                    {formatPhoneNumber(phoneNumber, true)}
                                </Button>
                            </a>
                        )}
                    </div>
                </form>
            </Form>
        </div>
    )
}
