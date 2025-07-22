import {
    Authentication,
    BookingDetails,
    Payment,
    Policies,
    PromoCode,
    SecondaryHeaderComponent,
} from './_components'

export default async function ConfirmAndBookPage() {
    return (
        <div className="overflow-auto grid grid-rows-[auto_1fr] items-start">
            <div>
                <SecondaryHeaderComponent />
            </div>
            <section className="overflow-auto section-padding-bottom">
                <BookingDetails />
                <PromoCode />
                <Authentication />
                <Payment />
                <Policies />
            </section>
        </div>
    )
}
