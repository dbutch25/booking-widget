'use client'

import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import { Check } from 'lucide-react'
import * as React from 'react'

import { cn } from '@/lib/tailwind'

const Checkbox = React.forwardRef<
    React.ElementRef<typeof CheckboxPrimitive.Root>,
    React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> & {
        custom?: 'service-addon'
    }
>(({ className, custom, ...props }, ref) => {
    // NOSONAR  TODO: if custom variation increase to more than two, then
    // change this to a switch case
    if (custom) {
        return (
            <CheckboxPrimitive.Root
                ref={ref}
                className={cn(
                    'peer h-[18px] w-[18px] shrink-0 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:text-text-primary active:bg-neutral-200',
                    className
                )}
                {...props}
            >
                <CheckboxPrimitive.Indicator
                    className={cn(
                        'flex items-center justify-center text-current'
                    )}
                >
                    <span className="peer-checked:text-green-100">X</span>
                </CheckboxPrimitive.Indicator>
            </CheckboxPrimitive.Root>
        )
    }

    return (
        <CheckboxPrimitive.Root
            ref={ref}
            className={cn(
                'peer h-[18px] w-[18px] shrink-0 rounded-[3px] border-2 border-icon-primary ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:text-text-primary active:bg-neutral-200',
                className
            )}
            {...props}
        >
            <CheckboxPrimitive.Indicator
                className={cn('flex items-center justify-center text-current')}
            >
                <Check className="h-4 w-4" strokeWidth={4} />
            </CheckboxPrimitive.Indicator>
        </CheckboxPrimitive.Root>
    )
})
Checkbox.displayName = CheckboxPrimitive.Root.displayName

export { Checkbox }
