export type ToastType = 'error' | 'info' | 'success'

export type CurrentStepType =
    | 'select-location'
    | 'login'
    | 'verification-code'
    | 'verification-code-confirm-and-book'
    | 'sign-up'
    | 'sign-up-confirm-and-book'
    | 'service-menu'
    | 'gift-card-amount-selection'
    | 'gift-card-details'
    | 'gift-card-customization'
    | 'select-services'
    | 'select-date-time'
    | 'treatment-info'
    | 'treatment-info-change-date'
    | 'confirm-and-book'
    | 'add-new-payment-method'
    | 'confirmation'

export type AnalyticsEvents =
    | 'location_selected'
    | 'user_sign_in'
    | 'account_created'
    | 'service_menu_viewed'
    | 'product_menu_viewed'
    | 'service_selected'
    | 'gift_card_selected'
    | 'gift_card_purchased'
    | 'membership_selected'
    | 'membership_purchased'
    | 'package_selected'
    | 'package_purchased'
    | 'date_and_time_viewed'
    | 'date_selected'
    | 'appointment_time_selected'
    | 'confirm_and_book_screen_viewed'
    | 'book_now_clicked'
    | 'appointment_booked'

export type AnalyticsEventPayload = {
    first_name: string
    last_name: string
    email_id: string
    location_name: string
    page_name_view: string
    treatment_name_selected: string
    gift_card_selected: string
    gift_card_amount: string
    membership_selected: string
    package_selected: string
    package_price: string
    date_selected: string
    time_selected: string
    appointment_date_and_time: string
    appointment_booked: string
    device_model: string
    device_browser: string
    amount: number
    timestamp: string
}
