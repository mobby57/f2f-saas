'use client'

import { useState } from 'react'
import { FormFieldConfig, FieldType, FormTemplateConfig, DEFAULT_FORM_TEMPLATE } from '@/lib/form-templates/types'
import type { FormDataField } from '@/lib/form-data-catalog'

interface Template {
  id: string
  name: string
  isDefault: boolean
  campaignId: string | null
  fieldsConfig: FormTemplateConfig
  logoUrl: string | null
  primaryColor: string | null
  legalText: string | null
  createdAt: string
  updatedAt: string
}

interface Campaign {
  id: string
  name: string
  client: string
}

interface Props {
  templates: Template[]
  campaigns: Campaign[]
  allowedFields: FormDataField[]
}

export function FormTemplateEditor({ templates: initialTemplates, campaigns, allowedFields }: Props) {
  const [templates, setTemplates] = useState<Template[]>(initialTemplates)
  const [editing, setEditing] = useState<Template | null>(null)
  const [creating, setCreating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // ─── State du formulaire de création/édition ────────────────────────────────
  const [formName, setFormName] = useState('')
  const [formCampaignId, setFormCampaignId] = useState<string>('')
  const [formIsDefault, setFormIsDefault] = useState(false)
  const [formLegalText, setFormLegalText] = useState('')
  const [formPrimaryColor, setFormPrimaryColor] = useState('')
  const [formFields, setFormFields] = useState<FormFieldConfig[]>([])

  function startCreate() {
    setCreating(true)
    setEditing(null)
    setFormName('')
    setFormCampaignId('')
    setFormIsDefault(true)
    setFormLegalText('')
    setFormPrimaryColor('')
    // Partir du template par défaut comme base
    setFormFields(DEFAULT_FORM_TEMPLATE.fields.filter((field) => allowedFields.some((allowed) => allowed.id === field.id)))
  }

  function startEdit(template: Template) {
    setEditing(template)
    setCreating(false)
    setFormName(template.name)
    setFormCampaignId(template.campaignId || '')
    setFormIsDefault(template.isDefault)
    setFormLegalText(template.legalText || '')
    setFormPrimaryColor(template.primaryColor || '')
    setFormFields([...template.fieldsConfig.fields])
  }

  function cancel() {
    setEditing(null)
    setCreating(false)
    setMessage(null)
  }

  // ─── Gestion des champs ─────────────────────────────────────────────────────

  function addField() {
    const newField: FormFieldConfig = {
      id: `business_${Date.now()}`,
      type: 'text',
      label: 'Nouveau champ métier',
      required: false,
      order: formFields.length + 1,
      step: 1,
      mapping: 'custom',
      dataClassification: 'business',
    }
    setFormFields([...formFields, newField])
  }

  function updateField(index: number, updates: Partial<FormFieldConfig>) {
    setFormFields(formFields.map((f, i) => (i === index ? { ...f, ...updates } : f)))
  }

  function removeField(index: number) {
    // Ne pas permettre de supprimer les champs core (email, iban)
    const field = formFields[index]
    if (field.mapping === 'donorEmail' || field.mapping === 'iban') {
      setMessage({ type: 'error', text: 'Les champs Email et IBAN sont obligatoires' })
      return
    }
    setFormFields(formFields.filter((_, i) => i !== index))
  }

  function moveField(index: number, direction: 'up' | 'down') {
    const newFields = [...formFields]
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= newFields.length) return
    ;[newFields[index], newFields[targetIndex]] = [newFields[targetIndex], newFields[index]]
    // Recalculer l'ordre
    newFields.forEach((f, i) => (f.order = i + 1))
    setFormFields(newFields)
  }

  // ─── Sauvegarde ─────────────────────────────────────────────────────────────

  async function handleSave() {
    setSaving(true)
    setMessage(null)

    const config: FormTemplateConfig = {
      fields: formFields,
      steps: {
        1: { title: 'Identité et contact' },
        2: { title: 'Coordonnées postales' },
        3: { title: 'Mandat de prélèvement' },
        4: { title: 'Consentements et signature', description: formLegalText || undefined },
      },
    }

    const payload = {
      name: formName,
      campaignId: formCampaignId || null,
      isDefault: formIsDefault,
      config,
      primaryColor: formPrimaryColor || null,
      legalText: formLegalText || null,
    }

    try {
      let res: Response

      if (editing) {
        res = await fetch(`/api/form-templates/${editing.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      } else {
        res = await fetch('/api/form-templates', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      }

      if (res.ok) {
        const data = await res.json()
        if (editing) {
          setTemplates(templates.map((t) => (t.id === editing.id ? { ...t, ...data, fieldsConfig: config } : t)))
        } else {
          setTemplates([{ ...data, fieldsConfig: config, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...templates])
        }
        setMessage({ type: 'success', text: editing ? 'Template mis à jour !' : 'Template créé !' })
        setEditing(null)
        setCreating(false)
      } else {
        const data = await res.json()
        setMessage({ type: 'error', text: data.error || 'Erreur lors de la sauvegarde' })
      }
    } catch {
      setMessage({ type: 'error', text: 'Erreur réseau' })
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Supprimer ce template ?')) return

    try {
      const res = await fetch(`/api/form-templates/${id}`, { method: 'DELETE' })
      if (res.ok) {
        setTemplates(templates.filter((t) => t.id !== id))
        setMessage({ type: 'success', text: 'Template supprimé' })
      }
    } catch {
      setMessage({ type: 'error', text: 'Erreur lors de la suppression' })
    }
  }

  // ─── Rendu ──────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* Messages */}
      {message && (
        <div
          className={`p-3 rounded-lg text-sm ${
            message.type === 'success'
              ? 'bg-green-500/10 border border-green-500/20 text-green-400'
              : 'bg-red-500/10 border border-red-500/20 text-red-400'
          }`}
          role="alert"
        >
          {message.text}
        </div>
      )}

      {/* Mode liste */}
      {!editing && !creating && (
        <>
          <div className="flex justify-between items-center">
            <p className="text-sm text-slate-400">
              {templates.length === 0
                ? 'Aucun template configuré — le formulaire par défaut est utilisé'
                : `${templates.length} template(s) configuré(s)`}
            </p>
            <button
              onClick={startCreate}
              className="px-4 py-2 rounded-lg bg-blue-500 text-slate-800 text-sm font-medium hover:bg-blue-600 transition-colors"
            >
              + Nouveau template
            </button>
          </div>

          {/* Liste des templates */}
          <div className="space-y-3">
            {templates.map((t) => (
              <div
                key={t.id}
                className="p-4 rounded-lg border border-slate-200 flex justify-between items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-sm">{t.name}</h3>
                    {t.isDefault && (
                      <span className="text-xs px-2 py-0.5 rounded bg-blue-500/10 text-blue-400">
                        Par défaut
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    {t.fieldsConfig.fields.length} champs •{' '}
                    {t.campaignId
                      ? `Campagne : ${campaigns.find((c) => c.id === t.campaignId)?.name || 'N/A'}`
                      : 'Toutes les campagnes'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => startEdit(t)}
                    className="text-xs px-3 py-1.5 rounded border border-slate-200 hover:bg-slate-50 transition-colors"
                  >
                    Modifier
                  </button>
                  <button
                    onClick={() => handleDelete(t.id)}
                    className="text-xs px-3 py-1.5 rounded border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Mode édition / création */}
      {(editing || creating) && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">
              {editing ? `Modifier : ${editing.name}` : 'Nouveau template'}
            </h2>
            <button
              onClick={cancel}
              className="text-sm text-slate-400 hover:text-slate-200 transition-colors"
            >
              ✕ Annuler
            </button>
          </div>

          {/* Infos générales */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-500 mb-1">Nom du template</label>
              <input
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                placeholder="Formulaire Greenpeace 2026"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-500 mb-1">
                Campagne spécifique (optionnel)
              </label>
              <select
                value={formCampaignId}
                onChange={(e) => setFormCampaignId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              >
                <option value="">Toutes les campagnes</option>
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.client}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={formIsDefault}
                onChange={(e) => setFormIsDefault(e.target.checked)}
                className="w-4 h-4 rounded"
              />
              Template par défaut de l&apos;organisation
            </label>
            <div className="flex items-center gap-2">
              <label className="text-sm text-slate-500">Couleur :</label>
              <input
                type="color"
                value={formPrimaryColor || '#3b82f6'}
                onChange={(e) => setFormPrimaryColor(e.target.value)}
                className="w-8 h-8 rounded cursor-pointer"
              />
            </div>
          </div>

          {/* Éditeur de champs */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-medium text-sm">Champs du formulaire</h3>
              <button
                onClick={addField}
                className="text-xs px-3 py-1.5 rounded bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                + Ajouter un champ
              </button>
            </div>
            <p className="mb-3 text-xs text-slate-500">
              Les champs métier sont libres. Toute donnée sensible doit être activée au préalable par MS Conseil.
            </p>

            <div className="space-y-3">
              {formFields.map((field, index) => (
                <FieldEditor
                  key={field.id}
                  field={field}
                  index={index}
                  total={formFields.length}
                  onUpdate={(updates) => updateField(index, updates)}
                  onRemove={() => removeField(index)}
                  onMove={(dir) => moveField(index, dir)}
                />
              ))}
            </div>
          </div>

          {/* Mentions légales personnalisées */}
          <div>
            <label className="block text-sm text-slate-500 mb-1">
              Mentions légales personnalisées (optionnel)
            </label>
            <textarea
              value={formLegalText}
              onChange={(e) => setFormLegalText(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-y"
              placeholder="Texte spécifique à afficher lors de la confirmation..."
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-slate-200">
            <button
              onClick={cancel}
              className="flex-1 py-3 rounded-lg border border-slate-200 text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={handleSave}
              disabled={saving || !formName}
              className="flex-1 py-3 rounded-lg bg-green-500 text-slate-800 font-medium text-sm disabled:opacity-40 hover:bg-green-600 transition-colors"
            >
              {saving ? 'Sauvegarde...' : editing ? 'Mettre à jour' : 'Créer le template'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Éditeur de champ individuel ──────────────────────────────────────────────

function FieldEditor({
  field,
  index,
  total,
  onUpdate,
  onRemove,
  onMove,
}: {
  field: FormFieldConfig
  index: number
  total: number
  onUpdate: (updates: Partial<FormFieldConfig>) => void
  onRemove: () => void
  onMove: (dir: 'up' | 'down') => void
}) {
  const isCore = field.mapping !== 'custom'

  return (
    <div className="p-3 rounded-lg border border-slate-200 bg-white">
      <div className="flex items-center gap-2 mb-2">
        {/* Flèches de réordonnement */}
        <div className="flex flex-col gap-0.5">
          <button
            onClick={() => onMove('up')}
            disabled={index === 0}
            className="text-xs px-1 disabled:opacity-30"
            aria-label="Monter"
          >
            ▲
          </button>
          <button
            onClick={() => onMove('down')}
            disabled={index === total - 1}
            className="text-xs px-1 disabled:opacity-30"
            aria-label="Descendre"
          >
            ▼
          </button>
        </div>

        {/* Label */}
        <input
          type="text"
          value={field.label}
          onChange={(e) => onUpdate({ label: e.target.value })}
          className="flex-1 px-2 py-1 rounded bg-slate-50 border border-slate-200 text-sm"
          placeholder="Label du champ"
        />

        {/* Type */}
        <select
          value={field.type}
          onChange={(e) => onUpdate({ type: e.target.value as FieldType })}
          className="px-2 py-1 rounded bg-slate-50 border border-slate-200 text-xs"
          disabled={isCore}
        >
          <option value="text">Texte</option>
          <option value="email">Email</option>
          <option value="tel">Téléphone</option>
          <option value="number">Nombre</option>
          <option value="select">Liste</option>
          <option value="radio">Choix unique</option>
          <option value="checkbox">Case à cocher</option>
          <option value="textarea">Zone de texte</option>
          <option value="date">Date</option>
        </select>

        {/* Step */}
        <select
          value={field.step}
          onChange={(e) => onUpdate({ step: parseInt(e.target.value) })}
          className="px-2 py-1 rounded bg-slate-50 border border-slate-200 text-xs"
        >
          <option value={1}>Étape 1</option>
          <option value={2}>Étape 2</option>
          <option value={3}>Étape 3</option>
          <option value={4}>Étape 4</option>
        </select>

        {/* Required */}
        <label className="flex items-center gap-1 text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={field.required}
            onChange={(e) => onUpdate({ required: e.target.checked })}
            className="w-3 h-3 rounded"
          />
          Requis
        </label>

        {/* Supprimer */}
        <button
          onClick={onRemove}
          disabled={isCore}
          className="text-xs px-2 py-1 rounded text-red-400 hover:bg-red-500/10 disabled:opacity-30 disabled:cursor-not-allowed"
          title={isCore ? 'Champ système non supprimable' : 'Supprimer'}
        >
          ✕
        </button>
      </div>

      {/* Options pour select/radio */}
      {(field.type === 'select' || field.type === 'radio') && (
        <div className="mt-2 ml-8">
          <label className="text-xs text-slate-400">Options (une par ligne)</label>
          <textarea
            value={field.options?.join('\n') || ''}
            onChange={(e) =>
              onUpdate({ options: e.target.value.split('\n').filter((o) => o.trim()) })
            }
            rows={3}
            className="w-full mt-1 px-2 py-1 rounded bg-slate-50 border border-slate-200 text-xs resize-y"
            placeholder={"Option 1\nOption 2\nOption 3"}
          />
        </div>
      )}

      {/* Indicateur mapping */}
      {isCore && (
        <div className="mt-1 ml-8">
          <span className="text-xs text-blue-400/70">
            ↳ Champ système : {field.mapping}
          </span>
        </div>
      )}
    </div>
  )
}
