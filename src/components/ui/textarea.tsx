import * as React from 'react'

import { cn } from '@/lib/tailwind'
import { Typography } from './typography'

export interface TextAreaProps
    extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    errorMessage?: string
    label?: string
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextAreaProps>(
    ({ className, label, errorMessage, placeholder, ...props }, ref) => {
        return (
            <div className="relative bg-inherit">
                <textarea
                    className={cn(
                        'flex min-h-[160px] w-full border border-border-secondary bg-white focus:border-border-primary rounded-sm outline-none px-4 py-2 text-base ring-offset-background placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50',
                        className,
                        {
                            'border-destructive': errorMessage,
                            'peer pt-[20px]': label,
                        }
                    )}
                    placeholder={label ? ' ' : (placeholder ?? '')}
                    ref={ref}
                    {...props}
                />
                {label && (
                    <div className="w-[calc(100%-4px)] bg-white min-h-6 absolute top-[1px] left-[2px]">
                        <Typography
                            variant={'body'}
                            weight={'semi-bold'}
                            asElement="span"
                            className="transition-all top-[17px] left-[17px] absolute  duration-300 transform -translate-y-3 scale-75 z-10 origin-[0] start-[17px] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3 text-neutral-80"
                        >
                            {label}
                        </Typography>
                    </div>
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
Textarea.displayName = 'Textarea'

export { Textarea }
