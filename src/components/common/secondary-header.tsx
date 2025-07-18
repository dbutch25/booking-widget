'use client'
import LocationPin from '@/assets/icons/location-pin'
import { CategoryType } from '@/lib/graphql/types'
import { cn } from '@/lib/tailwind'
import { useGlobalStore } from '@/lib/zustand/stores/global'
import { useLocationStore } from '@/lib/zustand/stores/location'
import { useUserStore } from '@/lib/zustand/stores/user'
import { useRedirect } from '@/utils/hooks'
import { useState } from 'react'
import { useShallow } from 'zustand/shallow'
import { Button } from '../ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { Typography } from '../ui/typography'
import BackButton from './back-button'

export const SecondaryHeader = ({
    showLocation = false,
    showUser = false,
    stepCount,
}: {
    showLocation?: boolean
    showUser?: boolean
    stepCount?: number
}) => {
    const { currentStep, serviceCategory } = useGlobalStore(
        useShallow((state) => ({
            currentStep: state.currentStep,
            serviceCategory: state.serviceCategory,
        }))
    )
    const redirect = useRedirect()

    const { userName } = useUserStore(
        useShallow((state) => ({
            userName: state.clientInformation?.client.firstName,
        }))
    )

    const handleOnBack = () => {
        switch (currentStep) {
            case 'login':
            case 'service-menu': // To be updated if login is skipped
                redirect('select-location')
                break

            case 'verification-code':
            case 'sign-up':
                redirect('login')
                break

            case 'select-services':
                redirect('service-menu')
                break

            case 'select-date-time':
                redirect('select-services')
                break

            case 'treatment-info':
            case 'confirm-and-book':
                switch (serviceCategory) {
                    case CategoryType.Service:
                        redirect('select-date-time')
                        break
                    case CategoryType.GiftCard:
                        redirect('gift-card-customization')
                        break
                    case CategoryType.MembershipPlan:
                    case CategoryType.Package:
                        redirect('select-services')
                        break
                    default:
                        redirect('select-date-time')
                }
                break

            case 'treatment-info-change-date':
                redirect('treatment-info')
                break

            case 'add-new-payment-method':
            case 'verification-code-confirm-and-book':
                redirect('confirm-and-book')
                break

            case 'gift-card-amount-selection':
                redirect('service-menu')
                break

            case 'gift-card-details':
                redirect('gift-card-amount-selection')
                break

            case 'gift-card-customization':
                redirect('gift-card-details')
                break

            default:
                redirect('select-location')
                break
        }
    }

    return (
        <>
            <div className="p-6" data-testid="secondary-header">
                <div className="flex items-center justify-between py-2">
                    {(!showUser || !userName) && (
                        <BackButton onClick={handleOnBack} />
                    )}
                    {showUser && userName && <UserInfo userName={userName} />}
                    {showLocation && <LocationPinName />}
                </div>
            </div>
            {stepCount && <Stepper activeSteps={stepCount} />}
        </>
    )
}

const UserInfo = ({ userName }: { userName: string }) => {
    return (
        <Typography variant="heading" weight={'semi-bold'}>
            Hey, {userName}
        </Typography>
    )
}

const LocationPinName = () => {
    const [tooltipOpenFlag, setTooltipOpenFlag] = useState(false)
    const { locationName, addressLine } = useLocationStore(
        useShallow((state) => ({
            locationName: state.locationName,
            addressLine: state.addressLine,
        }))
    )
    const redirect = useRedirect()

    const handleChangeLocation = () => {
        redirect('select-location')
    }

    return (
        <Popover open={tooltipOpenFlag}>
            {locationName && (
                <PopoverTrigger
                    asChild
                    onClick={() => setTooltipOpenFlag(true)}
                >
                    <Typography
                        variant={'body'}
                        weight={'semi-bold'}
                        className="flex items-center gap-2 underline underline-offset-4 cursor-pointer"
                    >
                        <LocationPin /> {locationName}
                    </Typography>
                </PopoverTrigger>
            )}
            <PopoverContent
                align="end"
                side="bottom"
                className="bg-surface-inverse flex flex-col gap-2 p-4 text-text-text-inverse items-end border-surface-inverse mt-2 text-right"
                onInteractOutside={() => setTooltipOpenFlag(false)}
                onPointerDownOutside={() => setTooltipOpenFlag(false)}
            >
                <div className="w-3 h-3 bg-surface-inverse absolute top-[2px] right-5 rotate-45" />
                <Typography variant="body" weight="semi-bold">
                    {locationName}
                </Typography>
                <Typography variant="body-small" className="text-right">
                    {addressLine}
                </Typography>
                <Button
                    size="small"
                    variant="link"
                    onClick={handleChangeLocation}
                    className="p-0 w-min min-w-min text-text-text-inverse"
                >
                    Change Location
                </Button>
            </PopoverContent>
        </Popover>
    )
}

export const Stepper = ({ activeSteps }: { activeSteps: number }) => {
    const { totalSteps } = useGlobalStore(
        useShallow((state) => ({
            totalSteps: state.totalSteps(),
        }))
    )
    const steps = Array(totalSteps)
        .fill('')
        .map((_, index) => index + 1)

    return (
        <div className="flex items-center justify-between px-6 gap-1 pb-4">
            {steps.map((step) => (
                <div
                    key={`step-${step}`}
                    className={`${cn(
                        'h-2 w-full bg-surface-tertiary rounded-2xl',
                        {
                            'bg-primary': step <= activeSteps,
                        }
                    )}`}
                    role="progressbar" // NOSONAR
                />
            ))}
        </div>
    )
}
