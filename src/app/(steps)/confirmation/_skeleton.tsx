export const ConfirmationSkeleton = () => {
    return (
        <div data-testid="confirmation-skeleton">
            <div className="bg-surface-secondary w-full text-left p-4 rounded-sm animate-pulse h-[170px]" />
            <div className="p-6">
                <div className="mt-4 bg-surface-secondary w-full text-left p-4 rounded-sm animate-pulse h-20" />
                <div className="mt-4 bg-surface-secondary w-full text-left p-4 rounded-sm animate-pulse h-20" />
                <div className="mt-4 bg-surface-secondary w-full text-left p-4 rounded-sm animate-pulse h-20" />
                <div className="mt-4 bg-surface-secondary w-full text-left h-[2px]" />
                <div className="mt-4">
                    <div className="bg-surface-secondary text-left p-4 rounded-sm animate-pulse h-4 w-7" />
                    <div className="mt-2 bg-surface-secondary text-left p-4 rounded-sm animate-pulse h-10 w-28" />
                    <div className="mt-2 bg-surface-secondary text-left p-4 rounded-sm animate-pulse h-8 w-full" />
                    <div className="mt-2 bg-surface-secondary text-left p-4 rounded-sm animate-pulse h-12 w-40" />
                </div>
            </div>
        </div>
    )
}
