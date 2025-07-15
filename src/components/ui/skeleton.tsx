import { cn } from '@/lib/tailwind'

function Skeleton({
    className,
    ...props
}: Readonly<React.HTMLAttributes<HTMLDivElement>>) {
    return (
        <div
            className={cn(
                'animate-pulse rounded-md bg-surface-secondary',
                className
            )}
            {...props}
        />
    )
}

export { Skeleton }
