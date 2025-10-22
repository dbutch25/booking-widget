import { getConfig } from '@/actions/config'
import { ServerActionResponse } from '@/lib/react-query/types'
import { OperationResult } from '@urql/core'
import sanitizeHtml from 'sanitize-html'
import { BLVD_ERROR, FORMATTED_ERROR } from './constant'
import {
    CONVERT_TO_NUMERIC,
    TRUNCATED_PHONE_NUMBER,
    US_PHONE_NUMBER_FORMAT,
} from './regex'

export const formatPhoneNumber = (
    data: string,
    includeBraces: boolean = false
) => {
    let input = data

    // Remove non-numeric characters for masking
    const numericInput = input.replace(CONVERT_TO_NUMERIC, '').replace('+1', '')

    // Apply masking if the input is a phone number
    if (numericInput.length <= 10) {
        if (includeBraces) {
            input = numericInput.replace(
                US_PHONE_NUMBER_FORMAT,
                (match, p1, p2, p3) => `(${p1}) ${p2}${p3 ? ` ${p3}` : ''}` // NOSONAR
            )
        } else {
            input = numericInput.replace(
                US_PHONE_NUMBER_FORMAT,
                (match, p1, p2, p3) => `${p1} ${p2}${p3 ? ` ${p3}` : ''}` // NOSONAR
            )
        }
    }

    return input
}

// Card formatting rules based on card type
export const formatCardNumber = (input: string) => {
    // Remove all non-digit characters
    const digits = input.replace(/\D/g, '')

    // Determine card type based on regex patterns
    let formatted = digits
    if (digits.startsWith('4')) {
        // Visa: 4-4-4-4 format
        formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 ')
    } else if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) {
        // MasterCard: 4-4-4-4 format
        formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 ')
    } else if (/^3[47]/.test(digits)) {
        // Amex: 4-6-5 format
        formatted = digits.replace(/(\d{4})(\d{6})(?=\d)/, '$1 $2 ')
    } else if (/^6(?:011|5)/.test(digits)) {
        // Discover: 4-4-4-4 format
        formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 ')
    } else if (/^3(?:0[0-5])/.test(digits)) {
        // Diners Club (30X): Either 14 or 16 digits
        if (digits.length > 14) {
            formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 ')
        } else {
            formatted = digits.replace(/(\d{4})(\d{6})(?=\d)/, '$1 $2 ')
        }
    } else if (/^3[689]/.test(digits)) {
        // Diners Club (36, 38, 39): Always 14 digits (4-6-4)
        formatted = digits.replace(/(\d{4})(\d{6})(\d{4})/, '$1 $2 $3')
    } else if (/^(?:2131|1800|35)/.test(digits)) {
        // JCB: 4-4-4-4 format
        formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 ')
    }

    return formatted.trim()
}

export const isValidCardExpiration = (month: string, year: string): boolean => {
    const currentDate = new Date()
    const currentYear = currentDate.getFullYear() % 100
    const currentMonth = currentDate.getMonth() + 1
    const expMonth = parseInt(month, 10)
    const expYear = parseInt(year, 10)

    // Invalid month
    if (expMonth < 1 || expMonth > 12) {
        return false
    }

    // Check year and month validity
    if (
        expYear < currentYear ||
        (expYear === currentYear && expMonth < currentMonth)
    ) {
        return false
    }

    return true
}

export const formatExpirationDate = (input: string): string => {
    // Remove all non-digit characters
    const digits = input.replace(/\D/g, '')

    // Ensure the format is MM/YY
    if (digits.length <= 2) {
        // Only the month part so far
        return digits
    }

    // Split into MM and YY
    const month = digits.slice(0, 2)
    const year = digits.slice(2, 4)

    // Format as MM/YY
    const formatted = `${month}/${year}`

    // Do not validate if the year is incomplete
    if (year.length < 2) {
        return formatted
    }

    // Check expiration
    if (!isValidCardExpiration(month, year) && digits.length <= 4) {
        return formatted.slice(0, -1)
    }

    return formatted
}

