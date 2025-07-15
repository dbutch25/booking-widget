'use client'

import { Button } from '@/components/ui/button'
import { useBusinessConfig } from '@/lib/react-query/queries/business-config.client'
import { cn } from '@/lib/tailwind'
import { useGlobalStore } from '@/lib/zustand/stores/global'
import { useUserStore } from '@/lib/zustand/stores/user'
import { useRedirect, useRefreshToken } from '@/utils/hooks'
import { GoogleTagManager } from '@next/third-parties/google'
import Image from 'next/image'
import { useShallow } from 'zustand/shallow'

export const Layout = ({
    children,
}: Readonly<{
    children: React.ReactNode
}>) => {
    return (
        <div
            id="theme-wrapper"
            className="h-full grid grid-rows-[auto_1fr_auto] overflow-hidden"
        >
            <div className="relative">
                <Header />
                <PageLoader />
            </div>
            {children}
        </div>
    )
}

export const Header = () => {
    const redirect = useRedirect()
    const { clientInformation, logoutUser } = useUserStore(
        useShallow((state) => ({
            clientInformation: state.clientInformation,
            logoutUser: state.logoutUser,
        }))
    )
    const { data: config } = useBusinessConfig()

    /**
     * this is an agnostic hook that can be called from anywhere,
     * `Header` is the first component that runs on the client side
     * without waiting for any other API other than the config which
     * is required
     */
    useRefreshToken()
    const handleLogout = () => {
        logoutUser()
        redirect('select-location')
    }

    return (
        <header className="p-6 border-b border-border-secondary flex items-center justify-between">
            {config?.gtmId && <GoogleTagManager gtmId={config.gtmId} />}
            <Image
                src="/assets/images/demo-logo.png"
                alt="Logo"
                width={172}
                height={40}
                className="w-auto h-10"
                priority
            />
            {clientInformation?.client.email && (
                <Button
                    variant={'ghost'}
                    size={'small'}
                    className="min-w-0 text-neutral-100 hover:bg-neutral-40"
                    onClick={handleLogout}
                >
                    Logout
                </Button>
            )}
        </header>
    )
}

export const PageLoader = () => {
    const isNavigating = useGlobalStore(
        useShallow((state) => state.isNavigating)
    )

    return (
        <div
            className={cn(
                'relative h-0 transition-all overflow-hidden bg-primary shadow-[inset_0_-2px_4px_rgba(0,0,0,0.6)] w-full inset-shadow-blue-300 before:absolute before:left-1/2 before:-translate-x-1/2 before:h-2 before:bg-white before:bg-opacity-80 before:animate-expand-fade before:rounded',
                {
                    'h-2': isNavigating,
                }
            )}
        />
    )
}
