import { prisma } from "@/lib/prisma"
import { getTenantContext } from "@/lib/tenant"
import { redirect } from "next/navigation"
import Link from "next/link"

/**
 * Page Paramètres — accessible selon le rôle
 * 
 * ADMIN : tout configurer (plateforme, tarifs, seuils, automation)
 * MANAGER : configurer son organisation (équipe, notifications, objectifs)
 * CLIENT : configurer son portail (branding, formulaires, alertes, exports)
 */
export default async function SettingsPage() {
  const ctx = await getTenantContext()
  if (!ctx) redirect("/login")

  const role = ctx.user.role

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Paramètres</h1>
        <p className="text-slate-500 text-sm mt-1">
          {role === "ADMIN" && "Configuration globale de la plateforme"}
          {role === "MANAGER" && "Configuration de votre organisation"}
          {role === "CLIENT" && "Configuration de votre portail"}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* === ADMIN === */}
        {role === "ADMIN" && (
          <>
            <SettingsCard
              href="/dashboard/settings/pricing"
              icon="💰"
              title="Tarification"
              description="Prix/adhésion, rétrocession, paliers, bonus/malus"
            />
            <SettingsCard
              href="/dashboard/settings/quality-thresholds"
              icon="✅"
              title="Seuils qualité"
              description="Survie M1/M3/M6/M12, alertes, certification"
            />
            <SettingsCard
              href="/dashboard/settings/automation"
              icon="⚡"
              title="Automation"
              description="Crons, notifications, séquences, escalades"
            />
            <SettingsCard
              href="/dashboard/settings/network"
              icon="🌐"
              title="Réseau"
              description="Règle 40%, rotation, attribution, critères matching"
            />
            <SettingsCard
              href="/dashboard/settings/integrations"
              icon="🔌"
              title="Intégrations"
              description="CRM, signature, email, SMS, webhooks"
            />
            <SettingsCard
              href="/dashboard/settings/users"
              icon="👤"
              title="Utilisateurs"
              description="Gérer les comptes, rôles, permissions"
            />
          </>
        )}

        {/* === MANAGER === */}
        {role === "MANAGER" && (
          <>
            <SettingsCard
              href="/dashboard/settings/team"
              icon="👥"
              title="Mon équipe"
              description="Inviter des collecteurs, définir les rôles"
            />
            <SettingsCard
              href="/dashboard/settings/objectives"
              icon="🎯"
              title="Objectifs"
              description="Objectifs quotidiens, hebdomadaires, par collecteur"
            />
            <SettingsCard
              href="/dashboard/settings/notifications"
              icon="🔔"
              title="Notifications"
              description="Alertes qualité, rappels missions, seuils"
            />
            <SettingsCard
              href="/dashboard/settings/onboarding-config"
              icon="🚀"
              title="Parcours donateur"
              description="Configurer les séquences email/SMS post-adhésion"
            />
          </>
        )}

        {/* === CLIENT === */}
        {role === "CLIENT" && (
          <>
            <SettingsCard
              href="/dashboard/client/branding"
              icon="🎨"
              title="Personnalisation"
              description="Logo, couleurs, apparence du portail"
            />
            <SettingsCard
              href="/dashboard/client/form-config"
              icon="📝"
              title="Formulaires"
              description="Champs de collecte personnalisés par campagne"
            />
            <SettingsCard
              href="/dashboard/settings/alerts"
              icon="🔔"
              title="Alertes"
              description="Seuils d'alerte qualité, fréquence des rapports"
            />
            <SettingsCard
              href="/dashboard/settings/exports"
              icon="📤"
              title="Exports automatiques"
              description="Format, fréquence, webhooks CRM"
            />
          </>
        )}
      </div>
    </div>
  )
}

function SettingsCard({ href, icon, title, description }: { href: string; icon: string; title: string; description: string }) {
  return (
    <Link
      href={href}
      className="bg-white rounded-xl border border-slate-200 p-5 hover:border-blue-300 hover:shadow-md transition-all group"
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl">{icon}</span>
        <div>
          <p className="font-semibold text-slate-800 group-hover:text-blue-700">{title}</p>
          <p className="text-sm text-slate-500 mt-0.5">{description}</p>
        </div>
      </div>
    </Link>
  )
}
