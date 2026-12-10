import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { extractYouTubeId } from '../../lib/youtube'
import {
  createMediaItem,
  deleteMediaItem,
  getAllMediaForAdmin,
  updateMediaItem,
  uploadPosterFile,
} from '../../services/mediaService'
import { isSupabaseConfigured } from '../../lib/supabase'
import type { MediaCheckpoint, MediaItem, MediaType } from '../../data/mediaSeed'

const CATEGORIES = ['Senam', 'Diet Garam', 'Cek Tensi', 'Obat']

interface MediaFormState {
  title: string
  type: MediaType
  category: string
  mediaUrl: string
  thumbnailUrl: string
  duration: string
  checkpoints: string
  isFeatured: boolean
  isPublished: boolean
  sortOrder: string
}

interface Feedback {
  tone: 'ok' | 'bad'
  text: string
}

const EMPTY_FORM: MediaFormState = {
  title: '',
  type: 'video',
  category: CATEGORIES[0],
  mediaUrl: '',
  thumbnailUrl: '',
  duration: '',
  checkpoints: '[]',
  isFeatured: false,
  isPublished: true,
  sortOrder: '0',
}

function checkpointsFromJson(text: string): MediaCheckpoint[] {
  const parsed: unknown = JSON.parse(text)
  if (!Array.isArray(parsed)) throw new Error('Checkpoint harus berupa JSON array.')
  const valid = parsed.every(item => {
    if (typeof item !== 'object' || item === null) return false
    const checkpoint = item as Partial<MediaCheckpoint>
    return (
      typeof checkpoint.id === 'string' &&
      typeof checkpoint.timestamp_seconds === 'number' &&
      typeof checkpoint.question === 'string' &&
      Array.isArray(checkpoint.options) &&
      checkpoint.options.every(option => typeof option === 'string') &&
      Number.isInteger(checkpoint.correct_index) &&
      typeof checkpoint.correct_index === 'number' &&
      checkpoint.correct_index >= 0 &&
      checkpoint.correct_index < checkpoint.options.length &&
      typeof checkpoint.feedback === 'string'
    )
  })
  if (!valid) throw new Error('Format checkpoint tidak valid. Periksa id, timestamp_seconds, question, options, correct_index, dan feedback.')
  return parsed as MediaCheckpoint[]
}

function stateFromItem(item: MediaItem): MediaFormState {
  return {
    title: item.title,
    type: item.type,
    category: item.category,
    mediaUrl: item.media_url,
    thumbnailUrl: item.thumbnail_url ?? '',
    duration: item.duration ?? '',
    checkpoints: JSON.stringify(item.checkpoints, null, 2),
    isFeatured: item.is_featured,
    isPublished: item.is_published,
    sortOrder: String(item.sort_order),
  }
}

