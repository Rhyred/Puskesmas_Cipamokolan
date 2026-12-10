import { Activity, HeartPulse, Pill, ShieldCheck, Utensils, type LucideIcon } from 'lucide-react'
import type { BloodPressureLevel } from '../lib/bloodPressure'

export type TextScale = 'sm' | 'md' | 'lg'

export interface HeroStat {
  value: string
  label: string
  detail: string
}

export const HERO_KEY_NUMBERS: HeroStat[] = [
  {
    value: '< 120/80 mmHg',
    label: 'Tensi Normal',
    detail: 'Target aman bagi orang dewasa sehat saat beristirahat.',
  },
  {
    value: 'Maks. 1 Sdt/Hari',
    label: 'Batas Garam Harian',
    detail: 'Setara 2.000 mg natrium termasuk bumbu & makanan kemasan.',
  },
  {
    value: '1x Sebulan',
    label: 'Cek Tensi Rutin',
    detail: 'Periksa berkala di Puskesmas atau Posbindu meski tanpa keluhan.',
  },
]

export type CoreTopicId = 'silent-killer' | 'read-bp' | 'dash-diet' | 'cerdik' | 'medication'

export interface BpGuideRow {
  level: BloodPressureLevel
  category: string
  systolic: string
  diastolic: string
  action: string
}

export const BP_GUIDE_ROWS: BpGuideRow[] = [
  {
    level: 'optimal',
    category: 'Optimal',
    systolic: '< 120 mmHg',
    diastolic: '< 80 mmHg',
    action: 'Pertahankan pola hidup sehat dan cek tensi minimal 1 bulan sekali.',
  },
  {
    level: 'normal',
    category: 'Normal',
    systolic: '120 – 129 mmHg',
    diastolic: '80 – 84 mmHg',
    action: 'Pertahankan pola hidup sehat dan cek tensi secara berkala.',
  },
  {
    level: 'high-normal',
    category: 'Normal tinggi',
    systolic: '130 – 139 mmHg',
    diastolic: '85 – 89 mmHg',
    action: 'Terapkan pola hidup CERDIK dan pantau tekanan darah secara berkala.',
  },
  {
    level: 'stage1',
    category: 'Hipertensi tahap 1',
    systolic: '140 – 159 mmHg',
    diastolic: '90 – 99 mmHg',
    action: 'Konsultasikan ke Puskesmas, batasi garam maks. 1 sdt/hari, dan rutin kontrol.',
  },
  {
    level: 'stage2',
    category: 'Hipertensi tahap 2',
    systolic: '160 – 179 mmHg',
    diastolic: '100 – 109 mmHg',
    action: 'Segera periksa ke dokter Puskesmas untuk evaluasi dan pengobatan rutin.',
  },
  {
    level: 'stage3',
    category: 'Hipertensi tahap 3',
    systolic: '≥ 180 mmHg',
    diastolic: '≥ 110 mmHg',
    action: 'Segera ke IGD atau Puskesmas terdekat sekarang juga.',
  },
]

export const DANGER_SIGNS = [
  'Nyeri dada terasa seperti ditekan atau menjalar ke lengan/punggung',
  'Sesak napas berat secara tiba-tiba',
  'Pusing berputar hebat, bicara pelo, atau kelemahan mendadak di satu sisi wajah/tubuh',
  'Pandangan mendadak kabur atau penurunan kesadaran',
]

export interface DashItem {
  limit: string
  prefer: string
}

export const DASH_COMPARISON: DashItem[] = [
  {
    limit: 'Ikan asin, telur asin, daging olahan (sosis, kornet, bakso kemasan)',
    prefer: 'Ikan segar (tongkol, nila, lele), telur rebus, tahu, dan tempe',
  },
  {
    limit: 'Mie instan, kerupuk gurih, camilan kemasan tinggi MSG/natrium',
    prefer: 'Buah kaya kalium seperti pisang, jeruk, pepaya, dan alpukat',
  },
  {
    limit: 'Kecap asin berlebih, saus botolan, kaldu bubuk dalam jumlah banyak',
    prefer: 'Bumbu dapur segar: bawang putih, kunyit, serai, jahe, daun salam, jeruk limau',
  },
  {
    limit: 'Sayur bersantan kental berulang & gorengan berminyak tinggi',
    prefer: 'Sayuran hijau & lalapan segar (bayam, buncis, timun, labu siam, tomat)',
  },
]

