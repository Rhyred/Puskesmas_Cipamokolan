import { Flame, Fish, HeartPulse, Leaf, Pill, Soup, type LucideIcon } from 'lucide-react'
import type { PageId } from '../lib/pages'

export interface HomeTopic {
  icon: LucideIcon
  tag: string
  title: string
  description: string
  page: PageId
  cta: string
}

export const HOME_TOPICS: HomeTopic[] = [
  {
    icon: HeartPulse,
    tag: 'Kenali hipertensi',
    title: 'Pentingnya cek tekanan darah',
    description: 'Hipertensi sering tidak menimbulkan gejala. Kenali mengapa pemeriksaan rutin penting.',
    page: 'education',
    cta: 'Baca selengkapnya',
  },
  {
    icon: Pill,
    tag: 'Mitos & fakta',
    title: 'Obat hipertensi dan ginjal',
    description: 'Pahami informasi yang benar tentang pengobatan dan kesehatan ginjal.',
    page: 'education',
    cta: 'Baca selengkapnya',
  },
  {
    icon: Soup,
    tag: 'Budaya makan',
    title: 'Ngaliwet lebih sehat',
    description: 'Kebersamaan tetap terjaga sambil lebih bijak memilih lauk dan mengurangi garam.',
    page: 'ngaliwet',
    cta: 'Lihat tips',
  },
]

export interface Myth {
  statement: string
  isFact: boolean
  explanation: string
}

export const MYTHS: Myth[] = [
  {
    statement: 'Minum obat darah tinggi setiap hari bikin ginjal cepat rusak.',
    isFact: false,
    explanation:
      'Justru tekanan darah tinggi yang dibiarkan tanpa obat yang merusak pembuluh darah ginjal. Obat yang diminum rutin sesuai resep dokter membantu melindungi ginjal dan jantung.',
  },
  {
    statement: 'Kalau tensi sudah turun dan badan terasa enak, obat hipertensi boleh langsung dihentikan.',
    isFact: false,
    explanation:
      'Hipertensi sering tanpa gejala; menghentikan obat tanpa izin dokter membuat tensi melonjak kembali.',
  },
  {
    statement: 'Batas aman konsumsi garam harian adalah maksimal 1 sendok teh per hari.',
    isFact: true,
    explanation:
      'Setara 2.000 mg natrium, termasuk garam tersembunyi di makanan instan, bumbu penyedap, ikan asin, dan kerupuk.',
  },
  {
    statement: 'Hipertensi hanya menyerang orang tua saja.',
    isFact: false,
    explanation:
      'Anak muda juga berisiko akibat kurang gerak, stres, begadang, dan pola makan tinggi garam/gula.',
  },
  {
    statement: 'Mengelola stres dan tidur cukup membantu menurunkan risiko darah tinggi.',
    isFact: true,
    explanation:
      'Bagian dari perilaku CERDIK yang menjaga kestabilan hormon dan pembuluh darah.',
  },
]

export interface EducationSection {
  heading: string
  paragraphs?: string[]
  items?: string[]
  callout?: { label: string; text: string }
}

export const EDUCATION_SECTIONS: EducationSection[] = [
  {
    heading: 'Apa itu hipertensi?',
    paragraphs: [
      'Hipertensi adalah kondisi ketika tekanan darah berada di atas batas yang dianjurkan secara menetap. Penilaian diagnosis dan target tekanan darah perlu dilakukan oleh tenaga kesehatan berdasarkan pengukuran yang tepat dan kondisi setiap orang.',
    ],
    callout: {
      label: 'Ingat:',
      text: 'seseorang dapat mengalami tekanan darah tinggi tanpa merasa pusing atau keluhan lain. Jangan menunggu gejala untuk memeriksakan tekanan darah.',
    },
  },
  {
    heading: 'Mengapa perlu cek tekanan darah?',
    items: [
      'Membantu mengetahui kondisi tekanan darah.',
      'Mendukung deteksi dan penanganan lebih dini.',
      'Membantu tenaga kesehatan mengevaluasi pengobatan dan risiko komplikasi.',
      'Menjadi dasar tindak lanjut sesuai kondisi masing-masing.',
    ],
  },
  {
    heading: 'Mitos atau fakta: obat hipertensi merusak ginjal?',
    paragraphs: [
      'Anggapan bahwa semua obat hipertensi pasti merusak ginjal adalah keliru. Pengobatan yang dipilih dan dipantau tenaga kesehatan dapat membantu mengendalikan tekanan darah dan, pada kondisi tertentu, melindungi fungsi ginjal. Sebaliknya, tekanan darah yang tidak terkontrol dapat merusak pembuluh darah dan ginjal.',
      'Beberapa obat memerlukan pemantauan fungsi ginjal dan elektrolit. Karena itu, jangan memulai, menghentikan, atau mengubah dosis obat tanpa berkonsultasi dengan dokter atau tenaga kesehatan yang merawat.',
    ],
  },
  {
    heading: 'Apakah semua orang harus minum obat seumur hidup?',
    paragraphs: [
      'Durasi pengobatan berbeda pada setiap orang, tergantung kondisi dan penilaian klinis. Sebagian orang membutuhkan terapi jangka panjang. Keputusan perubahan terapi harus dibuat bersama tenaga kesehatan, bukan berdasarkan ketakutan atau informasi yang belum terverifikasi.',
    ],
  },
  {
    heading: 'Langkah sederhana untuk menjaga tekanan darah',
    items: [
      'Batasi konsumsi garam dan makanan tinggi natrium.',
      'Perbanyak sayur dan buah sesuai kebutuhan.',
      'Lakukan aktivitas fisik secara teratur sesuai kemampuan.',
      'Hindari rokok dan batasi alkohol.',
      'Ikuti jadwal pemeriksaan dan anjuran pengobatan.',
    ],
  },
]

