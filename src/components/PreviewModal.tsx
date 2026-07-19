"use client"

import { useEffect, useRef } from "react"

interface PreviewModalProps {
  isOpen: boolean
  onClose: () => void
  previewUrl?: string
  fileName: string
  loading?: boolean
  error?: string | null
  onDownload?: () => void
}

export function PreviewModal({
  isOpen,
  onClose,
  previewUrl,
  fileName,
  loading = false,
  error = null,
  onDownload,
}: PreviewModalProps) {
  const modalRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose()
    }
    window.addEventListener("keydown", handleEscape)
    return () => window.removeEventListener("keydown", handleEscape)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        ref={modalRef}
        className="fixed inset-4 z-50 bg-white rounded-lg shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Prévisualisation
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">{fileName}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition"
            aria-label="Close"
          >
            {/* X Icon SVG */}
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden bg-slate-50 p-4">
          {loading ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                {/* Loader SVG */}
                <svg className="w-8 h-8 animate-spin mx-auto mb-3 text-blue-600" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <p className="text-slate-600">
                  Génération du document...
                </p>
              </div>
            </div>
          ) : error ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <div className="text-red-600 mb-3">⚠️</div>
                <p className="text-slate-900 font-medium">
                  Erreur de génération
                </p>
                <p className="text-slate-600 text-sm mt-1">{error}</p>
              </div>
            </div>
          ) : previewUrl ? (
            <iframe
              src={previewUrl}
              className="w-full h-full border-0 rounded"
              title="Document preview"
            />
          ) : (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <p className="text-slate-600">
                  Aucun aperçu disponible
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-4 border-t bg-slate-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-slate-700 hover:bg-slate-200 rounded-lg transition font-medium text-sm"
          >
            Fermer
          </button>
          {onDownload && previewUrl && !loading && (
            <button
              onClick={onDownload}
              className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition font-medium text-sm flex items-center gap-2"
            >
              {/* Download Icon SVG */}
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Télécharger
            </button>
          )}
        </div>
      </div>
    </>
  )
}
