import { NextResponse } from "next/server"

/**
 * GET /api/docs/openapi — OpenAPI 3.1 specification
 * 
 * Documentation publique de l'API F2F Manager.
 * Utilisable avec Swagger UI, Redoc, ou tout outil compatible OpenAPI.
 */
export async function GET() {
  const spec = {
    openapi: "3.1.0",
    info: {
      title: "F2F Manager API",
      version: "1.0.0",
      description: `API de la plateforme F2F Manager — orchestrateur de réseau de collecte face-à-face.\n\nMS Conseils (SIREN 939 086 773)\n\n## Authentification\nL'API utilise des JWT tokens. Connectez-vous via \`POST /api/auth/login\` pour obtenir un cookie de session.\n\n## Rôles\n- **ADMIN** : Orchestrateur (MS Conseil)\n- **MANAGER** : Responsable PME partenaire\n- **FIELD** : Collecteur terrain\n- **CLIENT** : ONG cliente (portail)`,
      contact: {
        name: "MS Conseils",
        email: "api@f2f-manager.fr",
        url: "https://f2f-manager.fr",
      },
      license: {
        name: "Propriétaire",
        url: "https://f2f-manager.fr/legal/cgu",
      },
    },
    servers: [
      { url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000", description: "Production" },
    ],
    tags: [
      { name: "Auth", description: "Authentification et session" },
      { name: "Contracts", description: "Gestion des contrats ONG (ADMIN)" },
      { name: "Partners", description: "Candidatures et accompagnement partenaires" },
      { name: "Campaigns", description: "Campagnes de collecte" },
      { name: "Adhesions", description: "Adhésions (mandats SEPA)" },
      { name: "Quality", description: "Scoring qualité et certification" },
      { name: "Billing", description: "Facturation et rétrocession" },
      { name: "Notifications", description: "Notifications réseau" },
      { name: "Export", description: "Export de données (CSV, JSON)" },
      { name: "Onboarding", description: "Parcours donateur post-signature" },
    ],
    paths: {
      // ─── AUTH ─────────────────────────────────────────────────────
      "/api/auth/login": {
        post: {
          tags: ["Auth"],
          summary: "Connexion",
          description: "Authentifie un utilisateur et retourne un cookie JWT.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["email", "password"],
                  properties: {
                    email: { type: "string", format: "email", example: "admin@f2f.com" },
                    password: { type: "string", example: "admin" },
                  },
                },
              },
            },
          },
          responses: {
            "200": { description: "Connexion réussie", content: { "application/json": { schema: { $ref: "#/components/schemas/SessionUser" } } } },
            "401": { description: "Identifiants invalides" },
            "429": { description: "Rate limit atteint (10 req/min)" },
          },
        },
      },
      "/api/auth/me": {
        get: {
          tags: ["Auth"],
          summary: "Utilisateur connecté",
          description: "Retourne les informations de l'utilisateur authentifié.",
          responses: {
            "200": { description: "Utilisateur", content: { "application/json": { schema: { $ref: "#/components/schemas/SessionUser" } } } },
            "401": { description: "Non authentifié" },
          },
        },
      },

      // ─── CONTRACTS ────────────────────────────────────────────────
      "/api/contracts": {
        get: {
          tags: ["Contracts"],
          summary: "Liste des contrats ONG",
          description: "Retourne tous les contrats avec stats d'attribution. Réservé ADMIN.",
          parameters: [
            { name: "status", in: "query", schema: { type: "string", enum: ["DRAFT", "PROPOSED", "SIGNED", "IN_PROGRESS", "COMPLETED", "TERMINATED"] } },
          ],
          responses: {
            "200": { description: "Liste des contrats", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Contract" } } } } },
            "403": { description: "Non autorisé (ADMIN requis)" },
          },
        },
        post: {
          tags: ["Contracts"],
          summary: "Créer un contrat",
          description: "Crée un nouveau contrat avec une ONG. Réservé ADMIN.",
          requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/ContractCreate" } } } },
          responses: {
            "201": { description: "Contrat créé" },
            "400": { description: "Validation échouée" },
          },
        },
      },
      "/api/contracts/{id}": {
        get: {
          tags: ["Contracts"],
          summary: "Détail d'un contrat",
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: { "200": { description: "Contrat avec attributions" }, "404": { description: "Non trouvé" } },
        },
        patch: {
          tags: ["Contracts"],
          summary: "Modifier un contrat",
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: { "200": { description: "Contrat mis à jour" } },
        },
        delete: {
          tags: ["Contracts"],
          summary: "Supprimer un contrat (brouillon uniquement)",
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: { "200": { description: "Supprimé" }, "400": { description: "Seuls les brouillons peuvent être supprimés" } },
        },
      },
      "/api/contracts/{id}/assign": {
        post: {
          tags: ["Contracts"],
          summary: "Attribuer un contrat à un partenaire",
          description: "Crée une attribution + une campagne automatiquement dans l'espace du partenaire.",
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/AssignmentCreate" } } } },
          responses: { "201": { description: "Attribution créée + campagne générée" }, "400": { description: "Volume dépassé" } },
        },
      },
      "/api/contracts/{id}/match": {
        get: {
          tags: ["Contracts"],
          summary: "Matching intelligent",
          description: "Trouve les meilleurs partenaires pour un contrat selon zone, certification, capacité, qualité et fiabilité.",
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
            { name: "minCertification", in: "query", schema: { type: "string", enum: ["BRONZE", "SILVER", "GOLD", "PLATINUM"] } },
            { name: "maxPartners", in: "query", schema: { type: "integer", default: 3 } },
          ],
          responses: { "200": { description: "Candidats scorés + allocation recommandée" } },
        },
      },

      // ─── PARTNERS ─────────────────────────────────────────────────
      "/api/partners/applications": {
        get: { tags: ["Partners"], summary: "Liste des candidatures (ADMIN)", responses: { "200": { description: "Candidatures" } } },
        post: {
          tags: ["Partners"],
          summary: "Soumettre une candidature (public)",
          description: "Permet à une PME de postuler pour rejoindre le réseau.",
          requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/PartnerApplication" } } } },
          responses: { "201": { description: "Candidature enregistrée" }, "409": { description: "Email déjà en candidature" } },
        },
      },
      "/api/partners/applications/{id}": {
        patch: {
          tags: ["Partners"],
          summary: "Traiter une candidature",
          description: "Approuver crée automatiquement : Organisation + User MANAGER + Plan d'accompagnement (12 étapes).",
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: { "200": { description: "Candidature mise à jour (ou partenaire créé si APPROVED)" } },
        },
      },

      // ─── CAMPAIGNS ────────────────────────────────────────────────
      "/api/campaigns": {
        get: { tags: ["Campaigns"], summary: "Liste des campagnes", responses: { "200": { description: "Campagnes" } } },
        post: { tags: ["Campaigns"], summary: "Créer une campagne", responses: { "201": { description: "Campagne créée" } } },
      },

      // ─── ADHESIONS ────────────────────────────────────────────────
      "/api/adhesions": {
        get: { tags: ["Adhesions"], summary: "Liste des adhésions", responses: { "200": { description: "Adhésions" } } },
        post: {
          tags: ["Adhesions"],
          summary: "Créer une adhésion",
          description: "Enregistre un mandat SEPA. Déclenche : automation, onboarding donateur, mise à jour volume contrat.",
          responses: { "201": { description: "Adhésion créée" } },
        },
      },

      // ─── QUALITY ──────────────────────────────────────────────────
      "/api/quality": {
        get: {
          tags: ["Quality"],
          summary: "Scoring qualité",
          description: "Retourne les métriques qualité (survie M1/M3/M6/M12, risque, score).",
          responses: { "200": { description: "Données qualité" } },
        },
      },
      "/api/certification": {
        get: {
          tags: ["Quality"],
          summary: "Certification partenaire",
          description: "Retourne le niveau actuel et les critères pour le niveau suivant.",
          responses: { "200": { description: "Certification" } },
        },
      },

      // ─── BILLING ──────────────────────────────────────────────────
      "/api/invoices": {
        get: { tags: ["Billing"], summary: "Liste des factures", responses: { "200": { description: "Factures" } } },
        post: { tags: ["Billing"], summary: "Générer une facture", responses: { "201": { description: "Facture générée" } } },
      },
      "/api/invoices/{id}/pdf": {
        get: {
          tags: ["Billing"],
          summary: "Télécharger une facture (Factur-X)",
          description: "PDF conforme EN 16931 avec XML CII embarqué. Formats: pdf (défaut), xml, both.",
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
            { name: "format", in: "query", schema: { type: "string", enum: ["pdf", "xml", "both"], default: "pdf" } },
          ],
          responses: {
            "200": { description: "PDF Factur-X ou XML CII", content: { "application/pdf": {}, "application/xml": {} } },
          },
        },
      },

      // ─── NOTIFICATIONS ────────────────────────────────────────────
      "/api/notifications": {
        get: {
          tags: ["Notifications"],
          summary: "Mes notifications",
          parameters: [
            { name: "limit", in: "query", schema: { type: "integer", default: 20 } },
            { name: "unread", in: "query", schema: { type: "string", enum: ["true", "false"] } },
          ],
          responses: { "200": { description: "Notifications avec compteur non-lues" } },
        },
        patch: {
          tags: ["Notifications"],
          summary: "Marquer comme lu",
          requestBody: { content: { "application/json": { schema: { type: "object", properties: { ids: { type: "array", items: { type: "string" } }, all: { type: "boolean" } } } } } },
          responses: { "200": { description: "Notifications marquées" } },
        },
      },

      // ─── EXPORT ───────────────────────────────────────────────────
      "/api/export/adhesions": { get: { tags: ["Export"], summary: "Export CSV adhésions", responses: { "200": { description: "Fichier CSV" } } } },
      "/api/export/campaigns": { get: { tags: ["Export"], summary: "Export CSV campagnes", responses: { "200": { description: "Fichier CSV" } } } },
      "/api/export/iraiser": { get: { tags: ["Export"], summary: "Export format iRaiser", responses: { "200": { description: "CSV format iRaiser" } } } },

      // ─── CONTACT ──────────────────────────────────────────────────
      "/api/contact": {
        post: {
          tags: ["Partners"],
          summary: "Demande de contact ONG (public)",
          description: "Formulaire de contact pour les associations intéressées par le réseau.",
          requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/ContactRequest" } } } },
          responses: { "201": { description: "Demande enregistrée" } },
        },
      },

      // ─── HEALTH ───────────────────────────────────────────────────
      "/api/health": { get: { tags: ["Auth"], summary: "Health check", responses: { "200": { description: "OK" } } } },
    },
    components: {
      schemas: {
        SessionUser: {
          type: "object",
          properties: {
            id: { type: "string" },
            name: { type: "string" },
            email: { type: "string", format: "email" },
            role: { type: "string", enum: ["ADMIN", "MANAGER", "FIELD", "CLIENT"] },
            organizationId: { type: "string", nullable: true },
          },
        },
        Contract: {
          type: "object",
          properties: {
            id: { type: "string" },
            reference: { type: "string", example: "CTR-2026-001" },
            clientName: { type: "string" },
            clientEmail: { type: "string", format: "email" },
            zones: { type: "array", items: { type: "string" } },
            volumeTarget: { type: "integer" },
            pricePerAdhesion: { type: "number", example: 260 },
            retrocession: { type: "number", example: 230 },
            msMargin: { type: "number", example: 30 },
            status: { type: "string", enum: ["DRAFT", "PROPOSED", "SIGNED", "IN_PROGRESS", "COMPLETED", "TERMINATED"] },
            startDate: { type: "string", format: "date" },
            endDate: { type: "string", format: "date", nullable: true },
          },
        },
        ContractCreate: {
          type: "object",
          required: ["clientName", "reference", "volumeTarget", "startDate"],
          properties: {
            clientName: { type: "string", minLength: 2 },
            clientSiret: { type: "string" },
            clientContact: { type: "string" },
            clientEmail: { type: "string", format: "email" },
            reference: { type: "string", minLength: 3, example: "CTR-2026-001" },
            zones: { type: "array", items: { type: "string" }, example: ["IDF", "PACA"] },
            volumeTarget: { type: "integer", minimum: 1 },
            monthlyTarget: { type: "integer" },
            pricePerAdhesion: { type: "number", default: 260 },
            retrocession: { type: "number", default: 230 },
            msMargin: { type: "number", default: 30 },
            startDate: { type: "string", format: "date" },
            endDate: { type: "string", format: "date" },
          },
        },
        AssignmentCreate: {
          type: "object",
          required: ["organizationId", "volumeAssigned"],
          properties: {
            organizationId: { type: "string" },
            volumeAssigned: { type: "integer", minimum: 1 },
            zonesAssigned: { type: "array", items: { type: "string" } },
            startDate: { type: "string", format: "date" },
            endDate: { type: "string", format: "date" },
          },
        },
        PartnerApplication: {
          type: "object",
          required: ["companyName", "contactName", "contactEmail"],
          properties: {
            companyName: { type: "string", minLength: 2 },
            siret: { type: "string" },
            legalForm: { type: "string" },
            contactName: { type: "string", minLength: 2 },
            contactEmail: { type: "string", format: "email" },
            contactPhone: { type: "string" },
            experience: { type: "string" },
            teamSize: { type: "integer" },
            zones: { type: "array", items: { type: "string" } },
            motivation: { type: "string" },
          },
        },
        ContactRequest: {
          type: "object",
          required: ["organizationName", "contactName", "email"],
          properties: {
            organizationName: { type: "string" },
            contactName: { type: "string" },
            email: { type: "string", format: "email" },
            phone: { type: "string" },
            annualDonors: { type: "string" },
            currentProvider: { type: "string" },
            message: { type: "string" },
          },
        },
      },
      securitySchemes: {
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "f2f-token",
          description: "JWT token dans un cookie httpOnly (obtenu via POST /api/auth/login)",
        },
      },
    },
    security: [{ cookieAuth: [] }],
  }

  return NextResponse.json(spec, {
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
  })
}
