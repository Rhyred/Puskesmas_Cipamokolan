import { buildWhatsAppUrl } from '../data/clinic'

export const SYSTOLIC_MIN = 50
export const SYSTOLIC_MAX = 300
export const DIASTOLIC_MIN = 30
export const DIASTOLIC_MAX = 200

export type BloodPressureLevel = 'stage3' | 'stage2' | 'stage1' | 'high-normal' | 'normal' | 'optimal'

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
  stage3: {
    level: 'stage3',
    label: 'Hipertensi Tahap 3',
    summary:
      'Tekanan darah berada pada tingkat sangat tinggi dan berisiko membahayakan organ penting seperti jantung, otak, dan ginjal.',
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
    label: 'Hipertensi Tahap 2',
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
    label: 'Hipertensi Tahap 1',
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
  'high-normal': {
    level: 'high-normal',
    label: 'Normal tinggi',
    summary:
      'Tekanan darah berada di atas rentang normal. Mulai jaga pola makan dan gaya hidup serta pantau secara berkala.',
    advice: 'Terapkan pola hidup CERDIK dan batasi makanan asin atau gorengan.',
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
      'Tekanan darah berada dalam rentang normal. Teruskan kebiasaan baik agar kondisi pembuluh darah tetap terjaga.',
    advice: 'Pertahankan gaya hidup sehat dan cek tensi berkala minimal 1 bulan sekali.',
    steps: [
      'Tetap batasi garam secukupnya serta perbanyak sayur dan buah setiap hari.',
      'Pertahankan tidur cukup, kelola stres, dan aktif bergerak minimal 30 menit per hari.',
      'Lakukan pemeriksaan tekanan darah secara berkala minimal sebulan sekali.',
    ],
    isEmergency: false,
  },
  optimal: {
    level: 'optimal',
    label: 'Optimal',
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

/** Classifies blood pressure using both readings and always picks the higher-risk tier. */
export function classifyBloodPressure(
  systolic: number,
  diastolic: number,
  hasSevereSymptoms: boolean,
): BloodPressureClassification {
  let level: BloodPressureLevel
  if (systolic >= 180 || diastolic >= 110 || hasSevereSymptoms) {
    level = 'stage3'
  } else if (systolic >= 160 || diastolic >= 100) {
    level = 'stage2'
  } else if (systolic >= 140 || diastolic >= 90) {
    level = 'stage1'
  } else if (systolic >= 130 || diastolic >= 85) {
    level = 'high-normal'
  } else if (systolic >= 120 || diastolic >= 80) {
    level = 'normal'
  } else {
    level = 'optimal'
  }

  const base = CLASSIFICATION_DETAILS[level]
  const triggeredOnlyBySymptoms = level === 'stage3' && systolic < 180 && diastolic < 110 && hasSevereSymptoms

  return {
    ...base,
    summary: triggeredOnlyBySymptoms
      ? 'Anda melaporkan keluhan berat (pusing berat, nyeri dada, sesak napas, atau pandangan kabur). Kondisi ini memerlukan pemeriksaan darurat segera meskipun angka tensi belum mencapai sistolik 180 atau diastolik 110 mmHg.'
      : base.summary,
    hasLowReadingNote: level === 'optimal' && (systolic < 90 || diastolic < 60),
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
