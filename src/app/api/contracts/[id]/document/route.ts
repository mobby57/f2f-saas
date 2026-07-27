import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { apiHandler } from "@/lib/api-handler"
import { DEFAULT_ONG_CLAUSES, type ContractVariables } from "@/lib/contracts/templates"
import { resolveTemplate, validateDocument, buildVariablesFromContract } from "@/lib/contracts/document.service"
import { generateContractPDF } from "@/lib/contracts/pdf"

// ─── SCHEMAS ────────────────────────────────────────────────────────────────

const generateDocSchema = z.object({
  variables: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
  excludeClauses: z.array(z.string()).optional(),
  watermark: z.enum(["BROUILLON", "CONFIDENTIEL", ""]).default("BROUILLON"),
  format: z.enum(["pdf", "json", "preview"]).default("pdf"),
})

// ─── GET /api/contracts/[id]/document — Récupérer le document actuel ────────

export const GET = apiHandler(
  { roles: ["ADMIN"] },
  async (_request, { params }) => {
    const { id } = params

    const contract = await prisma.contract.findUnique({
      where: { id },
    })

    if (!contract) {
      return NextResponse.json({ error: "Contrat introuvable" }, { status: 404 })
    }

    // Build variables from contract data
    const variables = buildVariablesFromContract(contract)

    // Resolve clauses
    const resolvedClauses = resolveTemplate(
      DEFAULT_ONG_CLAUSES as Parameters<typeof resolveTemplate>[0],
      variables
    )

    // Validate
    const validation = validateDocument(resolvedClauses)

    return NextResponse.json({
      contractId: id,
      reference: contract.reference,
      clientName: contract.clientName,
      variables,
      clauses: resolvedClauses,
      validation,
      availableClauses: DEFAULT_ONG_CLAUSES.map((c) => ({
        code: c.code,
        title: c.title,
        category: c.category,
        isRequired: c.isRequired,
        isEditable: c.isEditable,
        hasCondition: !!(c as { condition?: unknown }).condition,
      })),
    })
  }
)

// ─── POST /api/contracts/[id]/document — Générer un document PDF ────────────

export const POST = apiHandler(
  { roles: ["ADMIN"] },
  async (request, { params }) => {
    const { id } = params
    const body = await request.json()

    const parsed = generateDocSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { variables: overrides, excludeClauses, watermark, format } = parsed.data

    // Fetch contract
    const contract = await prisma.contract.findUnique({ where: { id } })
    if (!contract) {
      return NextResponse.json({ error: "Contrat introuvable" }, { status: 404 })
    }

    // Build variables (contract data + overrides from admin)
    const baseVariables = buildVariablesFromContract(contract)
    const variables: ContractVariables = {
      ...baseVariables,
      ...(overrides || {}),
    } as ContractVariables

    // Filter clauses (exclude optionals if requested)
    let templateClauses = DEFAULT_ONG_CLAUSES as Parameters<typeof resolveTemplate>[0]
    if (excludeClauses && excludeClauses.length > 0) {
      templateClauses = templateClauses.filter((c) => !excludeClauses.includes(c.code))
    }

    // Resolve
    const resolvedClauses = resolveTemplate(templateClauses, variables)

    // Validate
    const validation = validateDocument(resolvedClauses)

    // JSON preview mode
    if (format === "json" || format === "preview") {
      return NextResponse.json({
        clauses: resolvedClauses,
        validation,
        variables,
      })
    }

    // Generate PDF
    if (!validation.valid) {
      return NextResponse.json({
        error: "Document incomplet — variables non résolues",
        unresolved: validation.unresolved,
      }, { status: 422 })
    }

    const title = `Convention de collecte F2F — ${contract.clientName}`
    const pdf = await generateContractPDF({
      title,
      reference: contract.reference,
      clauses: resolvedClauses,
      variables,
      watermark: watermark || undefined,
    })

    // Return PDF
    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${contract.reference}-convention.pdf"`,
        "Content-Length": String(pdf.length),
      },
    })
  }
)
