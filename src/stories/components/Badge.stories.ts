import type { Meta, StoryObj } from '@storybook/react'

import { Badge } from '@/components/ui/badge'

//👇 This default export determines where your story goes in the story list
const meta: Meta<typeof Badge> = {
    component: Badge,
}

export default meta
type Story = StoryObj<typeof Badge>

export const Dark: Story = {
    args: {
        variant: 'dark',
        children: 'Label',
    },
}

export const Light: Story = {
    args: {
        variant: 'light',
        children: 'Label',
    },
}

export const Small: Story = {
    args: {
        size: 'small',
        children: 'Label',
    },
}

export const Large: Story = {
    args: {
        size: 'large',
        children: 'Label',
    },
}