export interface CerdikStep {
  letter: string
  title: string
  description: string
}

export const CERDIK_STEPS: CerdikStep[] = [
  {
    letter: 'C',
    title: 'Cek kesehatan secara rutin',
    description: 'Ukur tekanan darah, lingkar perut, gula darah, dan kolesterol secara berkala.',
  },
  {
    letter: 'E',
    title: 'Enyahkan asap rokok',
    description: 'Berhenti merokok dan hindari paparan asap rokok orang lain karena merusak pembuluh darah.',
  },
  {
    letter: 'R',
    title: 'Rajin aktivitas fisik',
    description: 'Bergerak aktif minimal 30 menit sehari seperti jalan santai, senam hipertensi, atau berkebun.',
  },
  {
    letter: 'D',
    title: 'Diet seimbang',
    description: 'Batasi garam maksimal 1 sendok teh per hari, perbanyak sayur, buah, dan air putih.',
  },
  {
    letter: 'I',
    title: 'Istirahat cukup',
    description: 'Tidur teratur 7–8 jam setiap malam agar tekanan darah dan jantung beristirahat optimal.',
  },
  {
    letter: 'K',
    title: 'Kelola stres',
    description: 'Lakukan relaksasi, ibadah, hobi ringan, atau berbagi cerita bersama keluarga agar pikiran tenang.',
  },
]

export interface CoreEducationTopic {
  id: CoreTopicId
  tabLabel: string
  title: string
  subtitle: string
  icon: LucideIcon
  paragraphs: string[]
  highlights: string[]
  callout?: { label: string; text: string }
  ttsText: string
}

