export const NAV_ITEMS = [
  { id: 'home', label: 'Beranda' },
  { id: 'education', label: 'Edukasi' },
  { id: 'ngaliwet', label: 'Ngaliwet Sehat' },
  { id: 'media', label: 'Media' },
  { id: 'quiz', label: 'Kuis' },
  { id: 'layanan', label: 'Jadwal & Kontak' },
  { id: 'faq', label: 'Tanya Jawab' },
  { id: 'admin', label: 'Petugas' },
] as const

export type PageId = (typeof NAV_ITEMS)[number]['id']

export function isPageId(value: string): value is PageId {
  return NAV_ITEMS.some(item => item.id === value)
}
