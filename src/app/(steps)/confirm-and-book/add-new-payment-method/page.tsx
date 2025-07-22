import { SecondaryHeader } from '@/components/common/secondary-header'
import { AddNewPaymentMethodForm } from './_components'

export default async function AddNewPaymentMethodPage() {
    return (
        <section className="h-full relative overflow-auto ">
            <SecondaryHeader stepCount={3} />
            <section className="px-6">
                <AddNewPaymentMethodForm />
            </section>
        </section>
    )
}
