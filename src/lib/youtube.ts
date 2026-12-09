const BARE_YT_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/

/** Extracts an 11-character YouTube video ID from standard URLs, Shorts, Embeds, or bare IDs. */
export function extractYouTubeId(input: string): string {
  const value = input.trim()
  if (BARE_YT_ID_PATTERN.test(value)) return value

  const patterns = [
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /[?&]v=([A-Za-z0-9_-]{11})/,
    /youtube\.com\/embed\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/,
  ]
  for (const pattern of patterns) {
    const match = value.match(pattern)
    if (match) return match[1]
  }
  return ''
}

export function getYouTubeThumbnailUrl(mediaUrl: string): string {
  const id = extractYouTubeId(mediaUrl)
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : ''
}

export function getYouTubeWatchUrl(mediaUrl: string): string {
  const id = extractYouTubeId(mediaUrl)
  return id ? `https://youtu.be/${id}` : mediaUrl
}

export function formatTimestamp(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}
