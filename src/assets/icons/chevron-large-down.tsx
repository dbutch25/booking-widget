import { HTMLAttributes } from 'react'

export const ChevronLargeDown = ({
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
                d="M1.8701 0.33L0.100098 2.11L10.0001 12L19.9001 2.1L18.1301 0.33L10.0001 8.46L1.8701 0.33Z"
                fill="currentColor"
            />
        </svg>
    )
}
