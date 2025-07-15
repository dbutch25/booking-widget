// Need to refactor this based on the new logging system
import * as Sentry from '@sentry/nextjs'

const sendToSentry = (error: Error) => {
    console.log(error)
    if (error.message === 'Request aborted') return
    Sentry.captureException(error.message)
}

export const useSentryError = () => {
    const handleError = (error: unknown, context = '') => {
        sendToSentry(error as Error)
        console.trace(`Error ${context}:`, error)
    }

    return { handleError }
}
