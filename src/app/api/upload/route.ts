import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { logger } from "@/lib/logger"
import { writeFile, mkdir } from "fs/promises"
import { join } from "path"
import { randomUUID } from "crypto"

// Max file size: 5MB
const MAX_FILE_SIZE = 5 * 1024 * 1024

// Allowed file types
const ALLOWED_TYPES: Record<string, string[]> = {
  image: ["image/png", "image/jpeg", "image/webp", "image/svg+xml"],
  document: ["application/pdf", "image/png", "image/jpeg"],
}

const ALLOWED_EXTENSIONS: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/svg+xml": ".svg",
  "application/pdf": ".pdf",
}

/**
 * POST /api/upload
 * Upload a file (logo, document KBIS, attestation, etc.)
 * 
 * Uses local file storage in development.
 * In production, swap to S3/R2 via UPLOAD_PROVIDER env var.
 * 
 * Form data:
 * - file: the file binary
 * - category: "logo" | "document" | "avatar"
 */
export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get("file") as File | null
    const category = (formData.get("category") as string) || "document"

    if (!file) {
      return NextResponse.json({ error: "Aucun fichier fourni" }, { status: 400 })
    }

    // Validate size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `Fichier trop volumineux (max ${MAX_FILE_SIZE / 1024 / 1024}MB)` },
        { status: 400 }
      )
    }

    // Validate type
    const allowedMimes = category === "logo" ? ALLOWED_TYPES.image : [
      ...ALLOWED_TYPES.image,
      ...ALLOWED_TYPES.document,
    ]

    if (!allowedMimes.includes(file.type)) {
      return NextResponse.json(
        { error: `Type de fichier non autorisé: ${file.type}. Acceptés: ${allowedMimes.join(", ")}` },
        { status: 400 }
      )
    }

    // Determine storage strategy
    const provider = process.env.UPLOAD_PROVIDER || "local"

    if (provider === "s3") {
      return await uploadToS3(file, category, session.id)
    }

    // Default: local storage
    return await uploadLocal(file, category, session.id)
  } catch (err) {
    logger.error({ error: err, userId: session.id }, "Upload failed")
    return NextResponse.json({ error: "Erreur lors de l'upload" }, { status: 500 })
  }
}

// ─── LOCAL STORAGE ──────────────────────────────────────────────────────────

async function uploadLocal(file: File, category: string, userId: string) {
  const ext = ALLOWED_EXTENSIONS[file.type] || ".bin"
  const filename = `${category}-${randomUUID()}${ext}`
  const uploadDir = join(process.cwd(), "public", "uploads", category)

  // Ensure directory exists
  await mkdir(uploadDir, { recursive: true })

  const filepath = join(uploadDir, filename)
  const buffer = Buffer.from(await file.arrayBuffer())

  await writeFile(filepath, buffer)

  const url = `/uploads/${category}/${filename}`

  logger.info({ userId, filename, category, size: file.size }, "File uploaded (local)")

  return NextResponse.json({
    url,
    filename,
    size: file.size,
    type: file.type,
    category,
  }, { status: 201 })
}

// ─── S3 / R2 STORAGE ───────────────────────────────────────────────────────

async function uploadToS3(file: File, category: string, userId: string) {
  const ext = ALLOWED_EXTENSIONS[file.type] || ".bin"
  const key = `${category}/${randomUUID()}${ext}`

  const endpoint = process.env.S3_ENDPOINT
  const bucket = process.env.S3_BUCKET || "f2f-uploads"
  const accessKey = process.env.S3_ACCESS_KEY
  const secretKey = process.env.S3_SECRET_KEY
  const publicUrl = process.env.S3_PUBLIC_URL

  if (!endpoint || !accessKey || !secretKey) {
    logger.error("S3 configuration missing")
    return NextResponse.json(
      { error: "Configuration upload manquante" },
      { status: 500 }
    )
  }

  const buffer = Buffer.from(await file.arrayBuffer())

  // Use pre-signed URL approach via fetch (compatible with S3/R2/MinIO)
  const url = `${endpoint}/${bucket}/${key}`

  const res = await fetch(url, {
    method: "PUT",
    headers: {
      "Content-Type": file.type,
      "Content-Length": String(buffer.length),
      // In production, use proper AWS Signature V4 or the AWS SDK
      // This is a simplified version for S3-compatible APIs with public write
      "x-amz-acl": "public-read",
    },
    body: buffer,
  })

  if (!res.ok) {
    const error = await res.text()
    logger.error({ error, key }, "S3 upload failed")
    return NextResponse.json({ error: "Échec upload S3" }, { status: 500 })
  }

  const fileUrl = publicUrl ? `${publicUrl}/${key}` : `${endpoint}/${bucket}/${key}`

  logger.info({ userId, key, category, size: file.size }, "File uploaded (S3)")

  return NextResponse.json({
    url: fileUrl,
    filename: key,
    size: file.size,
    type: file.type,
    category,
  }, { status: 201 })
}
