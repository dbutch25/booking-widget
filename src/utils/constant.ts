import { CategoryType } from '@/lib/graphql/types'

/**
 * Blvd token expires in 60 min so setting value to 55 min to add safety buffer of 5 minutes.
 */
export const TOKEN_EXP_TIME = 1000 * 60 * 55 // 55 min (in milliseconds)

export const ROUTES = {
    SELECT_LOCATION: `/select-location`,
    LOGIN: `/login`,
    VERIFICATION_CODE: `/verification-code`,
    SIGN_UP: `/sign-up`,
    SERVICE_MENU: `/service-menu`,
    GIFT_CARD_AMOUNT_SELECTION: `/gift-card/amount-selection`,
    GIFT_CARD_DETAILS: `/gift-card/details`,
    GIFT_CARD_CUSTOMIZATION: `/gift-card/customization`,
    SELECT_SERVICES: `/select-services`,
    SELECT_DATE_TIME: `/select-date-time`,
    TREATMENT_INFO: `/treatment-info`,
    TREATMENT_INFO_CHANGE_DATE: `/treatment-info/change-date`,
    CONFIRM_AND_BOOK: `/confirm-and-book`,
    ADD_NEW_PAYMENT_METHOD: `/confirm-and-book/add-new-payment-method`,
    CONFIRMATION: `/confirmation`,
}

export const BLVD_ERROR = {
    INVALID_USER:
        "Oops! It looks like you don't have an account. You can easily create one by booking an appointment.",
    INVALID_AUTH_CODE:
        'The request could not be completed because the auth code is invalid.',
    INVALID_CART_OFFER: 'Please check the entered code and try again.',
    BAD_REQUEST: 'Bad Request',
}

export const FORMATTED_ERROR = {
    GENERIC: (brand: string) =>
        `Something went wrong. Please try again or contact ${brand} Customer Support.`,
    INVALID_AUTH_CODE: 'Incorrect one-time password',
    INVALID_CART_OFFER: 'Invalid promo code',
    LOGIN_REQUIRED: 'Please login first.',
    INVALID_CARD: 'Please enter valid card details.',
    ALREADY_APPLIED_OFFER: (code: string) =>
        `Promo code ${code} is already applied on cart`,
    EXPIRED_PAYMENT_METHOD: 'Selected payment method is expired.',
    SESSION_EXPIRED: 'Session expired. Please login again.',
}

export const CATEGORY_TYPE_LABELS: Record<CategoryType, string | null> = {
    [CategoryType.Service]: 'Book a Session',
    [CategoryType.MembershipPlan]: 'Buy a Membership',
    [CategoryType.GiftCard]: 'Order a Gift Card',
    [CategoryType.Package]: 'Buy a Package',
    [CategoryType.Product]: null,
}
