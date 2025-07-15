import { PropsWithChildren } from 'react'
import { StepContinue } from './_components'

export default function StepScreenLayout({
    children,
}: Readonly<PropsWithChildren>) {
    return (
        <>
            {children}
            <StepContinue />
        </>
    )
}
