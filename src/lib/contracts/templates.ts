/**
 * Contract Template Engine — Types & Configuration
 * 
 * Système de contrats modulables avec :
 * - Templates de clauses (standard + personnalisables)
 * - Variables interpolées ({{clientName}}, {{volumeTarget}}, etc.)
 * - Conditions d'inclusion de clauses
 * - Génération PDF juridique
 * - Workflow de validation
 */

// ─── TYPES ──────────────────────────────────────────────────────────────────

export interface ClauseVariable {
  key: string
  label: string
  type: "string" | "number" | "date" | "currency" | "percentage" | "list"
  required?: boolean
  default?: string | number
}

export interface ClauseCondition {
  field: string
  operator: "==" | "!=" | ">" | "<" | ">=" | "<=" | "includes"
  value: string | number | boolean
}

export interface ResolvedClause {
  code: string
  title: string
  category: string
  body: string
  order: number
}

export interface ContractVariables {
  // Parties
  clientName: string
  clientSiret: string
  clientAddress: string
  clientContact: string
  clientEmail: string
  msName: string
  msSiret: string
  msAddress: string
  msRepresentant: string

  // Mission
  reference: string
  zones: string
  volumeTarget: number
  monthlyTarget?: number
  startDate: string
  endDate?: string
  duration?: string
  missionType?: string

  // Financier
  pricePerAdhesion: number
  retrocession: number
  msMargin: number

  // Qualité
  qualityThresholdM3?: number
  qualityThresholdM6?: number
  bonusRate?: number
  penaltyRate?: number

  // Options
  hasExclusivity?: boolean
  exclusivityZones?: string
  hasSLA?: boolean
  slaResponseTime?: string

  // Dates
  today: string
  signatureCity?: string

  // Libre
  [key: string]: string | number | boolean | undefined
}

// ─── DEFAULT CLAUSES — CONVENTION ONG ───────────────────────────────────────

