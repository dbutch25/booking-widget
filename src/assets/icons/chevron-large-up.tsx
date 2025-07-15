import { HTMLAttributes } from 'react'

export const ChevronLargeUp = ({
    ...props
}: HTMLAttributes<HTMLOrSVGElement>) => {
    return (
        <svg
            width="20"
            height="12"
            viewBox="0 0 20 12"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            {...props}
        >
            <path
                d="M18.23 12L20 10.23L10 0.23L0 10.23L1.77 12L10 3.77L18.23 12Z"
                fill="#222222"
            />
        </svg>
    )
}
