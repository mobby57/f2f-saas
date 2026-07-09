/**
 * Factur-X XML Generator
 * 
 * Génère un fichier XML conforme au standard Factur-X (profil BASIC WL)
 * basé sur la norme EN 16931 / UN/CEFACT Cross-Industry Invoice (CII).
 * 
 * Obligatoire en France à partir du 1er septembre 2026 pour toutes les entreprises.
 * 
 * Référence : https://fnfe-mpe.org/factur-x/
 */

export interface FacturXSeller {
  name: string
  siret: string
  vatNumber?: string // FR + 2 chiffres + SIREN (ex: FR32939086773)
  address: {
    line1: string
    postalCode: string
    city: string
    country: string // Code ISO 3166-1 alpha-2 (FR)
  }
  email?: string
}

export interface FacturXBuyer {
  name: string
  siret?: string
  vatNumber?: string
  address?: {
    line1: string
    postalCode: string
    city: string
    country: string
  }
  email?: string
}

export interface FacturXLine {
  id: string // Numéro de ligne (1, 2, 3...)
  description: string
  quantity: number
  unitCode: string // "C62" pour unité, "HUR" pour heure
  unitPrice: number // Prix unitaire HT
  totalNet: number // Montant net HT de la ligne
  vatRate: number // Taux de TVA (20, 10, 5.5, 0)
  vatCategoryCode: string // "S" = Standard, "E" = Exonéré, "AE" = Autoliquidation
}

export interface FacturXData {
  // Document
  invoiceNumber: string
  typeCode: string // "380" = Facture, "381" = Avoir
  issueDate: Date
  dueDate?: Date
  currencyCode: string // "EUR"
  
  // Période de facturation
  periodStart?: Date
  periodEnd?: Date
  
  // Notes
  notes?: string[]
  
  // Parties
  seller: FacturXSeller
  buyer: FacturXBuyer
  
  // Lignes
  lines: FacturXLine[]
  
  // Totaux
  totalNetAmount: number // Total HT
  totalVatAmount: number // Total TVA
  totalGrossAmount: number // Total TTC
  totalPrepaid?: number // Acomptes déjà versés
  totalDue: number // Montant à payer
  
  // TVA ventilée
  vatBreakdown: {
    categoryCode: string
    rate: number
    basisAmount: number
    amount: number
  }[]
  
  // Paiement
  paymentMeansCode?: string // "30" = virement, "49" = prélèvement
  paymentReference?: string
  iban?: string
  bic?: string
  
  // Références
  buyerReference?: string // Référence interne acheteur (ex: bon de commande)
  contractReference?: string // Référence contrat
}

/**
 * Génère le XML Factur-X conforme au profil BASIC WL (EN 16931 / CII D16B)
 */
