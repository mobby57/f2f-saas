import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { processEvent, type EventType } from "@/lib/automation.service"

export default async function AutomationPage() {
  const session = await getSession()
  if (!session) redirect("/login")
  if (session.role !== "ADMIN" && session.role !== "MANAGER") {
    redirect("/dashboard")
  }

  // Trigger definitions for display
  const triggers = [
    {
      event: "adhesion.created" as EventType,
      label: "Nouvelle adhésion",
      actions: ["Notification manager"],
      active: true,
    },
    {
      event: "adhesion.validated" as EventType,
      label: "Adhésion validée",
      actions: ["Email bienvenue donateur", "Notification collecteur"],
      active: true,
    },
    {
      event: "adhesion.cancelled" as EventType,
      label: "Adhésion annulée (attrition)",
      actions: ["Email alerte manager", "Notification manager"],
      active: true,
    },
    {
      event: "mission.started" as EventType,
      label: "Mission démarrée",
      actions: ["Notification équipe"],
      active: true,
    },
    {
      event: "quality.threshold_exceeded" as EventType,
      label: "Seuil qualité dépassé (>20%)",
      actions: ["Email escalation admin", "Notification admin"],
      active: true,
    },
    {
      event: "invoice.generated" as EventType,
      label: "Facture générée",
      actions: ["Email notification client"],
      active: true,
    },
  ]

  // Test trigger action
  async function testTrigger(formData: FormData) {
    "use server"

    const eventType = formData.get("eventType") as EventType
    if (!eventType) return

    await processEvent({
      type: eventType,
      payload: {
        donorEmail: "test@example.com",
        donorName: "Test Donateur",
        recruiterName: "Test Collecteur",
        campaignName: "Test Campaign",
        manager_email: "manager@f2f-solutions.fr",
        admin_email: "admin@f2f-solutions.fr",
        attritionRate: 0.25,
      },
      timestamp: new Date(),
    })

    redirect("/dashboard/automation")
  }

  // Email templates
  const templates = [
    { id: "donor_welcome", name: "Bienvenue donateur", trigger: "adhesion.validated", status: "active" },
    { id: "attrition_alert", name: "Alerte attrition", trigger: "adhesion.cancelled", status: "active" },
    { id: "quality_escalation", name: "Escalation qualité", trigger: "quality.threshold", status: "active" },
    { id: "invoice_notification", name: "Notification facture", trigger: "invoice.generated", status: "active" },
    { id: "mission_reminder", name: "Rappel mission", trigger: "mission.started", status: "draft" },
    { id: "weekly_report", name: "Rapport hebdomadaire", trigger: "cron.weekly", status: "draft" },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Automation</h1>
        <p className="text-sm text-slate-500 mt-1">
          Triggers, emails et notifications automatiques
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <KpiCard label="Triggers actifs" value={String(triggers.filter((t) => t.active).length)} />
        <KpiCard label="Templates email" value={String(templates.length)} />
        <KpiCard label="Actions/jour" value="~12" color="text-blue-400" />
        <KpiCard label="Taux de livraison" value="98%" color="text-green-400" />
      </div>

      {/* Active Triggers */}
      <div className="border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-white/[0.02]">
          <h2 className="text-sm font-medium">Triggers automatiques</h2>
        </div>
        <div className="divide-y divide-white/5">
          {triggers.map((trigger, i) => (
            <div key={i} className="px-4 py-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-2 h-2 rounded-full ${trigger.active ? "bg-green-400" : "bg-gray-500"}`} />
                <div>
                  <p className="text-sm font-medium">{trigger.label}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Event: <code className="text-xs bg-slate-50 px-1 rounded">{trigger.event}</code>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex flex-wrap gap-1 max-w-xs">
                  {trigger.actions.map((action, j) => (
                    <span key={j} className="px-2 py-0.5 rounded text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      {action}
                    </span>
                  ))}
                </div>
                <form action={testTrigger}>
                  <input type="hidden" name="eventType" value={trigger.event} />
                  <button
                    type="submit"
                    className="px-2 py-1 rounded text-xs text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors"
                  >
                    Tester
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Email Templates */}
      <div className="border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-white/[0.02] flex items-center justify-between">
          <h2 className="text-sm font-medium">Templates email</h2>
          <span className="text-xs text-slate-400">{templates.filter((t) => t.status === "active").length} actifs</span>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-white/[0.02] border-b border-white/5">
            <tr>
              <th className="text-left px-4 py-2 font-medium text-slate-500">Template</th>
              <th className="text-left px-4 py-2 font-medium text-slate-500">Trigger</th>
              <th className="text-left px-4 py-2 font-medium text-slate-500">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {templates.map((template) => (
              <tr key={template.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3">
                  <p className="font-medium">{template.name}</p>
                  <p className="text-xs text-slate-400 font-mono">{template.id}</p>
                </td>
                <td className="px-4 py-3 text-slate-500 text-xs">
                  <code className="bg-slate-50 px-1 rounded">{template.trigger}</code>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs border ${
                    template.status === "active"
                      ? "bg-green-500/10 text-green-400 border-green-500/20"
                      : "bg-gray-500/10 text-slate-500 border-gray-500/20"
                  }`}>
                    {template.status === "active" ? "Actif" : "Brouillon"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Workflow visualization */}
      <div className="p-6 rounded-xl border border-slate-200 bg-white/[0.02]">
        <h2 className="text-sm font-medium text-slate-600 mb-4">Workflow automatique</h2>
        <div className="flex items-center gap-2 flex-wrap text-xs">
          <Step label="Event" sublabel="(adhesion/mission)" />
          <Arrow />
          <Step label="Trigger" sublabel="(condition check)" />
          <Arrow />
          <Step label="Action" sublabel="(email/notif)" />
          <Arrow />
          <Step label="Log" sublabel="(audit trail)" />
          <Arrow />
          <Step label="Dashboard" sublabel="(update KPI)" />
        </div>
      </div>
    </div>
  )
}

function KpiCard({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="p-4 rounded-xl border border-slate-200 bg-white">
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`text-xl font-bold mt-1 ${color || ""}`}>{value}</p>
    </div>
  )
}

function Step({ label, sublabel }: { label: string; sublabel: string }) {
  return (
    <div className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-center">
      <p className="font-medium text-slate-800">{label}</p>
      <p className="text-[10px] text-slate-400">{sublabel}</p>
    </div>
  )
}

function Arrow() {
  return <span className="text-slate-400">→</span>
}
