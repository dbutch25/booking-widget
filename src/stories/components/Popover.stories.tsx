import { Button } from '@/components/ui/button'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import { Typography } from '@/components/ui/typography'
import { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'

type ArgsType = {
    align: 'center' | 'end' | 'start'
    side: 'top' | 'bottom' | 'right' | 'left'
}

const meta: Meta = {
    component: Popover,
    tags: ['autodocs'],
    argTypes: {
        align: {
            description: 'Align popover to button',
            options: ['center', 'end', 'start'],
            control: { type: 'select' },
        },
        side: {
            description: 'Placement of popover to button',
            options: ['top', 'bottom', 'right', 'left'],
            control: { type: 'select' },
        },
    },
}

export default meta

type Story = StoryObj

export const Default: Story = {
    render: (args) => {
        const [isOpen, setIsOpen] = useState(false) // NOSONAR
        return (
            <Popover open={isOpen}>
                <PopoverTrigger asChild onClick={() => setIsOpen(true)}>
                    <Button>Open Popover</Button>
                </PopoverTrigger>
                <PopoverContent
                    align={(args as ArgsType).align}
                    className="bg-white"
                    onInteractOutside={() => setIsOpen(false)}
                    side={(args as ArgsType).side}
                    onPointerDownOutside={() => setIsOpen(false)}
                >
                    <Typography
                        variant={'subtitle'}
                        weight={'semi-bold'}
                        className="pb-2"
                    >
                        Heading
                    </Typography>
                    <Typography variant={'body-small'}>
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                        Praesent ultricies tortor in ornare viverra. Sed eget
                        elit mollis, consectetur ante sit amet, venenatis massa.
                    </Typography>
                </PopoverContent>
            </Popover>
        )
    },
    args: {
        align: 'end',
        side: 'bottom',
    },
}
