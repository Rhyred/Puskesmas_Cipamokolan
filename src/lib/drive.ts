export type FolderKind = 'cetak' | 'video'
export type DriveFolders = Record<FolderKind, string>

export const FOLDER_LABEL: Record<FolderKind, string> = {
  cetak: 'Media cetak',
  video: 'Video',
}

export const DEFAULT_DRIVE_FOLDERS: DriveFolders = {
  cetak: '1s9ojHnHu7diLAzRUL3XKMn8S1xSgUPD6',
  video: '1R4jGXe9HFTtFFXwHMAd5-18ic8owChyS',
}

export const UPLOAD_ENDPOINT =
  'https://script.google.com/macros/s/AKfycbzxvJe86hAuuvTmEQarl09BFMZc4K4YCeFyXWRcSGmuVFuyQV6PzdmYGA__GtejyzNkVQ/exec'

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024

const BARE_FOLDER_ID_PATTERN = /^[A-Za-z0-9_-]{15,}$/

/** Accepts a full Drive folder link, an `?id=` link, or a bare folder ID. Returns '' when unrecognized. */
export function extractDriveFolderId(input: string): string {
  const value = input.trim()
  const match = value.match(/folders\/([A-Za-z0-9_-]+)/) ?? value.match(/[?&]id=([A-Za-z0-9_-]+)/)
  if (match) return match[1]
  return BARE_FOLDER_ID_PATTERN.test(value) ? value : ''
}

export function driveEmbedUrl(folderId: string): string {
  return `https://drive.google.com/embeddedfolderview?id=${folderId}#grid`
}

export function driveFolderUrl(folderId: string): string {
  return `https://drive.google.com/drive/folders/${folderId}`
}
