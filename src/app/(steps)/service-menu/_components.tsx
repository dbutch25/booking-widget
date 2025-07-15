'use client'
import { Typography } from '@/components/ui/typography'
import { CategoryType } from '@/lib/graphql/types'

import { cn } from '@/lib/tailwind'
import { useCartStore } from '@/lib/zustand/stores/cart'
import { useGlobalStore } from '@/lib/zustand/stores/global'
import { CATEGORY_TYPE_LABELS } from '@/utils/constant'
import { useShallow } from 'zustand/shallow'

export const ServiceMenuItem = ({
    id,
    item,
}: {
    id: CategoryType
    item: string
}) => {
    const { serviceCategory, setServiceCategory } = useGlobalStore(
        useShallow((state) => ({
            serviceCategory: state.serviceCategory,
            setServiceCategory: state.setServiceCategory,
        }))
    )

    return (
        // using native button for empty styling
        <button
            className={cn('card-outlined', {
                'border-border-primary': serviceCategory === id,
            })}
            onClick={() => {
                setServiceCategory(id)
            }}
        >
            <Typography
                variant={'body'}
                weight={'semi-bold'}
                className="flex items-center gap-2 justify-between"
            >
                {item}
            </Typography>
        </button>
    )
}

export const ServiceMenu = () => {
    const { availableCategories, features } = useCartStore(
        useShallow((state) => ({
            availableCategories: state.availableCategories,
            features: state.cart?.features,
        }))
    )

    return (
        <div className="flex flex-col gap-4 mt-6 overflow-hidden">
            {availableCategories
                ?.filter(
                    (category) =>
                        !(
                            category === CategoryType.GiftCard &&
                            !features?.giftCardPurchaseEnabled
                        )
                )
                .map((category) =>
                    CATEGORY_TYPE_LABELS[category] ? (
                        <ServiceMenuItem
                            key={category}
                            id={category}
                            item={CATEGORY_TYPE_LABELS[category]}
                        />
                    ) : null
                )}
        </div>
    )
}
