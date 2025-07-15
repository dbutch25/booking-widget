'use client'
import { BlueCheckIcon } from '@/assets/icons/blue-check'
import { PlusSignIcon } from '@/assets/icons/plus-sign-icon'
import SpinnerIcon from '@/assets/icons/spinner'
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion'
import { Typography } from '@/components/ui/typography'
import {
    useAddSelectedBookableItem,
    useRemoveSelectedBookableItem,
} from '@/lib/react-query/mutations/cart'

import { Badge } from '@/components/ui/badge'
import { useBusinessConfig } from '@/lib/react-query/queries/business-config.client'
import { cn } from '@/lib/tailwind'
import { useCartStore } from '@/lib/zustand/stores/cart'
import { useGlobalStore } from '@/lib/zustand/stores/global'
import { formatPrice } from '@/utils/helpers'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useShallow } from 'zustand/shallow'
import { CategoryItemCard } from './_components'

export const ServiceList = () => {
    const [serviceId, setServiceId] = useState<string>()
    const { addSelectedBookableItem, isLoading } = useAddSelectedBookableItem()
    const { serviceCategory } = useGlobalStore(
        useShallow((state) => ({
            serviceCategory: state.serviceCategory,
        }))
    )
    const { data: config } = useBusinessConfig()
    const { selectedItems, features, availableItems, serviceCategories } =
        useCartStore(
            useShallow((state) => ({
                selectedItems: state.cart?.selectedItems,
                features: state.cart?.features,
                availableItems: state.availableItems,
                serviceCategories: state.serviceCategories,
            }))
        )

    const [activeServiceCategory, setActiveServiceCategory] = useState(
        serviceCategories[0]
    )

    const selectedCartService = useMemo(() => {
        if (selectedItems && selectedItems.length > 0) {
            return {
                id: selectedItems[0].item.id,
                name: selectedItems[0].item.name,
            }
        }
    }, [selectedItems])

    const availableAddOns = useMemo(() => {
        if (!selectedItems || selectedItems.length === 0) {
            return []
        }

        const selectedService = selectedItems[0] // the first item on the list will be a service rest will be addons

        const addOns = selectedItems.slice(1)

        return selectedService.addons.map((selectedServiceAddons) => {
            const matchingService = addOns.find(({ item }) => {
                const uuid = item.id.split(':').at(-1)
                if (!uuid) {
                    return false
                }
                return selectedServiceAddons.id.includes(uuid)
            })
            return {
                ...selectedServiceAddons,
                selectedServiceId: matchingService?.id,
            }
        })
    }, [selectedItems])

    if (!features?.serviceAddonsEnabled) {
        return (
            <section className="gap-4 mt-6 flex flex-col">
                {availableItems
                    .filter((item) => item.categoryType === serviceCategory)
                    .map((item) => (
                        <button
                            key={item.id}
                            onClick={() => {
                                addSelectedBookableItem({
                                    itemId: item.id,
                                    itemName: item.name,
                                })
                                setServiceId(item.id)
                            }}
                            className={cn('border-b-2 card-outlined', {
                                'border-border-primary': serviceId
                                    ? serviceId === item.id
                                    : selectedCartService?.id === item.id,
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

    return (
        <Accordion
            value={serviceId ?? selectedCartService?.id}
            onValueChange={(selectedServiceId: string) => {
                addSelectedBookableItem({
                    itemId: selectedServiceId,
                    itemName: selectedCartService?.name ?? '',
                })
                setServiceId(selectedServiceId)
            }}
            type="single"
            className="gap-4 mt-6 flex flex-col"
        >
            {config?.feature.filterServices && (
                <ServicesFilters
                    serviceCategories={serviceCategories}
                    activeServiceCategory={activeServiceCategory}
                    setActiveServiceCategory={setActiveServiceCategory}
                />
            )}
            {availableItems
                .filter((item) => item.categoryType === serviceCategory)
                .filter((item) => {
                    if (config?.feature.filterServices) {
                        return item.categoryName === activeServiceCategory
                    } else {
                        return true
                    }
                })
                .map((item) => (
                    <AccordionItem
                        className={cn('border-b-2 card-outlined', {
                            'border-border-primary': serviceId
                                ? serviceId === item.id
                                : selectedCartService?.id === item.id,
                        })}
                        value={item.id}
                        key={item.id}
                    >
                        <AccordionTrigger
                            className="flex-col items-stretch text-left p-0 hover:no-underline"
                            noIcon
                        >
                            <CategoryItemCard
                                name={item.name}
                                description={item.description ?? ''}
                                price={item.listPriceRange.max}
                                duration={
                                    item.__typename ===
                                    'CartAvailableBookableItem'
                                        ? item.listDurationRange.max
                                        : undefined
                                }
                            />
                        </AccordionTrigger>
                        {!isLoading && availableAddOns.length > 0 && (
                            <AccordionContent asChild>
                                <div className="pt-4 border-t border-b-surface-tertiary">
                                    <Typography
                                        weight="semi-bold"
                                        variant="body-small"
                                        className="mb-4"
                                    >
                                        Available add-ons
                                    </Typography>
                                    <div className="gap-4 flex flex-col">
                                        {availableAddOns.map((option) => (
                                            <AddOnCard
                                                key={option.id}
                                                id={option.id}
                                                name={option.name}
                                                description={
                                                    option.description ?? ''
                                                }
                                                price={
                                                    option.listPriceRange.max
                                                }
                                                selectedServiceId={
                                                    option.selectedServiceId
                                                }
                                            />
                                        ))}
                                    </div>
                                </div>
                            </AccordionContent>
                        )}
                    </AccordionItem>
                ))}
        </Accordion>
    )
}

const ServicesFilters = ({
    serviceCategories,
    activeServiceCategory,
    setActiveServiceCategory,
}: {
    serviceCategories: string[]
    activeServiceCategory: string
    setActiveServiceCategory: React.Dispatch<React.SetStateAction<string>>
}) => {
    const ref = useRef(null)

    const updateServiceCategory = (category: string) => {
        setActiveServiceCategory(category)
    }

    return (
        <div className="flex overflow-x-scroll pb-2" ref={ref}>
            {serviceCategories.map((item) => (
                <Badge
                    key={item}
                    className="py-[6px] cursor-pointer flex-shrink-0"
                    onClick={() => updateServiceCategory(item)}
                    variant={activeServiceCategory === item ? 'dark' : 'light'}
                >
                    {item}
                </Badge>
            ))}
        </div>
    )
}

const AddOnCard = ({
    id,
    name,
    description,
    price,
    selectedServiceId,
}: {
    id: string
    name: string
    description: string
    price: number
    selectedServiceId: string | undefined
}) => {
    const { addSelectedBookableItem, isLoading: addingItemPending } =
        useAddSelectedBookableItem()
    const { removeSelectedBookableItem, isLoading: removingItemPending } =
        useRemoveSelectedBookableItem()
    const [mutatingId, setMutatingId] = useState<string>()

    const isLoading = useMemo(
        () => addingItemPending || removingItemPending,
        [addingItemPending, removingItemPending]
    )

    useEffect(() => {
        if (!isLoading && mutatingId) {
            setMutatingId(undefined)
        }
    }, [isLoading, mutatingId])

    return (
        <label htmlFor={id} key={id} className="flex gap-2">
            <div>
                <input
                    id={id}
                    checked={!!selectedServiceId}
                    type="checkbox"
                    className="peer hidden"
                    onChange={() => {
                        if (selectedServiceId) {
                            removeSelectedBookableItem({
                                itemId: selectedServiceId,
                            })
                        } else {
                            addSelectedBookableItem({
                                itemId: id,
                                itemName: name,
                                isAddOn: true,
                            })
                        }
                        setMutatingId(id)
                    }}
                />
                {isLoading && mutatingId === id && (
                    <SpinnerIcon className="w-6 h-6 animate-spin" />
                )}
                {!isLoading && (
                    <>
                        <BlueCheckIcon
                            className={cn(
                                'peer-checked:inline hidden text-primary'
                            )}
                        />
                        <PlusSignIcon
                            className={cn('peer-checked:hidden inline')}
                        />
                    </>
                )}
            </div>
            <div>
                <Typography
                    variant={'body-small'}
                    className="flex items-center gap-2 justify-between"
                >
                    <span>{name}</span>
                    <span className="font-semibold">+{formatPrice(price)}</span>
                </Typography>
                <Typography
                    variant={'body-small'}
                    className="text-text-secondary mt-1"
                >
                    {description}
                </Typography>
            </div>
        </label>
    )
}
