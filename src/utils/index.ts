type Callback<T> = () => T | Promise<T>
/**
 * wrapTryCatch
 *
 * this is utility function that wraps the async/sync funcitons in a
 * try catch block and return a tuple of data and error based on the response
 *
 * @param {Callback} callback - a function that can potentially throw an error
 * @returns {[data | null, unknown]} returns a tuple where err is null if the function ran successfully
 */
export const wrapTryCatch = async <K>(
    callback: Callback<K>
): Promise<[K | null, unknown]> => {
    try {
        const data = await callback()
        return [data, null]
    } catch (e) {
        // This can also serve as a place for centralized error logging
        return [null, e]
    }
}
