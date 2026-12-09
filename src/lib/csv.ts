type CsvCell = string | number | boolean

/** Semicolon-separated with a UTF-8 BOM and `sep=;` so Indonesian Excel opens it correctly. */
export function downloadCsv(filename: string, rows: CsvCell[][]): void {
  const body = rows
    .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(';'))
    .join('\n')
  const blob = new Blob([`\uFEFFsep=;\n${body}`], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}
