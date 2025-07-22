/**
 * `locationStore`
 *
 * This is a location store where the initial location is stored on the
 * select-location screen,
 * store only the information needed, currently only storing the location id,
 * will store more as needed.
 */

import { create } from 'zustand'

type LocationStore = {
    locationId?: string
    locationName?: string
    addressLine?: string
    phoneNumber?: string
    tz?: string
    setLocation: (
        location: string,
        locationName: string,
        addressLine: string,
        phoneNumber: string,
        tz: string
    ) => void
    unsetLocation: () => void
}

export const useLocationStore = create<LocationStore>((set) => ({
    setLocation: (locationId, locationName, addressLine, phoneNumber, tz) =>
        set({ locationId, locationName, addressLine, phoneNumber, tz }),
    unsetLocation: () => set({ locationId: undefined }),
}))