export const CORE_EDUCATION_TOPICS: CoreEducationTopic[] = [
  {
    id: 'silent-killer',
    tabLabel: 'Kenali Hipertensi',
    title: 'Kenali Hipertensi ("Silent Killer")',
    subtitle: 'Mengapa tekanan darah tinggi sering tidak bergejala namun berbahaya jika dibiarkan.',
    icon: HeartPulse,
    paragraphs: [
      'Hipertensi atau tekanan darah tinggi sering disebut "Silent Killer" (pembunuh senyap) karena kebanyakan penderitanya tidak merasakan keluhan apa pun. Seseorang bisa tetap terlihat bugar meski tekanan darahnya sedang tinggi.',
      'Jika dibiarkan bertahun-tahun tanpa pengendalian, tekanan yang terlalu kuat di dalam pembuluh darah dapat merusak organ vital secara perlahan.',
    ],
    highlights: [
      'Otak: berisiko menyebabkan pembuluh darah pecah atau tersumbat sehingga memicu stroke.',
      'Jantung: jantung bekerja terlalu keras hingga menyebabkan pembengkakan jantung atau serangan jantung.',
      'Ginjal: pembuluh darah halus di ginjal rusak sehingga memicu gagal ginjal kronis.',
      'Mata: dapat merusak pembuluh darah retina dan mengganggu penglihatan.',
    ],
    callout: {
      label: 'Ingat selalu:',
      text: 'Jangan menunggu pusing atau tengkuk pegal untuk memeriksa tensi. Pemeriksaan rutin adalah cara paling pasti untuk mengetahuinya.',
    },
    ttsText:
      'Kenali Hipertensi sebagai Silent Killer. Hipertensi atau tekanan darah tinggi sering tidak menimbulkan gejala apa pun, sehingga penderitanya sering merasa sehat. Namun, jika dibiarkan tanpa pengendalian, tekanan darah tinggi dapat merusak organ penting dan memicu komplikasi seperti stroke, serangan jantung, gagal ginjal, dan gangguan penglihatan. Oleh karena itu, jangan menunggu pusing untuk memeriksa tekanan darah Anda secara rutin di Puskesmas.',
  },
  {
    id: 'read-bp',
    tabLabel: 'Baca Angka Tensi',
    title: 'Panduan Membaca Angka Tensi',
    subtitle: 'Memahami arti angka atas (Sistolik), angka bawah (Diastolik), dan tanda bahaya darurat.',
    icon: Activity,
    paragraphs: [
      'Hasil tensimeter selalu terdiri dari dua angka, misalnya 120/80 mmHg. Angka atas disebut Sistolik (tekanan saat jantung memompa darah), sedangkan angka bawah disebut Diastolik (tekanan saat jantung beristirahat di antara detak).',
      'Hipertensi atau tekanan darah tinggi adalah kondisi ketika tekanan darah mencapai 140/90 mmHg atau lebih. Kondisi ini sering disebut silent killer karena dapat terjadi tanpa gejala, tetapi berisiko menyebabkan penyakit jantung, stroke, dan gangguan ginjal.',
      'Jika angka Sistolik dan Diastolik masuk ke kategori berbeda, penilaian selalu mengikuti kategori yang paling tinggi atau paling berisiko.',
    ],
    highlights: DANGER_SIGNS,
    callout: {
      label: 'Kapan harus segera ke IGD / Puskesmas?',
      text: 'Segera cari pertolongan medis jika sistolik mencapai 180 mmHg atau diastolik mencapai 110 mmHg, atau jika disertai nyeri dada, sesak napas, pusing hebat, bicara pelo, maupun pandangan kabur.',
    },
    ttsText:
      'Panduan membaca angka tensi. Hasil pengukuran tekanan darah memiliki dua angka. Angka atas adalah sistolik saat jantung memompa, dan angka bawah adalah diastolik saat jantung beristirahat. Optimal adalah di bawah 120 per 80. Normal adalah 120 sampai 129 per 80 sampai 84. Normal tinggi adalah 130 sampai 139 per 85 sampai 89. Hipertensi tahap 1 adalah 140 sampai 159 per 90 sampai 99. Hipertensi tahap 2 adalah 160 sampai 179 per 100 sampai 109. Hipertensi tahap 3 adalah 180 atau lebih per 110 atau lebih. Jika kedua angka berada di kategori berbeda, ikuti kategori yang lebih tinggi.',
  },
  {
    id: 'dash-diet',
    tabLabel: 'Diet & Garam',
    title: 'Diet Rendah Garam & Pola DASH',
    subtitle: 'Takaran aman garam harian, cara membaca label kemasan, serta pilihan lauk sehat.',
    icon: Utensils,
    paragraphs: [
      'Kementerian Kesehatan menganjurkan batas aman konsumsi garam maksimal 1 sendok teh per hari (sekitar 5 gram garam atau 2.000 mg natrium). Batas ini sudah mencakup garam tersembunyi dari bumbu, kecap, penyedap, dan makanan kemasan.',
      'Cara membaca label kemasan: lihat kolom "Informasi Nilai Gizi" pada bagian Natrium (Sodium). Perhatikan jumlah sajian per kemasan; jika tertulis 700 mg natrium per sajian dan 1 bungkus berisi 2 sajian, berarti seluruh bungkus mengandung 1.400 mg natrium (hampir 3/4 jatah seharian!).',
    ],
    highlights: [
      'Utamakan makanan kaya kalium (pisang, alpukat, bayam, jeruk) untuk membantu menyeimbangkan natrium.',
      'Cicipi masakan terlebih dahulu sebelum menambah garam atau sambal asin di meja makan.',
      'Gunakan rempah alami (bawang, serai, kunyit, daun jeruk) agar masakan tetap sedap tanpa asin berlebih.',
    ],
    ttsText:
      'Diet rendah garam dan pola DASH. Batas aman konsumsi garam harian adalah maksimal satu sendok teh per hari atau sekitar 2.000 miligram natrium. Hati-hati dengan garam tersembunyi pada mie instan, ikan asin, kerupuk, kecap, dan makanan kemasan. Biasakan membaca informasi nilai gizi pada bagian natrium sebelum membeli makanan. Perbanyak sayur segar dan buah kaya kalium seperti pisang, pepaya, alpukat, dan jeruk, serta pilih ikan segar, tahu, dan tempe sebagai lauk harian.',
  },
  {
    id: 'cerdik',
    tabLabel: 'Perilaku CERDIK',
    title: '6 Langkah Perilaku CERDIK Kemenkes',
    subtitle: 'Kebiasaan harian sederhana yang terbukti membantu menjaga tekanan darah tetap stabil.',
    icon: ShieldCheck,
    paragraphs: [
      'Mengendalikan tekanan darah tidak hanya mengandalkan obat, tetapi juga perlu didukung gaya hidup sehat setiap hari melalui gerakan CERDIK dari Kementerian Kesehatan RI.',
    ],
    highlights: [
      'Lakukan langkah CERDIK secara bertahap bersama anggota keluarga di rumah.',
      'Ajak tetangga atau kader mengikuti senam pagi dan posbindu rutin.',
    ],
    ttsText:
      'Perilaku CERDIK dari Kementerian Kesehatan terdiri dari enam langkah mudah. C, Cek kesehatan secara rutin. E, Enyahkan asap rokok. R, Rajin aktivitas fisik minimal 30 menit sehari. D, Diet seimbang rendah garam dan tinggi sayur buah. I, Istirahat cukup 7 sampai 8 jam per malam. K, Kelola stres dengan baik agar tekanan darah tetap stabil.',
  },
  {
    id: 'medication',
    tabLabel: 'Minum Obat',
    title: 'Kepatuhan Minum Obat Hipertensi',
    subtitle: 'Meluruskan mitos obat merusak ginjal dan pentingnya tidak berhenti minum obat sendiri.',
    icon: Pill,
    paragraphs: [
      'Banyak masyarakat takut minum obat darah tinggi setiap hari karena khawatir merusak ginjal. Anggapan ini adalah MITOS. Justru tekanan darah tinggi yang dibiarkan tanpa obat akan merusak pembuluh darah halus ginjal.',
      'Obat hipertensi yang diresepkan dokter Puskesmas berfungsi menjaga pembuluh darah tetap rileks dan melindungi jantung serta ginjal. Beberapa obat memang dipantau lewat cek fungsi ginjal berkala untuk memastikan dosis paling aman.',
    ],
    highlights: [
      'Jangan menghentikan atau mengurangi dosis obat sendiri meskipun tensi sudah turun dan badan terasa segar.',
      'Tensi yang normal saat minum obat menandakan obat sedang bekerja menjaga tubuh Anda.',
      'Minum obat di jam yang sama setiap hari agar tidak lupa, dan segera kontrol bila obat hampir habis.',
    ],
    callout: {
      label: 'Pesan Dokter & Petugas:',
      text: 'Jika merasakan keluhan setelah minum obat, sampaikan ke dokter Puskesmas agar jenis atau dosis obat dapat disesuaikan dengan aman.',
    },
    ttsText:
      'Kepatuhan minum obat hipertensi. Anggapan bahwa minum obat darah tinggi setiap hari membuat ginjal rusak adalah mitos. Justru tekanan darah tinggi yang tidak diobati akan merusak pembuluh darah ginjal. Obat yang diminum teratur membantu melindungi jantung, otak, dan ginjal. Jangan pernah menghentikan atau mengurangi obat sendiri meskipun tekanan darah sudah normal atau badan terasa enak. Selalu konsultasikan perubahan dosis dengan dokter Puskesmas.',
  },
]

