'use client'

import { useRedirect } from '@/utils/hooks'
import { useEffect } from 'react'

export default function HomePage() {
    const redirect = useRedirect()

    useEffect(() => {
        redirect('select-location')
    }, [])

    return null
}
