import SpinnerIcon from '@/assets/icons/spinner'
import { cn } from '@/lib/tailwind'
import { HTMLAttributes, SVGAttributes } from 'react'

const Spinner = ({
    className,
    svgProps = {},
    ...props
}: HTMLAttributes<HTMLDivElement> & {
    svgProps?: SVGAttributes<SVGElement>
}) => {
    return (
        <div className={cn('spinner animate-spin-slow', className)} {...props}>
            <SpinnerIcon {...svgProps} />
        </div>
    )
}

export default Spinner
