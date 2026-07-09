/**
 * Internationalization (i18n) System
 *
 * Framework de traduction pour F2F Manager.
 * Supporte FR (défaut) et EN, extensible à d'autres langues.
 *
 * Architecture :
 * - Dictionnaires statiques par locale (pas de chargement runtime)
 * - Type-safe : les clés sont vérifiées par TypeScript
 * - Composable : useTranslation() hook pour les composants client
 * - Server-friendly : getTranslations() pour les server components
 */

export type Locale = "fr" | "en"

export const DEFAULT_LOCALE: Locale = "fr"
export const SUPPORTED_LOCALES: Locale[] = ["fr", "en"]

export type TranslationKey = keyof typeof fr

// ─── DICTIONNAIRE FRANÇAIS ──────────────────────────────────────────────────

const fr = {
  // Common
  "common.save": "Enregistrer",
  "common.cancel": "Annuler",
  "common.delete": "Supprimer",
  "common.edit": "Modifier",
  "common.create": "Créer",
  "common.search": "Rechercher",
  "common.filter": "Filtrer",
  "common.export": "Exporter",
  "common.back": "Retour",
  "common.next": "Suivant",
  "common.previous": "Précédent",
  "common.confirm": "Confirmer",
  "common.loading": "Chargement...",
  "common.error": "Erreur",
  "common.success": "Succès",
  "common.yes": "Oui",
  "common.no": "Non",
  "common.all": "Tous",
  "common.none": "Aucun",
  "common.close": "Fermer",
  "common.actions": "Actions",
  "common.status": "Statut",
  "common.date": "Date",
  "common.amount": "Montant",
  "common.total": "Total",
  "common.details": "Détails",
  "common.download": "Télécharger",
  "common.upload": "Importer",

  // Auth
  "auth.login": "Se connecter",
  "auth.logout": "Se déconnecter",
  "auth.email": "Email",
  "auth.password": "Mot de passe",
  "auth.forgotPassword": "Mot de passe oublié ?",
  "auth.loginTitle": "Connexion à F2F Manager",
  "auth.loginSubtitle": "Accédez à votre espace de gestion",
  "auth.invalidCredentials": "Email ou mot de passe incorrect",
  "auth.sessionExpired": "Votre session a expiré, veuillez vous reconnecter",

  // Navigation
  "nav.dashboard": "Tableau de bord",
  "nav.campaigns": "Campagnes",
  "nav.adhesions": "Adhésions",
  "nav.missions": "Missions",
  "nav.planning": "Planning",
  "nav.teams": "Équipes",
  "nav.quality": "Qualité",
  "nav.performance": "Performance",
  "nav.billing": "Facturation",
  "nav.invoices": "Factures",
  "nav.onboarding": "Onboarding",
  "nav.automation": "Automatisation",
  "nav.simulation": "Simulation",
  "nav.certification": "Certification",
  "nav.alerts": "Alertes",
  "nav.settings": "Paramètres",
  "nav.myDay": "Ma journée",
  "nav.myMissions": "Mes missions",

  // Dashboard
  "dashboard.welcome": "Bonjour",
  "dashboard.overview": "Vue d'ensemble",
  "dashboard.recentActivity": "Activité récente",
  "dashboard.kpis": "Indicateurs clés",
  "dashboard.adhesionsToday": "Adhésions aujourd'hui",
  "dashboard.activeRecuiters": "Recruteurs actifs",
  "dashboard.qualityScore": "Score qualité",
  "dashboard.monthlyRevenue": "Revenu mensuel",

  // Campaigns
  "campaigns.title": "Campagnes",
  "campaigns.new": "Nouvelle campagne",
  "campaigns.name": "Nom de la campagne",
  "campaigns.client": "Association cliente",
  "campaigns.budget": "Budget",
  "campaigns.startDate": "Date de début",
  "campaigns.endDate": "Date de fin",
  "campaigns.status": "Statut",
  "campaigns.active": "Active",
  "campaigns.paused": "En pause",
  "campaigns.completed": "Terminée",
  "campaigns.draft": "Brouillon",
  "campaigns.adhesionCount": "Adhésions",
  "campaigns.missionCount": "Missions",

  // Adhesions
  "adhesions.title": "Adhésions",
  "adhesions.new": "Nouvelle adhésion",
  "adhesions.donor": "Donateur",
  "adhesions.firstName": "Prénom",
  "adhesions.lastName": "Nom",
  "adhesions.email": "Email",
  "adhesions.phone": "Téléphone",
  "adhesions.address": "Adresse",
  "adhesions.iban": "IBAN",
  "adhesions.monthlyAmount": "Montant mensuel",
  "adhesions.status.pending": "En attente",
  "adhesions.status.validated": "Validée",
  "adhesions.status.rejected": "Rejetée",
  "adhesions.status.cancelled": "Annulée",
  "adhesions.campaign": "Campagne",
  "adhesions.recruiter": "Recruteur",
  "adhesions.signedAt": "Date de signature",
  "adhesions.sepaNotice": "Mandat de prélèvement SEPA",
  "adhesions.sepaAuth": "En signant ce mandat, le donateur autorise l'association créancière à envoyer des instructions à sa banque pour débiter son compte.",
  "adhesions.sepaRefund": "Le donateur bénéficie d'un droit de remboursement sous 8 semaines suivant la date de débit.",
  "adhesions.sepaRetraction": "Délai de rétractation : 14 jours à compter de la signature.",

  // Missions
  "missions.title": "Missions",
  "missions.new": "Nouvelle mission",
  "missions.date": "Date",
  "missions.location": "Lieu",
  "missions.team": "Équipe",
  "missions.status.planned": "Planifiée",
  "missions.status.inProgress": "En cours",
  "missions.status.completed": "Terminée",
  "missions.status.cancelled": "Annulée",
  "missions.checkin": "Check-in",
  "missions.checkout": "Check-out",

  // Quality
  "quality.title": "Qualité",
  "quality.survivalRate": "Taux de survie",
  "quality.risk": "Risque",
  "quality.risk.low": "Faible",
  "quality.risk.medium": "Moyen",
  "quality.risk.high": "Élevé",
  "quality.adjustedCost": "Coût ajusté",
  "quality.attrition": "Attrition",
  "quality.retention": "Rétention",
  "quality.m1": "M+1",
  "quality.m3": "M+3",
  "quality.m6": "M+6",
  "quality.m12": "M+12",

  // Certification
  "certification.title": "Certification & Qualité",
  "certification.level": "Niveau",
  "certification.bronze": "Bronze",
  "certification.silver": "Silver",
  "certification.gold": "Gold",
  "certification.platinum": "Platinum",
  "certification.evaluate": "Évaluer",
  "certification.eligible": "Éligible à la montée",
  "certification.notEligible": "Critères non atteints",
  "certification.missingCriteria": "Critères manquants pour le niveau supérieur",
  "certification.bonus": "Bonus qualité",
  "certification.penalty": "Pénalité attrition",
  "certification.netAdjustment": "Ajustement net",

  // Billing & Invoices
  "billing.title": "Facturation",
  "billing.generate": "Générer une facture",
  "billing.invoice": "Facture",
  "billing.invoiceNumber": "N° facture",
  "billing.period": "Période",
  "billing.status.draft": "Brouillon",
  "billing.status.issued": "Émise",
  "billing.status.paid": "Payée",
  "billing.status.cancelled": "Annulée",
  "billing.totalGross": "Total brut",
  "billing.orgShare": "Part association",
  "billing.agencyMargin": "Marge agence",
  "billing.downloadPdf": "Télécharger le PDF",

  // Onboarding
  "onboarding.title": "Onboarding donateur",
  "onboarding.status.signed": "Signé",
  "onboarding.status.confirmed": "Confirmé",
  "onboarding.status.welcomeCalled": "Appel effectué",
  "onboarding.status.kitSent": "Kit envoyé",
  "onboarding.status.reminderSent": "Rappel envoyé",
  "onboarding.status.firstDebitOk": "1er prélèvement OK",
  "onboarding.status.firstDebitFailed": "Échec prélèvement",
  "onboarding.status.recovered": "Récupéré",
  "onboarding.status.lost": "Perdu",
  "onboarding.funnel": "Entonnoir",
  "onboarding.conversionRate": "Taux de conversion",

  // Simulation
  "simulation.title": "Simulation de marge",
  "simulation.optimistic": "Optimiste",
  "simulation.conservative": "Conservateur",
  "simulation.stressed": "Stressé",
  "simulation.breakEven": "Point mort",
  "simulation.netMargin": "Marge nette",
  "simulation.marginRate": "Taux de marge",

  // Pricing
  "pricing.title": "Plans & Tarification",
  "pricing.starter": "Starter",
  "pricing.pro": "Pro",
  "pricing.enterprise": "Enterprise",
  "pricing.monthly": "/mois",
  "pricing.perAdhesion": "/adhésion",
  "pricing.features": "Fonctionnalités incluses",
  "pricing.currentPlan": "Plan actuel",
  "pricing.upgrade": "Passer au niveau supérieur",

  // Client Portal
  "client.portal": "Portail client",
  "client.kpis": "Indicateurs",
  "client.campaigns": "Campagnes",
  "client.reports": "Rapports",
  "client.audit": "Audit",

  // Roles
  "role.admin": "Administrateur",
  "role.manager": "Manager",
  "role.field": "Terrain",
  "role.client": "Client",

  // Errors
  "error.generic": "Une erreur est survenue",
  "error.notFound": "Page non trouvée",
  "error.unauthorized": "Accès non autorisé",
  "error.forbidden": "Accès interdit",
  "error.validation": "Données invalides",
  "error.network": "Erreur de connexion",
  "error.rateLimit": "Trop de requêtes, veuillez réessayer",

  // Offline
  "offline.title": "Vous êtes hors ligne",
  "offline.message": "Les données seront synchronisées à la reconnexion.",
  "offline.pending": "En attente de synchronisation",

  // Orchestrateur
  "orchestrator.title": "Orchestrateur",
  "orchestrator.contracts": "Contrats ONG",
  "orchestrator.contracts.new": "Nouveau contrat",
  "orchestrator.contracts.reference": "Référence",
  "orchestrator.contracts.clientName": "Association",
  "orchestrator.contracts.volumeTarget": "Volume cible",
  "orchestrator.contracts.realized": "Réalisé",
  "orchestrator.contracts.margin": "Marge MS",
  "orchestrator.contracts.assign": "Attribuer",
  "orchestrator.contracts.match": "Matching intelligent",
  "orchestrator.status.draft": "Brouillon",
  "orchestrator.status.proposed": "Proposé",
  "orchestrator.status.signed": "Signé",
  "orchestrator.status.inProgress": "En cours",
  "orchestrator.status.completed": "Terminé",
  "orchestrator.status.terminated": "Résilié",
  "orchestrator.partners": "Réseau PME",
  "orchestrator.partners.label": "Label qualité",
  "orchestrator.partners.apply": "Candidater",
  "orchestrator.applications": "Candidatures",
  "orchestrator.applications.submitted": "Soumise",
  "orchestrator.applications.underReview": "En examen",
  "orchestrator.applications.interview": "Entretien",
  "orchestrator.applications.approved": "Approuvée",
  "orchestrator.applications.rejected": "Refusée",
  "orchestrator.accompaniment": "Accompagnement",
  "orchestrator.accompaniment.phase.onboarding": "Intégration",
  "orchestrator.accompaniment.phase.training": "Formation",
  "orchestrator.accompaniment.phase.supervised": "Supervisé",
  "orchestrator.accompaniment.phase.autonomous": "Autonome",
  "orchestrator.accompaniment.phase.certified": "Certifié",
  "orchestrator.notifications": "Notifications",
  "orchestrator.notifications.unread": "Non lues",
  "orchestrator.notifications.markRead": "Marquer comme lu",
  "orchestrator.retrocession": "Rétrocession",
  "orchestrator.matching.score": "Score de matching",
  "orchestrator.matching.allocation": "Allocation recommandée",
  "orchestrator.matching.zones": "Zones couvertes",
  "orchestrator.matching.capacity": "Capacité disponible",
} as const

