import { buildWhatsAppUrl } from '../data/clinic'

export const SYSTOLIC_MIN = 50
export const SYSTOLIC_MAX = 300
export const DIASTOLIC_MIN = 30
export const DIASTOLIC_MAX = 200

export type BloodPressureLevel = 'crisis' | 'stage2' | 'stage1' | 'prehypertension' | 'normal'

export interface BloodPressureClassification {
  level: BloodPressureLevel
  label: string
  summary: string
  advice: string
  steps: string[]
  isEmergency: boolean
  hasLowReadingNote: boolean
}

export interface ValidationErrors {
  systolic?: string
  diastolic?: string
}

export type ValidationResult =
  | { ok: true; systolic: number; diastolic: number }
  | { ok: false; errors: ValidationErrors }

const CLASSIFICATION_DETAILS: Record<BloodPressureLevel, Omit<BloodPressureClassification, 'hasLowReadingNote'>> = {
  crisis: {
    level: 'crisis',
    label: 'Krisis Hipertensi (Bahaya)',
    summary:
      'Tekanan darah berada pada tingkat sangat tinggi atau disertai keluhan berat yang berisiko membahayakan organ penting seperti jantung, otak, dan ginjal.',
    advice: 'Segera ke IGD atau Puskesmas terdekat sekarang juga.',
    steps: [
      'Jangan menunggu keluhan mereda sendiri atau menunda ke fasilitas kesehatan.',
      'Duduk atau berbaring dengan tenang sambil meminta bantuan keluarga mendampingi ke IGD.',
      'Jangan minum obat tambahan di luar anjuran dokter tanpa pemeriksaan petugas medis.',
    ],
    isEmergency: true,
  },
  stage2: {
    level: 'stage2',
    label: 'Hipertensi Tingkat 2',
    summary:
      'Tekanan darah tergolong tinggi dan memerlukan penanganan serta evaluasi dokter secara teratur agar tidak menimbulkan komplikasi.',
    advice: 'Segera periksa ke dokter Puskesmas untuk evaluasi dan pengobatan rutin.',
    steps: [
      'Kunjungi Puskesmas pada jam pelayanan untuk pemeriksaan ulang dan rencana terapi.',
      'Jika sudah mendapat obat darah tinggi, minumlah secara teratur sesuai aturan dokter.',
      'Batasi garam, makanan asin, gorengan, dan hindari aktivitas berat mendadak.',
    ],
    isEmergency: false,
  },
  stage1: {
    level: 'stage1',
    label: 'Hipertensi Tingkat 1',
    summary:
      'Tekanan darah sudah melewati batas normal. Kondisi ini sering tidak terasa, namun perlu dikendalikan sejak dini.',
    advice: 'Konsultasikan ke Puskesmas, kurangi garam (maks. 1 sdt/hari), dan rutin kontrol.',
    steps: [
      'Jadwalkan konsultasi ke Puskesmas atau posbindu untuk pemantauan tekanan darah.',
      'Kurangi garam harian maksimal 1 sendok teh (termasuk penyedap, ikan asin, dan kerupuk).',
      'Lakukan aktivitas fisik ringan secara rutin seperti jalan kaki 30 menit sehari.',
    ],
    isEmergency: false,
  },
  prehypertension: {
    level: 'prehypertension',
    label: 'Pra-Hipertensi (Waspada)',
    summary:
      'Tekanan darah mulai mendekati batas tinggi. Ini adalah sinyal awal agar Anda mulai menjaga pola makan dan gaya hidup.',
    advice: 'Mulai terapkan pola hidup CERDIK dan batasi makanan asin/gorengan.',
    steps: [
      'Terapkan pola hidup CERDIK: Cek kesehatan rutin, Enyahkan asap rokok, Rajin aktivitas fisik, Diet seimbang, Istirahat cukup, Kelola stres.',
      'Kurangi makanan tinggi garam, santan kental, gorengan, dan minuman manis.',
      'Periksa ulang tekanan darah dalam 2–4 minggu ke depan atau saat kegiatan Posyandu/Puskesmas.',
    ],
    isEmergency: false,
  },
  normal: {
    level: 'normal',
    label: 'Normal',
    summary:
      'Tekanan darah Anda berada dalam rentang sehat. Teruskan kebiasaan baik agar kondisi pembuluh darah tetap terjaga.',
    advice: 'Pertahankan gaya hidup sehat dan cek tensi berkala minimal 1 bulan sekali.',
    steps: [
      'Tetap batasi garam secukupnya serta perbanyak sayur dan buah setiap hari.',
      'Pertahankan tidur cukup, kelola stres, dan aktif bergerak minimal 30 menit per hari.',
      'Lakukan pemeriksaan tekanan darah secara berkala minimal sebulan sekali.',
    ],
    isEmergency: false,
  },
}

