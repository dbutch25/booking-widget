export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/ // NOSONAR

export const PHONE_NUMBER_REGEX = /^\+?\d{10,13}$/

export const CARD_NUMBER_REGEX =
    /^(?:4\d{3}(?: \d{4}){3}|5[1-5]\d{2}(?: \d{4}){3}|2[2-7]\d{2}(?: \d{4}){3}|3[47]\d{2} \d{6} \d{5}|6(?:011|5\d{2})(?: \d{4}){3} 3(?:0[0-5]\d{11}(?:\d{2})?|[689]\d{12}) |(?:2131|1800|35\d{2} \d{4} \d{4} \d{4}))$/ // NOSONAR

export const CARD_NUMBER_REGEX_AMEX = /^3[47]\d{13,14}$/

export const CARD_NUMBER_REGEX_DINERS =
    /3(?:0[0-5]\d{11}(?:\d{2})?|[689]\d{12})$/

export const IS_NUMERIC = /^\d+$/

export const CONVERT_TO_NUMERIC = /\s/g

export const US_PHONE_NUMBER_FORMAT = /^(\d{3})(\d{3})(\d{0,4})$/

export const CARD_EXPIRATION = /^(0[1-9]|1[0-2])\/\d{2}$/

export const TRUNCATED_PHONE_NUMBER = /[-_ ()]/g

export const GIFT_CARD_AMOUNT = /^\$(0|[1-9][0-9]{0,2})(,\d{3})*(\.\d{1,2})?$/

export const FIRST_ALPHABET = /^[A-Za-z].*$/
