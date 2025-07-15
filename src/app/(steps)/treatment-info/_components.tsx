'use client'

import { SecondaryHeader } from '@/components/common/secondary-header'
import { Typography } from '@/components/ui/typography'
import { TREATMENTS } from './constants'

export const TreatmentInfo = () => {
    return (
        <div>
            <SecondaryHeader showLocation={true} stepCount={3} />
            <div className="p-6">
                <Typography
                    variant={'heading'}
                    asElement="h3"
                    weight={'semi-bold'}
                    className="pb-4"
                >
                    Treatment Information
                </Typography>
                <Typography weight={'semi-bold'}>
                    Have you had any of the following in the past 14 days?
                </Typography>
                <ul className="list-disc py-3 pl-6">
                    {TREATMENTS.map((item) => (
                        <li
                            className="list-item"
                            key={`treatment-${btoa(item)}`}
                        >
                            <Typography>{item}</Typography>
                        </li>
                    ))}
                </ul>
                <Typography>
                    We recommend you wait at least 14 days before getting a
                    facial.
                </Typography>
            </div>
        </div>
    )
}
