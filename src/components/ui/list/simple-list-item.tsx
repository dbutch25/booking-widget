import { FC } from 'react'
import { Typography } from '../typography'

interface SimpleListItemProps {
    label: string
    onClick?: () => void
}

const SimpleListItem: FC<SimpleListItemProps> = ({ label, onClick }) => {
    return (
        <button className="card-outlined" onClick={onClick}>
            <Typography variant={'body'} weight={'semi-bold'}>
                {label}
            </Typography>
        </button>
    )
}

export default SimpleListItem