export interface KaderGuide {
  id: string
  title: string
  description: string
  highlights: string[]
  filename: string
  printableBody: string
}

export const KADER_GUIDES: KaderGuide[] = [
  {
    id: 'salt-guide',
    title: 'Panduan Takaran Garam Harian',
    description: 'Ringkasan praktis takaran 1 sendok teh/hari, trik baca label natrium, dan pengganti bumbu sehat.',
    highlights: [
      'Batas harian: maks. 1 sdt garam (5 gram / 2.000 mg natrium)',
      'Waspadai natrium tersembunyi di mie instan, kerupuk, kecap & saus',
      'Ganti penyedap berlebih dengan bawang, serai, kunyit, dan jeruk nipis',
    ],
    filename: 'panduan-takaran-garam-garam-asik.html',
    printableBody: `
      <h2>Panduan Takaran Garam Harian (GARAM-ASIK)</h2>
      <p><strong>Batas Aman Harian:</strong> Maksimal <strong>1 sendok teh (5 gram garam / 2.000 mg natrium)</strong> per orang per hari.</p>
      <h3>1. Trik Mengurangi Garam di Rumah</h3>
      <ul>
        <li>Kurangi lauk olahan/awetan asin seperti ikan asin, telur asin, sosis, dan kornet.</li>
        <li>Perkuat rasa masakan dengan bumbu dapur alami: bawang merah, bawang putih, serai, lengkuas, daun salam, dan jeruk limau.</li>
        <li>Sediakan sambal atau kecap terpisah dan biasakan mencicipi sebelum menambah garam.</li>
      </ul>
      <h3>2. Cara Cek Label Kemasan</h3>
      <ul>
        <li>Lihat tabel <em>Informasi Nilai Gizi</em> pada baris <strong>Natrium / Sodium</strong>.</li>
        <li>Periksa jumlah sajian per kemasan. Kalikan angka natrium dengan jumlah sajian jika makanan dihabiskan sekaligus.</li>
      </ul>
    `,
  },
  {
    id: 'exercise-guide',
    title: 'Gerakan Senam Hipertensi 15 Menit',
    description: 'Urutan senam ringan aman untuk lansia dan dewasa agar aliran darah lebih lancar.',
    highlights: [
      'Menit 1–3: Pemanasan jalan di tempat & ayun lengan santai',
      'Menit 4–12: Tepuk tangan ritmis, angkat lutut ringan & putar bahu',
      'Menit 13–15: Pendinginan tarik napas dalam & peregangan lembut',
    ],
    filename: 'panduan-senam-hipertensi-15-menit.html',
    printableBody: `
      <h2>Gerakan Senam Hipertensi 15 Menit (GARAM-ASIK)</h2>
      <p>Lakukan 3–5 kali seminggu dengan intensitas ringan–sedang. Hentikan latihan bila merasa pusing berputar atau nyeri dada.</p>
      <h3>Tahap 1: Pemanasan (3 Menit)</h3>
      <ul>
        <li>Jalan di tempat perlahan sambil mengayunkan kedua lengan secara alami.</li>
        <li>Putar bahu ke depan 8 hitungan dan ke belakang 8 hitungan sambil mengatur napas.</li>
      </ul>
      <h3>Tahap 2: Gerakan Inti (9 Menit)</h3>
      <ul>
        <li>Langkah samping kanan-kiri (2x8 hitungan) diiringi tepuk tangan setinggi dada.</li>
        <li>Angkat lutut bergantian setinggi pinggul secara santai tanpa melompat.</li>
        <li>Buka kedua lengan ke samping lalu silangkan perlahan di depan dada untuk melatih pernapasan.</li>
      </ul>
      <h3>Tahap 3: Pendinginan (3 Menit)</h3>
      <ul>
        <li>Tarik napas dalam melalui hidung sambil mengangkat kedua tangan, hembuskan perlahan lewat mulut.</li>
        <li>Minum air putih secukupnya dan istirahat sejenak setelah selesai.</li>
      </ul>
    `,
  },
]

