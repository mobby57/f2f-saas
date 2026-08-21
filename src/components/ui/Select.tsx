import { forwardRef, SelectHTMLAttributes } from "react"

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  error?: string
  hint?: string
  children: React.ReactNode
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, hint, id, className = "", children, ...props }, ref) => {
    const selectId = id || label.toLowerCase().replace(/\s+/g, "-")
    const errorId = `${selectId}-error`
    const hintId = `${selectId}-hint`

    return (
      <div className="space-y-1">
        <label
          htmlFor={selectId}
          className="block text-sm font-medium text-slate-700"
        >
          {label}
          {props.required && <span className="text-red-500 ml-1" aria-hidden="true">*</span>}
        </label>

        {hint && (
          <p id={hintId} className="text-xs text-slate-500">
            {hint}
          </p>
        )}

        <select
          ref={ref}
          id={selectId}
          aria-invalid={!!error}
          aria-describedby={[error ? errorId : "", hint ? hintId : ""].filter(Boolean).join(" ") || undefined}
          className={`w-full px-3 py-2 rounded-lg bg-slate-50 border ${
            error ? "border-red-400" : "border-slate-200"
          } text-slate-800 focus:outline-none focus:ring-2 ${
            error ? "focus:ring-red-500/50" : "focus:ring-blue-500/50"
          } transition ${className}`}
          {...props}
        >
          {children}
        </select>

        {error && (
          <p id={errorId} role="alert" className="text-xs text-red-600 flex items-center gap-1">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </p>
        )}
      </div>
    )
  }
)
Select.displayName = "Select"