/**
 * this formats the given `number` into a sting with currency symbol, currently set to USD
 * @param {number} value - the number to be formatted as currency string
 * @returns {string} the formated currency string
 */
export const formatPrice = (value: number) => {
    const price = Intl.NumberFormat('en-US', {
        currency: 'USD',
        style: 'currency',
    }).format(value / 100)
    if (price === '$NaN') {
        return '0.00'
    }
    return price
}

/**
 *
 * This function handles generic return logic of data and error for all query and mutations
 *
 * @param response React query response
 *
 */
export const handleActionResponse = async <T extends OperationResult>(
    response: T
): Promise<ServerActionResponse<T['data']>> => {
    const config = await getConfig()

    if (response.error) {
        return {
            error: response.error.message,
            ok: false,
        }
    }

    if (response.data) {
        return {
            data: response.data,
            ok: true,
        }
    }
    return {
        error: FORMATTED_ERROR.GENERIC(config.businessName),
        ok: false,
    }
}

/**
 * @param error Boulevard Error
 * @returns Formatted error based on Boulevard error for user
 */
export const formatErrorMessage = (error: string) => {
    if (error.includes(BLVD_ERROR.INVALID_AUTH_CODE)) {
        return FORMATTED_ERROR.INVALID_AUTH_CODE
    }

    return error.replace('[GraphQL]', '').replace('undefined', '')
}

/**
 * Encodes a string by replacing special characters with their HTML equivalents.
 *
 * This function processes common special characters like:
 * - newline (`\n`) → `<br />`
 * - tab (`\t`) → `&nbsp;&nbsp;&nbsp;&nbsp;`
 * - ampersand (`&`) → `&amp;`
 * - less than (`<`) → `&lt;`
 * - greater than (`>`) → `&gt;`
 * - double quote (`"`) → `&quot;`
 * - single quote (`'`) → `&apos;`
 *
 * @param {string} inputString - The raw input string that may contain special characters.
 * @returns {string} The HTML-encoded string with special characters replaced by their HTML representations.
 */
export const stringToHtmlEncoder = (inputString: string): string => {
    const replacements = [
        { char: '\t', replaceWith: '&nbsp;&nbsp;&nbsp;&nbsp;' },
        { char: '&', replaceWith: '&amp;' },
        { char: '<', replaceWith: '&lt;' },
        { char: '>', replaceWith: '&gt;' },
        { char: '"', replaceWith: '&quot;' },
        { char: "'", replaceWith: '&apos;' },
        { char: '\n', replaceWith: '<br />' },
    ]

    return sanitizeHtml(
        replacements.reduce((encodedString, { char, replaceWith }) => {
            return encodedString.split(char).join(replaceWith)
        }, inputString)
    )
}

/**
 * Convert duration into Hours and Minutes
 */
export const convertToHoursMinutes = (number: number) => {
    const hours = Math.floor(number / 60)
    const minutes = number % 60
    if (!hours) {
        return `${minutes} mins`
    }
    return `${hours} hour and ${minutes} mins`
}

export const addCountryCode = (mobileNumber: string) => {
    let mobilePhone: string | undefined
    if (mobileNumber?.length && mobileNumber.length > 0) {
        mobilePhone = mobileNumber.startsWith('+')
            ? mobileNumber
            : `+1${mobileNumber}`
    }

    return mobilePhone?.replace(TRUNCATED_PHONE_NUMBER, '') ?? 'NA'
}

/**
 *
 * Need to add manual date function as format is not working correct
 * as expected with gift card send date.
 *
 */
export const manualDateFormatting = (date: Date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0') // Months are 0-based
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}` // e.g. "2025-07-24"
}

export const hashSHA256 = async (value: string) => {
    const buf = await crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode(value)
    )
    return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
}
