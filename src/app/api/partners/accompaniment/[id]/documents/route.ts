import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { apiHandler } from "@/lib/api-handler"

const createSchema = z.object({
  stepId: z.string(),
  name: z.string().min(1),
  url: z.string().url(),
  type: z.string().optional(),
  notes: z.string().optional(),
})

const patchSchema = z.object({
  documentId: z.string(),
  status: z.enum(["PENDING", "VALIDATED", "REJECTED"]),
  notes: z.string().optional(),
})

const deleteSchema = z.object({
  documentId: z.string(),
})

export const POST = apiHandler({ roles: ["ADMIN", "MANAGER"] }, async (request, { session }) => {
  const body = await request.json()
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const doc = await prisma.stepDocument.create({
    data: {
      ...parsed.data,
      uploadedBy: session.id,
    },
  })
  return NextResponse.json(doc, { status: 201 })
})

export const PATCH = apiHandler({ roles: ["ADMIN"] }, async (request, { session }) => {
  const body = await request.json()
  const parsed = patchSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const { documentId, status, notes } = parsed.data
  const doc = await prisma.stepDocument.update({
    where: { id: documentId },
    data: {
      status,
      notes,
      validatedBy: status === "VALIDATED" ? session.id : undefined,
      validatedAt: status === "VALIDATED" ? new Date() : undefined,
    },
  })
  return NextResponse.json(doc)
})

export const DELETE = apiHandler({ roles: ["ADMIN"] }, async (request) => {
  const body = await request.json()
  const parsed = deleteSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  await prisma.stepDocument.delete({ where: { id: parsed.data.documentId } })
  return NextResponse.json({ ok: true })
})
