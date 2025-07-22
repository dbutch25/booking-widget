import { Typography } from '@/components/ui/typography'
import { getQueryClient } from '@/lib/react-query'
import { businessLocationOptions } from '@/lib/react-query/queries/business-location'
import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { LocationList } from './_components'

const queryClient = getQueryClient()

export default async function SelectLocationPage() {
    await queryClient.prefetchInfiniteQuery(businessLocationOptions())

    const deHydratedState = dehydrate(queryClient)

    return (
        <HydrationBoundary state={deHydratedState}>
            <section className="p-6 section-padding-bottom flex-1 overflow-auto">
                <article data-component-name="heading-wrapper" className="mb-6">
                    <Typography
                        variant="heading"
                        className="font-semibold mb-2"
                    >
                        Choose a Location
                    </Typography>
                    <Typography variant="body">
                        Select your preferred clinic to book your session.
                    </Typography>
                </article>
                <article
                    data-component-name="location-wrapper"
                    className="grid auto-rows-fr gap-4"
                >
                    <LocationList />
                </article>
            </section>
        </HydrationBoundary>
    )
}
