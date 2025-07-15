import { Calendar } from '@/components/ui/calendar'
import { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'

const meta: Meta = {
    component: Calendar,
    tags: ['autodocs'],
    argTypes: {},
}

export default meta

type Story = StoryObj

export const Default: Story = {
    render: () => {
        const [date, setDate] = useState(new Date()) // NOSONAR
        return <Calendar selected={date} onDayClick={(d) => setDate(d)} />
    },
    args: {},
}
