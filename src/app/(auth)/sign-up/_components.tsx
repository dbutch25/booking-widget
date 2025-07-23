'use client'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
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
    FormLabel,
} from '@/components/ui/form'
import Spinner from '@/components/ui/spinner'
import {
    useCreateUser,
    useSendVerificationCode,
} from '@/lib/react-query/mutations/auth'
import { cn } from '@/lib/tailwind'
import { addCountryCode } from '@/utils/helpers'
import { EMAIL_REGEX, PHONE_NUMBER_REGEX } from '@/utils/regex'

const formSchema = z
    .object({
        firstName: z.string().min(2, {
            message: 'Please enter first name',
        }),
        lastName: z.string().min(2, {
            message: 'Please enter last name',
        }),
        email: z
            .string({
                message: 'Please enter email address',
            })
            .regex(EMAIL_REGEX, {
                message: 'Please enter valid email address',
            }),
        phoneNumber: z.string().regex(PHONE_NUMBER_REGEX, {
            message: 'Please enter valid phone number',
        }),
        newsLetter: z.boolean(),
    })
    .transform((value) => {
        if (PHONE_NUMBER_REGEX.test(value.phoneNumber)) {
            value['phoneNumber'] = addCountryCode(
                value.phoneNumber.replace(/\s/g, '')
            )
        }
        return value
    })

export type SignUpFormType = z.infer<typeof formSchema>

export const SignUpForm = () => {
    const { createUser, isCreateUserPending } = useCreateUser()
    const { isEmailVerificationIsPending } = useSendVerificationCode()
    const form = useForm<SignUpFormType>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            firstName: '',
            lastName: '',
            email: '',
            phoneNumber: '',
            newsLetter: false,
        },
    })
    const { setValue } = form
    const { errors, isValid } = form.formState
    const onSubmit = (data: SignUpFormType) => {
        createUser(data)
    }

    /**
     *
     * This is custom handleChange to prevent user from adding space, -, (,)
     */
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const input = e.target.value
            .replace(' ', '')
            .replace('-', '')
            .replace('(', '')
            .replace(')', '')
        setValue('phoneNumber', input, { shouldValidate: true })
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
                        Create an account
                    </Typography>
                    <Typography variant={'body'} className="pb-6">
                        Enter your information below to create an account.
                    </Typography>

                    <FormField
                        control={form.control}
                        name="firstName"
                        render={({ field }) => (
                            <FormItem className="mb-4">
                                <FormControl>
                                    <Input
                                        label="First Name"
                                        errorMessage={errors.firstName?.message}
                                        {...field}
                                    />
                                </FormControl>
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="lastName"
                        render={({ field }) => (
                            <FormItem className="mb-4">
                                <FormControl>
                                    <Input
                                        label="Last Name"
                                        errorMessage={errors.lastName?.message}
                                        {...field}
                                    />
                                </FormControl>
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem className="mb-4">
                                <FormControl>
                                    <Input
                                        label="Email"
                                        errorMessage={errors.email?.message}
                                        {...field}
                                    />
                                </FormControl>
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="phoneNumber"
                        render={({ field }) => (
                            <FormItem className="mb-4">
                                <FormControl>
                                    <Input
                                        label="Phone Number"
                                        errorMessage={
                                            errors.phoneNumber?.message
                                        }
                                        {...field}
                                        onChange={handleChange}
                                    />
                                </FormControl>
                            </FormItem>
                        )}
                    />

                    <div className="pt-3 mb-5">
                        <FormField
                            control={form.control}
                            name="newsLetter"
                            render={({ field }) => (
                                <FormItem className="flex space-x-2">
                                    <FormControl>
                                        <Checkbox
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                        />
                                    </FormControl>
                                    <FormLabel className="!mt-0">
                                        <Typography>
                                            By entering your email and phone
                                            number, you’re joining the Myo
                                            community. We’ll occasionally send
                                            you updates, insights, and special
                                            offers. Unsubscribe anytime.
                                        </Typography>
                                    </FormLabel>
                                </FormItem>
                            )}
                        />
                    </div>

                    <Button
                        size={'full'}
                        type={'submit'}
                        disabled={!isValid}
                        className={`${cn('', { 'py-[13px]': isCreateUserPending || isEmailVerificationIsPending })}`}
                    >
                        {isCreateUserPending || isEmailVerificationIsPending ? (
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
