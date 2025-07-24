import {
    CartBookableItem,
    CartItemCardPaymentMethod,
    CategoryType,
    CreateCartGiftCardItemEmailFulfillmentInput,
    GetCartInitQuery,
    GiftCardDesign,
} from '@/lib/graphql/types'
import { isValidCardExpiration } from '@/utils/helpers'
import { format } from 'date-fns'
import { create } from 'zustand'
import { DEFAULT_PROFESSIONAL } from './constant'

export type AvailableItems = NonNullable<
    GetCartInitQuery['cart']
>['availableCategories'][number]['availableItems'][number] & {
    categoryType: CategoryType
    categoryName: string
}

export type CartSummary = NonNullable<GetCartInitQuery['cart']>['summary']

export type CartSelectedItems = NonNullable<
    GetCartInitQuery['cart']
>['selectedItems']

export type CartStoreValues = {
    cartId: string | null
    selectedStaff: {
        id: string
        name: string
    }
    selectedDate: Date
    selectedTime: {
        id: string
        time: string
    } | null
    selectedService: CartBookableItem | null
    giftCardAmount: number
    giftEmailFulfillment: CreateCartGiftCardItemEmailFulfillmentInput | null
    giftCardDesign: GiftCardDesign | null
    paymentMethods: CartItemCardPaymentMethod[]
    availableItems: AvailableItems[]
    availableCategories: CategoryType[]
    serviceCategories: string[]
}

type CartStoreActions = {
    updateCartId: (cartId: string) => void
    updateCartStore: (cart: GetCartInitQuery & Partial<CartStoreValues>) => void
    updateCart: (
        newValue: Partial<NonNullable<GetCartInitQuery['cart']>>
    ) => void
    updateSelectedStaff: (id: string, name: string) => void
    updateSelectedDate: (selectedDate: Date | undefined) => void
    updateSelectedTime: (id: string, time: string) => void
    resetSelectedTime: () => void
    updateSelectedService: (cartAvailableBookableItem: CartBookableItem) => void
    updateGiftCardAmount: (giftCardAmount: number) => void
    updateGiftEmailFulfillment: (
        giftEmailFulfillment: CreateCartGiftCardItemEmailFulfillmentInput
    ) => void
    updateGiftCardDesign: (giftCardDesign: GiftCardDesign) => void
    updatePaymentMethods: (paymentMethods: CartItemCardPaymentMethod[]) => void
    resetCart: () => void
}

const initValues: CartStoreValues = {
    cartId: '',
    selectedStaff: {
        id: DEFAULT_PROFESSIONAL.id,
        name: DEFAULT_PROFESSIONAL.value,
    },
    selectedDate: new Date(),
    selectedTime: null,
    selectedService: null,
    giftCardAmount: 0,
    giftEmailFulfillment: {
        id: '',
        itemId: '',
        recipientEmail: '',
        recipientName: '',
        senderName: '',
        deliveryDate: format(new Date(), 'yyyy-MM-dd'),
        messageFromSender: '',
    },
    giftCardDesign: null,
    paymentMethods: [],
    availableItems: [],
    availableCategories: [],
    serviceCategories: [],
}

export const useCartStore = create<
    CartStoreValues & CartStoreActions & GetCartInitQuery
>((set) => ({
    ...initValues,
    updateCartId: (cartId) =>
        set({
            ...initValues,
            cartId,
        }),
    updateCart: (newValue) =>
        set((state) => ({
            cart: {
                ...(state.cart as NonNullable<GetCartInitQuery['cart']>),
                ...newValue,
            },
        })),
    updateCartStore: (cart) =>
        set((state) => ({
            ...state,
            ...cart,
        })),
    updateSelectedStaff: (id, name) =>
        set({
            selectedStaff: {
                id,
                name,
            },
        }),
    updateSelectedDate: (selectedDate) => {
        set({ selectedDate, selectedTime: null })
    },
    updateSelectedTime: (id, time) => set({ selectedTime: { id, time } }),
    resetSelectedTime: () => set({ selectedTime: null }),
    updateSelectedService: (cartAvailableBookableItem) =>
        set(() => ({
            selectedService: cartAvailableBookableItem,
        })),
    updateGiftCardAmount: (giftCardAmount) =>
        set(() => ({
            giftCardAmount,
        })),
    updateGiftEmailFulfillment: (giftEmailFulfillment) =>
        set(() => ({
            giftEmailFulfillment,
        })),
    updateGiftCardDesign: (giftCardDesign) =>
        set(() => ({
            giftCardDesign,
        })),
    updatePaymentMethods: (paymentMethods) => {
        const sorted = paymentMethods.toSorted(
            (a, b) => b.cardExpYear - a.cardExpYear
        )
        // Remove expired cards
        const filtered = sorted.filter((item) => {
            const month = item.cardExpMonth
            const year = item.cardExpYear
            if (month && year) {
                const isExpired = !isValidCardExpiration(
                    item.cardExpMonth.toString(),
                    (item.cardExpYear % 100).toString()
                )
                return !isExpired
            } else {
                return false
            }
        })
        set(() => ({
            paymentMethods: filtered,
        }))
    },
    resetCart: () =>
        set(() => ({
            ...initValues,
        })),
}))
