import { Upload } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { setDriveFolder, useDriveFolders } from '../../hooks/useDriveFolders'
import { extractDriveFolderId, MAX_UPLOAD_BYTES, UPLOAD_ENDPOINT, type FolderKind } from '../../lib/drive'

type Feedback = { tone: 'ok' | 'bad' | 'busy'; text: string }

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '')
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export function ContentPanel() {
  const folders = useDriveFolders()
  const [cetakInput, setCetakInput] = useState('')
  const [videoInput, setVideoInput] = useState('')
  const [folderFeedback, setFolderFeedback] = useState<Feedback | null>(null)
  const [uploadFeedback, setUploadFeedback] = useState<Feedback | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  function applyFolders() {
    const cetakId = extractDriveFolderId(cetakInput)
    const videoId = extractDriveFolderId(videoInput)
    if (!cetakId && !videoId) {
      setFolderFeedback({
        tone: 'bad',
        text: 'Link tidak dikenali. Gunakan link berbentuk drive.google.com/drive/folders/...',
      })
      return
    }
    if (cetakId) setDriveFolder('cetak', cetakId)
    if (videoId) setDriveFolder('video', videoId)
    setFolderFeedback({
      tone: 'ok',
      text: `Tampil di halaman media untuk sesi ini. Agar permanen, ubah DEFAULT_DRIVE_FOLDERS di src/lib/drive.ts menjadi cetak: ${cetakId || folders.cetak}, video: ${videoId || folders.video}.`,
    })
  }

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const file = data.get('file')
    const token = String(data.get('token') ?? '')
    const category = String(data.get('category') ?? 'cetak')
    const title = String(data.get('title') ?? '').trim()

    if (!(file instanceof File) || file.size === 0) {
      setUploadFeedback({ tone: 'bad', text: 'Pilih file dulu.' })
      return
    }
    if (!token) {
      setUploadFeedback({ tone: 'bad', text: 'Isi kode akses petugas.' })
      return
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadFeedback({ tone: 'bad', text: 'File lebih dari 8 MB. Unggah langsung ke folder Drive.' })
      return
    }

    setIsUploading(true)
    setUploadFeedback({ tone: 'busy', text: 'Mengunggah…' })
    try {
      const extension = file.name.match(/\.[A-Za-z0-9]+$/)?.[0] ?? ''
      const response = await fetch(UPLOAD_ENDPOINT, {
        method: 'POST',
        body: JSON.stringify({
          token,
          kategori: category as FolderKind,
          nama: title ? `${title}${extension}` : file.name,
          mime: file.type,
          data: await readFileAsBase64(file),
        }),
      })
      const body = (await response.json()) as { ok?: boolean; nama?: string; error?: string }
      if (body.ok) {
        setUploadFeedback({ tone: 'ok', text: `Berhasil diunggah: ${body.nama ?? file.name}` })
        form.reset()
      } else {
        setUploadFeedback({ tone: 'bad', text: `Gagal: ${body.error ?? 'tidak diketahui'}` })
      }
    } catch {
      setUploadFeedback({ tone: 'bad', text: 'Tidak dapat menghubungi script. Periksa koneksi internet.' })
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <section aria-labelledby="content-title">
      <h2 id="content-title" className="panel-title">
        Materi edukasi
      </h2>
      <p className="muted">
        Materi disimpan di dua folder Google Drive Puskesmas: <b>Media cetak</b> (poster, flyer, PDF) dan <b>Video</b>.
        Halaman media publik menampilkan isi kedua folder itu.
      </p>

      <div className="card">
        <h3 className="ct">1. Hubungkan folder Drive</h3>
        <p className="muted">Atur kedua folder ke &quot;Siapa saja yang memiliki link: Pelihat&quot;, lalu tempel link-nya.</p>
        <div className="formgrid">
          <div>
            <label htmlFor="drive-cetak">Link folder Media cetak</label>
            <input
              id="drive-cetak"
              placeholder="drive.google.com/drive/folders/..."
              value={cetakInput}
              onChange={event => setCetakInput(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="drive-video">Link folder Video</label>
            <input
              id="drive-video"
              placeholder="drive.google.com/drive/folders/..."
              value={videoInput}
              onChange={event => setVideoInput(event.target.value)}
            />
          </div>
        </div>
        <div className="actions">
          <button className="btn" type="button" onClick={applyFolders}>
            Tampilkan di halaman media
          </button>
        </div>
        {folderFeedback && (
          <p className={folderFeedback.tone === 'ok' ? 'ok-t' : 'bad-t'} role="status">
            {folderFeedback.text}
          </p>
        )}
      </div>

      <form className="card upload-card" onSubmit={handleUpload}>
        <h3 className="ct">2. Upload materi dari sini</h3>
        <p className="muted">
          File dikirim ke folder Drive yang dipilih. Cocok untuk poster, flyer, dan PDF sampai 8 MB. Video besar
          sebaiknya diunggah langsung ke Drive.
        </p>
        <div className="formgrid">
          <div>
            <label htmlFor="upload-category">Folder tujuan</label>
            <select id="upload-category" name="category" defaultValue="cetak">
              <option value="cetak">Media cetak</option>
              <option value="video">Video</option>
            </select>
          </div>
          <div>
            <label htmlFor="upload-title">Judul (opsional)</label>
            <input id="upload-title" name="title" placeholder="Poster - Cek Tekanan Darah" />
          </div>
          <div>
            <label htmlFor="upload-file">File</label>
            <input id="upload-file" name="file" type="file" accept="image/*,.pdf,video/*" />
          </div>
          <div>
            <label htmlFor="upload-token">Kode akses petugas</label>
            <input id="upload-token" name="token" type="password" autoComplete="off" />
          </div>
        </div>
        <div className="actions">
          <button className="btn" type="submit" disabled={isUploading}>
            <Upload size={16} aria-hidden="true" />
            {isUploading ? 'Mengunggah…' : 'Upload ke Drive'}
          </button>
        </div>
        {uploadFeedback && (
          <p
            className={uploadFeedback.tone === 'ok' ? 'ok-t' : uploadFeedback.tone === 'bad' ? 'bad-t' : 'muted'}
            role="status"
          >
            {uploadFeedback.text}
          </p>
        )}
      </form>

      <a className="btn secondary content-link" href="#media">
        Lihat halaman media publik
      </a>
    </section>
  )
}
