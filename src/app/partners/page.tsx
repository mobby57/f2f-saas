import { prisma } from "@/lib/prisma"
import Link from "next/link"

export const dynamic = "force-dynamic"

export default async function PartnersShowcasePage() {
  // Récupérer les partenaires avec certification active
  const certifications = await prisma.certification.findMany({
    where: { validUntil: { gte: new Date() } },
    orderBy: { evaluatedAt: "desc" },
  })

  // Dédupliquer par org (garder la plus récente)
  const certByOrg = new Map<string, any>()
  for (const cert of certifications) {
    if (!certByOrg.has(cert.organizationId)) {
      certByOrg.set(cert.organizationId, cert)
    }
  }

  const orgIds = Array.from(certByOrg.keys())

  const organizations = await prisma.organization.findMany({
    where: { id: { in: orgIds } },
    include: {
      _count: { select: { teams: true, users: true } },
      contractAssignments: {
        where: { status: "ACTIVE" },
        select: { volumeRealized: true },
      },
    },
  })

  // Assembler les données
  const partners = organizations
    .map((org) => {
      const cert = certByOrg.get(org.id)
      return {
        id: org.id,
        name: org.name,
        address: org.address,
        level: cert.level as string,
        survivalM3: cert.survivalM3,
        survivalM6: cert.survivalM6,
        survivalM12: cert.survivalM12,
        auditScore: cert.auditScore,
        validUntil: cert.validUntil,
        totalRealized: org.contractAssignments.reduce((s, a) => s + a.volumeRealized, 0),
        teamCount: org._count.teams,
      }
    })
    .sort((a, b) => levelRank(b.level) - levelRank(a.level))

  const stats = {
    total: partners.length,
    platinum: partners.filter((p) => p.level === "PLATINUM").length,
    gold: partners.filter((p) => p.level === "GOLD").length,
    silver: partners.filter((p) => p.level === "SILVER").length,
    bronze: partners.filter((p) => p.level === "BRONZE").length,
    totalAdhesions: partners.reduce((s, p) => s + p.totalRealized, 0),
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-800">
              F2F<span className="text-blue-600">OS</span>{" "}
              <span className="text-slate-400 font-normal">— Réseau certifié</span>
            </h1>
          </div>
          <div className="flex gap-3">
            <Link
              href="/partners/apply"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition"
            >
              Rejoindre le réseau
            </Link>
            <Link
              href="/login"
              className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200 transition"
            >
              Se connecter
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12 space-y-12">
        {/* Hero */}
        <section className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-800">
            Nos partenaires labellisés
          </h2>
          <p className="text-lg text-slate-600">
            Chaque partenaire du réseau MS Conseil est évalué objectivement sur la qualité
            de ses adhésions. Le label est délivré automatiquement par notre Quality Engine —
            pas de déclaratif, que de la data.
          </p>
        </section>

        {/* Stats réseau */}
        <section className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
          <NetworkStat label="Partenaires" value={stats.total} />
          <NetworkStat label="💎 Platinum" value={stats.platinum} />
          <NetworkStat label="🥇 Gold" value={stats.gold} />
          <NetworkStat label="🥈 Silver" value={stats.silver} />
          <NetworkStat label="🥉 Bronze" value={stats.bronze} />
          <NetworkStat label="Adhésions" value={stats.totalAdhesions} />
        </section>

        {/* Comment ça marche */}
        <section className="bg-white rounded-2xl border border-slate-200 p-8">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            Comment fonctionne la certification ?
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <CertLevel
              icon="🥉"
              level="Bronze"
              criteria="Survie M3 ≥ 70% • Audit ≥ 60/100"
              description="Partenaire validé, premières campagnes"
            />
            <CertLevel
              icon="🥈"
              level="Silver"
              criteria="Survie M3 ≥ 78% • M6 ≥ 65% • Audit ≥ 70"
              description="Qualité confirmée, réseau élargi"
            />
            <CertLevel
              icon="🥇"
              level="Gold"
              criteria="Survie M6 ≥ 75% • M12 ≥ 60% • Audit ≥ 80"
              description="Excellence opérationnelle"
            />
            <CertLevel
              icon="💎"
              level="Platinum"
              criteria="Survie M12 ≥ 70% • Audit ≥ 90 • 12+ mois"
              description="Meilleur du réseau, priorité contrats"
            />
          </div>
        </section>

        {/* Grille partenaires */}
        <section className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-800">
            {partners.length} partenaires certifiés
          </h3>

          {partners.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <p className="text-lg">Le réseau est en cours de constitution</p>
              <p className="text-sm mt-2">
                <Link href="/partners/apply" className="text-blue-600 underline">
                  Soyez parmi les premiers partenaires
                </Link>
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {partners.map((p) => (
                <PartnerCard key={p.id} partner={p} />
              ))}
            </div>
          )}
        </section>

        {/* CTA */}
        <section className="bg-blue-50 rounded-2xl p-8 text-center border border-blue-100">
          <h3 className="text-xl font-bold text-slate-800 mb-2">
            Vous êtes une association ?
          </h3>
          <p className="text-slate-600 max-w-lg mx-auto mb-4">
            Travaillez avec des partenaires dont la qualité est mesurée et garantie.
            Un interlocuteur unique, une transparence totale.
          </p>
          <Link
            href="/login"
            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
          >
            Demander un accès
          </Link>
        </section>

        {/* CTA PME */}
        <section className="bg-emerald-50 rounded-2xl p-8 text-center border border-emerald-100">
          <h3 className="text-xl font-bold text-slate-800 mb-2">
            Vous voulez vous lancer dans la collecte face-à-face ?
          </h3>
          <p className="text-slate-600 max-w-lg mx-auto mb-4">
            Rejoignez un réseau structuré. Nous vous formons, vous outillons
            et vous donnons accès à des contrats ONG dès vos premières semaines.
          </p>
          <Link
            href="/partners/apply"
            className="inline-block px-6 py-3 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition"
          >
            Déposer une candidature
          </Link>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-400">
        <p>© {new Date().getFullYear()} MS Conseil — Réseau de collecte face-à-face responsable</p>
      </footer>
    </div>
  )
}

