'use client'
import { SecondaryHeader } from '@/components/common/secondary-header'
import { Typography } from '@/components/ui/typography'
import { CategoryType } from '@/lib/graphql/types'
import { useGlobalStore } from '@/lib/zustand/stores/global'
import { formatPrice, stringToHtmlEncoder } from '@/utils/helpers'
import { useRedirect } from '@/utils/hooks'
import { useEffect } from 'react'
import { useShallow } from 'zustand/shallow'
import { MembershipList } from './_membership-components'
import { ServiceList } from './_service-components'

export const CategoryTypeSwitch = () => {
    const redirect = useRedirect()
    const { categoryType, currentStep } = useGlobalStore(
        useShallow((state) => ({
            categoryType: state.serviceCategory,
            currentStep: state.currentStep,
        }))
    )

    useEffect(() => {
        if (categoryType === undefined) {
            redirect('select-location')
        }
    }, [currentStep, categoryType])

    switch (categoryType) {
        case CategoryType.Service:
            return (
                <>
                    <Typography variant="heading" weight="semi-bold">
                        Select Session Type
                    </Typography>
                    <ServiceList />
                </>
            )
        case CategoryType.MembershipPlan:
            return (
                <>
                    <Typography variant="heading" weight="semi-bold">
                        Select a Membership
                    </Typography>
                    <MembershipList />
                </>
            )
        case CategoryType.Package:
            return (
                <>
                    <Typography variant="heading" weight="semi-bold">
                        Buy a Package
                    </Typography>
                    <MembershipList />
                </>
            )
        default:
            return (
                <Typography
                    className="text-center"
                    variant="heading"
                    weight="semi-bold"
                >
                    Not Implemented
                </Typography>
            )
    }
}

export const CategoryItemCard = ({
    name,
    price,
    description,
    duration,
}: {
    name: string
    price: number
    description: string
    duration?: number
}) => {
    return (
        <>
            <Typography
                variant={'body'}
                weight={'semi-bold'}
                className="flex items-center gap-2 justify-between"
            >
                <span>{name}</span>
                <span>{formatPrice(price)}</span>
            </Typography>
            <Typography variant={'body'} className="text-text-secondary mt-1">
                {duration && `${duration} min`}
            </Typography>
            <Typography
                variant={'body-small'}
                className="text-left text-text-secondary mt-1"
            >
                <span
                    dangerouslySetInnerHTML={{
                        __html: stringToHtmlEncoder(description),
                    }}
                />
            </Typography>
        </>
    )
}

export const SelectService = () => {
    return (
        <>
            <SecondaryHeader showLocation stepCount={1} />
            <div className="p-6">
                <CategoryTypeSwitch />
            </div>
        </>
    )
}
