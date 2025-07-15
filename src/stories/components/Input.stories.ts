import type { Meta, StoryObj } from '@storybook/react'

import { Input } from '@/components/ui/input'

//👇 This default export determines where your story goes in the story list
const meta: Meta<typeof Input> = {
    component: Input,
}

export default meta
type Story = StoryObj<typeof Input>

export const Default: Story = {
    args: {
        placeholder: 'Please enter name',
    },
}

export const WithLabel: Story = {
    args: {
        label: 'First Name',
    },
}
