"use client"

import { useState } from "react"
import { PreviewModal } from "@/components/PreviewModal"

type PreviewPdfButtonProps = {
  invoiceId: string
  invoiceNumber: string
}

export function PreviewPdfButton({ invoiceId, invoiceNumber }: PreviewPdfButtonProps) {
  const [open, setOpen] = useState(false)

  const previewUrl = `/api/invoices/${invoiceId}/pdf?preview=1`
  const downloadUrl = `/api/invoices/${invoiceId}/pdf`

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-blue-600 hover:underline text-xs"
      >
        👁️ Aperçu PDF
      </button>

      <PreviewModal
        isOpen={open}
        onClose={() => setOpen(false)}
        previewUrl={previewUrl}
        fileName={`${invoiceNumber}.pdf`}
        onDownload={() => window.open(downloadUrl, "_blank", "noopener,noreferrer")}
      />
    </>
  )
}
