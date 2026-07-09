"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"

export default function ApiDocsPage() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Charger Swagger UI dynamiquement
    const link = document.createElement("link")
    link.rel = "stylesheet"
    link.href = "https://unpkg.com/swagger-ui-dist@5/swagger-ui.css"
    document.head.appendChild(link)

    const script = document.createElement("script")
    script.src = "https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"
    script.onload = () => {
      if ((window as any).SwaggerUIBundle && containerRef.current) {
        ;(window as any).SwaggerUIBundle({
          url: "/api/docs/openapi",
          dom_id: "#swagger-ui",
          presets: [
            (window as any).SwaggerUIBundle.presets.apis,
          ],
          layout: "BaseLayout",
          deepLinking: true,
          defaultModelsExpandDepth: 2,
          defaultModelExpandDepth: 2,
          docExpansion: "list",
          filter: true,
          showExtensions: true,
          showCommonExtensions: true,
          tryItOutEnabled: true,
        })
      }
    }
    document.body.appendChild(script)

    return () => {
      document.head.removeChild(link)
      document.body.removeChild(script)
    }
  }, [])

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-slate-900 text-white px-6 py-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-lg font-bold">
              F2F<span className="text-blue-400">Manager</span>
            </Link>
            <span className="text-slate-400">|</span>
            <span className="text-sm text-slate-300">API Documentation</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="/api/docs/openapi"
              className="text-xs text-slate-400 hover:text-white transition"
              target="_blank"
            >
              OpenAPI JSON ↗
            </a>
            <Link href="/login" className="px-3 py-1.5 bg-blue-600 rounded text-sm hover:bg-blue-700 transition">
              Se connecter
            </Link>
          </div>
        </div>
      </header>

      {/* Info banner */}
      <div className="bg-blue-50 border-b border-blue-100 px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-3 text-sm">
          <span className="text-blue-600">ℹ️</span>
          <p className="text-blue-800">
            Cette API est en accès restreint. Authentifiez-vous avec{" "}
            <code className="bg-blue-100 px-1 rounded">POST /api/auth/login</code>{" "}
            puis utilisez "Try it out" pour tester les endpoints.
          </p>
        </div>
      </div>

      {/* Swagger UI container */}
      <div id="swagger-ui" ref={containerRef} className="max-w-7xl mx-auto" />
    </div>
  )
}
