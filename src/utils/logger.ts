const ENABLE_CONSOLE = process.env.NEXT_PUBLIC_ENABLE_CONSOLE === '1'
const LOG_SAMPLING_RATE = process.env.NEXT_PUBLIC_CONSOLE_SAMPLING_RATE
    ? +process.env.NEXT_PUBLIC_CONSOLE_SAMPLING_RATE
    : 1
const ERROR_SAMPLING_RATE = process.env.NEXT_PUBLIC_ERROR_SAMPLING_RATE
    ? +process.env.NEXT_PUBLIC_ERROR_SAMPLING_RATE
    : 1

enum Type {
    Info = 'info',
    Warn = 'warn',
    Error = 'error',
}

/* eslint-disable-next-line @typescript-eslint/no-explicit-any */
const log = (type: Type, ...args: any[]) => {
    /**
     * this will log to the console if `ENABLE_CONSOLE` is set to `1`
     */
    if (ENABLE_CONSOLE) {
        switch (type) {
            case Type.Error:
                console.error(...args)
                break
            case Type.Warn:
                console.warn(...args)
                break
            case Type.Info:
                console.info(...args)
                break
            default:
                console.log(...args)
                break
        }
    }

    /**
     * this section deals with sampling and remote logging.
     */
    const samplingRate =
        type === Type.Error ? ERROR_SAMPLING_RATE : LOG_SAMPLING_RATE

    const shouldReport = Math.random() < samplingRate // NOSONAR

    if (shouldReport) {
        /**
         * This is where code for sentry or any other logging service will be
         * placed, for now this just shows if the above console would or would
         * not have been logged to the remote console.
         */
        console.log(
            `↑ this console was logged with a sampling rate of ${samplingRate}`
        )
    }
}

export const logger = {
    /**
     * Logs an informational message to the console.
     *
     * This function is used specifically for informational messages that describe normal, expected behavior.
     * It is typically used for things like system status updates, milestones, or progress tracking.
     *
     * The function accepts multiple arguments, just like `console.info`.
     *
     * @param {...any} args The message(s) and/or any additional data to log.
     *
     * @example
     * info('User logged in successfully', { userId: '1234', username: 'john_doe' });
     */
    /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
    info: (...args: any[]) => log(Type.Info, ...args),
    /**
     * Logs a warning message to the console.
     *
     * This function is used for logging messages that indicate something unexpected or suboptimal happened,
     * but it does not necessarily stop the execution of the program. Warnings typically point to potential issues
     * that should be addressed but are not immediately critical.
     *
     * The function accepts multiple arguments, just like `console.warn`.
     *
     * @param {...any} args The warning message(s) and/or any additional data to log.
     *
     * @example
     * warn('User’s subscription is about to expire in 3 days', { userId: '1234', subscriptionEndDate: '2025-03-15' });
     */
    /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
    warn: (...args: any[]) => log(Type.Info, ...args),
    /**
     * Logs an error message to the console.
     *
     * This function is used to log error messages that indicate something has gone wrong in the application.
     * Error messages typically highlight problems that need to be addressed and may indicate that the program
     * has encountered an issue that requires resolution or investigation.
     *
     * The function accepts multiple arguments, just like `console.error`.
     *
     * @param {...any} args The error message(s) and/or any additional data to log.
     *
     * @example
     * error('Payment processing failed', { userId: '1234', amount: 99.99, errorCode: '500', reason: 'Database connection error' });
     */
    /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
    error: (...args: any[]) => log(Type.Error, ...args),
}