export interface FaqItem {
  question: string
  answer: string
  link?: { href: string; label: string }
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Kalau tidak ada gejala, apakah tetap perlu cek tekanan darah?',
    answer: 'Ya. Hipertensi sering tidak menimbulkan gejala. Pemeriksaan berkala membantu mengetahui kondisi tekanan darah.',
  },
  {
    question: 'Apakah obat hipertensi pasti merusak ginjal?',
    answer:
      'Tidak. Obat yang tepat dan dipantau dapat membantu mengendalikan tekanan darah. Beberapa jenis obat memerlukan pemantauan fungsi ginjal dan elektrolit oleh tenaga kesehatan.',
  },
  {
    question: 'Apakah pasien hipertensi boleh makan ikan asin?',
    answer:
      'Ikan asin umumnya tinggi natrium. Sebaiknya dibatasi dan pilih lauk segar lebih sering. Ikuti saran diet dari tenaga kesehatan.',
  },
  {
    question: 'Apakah obat boleh dihentikan jika tekanan darah sudah normal?',
    answer:
      'Jangan menghentikan atau mengubah dosis sendiri. Tekanan darah yang terkendali dapat merupakan hasil dari pengobatan yang sedang dijalani. Konsultasikan terlebih dahulu.',
  },
  {
    question: 'Bagaimana jika saya takut minum obat jangka panjang?',
    answer:
      'Sampaikan kekhawatiran kepada dokter atau petugas. Mereka dapat menjelaskan manfaat, risiko, pilihan terapi, serta pemeriksaan pemantauan yang diperlukan.',
  },
  {
    question: 'Jam berapa Puskesmas buka?',
    answer:
      'Senin–Kamis pukul 07.30–13.30, Jumat 07.30–14.00, dan Sabtu 07.30–12.00. Hari Minggu tutup.',
    link: { href: '#layanan', label: 'Lihat Jadwal & Kontak' },
  },
  {
    question: 'Di mana alamat Puskesmas?',
    answer:
      'Jl. Cipamokolan No.71, RT.04/RW.08, Cipamokolan, Kec. Rancasari, Kota Bandung, Jawa Barat 40292, Indonesia.',
  },
  {
    question: 'Bagaimana cara menghubungi petugas?',
    answer:
      'Lewat WhatsApp di 0821-9107-1094 pada jam pelayanan. Jangan mengirimkan data kesehatan pribadi yang sensitif lewat chat.',
  },
  {
    question: 'Apakah saya akan diingatkan jadwal kontrol atau minum obat?',
    answer:
      'Petugas dapat mengirim pengingat jadwal kontrol lewat WhatsApp. Pengingat tetap tidak menggantikan anjuran dokter: minum obat sesuai petunjuk dan datang kontrol sesuai jadwal.',
  },
]

export type PosterTone = 'mint' | 'warm' | 'sky' | 'rose'

export interface PosterContent {
  kicker: string
  title: string
  detail: string
  tone: PosterTone
}

export interface NgaliwetTip {
  id: string
  title: string
  badgeLabel: 'Pilih Ini' | 'Batasi Ini'
  badgeTone: 'prefer' | 'limit'
  description: string
  icon: LucideIcon
  ttsText: string
}

