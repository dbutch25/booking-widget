import { SecondaryHeader } from '@/components/common/secondary-header'
import { Typography } from '@/components/ui/typography'
import { DateSelection, StylistSelection, TimeSelection } from './_components'

export default function SelectDateTimePage() {
    return (
        <section className="flex-1 overflow-auto section-padding-bottom">
            <SecondaryHeader showLocation={true} stepCount={2} />
            <div className="p-6 pt-4">
                <Typography
                    variant={'heading'}
                    asElement="h3"
                    weight={'semi-bold'}
                >
                    Select Date & Time
                </Typography>
                <StylistSelection />
                <DateSelection />
                <TimeSelection />
            </div>
        </section>
    )
}