// ─── DICTIONNAIRE ANGLAIS ───────────────────────────────────────────────────

const en: Record<TranslationKey, string> = {
  // Common
  "common.save": "Save",
  "common.cancel": "Cancel",
  "common.delete": "Delete",
  "common.edit": "Edit",
  "common.create": "Create",
  "common.search": "Search",
  "common.filter": "Filter",
  "common.export": "Export",
  "common.back": "Back",
  "common.next": "Next",
  "common.previous": "Previous",
  "common.confirm": "Confirm",
  "common.loading": "Loading...",
  "common.error": "Error",
  "common.success": "Success",
  "common.yes": "Yes",
  "common.no": "No",
  "common.all": "All",
  "common.none": "None",
  "common.close": "Close",
  "common.actions": "Actions",
  "common.status": "Status",
  "common.date": "Date",
  "common.amount": "Amount",
  "common.total": "Total",
  "common.details": "Details",
  "common.download": "Download",
  "common.upload": "Upload",

  // Auth
  "auth.login": "Sign in",
  "auth.logout": "Sign out",
  "auth.email": "Email",
  "auth.password": "Password",
  "auth.forgotPassword": "Forgot password?",
  "auth.loginTitle": "Sign in to F2F Manager",
  "auth.loginSubtitle": "Access your management dashboard",
  "auth.invalidCredentials": "Invalid email or password",
  "auth.sessionExpired": "Your session has expired, please sign in again",

  // Navigation
  "nav.dashboard": "Dashboard",
  "nav.campaigns": "Campaigns",
  "nav.adhesions": "Adhesions",
  "nav.missions": "Missions",
  "nav.planning": "Planning",
  "nav.teams": "Teams",
  "nav.quality": "Quality",
  "nav.performance": "Performance",
  "nav.billing": "Billing",
  "nav.invoices": "Invoices",
  "nav.onboarding": "Onboarding",
  "nav.automation": "Automation",
  "nav.simulation": "Simulation",
  "nav.certification": "Certification",
  "nav.alerts": "Alerts",
  "nav.settings": "Settings",
  "nav.myDay": "My Day",
  "nav.myMissions": "My Missions",

  // Dashboard
  "dashboard.welcome": "Hello",
  "dashboard.overview": "Overview",
  "dashboard.recentActivity": "Recent Activity",
  "dashboard.kpis": "Key Metrics",
  "dashboard.adhesionsToday": "Adhesions today",
  "dashboard.activeRecuiters": "Active recruiters",
  "dashboard.qualityScore": "Quality score",
  "dashboard.monthlyRevenue": "Monthly revenue",

  // Campaigns
  "campaigns.title": "Campaigns",
  "campaigns.new": "New campaign",
  "campaigns.name": "Campaign name",
  "campaigns.client": "Client association",
  "campaigns.budget": "Budget",
  "campaigns.startDate": "Start date",
  "campaigns.endDate": "End date",
  "campaigns.status": "Status",
  "campaigns.active": "Active",
  "campaigns.paused": "Paused",
  "campaigns.completed": "Completed",
  "campaigns.draft": "Draft",
  "campaigns.adhesionCount": "Adhesions",
  "campaigns.missionCount": "Missions",

  // Adhesions
  "adhesions.title": "Adhesions",
  "adhesions.new": "New adhesion",
  "adhesions.donor": "Donor",
  "adhesions.firstName": "First name",
  "adhesions.lastName": "Last name",
  "adhesions.email": "Email",
  "adhesions.phone": "Phone",
  "adhesions.address": "Address",
  "adhesions.iban": "IBAN",
  "adhesions.monthlyAmount": "Monthly amount",
  "adhesions.status.pending": "Pending",
  "adhesions.status.validated": "Validated",
  "adhesions.status.rejected": "Rejected",
  "adhesions.status.cancelled": "Cancelled",
  "adhesions.campaign": "Campaign",
  "adhesions.recruiter": "Recruiter",
  "adhesions.signedAt": "Signed on",
  "adhesions.sepaNotice": "SEPA Direct Debit Mandate",
  "adhesions.sepaAuth": "By signing this mandate, the donor authorizes the creditor association to send instructions to their bank to debit their account.",
  "adhesions.sepaRefund": "The donor has the right to a refund within 8 weeks of the debit date.",
  "adhesions.sepaRetraction": "Cooling-off period: 14 days from the date of signature.",

  // Missions
  "missions.title": "Missions",
  "missions.new": "New mission",
  "missions.date": "Date",
  "missions.location": "Location",
  "missions.team": "Team",
  "missions.status.planned": "Planned",
  "missions.status.inProgress": "In Progress",
  "missions.status.completed": "Completed",
  "missions.status.cancelled": "Cancelled",
  "missions.checkin": "Check in",
  "missions.checkout": "Check out",

  // Quality
  "quality.title": "Quality",
  "quality.survivalRate": "Survival rate",
  "quality.risk": "Risk",
  "quality.risk.low": "Low",
  "quality.risk.medium": "Medium",
  "quality.risk.high": "High",
  "quality.adjustedCost": "Adjusted cost",
  "quality.attrition": "Attrition",
  "quality.retention": "Retention",
  "quality.m1": "M+1",
  "quality.m3": "M+3",
  "quality.m6": "M+6",
  "quality.m12": "M+12",

  // Certification
  "certification.title": "Certification & Quality",
  "certification.level": "Level",
  "certification.bronze": "Bronze",
  "certification.silver": "Silver",
  "certification.gold": "Gold",
  "certification.platinum": "Platinum",
  "certification.evaluate": "Evaluate",
  "certification.eligible": "Eligible for upgrade",
  "certification.notEligible": "Criteria not met",
  "certification.missingCriteria": "Missing criteria for next level",
  "certification.bonus": "Quality bonus",
  "certification.penalty": "Attrition penalty",
  "certification.netAdjustment": "Net adjustment",

  // Billing & Invoices
  "billing.title": "Billing",
  "billing.generate": "Generate invoice",
  "billing.invoice": "Invoice",
  "billing.invoiceNumber": "Invoice #",
  "billing.period": "Period",
  "billing.status.draft": "Draft",
  "billing.status.issued": "Issued",
  "billing.status.paid": "Paid",
  "billing.status.cancelled": "Cancelled",
  "billing.totalGross": "Total gross",
  "billing.orgShare": "Association share",
  "billing.agencyMargin": "Agency margin",
  "billing.downloadPdf": "Download PDF",

  // Onboarding
  "onboarding.title": "Donor Onboarding",
  "onboarding.status.signed": "Signed",
  "onboarding.status.confirmed": "Confirmed",
  "onboarding.status.welcomeCalled": "Welcome call done",
  "onboarding.status.kitSent": "Kit sent",
  "onboarding.status.reminderSent": "Reminder sent",
  "onboarding.status.firstDebitOk": "1st debit OK",
  "onboarding.status.firstDebitFailed": "Debit failed",
  "onboarding.status.recovered": "Recovered",
  "onboarding.status.lost": "Lost",
  "onboarding.funnel": "Funnel",
  "onboarding.conversionRate": "Conversion rate",

  // Simulation
  "simulation.title": "Margin Simulation",
  "simulation.optimistic": "Optimistic",
  "simulation.conservative": "Conservative",
  "simulation.stressed": "Stressed",
  "simulation.breakEven": "Break-even",
  "simulation.netMargin": "Net margin",
  "simulation.marginRate": "Margin rate",

  // Pricing
  "pricing.title": "Plans & Pricing",
  "pricing.starter": "Starter",
  "pricing.pro": "Pro",
  "pricing.enterprise": "Enterprise",
  "pricing.monthly": "/month",
  "pricing.perAdhesion": "/adhesion",
  "pricing.features": "Features included",
  "pricing.currentPlan": "Current plan",
  "pricing.upgrade": "Upgrade",

  // Client Portal
  "client.portal": "Client Portal",
  "client.kpis": "Key Metrics",
  "client.campaigns": "Campaigns",
  "client.reports": "Reports",
  "client.audit": "Audit",

  // Roles
  "role.admin": "Administrator",
  "role.manager": "Manager",
  "role.field": "Field",
  "role.client": "Client",

  // Errors
  "error.generic": "An error occurred",
  "error.notFound": "Page not found",
  "error.unauthorized": "Unauthorized",
  "error.forbidden": "Forbidden",
  "error.validation": "Invalid data",
  "error.network": "Connection error",
  "error.rateLimit": "Too many requests, please try again",

  // Offline
  "offline.title": "You are offline",
  "offline.message": "Data will be synced when you reconnect.",
  "offline.pending": "Pending sync",

  // Orchestrator
  "orchestrator.title": "Orchestrator",
  "orchestrator.contracts": "ONG Contracts",
  "orchestrator.contracts.new": "New contract",
  "orchestrator.contracts.reference": "Reference",
  "orchestrator.contracts.clientName": "Association",
  "orchestrator.contracts.volumeTarget": "Volume target",
  "orchestrator.contracts.realized": "Realized",
  "orchestrator.contracts.margin": "MS Margin",
  "orchestrator.contracts.assign": "Assign",
  "orchestrator.contracts.match": "Smart matching",
  "orchestrator.status.draft": "Draft",
  "orchestrator.status.proposed": "Proposed",
  "orchestrator.status.signed": "Signed",
  "orchestrator.status.inProgress": "In progress",
  "orchestrator.status.completed": "Completed",
  "orchestrator.status.terminated": "Terminated",
  "orchestrator.partners": "Partner network",
  "orchestrator.partners.label": "Quality label",
  "orchestrator.partners.apply": "Apply",
  "orchestrator.applications": "Applications",
  "orchestrator.applications.submitted": "Submitted",
  "orchestrator.applications.underReview": "Under review",
  "orchestrator.applications.interview": "Interview",
  "orchestrator.applications.approved": "Approved",
  "orchestrator.applications.rejected": "Rejected",
  "orchestrator.accompaniment": "Accompaniment",
  "orchestrator.accompaniment.phase.onboarding": "Onboarding",
  "orchestrator.accompaniment.phase.training": "Training",
  "orchestrator.accompaniment.phase.supervised": "Supervised",
  "orchestrator.accompaniment.phase.autonomous": "Autonomous",
  "orchestrator.accompaniment.phase.certified": "Certified",
  "orchestrator.notifications": "Notifications",
  "orchestrator.notifications.unread": "Unread",
  "orchestrator.notifications.markRead": "Mark as read",
  "orchestrator.retrocession": "Retrocession",
  "orchestrator.matching.score": "Matching score",
  "orchestrator.matching.allocation": "Recommended allocation",
  "orchestrator.matching.zones": "Covered zones",
  "orchestrator.matching.capacity": "Available capacity",
}

