import { NextResponse } from "next/server"
import { readFileSync } from "fs"
import { join } from "path"

/**
 * GET /api/docs — Serve OpenAPI spec as JSON
 */
export async function GET() {
  try {
    const yamlPath = join(process.cwd(), "docs", "api", "openapi.yaml")
    const content = readFileSync(yamlPath, "utf-8")
    
    // Simple YAML to JSON-ish conversion for the response
    // In production, serve YAML directly or use a proper parser
    return new NextResponse(content, {
      headers: {
        "Content-Type": "text/yaml; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
      },
    })
  } catch {
    return NextResponse.json(
      { error: "OpenAPI spec not found" },
      { status: 404 }
    )
  }
}