export function generateFacturXXML(data: FacturXData): string {
  const xml: string[] = []

  xml.push('<?xml version="1.0" encoding="UTF-8"?>')
  xml.push('<rsm:CrossIndustryInvoice xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100"')
  xml.push('  xmlns:ram="urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100"')
  xml.push('  xmlns:qdt="urn:un:unece:uncefact:data:standard:QualifiedDataType:100"')
  xml.push('  xmlns:udt="urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100">')

  // === ExchangedDocumentContext ===
  xml.push('  <rsm:ExchangedDocumentContext>')
  xml.push('    <ram:GuidelineSpecifiedDocumentContextParameter>')
  xml.push('      <ram:ID>urn:factur-x.eu:1p0:basicwl</ram:ID>')
  xml.push('    </ram:GuidelineSpecifiedDocumentContextParameter>')
  xml.push('  </rsm:ExchangedDocumentContext>')

  // === ExchangedDocument ===
  xml.push('  <rsm:ExchangedDocument>')
  xml.push(`    <ram:ID>${escapeXml(data.invoiceNumber)}</ram:ID>`)
  xml.push(`    <ram:TypeCode>${data.typeCode}</ram:TypeCode>`)
  xml.push(`    <ram:IssueDateTime>`)
  xml.push(`      <udt:DateTimeString format="102">${formatDateCII(data.issueDate)}</udt:DateTimeString>`)
  xml.push(`    </ram:IssueDateTime>`)
  if (data.notes) {
    for (const note of data.notes) {
      xml.push(`    <ram:IncludedNote>`)
      xml.push(`      <ram:Content>${escapeXml(note)}</ram:Content>`)
      xml.push(`    </ram:IncludedNote>`)
    }
  }
  xml.push('  </rsm:ExchangedDocument>')

  // === SupplyChainTradeTransaction ===
  xml.push('  <rsm:SupplyChainTradeTransaction>')

  // --- Lignes ---
  for (const line of data.lines) {
    xml.push('    <ram:IncludedSupplyChainTradeLineItem>')
    xml.push('      <ram:AssociatedDocumentLineDocument>')
    xml.push(`        <ram:LineID>${line.id}</ram:LineID>`)
    xml.push('      </ram:AssociatedDocumentLineDocument>')
    xml.push('      <ram:SpecifiedTradeProduct>')
    xml.push(`        <ram:Name>${escapeXml(line.description)}</ram:Name>`)
    xml.push('      </ram:SpecifiedTradeProduct>')
    xml.push('      <ram:SpecifiedLineTradeAgreement>')
    xml.push('        <ram:NetPriceProductTradePrice>')
    xml.push(`          <ram:ChargeAmount>${line.unitPrice.toFixed(4)}</ram:ChargeAmount>`)
    xml.push('        </ram:NetPriceProductTradePrice>')
    xml.push('      </ram:SpecifiedLineTradeAgreement>')
    xml.push('      <ram:SpecifiedLineTradeDelivery>')
    xml.push(`        <ram:BilledQuantity unitCode="${line.unitCode}">${line.quantity}</ram:BilledQuantity>`)
    xml.push('      </ram:SpecifiedLineTradeDelivery>')
    xml.push('      <ram:SpecifiedLineTradeSettlement>')
    xml.push('        <ram:ApplicableTradeTax>')
    xml.push(`          <ram:TypeCode>VAT</ram:TypeCode>`)
    xml.push(`          <ram:CategoryCode>${line.vatCategoryCode}</ram:CategoryCode>`)
    xml.push(`          <ram:RateApplicablePercent>${line.vatRate.toFixed(2)}</ram:RateApplicablePercent>`)
    xml.push('        </ram:ApplicableTradeTax>')
    xml.push('        <ram:SpecifiedTradeSettlementLineMonetarySummation>')
    xml.push(`          <ram:LineTotalAmount>${line.totalNet.toFixed(2)}</ram:LineTotalAmount>`)
    xml.push('        </ram:SpecifiedTradeSettlementLineMonetarySummation>')
    xml.push('      </ram:SpecifiedLineTradeSettlement>')
    xml.push('    </ram:IncludedSupplyChainTradeLineItem>')
  }

  // --- ApplicableHeaderTradeAgreement (parties) ---
  xml.push('    <ram:ApplicableHeaderTradeAgreement>')

  // Référence acheteur
  if (data.buyerReference) {
    xml.push(`      <ram:BuyerReference>${escapeXml(data.buyerReference)}</ram:BuyerReference>`)
  }

  // Seller
  xml.push('      <ram:SellerTradeParty>')
  xml.push(`        <ram:Name>${escapeXml(data.seller.name)}</ram:Name>`)
  xml.push('        <ram:SpecifiedLegalOrganization>')
  xml.push(`          <ram:ID schemeID="0002">${data.seller.siret}</ram:ID>`)
  xml.push('        </ram:SpecifiedLegalOrganization>')
  xml.push('        <ram:PostalTradeAddress>')
  xml.push(`          <ram:LineOne>${escapeXml(data.seller.address.line1)}</ram:LineOne>`)
  xml.push(`          <ram:PostcodeCode>${data.seller.address.postalCode}</ram:PostcodeCode>`)
  xml.push(`          <ram:CityName>${escapeXml(data.seller.address.city)}</ram:CityName>`)
  xml.push(`          <ram:CountryID>${data.seller.address.country}</ram:CountryID>`)
  xml.push('        </ram:PostalTradeAddress>')
  if (data.seller.vatNumber) {
    xml.push('        <ram:SpecifiedTaxRegistration>')
    xml.push(`          <ram:ID schemeID="VA">${data.seller.vatNumber}</ram:ID>`)
    xml.push('        </ram:SpecifiedTaxRegistration>')
  }
  xml.push('      </ram:SellerTradeParty>')

  // Buyer
  xml.push('      <ram:BuyerTradeParty>')
  xml.push(`        <ram:Name>${escapeXml(data.buyer.name)}</ram:Name>`)
  if (data.buyer.siret) {
    xml.push('        <ram:SpecifiedLegalOrganization>')
    xml.push(`          <ram:ID schemeID="0002">${data.buyer.siret}</ram:ID>`)
    xml.push('        </ram:SpecifiedLegalOrganization>')
  }
  if (data.buyer.address) {
    xml.push('        <ram:PostalTradeAddress>')
    xml.push(`          <ram:LineOne>${escapeXml(data.buyer.address.line1)}</ram:LineOne>`)
    xml.push(`          <ram:PostcodeCode>${data.buyer.address.postalCode}</ram:PostcodeCode>`)
    xml.push(`          <ram:CityName>${escapeXml(data.buyer.address.city)}</ram:CityName>`)
    xml.push(`          <ram:CountryID>${data.buyer.address.country}</ram:CountryID>`)
    xml.push('        </ram:PostalTradeAddress>')
  }
  if (data.buyer.vatNumber) {
    xml.push('        <ram:SpecifiedTaxRegistration>')
    xml.push(`          <ram:ID schemeID="VA">${data.buyer.vatNumber}</ram:ID>`)
    xml.push('        </ram:SpecifiedTaxRegistration>')
  }
  xml.push('      </ram:BuyerTradeParty>')

  // Référence contrat
  if (data.contractReference) {
    xml.push('      <ram:ContractReferencedDocument>')
    xml.push(`        <ram:IssuerAssignedID>${escapeXml(data.contractReference)}</ram:IssuerAssignedID>`)
    xml.push('      </ram:ContractReferencedDocument>')
  }

  xml.push('    </ram:ApplicableHeaderTradeAgreement>')

  // --- ApplicableHeaderTradeDelivery ---
  xml.push('    <ram:ApplicableHeaderTradeDelivery>')
  if (data.periodStart && data.periodEnd) {
    xml.push('      <ram:ActualDeliverySupplyChainEvent>')
    xml.push('        <ram:OccurrenceDateTime>')
    xml.push(`          <udt:DateTimeString format="102">${formatDateCII(data.periodEnd)}</udt:DateTimeString>`)
    xml.push('        </ram:OccurrenceDateTime>')
    xml.push('      </ram:ActualDeliverySupplyChainEvent>')
  }
  xml.push('    </ram:ApplicableHeaderTradeDelivery>')

  // --- ApplicableHeaderTradeSettlement (paiement + totaux) ---
  xml.push('    <ram:ApplicableHeaderTradeSettlement>')
  xml.push(`      <ram:InvoiceCurrencyCode>${data.currencyCode}</ram:InvoiceCurrencyCode>`)

  // Moyen de paiement
  if (data.paymentMeansCode) {
    xml.push('      <ram:SpecifiedTradeSettlementPaymentMeans>')
    xml.push(`        <ram:TypeCode>${data.paymentMeansCode}</ram:TypeCode>`)
    if (data.iban) {
      xml.push('        <ram:PayeePartyCreditorFinancialAccount>')
      xml.push(`          <ram:IBANID>${data.iban}</ram:IBANID>`)
      xml.push('        </ram:PayeePartyCreditorFinancialAccount>')
      if (data.bic) {
        xml.push('        <ram:PayeeSpecifiedCreditorFinancialInstitution>')
        xml.push(`          <ram:BICID>${data.bic}</ram:BICID>`)
        xml.push('        </ram:PayeeSpecifiedCreditorFinancialInstitution>')
      }
    }
    xml.push('      </ram:SpecifiedTradeSettlementPaymentMeans>')
  }

  // Ventilation TVA
  for (const vat of data.vatBreakdown) {
    xml.push('      <ram:ApplicableTradeTax>')
    xml.push(`        <ram:CalculatedAmount>${vat.amount.toFixed(2)}</ram:CalculatedAmount>`)
    xml.push(`        <ram:TypeCode>VAT</ram:TypeCode>`)
    xml.push(`        <ram:BasisAmount>${vat.basisAmount.toFixed(2)}</ram:BasisAmount>`)
    xml.push(`        <ram:CategoryCode>${vat.categoryCode}</ram:CategoryCode>`)
    xml.push(`        <ram:RateApplicablePercent>${vat.rate.toFixed(2)}</ram:RateApplicablePercent>`)
    xml.push('      </ram:ApplicableTradeTax>')
  }

  // Période de facturation
  if (data.periodStart && data.periodEnd) {
    xml.push('      <ram:BillingSpecifiedPeriod>')
    xml.push('        <ram:StartDateTime>')
    xml.push(`          <udt:DateTimeString format="102">${formatDateCII(data.periodStart)}</udt:DateTimeString>`)
    xml.push('        </ram:StartDateTime>')
    xml.push('        <ram:EndDateTime>')
    xml.push(`          <udt:DateTimeString format="102">${formatDateCII(data.periodEnd)}</udt:DateTimeString>`)
    xml.push('        </ram:EndDateTime>')
    xml.push('      </ram:BillingSpecifiedPeriod>')
  }

  // Conditions de paiement
  if (data.dueDate) {
    xml.push('      <ram:SpecifiedTradePaymentTerms>')
    xml.push('        <ram:DueDateDateTime>')
    xml.push(`          <udt:DateTimeString format="102">${formatDateCII(data.dueDate)}</udt:DateTimeString>`)
    xml.push('        </ram:DueDateDateTime>')
    xml.push('      </ram:SpecifiedTradePaymentTerms>')
  }

  // Totaux
  xml.push('      <ram:SpecifiedTradeSettlementHeaderMonetarySummation>')
  xml.push(`        <ram:LineTotalAmount>${data.totalNetAmount.toFixed(2)}</ram:LineTotalAmount>`)
  xml.push(`        <ram:TaxBasisTotalAmount>${data.totalNetAmount.toFixed(2)}</ram:TaxBasisTotalAmount>`)
  xml.push(`        <ram:TaxTotalAmount currencyID="${data.currencyCode}">${data.totalVatAmount.toFixed(2)}</ram:TaxTotalAmount>`)
  xml.push(`        <ram:GrandTotalAmount>${data.totalGrossAmount.toFixed(2)}</ram:GrandTotalAmount>`)
  if (data.totalPrepaid) {
    xml.push(`        <ram:TotalPrepaidAmount>${data.totalPrepaid.toFixed(2)}</ram:TotalPrepaidAmount>`)
  }
  xml.push(`        <ram:DuePayableAmount>${data.totalDue.toFixed(2)}</ram:DuePayableAmount>`)
  xml.push('      </ram:SpecifiedTradeSettlementHeaderMonetarySummation>')

  xml.push('    </ram:ApplicableHeaderTradeSettlement>')
  xml.push('  </rsm:SupplyChainTradeTransaction>')
  xml.push('</rsm:CrossIndustryInvoice>')

  return xml.join('\n')
}

/**
 * Format date en CII (format 102 = YYYYMMDD)
 */
function formatDateCII(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}${m}${d}`
}

/**
 * Échapper les caractères spéciaux XML
 */
function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}
