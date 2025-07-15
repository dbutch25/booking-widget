import { cva, type VariantProps } from 'class-variance-authority'
import * as React from 'react'

import { cn } from '@/lib/tailwind'

const typographyVariants = cva('font-inter', {
    variants: {
        variant: {
            'heading-xl':
                'text-[32px] leading-[38px] tracking[-2%] font-semibold',
            heading: 'text-2xl leading-[28px] tracking[-2%] font-semibold',
            subtitle: 'text-[20px] leading-6',
            body: 'text-base leading-[22px]',
            'body-small': 'text-[14px] leading-5',
            'body-xs': 'text-[12px] leading-4',
        },
        weight: {
            regular: 'font-normal',
            medium: 'font-medium',
            'semi-bold': 'font-semibold',
            bold: 'font-bold',
        },
        intent: {
            default: '',
            success: 'text-success',
            destructive: 'text-destructive',
        },
    },
    defaultVariants: {
        variant: 'body-small',
        weight: 'regular',
        intent: 'default',
    },
})

export interface TypographyProps
    extends React.HTMLAttributes<
            HTMLHeadingElement | HTMLParagraphElement | HTMLLabelElement
        >,
        VariantProps<typeof typographyVariants> {
    htmlFor?: string
    asElement?:
        | 'span'
        | 'p'
        | 'div'
        | 'label'
        | 'h1'
        | 'h2'
        | 'h3'
        | 'h4'
        | 'h5'
        | 'h6'
}

const Typography: React.FC<TypographyProps> = ({
    className,
    variant,
    weight,
    intent,
    asElement,
    ...props
}) => {
    const Component = (() => {
        if (asElement) return asElement

        switch (variant) {
            case 'heading-xl':
                return 'h1'
            case 'heading':
                return 'h2'
            case 'subtitle':
                return 'h3'
            case 'body':
                return 'p'
            case 'body-small':
                return 'p'
            case 'body-xs':
                return 'p'
            default:
                return 'p'
        }
    })()

    return (
        <Component
            {...props}
            className={`${cn(
                typographyVariants({ variant, weight, className, intent })
            )}`}
        />
    )
}

Typography.displayName = 'Typography'

export { Typography, typographyVariants }
