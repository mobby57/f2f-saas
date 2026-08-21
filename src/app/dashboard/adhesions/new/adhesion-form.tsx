'use client'

import { useState, useEffect } from 'react'
import { FormTemplateConfig, FormFieldConfig, DEFAULT_FORM_TEMPLATE } from '@/lib/form-templates/types'
import { DynamicField } from '@/components/DynamicField'
import { SignaturePad } from '@/components/SignaturePad'
import { GeolocationCapture } from '@/components/GeolocationCapture'
import { InteractionTimer } from '@/components/InteractionTimer'
import { saveAdhesionOffline, useOnlineStatus } from '@/lib/offline'

interface Campaign {
  id: string
  name: string
  client: string
}

interface Props {
  campaigns: Campaign[]
  formTemplate?: FormTemplateConfig
}

// Champs "core" mappés vers des colonnes Adhesion en base
const CORE_MAPPINGS = [
  'donorFirstName',
  'donorLastName',
  'donorEmail',
  'donorPhone',
  'donorAddress',
  'donorStreet',
  'donorZip',
  'donorCity',
  'donorCountry',
  'donorBirthDate',
  'iban',
  'bic',
  'monthlyAmount',
]

export function AdhesionForm({ campaigns, formTemplate }: Props) {
  const isOnline = useOnlineStatus()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{
    success: boolean
    error?: string
    offline?: boolean
    copyDelivery?: { donor: boolean; client: boolean }
  } | null>(null)

  // Signature, géolocalisation, timer
  const [signature, setSignature] = useState("")
  const [geoPosition, setGeoPosition] = useState<{ latitude: number; longitude: number; accuracy: number } | null>(null)
  const [interactionDuration, setInteractionDuration] = useState(0)

  // Résoudre le template (props ou défaut)
  const template = formTemplate ?? DEFAULT_FORM_TEMPLATE

  // Initialiser le state du formulaire à partir du template
  const buildInitialForm = () => {
    const initial: Record<string, string | number | boolean> = {
      campaignId: campaigns[0]?.id ?? '',
    }
    for (const field of template.fields) {
      if (field.defaultValue !== undefined) {
        initial[field.id] = field.defaultValue
      } else if (field.type === 'checkbox') {
        initial[field.id] = false
      } else if (field.type === 'number') {
        initial[field.id] = 0
      } else {
        initial[field.id] = ''
      }
    }
    return initial
  }

  const [form, setForm] = useState<Record<string, string | number | boolean>>(buildInitialForm)

  // Recharger le template quand la campagne change (côté client)
  const [activeTemplate, setActiveTemplate] = useState<FormTemplateConfig>(template)

  useEffect(() => {
    async function loadCampaignTemplate() {
      if (!form.campaignId) return
      try {
        const res = await fetch(`/api/form-templates?campaignId=${form.campaignId}`)
        if (res.ok) {
          const data = await res.json()
          if (data.fields && data.steps) {
            setActiveTemplate(data)
          }
        }
      } catch {
        // Fallback silencieux sur le template initial
      }
    }
    loadCampaignTemplate()
  }, [form.campaignId])

  const update = (fieldId: string, value: string | number | boolean) => {
    setForm((prev) => ({ ...prev, [fieldId]: value }))
  }

  // Nombre total de steps
  const totalSteps = Math.max(...Object.keys(activeTemplate.steps).map(Number), 3)

  // Champs par step
  const fieldsForStep = (s: number): FormFieldConfig[] =>
    activeTemplate.fields
      .filter((f) => f.step === s)
      .filter((f) => f.visible !== false)
      .filter((f) => {
        if (!f.conditionalOn) return true
        return form[f.conditionalOn.fieldId] === f.conditionalOn.value
      })
      .sort((a, b) => a.order - b.order)

  // Validation par step
  const isStepValid = (s: number): boolean => {
    const fields = fieldsForStep(s)
    return fields.every((f) => {
      if (!f.required) return true
      const val = form[f.id]
      if (f.type === 'checkbox') return val === true
      if (val === undefined || val === '' || val === null) return false
      if (f.type === 'number' && f.validation?.min !== undefined) {
        return (val as number) >= f.validation.min
      }
      if (f.validation?.minLength) {
        return String(val).length >= f.validation.minLength
      }
      return true
    })
  }

  // Séparer champs core (mappés vers Adhesion) et custom
  const buildSubmitPayload = () => {
    const coreFields: Record<string, unknown> = {
      campaignId: form.campaignId,
    }
    const customFields: Record<string, unknown> = {}

    for (const field of activeTemplate.fields) {
      const val = form[field.id]
      if (CORE_MAPPINGS.includes(field.mapping)) {
        coreFields[field.mapping] = val
      } else if (field.mapping === 'custom' || !CORE_MAPPINGS.includes(field.mapping)) {
        customFields[field.id] = val
      }
    }

    // Enrichissement terrain (signature, géoloc, durée)
    if (signature) {
      coreFields.signature = signature
    }
    if (geoPosition) {
      coreFields.geoLatitude = geoPosition.latitude
      coreFields.geoLongitude = geoPosition.longitude
      coreFields.geoAccuracy = geoPosition.accuracy
    }
    if (interactionDuration > 0) {
      coreFields.interactionDuration = interactionDuration
    }

    if (Object.keys(customFields).length > 0) {
      coreFields.customFields = JSON.stringify(customFields)
    }

    return coreFields
  }

  async function handleSubmit() {
    setLoading(true)
    setResult(null)

    const payload = buildSubmitPayload()

    // Mode offline
    if (!isOnline) {
      try {
        await saveAdhesionOffline(payload)
        setResult({ success: true, offline: true })
        resetAfterDelay(2500)
      } catch {
        setResult({ success: false, error: 'Erreur sauvegarde locale' })
      } finally {
        setLoading(false)
      }
      return
    }

    try {
      const res = await fetch('/api/adhesions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (res.ok) {
        setResult({ success: true, copyDelivery: data.copyDelivery })
        resetAfterDelay(2000)
      } else {
        setResult({ success: false, error: data.error || data.ibanError })
      }
    } catch {
      try {
        await saveAdhesionOffline(payload)
        setResult({ success: true, offline: true })
        resetAfterDelay(2500)
      } catch {
        setResult({ success: false, error: 'Erreur réseau et sauvegarde locale impossible' })
      }
    } finally {
      setLoading(false)
    }
  }

  function resetAfterDelay(ms: number) {
    setTimeout(() => {
      setStep(1)
      setForm(buildInitialForm())
      setResult(null)
    }, ms)
  }

  // ─── Résultat feedback ──────────────────────────────────────────────────────

  if (result?.success) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center" role="alert">
        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center text-3xl mb-4 ${
            result.offline ? 'bg-yellow-500/20' : 'bg-green-500/20'
          }`}
        >
          {result.offline ? '📡' : '✓'}
        </div>
        <h2
          className={`text-xl font-bold ${
            result.offline ? 'text-yellow-400' : 'text-green-400'
          }`}
        >
          {result.offline ? 'Sauvegardée hors-ligne' : 'Adhésion validée !'}
        </h2>
        <p className="text-sm text-slate-500 mt-2">
          {result.offline
            ? 'Sera synchronisée au retour du réseau'
            : 'Prochaine adhésion dans 2s...'}
        </p>
        {!result.offline && result.copyDelivery && (
          <p className="text-xs text-slate-500 mt-2">
            {result.copyDelivery.donor
              ? 'Une copie a été envoyée au donateur.'
              : "La copie donateur n'a pas pu être remise immédiatement."}
          </p>
        )}
      </div>
    )
  }

  // ─── Rendu principal ────────────────────────────────────────────────────────

  const lastStep = totalSteps // Dernier step = confirmation
  const canSubmit =
    isStepValid(lastStep) &&
    Boolean(signature) &&
    Boolean(activeTemplate.legalText?.trim())

  return (
    <div className="max-w-lg mx-auto">
      {/* Timer d'interaction */}
      <InteractionTimer
        onDurationChange={setInteractionDuration}
        autoStart={true}
        showTimer={true}
        label="Durée de l'échange"
      />

      {/* Progress */}
      <div
        className="flex items-center gap-2 mb-8 mt-4"
        role="progressbar"
        aria-valuenow={step}
        aria-valuemin={1}
        aria-valuemax={totalSteps}
      >
        {Array.from({ length: totalSteps }, (_, i) => i + 1).map((s) => (
          <div key={s} className="flex-1 flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                s <= step ? 'bg-blue-500 text-slate-800' : 'bg-slate-100 text-slate-400'
              }`}
            >
              {s}
            </div>
            {s < totalSteps && (
              <div className={`flex-1 h-0.5 ${s < step ? 'bg-blue-500' : 'bg-slate-100'}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step labels */}
      <div className="flex justify-between text-xs text-slate-400 mb-6 -mt-4 px-1">
        {Array.from({ length: totalSteps }, (_, i) => i + 1).map((s) => (
          <span key={s}>{activeTemplate.steps[s]?.title || `Étape ${s}`}</span>
        ))}
      </div>

      {/* Error */}
      {result?.error && (
        <div
          className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm"
          role="alert"
        >
          {result.error}
        </div>
      )}

      {/* Steps 1 à N-1 (saisie) */}
      {step < lastStep && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">
            {activeTemplate.steps[step]?.title || `Étape ${step}`}
          </h2>

          {/* Sélecteur de campagne au step 1 */}
          {step === 1 && (
            <div>
              <label htmlFor="campaignId" className="block text-sm text-slate-500 mb-1">
                Campagne
              </label>
              <select
                id="campaignId"
                value={form.campaignId as string}
                onChange={(e) => update('campaignId', e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              >
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.client}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Champs dynamiques */}
          {fieldsForStep(step).map((field) => (
            <DynamicField
              key={field.id}
              config={field}
              value={form[field.id] ?? ''}
              onChange={update}
            />
          ))}

          <div className="flex gap-3 mt-4">
            {step > 1 && (
              <button
                onClick={() => setStep(step - 1)}
                className="flex-1 py-3 rounded-lg border border-slate-200 text-sm font-medium hover:bg-slate-50 transition-colors"
              >
                ← Retour
              </button>
            )}
            <button
              onClick={() => setStep(step + 1)}
              disabled={!isStepValid(step)}
              className={`${step > 1 ? 'flex-1' : 'w-full'} py-3 rounded-lg bg-blue-500 text-slate-800 font-medium text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-600 transition-colors`}
            >
              Suivant →
            </button>
          </div>
        </div>
      )}

      {/* Dernier step — Confirmation */}
      {step === lastStep && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">
            {activeTemplate.steps[lastStep]?.title || 'Confirmer l\'adhésion'}
          </h2>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
            {/* Campagne */}
            <SummaryRow
              label="Campagne"
              value={campaigns.find((c) => c.id === form.campaignId)?.name ?? ''}
            />
            {/* Résumé de tous les champs remplis */}
            {activeTemplate.fields
              .filter((f) => form[f.id] !== '' && form[f.id] !== false && form[f.id] !== undefined)
              .sort((a, b) => a.step - b.step || a.order - b.order)
              .map((field) => {
                let displayValue = String(form[field.id])

                // Masquer l'IBAN partiellement
                if (field.mapping === 'iban' && displayValue.length > 8) {
                  displayValue = displayValue.slice(0, 8) + '••••' + displayValue.slice(-4)
                }

                // Afficher le montant avec €
                if (field.mapping === 'monthlyAmount') {
                  displayValue = `${form[field.id]} €/mois`
                }

                return (
                  <SummaryRow key={field.id} label={field.label} value={displayValue} />
                )
              })}
          </div>

          <div className="space-y-4">
              {fieldsForStep(lastStep).map((field) => (
                <DynamicField
                  key={field.id}
                  config={field}
                  value={form[field.id] ?? ''}
                  onChange={update}
                />
              ))}
          </div>

          {/* Mentions légalement validées par l'association */}
          <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/20 text-xs text-gray-400 space-y-2">
            <p className="font-semibold text-gray-300">Mandat de prélèvement SEPA</p>
            {activeTemplate.legalText ? (
              <p className="whitespace-pre-wrap">{activeTemplate.legalText}</p>
            ) : (
              <p className="text-red-300">
                L&apos;association doit publier ses mentions légalement validées avant toute signature.
              </p>
            )}
          </div>

          {/* Signature électronique */}
          <SignaturePad
            onSignature={setSignature}
            label="Signature du donateur (mandat SEPA)"
            required={true}
          />

          {/* Géolocalisation */}
          <GeolocationCapture
            onCapture={(pos) => setGeoPosition({ latitude: pos.latitude, longitude: pos.longitude, accuracy: pos.accuracy })}
            autoCapture={true}
            label="Lieu de collecte"
          />

          <div className="flex gap-3 mt-4">
            <button
              onClick={() => setStep(step - 1)}
              className="flex-1 py-3 rounded-lg border border-slate-200 text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              ← Retour
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading || !canSubmit}
              className="flex-1 py-3 rounded-lg bg-green-500 text-slate-800 font-medium text-sm disabled:opacity-60 hover:bg-green-600 transition-colors"
            >
              {loading ? 'Envoi...' : '✓ Valider l\'adhésion'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}
