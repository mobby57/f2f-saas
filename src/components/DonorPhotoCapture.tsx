"use client"

import { useState, useRef } from "react"

interface DonorPhotoCaptureProps {
  onCapture: (photoDataUrl: string) => void
  label?: string
  required?: boolean
}

/**
 * Capture photo du donateur (optionnelle) ou du mandat signé.
 * - Utilise la caméra de la tablette
 * - Compression automatique (qualité 0.7, max 800px)
 * - Preview avant validation
 * - Fonctionne offline (pas d'upload, stocké en base64)
 */
export function DonorPhotoCapture({
  onCapture,
  label = "Photo du mandat signé (optionnel)",
  required = false,
}: DonorPhotoCaptureProps) {
  const [photo, setPhoto] = useState<string | null>(null)
  const [showCamera, setShowCamera] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.play()
      }
      setShowCamera(true)
    } catch {
      // Fallback : ouvrir le file picker
      fileInputRef.current?.click()
    }
  }

  const captureFromCamera = () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return

    // Resize to max 800px width
    const maxWidth = 800
    const ratio = Math.min(maxWidth / video.videoWidth, 1)
    canvas.width = video.videoWidth * ratio
    canvas.height = video.videoHeight * ratio

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    const dataUrl = canvas.toDataURL("image/jpeg", 0.7)

    setPhoto(dataUrl)
    onCapture(dataUrl)
    stopCamera()
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    setShowCamera(false)
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      // Compress via canvas
      const img = new Image()
      img.onload = () => {
        const canvas = canvasRef.current || document.createElement("canvas")
        const maxWidth = 800
        const ratio = Math.min(maxWidth / img.width, 1)
        canvas.width = img.width * ratio
        canvas.height = img.height * ratio

        const ctx = canvas.getContext("2d")
        if (!ctx) return

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        const dataUrl = canvas.toDataURL("image/jpeg", 0.7)
        setPhoto(dataUrl)
        onCapture(dataUrl)
      }
      img.src = reader.result as string
    }
    reader.readAsDataURL(file)
  }

  const clear = () => {
    setPhoto(null)
    onCapture("")
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm text-slate-500">
        {label}
        {required && <span className="text-red-400 ml-1">*</span>}
      </label>

      {/* Hidden canvas for processing */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Hidden file input (fallback) */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileInput}
        className="hidden"
      />

      {/* Camera view */}
      {showCamera && (
        <div className="relative rounded-lg overflow-hidden border border-slate-200">
          <video
            ref={videoRef}
            className="w-full h-48 object-cover"
            playsInline
            muted
          />
          <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-2">
            <button
              type="button"
              onClick={captureFromCamera}
              className="px-4 py-2 bg-white rounded-full text-sm font-medium shadow-lg hover:bg-gray-100"
            >
              📸 Capturer
            </button>
            <button
              type="button"
              onClick={stopCamera}
              className="px-3 py-2 bg-red-500/80 text-white rounded-full text-sm shadow-lg hover:bg-red-600"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Photo preview */}
      {photo && !showCamera && (
        <div className="relative rounded-lg overflow-hidden border border-green-400">
          <img src={photo} alt="Photo capturée" className="w-full h-48 object-cover" />
          <button
            type="button"
            onClick={clear}
            className="absolute top-2 right-2 px-2 py-1 text-xs bg-red-500/80 text-white rounded hover:bg-red-600"
          >
            Supprimer
          </button>
          <div className="absolute bottom-2 left-2 text-xs bg-green-500/80 text-white px-2 py-0.5 rounded">
            ✓ Photo enregistrée
          </div>
        </div>
      )}

      {/* Capture button */}
      {!photo && !showCamera && (
        <button
          type="button"
          onClick={startCamera}
          className="w-full py-3 rounded-lg border-2 border-dashed border-slate-300 text-sm text-slate-400 hover:border-blue-400 hover:text-blue-400 transition-colors flex items-center justify-center gap-2"
        >
          <span>📷</span>
          Prendre une photo du mandat
        </button>
      )}
    </div>
  )
}
