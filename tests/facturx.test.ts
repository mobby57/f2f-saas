import { describe, it, expect } from "vitest"
import { generateFacturXXML, type FacturXData } from "@/lib/billing/facturx"

function makeInvoiceData(overrides: Partial<FacturXData> = {}): FacturXData {
  return {
    invoiceNumber: "F-2026-0042",
    typeCode: "380",
    issueDate: new Date("2026-07-01"),
    dueDate: new Date("2026-07-31"),
    currencyCode: "EUR",
    periodStart: new Date("2026-06-01"),
    periodEnd: new Date("2026-06-30"),
    notes: ["TVA non applicable, art. 293 B du CGI"],
    seller: {
      name: "MS Conseils",
      siret: "93908677300015",
      vatNumber: "FR32939086773",
      address: { line1: "11 Rue du Pigeonnier", postalCode: "57070", city: "Metz", country: "FR" },
      email: "facturation@f2f-manager.fr",
    },
    buyer: {
      name: "Collecte Solidaire",
      siret: "98765432109876",
      address: { line1: "15 rue des Lilas", postalCode: "69003", city: "Lyon", country: "FR" },
    },
    lines: [
      {
        id: "1",
        description: "Rétrocession adhésions validées - Juin 2026",
        quantity: 50,
        unitCode: "C62",
        unitPrice: 230,
        totalNet: 11500,
        vatRate: 0,
        vatCategoryCode: "E",
      },
    ],
    totalNetAmount: 11500,
    totalVatAmount: 0,
    totalGrossAmount: 11500,
    totalDue: 11500,
    vatBreakdown: [{ categoryCode: "E", rate: 0, basisAmount: 11500, amount: 0 }],
    paymentMeansCode: "30",
    iban: "FR7630006000011234567890189",
    contractReference: "CTR-2026-001",
    ...overrides,
  }
}

