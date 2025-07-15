import { HTMLAttributes } from 'react'

export const PlusSignIcon = ({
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
            <rect width="24" height="24" rx="12" fill="#EBEBEB" />
            <path
                d="M17.25 12.75H12.75V17.25H11.25V12.75H6.75002V11.25H11.25V6.75H12.75V11.25H17.25V12.75Z"
                fill="#222222"
            />
        </svg>
    )
}
