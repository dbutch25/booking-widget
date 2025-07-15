import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from '@/components/ui/input-otp'
import { Meta, StoryObj } from '@storybook/react'

const meta: Meta = {
    component: InputOTP,
    tags: ['autodocs'],
    argTypes: {},
}

export default meta

type Story = StoryObj

export const Default: Story = {
    render: () => {
        return (
            <InputOTP
                className="flex items-center justify-between"
                maxLength={6}
            >
                <InputOTPGroup>
                    <InputOTPSlot index={0} />
                </InputOTPGroup>
                <InputOTPGroup>
                    <InputOTPSlot index={1} />
                </InputOTPGroup>
                <InputOTPGroup>
                    <InputOTPSlot index={2} />
                </InputOTPGroup>
                <InputOTPGroup>
                    <InputOTPSlot index={3} />
                </InputOTPGroup>
                <InputOTPGroup>
                    <InputOTPSlot index={4} />
                </InputOTPGroup>
                <InputOTPGroup>
                    <InputOTPSlot index={5} />
                </InputOTPGroup>
            </InputOTP>
        )
    },
    args: {},
}