describe("Factur-X XML Generator", () => {
  describe("Structure XML", () => {
    it("generates valid XML with correct root element", () => {
      const xml = generateFacturXXML(makeInvoiceData())
      expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>')
      expect(xml).toContain("<rsm:CrossIndustryInvoice")
      expect(xml).toContain("</rsm:CrossIndustryInvoice>")
    })

    it("uses correct Factur-X BASIC WL guideline ID", () => {
      const xml = generateFacturXXML(makeInvoiceData())
      expect(xml).toContain("urn:factur-x.eu:1p0:basicwl")
    })

    it("includes all required CII namespaces", () => {
      const xml = generateFacturXXML(makeInvoiceData())
      expect(xml).toContain("urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100")
      expect(xml).toContain("urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100")
      expect(xml).toContain("urn:un:unece:uncefact:data:standard:QualifiedDataType:100")
      expect(xml).toContain("urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100")
    })
  })

  describe("ExchangedDocument", () => {
    it("includes invoice number", () => {
      const xml = generateFacturXXML(makeInvoiceData({ invoiceNumber: "F-2026-0099" }))
      expect(xml).toContain("<ram:ID>F-2026-0099</ram:ID>")
    })

    it("includes type code (380 = facture)", () => {
      const xml = generateFacturXXML(makeInvoiceData())
      expect(xml).toContain("<ram:TypeCode>380</ram:TypeCode>")
    })

    it("includes type code (381 = avoir)", () => {
      const xml = generateFacturXXML(makeInvoiceData({ typeCode: "381" }))
      expect(xml).toContain("<ram:TypeCode>381</ram:TypeCode>")
    })

    it("formats issue date as YYYYMMDD (format 102)", () => {
      const xml = generateFacturXXML(makeInvoiceData({ issueDate: new Date("2026-07-01") }))
      expect(xml).toContain('<udt:DateTimeString format="102">20260701</udt:DateTimeString>')
    })

    it("includes notes", () => {
      const xml = generateFacturXXML(makeInvoiceData({ notes: ["Note de test"] }))
      expect(xml).toContain("<ram:Content>Note de test</ram:Content>")
    })
  })

  describe("Seller (SellerTradeParty)", () => {
    it("includes seller name", () => {
      const xml = generateFacturXXML(makeInvoiceData())
      expect(xml).toContain("<ram:Name>MS Conseils</ram:Name>")
    })

    it("includes seller SIRET with scheme 0002", () => {
      const xml = generateFacturXXML(makeInvoiceData())
      expect(xml).toContain('<ram:ID schemeID="0002">93908677300015</ram:ID>')
    })

    it("includes seller VAT number", () => {
      const xml = generateFacturXXML(makeInvoiceData())
      expect(xml).toContain('<ram:ID schemeID="VA">FR32939086773</ram:ID>')
    })

    it("includes seller address with country code", () => {
      const xml = generateFacturXXML(makeInvoiceData())
      expect(xml).toContain("<ram:LineOne>11 Rue du Pigeonnier</ram:LineOne>")
      expect(xml).toContain("<ram:PostcodeCode>57070</ram:PostcodeCode>")
      expect(xml).toContain("<ram:CityName>Metz</ram:CityName>")
      expect(xml).toContain("<ram:CountryID>FR</ram:CountryID>")
    })
  })

  describe("Buyer (BuyerTradeParty)", () => {
    it("includes buyer name", () => {
      const xml = generateFacturXXML(makeInvoiceData())
      expect(xml).toContain("<ram:Name>Collecte Solidaire</ram:Name>")
    })

    it("includes buyer SIRET when provided", () => {
      const xml = generateFacturXXML(makeInvoiceData())
      expect(xml).toContain('<ram:ID schemeID="0002">98765432109876</ram:ID>')
    })
  })

  describe("Line items", () => {
    it("includes line with correct structure", () => {
      const xml = generateFacturXXML(makeInvoiceData())
      expect(xml).toContain("<ram:LineID>1</ram:LineID>")
      expect(xml).toContain("<ram:Name>Rétrocession adhésions validées - Juin 2026</ram:Name>")
      expect(xml).toContain('<ram:BilledQuantity unitCode="C62">50</ram:BilledQuantity>')
      expect(xml).toContain("<ram:ChargeAmount>230.0000</ram:ChargeAmount>")
      expect(xml).toContain("<ram:LineTotalAmount>11500.00</ram:LineTotalAmount>")
    })

    it("includes VAT info per line", () => {
      const xml = generateFacturXXML(makeInvoiceData())
      expect(xml).toContain("<ram:TypeCode>VAT</ram:TypeCode>")
      expect(xml).toContain("<ram:CategoryCode>E</ram:CategoryCode>")
      expect(xml).toContain("<ram:RateApplicablePercent>0.00</ram:RateApplicablePercent>")
    })

    it("handles multiple lines", () => {
      const data = makeInvoiceData({
        lines: [
          { id: "1", description: "Adhésions", quantity: 50, unitCode: "C62", unitPrice: 230, totalNet: 11500, vatRate: 0, vatCategoryCode: "E" },
          { id: "2", description: "Bonus qualité M3", quantity: 10, unitCode: "C62", unitPrice: 5, totalNet: 50, vatRate: 0, vatCategoryCode: "E" },
        ],
      })
      const xml = generateFacturXXML(data)
      expect(xml).toContain("<ram:LineID>1</ram:LineID>")
      expect(xml).toContain("<ram:LineID>2</ram:LineID>")
    })
  })

  describe("Monetary summation", () => {
    it("includes all required totals", () => {
      const xml = generateFacturXXML(makeInvoiceData())
      expect(xml).toContain("<ram:LineTotalAmount>11500.00</ram:LineTotalAmount>")
      expect(xml).toContain("<ram:TaxBasisTotalAmount>11500.00</ram:TaxBasisTotalAmount>")
      expect(xml).toContain('<ram:TaxTotalAmount currencyID="EUR">0.00</ram:TaxTotalAmount>')
      expect(xml).toContain("<ram:GrandTotalAmount>11500.00</ram:GrandTotalAmount>")
      expect(xml).toContain("<ram:DuePayableAmount>11500.00</ram:DuePayableAmount>")
    })

    it("handles TVA 20%", () => {
      const data = makeInvoiceData({
        totalNetAmount: 1000,
        totalVatAmount: 200,
        totalGrossAmount: 1200,
        totalDue: 1200,
        vatBreakdown: [{ categoryCode: "S", rate: 20, basisAmount: 1000, amount: 200 }],
      })
      const xml = generateFacturXXML(data)
      expect(xml).toContain('<ram:TaxTotalAmount currencyID="EUR">200.00</ram:TaxTotalAmount>')
      expect(xml).toContain("<ram:GrandTotalAmount>1200.00</ram:GrandTotalAmount>")
      expect(xml).toContain("<ram:RateApplicablePercent>20.00</ram:RateApplicablePercent>")
    })
  })

  describe("Payment & references", () => {
    it("includes payment means code (30 = virement)", () => {
      const xml = generateFacturXXML(makeInvoiceData())
      expect(xml).toContain("<ram:TypeCode>30</ram:TypeCode>")
    })

    it("includes IBAN", () => {
      const xml = generateFacturXXML(makeInvoiceData())
      expect(xml).toContain("<ram:IBANID>FR7630006000011234567890189</ram:IBANID>")
    })

    it("includes contract reference", () => {
      const xml = generateFacturXXML(makeInvoiceData())
      expect(xml).toContain("<ram:IssuerAssignedID>CTR-2026-001</ram:IssuerAssignedID>")
    })

    it("includes due date", () => {
      const xml = generateFacturXXML(makeInvoiceData({ dueDate: new Date("2026-07-31") }))
      expect(xml).toContain("20260731")
    })

    it("includes billing period", () => {
      const xml = generateFacturXXML(makeInvoiceData())
      expect(xml).toContain("<ram:BillingSpecifiedPeriod>")
      expect(xml).toContain("20260601") // Start
      expect(xml).toContain("20260630") // End
    })
  })

  describe("XML escaping", () => {
    it("escapes special characters in text fields", () => {
      const data = makeInvoiceData()
      data.buyer.name = "Médecins du Monde & Co <test>"
      const xml = generateFacturXXML(data)
      expect(xml).toContain("Médecins du Monde &amp; Co &lt;test&gt;")
      expect(xml).not.toContain("& Co <test>")
    })
  })

  describe("Currency", () => {
    it("uses EUR as default currency", () => {
      const xml = generateFacturXXML(makeInvoiceData())
      expect(xml).toContain("<ram:InvoiceCurrencyCode>EUR</ram:InvoiceCurrencyCode>")
    })
  })
})
