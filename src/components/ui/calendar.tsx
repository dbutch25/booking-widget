'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import * as React from 'react'
import { DayPicker, StyledComponent } from 'react-day-picker'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/tailwind'

export type CalendarProps = React.ComponentProps<typeof DayPicker>

const LeftIcon = ({ props }: { props: StyledComponent }) => {
    return (
        <ChevronLeft
            className={cn('h-4 w-4', props.className)}
            {...props}
            role="previous-month"
        />
    )
}

const RightIcon = ({ props }: { props: StyledComponent }) => {
    return (
        <ChevronRight
            className={cn('h-4 w-4', props.className)}
            {...props}
            role="next-month"
        />
    )
}

function Calendar({
    className,
    classNames,
    showOutsideDays = true,
    ...props
}: CalendarProps) {
    return (
        <DayPicker
            showOutsideDays={showOutsideDays}
            className={cn(
                'p-3 pt-5 border-zinc-200 border rounded-lg shadow-card-shadow  w-[360px] bg-white',
                className
            )}
            classNames={{
                months: 'flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0',
                month: 'space-y-4',
                caption: 'flex justify-center pt-1 relative items-center',
                caption_start: 'w-full',
                caption_label: 'text-sm font-medium',
                nav: 'space-x-1 flex items-center',
                nav_button: cn(
                    buttonVariants({ variant: 'outline' }),
                    'h-[34px] w-[34px] bg-transparent p-0 !min-w-0 border border-border-secondary text-text-primary'
                ),
                nav_button_previous: 'absolute left-1',
                nav_button_next: 'absolute right-1',
                table: 'w-full border-collapse space-y-1',
                head_row: 'flex',
                head_cell:
                    'text-text-secondary rounded-md w-full font-normal text-[0.8rem] py-2',
                row: 'flex w-full mt-2 gap-1',
                cell: 'h-9 w-full text-center text-sm p-0 relative [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-outside)]:transparent [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20',
                day: cn(
                    buttonVariants({ variant: 'ghost' }),
                    'h-8 w-full p-0 font-semi-bold text-[12px] aria-selected:opacity-100 !min-w-0 text-text-primary cursor-pointer disabled:!bg-white'
                ),
                day_range_end: 'day-range-end',
                day_selected:
                    '!bg-text-primary text-white hover:bg-text-primary hover:text-white focus:bg-text-primary focus:text-white',
                day_today: 'bg-zinc-200',
                day_outside: 'day-outside text-text-secondary',
                day_disabled: 'text-muted-foreground opacity-50',
                day_range_middle:
                    'aria-selected:bg-accent aria-selected:text-accent-foreground',
                day_hidden: 'invisible',
                ...classNames,
            }}
            components={{
                IconLeft: (props) => <LeftIcon props={props} />, //NOSONAR
                IconRight: (props) => <RightIcon props={props} />, //NOSONAR
            }}
            {...props}
        />
    )
}
Calendar.displayName = 'Calendar'

export { Calendar }
