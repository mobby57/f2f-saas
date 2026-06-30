export interface OnboardingFunnel {
  totalSigned: number
  confirmationSent: number
  welcomeCalled: number
  kitSent: number
  reminderSent: number
  firstDebitOk: number
  firstDebitFailed: number
  recovered: number
  lost: number
  conversionRate: number // signed → first debit OK
  avgDaysToFirstDebit: number
}

export interface OnboardingMetrics {
  period: { start: Date; end: Date }
  funnel: OnboardingFunnel
  welcomeCallRate: number // % joint lors de l'appel
  firstDebitSuccessRate: number
  cancellationBeforeDebitRate: number
  avgTouchpoints: number
  byTeam: Record<string, OnboardingFunnel>
  byCampaign: Record<string, OnboardingFunnel>
}

export interface SequenceStepConfig {
  stepType: string
  channel: string
  delayDays: number
  delayHours: number
  config: {
    templateId?: string
    subject?: string
    body?: string
    assignTo?: string
    priority?: string
  }
}

export interface ScheduledStep {
  onboardingId: string
  stepType: string
  channel: string
  scheduledAt: Date
  config: Record<string, unknown>
}
