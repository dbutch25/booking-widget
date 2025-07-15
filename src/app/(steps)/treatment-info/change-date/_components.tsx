import { SecondaryHeader } from '@/components/common/secondary-header'
import { Typography } from '@/components/ui/typography'

export const TreatmentInfoChangeDate = () => {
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
                <Typography weight={'semi-bold'} className="pb-4">
                    We recommend you wait at least 14 days before getting a
                    facial.
                </Typography>
                <Typography>
                    Please select an appointment date that is at least 14 days
                    from your recent treatment.
                </Typography>
            </div>
        </div>
    )
}
