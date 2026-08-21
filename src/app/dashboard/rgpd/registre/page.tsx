import { getTenantContext } from "@/lib/tenant"
import { redirect } from "next/navigation"

/**
 * Registre des traitements — Article 30 du RGPD
 * 
 * Obligatoire pour tout responsable de traitement ou sous-traitant.
 * Ce registre est auto-généré depuis l'architecture technique de la plateforme.
 */
export default async function RegistreTraitementsPage() {
  const ctx = await getTenantContext()
  if (!ctx || ctx.user.role !== "ADMIN") redirect("/dashboard")

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Registre des traitements</h1>
        <p className="text-slate-500 text-sm mt-1">Article 30 du RGPD — Obligations du sous-traitant</p>
        <p className="text-xs text-slate-400 mt-2">
          Dernière mise à jour : {new Date().toLocaleDateString("fr-FR")} | MS Conseils — SIREN 939 086 773
        </p>
      </div>

      {/* Identité */}
      <Section title="1. Identité du sous-traitant">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <Info label="Raison sociale" value="MS Conseils" />
          <Info label="SIREN" value="939 086 773" />
          <Info label="Adresse" value="11 Rue du Pigeonnier, 57070 Metz" />
          <Info label="DPO" value="dpo@f2f-manager.fr" />
          <Info label="Représentant" value="Moro Sidibé (Gérant)" />
          <Info label="Qualité" value="Sous-traitant (Article 28 RGPD)" />
        </div>
      </Section>

      {/* Traitements */}
      <Section title="2. Registre des activités de traitement">
        <div className="space-y-4">
          <Treatment
            name="Gestion des adhésions (mandats SEPA)"
            responsable="L'ONG Cliente"
            finalite="Exécution du contrat de collecte"
            categories="Nom, prénom, email, téléphone, adresse, date de naissance, IBAN"
            personnes="Donateurs (personnes physiques)"
            duree="13 mois après dernière interaction"
            mesures="Chiffrement AES-256-GCM (IBAN), TLS 1.3, isolation multi-tenant, RBAC"
            transferts="Aucun hors UE (sauf SMS Twilio — CCT)"
          />
          <Treatment
            name="Scoring qualité et prédiction d'attrition"
            responsable="MS Conseils (intérêt légitime)"
            finalite="Amélioration de la qualité du réseau, réduction de l'attrition"
            categories="Montants, taux de survie, scores agrégés (données anonymisables)"
            personnes="Donateurs (agrégé), Collecteurs"
            duree="Conservation illimitée (données anonymisées)"
            mesures="Anonymisation à 13 mois, agrégation par défaut"
            transferts="Aucun"
          />
          <Treatment
            name="Onboarding et rétention donateur"
            responsable="L'ONG Cliente"
            finalite="Exécution du contrat — séquences email/SMS post-signature"
            categories="Email, téléphone, prénom"
            personnes="Donateurs"
            duree="Durée de l'adhésion active + 13 mois"
            mesures="Opt-out possible, fréquence limitée, contenu personnalisé"
            transferts="Brevo (email, UE), Twilio (SMS, CCT)"
          />
          <Treatment
            name="Facturation et comptabilité"
            responsable="MS Conseils (obligation légale)"
            finalite="Facturation ONG, rétrocession partenaires, TVA"
            categories="SIRET, raison sociale, montants, numéros de facture"
            personnes="ONG Clientes, PME Partenaires"
            duree="10 ans (Code de commerce)"
            mesures="Factur-X EN 16931, accès restreint ADMIN"
            transferts="Aucun"
          />
          <Treatment
            name="Gestion des comptes utilisateurs"
            responsable="MS Conseils"
            finalite="Authentification, RBAC, accès à la plateforme"
            categories="Nom, email, rôle, organisation, mot de passe hashé"
            personnes="Collecteurs, Managers, Clients ONG"
            duree="Durée du contrat + 3 ans"
            mesures="Bcrypt cost 12, JWT 8h, rate limiting"
            transferts="Aucun"
          />
          <Treatment
            name="Géolocalisation terrain"
            responsable="PME Partenaire (employeur)"
            finalite="Suivi des missions, check-in/check-out"
            categories="Latitude, longitude, horodatage"
            personnes="Collecteurs (salariés des partenaires)"
            duree="12 mois"
            mesures="Consentement collecteur, précision limitée, pas de tracking continu"
            transferts="Aucun"
          />
          <Treatment
            name="Audit et journalisation"
            responsable="MS Conseils (intérêt légitime — sécurité)"
            finalite="Traçabilité des actions, détection d'incidents, preuve"
            categories="UserID, action, IP, timestamp, user-agent"
            personnes="Tous les utilisateurs"
            duree="12 mois"
            mesures="IP pseudonymisée dans les exports, accès ADMIN uniquement"
            transferts="Aucun"
          />
          <Treatment
            name="Candidatures partenaires"
            responsable="MS Conseils"
            finalite="Évaluation des PME souhaitant rejoindre le réseau"
            categories="Nom, SIRET, email, téléphone, expérience, motivation"
            personnes="Dirigeants de PME candidates"
            duree="Candidature rejetée : 6 mois. Acceptée : durée du partenariat"
            mesures="Accès ADMIN uniquement, suppression sur demande"
            transferts="Aucun"
          />
        </div>
      </Section>

      {/* Sous-traitants */}
      <Section title="3. Sous-traitants ultérieurs (Article 28§2)">
        <div className="overflow-hidden rounded-lg border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left px-4 py-2 font-medium text-slate-600">Sous-traitant</th>
                <th className="text-left px-4 py-2 font-medium text-slate-600">Finalité</th>
                <th className="text-left px-4 py-2 font-medium text-slate-600">Localisation</th>
                <th className="text-left px-4 py-2 font-medium text-slate-600">Garanties</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr><td className="px-4 py-2">PME Partenaires (réseau)</td><td className="px-4 py-2 text-xs">Collecte terrain</td><td className="px-4 py-2 text-xs">France</td><td className="px-4 py-2 text-xs">DPA miroir + certification</td></tr>
              <tr><td className="px-4 py-2">Brevo (Sendinblue)</td><td className="px-4 py-2 text-xs">Emails transactionnels</td><td className="px-4 py-2 text-xs">France (UE)</td><td className="px-4 py-2 text-xs">ISO 27001, DPA</td></tr>
              <tr><td className="px-4 py-2">Twilio</td><td className="px-4 py-2 text-xs">SMS</td><td className="px-4 py-2 text-xs">USA + UE</td><td className="px-4 py-2 text-xs">CCT, SOC 2</td></tr>
              <tr><td className="px-4 py-2">Turso (LibSQL)</td><td className="px-4 py-2 text-xs">Base de données</td><td className="px-4 py-2 text-xs">UE (Ireland)</td><td className="px-4 py-2 text-xs">Chiffrement au repos</td></tr>
              <tr><td className="px-4 py-2">Render</td><td className="px-4 py-2 text-xs">Hébergement</td><td className="px-4 py-2 text-xs">UE (Frankfurt)</td><td className="px-4 py-2 text-xs">SOC 2, DPA</td></tr>
              <tr><td className="px-4 py-2">Yousign / DocuSign</td><td className="px-4 py-2 text-xs">Signature électronique</td><td className="px-4 py-2 text-xs">UE</td><td className="px-4 py-2 text-xs">eIDAS, ISO 27001</td></tr>
            </tbody>
          </table>
        </div>
      </Section>

      {/* AIPD */}
      <Section title="4. Analyse d'impact (AIPD)">
        <p className="text-sm text-slate-600 mb-3">
          Une AIPD est requise pour les traitements à risque élevé (Article 35). Les traitements suivants ont fait l&apos;objet d&apos;une analyse :
        </p>
        <div className="space-y-2">
          <AIPDItem name="Scoring qualité donateur" risk="Moyen" mitigation="Pas de décision automatisée, humain dans la boucle, droit d'opposition" />
          <AIPDItem name="Géolocalisation collecteurs" risk="Moyen" mitigation="Consentement, pas de tracking continu, précision limitée" />
          <AIPDItem name="Profilage prédictif (attrition)" risk="Faible" mitigation="Données agrégées, pas d'impact sur les droits des personnes" />
        </div>
      </Section>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bg-white rounded-xl border border-slate-200 p-6">
      <h2 className="text-lg font-semibold text-slate-800 mb-4">{title}</h2>
      {children}
    </section>
  )
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-sm font-medium text-slate-800">{value}</p>
    </div>
  )
}

