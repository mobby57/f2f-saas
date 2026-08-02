import type { Meta, StoryObj } from '@storybook/react'
import { SubmitButton } from './SubmitButton'

const meta: Meta<typeof SubmitButton> = {
  title: 'UI/SubmitButton',
  component: SubmitButton,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <form onSubmit={(e) => e.preventDefault()}>
        <Story />
      </form>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof SubmitButton>

export const Default: Story = {
  args: {
    children: 'Enregistrer',
  },
}

export const WithPendingText: Story = {
  args: {
    children: 'Créer la campagne',
    pendingText: 'Création en cours...',
  },
}

export const CustomClass: Story = {
  args: {
    children: '✓ Terminer',
    className: 'px-3 py-1 rounded-md bg-green-600 text-white text-xs font-medium hover:bg-green-700 transition-colors disabled:opacity-50',
  },
}
