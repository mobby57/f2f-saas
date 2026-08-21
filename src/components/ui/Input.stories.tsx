import type { Meta, StoryObj } from '@storybook/react'
import { Input } from './Input'

const meta: Meta<typeof Input> = {
  title: 'UI/Input',
  component: Input,
  tags: ['autodocs'],
  argTypes: {
    type: {
      control: 'select',
      options: ['text', 'email', 'password', 'number', 'date', 'tel'],
    },
  },
}

export default meta
type Story = StoryObj<typeof Input>

export const Default: Story = {
  args: {
    label: 'Email',
    placeholder: 'vous@example.com',
    type: 'email',
  },
}

export const Required: Story = {
  args: {
    label: 'Nom complet',
    placeholder: 'Jean Dupont',
    required: true,
  },
}

export const WithHint: Story = {
  args: {
    label: 'IBAN',
    placeholder: 'FR76 1234 5678 9012 3456 7890 123',
    hint: 'Format international, 27 caractères pour la France',
  },
}

export const WithError: Story = {
  args: {
    label: 'Email',
    value: 'invalid-email',
    error: 'Adresse email invalide',
  },
}

export const Number: Story = {
  args: {
    label: 'Montant mensuel (€)',
    type: 'number',
    min: 5,
    step: 1,
    defaultValue: '15',
  },
}

export const Date: Story = {
  args: {
    label: 'Date de début',
    type: 'date',
    required: true,
  },
}

export const Disabled: Story = {
  args: {
    label: 'Champ verrouillé',
    value: 'Non modifiable',
    disabled: true,
  },
}