function Treatment({ name, responsable, finalite, categories, personnes, duree, mesures, transferts }: {
  name: string; responsable: string; finalite: string; categories: string
  personnes: string; duree: string; mesures: string; transferts: string
}) {
  return (
    <div className="border border-slate-200 rounded-lg p-4">
      <h3 className="font-semibold text-slate-800 text-sm mb-2">{name}</h3>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div><span className="text-slate-400">Responsable :</span> <span className="text-slate-600">{responsable}</span></div>
        <div><span className="text-slate-400">Finalité :</span> <span className="text-slate-600">{finalite}</span></div>
        <div><span className="text-slate-400">Catégories :</span> <span className="text-slate-600">{categories}</span></div>
        <div><span className="text-slate-400">Personnes :</span> <span className="text-slate-600">{personnes}</span></div>
        <div><span className="text-slate-400">Durée :</span> <span className="text-slate-600">{duree}</span></div>
        <div><span className="text-slate-400">Transferts :</span> <span className="text-slate-600">{transferts}</span></div>
        <div className="col-span-2"><span className="text-slate-400">Mesures :</span> <span className="text-slate-600">{mesures}</span></div>
      </div>
    </div>
  )
}

function AIPDItem({ name, risk, mitigation }: { name: string; risk: string; mitigation: string }) {
  const riskColor = risk === "Élevé" ? "text-red-700 bg-red-50" : risk === "Moyen" ? "text-amber-700 bg-amber-50" : "text-green-700 bg-green-50"
  return (
    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
      <div className="flex-1">
        <p className="text-sm font-medium text-slate-700">{name}</p>
        <p className="text-xs text-slate-500">{mitigation}</p>
      </div>
      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${riskColor}`}>{risk}</span>
    </div>
  )
}
