import { useState } from "react"

export interface PreviewResult {
  url: string
  size: number
  type: string
}

export function useDocumentPreview() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [preview, setPreview] = useState<PreviewResult | null>(null)

  const generatePreview = async (docType: string, docId: string) => {
    setLoading(true)
    setError(null)
    setPreview(null)

    try {
      const response = await fetch(
        `/api/documents/preview?type=${docType}&id=${docId}`
      )

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Failed to generate preview")
      }

      // Créer un blob URL pour le PDF
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const size = blob.size

      setPreview({
        url,
        size,
        type: response.headers.get("X-Document-Type") || "document",
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error")
    } finally {
      setLoading(false)
    }
  }

  const clearPreview = () => {
    if (preview?.url) {
      URL.revokeObjectURL(preview.url)
    }
    setPreview(null)
  }

  return { generatePreview, clearPreview, loading, error, preview }
}
