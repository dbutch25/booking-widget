import { SecondaryHeader } from '@/components/common/secondary-header'
import { CategoryTypeSwitch } from './_components'

export default async function SelectServicesPage() {
    return (
        <section className="flex-1 overflow-auto">
            <SecondaryHeader showLocation stepCount={1} />
            <div className="p-6">
                <CategoryTypeSwitch />
            </div>
        </section>
    )
}
