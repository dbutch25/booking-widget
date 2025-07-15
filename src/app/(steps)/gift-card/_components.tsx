'use client'

import { cn } from '@/lib/tailwind'
import { useCartStore } from '@/lib/zustand/stores/cart'
import Image from 'next/image'
import { useShallow } from 'zustand/shallow'

export const GiftCardDesign = () => {
    const { giftCardDesign } = useCartStore(
        useShallow((state) => ({
            giftCardDesign: state.giftCardDesign,
            giftCardAmount: state.giftCardAmount,
        }))
    )

    return (
        <div
            className={cn(
                `rounded-2xl !bg-[${giftCardDesign?.backgroundColor}] w-[362px] h-[232px] mx-auto p-6 mb-6 text-[${giftCardDesign?.foregroundText ?? '#222222'}] relative overflow-hidden border flex items-center justify-around`
            )}
        >
            {giftCardDesign?.image ? (
                <Image
                    src={giftCardDesign?.image}
                    alt="Gift Card"
                    className="absolute w-full h-full object-cover left-0 top-0"
                    width={362}
                    height={206}
                />
            ) : (
                <>
                    {giftCardDesign?.id && (
                        <Image
                            src="/assets/images/gift-card-logo.png"
                            alt="Gift Card"
                            className="max-h-[145px] max-w-[145px] flex-1"
                            width={145}
                            height={145}
                        />
                    )}
                </>
            )}
        </div>
    )
}
