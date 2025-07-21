import { SecondaryHeader } from '@/components/common/secondary-header'
import { Typography } from '@/components/ui/typography'
import { ServiceMenu } from './_components'

export default function ServiceMenuPage() {
    return (
        <section className="h-full overflow-auto section-padding-bottom">
            <SecondaryHeader showLocation showUser />
            <section className="px-6">
                <Typography variant="body" className="text-neutral-80">
                    Select an option
                </Typography>
                <ServiceMenu />
            </section>
        </section>
    )
}
