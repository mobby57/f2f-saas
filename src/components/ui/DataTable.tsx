interface Column<T> {
  key: string
  header: string
  render?: (row: T) => React.ReactNode
  align?: "left" | "right" | "center"
  srOnly?: boolean // Header visible only to screen readers
}

interface DataTableProps<T> {
  columns: Column<T>[]
  data: T[]
  caption?: string
  emptyMessage?: string
  keyField?: string
}

/**
 * Accessible data table component.
 * - Uses semantic <table> with <caption>
 * - Proper scope attributes on headers
 * - aria-sort ready for sortable columns
 * - Empty state with role="status"
 */
export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  caption,
  emptyMessage = "Aucune donnée disponible",
  keyField = "id",
}: DataTableProps<T>) {
  if (data.length === 0) {
    return (
      <div role="status" className="p-8 text-center text-gray-500 border border-white/10 rounded-xl">
        <p>{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-white/10 overflow-x-auto">
      <table className="w-full text-sm">
        {caption && (
          <caption className="sr-only">{caption}</caption>
        )}
        <thead className="bg-white/5">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={`px-4 py-3 font-medium text-gray-400 ${
                  col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left"
                } ${col.srOnly ? "sr-only" : ""}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {data.map((row, i) => (
            <tr key={(row[keyField] as string) || i} className="hover:bg-white/[0.02]">
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-4 py-3 ${
                    col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : ""
                  }`}
                >
                  {col.render ? col.render(row) : (row[col.key] as React.ReactNode)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
