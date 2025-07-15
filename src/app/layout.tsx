import { Toast } from '@/components/ui/toast'
import { ReactQueryProvider } from '@/lib/react-query/provider'
import { Analytics } from '@vercel/analytics/next'
import type { Metadata } from 'next'
import { Layout } from './_components'
import './globals.css'

export const metadata: Metadata = {
    title: 'MyoDetox Booking Widget',
    description: 'MyoDetox Booking Widget',
}

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    return (
        <html lang="en">
            <body className={`antialiased font-inter`}>
                <ReactQueryProvider>
                    <div className="min-h-[100vh] bg-neutral-50">
                        <div className="mx-auto max-w-[522px] h-[100vh] bg-white overflow-hidden">
                            <Layout>{children}</Layout>
                        </div>
                    </div>
                    <Toast />
                </ReactQueryProvider>
                <Analytics />
            </body>
        </html>
    )
}
