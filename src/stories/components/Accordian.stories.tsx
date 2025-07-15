import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion'
import { Typography } from '@/components/ui/typography'
import { Meta, StoryObj } from '@storybook/react'

const meta: Meta = {
    component: Accordion,
    tags: ['autodocs'],
    argTypes: {},
}

export default meta

type Story = StoryObj

const dummyItem = ['Item 1', 'Item 2', 'Item 3']

export const Default: Story = {
    render: () => {
        return (
            <Accordion type="single" collapsible className="border">
                <AccordionItem
                    value="Value-1"
                    className="border-0 first:mt-0 mt-4"
                >
                    <AccordionTrigger className="accordian-trigger bg-surface-secondary w-full text-left p-4 flex justify-between items-center rounded-sm">
                        Title 1
                    </AccordionTrigger>
                    <AccordionContent className="flex flex-col gap-4">
                        {dummyItem.map((item) => (
                            <Typography key={item} className="p-3 border-b">
                                {item}
                            </Typography>
                        ))}
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem
                    value="Value-2"
                    className="border-0 first:mt-0 mt-4"
                >
                    <AccordionTrigger className="accordian-trigger bg-surface-secondary w-full text-left p-4 flex justify-between items-center rounded-sm">
                        Title 2
                    </AccordionTrigger>
                    <AccordionContent className="flex flex-col gap-4">
                        {dummyItem.map((item) => (
                            <Typography key={item} className="p-3 border-b">
                                {item}
                            </Typography>
                        ))}
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        )
    },
    args: {},
}
