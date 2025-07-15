'use client'
import Spinner from '@/components/ui/spinner'
import { useAddSelectedPurchasableItem } from '@/lib/react-query/mutations/cart'

import { cn } from '@/lib/tailwind'
import { useCartStore } from '@/lib/zustand/stores/cart'
import { useGlobalStore } from '@/lib/zustand/stores/global'
import { useEffect, useMemo, useState } from 'react'
import { useShallow } from 'zustand/shallow'
import { CategoryItemCard } from './_components'

export const MembershipList = () => {
    const { serviceCategory } = useGlobalStore(
        useShallow((state) => ({ serviceCategory: state.serviceCategory }))
    )
    const { selectedItems, availableItems } = useCartStore(
        useShallow((state) => ({
            selectedItems: state.cart?.selectedItems,
            availableItems: state.availableItems,
        }))
    )
    const [mutating, setMutating] = useState<{
        id: string
        name: string
        price: number
    }>({
        id: '',
        name: '',
        price: 0,
    })
    const { addSelectedPurchasableItem, isLoading } =
        useAddSelectedPurchasableItem()

    const selectedMembershipId = useMemo(() => {
        if (selectedItems && selectedItems.length > 0) {
            return selectedItems[0].item.id
        }
    }, [selectedItems])

    useEffect(() => {
        if (mutating.id) {
            addSelectedPurchasableItem({
                itemId: mutating.id,
                itemName: mutating.name,
                price: mutating.price,
            })
        }
    }, [mutating.id, addSelectedPurchasableItem])

    return (
        <section className={'gap-4 mt-6 flex flex-col'}>
            <div
                className={cn(
                    'transition-all flex justify-center items-center h-0 overflow-hidden',
                    {
                        'h-8': isLoading,
                    }
                )}
            >
                <Spinner />
            </div>
            {availableItems
                .filter((item) => item.categoryType === serviceCategory)
                .map((item) => (
                    <button
                        key={item.id}
                        onClick={() =>
                            setMutating({
                                id: item.id,
                                name: item.name,
                                price: item.listPriceRange.max,
                            })
                        }
                        className={cn('border-b-2 card-outlined', {
                            'border-border-primary': mutating.id
                                ? mutating.id === item.id
                                : selectedMembershipId === item.id,
                        })}
                    >
                        <CategoryItemCard
                            name={item.name}
                            description={item.description ?? ''}
                            price={item.listPriceRange.max}
                        />
                    </button>
                ))}
        </section>
    )
}
