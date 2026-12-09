import { FALLBACK_MEDIA_ITEMS, type MediaCheckpoint, type MediaItem, type MediaType } from '../data/mediaSeed'
import { supabase } from '../lib/supabase'
import { getYouTubeThumbnailUrl } from '../lib/youtube'

const MEDIA_TABLE = 'media_items'
const POSTER_BUCKET = 'garam-asik-media'

export interface MediaFetchResult {
  items: MediaItem[]
  source: 'supabase' | 'fallback'
  error?: string
}

export interface CreateMediaPayload {
  title: string
  type: MediaType
  category: string
  media_url: string
  thumbnail_url?: string | null
  duration?: string | null
  checkpoints?: MediaCheckpoint[]
  is_featured?: boolean
  is_published?: boolean
  sort_order?: number
}

export type UpdateMediaPayload = Partial<CreateMediaPayload>

function normalizeMediaItem(row: MediaItem): MediaItem {
  const isVideo = row.type === 'video' || row.type === 'interactive_video'
  const autoThumbnail = !row.thumbnail_url && isVideo ? getYouTubeThumbnailUrl(row.media_url) : row.thumbnail_url
  return {
    ...row,
    thumbnail_url: autoThumbnail || null,
    checkpoints: Array.isArray(row.checkpoints) ? row.checkpoints : [],
  }
}

export async function getPublishedMedia(): Promise<MediaFetchResult> {
  if (!supabase) {
    return { items: FALLBACK_MEDIA_ITEMS, source: 'fallback' }
  }

  try {
    const { data, error } = await supabase
      .from(MEDIA_TABLE)
      .select('*')
      .eq('is_published', true)
      .order('is_featured', { ascending: false })
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })

    if (error || !data) {
      return {
        items: FALLBACK_MEDIA_ITEMS,
        source: 'fallback',
        error: error?.message ?? 'Gagal memuat data Supabase.',
      }
    }

    const items = (data as MediaItem[]).map(normalizeMediaItem)
    return {
      items: items.length > 0 ? items : FALLBACK_MEDIA_ITEMS,
      source: items.length > 0 ? 'supabase' : 'fallback',
    }
  } catch (err) {
    return {
      items: FALLBACK_MEDIA_ITEMS,
      source: 'fallback',
      error: err instanceof Error ? err.message : 'Koneksi Supabase tidak tersedia.',
    }
  }
}

export async function getAllMediaForAdmin(): Promise<MediaFetchResult> {
  if (!supabase) {
    return { items: FALLBACK_MEDIA_ITEMS, source: 'fallback' }
  }

  try {
    const { data, error } = await supabase
      .from(MEDIA_TABLE)
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })

    if (error || !data) {
      return {
        items: FALLBACK_MEDIA_ITEMS,
        source: 'fallback',
        error: error?.message ?? 'Gagal memuat daftar admin.',
      }
    }

    return { items: (data as MediaItem[]).map(normalizeMediaItem), source: 'supabase' }
  } catch (err) {
    return {
      items: FALLBACK_MEDIA_ITEMS,
      source: 'fallback',
      error: err instanceof Error ? err.message : 'Koneksi Supabase gagal.',
    }
  }
}

export async function createMediaItem(payload: CreateMediaPayload): Promise<MediaItem> {
  if (!supabase) {
    throw new Error('Supabase belum dikonfigurasi (.env VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY).')
  }

  const isVideo = payload.type === 'video' || payload.type === 'interactive_video'
  const resolvedThumb = payload.thumbnail_url?.trim() || (isVideo ? getYouTubeThumbnailUrl(payload.media_url) : null)

  const { data, error } = await supabase
    .from(MEDIA_TABLE)
    .insert({
      title: payload.title.trim().slice(0, 60),
      type: payload.type,
      category: payload.category,
      media_url: payload.media_url.trim(),
      thumbnail_url: resolvedThumb || null,
      duration: payload.duration?.trim() || null,
      checkpoints: payload.checkpoints ?? [],
      is_featured: payload.is_featured ?? false,
      is_published: payload.is_published ?? true,
      sort_order: payload.sort_order ?? 0,
    })
    .select()
    .single()

  if (error || !data) {
    throw new Error(error?.message ?? 'Gagal menyimpan item media baru.')
  }

  return normalizeMediaItem(data as MediaItem)
}

export async function updateMediaItem(id: string, patch: UpdateMediaPayload): Promise<MediaItem> {
  if (!supabase) {
    throw new Error('Supabase belum dikonfigurasi.')
  }

  const nextPatch: UpdateMediaPayload = { ...patch }
  if (typeof nextPatch.title === 'string') {
    nextPatch.title = nextPatch.title.trim().slice(0, 60)
  }
  if (nextPatch.media_url && !nextPatch.thumbnail_url && nextPatch.type !== 'poster') {
    nextPatch.thumbnail_url = getYouTubeThumbnailUrl(nextPatch.media_url) || null
  }

  const { data, error } = await supabase
    .from(MEDIA_TABLE)
    .update(nextPatch)
    .eq('id', id)
    .select()
    .single()

  if (error || !data) {
    throw new Error(error?.message ?? 'Gagal memperbarui item media.')
  }

  return normalizeMediaItem(data as MediaItem)
}

export async function deleteMediaItem(id: string): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase belum dikonfigurasi.')
  }

  const { error } = await supabase.from(MEDIA_TABLE).delete().eq('id', id)
  if (error) {
    throw new Error(error.message)
  }
}

export async function uploadPosterFile(file: File): Promise<string> {
  if (!supabase) {
    throw new Error('Supabase Storage belum dikonfigurasi.')
  }

  const safeName = file.name.replace(/[^A-Za-z0-9._-]/g, '-').toLowerCase()
  const path = `posters/${Date.now()}-${safeName}`

  const { error } = await supabase.storage.from(POSTER_BUCKET).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  })

  if (error) {
    throw new Error(error.message)
  }

  const { data } = supabase.storage.from(POSTER_BUCKET).getPublicUrl(path)
  return data.publicUrl
}
