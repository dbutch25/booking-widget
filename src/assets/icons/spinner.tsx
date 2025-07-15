import { SVGAttributes } from 'react'

const SpinnerIcon = ({ ...props }: SVGAttributes<SVGElement>) => {
    return (
        <svg
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            {...props}
        >
            <path
                d="M16 2.66675V8.00008M16 24.0001V29.3334M6.57335 6.57341L10.3467 10.3467M21.6534 21.6534L25.4267 25.4267M2.66669 16.0001H8.00002M24 16.0001H29.3334M6.57335 25.4267L10.3467 21.6534M21.6534 10.3467L25.4267 6.57341"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    )
}

export default SpinnerIcon