export const FOOD_TIPS: NgaliwetTip[] = [
  {
    id: 'ngaliwet-nasi',
    title: 'Nasi Liwet Gurih Alami',
    badgeLabel: 'Pilih Ini',
    badgeTone: 'prefer',
    description:
      'Kurangi garam dan penyedap instan saat menanak nasi. Perkuat aroma sedap memakai sereh, daun salam, lengkuas, dan bawang merah.',
    icon: Soup,
    ttsText:
      'Nasi Liwet Gurih Alami. Pilih ini: kurangi garam dan penyedap instan saat menanak nasi. Perkuat aroma sedap memakai sereh, daun salam, lengkuas, dan bawang merah.',
  },
  {
    id: 'ngaliwet-lauk',
    title: 'Lauk Segar vs. Ikan Asin',
    badgeLabel: 'Pilih Ini',
    badgeTone: 'prefer',
    description:
      'Ganti porsi besar ikan asin atau jambal dengan ikan bakar bumbu kuning, ayam panggang, tahu, atau tempe yang lebih ramah tensi.',
    icon: Fish,
    ttsText:
      'Lauk Segar dibanding Ikan Asin. Pilih ini: ganti porsi besar ikan asin atau jambal dengan ikan bakar bumbu kuning, ayam panggang, tahu, atau tempe.',
  },
  {
    id: 'ngaliwet-lalapan',
    title: 'Perbanyak Lalapan Segar',
    badgeLabel: 'Pilih Ini',
    badgeTone: 'prefer',
    description:
      'Isi separuh porsi makan dengan timun, selada, kemangi, atau labu siam rebus. Sayuran segar kaya kalium untuk membantu menyeimbangkan tekanan darah.',
    icon: Leaf,
    ttsText:
      'Perbanyak Lalapan Segar. Pilih ini: isi separuh porsi makan dengan timun, selada, kemangi, atau labu siam rebus yang kaya kalium penyeimbang tekanan darah.',
  },
  {
    id: 'ngaliwet-sambal',
    title: 'Sambal & Kerupuk Secukupnya',
    badgeLabel: 'Batasi Ini',
    badgeTone: 'limit',
    description:
      'Buat sambal tomat atau terasi dengan sedikit garam saja. Batasi kerupuk gurih karena diam-diam mengandung natrium tersembunyi yang tinggi.',
    icon: Flame,
    ttsText:
      'Sambal dan Kerupuk Secukupnya. Batasi ini: buat sambal tomat atau terasi dengan sedikit garam, dan batasi kerupuk karena tinggi natrium tersembunyi.',
  },
]

export interface PlatePortion {
  id: 'lalapan' | 'nasi' | 'lauk'
  percent: number
  title: string
  detail: string
}

export const NGALIWET_PLATE_PORTIONS: PlatePortion[] = [
  {
    id: 'lalapan',
    percent: 50,
    title: 'Lalapan & Sayur Segar',
    detail: 'Timun, selada, kemangi, atau labu siam rebus kaya kalium.',
  },
  {
    id: 'nasi',
    percent: 25,
    title: 'Nasi Liwet Aromatik',
    detail: 'Gurih alami rempah tanpa penyedap dan garam berlebih.',
  },
  {
    id: 'lauk',
    percent: 25,
    title: 'Lauk Rendah Garam',
    detail: 'Ikan bakar bumbu kuning, ayam panggang, tahu, atau tempe.',
  },
]

export const NGALIWET_CLOSING_TEXT =
  'Ngaliwet sehat bukan menghilangkan kebersamaan, melainkan menjaga orang tersayang tetap sehat.'

export const POSTERS: PosterContent[] = [
  {
    kicker: 'POSTER 01',
    title: 'Jangan tunggu pusing untuk cek tekanan darah.',
    detail: 'Periksa secara berkala sesuai anjuran tenaga kesehatan.',
    tone: 'mint',
  },
  {
    kicker: 'POSTER 02',
    title: 'Obat hipertensi: pahami manfaat dan pemantauannya.',
    detail: 'Jangan menghentikan obat sendiri.',
    tone: 'warm',
  },
  {
    kicker: 'POSTER 03',
    title: 'Ngaliwet sehat dimulai dari pilihan lauk.',
    detail: 'Kurangi ikan asin dan garam berlebih.',
    tone: 'sky',
  },
]

export interface QuizQuestion {
  question: string
  options: string[]
  answerIndex: number
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    question: 'Mengapa pemeriksaan tekanan darah tetap penting meskipun seseorang merasa sehat?',
    options: [
      'Hipertensi dapat tidak menimbulkan gejala.',
      'Pemeriksaan hanya perlu saat pusing.',
      'Tekanan darah tinggi pasti terasa di kepala.',
      'Orang yang merasa sehat tidak mungkin hipertensi.',
    ],
    answerIndex: 0,
  },
  {
    question: 'Apa yang sebaiknya dilakukan jika khawatir obat hipertensi berdampak pada ginjal?',
    options: [
      'Menghentikan obat sendiri.',
      'Mengurangi dosis sesuka hati.',
      'Berkonsultasi dengan tenaga kesehatan.',
      'Mengganti dengan obat milik orang lain.',
    ],
    answerIndex: 2,
  },
  {
    question: 'Pilihan yang membantu mengurangi natrium saat ngaliwet adalah…',
    options: [
      'Menambah ikan asin agar lauk lebih awet.',
      'Mengurangi ikan asin dan memilih lauk segar.',
      'Menambah penyedap agar lebih gurih.',
      'Menaburkan garam tambahan saat nasi matang.',
    ],
    answerIndex: 1,
  },
  {
    question: 'Siapa yang menentukan perubahan dosis obat hipertensi?',
    options: [
      'Pasien sendiri berdasarkan perasaan.',
      'Tetangga yang pernah memakai obat yang sama.',
      'Penjual obat di warung.',
      'Dokter atau tenaga kesehatan yang merawat sesuai evaluasi.',
    ],
    answerIndex: 3,
  },
]
