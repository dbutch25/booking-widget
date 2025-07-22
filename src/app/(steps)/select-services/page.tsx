import { SelectService } from './_components'

export default async function SelectServicesPage() {
    return (
        <section className="flex-1 overflow-auto section-padding-bottom">
            <SelectService />
        </section>
    )
}
