import { Toast } from '@/components/ui/toast'
import { useGlobalStore as globalStore } from '@/lib/zustand/stores/global'
import { Meta, StoryObj } from '@storybook/react'
import { useEffect as updateEffect } from 'react'

const meta: Meta = {
    component: Toast,
    tags: ['autodocs'],
    argTypes: {},
}

export default meta

type Story = StoryObj

export const ErrorState: Story = {
    render: () => {
        const { updateToastMessage } = globalStore()
        updateEffect(() => {
            updateToastMessage('Error Message', 'error')
        }, [updateToastMessage])
        return <Toast />
    },
    args: {},
}

export const Success: Story = {
    render: () => {
        const { updateToastMessage } = globalStore()
        updateEffect(() => {
            updateToastMessage('Success Message', 'success')
        }, [updateToastMessage])
        return <Toast />
    },
    args: {},
}

export const Info: Story = {
    render: () => {
        const { updateToastMessage } = globalStore()
        updateEffect(() => {
            updateToastMessage('Info Message', 'info')
        }, [updateToastMessage])
        return <Toast />
    },
    args: {},
}
