import { CardBrand, CartBookableTime, CategoryType } from '../graphql/types'
import { CurrentStepType } from '../zustand/stores/types'

export type ServerActionResponse<T> =
    | {
          ok: true
          data: T
      }
    | {
          ok: false
          error: string
      }

export type GetUserResponse = {
    clients: {
        __typename: 'ClientConnection'
        edges: [
            {
                __typename: 'ClientEdge'
                node: {
                    __typename: 'Client'
                    email: string | null
                    firstName: string
                    id: string
                    lastName: string
                    mobilePhone: string | null
                }
            },
        ]
    }
}

export type CreateUserResponse = {
    createClient: {
        __typename: 'CreateClientPayload'
        client: {
            __typename: 'Client'
            id: string
        }
    }
}

export type SortedBookableTimes = {
    morning: Array<CartBookableTime>
    afternoon: Array<CartBookableTime>
    evening: Array<CartBookableTime>
}

export type TokenizeCreditCard = {
    success: boolean
    token: string
}

export const ExtendedCardBrand = {
    Amex: CardBrand.Amex,
    DinersClub: CardBrand.DinersClub,
    Discover: CardBrand.Discover,
    Jcb: CardBrand.Jcb,
    Mastercard: CardBrand.Mastercard,
    Visa: CardBrand.Visa,
    AmericanExpress: 'AMERICAN EXPRESS', // Returned in response but not a part of CardBrand enum
    DC: 'DINERS CLUB', // Returned in response but not a part of CardBrand enum
} as const

export type ExtendedCardBrandType = typeof ExtendedCardBrand

export type RedirectFromConfirmationInput = {
    locationId: string
    categoryType: CategoryType
    nextStep: CurrentStepType
}