export const DEFAULT_ONG_CLAUSES = [
  {
    code: "PREAM-01",
    title: "Préambule",
    category: "PREAMBULE",
    order: 0,
    isRequired: true,
    isEditable: false,
    body: `La société MS Conseils, immatriculée sous le numéro SIREN 939 086 773, dont le siège social est situé au {{msAddress}} (ci-après « le Prestataire »), exploite la plateforme F2F Manager, solution technologique de pilotage et d'orchestration de la collecte de fonds en face-à-face.

L'association {{clientName}}, immatriculée sous le numéro SIRET {{clientSiret}}, dont le siège social est situé à {{clientAddress}}, représentée par {{clientContact}} en qualité de personne habilitée (ci-après « le Client »),

Ont convenu ce qui suit :`,
    variables: [
      { key: "msAddress", label: "Adresse MS Conseils", type: "string", default: "11 Rue du Pigeonnier, 57070 Metz" },
      { key: "clientName", label: "Nom de l'association", type: "string", required: true },
      { key: "clientSiret", label: "SIRET du client", type: "string", required: true },
      { key: "clientAddress", label: "Adresse du client", type: "string", required: true },
      { key: "clientContact", label: "Représentant habilité", type: "string", required: true },
    ],
  },
  {
    code: "ART-01",
    title: "Article 1 — Objet",
    category: "OBJET",
    order: 1,
    isRequired: true,
    isEditable: true,
    body: `Le Prestataire s'engage à organiser et piloter, par l'intermédiaire de son réseau de partenaires certifiés, des opérations de collecte de dons réguliers en face-à-face pour le compte du Client, conformément aux conditions définies ci-après.

La présente convention porte sur un objectif de {{volumeTarget}} adhésions sur la période contractuelle, dans les zones géographiques suivantes : {{zones}}.

Référence interne du dossier : {{reference}}.`,
    variables: [
      { key: "volumeTarget", label: "Volume cible (adhésions)", type: "number", required: true },
      { key: "zones", label: "Zones d'intervention", type: "string", required: true },
      { key: "reference", label: "Référence contrat", type: "string", required: true },
    ],
  },
  {
    code: "ART-02",
    title: "Article 2 — Durée",
    category: "DUREE",
    order: 2,
    isRequired: true,
    isEditable: true,
    body: `La présente convention prend effet à compter du {{startDate}} pour une durée initiale se terminant le {{endDate}}.

Elle est renouvelable par tacite reconduction pour des périodes successives d'un (1) an, sauf dénonciation par l'une des parties notifiée par lettre recommandée avec accusé de réception dans un délai de trois (3) mois avant l'échéance en cours.`,
    variables: [
      { key: "startDate", label: "Date de début", type: "date", required: true },
      { key: "endDate", label: "Date de fin", type: "date", required: true },
    ],
  },
  {
    code: "ART-03",
    title: "Article 3 — Obligations du Prestataire",
    category: "OBLIGATIONS_PRESTATAIRE",
    order: 3,
    isRequired: true,
    isEditable: true,
    body: `Le Prestataire s'engage à :

3.1. Sélectionner, former et certifier les équipes de collecte intervenant pour le compte du Client, selon son référentiel qualité interne (certification Bronze à Platinum) ;

3.2. Fournir un accès au portail client F2F Manager permettant le suivi en temps réel des opérations, des indicateurs qualité et de la facturation ;

3.3. Atteindre un objectif mensuel de {{monthlyTarget}} adhésions validées, sous réserve des conditions de terrain et de la saisonnalité ;

3.4. Garantir un taux de survie des adhésions à 3 mois supérieur ou égal à {{qualityThresholdM3}}% ;

3.5. Transmettre au Client un reporting mensuel détaillé incluant les volumes, la qualité et les prévisions ;

3.6. Assurer le respect du RGPD et des règles déontologiques applicables à la collecte de fonds en face-à-face.`,
    variables: [
      { key: "monthlyTarget", label: "Objectif mensuel", type: "number", default: 200 },
      { key: "qualityThresholdM3", label: "Seuil qualité M3 (%)", type: "percentage", default: 70 },
    ],
  },
  {
    code: "ART-04",
    title: "Article 4 — Obligations du Client",
    category: "OBLIGATIONS_CLIENT",
    order: 4,
    isRequired: true,
    isEditable: true,
    body: `Le Client s'engage à :

4.1. Fournir au Prestataire l'ensemble des éléments nécessaires à la collecte : argumentaire validé, supports de communication, mentions légales, texte d'information RGPD ;

4.2. Valider le formulaire de collecte et ses mentions légales avant toute opération terrain ;

4.3. Communiquer dans un délai de cinq (5) jours ouvrés les éventuelles mises à jour de son argumentaire ou de sa politique de collecte ;

4.4. Régler les factures émises par le Prestataire dans les délais stipulés à l'article 5 ;

4.5. Désigner un interlocuteur unique habilité pour les échanges opérationnels.`,
  },
  {
    code: "ART-05",
    title: "Article 5 — Conditions financières",
    category: "FINANCIER",
    order: 5,
    isRequired: true,
    isEditable: true,
    body: `5.1. Le Client s'engage à verser au Prestataire la somme de {{pricePerAdhesion}} € HT par adhésion validée (mandat SEPA signé, IBAN vérifié, premier prélèvement effectué).

5.2. La facturation est mensuelle, à terme échu, sur la base des adhésions validées le mois précédent.

5.3. Les factures sont payables à trente (30) jours date de facture, par virement bancaire.

5.4. En cas de retard de paiement, des pénalités de retard seront appliquées au taux annuel de 3 fois le taux d'intérêt légal, conformément à l'article L.441-10 du Code de Commerce. Une indemnité forfaitaire de 40 € pour frais de recouvrement est due de plein droit.

5.5. Le prix unitaire pourra être révisé annuellement sur la base de l'indice INSEE des prix à la consommation.`,
    variables: [
      { key: "pricePerAdhesion", label: "Prix par adhésion (€ HT)", type: "currency", required: true, default: 260 },
    ],
  },
  {
    code: "ART-06",
    title: "Article 6 — Qualité et engagements de résultat",
    category: "QUALITE",
    order: 6,
    isRequired: true,
    isEditable: true,
    body: `6.1. Le Prestataire s'engage sur les indicateurs de qualité suivants :
  - Taux de survie à 3 mois ≥ {{qualityThresholdM3}}%
  - Taux de survie à 6 mois ≥ {{qualityThresholdM6}}%
  - Taux de conformité administrative ≥ 95%

6.2. Un bonus de {{bonusRate}} € par adhésion est versé au Prestataire pour tout taux de survie M3 supérieur à 80%.

6.3. Un malus de {{penaltyRate}} € par adhésion est appliqué pour tout taux de survie M3 inférieur à 60%.

6.4. Les indicateurs sont mesurés et publiés mensuellement via le Quality Engine de la plateforme F2F Manager. Le Client dispose d'un accès en lecture en temps réel.`,
    variables: [
      { key: "qualityThresholdM3", label: "Seuil qualité M3 (%)", type: "percentage", default: 70 },
      { key: "qualityThresholdM6", label: "Seuil qualité M6 (%)", type: "percentage", default: 60 },
      { key: "bonusRate", label: "Bonus qualité (€)", type: "currency", default: 10 },
      { key: "penaltyRate", label: "Malus qualité (€)", type: "currency", default: 15 },
    ],
  },
  {
    code: "ART-07",
    title: "Article 7 — Confidentialité",
    category: "CONFIDENTIALITE",
    order: 7,
    isRequired: true,
    isEditable: false,
    body: `Chaque partie s'engage à considérer comme confidentielles et à ne pas divulguer les informations de toute nature, commerciales, financières, techniques ou autres, communiquées par l'autre partie dans le cadre de la présente convention.

Cette obligation de confidentialité est valable pendant toute la durée de la convention et pendant une période de deux (2) ans après son terme.

Sont exclues de cette obligation les informations qui sont ou deviennent publiques sans faute de la partie réceptrice, ou qui sont communiquées par un tiers autorisé.`,
  },
  {
    code: "ART-08",
    title: "Article 8 — Protection des données personnelles",
    category: "DONNEES_PERSONNELLES",
    order: 8,
    isRequired: true,
    isEditable: false,
    body: `8.1. Dans le cadre de la présente convention, le Client agit en qualité de Responsable de Traitement et le Prestataire en qualité de Sous-Traitant, au sens du Règlement (UE) 2016/679 (RGPD).

8.2. Le Prestataire s'engage à :
  - Traiter les données personnelles des donateurs uniquement sur instruction documentée du Client ;
  - Garantir la confidentialité des données par des mesures techniques et organisationnelles appropriées ;
  - Ne pas sous-traiter sans autorisation préalable écrite du Client ;
  - Assister le Client dans le respect de ses obligations (droits des personnes, analyse d'impact, notification de violation) ;
  - Restituer ou supprimer les données au terme de la convention, au choix du Client.

8.3. Les modalités détaillées du traitement sont définies dans le Data Processing Agreement (DPA) annexé à la présente convention.

8.4. Durée de conservation : les données nominatives des donateurs sont conservées 13 mois après la dernière interaction, puis anonymisées automatiquement.`,
  },
  {
    code: "ART-09",
    title: "Article 9 — Responsabilité",
    category: "RESPONSABILITE",
    order: 9,
    isRequired: true,
    isEditable: false,
    body: `9.1. La responsabilité du Prestataire est limitée aux dommages directs et prévisibles résultant d'un manquement prouvé à ses obligations contractuelles.

9.2. En toute hypothèse, la responsabilité totale du Prestataire au titre de la présente convention est plafonnée au montant des sommes effectivement versées par le Client au cours des douze (12) derniers mois précédant le fait générateur.

9.3. Le Prestataire ne saurait être tenu responsable des dommages indirects, tels que perte de chiffre d'affaires, perte de données ou atteinte à l'image.

9.4. Le Prestataire déclare être couvert par une assurance Responsabilité Civile Professionnelle adaptée à son activité.`,
  },
  {
    code: "ART-10",
    title: "Article 10 — Résiliation",
    category: "RESILIATION",
    order: 10,
    isRequired: true,
    isEditable: true,
    body: `10.1. Chaque partie peut résilier la présente convention en cas de manquement grave de l'autre partie à ses obligations, non remédié dans un délai de trente (30) jours suivant une mise en demeure par lettre recommandée avec accusé de réception.

10.2. Sont considérés comme manquements graves :
  - Pour le Prestataire : non-respect répété des seuils qualité (3 mois consécutifs sous le seuil contractuel) ; violation du RGPD ; non-communication des reportings.
  - Pour le Client : défaut de paiement supérieur à 60 jours ; refus de fournir les éléments nécessaires à la collecte.

10.3. En cas de résiliation, les adhésions déjà validées et non facturées restent dues par le Client.

10.4. Le Prestataire s'engage à restituer l'ensemble des données du Client dans un délai de trente (30) jours suivant la résiliation, conformément au DPA.`,
  },
  {
    code: "ART-11",
    title: "Article 11 — Droit applicable et juridiction",
    category: "LITIGE",
    order: 11,
    isRequired: true,
    isEditable: false,
    body: `11.1. La présente convention est soumise au droit français.

11.2. En cas de différend, les parties s'engagent à rechercher une solution amiable dans un délai de trente (30) jours.

11.3. À défaut d'accord amiable, le litige sera soumis à la compétence exclusive du Tribunal de Commerce de Metz.`,
  },
  {
    code: "OPT-EXCLUSIVITE",
    title: "Article optionnel — Exclusivité zonale",
    category: "DIVERS",
    order: 12,
    isRequired: false,
    isEditable: true,
    condition: { field: "hasExclusivity", operator: "==", value: true },
    body: `Le Prestataire accorde au Client une exclusivité de collecte sur les zones suivantes : {{exclusivityZones}}.

Pendant la durée de cette exclusivité, le Prestataire s'interdit de mener des opérations de collecte en face-à-face pour une autre association sur ces zones, sauf accord préalable écrit du Client.

L'exclusivité est conditionnée au respect par le Client de l'objectif volumétrique mensuel défini à l'article 3. En cas de sous-réalisation de plus de 30% pendant trois mois consécutifs, l'exclusivité pourra être levée moyennant un préavis de 30 jours.`,
    variables: [
      { key: "exclusivityZones", label: "Zones en exclusivité", type: "string" },
    ],
  },
  {
    code: "OPT-SLA",
    title: "Article optionnel — SLA Opérationnel",
    category: "DIVERS",
    order: 13,
    isRequired: false,
    isEditable: true,
    condition: { field: "hasSLA", operator: "==", value: true },
    body: `Le Prestataire s'engage sur les niveaux de service suivants :

  - Temps de réponse aux demandes du Client : {{slaResponseTime}}
  - Mise à disposition du reporting mensuel : avant le 5 de chaque mois
  - Alerte en cas d'incident qualité : sous 24 heures
  - Remplacement d'un recruteur défaillant : sous 72 heures

En cas de non-respect d'un SLA pendant deux mois consécutifs, le Client peut appliquer une pénalité de 5% sur la facture mensuelle concernée.`,
    variables: [
      { key: "slaResponseTime", label: "Temps de réponse SLA", type: "string", default: "48 heures ouvrées" },
    ],
  },
  {
    code: "ANNEX-TARIF",
    title: "Annexe 1 — Grille tarifaire",
    category: "ANNEXE",
    order: 20,
    isRequired: true,
    isEditable: true,
    body: `| Poste | Montant HT |
|-------|-----------|
| Prix par adhésion validée | {{pricePerAdhesion}} € |
| dont rétrocession partenaire | {{retrocession}} € |
| dont marge orchestrateur | {{msMargin}} € |
| Bonus qualité (M3 > 80%) | +{{bonusRate}} €/adhésion |
| Malus qualité (M3 < 60%) | -{{penaltyRate}} €/adhésion |

Conditions :
- Facturation mensuelle à terme échu
- Paiement à 30 jours
- TVA non applicable (art. 293 B du CGI)`,
    variables: [
      { key: "pricePerAdhesion", label: "Prix/adhésion", type: "currency", default: 260 },
      { key: "retrocession", label: "Rétrocession PME", type: "currency", default: 230 },
      { key: "msMargin", label: "Marge MS", type: "currency", default: 30 },
      { key: "bonusRate", label: "Bonus", type: "currency", default: 10 },
      { key: "penaltyRate", label: "Malus", type: "currency", default: 15 },
    ],
  },
  {
    code: "SIGN-01",
    title: "Signatures",
    category: "DIVERS",
    order: 99,
    isRequired: true,
    isEditable: false,
    body: `Fait à {{signatureCity}}, le {{today}}, en deux exemplaires originaux.


Pour le Prestataire :                    Pour le Client :
MS Conseils                              {{clientName}}

{{msRepresentant}}                       {{clientContact}}
Gérant                                   Représentant habilité


_________________________               _________________________
Signature                                Signature`,
    variables: [
      { key: "signatureCity", label: "Ville de signature", type: "string", default: "Metz" },
      { key: "today", label: "Date du jour", type: "date" },
      { key: "msRepresentant", label: "Représentant MS", type: "string", default: "M. [Nom du Gérant]" },
      { key: "clientName", label: "Nom association", type: "string", required: true },
      { key: "clientContact", label: "Signataire client", type: "string", required: true },
    ],
  },
]
