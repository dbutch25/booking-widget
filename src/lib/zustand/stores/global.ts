import { CategoryType } from '@/lib/graphql/types'
import { CurrentStepType, ToastType } from '@/lib/zustand/stores/types'
import { create } from 'zustand'

type GlobalStore = {
    isNavigating: boolean
    toastMessage: string
    toastMessageType: ToastType
    updateToastMessage: (
        toastMessage: string,
        toastMessageType: ToastType
    ) => void
    currentStep: CurrentStepType
    updateCurrentStep: (currentStep: CurrentStepType) => void
    serviceCategory?: CategoryType
    setServiceCategory: (menuType: CategoryType) => void
    totalSteps: () => number
    isLoading: boolean
    setIsLoading: (isLoading: boolean) => void
    setIsNavigating: (isNavigating: boolean) => void
}

export const useGlobalStore = create<GlobalStore>((set, get) => ({
    isNavigating: false,
    toastMessage: '',
    toastMessageType: 'error',
    updateToastMessage: (toastMessage, toastMessageType) => {
        set(() => ({ toastMessage, toastMessageType }))
        setTimeout(() => {
            set(() => ({ toastMessage: '' }))
        }, 6000)
    },
    currentStep: 'select-location',
    updateCurrentStep: (currentStep: CurrentStepType) =>
        set(() => ({ currentStep })),
    setServiceCategory: (serviceCategory) => set({ serviceCategory }),
    isLoading: false,
    setIsLoading: (isLoading: boolean) => set(() => ({ isLoading })),
    totalSteps: () => {
        if (
            get().serviceCategory === CategoryType.MembershipPlan ||
            get().serviceCategory === CategoryType.Package
        ) {
            return 2
        }
        return 3
    },
    setIsNavigating: (isNavigating) => set({ isNavigating: isNavigating }),
}))
