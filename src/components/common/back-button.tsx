import ChevronLargeLeft from '@/assets/icons/chevron-large-left'
import { cn } from '@/lib/tailwind'
import { FC } from 'react'
import { Typography } from '../ui/typography'

const BackButton: FC<React.HTMLAttributes<HTMLDivElement>> = ({
    className,
    ...props
}) => {
    return (
        <div
            className={cn('flex items-center gap-3 cursor-pointer', className)}
            {...props}
        >
            <ChevronLargeLeft />
            <Typography variant={'body'} weight={'semi-bold'}>
                Back
            </Typography>
        </div>
    )
}

export default BackButton
