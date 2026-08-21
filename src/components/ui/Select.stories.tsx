import type { Meta, StoryObj } from '@storybook/react'
import { Select } from './Select'

const meta: Meta<typeof Select> = {
  title: 'UI/Select',
  component: Select,
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof Select>

export const Default: Story = {
  args: {
    label: 'Organisation',
    required: true,
    children: [
      <option key="" value="">Sélectionner...</option>,
      <option key="1" value="org-1">MS Conseil</option>,
      <option key="2" value="org-2">Agence Paris</option>,
      <option key="3" value="org-3">Collecte Lyon</option>,
    ],
  },
}

export const WithError: Story = {
  args: {
    label: 'Campagne',
    error: 'Veuillez sélectionner une campagne',
    children: [
      <option key="" value="">Sélectionner...</option>,
      <option key="1" value="c-1">Greenpeace Q1</option>,
    ],
  },
}

export const WithHint: Story = {
  args: {
    label: 'Équipe',
    hint: 'Les équipes disponibles pour cette mission',
    children: [
      <option key="" value="">Sélectionner...</option>,
      <option key="1" value="t-1">Équipe Paris Nord (6/8)</option>,
      <option key="2" value="t-2">Équipe Lyon Centre (4/10)</option>,
    ],
  },
}
