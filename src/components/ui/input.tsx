import { cn } from '@/lib/tailwind'
import { cva, type VariantProps } from 'class-variance-authority'
import * as React from 'react'
import { Typography } from './typography'

const inputVariants = cva(
    'h-14 border border-border-secondary bg-white focus:border-border-primary rounded-sm outline-none px-4 py-2',
    {
        variants: {
            widthSize: {
                default: 'w-full',
                md: 'w-auto',
            },
            intent: {
                default: '',
                danger: 'border-border-destructive',
            },
        },
        defaultVariants: {
            intent: 'default',
            widthSize: 'default',
        },
    }
)

export interface InputProps
    extends React.InputHTMLAttributes<HTMLInputElement>,
        VariantProps<typeof inputVariants> {
    errorMessage?: string
    label?: string
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
    (
        {
            className,
            widthSize,
            errorMessage,
            label,
            id,
            placeholder,
            ...props
        },
        ref
    ) => {
        const componentId = React.useId()

        return (
            <div className="relative bg-inherit">
                <input
                    {...props}
                    id={id ?? componentId}
                    placeholder={label ? ' ' : (placeholder ?? '')}
                    className={`${cn(
                        inputVariants({
                            widthSize,
                            className,
                            intent: errorMessage ? 'danger' : 'default',
                        })
                    )} ${label && 'peer pt-[20px]'}`}
                    ref={ref}
                />
                {label && (
                    <Typography
                        variant={'body'}
                        weight={'semi-bold'}
                        htmlFor={id ?? componentId}
                        asElement="label"
                        className="transition-all top-[17px] left-[17px] absolute  duration-300 transform -translate-y-3 scale-75 z-10 origin-[0] start-[17px] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3 text-neutral-80"
                    >
                        {label}
                    </Typography>
                )}
                {!!errorMessage && (
                    <Typography
                        variant={'body-small'}
                        intent={'destructive'}
                        className="mt-1"
                    >
                        {errorMessage}
                    </Typography>
                )}
            </div>
        )
    }
)

Input.displayName = 'Input'

export { Input, inputVariants }