// ─── DICTIONNAIRES ──────────────────────────────────────────────────────────

const dictionaries: Record<Locale, Record<TranslationKey, string>> = { fr, en }

// ─── API PUBLIQUE ───────────────────────────────────────────────────────────

/**
 * Retourne une fonction de traduction pour la locale donnée.
 * Usage (server component) :
 *   const t = getTranslations("fr")
 *   t("nav.dashboard") // "Tableau de bord"
 */
export function getTranslations(locale: Locale = DEFAULT_LOCALE) {
  const dict = dictionaries[locale] || dictionaries[DEFAULT_LOCALE]
  return function t(key: TranslationKey, params?: Record<string, string | number>): string {
    let value = dict[key] || key
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        value = value.replace(`{${k}}`, String(v))
      })
    }
    return value
  }
}

/**
 * Détecte la locale depuis les headers Accept-Language ou un cookie.
 */
export function detectLocale(acceptLanguage?: string | null, cookieLocale?: string | null): Locale {
  // Cookie prend la priorité
  if (cookieLocale && SUPPORTED_LOCALES.includes(cookieLocale as Locale)) {
    return cookieLocale as Locale
  }
  // Sinon Accept-Language
  if (acceptLanguage) {
    const preferred = acceptLanguage.split(",")[0]?.split("-")[0]?.toLowerCase()
    if (preferred && SUPPORTED_LOCALES.includes(preferred as Locale)) {
      return preferred as Locale
    }
  }
  return DEFAULT_LOCALE
}

/**
 * Retourne le dictionnaire complet pour une locale (utile pour les composants client).
 */
export function getDictionary(locale: Locale = DEFAULT_LOCALE): Record<TranslationKey, string> {
  return dictionaries[locale] || dictionaries[DEFAULT_LOCALE]
}
