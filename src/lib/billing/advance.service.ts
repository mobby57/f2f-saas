/**
 * Service de gestion des acomptes (advance payments) sur missions.
 *
 * Permet de calculer un acompte plafonné à 25 % du montant estimé,
 * puis de solder la facture finale en déduisant l'acompte déjà versé.
 */

// ─── Constantes ─────────────────────────────────────────────────────────────────

/** Taux maximum d'acompte autorisé (25 %) */
export const MAX_ADVANCE_RATE = 0.25;

// ─── Interfaces ─────────────────────────────────────────────────────────────────

/** Configuration pour le calcul d'un acompte sur mission */
export interface AdvancePaymentConfig {
  missionId: string;
  estimatedAdhesions: number;
  /** Prix par adhésion en euros (défaut : 260 €) */
  pricePerAdhesion: number;
  /** Taux d'acompte demandé — plafonné à MAX_ADVANCE_RATE (0.25) */
  advanceRate: number;
}

/** Résultat du calcul d'acompte */
export interface AdvancePaymentResult {
  missionId: string;
  estimatedTotal: number;
  advanceAmount: number;
  advanceRate: number;
  remainingAfterAdvance: number;
}

/** Résultat du solde final après livraison des adhésions */
export interface SettlementResult {
  missionId: string;
  actualAdhesions: number;
  actualTotal: number;
  advanceAlreadyPaid: number;
  /** Montant restant à facturer (minimum 0) */
  settlementAmount: number;
  /** Note d'ajustement si trop-perçu (acompte > réel) */
  adjustmentNote: string | null;
}

// ─── Fonctions de calcul ────────────────────────────────────────────────────────

/**
 * Calcule le montant de l'acompte pour une mission.
 * Le taux est automatiquement plafonné à 25 %.
 */
export function calculateAdvancePayment(config: AdvancePaymentConfig): AdvancePaymentResult {
  const { missionId, estimatedAdhesions, pricePerAdhesion, advanceRate } = config;

  // Plafonnement du taux à 25 %
  const cappedRate = Math.min(advanceRate, MAX_ADVANCE_RATE);

  const estimatedTotal = estimatedAdhesions * pricePerAdhesion;
  const advanceAmount = Math.round(estimatedTotal * cappedRate);
  const remainingAfterAdvance = estimatedTotal - advanceAmount;

  return {
    missionId,
    estimatedTotal,
    advanceAmount,
    advanceRate: cappedRate,
    remainingAfterAdvance,
  };
}

/**
 * Calcule le solde final d'une mission après déduction de l'acompte.
 * Si le montant réel est inférieur à l'acompte versé, une note d'ajustement
 * est générée pour signaler le trop-perçu à créditer.
 */
export function calculateSettlement(params: {
  missionId: string;
  actualAdhesions: number;
  pricePerAdhesion: number;
  advanceAlreadyPaid: number;
}): SettlementResult {
  const { missionId, actualAdhesions, pricePerAdhesion, advanceAlreadyPaid } = params;

  const actualTotal = actualAdhesions * pricePerAdhesion;
  const settlementAmount = Math.max(0, actualTotal - advanceAlreadyPaid);

  // Note d'ajustement en cas de trop-perçu
  let adjustmentNote: string | null = null;
  if (actualTotal < advanceAlreadyPaid) {
    const overpayment = advanceAlreadyPaid - actualTotal;
    adjustmentNote = `Trop-perçu de ${overpayment} € à créditer. Acompte versé (${advanceAlreadyPaid} €) supérieur au montant réel (${actualTotal} €).`;
  }

  return {
    missionId,
    actualAdhesions,
    actualTotal,
    advanceAlreadyPaid,
    settlementAmount,
    adjustmentNote,
  };
}

// ─── Génération de lignes de facture ────────────────────────────────────────────

/** Ligne de facture pour acompte ou solde */
interface InvoiceLine {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  type: string;
}

/**
 * Génère la ligne de facture pour un acompte.
 * Retourne un tableau avec une seule ligne de type ADVANCE_PAYMENT.
 */
export function generateAdvanceInvoiceLines(
  result: AdvancePaymentResult
): Array<{ description: string; quantity: number; unitPrice: number; total: number; type: 'ADVANCE_PAYMENT' }> {
  return [
    {
      description: 'Acompte mission (25% max)',
      quantity: 1,
      unitPrice: result.advanceAmount,
      total: result.advanceAmount,
      type: 'ADVANCE_PAYMENT' as const,
    },
  ];
}

/**
 * Génère les lignes de facture pour le solde final (settlement).
 *
 * - Ligne 1 : adhésions livrées (ADHESION_REVENUE)
 * - Ligne 2 : déduction de l'acompte (ADVANCE_DEDUCTION)
 * - Ligne 3 (optionnelle) : avoir si trop-perçu (CREDIT_NOTE)
 *
 * Les lignes à total = 0 sont filtrées.
 */
export function generateSettlementInvoiceLines(
  result: SettlementResult,
  pricePerAdhesion: number
): InvoiceLine[] {
  const lines: InvoiceLine[] = [];

  // Ligne 1 : adhésions réellement livrées
  lines.push({
    description: 'Adhésions livrées',
    quantity: result.actualAdhesions,
    unitPrice: pricePerAdhesion,
    total: result.actualTotal,
    type: 'ADHESION_REVENUE',
  });

  // Ligne 2 : déduction de l'acompte déjà versé
  lines.push({
    description: 'Déduction acompte versé',
    quantity: 1,
    unitPrice: -result.advanceAlreadyPaid,
    total: -result.advanceAlreadyPaid,
    type: 'ADVANCE_DEDUCTION',
  });

  // Ligne 3 : avoir en cas de trop-perçu
  if (result.adjustmentNote) {
    const creditAmount = result.actualTotal - result.advanceAlreadyPaid; // négatif
    lines.push({
      description: 'Avoir - trop-perçu',
      quantity: 1,
      unitPrice: creditAmount,
      total: creditAmount,
      type: 'CREDIT_NOTE',
    });
  }

  // Filtrer les lignes à total = 0
  return lines.filter((line) => line.total !== 0);
}