export function ContentPanel() {
  const [items, setItems] = useState<MediaItem[]>([])
  const [form, setForm] = useState<MediaFormState>(EMPTY_FORM)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [posterFile, setPosterFile] = useState<File | null>(null)
  const [fileInputKey, setFileInputKey] = useState(0)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  async function loadItems(): Promise<boolean> {
    setIsLoading(true)
    setError('')
    try {
      const result = await getAllMediaForAdmin()
      if (result.error) throw new Error(result.error)
      setItems(result.items)
      return true
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Daftar materi gagal dimuat.')
      return false
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isSupabaseConfigured) void loadItems()
    else setIsLoading(false)
  }, [])

  function updateField<K extends keyof MediaFormState>(key: K, value: MediaFormState[K]) {
    setForm(current => ({ ...current, [key]: value }))
  }

  function startEditing(item: MediaItem) {
    setEditingId(item.id)
    setForm(stateFromItem(item))
    setPosterFile(null)
    setFileInputKey(value => value + 1)
    setFeedback(null)
    document.getElementById('media-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function resetForm() {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setPosterFile(null)
    setFileInputKey(value => value + 1)
    setFeedback(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFeedback(null)
    if (!form.title.trim() || !form.mediaUrl.trim() && !posterFile) {
      setFeedback({ tone: 'bad', text: 'Judul dan tautan media wajib diisi.' })
      return
    }
    if (form.type !== 'poster' && !extractYouTubeId(form.mediaUrl)) {
      setFeedback({ tone: 'bad', text: 'Video harus memakai URL atau ID YouTube yang valid.' })
      return
    }
    if (posterFile && form.type !== 'poster') {
      setFeedback({ tone: 'bad', text: 'Unggah file hanya tersedia untuk materi poster.' })
      return
    }
    if (form.title.trim().length > 60) {
      setFeedback({ tone: 'bad', text: 'Judul maksimal 60 karakter.' })
      return
    }

    let checkpoints: MediaCheckpoint[]
    try {
      checkpoints = form.type === 'interactive_video' ? checkpointsFromJson(form.checkpoints) : []
    } catch (reason) {
      setFeedback({ tone: 'bad', text: reason instanceof Error ? reason.message : 'Checkpoint tidak valid.' })
      return
    }
    const sortOrder = Number(form.sortOrder)
    if (!Number.isInteger(sortOrder)) {
      setFeedback({ tone: 'bad', text: 'Urutan tampil harus berupa bilangan bulat.' })
      return
    }

    setIsSaving(true)
    try {
      let mediaUrl = form.mediaUrl.trim()
      let thumbnailUrl = form.thumbnailUrl.trim() || null
      if (posterFile) {
        mediaUrl = await uploadPosterFile(posterFile)
        if (form.type === 'poster' && !thumbnailUrl) thumbnailUrl = mediaUrl
      }

      const payload = {
        title: form.title.trim(),
        type: form.type,
        category: form.category.trim(),
        media_url: mediaUrl,
        thumbnail_url: thumbnailUrl,
        duration: form.duration.trim() || null,
        checkpoints,
        is_featured: form.isFeatured,
        is_published: form.isPublished,
        sort_order: sortOrder,
      }
      if (editingId) await updateMediaItem(editingId, payload)
      else await createMediaItem(payload)
      const refreshed = await loadItems()
      resetForm()
      setFeedback({
        tone: refreshed ? 'ok' : 'bad',
        text: refreshed
          ? 'Materi berhasil disimpan dan tersedia di halaman media sesuai status publikasinya.'
          : 'Materi berhasil disimpan, tetapi daftar gagal dimuat ulang. Gunakan tombol Muat ulang.',
      })
    } catch (reason) {
      setFeedback({ tone: 'bad', text: reason instanceof Error ? reason.message : 'Materi gagal disimpan.' })
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(item: MediaItem) {
    if (!window.confirm(`Hapus materi "${item.title}" dari halaman media?`)) return
    setError('')
    try {
      await deleteMediaItem(item.id)
      const refreshed = await loadItems()
      if (editingId === item.id) resetForm()
      setFeedback({
        tone: refreshed ? 'ok' : 'bad',
        text: refreshed ? 'Materi berhasil dihapus.' : 'Materi berhasil dihapus, tetapi daftar gagal dimuat ulang.',
      })
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Materi gagal dihapus.')
    }
  }

  if (!isSupabaseConfigured) {
    return (
      <section aria-labelledby="content-title">
        <h2 id="content-title" className="panel-title">Materi edukasi</h2>
        <p className="bad-t" role="alert">Supabase harus dikonfigurasi untuk mengelola media.</p>
      </section>
    )
  }

  return (
    <section aria-labelledby="content-title">
      <h2 id="content-title" className="panel-title">Materi edukasi</h2>
      <p className="muted">
        Tambah dan kelola video, video interaktif, serta poster yang tampil pada halaman media publik. File poster
        diunggah ke bucket publik <code>garam-asik-media</code>; jangan unggah materi yang berisi data pasien.
      </p>

      <div className="actions">
        <button className="btn" type="button" onClick={resetForm}>
          <Plus size={16} aria-hidden="true" />
          Materi baru
        </button>
        <button className="btn outline" type="button" onClick={() => void loadItems()} disabled={isLoading}>
          Muat ulang
        </button>
      </div>
      {error && <p className="bad-t" role="alert">{error}</p>}
      {isLoading && <p className="muted" role="status">Memuat materi…</p>}

      <form id="media-editor" className="card form-card" onSubmit={handleSubmit}>
        <h3 className="ct">{editingId ? 'Ubah materi' : 'Tambah materi'}</h3>
        <div className="formgrid">
          <div>
            <label htmlFor="media-title">Judul (maksimal 60 karakter)</label>
            <input id="media-title" required maxLength={60} value={form.title} onChange={event => updateField('title', event.target.value)} />
          </div>
          <div>
            <label htmlFor="media-type">Jenis materi</label>
            <select
              id="media-type"
              value={form.type}
              onChange={event => {
                const nextType = event.target.value as MediaType
                updateField('type', nextType)
                if (nextType !== 'poster') {
                  setPosterFile(null)
                  setFileInputKey(value => value + 1)
                }
              }}
            >
              <option value="interactive_video">Video interaktif</option>
              <option value="video">Video edukasi</option>
              <option value="poster">Poster / leaflet</option>
            </select>
          </div>
          <div>
            <label htmlFor="media-category">Kategori</label>
            <select id="media-category" value={form.category} onChange={event => updateField('category', event.target.value)}>
              {CATEGORIES.map(category => <option key={category} value={category}>{category}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="media-url">URL atau ID YouTube</label>
            <input id="media-url" value={form.mediaUrl} onChange={event => updateField('mediaUrl', event.target.value)} placeholder="https://youtu.be/..." />
          </div>
          {form.type === 'poster' && (
            <div>
              <label htmlFor="media-file">Unggah poster (opsional, maks. 10 MB)</label>
              <input
                key={fileInputKey}
                id="media-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/svg+xml"
                onChange={event => {
                  const file = event.target.files?.[0] ?? null
                  if (file && file.size > 10 * 1024 * 1024) {
                    setPosterFile(null)
                    setFeedback({ tone: 'bad', text: 'Ukuran file poster maksimal 10 MB.' })
                    event.target.value = ''
                    return
                  }
                  setPosterFile(file)
                  setFeedback(null)
                }}
              />
            </div>
          )}
          <div>
            <label htmlFor="media-thumbnail">URL thumbnail (opsional)</label>
            <input id="media-thumbnail" value={form.thumbnailUrl} onChange={event => updateField('thumbnailUrl', event.target.value)} />
          </div>
          {form.type !== 'poster' && (
            <div>
              <label htmlFor="media-duration">Durasi (opsional)</label>
              <input id="media-duration" value={form.duration} onChange={event => updateField('duration', event.target.value)} placeholder="02:45" />
            </div>
          )}
          <div>
            <label htmlFor="media-sort">Urutan tampil</label>
            <input id="media-sort" type="number" step="1" value={form.sortOrder} onChange={event => updateField('sortOrder', event.target.value)} />
          </div>
          {form.type === 'interactive_video' && (
            <div>
              <label htmlFor="media-checkpoints">Checkpoint video interaktif (JSON)</label>
              <textarea
                id="media-checkpoints"
                rows={8}
                value={form.checkpoints}
                onChange={event => updateField('checkpoints', event.target.value)}
              />
              <p className="muted">Isi array objek checkpoint; saat ini {(() => {
                try { return checkpointsFromJson(form.checkpoints).length } catch { return 0 }
              })()} checkpoint valid.</p>
            </div>
          )}
          <div>
            <label htmlFor="media-featured">Tampilkan sebagai unggulan</label>
            <select id="media-featured" value={form.isFeatured ? 'yes' : 'no'} onChange={event => updateField('isFeatured', event.target.value === 'yes')}>
              <option value="no">Tidak</option>
              <option value="yes">Ya</option>
            </select>
          </div>
          <div>
            <label htmlFor="media-published">Status publikasi</label>
            <select id="media-published" value={form.isPublished ? 'published' : 'draft'} onChange={event => updateField('isPublished', event.target.value === 'published')}>
              <option value="published">Tayang publik</option>
              <option value="draft">Draft (tidak tampil publik)</option>
            </select>
          </div>
        </div>
        <div className="actions">
          <button className="btn" type="submit" disabled={isSaving}>
            {isSaving ? 'Menyimpan…' : editingId ? 'Simpan perubahan' : 'Simpan materi'}
          </button>
          {editingId && <button className="btn outline" type="button" onClick={resetForm} disabled={isSaving}>Batal ubah</button>}
        </div>
        {feedback && (
          <p className={feedback.tone === 'ok' ? 'ok-t' : 'bad-t'} role={feedback.tone === 'bad' ? 'alert' : 'status'}>
            {feedback.text}
          </p>
        )}
      </form>

      <h3 className="ct">Daftar materi ({items.length})</h3>
      <div className="tablewrap">
        <table>
          <caption className="sr-only">Daftar materi media</caption>
          <thead>
            <tr>
              <th scope="col">Judul</th>
              <th scope="col">Jenis</th>
              <th scope="col">Kategori</th>
              <th scope="col">Publikasi</th>
              <th scope="col">Tindakan</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id}>
                <td>{item.title}</td>
                <td>{item.type}</td>
                <td>{item.category}</td>
                <td>{item.is_published ? 'Tayang' : 'Draft'}</td>
                <td>
                  <div className="actions">
                    <button className="btn outline" type="button" onClick={() => startEditing(item)}>
                      <Pencil size={14} aria-hidden="true" />
                      Ubah
                    </button>
                    <button className="xbtn" type="button" aria-label={`Hapus ${item.title}`} onClick={() => void handleDelete(item)}>
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!isLoading && items.length === 0 && (
              <tr><td colSpan={5}>Belum ada materi di Supabase.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
