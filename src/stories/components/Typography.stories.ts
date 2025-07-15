import type { Meta, StoryObj } from '@storybook/react'

import { Typography } from '@/components/ui/typography'

//👇 This default export determines where your story goes in the story list
const meta: Meta<typeof Typography> = {
    component: Typography,
}

export default meta
type Story = StoryObj<typeof Typography>

export const HeadingXL: Story = {
    args: {
        children: 'This is heading XL',
        variant: 'heading-xl',
        weight: 'semi-bold',
        asElement: 'h1',
    },
}

export const Heading: Story = {
    args: {
        children: 'This is heading',
        variant: 'heading',
        weight: 'semi-bold',
        asElement: 'h2',
    },
}

export const Subtitle: Story = {
    args: {
        children: 'This is subtitle',
        variant: 'subtitle',
        weight: 'semi-bold',
        asElement: 'h4',
    },
}

export const Body: Story = {
    args: {
        children: 'Body lorem ipsum dolor sit amet.',
        variant: 'body',
        asElement: 'p',
    },
}

export const BodySmall: Story = {
    args: {
        children: 'Body lorem ipsum dolor sit amet.',
        variant: 'body-small',
        asElement: 'p',
    },
}

export const BodyXS: Story = {
    args: {
        children: 'Body lorem ipsum dolor sit amet.',
        variant: 'body-xs',
        asElement: 'p',
    },
}

export const Destructive: Story = {
    args: {
        children: 'Please enter all form fields',
        variant: 'body',
        intent: 'destructive',
        asElement: 'p',
    },
}

export const Success: Story = {
    args: {
        children: 'Form submitted successfully.',
        variant: 'body',
        intent: 'success',
        asElement: 'p',
    },
}