function PartnerCard({ partner: p }: { partner: any }) {
  const levelStyles: Record<string, string> = {
    PLATINUM: "border-indigo-200 bg-indigo-50/30",
    GOLD: "border-yellow-200 bg-yellow-50/30",
    SILVER: "border-slate-200 bg-slate-50/30",
    BRONZE: "border-orange-200 bg-orange-50/30",
  }
  const levelIcons: Record<string, string> = {
    PLATINUM: "💎",
    GOLD: "🥇",
    SILVER: "🥈",
    BRONZE: "🥉",
  }

  return (
    <div className={`rounded-xl border-2 p-5 shadow-sm ${levelStyles[p.level] || "border-slate-200"}`}>
      <div className="flex justify-between items-start mb-3">
        <h4 className="font-semibold text-slate-800">{p.name}</h4>
        <span className="text-xl">{levelIcons[p.level]}</span>
      </div>

      {p.address && <p className="text-xs text-slate-400 mb-3">{p.address}</p>}

      <div className="grid grid-cols-2 gap-2 text-sm">
        {p.survivalM3 !== null && (
          <Metric label="Survie M3" value={`${(p.survivalM3 * 100).toFixed(0)}%`} />
        )}
        {p.survivalM6 !== null && (
          <Metric label="Survie M6" value={`${(p.survivalM6 * 100).toFixed(0)}%`} />
        )}
        {p.survivalM12 !== null && (
          <Metric label="Survie M12" value={`${(p.survivalM12 * 100).toFixed(0)}%`} />
        )}
        {p.auditScore !== null && (
          <Metric label="Audit" value={`${p.auditScore}/100`} />
        )}
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between text-xs text-slate-400">
        <span>{p.totalRealized} adhésions</span>
        <span>{p.teamCount} équipe{p.teamCount > 1 ? "s" : ""}</span>
      </div>
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-slate-400 text-xs">{label}</p>
      <p className="font-semibold text-slate-700">{value}</p>
    </div>
  )
}

function NetworkStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 text-center shadow-sm">
      <p className="text-2xl font-bold text-slate-800">{value}</p>
      <p className="text-xs text-slate-500 mt-1">{label}</p>
    </div>
  )
}

function CertLevel({ icon, level, criteria, description }: { icon: string; level: string; criteria: string; description: string }) {
  return (
    <div className="text-center space-y-2">
      <div className="text-3xl">{icon}</div>
      <p className="font-semibold text-slate-800">{level}</p>
      <p className="text-xs text-slate-500">{criteria}</p>
      <p className="text-xs text-slate-400">{description}</p>
    </div>
  )
}

function levelRank(level: string): number {
  const ranks: Record<string, number> = { PLATINUM: 4, GOLD: 3, SILVER: 2, BRONZE: 1 }
  return ranks[level] || 0
}