/** Validates numeric systolic (50–300) and diastolic (30–200) inputs in mmHg. */
export function validateBloodPressureInput(systolicRaw: string, diastolicRaw: string): ValidationResult {
  const errors: ValidationErrors = {}
  const sysTrim = systolicRaw.trim()
  const diaTrim = diastolicRaw.trim()
  const systolic = Number(sysTrim)
  const diastolic = Number(diaTrim)

  if (!sysTrim || !Number.isFinite(systolic) || !Number.isInteger(systolic)) {
    errors.systolic = `Masukkan angka bulat sistolik (${SYSTOLIC_MIN}–${SYSTOLIC_MAX} mmHg).`
  } else if (systolic < SYSTOLIC_MIN || systolic > SYSTOLIC_MAX) {
    errors.systolic = `Angka sistolik harus antara ${SYSTOLIC_MIN} sampai ${SYSTOLIC_MAX} mmHg.`
  }

  if (!diaTrim || !Number.isFinite(diastolic) || !Number.isInteger(diastolic)) {
    errors.diastolic = `Masukkan angka bulat diastolik (${DIASTOLIC_MIN}–${DIASTOLIC_MAX} mmHg).`
  } else if (diastolic < DIASTOLIC_MIN || diastolic > DIASTOLIC_MAX) {
    errors.diastolic = `Angka diastolik harus antara ${DIASTOLIC_MIN} sampai ${DIASTOLIC_MAX} mmHg.`
  }

  if (errors.systolic || errors.diastolic) {
    return { ok: false, errors }
  }

  return { ok: true, systolic, diastolic }
}

/** Classifies blood pressure per Kemenkes RI / JNC-8, always picking the highest-risk tier. */
export function classifyBloodPressure(
  systolic: number,
  diastolic: number,
  hasSevereSymptoms: boolean,
): BloodPressureClassification {
  let level: BloodPressureLevel
  if (systolic >= 180 || diastolic >= 120 || hasSevereSymptoms) {
    level = 'crisis'
  } else if (systolic >= 160 || diastolic >= 100) {
    level = 'stage2'
  } else if (systolic >= 140 || diastolic >= 90) {
    level = 'stage1'
  } else if (systolic >= 120 || diastolic >= 80) {
    level = 'prehypertension'
  } else {
    level = 'normal'
  }

  const base = CLASSIFICATION_DETAILS[level]
  const triggeredOnlyBySymptoms = level === 'crisis' && systolic < 180 && diastolic < 120 && hasSevereSymptoms

  return {
    ...base,
    summary: triggeredOnlyBySymptoms
      ? 'Anda melaporkan keluhan berat (pusing berat, nyeri dada, sesak napas, atau pandangan kabur). Kondisi ini memerlukan pemeriksaan darurat segera meskipun angka tensi tidak di atas 180/120 mmHg.'
      : base.summary,
    hasLowReadingNote: level === 'normal' && (systolic < 90 || diastolic < 60),
  }
}

export interface SharePayload {
  systolic: number
  diastolic: number
  hasSevereSymptoms: boolean
  classification: BloodPressureClassification
  checkedDateLabel: string
}

/** Builds a `https://wa.me/?text=...` link so the patient can pick any family/kader contact. */
export function buildBloodPressureShareUrl({
  systolic,
  diastolic,
  hasSevereSymptoms,
  classification,
  checkedDateLabel,
}: SharePayload): string {
  const symptomLine = hasSevereSymptoms
    ? '\nGejala penyerta: Ada keluhan berat (pusing berat/nyeri dada/sesak/pandangan kabur)'
    : ''
  const message =
    `Halo, ini hasil cek tekanan darah saya melalui *GARAM-ASIK* (${checkedDateLabel}):` +
    `\n• Tekanan darah: ${systolic}/${diastolic} mmHg` +
    `\n• Status: ${classification.label}${symptomLine}` +
    `\n• Saran: ${classification.advice}` +
    `\n\nGARAM-ASIK (Gerakan Ramah Edukasi & Aksi Kendalikan Hipertensi) — Puskesmas Cipamokolan.`

  return buildWhatsAppUrl(message, '')
}
