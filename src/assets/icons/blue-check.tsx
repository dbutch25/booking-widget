import { HTMLAttributes } from 'react'

export const BlueCheckIcon = ({
    ...props
}: HTMLAttributes<HTMLOrSVGElement>) => {
    return (
        <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            {...props}
        >
            <rect width="24" height="24" rx="12" fill="currentColor" />
            <path
                d="M9.59625 14.9062L6.46875 11.7787L5.40375 12.8362L9.59625 17.0287L18.5962 8.02869L17.5387 6.97119L9.59625 14.9062Z"
                fill="white"
            />
        </svg>
    )
}
