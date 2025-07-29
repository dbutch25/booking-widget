'use client'

import LocationPin from '@/assets/icons/location-pin'
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion'
import { Typography } from '@/components/ui/typography'
import { useBusinessConfig } from '@/lib/react-query/queries/business-config.client'
import { BusinessLocationData } from '@/lib/react-query/queries/business-location'
import { useBusinessLocation } from '@/lib/react-query/queries/business-location.client'
import { cn } from '@/lib/tailwind'
import { useLocationStore } from '@/lib/zustand/stores/location'
import { useAnalytics } from '@/utils/hooks'
import { States } from '@/utils/states'
import Link from 'next/link'
import { useMemo } from 'react'
import { useShallow } from 'zustand/shallow'
import { LocationListSkeleton } from './_skeleton'

export const LocationList = () => {
    const { data: config } = useBusinessConfig()

    const { data, error, isLoading } = useBusinessLocation()

    const collapsibleKey = config?.feature.locationCollapsible

    const regionAggregatorMap = useMemo(() => {
        const regionAggregator = new Map<string, BusinessLocationData[]>()
        if (!collapsibleKey) {
            return regionAggregator
        }
        if (data) {
            data.locations.forEach((loc) => {
                // Impossible state, but needed for typescript
                if (!collapsibleKey) {
                    return
                }

                const regionName =
                    collapsibleKey === 'state' && loc.address[collapsibleKey]
                        ? States[
                              loc.address[collapsibleKey] as keyof typeof States
                          ]
                        : (loc.address[collapsibleKey] ?? 'Uncategorized')

                if (regionAggregator.has(regionName)) {
                    regionAggregator.get(regionName)!.push(loc)
                } else {
                    regionAggregator.set(regionName, [loc])
                }
            })
        }
        return regionAggregator
    }, [data, collapsibleKey])

    // prettier-ignore
    if (isLoading && typeof window !== undefined) { // NOSONAR
        return <LocationListSkeleton />
    }

    if (error) {
        return <>Error</>
    }

    if (!data || data.locations.length === 0) {
        return (
            <div className="leading-8 text-center font-bold italic">
                Oops! No Data Available
            </div>
        )
    }

    if (collapsibleKey) {
        return (
            <>
                <Accordion type="single" collapsible>
                    {Array.from(regionAggregatorMap.entries()).map(
                        ([regionName, locations]) => (
                            <RegionContainer
                                regionName={regionName}
                                locations={locations}
                                key={regionName}
                            />
                        )
                    )}
                </Accordion>
                <div>
                    <Link
                        href={'https://www.myodetox.com/locations'}
                        className="hover:text-primary"
                        target="_blank"
                    >
                        Looking for Canadian Locations? Click here
                    </Link>
                </div>
            </>
        )
    }

    return (
        <>
            {data.locations.map((loc) => (
                <LocationItem
                    key={loc.id}
                    id={loc.id}
                    name={loc.name}
                    address={loc.address}
                    phoneNumber={loc.phoneNumber}
                    tz={loc.tz}
                />
            ))}
            <div>
                <Link
                    href={'https://www.myodetox.com/locations'}
                    className="hover:text-primary"
                    target="_blank"
                >
                    Looking for Canadian Locations? Click here
                </Link>
            </div>
        </>
    )
}

const RegionContainer = ({
    regionName,
    locations,
}: {
    regionName: string
    locations: BusinessLocationData[]
}) => {
    return (
        <AccordionItem value={regionName} className="border-0 first:mt-0 mt-4">
            <AccordionTrigger className="accordian-trigger bg-surface-secondary w-full text-left p-4 flex justify-between items-center rounded-sm">
                {regionName}
            </AccordionTrigger>
            <AccordionContent className="flex flex-col gap-4">
                {locations.map((loc) => (
                    <LocationItem
                        id={loc.id}
                        key={loc.id}
                        name={loc.name}
                        address={loc.address}
                        phoneNumber={loc.phoneNumber}
                        tz={loc.tz}
                    />
                ))}
            </AccordionContent>
        </AccordionItem>
    )
}

const LocationItem = ({
    id,
    name,
    address,
    phoneNumber,
    tz,
}: {
    id: string
    name: string
    address: BusinessLocationData['address']
    phoneNumber: string
    tz: string
}) => {
    const sendEvent = useAnalytics()
    const { line1, line2, province, city, state, zip } = address
    const addressLine = [line1, line2, province, city, state, zip]
        .filter((value) => !!value)
        .join(', ')

    const { locationId, setLocation, unsetLocation } = useLocationStore(
        useShallow((state) => ({
            locationId: state.locationId,
            setLocation: state.setLocation,
            unsetLocation: state.unsetLocation,
        }))
    )

    const handleClick = () => {
        if (locationId === id) {
            unsetLocation()
        } else {
            setLocation(id, name, addressLine, phoneNumber, tz)
            /** Analytics Starts */
            sendEvent('location_selected', {
                location_name: name,
            })
            /** Analytics Ends */
        }
    }

    return (
        <button
            className={cn('card-outlined', {
                'border-border-primary': id === locationId,
            })}
            onClick={handleClick}
        >
            <Typography
                variant={'body'}
                weight={'semi-bold'}
                className="flex items-center gap-2"
            >
                <LocationPin /> {name}
            </Typography>
            <Typography
                variant={'body-small'}
                className="text-left text-text-secondary mt-1"
            >
                {addressLine}
            </Typography>
        </button>
    )
}
