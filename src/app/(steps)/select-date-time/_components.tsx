'use client'

import { Calendar as CalendarIcon } from '@/assets/icons/calendar'
import { Group } from '@/assets/icons/groups'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import Spinner from '@/components/ui/spinner'
import { Typography } from '@/components/ui/typography'
import { CartBookableTime } from '@/lib/graphql/types'
import { useBusinessLocation } from '@/lib/react-query/queries/business-location.client'
import {
    useGetCartBookableTimes,
    useGetStaffVariant,
} from '@/lib/react-query/queries/cart'
import { cn } from '@/lib/tailwind'
import { useCartStore } from '@/lib/zustand/stores/cart'
import { DEFAULT_PROFESSIONAL } from '@/lib/zustand/stores/constant'
import { useLocationStore } from '@/lib/zustand/stores/location'
import { useAnalytics } from '@/utils/hooks'
import { TZDate } from '@date-fns/tz'
import {
    addDays,
    eachDayOfInterval,
    format as formatDate,
    isWithinInterval,
} from 'date-fns'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import { useShallow } from 'zustand/shallow'

const StylistIcon = ({ value }: { value: string }) => {
    if (value === DEFAULT_PROFESSIONAL.id) {
        return <Group />
    } else {
        const initials = value.split(' ')
        return (
            <Typography
                variant={'body-small'}
                weight={'semi-bold'}
                className="w-8 h-8 bg-surface-secondary rounded-full leading-8 text-center"
            >
                {`${initials[0].charAt(0)}`}
                {`${initials[1]?.charAt(0)}`}
            </Typography>
        )
    }
}

export const StylistSelection = () => {
    const { staffVariant } = useGetStaffVariant()
    const { selectedStaff, updateSelectedStaff, resetSelectedTime } =
        useCartStore(
            useShallow((state) => ({
                selectedStaff: state.selectedStaff,
                updateSelectedStaff: state.updateSelectedStaff,
                resetSelectedTime: state.resetSelectedTime,
            }))
        )
    const onStaffChange = (value: string) => {
        resetSelectedTime()
        if (value === DEFAULT_PROFESSIONAL.id) {
            updateSelectedStaff(
                DEFAULT_PROFESSIONAL.id,
                DEFAULT_PROFESSIONAL.value
            )
            return false
        }
        const staff = staffVariant?.find((item) => item.id === value)
        if (staff) {
            updateSelectedStaff(
                staff?.id,
                `${staff?.staff.firstName} ${staff?.staff.lastName}`
            )
        }
    }

    return (
        <div className="mt-6">
            <Select
                defaultValue="any"
                value={selectedStaff.id}
                onValueChange={(value) => onStaffChange(value)}
            >
                <SelectTrigger className="w-[280px]" role="stylist-dropdown">
                    <SelectValue placeholder="Select a fruit" />
                </SelectTrigger>
                <SelectContent>
                    <SelectGroup>
                        <SelectItem value="any">
                            <div className="flex items-center gap-2">
                                <StylistIcon value={DEFAULT_PROFESSIONAL.id} />
                                <Typography variant={'body-small'}>
                                    Any Professional
                                </Typography>
                            </div>
                        </SelectItem>
                        {staffVariant?.map((item) => (
                            <SelectItem
                                value={item.id}
                                key={`stylist-${item.staff.id}`}
                            >
                                <div className="flex items-center gap-2">
                                    {item.staff.avatar &&
                                    !item.staff.avatar.includes('default') ? (
                                        <Image
                                            width={32}
                                            height={32}
                                            className="w-8 h-8 rounded-full object-cover object-top"
                                            src={item.staff.avatar}
                                            alt={`avatar ${item.staff.firstName}`}
                                        />
                                    ) : (
                                        <StylistIcon
                                            value={`${item.staff.firstName} ${item.staff.lastName}`}
                                        />
                                    )}
                                    <Typography variant={'body-small'}>
                                        {`${item.staff.firstName} ${item.staff.lastName}`}
                                    </Typography>
                                </div>
                            </SelectItem>
                        ))}
                    </SelectGroup>
                </SelectContent>
            </Select>
        </div>
    )
}

