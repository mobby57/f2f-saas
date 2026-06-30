interface BadgeProps {
  variant: "success" | "warning" | "danger" | "info" | "neutral"
  children: React.ReactNode
}

const variantStyles = {
  success: "bg-green-500/20 text-green-400",
  warning: "bg-yellow-500/20 text-yellow-400",
  danger: "bg-red-500/20 text-red-400",
  info: "bg-blue-500/20 text-blue-400",
  neutral: "bg-gray-500/20 text-gray-400",
}

export function Badge({ variant, children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${variantStyles[variant]}`}
    >
      {children}
    </span>
  )
}

/**
 * Map common status strings to badge variants
 */
export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, BadgeProps["variant"]> = {
    ACTIVE: "success",
    VALIDATED: "success",
    COMPLETED: "info",
    PAID: "success",
    DRAFT: "neutral",
    PENDING: "warning",
    IN_PROGRESS: "warning",
    ISSUED: "info",
    PAUSED: "warning",
    PLANNED: "neutral",
    REJECTED: "danger",
    CANCELLED: "danger",
    HIGH: "danger",
    MEDIUM: "warning",
    LOW: "success",
  }

  return <Badge variant={map[status] || "neutral"}>{status}</Badge>
}
