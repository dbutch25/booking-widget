'use client'

import { SecondaryHeader } from '@/components/common/secondary-header'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import Spinner from '@/components/ui/spinner'
import { Typography } from '@/components/ui/typography'
import { useSendVerificationCode } from '@/lib/react-query/mutations/auth'
import { cn } from '@/lib/tailwind'
import { useUserStore } from '@/lib/zustand/stores/user'
import { addCountryCode } from '@/utils/helpers'
import { EMAIL_REGEX, FIRST_ALPHABET, PHONE_NUMBER_REGEX } from '@/utils/regex'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useShallow } from 'zustand/shallow'

const formSchema = z
    .object({
        phoneOrEmail: z.string().refine(
            (value) => {
                return EMAIL_REGEX.test(value) || PHONE_NUMBER_REGEX.test(value)
            },
            {
                message: 'Please enter a valid email or phone number',
            }
        ),
    })
    .transform((value) => {
        if (PHONE_NUMBER_REGEX.test(value.phoneOrEmail)) {
            value['phoneOrEmail'] = addCountryCode(
                value.phoneOrEmail.replace(/\s/g, '')
            )
        }
        return value
    })

type FormSchema = z.infer<typeof formSchema>

export const LoginForm = ({
    fromConfirmAndBook = false,
}: {
    fromConfirmAndBook?: boolean
}) => {
    const { setLoggedInUserValue } = useUserStore(
        useShallow((state) => ({
            setLoggedInUserValue: state.setLoggedInUserValue,
        }))
    )
    const {
        isEmailVerificationIsPending,
        sendVerificationViaEmail,
        isPhoneNumberVerificationIsPending,
        sendVerificationViaPhoneNumber,
    } = useSendVerificationCode()
    const form = useForm<FormSchema>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            phoneOrEmail: '',
        },
    })
    const { setValue } = form
    const { errors, isValid } = form.formState

    /**
     *
     * This is custom handleChange to prevent user from adding space, -, (,)
     */
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let input = e.target.value.replace(' ', '')

        // Check if the input contains only numbers (potential phone number)
        const startsWithLetter = FIRST_ALPHABET.test(input)

        if (!startsWithLetter) {
            input = input.replace('-', '').replace('(', '').replace(')', '')
        }
        setValue('phoneOrEmail', input, { shouldValidate: true })
    }

    const onSubmit = async (values: FormSchema) => {
        if (values.phoneOrEmail) {
            setLoggedInUserValue(values.phoneOrEmail)
            if (PHONE_NUMBER_REGEX.test(values.phoneOrEmail)) {
                sendVerificationViaPhoneNumber(values.phoneOrEmail)
            } else {
                sendVerificationViaEmail(values.phoneOrEmail)
            }
        }
    }

    return (
        <div>
            <Form {...form}>
                {!fromConfirmAndBook && <SecondaryHeader />}
                <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="p-6 pt-0"
                >
                    <Typography
                        variant={fromConfirmAndBook ? 'subtitle' : 'heading'}
                        weight={'semi-bold'}
                        className="py-3"
                    >
                        Log In or Sign Up
                    </Typography>
                    {!fromConfirmAndBook && (
                        <Typography variant={'body'} className="pb-6">
                            Enter your phone number or email address to log in
                            or create an account.
                        </Typography>
                    )}
                    <FormField
                        control={form.control}
                        name="phoneOrEmail"
                        render={({ field }) => (
                            <FormItem className="mb-4">
                                <FormControl>
                                    <Input
                                        label="Phone Number or Email"
                                        errorMessage={
                                            errors.phoneOrEmail?.message
                                        }
                                        {...field}
                                        onChange={handleChange}
                                    />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                    <div className="bg-surface-secondary p-4 rounded-sm mb-4">
                        <Typography>
                            A verification code will be sent to the phone number
                            or email provided.
                        </Typography>
                    </div>
                    <Button
                        size={'full'}
                        type="submit"
                        disabled={!isValid}
                        className={`${cn('', {
                            'py-[13px]':
                                isEmailVerificationIsPending ||
                                isPhoneNumberVerificationIsPending,
                        })}`}
                    >
                        {isEmailVerificationIsPending ||
                        isPhoneNumberVerificationIsPending ? (
                            <Spinner />
                        ) : (
                            'Continue'
                        )}
                    </Button>
                </form>
            </Form>
        </div>
    )
}
