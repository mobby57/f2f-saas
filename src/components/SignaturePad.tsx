"use client"

import { useRef, useState, useEffect, useCallback } from "react"

interface SignaturePadProps {
  onSignature: (dataUrl: string) => void
  label?: string
  required?: boolean
  width?: number
  height?: number
}

export function SignaturePad({
  onSignature,
  label = "Signature du donateur",
  required = true,
  width = 400,
  height = 200,
}: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [hasSignature, setHasSignature] = useState(false)
  const [lastPoint, setLastPoint] = useState<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // High DPI support
    const dpr = window.devicePixelRatio || 1
    canvas.width = width * dpr
    canvas.height = height * dpr
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.scale(dpr, dpr)

    // Style
    ctx.strokeStyle = "#1a1a2e"
    ctx.lineWidth = 2.5
    ctx.lineCap = "round"
    ctx.lineJoin = "round"

    // Ligne de signature
    ctx.setLineDash([2, 4])
    ctx.strokeStyle = "#cbd5e1"
    ctx.beginPath()
    ctx.moveTo(20, height - 40)
    ctx.lineTo(width - 20, height - 40)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.strokeStyle = "#1a1a2e"

    // Texte "Signez ici"
    ctx.fillStyle = "#94a3b8"
    ctx.font = "12px sans-serif"
    ctx.fillText("Signez ici ↑", 20, height - 20)
  }, [width, height])

  const getPoint = useCallback(
    (e: React.TouchEvent | React.MouseEvent) => {
      const canvas = canvasRef.current
      if (!canvas) return null
      const rect = canvas.getBoundingClientRect()

      if ("touches" in e) {
        const touch = e.touches[0]
        return {
          x: touch.clientX - rect.left,
          y: touch.clientY - rect.top,
        }
      }
      return {
        x: (e as React.MouseEvent).clientX - rect.left,
        y: (e as React.MouseEvent).clientY - rect.top,
      }
    },
    []
  )

  const startDrawing = useCallback(
    (e: React.TouchEvent | React.MouseEvent) => {
      e.preventDefault()
      const point = getPoint(e)
      if (!point) return
      setIsDrawing(true)
      setLastPoint(point)
    },
    [getPoint]
  )

  const draw = useCallback(
    (e: React.TouchEvent | React.MouseEvent) => {
      e.preventDefault()
      if (!isDrawing || !lastPoint) return

      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext("2d")
      if (!ctx) return

      const point = getPoint(e)
      if (!point) return

      ctx.strokeStyle = "#1a1a2e"
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(lastPoint.x, lastPoint.y)
      ctx.lineTo(point.x, point.y)
      ctx.stroke()

      setLastPoint(point)
      setHasSignature(true)
    },
    [isDrawing, lastPoint, getPoint]
  )

  const stopDrawing = useCallback(() => {
    if (isDrawing && hasSignature) {
      const canvas = canvasRef.current
      if (canvas) {
        const dataUrl = canvas.toDataURL("image/png")
        onSignature(dataUrl)
      }
    }
    setIsDrawing(false)
    setLastPoint(null)
  }, [isDrawing, hasSignature, onSignature])

  const clear = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr)

    // Redraw baseline
    ctx.setLineDash([2, 4])
    ctx.strokeStyle = "#cbd5e1"
    ctx.beginPath()
    ctx.moveTo(20, height - 40)
    ctx.lineTo(width - 20, height - 40)
    ctx.stroke()
    ctx.setLineDash([])

    // Redraw hint
    ctx.fillStyle = "#94a3b8"
    ctx.font = "12px sans-serif"
    ctx.fillText("Signez ici ↑", 20, height - 20)

    setHasSignature(false)
    onSignature("")
  }, [height, width, onSignature])

  return (
    <div className="space-y-2">
      <label className="block text-sm text-slate-500">
        {label}
        {required && <span className="text-red-400 ml-1">*</span>}
      </label>

      <div className="relative border border-slate-200 rounded-lg overflow-hidden bg-white">
        <canvas
          ref={canvasRef}
          style={{ width: `${width}px`, height: `${height}px`, touchAction: "none" }}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="cursor-crosshair"
          aria-label="Zone de signature"
          role="img"
        />

        {hasSignature && (
          <button
            onClick={clear}
            type="button"
            className="absolute top-2 right-2 px-2 py-1 text-xs bg-red-500/10 text-red-400 rounded hover:bg-red-500/20 transition-colors"
          >
            Effacer
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 text-xs">
        {hasSignature ? (
          <span className="text-green-400 flex items-center gap-1">
            ✓ Signature enregistrée
          </span>
        ) : (
          <span className="text-slate-400">
            Dessinez votre signature avec le doigt ou le stylet
          </span>
        )}
      </div>
    </div>
  )
}