export const DateSelection = () => {
    const { selectedDate, updateSelectedDate, locationName } = useCartStore(
        useShallow((state) => ({
            selectedDate: state.selectedDate,
            updateSelectedDate: state.updateSelectedDate,
            locationName: state.cart?.location?.name,
        }))
    )
    const [dates, setDates] = useState<Array<Date>>([])
    const [isCalendarOpen, setIsCalendarOpen] = useState<boolean>(false)
    const sendEvent = useAnalytics()

    useEffect(() => {
        const start = selectedDate
        const end = addDays(start, 4)
        if (dates.length === 0) {
            setDates(eachDayOfInterval({ start, end }))
        }
        if (
            !isWithinInterval(selectedDate, {
                start: dates[0],
                end: dates[4],
            })
        ) {
            setDates(eachDayOfInterval({ start, end }))
        }
    }, [selectedDate])

    const updateDateSelection = (date: Date) => {
        updateSelectedDate(date)
        /** Analytics Starts */
        sendEvent('date_selected', {
            location_name: locationName,
            date_selected: formatDate(date, 'EEEE, LLLL do'), // Wednesday, January 29th
        })
        /** Analytics Ends */
    }

    const onDateChange = (date: Date | undefined) => {
        if (date) {
            updateDateSelection(date)
            setIsCalendarOpen(false)
        }
    }

    if (!dates.length) {
        return (
            <output className="flex items-start justify-center p-8">
                <Spinner />
            </output>
        )
    }

    return (
        <div className="py-6">
            <div className="flex items-center justify-between pb-4">
                <Typography variant={'subtitle'}>
                    {formatDate(selectedDate, 'LLLL')}
                </Typography>

                <Popover open={isCalendarOpen}>
                    <PopoverTrigger
                        asChild
                        onClick={() => setIsCalendarOpen(true)}
                    >
                        <CalendarIcon />
                    </PopoverTrigger>
                    <PopoverContent
                        align="end"
                        className="w-auto p-0"
                        onInteractOutside={() => setIsCalendarOpen(false)}
                        onPointerDownOutside={() => setIsCalendarOpen(false)}
                    >
                        <Calendar
                            selected={selectedDate}
                            onDayClick={onDateChange}
                            disabled={{ before: new Date() }}
                            defaultMonth={selectedDate}
                        />
                    </PopoverContent>
                </Popover>
            </div>
            <div className="flex items-center justify-between gap-4">
                {dates.map((item) => {
                    const isCurrentDate =
                        formatDate(selectedDate, 'yyyy-MM-dd') ===
                        formatDate(item, 'yyyy-MM-dd')

                    return (
                        <button
                            className={cn(
                                'rounded-sm border border-border-secondary text-center w-full py-4 cursor-pointer hover:bg-zinc-200',
                                {
                                    'bg-text-primary text-white pointer-events-none':
                                        isCurrentDate,
                                }
                            )}
                            key={`dates-${item}`}
                            onClick={() => updateDateSelection(item)}
                        >
                            <Typography
                                variant={'body-small'}
                                className={cn('text-text-secondary pb-2', {
                                    'text-white': isCurrentDate,
                                })}
                            >
                                {formatDate(item, 'EEE')}
                            </Typography>
                            <Typography weight={'semi-bold'} variant={'body'}>
                                {formatDate(item, 'dd')}
                            </Typography>
                        </button>
                    )
                })}
            </div>
        </div>
    )
}

const RenderSlot = ({
    dates,
    label,
}: {
    dates: CartBookableTime[]
    label: string
}) => {
    const { data: businessLocationData } = useBusinessLocation()
    const { tz } = useLocationStore()
    const { updateSelectedTime, selectedTime, locationName, selectedDate } =
        useCartStore(
            useShallow((state) => ({
                updateSelectedTime: state.updateSelectedTime,
                selectedTime: state.selectedTime,
                selectedDate: state.selectedDate,
                locationName: state.cart?.location?.name,
            }))
        )
    const sendEvent = useAnalytics()

    const updateTimeSlot = (itemId: string, startTime: string) => {
        updateSelectedTime(itemId, startTime)
        /** Analytics Starts */
        sendEvent('appointment_time_selected', {
            location_name: locationName,
            date_selected: formatDate(selectedDate ?? '', 'EEEE, LLLL do'), // Wednesday, January 29th
            time_selected: formatDate(
                new TZDate(startTime, tz ?? businessLocationData?.tz),
                'h:mm aa'
            ),
        })
        /** Analytics Ends */
    }

    if (!dates.length) {
        return null
    }

    return (
        <div className="pb-6">
            <Typography className="pb-2">{label}</Typography>
            <div className="grid grid-cols-4 gap-3">
                {dates.map((item) => (
                    <Button
                        variant={'outline'}
                        className={cn(
                            'text-text-primary py-3 font-normal min-w-0 border border-border-secondary',
                            {
                                'border-border-primary':
                                    selectedTime?.id === item.id,
                            }
                        )}
                        key={`time-${item.startTime}`}
                        onClick={() => updateTimeSlot(item.id, item.startTime)}
                    >
                        {formatDate(
                            new TZDate(
                                item.startTime,
                                tz ?? businessLocationData?.tz
                            ),
                            'h:mm aa'
                        )}
                    </Button>
                ))}
            </div>
        </div>
    )
}

export const TimeSelection = () => {
    const { cartBookableTimes, isCartBookableTimesPending } =
        useGetCartBookableTimes()
    const { selectedStaff } = useCartStore(
        useShallow((state) => ({
            selectedStaff: state.selectedStaff,
        }))
    )

    if (isCartBookableTimesPending) {
        return (
            <output className="flex items-start justify-center p-8">
                <Spinner />
            </output>
        )
    }

    if (
        !cartBookableTimes ||
        (cartBookableTimes?.morning.length === 0 &&
            cartBookableTimes?.afternoon.length === 0 &&
            cartBookableTimes?.evening.length === 0)
    ) {
        return (
            <div className="text-center mx-auto w-[360px] py-10">
                <Typography
                    weight={'semi-bold'}
                    variant={'subtitle'}
                    className="pb-3"
                >
                    {selectedStaff.id !== DEFAULT_PROFESSIONAL.id
                        ? `${selectedStaff.name} has no`
                        : 'No'}{' '}
                    availability for the selected date
                </Typography>
                <Typography variant={'body'}>
                    Please select another date
                </Typography>
            </div>
        )
    }

    return (
        <div>
            <RenderSlot dates={cartBookableTimes.morning} label="Morning" />
            <RenderSlot dates={cartBookableTimes.afternoon} label="Afternoon" />
            <RenderSlot dates={cartBookableTimes.evening} label="Evening" />
        </div>
    )
}
