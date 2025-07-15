'use client'

import { cn } from '@/lib/tailwind'
import { useGlobalStore } from '@/lib/zustand/stores/global'
import { useShallow } from 'zustand/shallow'
import { Typography } from './typography'

export const Toast = () => {
    const { toastMessage, toastMessageType } = useGlobalStore(
        useShallow((state) => ({
            toastMessage: state.toastMessage,
            toastMessageType: state.toastMessageType,
        }))
    )

    return (
        <>
            {toastMessage && (
                <div className="p-4 fixed bottom-0 w-full">
                    <div
                        className={`${cn(
                            'rounded-sm w-full px-6 py-4 text-center max-w-[480px] mx-auto ',
                            {
                                'bg-destructive text-destructive-foreground':
                                    toastMessageType === 'error',
                                'bg-success text-success-foreground':
                                    toastMessageType === 'success',
                                'bg-info text-info-foreground':
                                    toastMessageType === 'info',
                            }
                        )}`}
                    >
                        <Typography weight={'bold'}>{toastMessage}</Typography>
                    </div>
                </div>
            )}
        </>
    )
}
