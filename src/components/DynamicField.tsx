'use client'

import { FormFieldConfig } from '@/lib/form-templates/types'

interface DynamicFieldProps {
  config: FormFieldConfig
  value: string | number | boolean
  onChange: (fieldId: string, value: string | number | boolean) => void
  error?: string
}

export function DynamicField({ config, value, onChange, error }: DynamicFieldProps) {
  const baseInputClass =
    'w-full px-3 py-2.5 rounded-lg bg-white/[0.06] border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50'
  const errorClass = error ? 'border-red-400 focus:ring-red-500/50' : ''

  const handleChange = (val: string | number | boolean) => {
    onChange(config.id, val)
  }

  const fieldType = config.type || 'text'

  return (
    <div>
      {fieldType !== 'checkbox' && (
        <label htmlFor={config.id} className="block text-sm text-slate-500 mb-1">
          {config.label}
          {!config.required && (
            <span className="text-slate-400 ml-1">(optionnel)</span>
          )}
        </label>
      )}

      {/* TEXT / EMAIL / TEL / PHONE / IBAN */}
      {(fieldType === 'text' || fieldType === 'email' || fieldType === 'tel' || fieldType === 'phone' || fieldType === 'iban') && (
        <input
          id={config.id}
          type={fieldType === 'phone' || fieldType === 'iban' ? 'text' : fieldType}
          value={value as string}
          onChange={(e) => {
            let val = e.target.value
            // IBAN: forcer uppercase
            if (fieldType === 'iban') val = val.toUpperCase()
            handleChange(val)
          }}
          className={`${baseInputClass} ${errorClass} ${fieldType === 'iban' ? 'font-mono tracking-wide' : ''}`}
          placeholder={config.placeholder}
          required={config.required}
          autoComplete="off"
          minLength={config.validation?.minLength}
          maxLength={config.validation?.maxLength}
        />
      )}

      {/* NUMBER */}
      {fieldType === 'number' && (
        <input
          id={config.id}
          type="number"
          value={value as number}
          onChange={(e) => handleChange(parseInt(e.target.value) || 0)}
          className={`${baseInputClass} ${errorClass}`}
          placeholder={config.placeholder}
          required={config.required}
          min={config.validation?.min}
          max={config.validation?.max}
        />
      )}

      {/* DATE */}
      {fieldType === 'date' && (
        <input
          id={config.id}
          type="date"
          value={value as string}
          onChange={(e) => handleChange(e.target.value)}
          className={`${baseInputClass} ${errorClass}`}
          required={config.required}
        />
      )}

      {/* SELECT */}
      {fieldType === 'select' && (
        <select
          id={config.id}
          value={value as string}
          onChange={(e) => handleChange(e.target.value)}
          className={`${baseInputClass} ${errorClass}`}
          required={config.required}
        >
          <option value="">— Sélectionner —</option>
          {config.options?.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      )}

      {/* RADIO */}
      {fieldType === 'radio' && (
        <div className="space-y-2 mt-1">
          {config.options?.map((opt) => (
            <label key={opt} className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="radio"
                name={config.id}
                value={opt}
                checked={value === opt}
                onChange={(e) => handleChange(e.target.value)}
                className="w-4 h-4 text-blue-500 focus:ring-blue-500/50"
              />
              {opt}
            </label>
          ))}
        </div>
      )}

      {/* CHECKBOX */}
      {fieldType === 'checkbox' && (
        <label className="flex items-center gap-2 text-sm cursor-pointer mt-1">
          <input
            id={config.id}
            type="checkbox"
            checked={value as boolean}
            onChange={(e) => handleChange(e.target.checked)}
            className="w-4 h-4 rounded text-blue-500 focus:ring-blue-500/50"
          />
          {config.label}
          {!config.required && (
            <span className="text-slate-400 ml-1">(optionnel)</span>
          )}
        </label>
      )}

      {/* TEXTAREA */}
      {fieldType === 'textarea' && (
        <textarea
          id={config.id}
          value={value as string}
          onChange={(e) => handleChange(e.target.value)}
          className={`${baseInputClass} ${errorClass} resize-y min-h-[80px]`}
          placeholder={config.placeholder}
          required={config.required}
          rows={3}
        />
      )}

      {/* Help text */}
      {config.helpText && (
        <p className="text-xs text-slate-400 mt-1">{config.helpText}</p>
      )}

      {/* Error */}
      {error && (
        <p className="text-xs text-red-400 mt-1" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
