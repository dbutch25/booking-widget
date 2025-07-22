import { AuthenticatedClient } from '@/lib/graphql/types'
import { TOKEN_EXP_TIME } from '@/utils/constant'
import { addMilliseconds } from 'date-fns'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type UserStore = {
    requestId: string
    updateRequestId: (requestId: string) => void
    tokenExp?: Date
    clientInformation: AuthenticatedClient | null
    updateClientInformation: (user: AuthenticatedClient) => void
    setToken: (token: string) => void
    logoutUser: () => void
    loggedInUserValue: string
    setLoggedInUserValue: (loggedInUserValue: string) => void
}

const calculateTokenExp = () => addMilliseconds(new Date(), TOKEN_EXP_TIME)

export const useUserStore = create<UserStore>()(
    persist(
        (set) => ({
            requestId: '',
            updateRequestId: (requestId) => set(() => ({ requestId })),
            clientInformation: null,
            updateClientInformation: (user) =>
                set((state) => ({
                    clientInformation: {
                        ...state.clientInformation,
                        ...user,
                    },
                    tokenExp: calculateTokenExp(),
                })),
            setToken: (token: string) =>
                set((state) => ({
                    clientInformation: {
                        ...state.clientInformation!,
                        token,
                    },
                    tokenExp: calculateTokenExp(),
                })),
            logoutUser: () =>
                set({ clientInformation: null, tokenExp: undefined }),
            loggedInUserValue: '',
            setLoggedInUserValue: (loggedInUserValue) =>
                set({ loggedInUserValue }),
        }),
        {
            name: 'user-store',
        }
    )
)