export function downloadPrintableGuide(guide: KaderGuide): void {
  const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>${guide.title} — GARAM-ASIK</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 720px; margin: 32px auto; padding: 0 20px; color: #112c4e; line-height: 1.65; }
    .head { border-bottom: 3px solid #153b6e; padding-bottom: 12px; margin-bottom: 20px; }
    .tag { display: inline-block; background: #e7f2f2; color: #153b6e; border: 1px solid #c7dfe2; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: bold; }
    h1, h2 { color: #153b6e; }
    .foot { margin-top: 28px; padding-top: 12px; border-top: 1px solid #cbd5e1; font-size: 13px; color: #475569; }
    @media print { .noprint { display: none; } }
  </style>
</head>
<body>
  <div class="head">
    <span class="tag">GARAM-ASIK · Puskesmas Cipamokolan</span>
    <h1>${guide.title}</h1>
    <p>Gerakan Ramah Edukasi &amp; Aksi Kendalikan Hipertensi</p>
  </div>
  ${guide.printableBody}
  <p class="noprint"><button onclick="window.print()">Cetak / Simpan sebagai PDF</button></p>
  <div class="foot">
    Sumber: Portal Edukasi GARAM-ASIK — Puskesmas Cipamokolan, Jl. Cipamokolan No.71, Kota Bandung. Informasi bersifat edukatif.
  </div>
</body>
</html>`

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = guide.filename
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}
