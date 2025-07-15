import { Button } from '@/components/ui/button'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip'
import { Typography } from '@/components/ui/typography'
import { Meta, StoryObj } from '@storybook/react'

type ArgsType = {
    align: 'center' | 'end' | 'start'
    side: 'top' | 'bottom' | 'right' | 'left'
}

const meta: Meta = {
    component: Tooltip,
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
        return (
            <TooltipProvider>
                <div className="p-9 w-full h-64">
                    <Tooltip>
                        <TooltipTrigger>
                            <Button size={'small'} variant={'ghost'}>
                                Tooltip information here
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent
                            align={(args as ArgsType).align}
                            className="bg-white"
                            side={(args as ArgsType).side}
                        >
                            <Typography
                                variant={'body-small'}
                                weight={'semi-bold'}
                                className="pb-2"
                            >
                                Heading
                            </Typography>
                            <Typography variant={'body-xs'}>
                                Lorem ipsum dolor sit amet, consectetur
                                adipiscing elit. Praesent ultricies tortor in
                                ornare viverra.
                            </Typography>
                        </TooltipContent>
                    </Tooltip>
                </div>
            </TooltipProvider>
        )
    },
    args: {
        align: 'end',
        side: 'bottom',
    },
}
