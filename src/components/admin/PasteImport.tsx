import { Download } from 'lucide-react'
import { useState } from 'react'
import { downloadCsv } from '../../lib/csv'
import { describeImportResult, type ImportResult } from '../../lib/patients'

const TEMPLATE_ROWS = [
  ['Kode', 'L/P', 'Kelompok usia', 'TD', 'Sesuai standar', 'Status', 'Tanggal kunjungan'],
  ['HT015', 'L', '50–59', '148/92', 'Belum', 'Terjadwal', '2026-12-20'],
  ['HT016', 'P', '60–69', '136/84', 'Ya', 'Selesai', '2026-12-28'],
]

interface PasteImportProps {
  onImport: (text: string) => ImportResult
}

export function PasteImport({ onImport }: PasteImportProps) {
  const [text, setText] = useState('')
  const [result, setResult] = useState<ImportResult | null>(null)

  function handleImport() {
    const next = onImport(text)
    setResult(next)
    if (next.total > 0 && next.errors.length === 0) setText('')
  }

  return (
    <section className="card form-card" aria-labelledby="paste-title">
      <h3 id="paste-title" className="ct">
        Tempel dari Excel
      </h3>
      <p className="muted">
        Urutan kolom: <b>Kode · L/P · Kelompok usia · TD · Sesuai standar (Ya/Belum) · Status · Tanggal kunjungan</b>.
        Blok baris di Excel, salin (Ctrl+C), lalu tempel di bawah.
      </p>
      <label htmlFor="paste-box" className="sr-only">
        Data pasien yang ditempel
      </label>
      <textarea
        id="paste-box"
        className="paste"
        value={text}
        onChange={event => setText(event.target.value)}
        placeholder={'HT015\tL\t50–59\t148/92\tBelum\tTerjadwal\t2026-12-20'}
      />
      <div className="actions">
        <button className="btn" type="button" onClick={handleImport} disabled={!text.trim()}>
          Masukkan data
        </button>
        <button className="btn outline" type="button" onClick={() => downloadCsv('template-pasien.csv', TEMPLATE_ROWS)}>
          <Download size={16} aria-hidden="true" />
          Unduh template
        </button>
      </div>
      {result && (
        <p className={result.total > 0 && result.errors.length === 0 ? 'ok-t' : 'bad-t'} role="status">
          {describeImportResult(result)}
        </p>
      )}
    </section>
  )
}
