export type MediaType = 'interactive_video' | 'video' | 'poster'

export type MediaCategory = 'Senam' | 'Diet Garam' | 'Cek Tensi' | 'Obat'

export interface MediaCheckpoint {
  id: string
  timestamp_seconds: number
  label?: string
  question: string
  options: string[]
  correct_index: number
  feedback: string
}

export interface MediaItem {
  id: string
  title: string
  type: MediaType
  category: MediaCategory | string
  media_url: string
  thumbnail_url: string | null
  duration: string | null
  checkpoints: MediaCheckpoint[]
  is_featured: boolean
  is_published: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

const SEED_TIMESTAMP = '2026-12-01T08:00:00.000Z'

export const FALLBACK_MEDIA_ITEMS: MediaItem[] = [
  {
    id: 'seed-interactive-01',
    title: 'Kendalikan Hipertensi & Takaran Garam',
    type: 'interactive_video',
    category: 'Diet Garam',
    media_url: 'kHY8paJcJo4',
    thumbnail_url: 'https://img.youtube.com/vi/kHY8paJcJo4/hqdefault.jpg',
    duration: '02:45',
    checkpoints: [
      {
        id: 'cp-1',
        timestamp_seconds: 35,
        label: 'Cek Pemahaman',
        question: 'Berapa batas aman konsumsi garam harian menurut Kemenkes RI?',
        options: [
          'Maksimal 1 sendok teh (2.000 mg natrium)',
          'Bebas asal tidak terasa pusing',
          'Maksimal 3 sendok makan per hari',
        ],
        correct_index: 0,
        feedback: 'Tepat! Batas aman garam adalah 1 sendok teh/hari termasuk garam tersembunyi.',
      },
      {
        id: 'cp-2',
        timestamp_seconds: 75,
        label: 'Mitos / Fakta',
        question: 'Jika tensi sudah normal, apakah obat darah tinggi boleh langsung dihentikan?',
        options: [
          'Boleh langsung berhenti sendiri',
          'Tidak, harus konsultasi dokter Puskesmas',
        ],
        correct_index: 1,
        feedback: 'Benar! Obat tetap diminum teratur sesuai petunjuk dokter agar tensi tidak melonjak.',
      },
    ],
    is_featured: true,
    is_published: true,
    sort_order: 1,
    created_at: SEED_TIMESTAMP,
    updated_at: SEED_TIMESTAMP,
  },
  {
    id: 'seed-video-01',
    title: 'Kenali Hipertensi Tanpa Gejala (Silent Killer)',
    type: 'video',
    category: 'Cek Tensi',
    media_url: 'kHY8paJcJo4',
    thumbnail_url: 'https://img.youtube.com/vi/kHY8paJcJo4/hqdefault.jpg',
    duration: '02:45',
    checkpoints: [],
    is_featured: false,
    is_published: true,
    sort_order: 2,
    created_at: SEED_TIMESTAMP,
    updated_at: SEED_TIMESTAMP,
  },
  {
    id: 'seed-video-02',
    title: 'Panduan Cek Tensi & Minum Obat Teratur',
    type: 'video',
    category: 'Obat',
    media_url: 'kHY8paJcJo4',
    thumbnail_url: 'https://img.youtube.com/vi/kHY8paJcJo4/hqdefault.jpg',
    duration: '02:45',
    checkpoints: [],
    is_featured: false,
    is_published: true,
    sort_order: 3,
    created_at: SEED_TIMESTAMP,
    updated_at: SEED_TIMESTAMP,
  },
  {
    id: 'seed-poster-01',
    title: 'Takaran Garam Aman: Maks. 1 Sdt/Hari',
    type: 'poster',
    category: 'Diet Garam',
    media_url: '/posters/poster-garam-1sdt.svg',
    thumbnail_url: '/posters/poster-garam-1sdt.svg',
    duration: null,
    checkpoints: [],
    is_featured: false,
    is_published: true,
    sort_order: 4,
    created_at: SEED_TIMESTAMP,
    updated_at: SEED_TIMESTAMP,
  },
  {
    id: 'seed-poster-02',
    title: 'Panduan Baca Angka Tensi Kemenkes RI',
    type: 'poster',
    category: 'Cek Tensi',
    media_url: '/posters/poster-baca-tensi.svg',
    thumbnail_url: '/posters/poster-baca-tensi.svg',
    duration: null,
    checkpoints: [],
    is_featured: false,
    is_published: true,
    sort_order: 5,
    created_at: SEED_TIMESTAMP,
    updated_at: SEED_TIMESTAMP,
  },
  {
    id: 'seed-poster-03',
    title: '6 Langkah CERDIK Kendalikan Hipertensi',
    type: 'poster',
    category: 'Senam',
    media_url: '/posters/poster-cerdik.svg',
    thumbnail_url: '/posters/poster-cerdik.svg',
    duration: null,
    checkpoints: [],
    is_featured: false,
    is_published: true,
    sort_order: 6,
    created_at: SEED_TIMESTAMP,
    updated_at: SEED_TIMESTAMP,
  },
  {
    id: 'seed-poster-04',
    title: 'Mitos vs Fakta Obat Hipertensi & Ginjal',
    type: 'poster',
    category: 'Obat',
    media_url: '/posters/poster-obat-ginjal.svg',
    thumbnail_url: '/posters/poster-obat-ginjal.svg',
    duration: null,
    checkpoints: [],
    is_featured: false,
    is_published: true,
    sort_order: 7,
    created_at: SEED_TIMESTAMP,
    updated_at: SEED_TIMESTAMP,
  },
]
