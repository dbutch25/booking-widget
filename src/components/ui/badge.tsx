import { cva, type VariantProps } from 'class-variance-authority'
import * as React from 'react'

import { cn } from '@/lib/tailwind'

const badgeVariants = cva(
    'inline-flex items-center rounded-full border transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
    {
        variants: {
            variant: {
                dark: 'bg-surface-inverse text-white',
                light: 'bg-surface-secondary text-text-primary border-surface-secondary',
            },
            size: {
                small: 'px-4 py-1 text-[14px] font-normal',
                large: 'px-4 py-2 text-base font-semibold',
            },
        },
        defaultVariants: {
            variant: 'dark',
            size: 'large',
        },
    }
)

export interface BadgeProps
    extends React.HTMLAttributes<HTMLDivElement>,
        VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, size, ...props }: BadgeProps) {
    return (
        <div
            className={`${cn(badgeVariants({ variant, size }), className)}`}
            {...props}
        />
    )
}

export { Badge, badgeVariants }
