export type GradeLevel =
  | 'Tahun 4'
  | 'Tahun 5'
  | 'Tahun 6'
  | 'Tingkatan 1'
  | 'Tingkatan 2'
  | 'Tingkatan 3'
  | 'Tingkatan 4'
  | 'Tingkatan 5';

export const GRADE_LEVELS: GradeLevel[] = [
  'Tahun 4',
  'Tahun 5',
  'Tahun 6',
  'Tingkatan 1',
  'Tingkatan 2',
  'Tingkatan 3',
  'Tingkatan 4',
  'Tingkatan 5',
];

export type CurriculumTier = 'kssr_4' | 'kssr_5_6' | 'kssm_1_3' | 'kssm_4_5';

export function getCurriculumTier(grade: GradeLevel): CurriculumTier {
  if (grade === 'Tahun 4') return 'kssr_4';
  if (grade === 'Tahun 5' || grade === 'Tahun 6') return 'kssr_5_6';
  if (grade === 'Tingkatan 1' || grade === 'Tingkatan 2' || grade === 'Tingkatan 3') {
    return 'kssm_1_3';
  }
  return 'kssm_4_5';
}

export function isPrimaryGrade(grade: GradeLevel): boolean {
  return grade === 'Tahun 4' || grade === 'Tahun 5' || grade === 'Tahun 6';
}

export type SubjectId =
  | 'matematik'
  | 'sains'
  | 'sejarah'
  | 'bahasa_melayu'
  | 'english'
  | 'kafa_ulum'
  | 'kafa_sirah'
  | 'kafa_adab'
  | 'kafa_jawi'
  | 'kafa_arab';

export function isKafaSubject(subjectId: SubjectId): boolean {
  return subjectId.startsWith('kafa_');
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  conceptTag: string;
}

export interface TopicItem {
  id: string;
  title: string;
  summary: string;
  durationMinutes: number;
  questions: QuizQuestion[];
}

export interface SubjectDefinition {
  id: SubjectId;
  name: string;
  code: string;
  tagline: string;
  accentColor: string;
  surfaceTint: string;
  topics: TopicItem[];
}

export interface StarterFlashcard {
  id: string;
  subjectId: SubjectId;
  front: string;
  back: string;
}

const SUBJECT_META: Record<
  SubjectId,
  { name: string; accentColor: string; surfaceTint: string }
> = {
  matematik: { name: 'Matematik', accentColor: '#0284C7', surfaceTint: '#EFF6FF' },
  sains: { name: 'Sains', accentColor: '#059669', surfaceTint: '#ECFDF5' },
  sejarah: { name: 'Sejarah', accentColor: '#B45309', surfaceTint: '#FFFBEB' },
  bahasa_melayu: { name: 'Bahasa Melayu', accentColor: '#4338CA', surfaceTint: '#EEF2FF' },
  english: { name: 'Bahasa Inggeris', accentColor: '#0F766E', surfaceTint: '#F0FDFA' },
  kafa_ulum: { name: 'Ulum Syariah (Akidah & Ibadah)', accentColor: '#047857', surfaceTint: '#ECFDF5' },
  kafa_sirah: { name: 'Sirah Nabawiyah', accentColor: '#B45309', surfaceTint: '#FFFBEB' },
  kafa_adab: { name: 'Adab & Akhlak Islamiah', accentColor: '#7C3AED', surfaceTint: '#F5F3FF' },
  kafa_jawi: { name: 'Jawi & Khat', accentColor: '#BE123C', surfaceTint: '#FFF1F2' },
  kafa_arab: { name: 'Lughah al-Quran (B. Arab)', accentColor: '#0E7490', surfaceTint: '#ECFEFF' },
};

// ============================================================================
// TAHUN 4 (KSSR SEMAKAN — Umur 10 tahun, bahasa ringkas & konteks harian)
// ============================================================================
const KSSR_4_SUBJECTS: SubjectDefinition[] = [
  {
    id: 'matematik',
    ...SUBJECT_META.matematik,
    code: 'MAT-KSSR T4',
    tagline: 'Nombor hingga 100,000, operasi tambah tolak darab bahagi, pecahan mudah dan wang.',
    topics: [
      {
        id: 't4-mat-nombor',
        title: 'Nombor Bulat & Operasi Asas',
        summary: 'Nilai tempat, pembundaran dan pengiraan harian mudah sehingga 100,000.',
        durationMinutes: 4,
        questions: [
          {
            id: 't4-m1',
            question: 'Dalam nombor 45 820, apakah nilai tempat bagi digit 5?',
            options: ['Ratus', 'Ribu', 'Puluh ribu', 'Puluh'],
            correctIndex: 1,
            explanation: 'Dari kanan ke kiri: 0 (sa), 2 (puluh), 8 (ratus), 5 (ribu), 4 (puluh ribu). Jadi nilai tempat digit 5 ialah ribu.',
            conceptTag: 'Nilai Tempat',
          },
          {
            id: 't4-m2',
            question: 'Bundarkan 6 380 kepada ribu yang terdekat.',
            options: ['6 000', '6 400', '7 000', '6 300'],
            correctIndex: 0,
            explanation: 'Lihat digit ratus iaitu 3. Oleh sebab 3 kurang daripada 5, kita bundarkan ke bawah menjadi 6 000.',
            conceptTag: 'Pembundaran',
          },
          {
            id: 't4-m3',
            question: 'Ali ada 125 biji guli. Adiknya memberi lagi 75 biji guli kepadanya. Berapakah jumlah guli Ali sekarang?',
            options: ['190 biji', '200 biji', '210 biji', '150 biji'],
            correctIndex: 1,
            explanation: 'Tambah kedua-dua bilangan: 125 + 75 = 200 biji guli.',
            conceptTag: 'Operasi Tambah',
          },
          {
            id: 't4-m4',
            question: 'Sebuah kotak mengandungi 8 batang pensel. Jika Cikgu Aina membeli 6 kotak yang sama, berapakah jumlah pensel semuanya?',
            options: ['14 batang', '42 batang', '48 batang', '54 batang'],
            correctIndex: 2,
            explanation: 'Darab bilangan kotak dengan isi setiap kotak: 6 × 8 = 48 batang pensel.',
            conceptTag: 'Operasi Darab',
          },
          {
            id: 't4-m5',
            question: 'Ibu membeli sebungkus roti berharga RM4.50 dan sekotak susu berharga RM6.00. Jika ibu membayar dengan wang RM20.00, berapakah baki wang ibu?',
            options: ['RM9.50', 'RM10.50', 'RM8.50', 'RM11.50'],
            correctIndex: 0,
            explanation: 'Jumlah harga = RM4.50 + RM6.00 = RM10.50. Baki = RM20.00 - RM10.50 = RM9.50.',
            conceptTag: 'Wang Harian',
          },
        ],
      },
      {
        id: 't4-mat-pecahan',
        title: 'Pecahan, Masa & Ukuran',
        summary: 'Mengenal pecahan mudah, menukar unit masa, serta mengira panjang cm dan meter.',
        durationMinutes: 4,
        questions: [
          {
            id: 't4-mp1',
            question: 'Sebiji piza dipotong kepada 8 bahagian sama besar. Zara makan 3 bahagian. Apakah pecahan piza yang dimakan oleh Zara?',
            options: ['3/5', '3/8', '5/8', '8/3'],
            correctIndex: 1,
            explanation: 'Zara makan 3 daripada 8 bahagian kesemuanya, jadi pecahannya ialah 3/8.',
            conceptTag: 'Pecahan Wajar',
          },
          {
            id: 't4-mp2',
            question: 'Berapakah jumlah minit dalam 2 jam?',
            options: ['60 minit', '100 minit', '120 minit', '180 minit'],
            correctIndex: 2,
            explanation: '1 jam = 60 minit. Jadi 2 jam = 2 × 60 = 120 minit.',
            conceptTag: 'Masa & Waktu',
          },
          {
            id: 't4-mp3',
            question: 'Panjang seutas reben ialah 3 m 40 cm. Nyatakan panjang itu dalam cm sahaja.',
            options: ['34 cm', '304 cm', '340 cm', '3 400 cm'],
            correctIndex: 2,
            explanation: '1 m = 100 cm. Jadi 3 m = 300 cm. Tambah 40 cm menjadi 340 cm.',
            conceptTag: 'Panjang',
          },
          {
            id: 't4-mp4',
            question: 'Hitung hasil tambah pecahan: 2/7 + 3/7 =',
            options: ['5/14', '5/7', '6/7', '1/7'],
            correctIndex: 1,
            explanation: 'Apabila penyebutnya sama (7), kita hanya tambah pengangka di atas: 2 + 3 = 5, jadi jawapannya 5/7.',
            conceptTag: 'Tambah Pecahan',
          },
        ],
      },
    ],
  },
  {
    id: 'sains',
    ...SUBJECT_META.sains,
    code: 'SCI-KSSR T4',
    tagline: 'Organ pernafasan haiwan, gerak balas tumbuhan, sifat cahaya dan sumber tenaga asas.',
    topics: [
      {
        id: 't4-sci-hidupan',
        title: 'Proses Hidup Manusia & Haiwan',
        summary: 'Mengenal organ pernafasan haiwan dan gerak balas tumbuhan terhadap rangsangan.',
        durationMinutes: 4,
        questions: [
          {
            id: 't4-s1',
            question: 'Apakah organ pernafasan utama bagi manusia?',
            options: ['Insang', 'Peparu', 'Kulit', 'Jantung'],
            correctIndex: 1,
            explanation: 'Manusia bernafas menggunakan peparu untuk menyedut oksigen dan menghembus karbon dioksida.',
            conceptTag: 'Pernafasan Manusia',
          },
          {
            id: 't4-s2',
            question: 'Bagaimanakah ikan bernafas di dalam air?',
            options: ['Menggunakan peparu', 'Menggunakan insang', 'Menggunakan kulit lembap', 'Menggunakan spirakel'],
            correctIndex: 1,
            explanation: 'Ikan mempunyai insang di kiri dan kanan kepalanya untuk menyerap oksigen yang terlarut di dalam air.',
            conceptTag: 'Organ Haiwan',
          },
          {
            id: 't4-s3',
            question: 'Haiwan manakah yang bernafas melalui kulit lembap apabila berada di darat dan di dalam air?',
            options: ['Belalang', 'Katak', 'Kucing', 'Penyu'],
            correctIndex: 1,
            explanation: 'Katak ialah haiwan amfibia yang mempunyai dua organ pernafasan: peparu dan kulit lembap.',
            conceptTag: 'Haiwan Dua Alam',
          },
          {
            id: 't4-s4',
            question: 'Pucuk anak pokok yang diletakkan di tepi tingkap akan membengkok ke arah luar. Mengapakah hal ini berlaku?',
            options: [
              'Tumbuhan bergerak balas terhadap cahaya matahari',
              'Tumbuhan bergerak balas terhadap bunyi bising',
              'Akar pokok menolak batang ke tepi',
              'Daun pokok mencari udara sejuk',
            ],
            correctIndex: 0,
            explanation: 'Pucuk tumbuhan sentiasa tumbuh ke arah cahaya matahari untuk membuat makanan.',
            conceptTag: 'Gerak Balas Tumbuhan',
          },
        ],
      },
      {
        id: 't4-sci-cahaya',
        title: 'Sifat Cahaya & Sumber Tenaga',
        summary: 'Memahami bayang-bayang, cermin, dan sumber tenaga yang boleh dibaharui.',
        durationMinutes: 4,
        questions: [
          {
            id: 't4-sc1',
            question: 'Bagaimanakah bayang-bayang terbentuk apabila cahaya lampu suluh dihalang oleh sebuah buku?',
            options: [
              'Kerana cahaya bergerak lurus dan tidak dapat menembusi buku',
              'Kerana buku mengeluarkan cahaya gelap',
              'Kerana cahaya berpusing di belakang buku',
              'Kerana buku menyerap semua udara di sekeliling',
            ],
            correctIndex: 0,
            explanation: 'Cahaya bergerak dalam garis lurus. Apabila dihalang oleh objek legap seperti buku, kawasan gelap yang disebut bayang-bayang terbentuk.',
            conceptTag: 'Sifat Cahaya',
          },
          {
            id: 't4-sc2',
            question: 'Antara objek berikut, yang manakah menggunakan prinsip pantulan cahaya untuk melihat belakang kereta?',
            options: ['Kanta pembesar', 'Cermin sisi kereta', 'Penapis air', 'Jam dinding'],
            correctIndex: 1,
            explanation: 'Cermin sisi kereta memantulkan cahaya supaya pemandu dapat melihat kenderaan di belakang.',
            conceptTag: 'Pantulan Cahaya',
          },
          {
            id: 't4-sc3',
            question: 'Antara berikut, yang manakah sumber tenaga yang boleh dibaharui dan tidak akan habis?',
            options: ['Petrol', 'Arang batu', 'Cahaya matahari', 'Gas memasak'],
            correctIndex: 2,
            explanation: 'Tenaga suria (cahaya matahari), angin dan air ialah sumber tenaga boleh dibaharui yang sentiasa ada secara semula jadi.',
            conceptTag: 'Sumber Tenaga',
          },
        ],
      },
    ],
  },
  {
    id: 'sejarah',
    ...SUBJECT_META.sejarah,
    code: 'SEJ-KSSR T4',
    tagline: 'Mengenal sejarah diri, Zaman Air Batu dan tokoh terbilang Kesultanan Melayu Melaka.',
    topics: [
      {
        id: 't4-sej-asas',
        title: 'Mari Belajar Sejarah & Zaman Air Batu',
        summary: 'Memahami maksud sejarah, sumber artifak, dan perubahan bumi selepas Zaman Air Batu.',
        durationMinutes: 4,
        questions: [
          {
            id: 't4-sj1',
            question: 'Apakah maksud sejarah yang paling tepat?',
            options: [
              'Cerita rekaan untuk hiburan kanak-kanak',
              'Peristiwa benar yang telah berlaku pada masa lalu',
              'Ramalan cuaca untuk tahun hadapan',
              'Peraturan permainan di padang sekolah',
            ],
            correctIndex: 1,
            explanation: 'Sejarah ialah catatan atau kisah tentang peristiwa yang benar-benar berlaku pada masa lampau.',
            conceptTag: 'Pengertian Sejarah',
          },
          {
            id: 't4-sj2',
            question: 'Tempoh masa selama 100 tahun dikenali sebagai satu:',
            options: ['Dekad', 'Abad', 'Minggu', 'Alaf'],
            correctIndex: 1,
            explanation: '1 dekad = 10 tahun, 1 abad = 100 tahun, dan 1 alaf = 1 000 tahun.',
            conceptTag: 'Konsep Masa',
          },
          {
            id: 't4-sj3',
            question: 'Apakah yang berlaku apabila suhu bumi meningkat pada akhir Zaman Air Batu?',
            options: [
              'Air batu mencair dan paras air laut meningkat',
              'Semua sungai bertukar menjadi batu',
              'Matahari berhenti menyinari bumi',
              'Seluruh bumi membeku selama-lamanya',
            ],
            correctIndex: 0,
            explanation: 'Apabila bumi menjadi lebih panas, bongkah ais mencair lalu meningkatkan paras air laut dan membentuk daratan serta pulau-pulau seperti hari ini.',
            conceptTag: 'Zaman Air Batu',
          },
        ],
      },
      {
        id: 't4-sej-tokoh',
        title: 'Tokoh Terbilang Melaka',
        summary: 'Mengenali Parameswara, Bendahara Tun Perak, dan Laksamana Hang Tuah.',
        durationMinutes: 4,
        questions: [
          {
            id: 't4-sjt1',
            question: 'Siapakah pengasas kerajaan Kesultanan Melayu Melaka?',
            options: ['Parameswara', 'Hang Jebat', 'Tun Mutahir', 'Megat Iskandar'],
            correctIndex: 0,
            explanation: 'Parameswara ialah putera dari Palembang yang mengasaskan Melaka dan memilih nama Melaka sempena nama pokok Melaka.',
            conceptTag: 'Pengasas Melaka',
          },
          {
            id: 't4-sjt2',
            question: 'Apakah jawatan yang disandang oleh Hang Tuah dalam Kesultanan Melayu Melaka?',
            options: ['Syahbandar', 'Laksamana', 'Penghulu Bendahari', 'Temenggung'],
            correctIndex: 1,
            explanation: 'Hang Tuah terkenal sebagai Laksamana yang gagah berani menjaga keselamatan perairan Melaka dan mengetuai utusan diraja.',
            conceptTag: 'Tokoh Terbilang',
          },
        ],
      },
    ],
  },
  {
    id: 'bahasa_melayu',
    ...SUBJECT_META.bahasa_melayu,
    code: 'BM-KSSR T4',
    tagline: 'Penjodoh bilangan, kata hubung, kata adjektif dan simpulan bahasa mudah.',
    topics: [
      {
        id: 't4-bm-asas',
        title: 'Penjodoh Bilangan & Simpulan Bahasa',
        summary: 'Menggunakan penjodoh bilangan dan simpulan bahasa harian dengan betul.',
        durationMinutes: 4,
        questions: [
          {
            id: 't4-bm1',
            question: 'Ibu membeli ______ jam tangan baharu sebagai hadiah hari lahir abang.',
            options: ['sebuah', 'seutas', 'sebatang', 'sekeping'],
            correctIndex: 1,
            explanation: 'Penjodoh bilangan untuk benda yang bertali atau melingkar seperti jam tangan, rantai dan tali ialah "utas" (seutas).',
            conceptTag: 'Penjodoh Bilangan',
          },
          {
            id: 't4-bm2',
            question: 'Aiman suka membaca buku di perpustakaan pada waktu rehat. Aiman digelar sebagai:',
            options: ['kaki bangku', 'ulat buku', 'anak emas', 'cakar ayam'],
            correctIndex: 1,
            explanation: '"Ulat buku" bermaksud seseorang yang sangat rajin dan gemar membaca buku.',
            conceptTag: 'Simpulan Bahasa',
          },
          {
            id: 't4-bm3',
            question: 'Pilih kata hubung yang paling sesuai: "Siti tidak dapat hadir ke sekolah ______ dia demam panas."',
            options: ['tetapi', 'kerana', 'sambil', 'lalu'],
            correctIndex: 1,
            explanation: 'Kata hubung "kerana" digunakan untuk menyatakan sebab atau alasan mengapa Siti tidak dapat hadir.',
            conceptTag: 'Kata Hubung',
          },
          {
            id: 't4-bm4',
            question: 'Apakah maksud simpulan bahasa "ringan tulang"?',
            options: [
              'Seseorang yang kurus kering',
              'Orang yang rajin bekerja dan suka membantu',
              'Orang yang takut menghadapi cabaran',
              'Seseorang yang suka tidur lambat',
            ],
            correctIndex: 1,
            explanation: '"Ringan tulang" bermaksud rajin berusaha dan cepat membantu orang lain.',
            conceptTag: 'Simpulan Bahasa',
          },
        ],
      },
    ],
  },
  {
    id: 'english',
    ...SUBJECT_META.english,
    code: 'ENG-YEAR 4',
    tagline: 'Simple present & past tense, everyday vocabulary, comparatives and polite expressions.',
    topics: [
      {
        id: 't4-eng-basics',
        title: 'Everyday Grammar & Vocabulary',
        summary: 'Practising daily routines, simple past verbs, and comparative adjectives.',
        durationMinutes: 4,
        questions: [
          {
            id: 't4-e1',
            question: 'Every morning, Amir ______ his teeth before going to school.',
            options: ['brush', 'brushes', 'brushing', 'brushed'],
            correctIndex: 1,
            explanation: 'For daily routines (Simple Present Tense) with one person ("Amir"), we add "-es" to the verb: "brushes".',
            conceptTag: 'Present Tense',
          },
          {
            id: 't4-e2',
            question: 'An elephant is ______ than a rabbit.',
            options: ['big', 'bigger', 'biggest', 'more big'],
            correctIndex: 1,
            explanation: 'When comparing two animals using "than", we use the comparative form "bigger".',
            conceptTag: 'Comparatives',
          },
          {
            id: 't4-e3',
            question: 'Yesterday, my family and I ______ to Melaka by car.',
            options: ['go', 'goes', 'went', 'going'],
            correctIndex: 2,
            explanation: '"Yesterday" shows a past action. The past tense of "go" is "went".',
            conceptTag: 'Simple Past',
          },
          {
            id: 't4-e4',
            question: 'Sarah comes from Malaysia. She is ______. ',
            options: ['Malay', 'Malaysian', 'Singaporean', 'Indonesian'],
            correctIndex: 1,
            explanation: 'A person from Malaysia has the nationality "Malaysian".',
            conceptTag: 'Nationalities',
          },
        ],
      },
    ],
  },
  {
    id: 'kafa_ulum',
    ...SUBJECT_META.kafa_ulum,
    code: 'KAFA · UPKK T4',
    tagline: 'Asas Rukun Iman & Rukun Islam, bersuci daripada najis, rukun wuduk dan bilangan rakaat solat.',
    topics: [
      {
        id: 't4-kafa-akidah',
        title: 'Akidah: Rukun Iman & Sifat Allah',
        summary: 'Mengenal Rukun Iman, Rukun Islam serta sifat Wajib bagi Allah yang asas.',
        durationMinutes: 4,
        questions: [
          {
            id: 't4-ku1',
            question: 'Berapakah bilangan Rukun Iman yang wajib diyakini oleh setiap umat Islam?',
            options: ['5 perkara', '6 perkara', '7 perkara', '13 perkara'],
            correctIndex: 1,
            explanation: 'Rukun Iman ada 6 perkara: beriman kepada Allah, Malaikat, Kitab, Rasul, Hari Kiamat, serta Qada dan Qadar.',
            conceptTag: 'Rukun Iman',
          },
          {
            id: 't4-ku2',
            question: 'Malaikat manakah yang ditugaskan menyampaikan wahyu kepada para nabi dan rasul?',
            options: ['Malaikat Mikail', 'Malaikat Jibril', 'Malaikat Israfil', 'Malaikat Raqib'],
            correctIndex: 1,
            explanation: 'Malaikat Jibril AS bertugas menyampaikan wahyu daripada Allah SWT kepada para rasul.',
            conceptTag: 'Nama Malaikat',
          },
          {
            id: 't4-ku3',
            question: 'Sifat Wajib bagi Allah "Wujud" bermaksud Allah itu:',
            options: ['Maha Melihat', 'Ada', 'Maha Kaya', 'Kekal selamanya'],
            correctIndex: 1,
            explanation: 'Wujud (وجود) bermaksud Allah SWT itu pasti Ada dengan sendirinya.',
            conceptTag: 'Sifat Wajib Allah',
          },
          {
            id: 't4-ku4',
            question: 'Antara berikut, yang manakah merupakan Rukun Islam yang kedua?',
            options: ['Mengeluarkan zakat', 'Berpuasa di bulan Ramadan', 'Menunaikan solat fardu lima waktu', 'Mengerjakan haji bagi yang mampu'],
            correctIndex: 2,
            explanation: 'Rukun Islam bermula dengan mengucap dua kalimah syahadah (1), diikuti mendirikan solat lima waktu sehari semalam (2).',
            conceptTag: 'Rukun Islam',
          },
        ],
      },
      {
        id: 't4-kafa-ibadah',
        title: 'Ibadah: Wuduk, Najis & Solat',
        summary: 'Mengenal jenis najis, anggota wajib wuduk dan bilangan rakaat solat fardu.',
        durationMinutes: 4,
        questions: [
          {
            id: 't4-ki1',
            question: 'Apakah nama najis ringan seperti air kencing bayi lelaki berumur bawah 2 tahun yang hanya minum susu ibu?',
            options: ['Najis Mughallazah', 'Najis Mutawassitah', 'Najis Mukhaffafah', 'Najis Hukmi'],
            correctIndex: 2,
            explanation: 'Najis Mukhaffafah ialah najis ringan dan cara menyucikannya memadai dengan mengelap lalu memercikkan air mutlak di atas tempat terkena najis.',
            conceptTag: 'Jenis Najis',
          },
          {
            id: 't4-ki2',
            question: 'Yang manakah antara berikut BUKAN anggota wajib dibasuh semasa berwuduk?',
            options: ['Muka', 'Kedua-dua belah tangan hingga ke siku', 'Kedua-dua belah telinga', 'Kedua-dua belah kaki hingga ke buku lali'],
            correctIndex: 2,
            explanation: 'Membasuh kedua-dua belah telinga ialah sunat wuduk, bukan rukun wuduk.',
            conceptTag: 'Rukun Wuduk',
          },
          {
            id: 't4-ki3',
            question: 'Berapakah bilangan rakaat bagi solat fardu Maghrib dan Isyak?',
            options: ['Maghrib 2, Isyak 4', 'Maghrib 3, Isyak 4', 'Maghrib 4, Isyak 3', 'Maghrib 3, Isyak 2'],
            correctIndex: 1,
            explanation: 'Solat fardu Maghrib ialah 3 rakaat, manakala Zohor, Asar, dan Isyak masing-masing 4 rakaat dan Subuh 2 rakaat.',
            conceptTag: 'Solat Fardu',
          },
          {
            id: 't4-ki4',
            question: 'Apakah hukum berwuduk sebelum menunaikan solat fardu?',
            options: ['Sunat', 'Makruh', 'Wajib (Syarat Sah Solat)', 'Harus'],
            correctIndex: 2,
            explanation: 'Suci daripada hadas kecil dengan berwuduk adalah wajib dan menjadi syarat sah solat.',
            conceptTag: 'Syarat Sah Solat',
          },
        ],
      },
    ],
  },
  {
    id: 'kafa_sirah',
    ...SUBJECT_META.kafa_sirah,
    code: 'KAFA · UPKK T4',
    tagline: 'Kelahiran Nabi Muhammad SAW, salasilah keluarga mulia, dan gelaran Al-Amin.',
    topics: [
      {
        id: 't4-kafa-sirah',
        title: 'Kelahiran & Masa Kecil Nabi SAW',
        summary: 'Mengenali tarikh kelahiran, ibu bapa, ibu susuan dan sifat amanah Rasulullah SAW.',
        durationMinutes: 4,
        questions: [
          {
            id: 't4-ks1',
            question: 'Bilakah tarikh kelahiran Nabi Muhammad SAW mengikut kalendar Hijrah?',
            options: ['1 Muharam', '12 Rabiulawal Tahun Gajah', '17 Ramadan', '10 Zulhijjah'],
            correctIndex: 1,
            explanation: 'Nabi Muhammad SAW dilahirkan pada hari Isnin, 12 Rabiulawal Tahun Gajah di Kota Mekah.',
            conceptTag: 'Kelahiran Nabi',
          },
          {
            id: 't4-ks2',
            question: 'Siapakah nama ibu kandung dan bapa kandung Nabi Muhammad SAW?',
            options: [
              'Halimah dan Abu Talib',
              'Aminah binti Wahab dan Abdullah bin Abdul Muttalib',
              'Khadijah dan Abdul Muttalib',
              'Fatimah dan Hamzah',
            ],
            correctIndex: 1,
            explanation: 'Bapa Baginda ialah Abdullah bin Abdul Muttalib dan ibu Baginda ialah Aminah binti Wahab.',
            conceptTag: 'Keluarga Nabi',
          },
          {
            id: 't4-ks3',
            question: 'Apakah gelaran yang diberikan oleh masyarakat Arab Quraisy kepada Nabi Muhammad SAW kerana kejujuran Baginda?',
            options: ['Al-Faruq', 'Al-Amin', 'As-Siddiq', 'Saifullah'],
            correctIndex: 1,
            explanation: 'Baginda digelar "Al-Amin" yang bermaksud orang yang sangat jujur dan boleh dipercayai.',
            conceptTag: 'Keperibadian Mulia',
          },
          {
            id: 't4-ks4',
            question: 'Siapakah ibu susuan yang memelihara Nabi Muhammad SAW di perkampungan Bani Sa’ad?',
            options: ['Ummu Aiman', 'Halimah as-Sa’diyah', 'Asma’ binti Abu Bakar', 'Siti Aisyah'],
            correctIndex: 1,
            explanation: 'Halimah as-Sa’diyah menyusukan dan membesarkan Nabi Muhammad SAW dengan penuh kasih sayang di perkampungan Bani Sa’ad.',
            conceptTag: 'Ibu Susuan Nabi',
          },
        ],
      },
    ],
  },
  {
    id: 'kafa_adab',
    ...SUBJECT_META.kafa_adab,
    code: 'KAFA · UPKK T4',
    tagline: 'Adab terhadap ibu bapa dan guru, adab makan minum, serta doa harian.',
    topics: [
      {
        id: 't4-kafa-adab',
        title: 'Adab Harian, Ibu Bapa & Guru',
        summary: 'Mengamalkan akhlak mulia di rumah, di sekolah dan ketika makan.',
        durationMinutes: 4,
        questions: [
          {
            id: 't4-ka1',
            question: 'Bagaimanakah adab yang betul apabila bercakap dengan ibu dan bapa?',
            options: [
              'Meninggikan suara supaya cepat didengar',
              'Menggunakan nada lembut, sopan dan menghormati mereka',
              'Memalingkan muka sambil bermain telefon',
              'Menjawab dengan kata-kata kasar ketika letih',
            ],
            correctIndex: 1,
            explanation: 'Islam mengajar kita bercakap dengan lemah lembut dan penuh hormat kepada kedua-dua ibu bapa.',
            conceptTag: 'Adab Ibu Bapa',
          },
          {
            id: 't4-ka2',
            question: 'Apakah yang sunat kita lakukan sebelum memulakan makan atau minum?',
            options: [
              'Membaca Bismillah dan doa makan serta menggunakan tangan kanan',
              'Makan menggunakan tangan kiri dengan cepat',
              'Berdiri sambil berjalan ke luar rumah',
              'Terus menyuap makanan tanpa membaca apa-apa',
            ],
            correctIndex: 0,
            explanation: 'Adab makan dalam Islam ialah membasuh tangan, membaca Bismillah serta doa, dan makan menggunakan tangan kanan.',
            conceptTag: 'Adab Makan',
          },
          {
            id: 't4-ka3',
            question: 'Kaki manakah yang disunatkan didahulukan apabila masuk ke tandas?',
            options: ['Kaki kanan', 'Kaki kiri', 'Kedua-dua kaki serentak', 'Tidak kisah kaki mana'],
            correctIndex: 1,
            explanation: 'Untuk tempat kotor seperti tandas, kita mendahulukan kaki kiri serta membaca doa masuk tandas, dan keluar dengan kaki kanan.',
            conceptTag: 'Adab Tandas',
          },
          {
            id: 't4-ka4',
            question: 'Mengapakah murid perlu menumpukan perhatian apabila guru sedang mengajar di kelas?',
            options: [
              'Supaya ilmu mudah difahami dan mendapat keberkatan',
              'Supaya boleh terus balik awal tanpa kerja rumah',
              'Supaya tidak ditegur oleh rakan sebelah',
              'Supaya buku tulis sentiasa kosong',
            ],
            correctIndex: 0,
            explanation: 'Menghormati guru dan memberi tumpuan membantu kita memahami pelajaran dengan baik serta memperoleh keberkatan ilmu.',
            conceptTag: 'Adab Menuntut Ilmu',
          },
        ],
      },
    ],
  },
  {
    id: 'kafa_jawi',
    ...SUBJECT_META.kafa_jawi,
    code: 'KAFA · UPKK T4',
    tagline: 'Mengenal huruf Jawi tambahan Melayu, mengeja suku kata mudah dan huruf pemutus.',
    topics: [
      {
        id: 't4-kafa-jawi',
        title: 'Asas Jawi & Huruf Pemutus',
        summary: 'Membaca perkataan Jawi mudah dan mengenal huruf yang tidak bersambung selepasnya.',
        durationMinutes: 4,
        questions: [
          {
            id: 't4-kj1',
            question: 'Antara berikut, yang manakah huruf tambahan Jawi khusus untuk bunyi bahasa Melayu?',
            options: ['ب ت ث', 'چ ڠ ڤ ݢ ڽ', 'س ش ص', 'ع غ ف'],
            correctIndex: 1,
            explanation: 'Huruf Jawi tambahan yang tiada dalam huruf Arab asas ialah چ (ca), ڠ (nga), ڤ (pa), ݢ (ga), ۏ (va), dan ڽ (nya).',
            conceptTag: 'Huruf Jawi',
          },
          {
            id: 't4-kj2',
            question: 'Apakah bunyi bacaan bagi perkataan Jawi "باجو"?',
            options: ['Batu', 'Baju', 'Buku', 'Baru'],
            correctIndex: 1,
            explanation: 'ب + ا = با (ba), ج + و = جو (ju). Digabungkan menjadi "بaju" (باجو).',
            conceptTag: 'Bacaan Jawi',
          },
          {
            id: 't4-kj3',
            question: 'Huruf manakah yang TIDAK boleh disambung dengan huruf selepasnya dalam tulisan Jawi?',
            options: ['ب ت ث', 'ا د ذ ر ز و', 'س ش ص', 'م ن هـ'],
            correctIndex: 1,
            explanation: 'Huruf pemutus (ا د ذ ر ز و ۏ) hanya boleh bersambung dengan huruf sebelumnya tetapi tidak bersambung dengan huruf selepasnya.',
            conceptTag: 'Huruf Pemutus',
          },
          {
            id: 't4-kj4',
            question: 'Pilih ejaan Jawi yang betul bagi perkataan "buku".',
            options: ['باكو', 'بوكو', 'بوکو', 'بيكو'],
            correctIndex: 1,
            explanation: 'ب + و = بو (bu) dan ك + و = كو (ku), jadi ejaannya ialah "بوكو".',
            conceptTag: 'Ejaan Jawi',
          },
        ],
      },
    ],
  },
  {
    id: 'kafa_arab',
    ...SUBJECT_META.kafa_arab,
    code: 'KAFA · UPKK T4',
    tagline: 'Ucapan salam harian, nombor mudah, peralatan sekolah dan ahli keluarga dalam Bahasa Arab.',
    topics: [
      {
        id: 't4-kafa-arab',
        title: 'Ucapan & Kosa Kata Asas Arab',
        summary: 'Memahami ucapan harian dan perkataan asas Bahasa Arab tahun 4.',
        durationMinutes: 4,
        questions: [
          {
            id: 't4-kar1',
            question: 'Apakah maksud ucapan Bahasa Arab "صَبَاحُ الْخَيْرِ" (Sabahul Khair)?',
            options: ['Selamat malam', 'Selamat pagi', 'Terima kasih', 'Apa khabar?'],
            correctIndex: 1,
            explanation: 'صَبَاحُ الْخَيْرِ (Sabahul Khair) bermaksud Selamat Pagi, dan jawabannya ialah صَبَاحُ النُّورِ (Sabahun Nur).',
            conceptTag: 'Ucapan Harian',
          },
          {
            id: 't4-kar2',
            question: 'Apakah maksud perkataan "كِتَابٌ" (Kitabun)?',
            options: ['Pen', 'Buku', 'Meja', 'Kerusi'],
            correctIndex: 1,
            explanation: 'كِتَابٌ (Kitabun) bermaksud buku, manakala قَلَمٌ (Qalamun) bermaksud pen.',
            conceptTag: 'Peralatan Sekolah',
          },
          {
            id: 't4-kar3',
            question: 'Apakah nombor yang diwakili oleh perkataan Arab "خَمْسَةٌ" (Khamsatun)?',
            options: ['3 (Tiga)', '4 (Empat)', '5 (Lima)', '6 (Enam)'],
            correctIndex: 2,
            explanation: 'Wahidun (1), Ithnani (2), Thalathatun (3), Arba’atun (4), Khamsatun (5).',
            conceptTag: 'Nombor Arab',
          },
          {
            id: 't4-kar4',
            question: 'Perkataan "مَدْرَسَةٌ" (Madrasatun) bermaksud:',
            options: ['Rumah', 'Sekolah', 'Masjid', 'Pasar'],
            correctIndex: 1,
            explanation: 'مَدْرَسَةٌ (Madrasatun) bermaksud sekolah.',
            conceptTag: 'Tempat',
          },
        ],
      },
    ],
  },
];

// ============================================================================
// TAHUN 5 & 6 (KSSR SEMAKAN — Umur 11–12 tahun)
// ============================================================================
const KSSR_5_6_SUBJECTS: SubjectDefinition[] = [
  {
    id: 'matematik',
    ...SUBJECT_META.matematik,
    code: 'MAT-KSSR T5/6',
    tagline: 'Nombor juta, peratus diskaun, luas segi tiga, purata dan nisbah mudah.',
    topics: [
      {
        id: 't56-mat-peratus',
        title: 'Peratus, Wang & Purata',
        summary: 'Mengira diskaun, peratusan mudah, dan nilai purata sekumpulan data.',
        durationMinutes: 5,
        questions: [
          {
            id: 't56-m1',
            question: 'Harga asal sepasang kasut sekolah ialah RM50. Kedai memberi diskaun 20%. Berapakah potongan harga kasut itu?',
            options: ['RM5', 'RM10', 'RM15', 'RM20'],
            correctIndex: 1,
            explanation: '20% daripada RM50 = (20/100) × 50 = RM10.',
            conceptTag: 'Peratus & Diskaun',
          },
          {
            id: 't56-m2',
            question: 'Markah kuiz Daniel ialah 80, 90 dan 70. Berapakah purata markah Daniel?',
            options: ['75', '80', '85', '240'],
            correctIndex: 1,
            explanation: 'Purata = Jumlah markah ÷ bilangan ujian = (80 + 90 + 70) ÷ 3 = 240 ÷ 3 = 80.',
            conceptTag: 'Purata',
          },
          {
            id: 't56-m3',
            question: 'Tukarkan 3/4 kepada bentuk peratus.',
            options: ['25%', '50%', '75%', '80%'],
            correctIndex: 2,
            explanation: '3/4 × 100% = 75%.',
            conceptTag: 'Pecahan ke Peratus',
          },
          {
            id: 't56-m4',
            question: 'Sebuah padang segi empat tepat berukuran panjang 12 m dan lebar 8 m. Berapakah luas padang itu?',
            options: ['20 m²', '40 m²', '96 m²', '48 m²'],
            correctIndex: 2,
            explanation: 'Luas segi empat tepat = Panjang × Lebar = 12 m × 8 m = 96 m².',
            conceptTag: 'Luas',
          },
        ],
      },
    ],
  },
  {
    id: 'sains',
    ...SUBJECT_META.sains,
    code: 'SCI-KSSR T5/6',
    tagline: 'Sistem peredaran darah, mikroorganisma, daya geseran dan litar elektrik asas.',
    topics: [
      {
        id: 't56-sci-tenaga',
        title: 'Elektrik, Daya & Mikroorganisma',
        summary: 'Memahami litar bersiri/selari, kesan daya geseran dan jenis mikroorganisma.',
        durationMinutes: 5,
        questions: [
          {
            id: 't56-s1',
            question: 'Organ manakah yang mengepam darah beroksigen ke seluruh badan manusia?',
            options: ['Peparu', 'Jantung', 'Perut', 'Ginjal'],
            correctIndex: 1,
            explanation: 'Jantung bertindak sebagai pam otot yang mengepam darah melalui salur darah ke seluruh tubuh.',
            conceptTag: 'Peredaran Darah',
          },
          {
            id: 't56-s2',
            question: 'Mengapakah tapak kasut sukan mempunyai corak alur yang kasar?',
            options: [
              'Supaya kasut kelihatan cantik',
              'Untuk menambahkan daya geseran agar tidak tergelincir',
              'Untuk mengurangkan berat kasut',
              'Supaya kasut cepat kering',
            ],
            correctIndex: 1,
            explanation: 'Corak kasar meningkatkan daya geseran antara tapak kasut dan lantai supaya pemakainya tidak mudah tergelincir.',
            conceptTag: 'Daya Geseran',
          },
          {
            id: 't56-s3',
            question: 'Yis digunakan dalam pembuatan roti supaya doh mengembang. Yis tergolong dalam kumpulan:',
            options: ['Bakteria', 'Kulat (Fungi)', 'Virus', 'Alga'],
            correctIndex: 1,
            explanation: 'Yis ialah mikroorganisma jenis kulat yang bernafas dan membebaskan gas karbon dioksida untuk menaikkan adunan roti.',
            conceptTag: 'Mikroorganisma',
          },
        ],
      },
    ],
  },
  {
    id: 'sejarah',
    ...SUBJECT_META.sejarah,
    code: 'SEJ-KSSR T5/6',
    tagline: 'Institusi Yang di-Pertuan Agong, identiti negara dan pembentukan Malaysia.',
    topics: [
      {
        id: 't56-sej-negara',
        title: 'Identiti & Pembentukan Malaysia',
        summary: 'Memahami Rukun Negara, Jalur Gemilang dan tahun penubuhan Malaysia.',
        durationMinutes: 4,
        questions: [
          {
            id: 't56-sj1',
            question: 'Bilakah tarikh rasmi penubuhan Persekutuan Malaysia?',
            options: ['31 Ogos 1957', '16 September 1963', '31 Ogos 1963', '16 September 1957'],
            correctIndex: 1,
            explanation: 'Malaysia ditubuhkan secara rasmi pada 16 September 1963 melibatkan Tanah Melayu, Sabah, Sarawak dan Singapura pada waktu itu.',
            conceptTag: 'Hari Malaysia',
          },
          {
            id: 't56-sj2',
            question: 'Berapakah jumlah jalur merah dan putih pada bendera Jalur Gemilang?',
            options: ['12 jalur', '13 jalur', '14 jalur', '15 jalur'],
            correctIndex: 2,
            explanation: '14 jalur melambangkan 13 buah negeri dan Wilayah Persekutuan di Malaysia.',
            conceptTag: 'Jalur Gemilang',
          },
          {
            id: 't56-sj3',
            question: 'Prinsip Rukun Negara yang pertama ialah:',
            options: [
              'Kesetiaan kepada Raja dan Negara',
              'Kepercayaan kepada Tuhan',
              'Keluhuran Perlembagaan',
              'Kesopanan dan Kesusilaan',
            ],
            correctIndex: 1,
            explanation: 'Lima prinsip Rukun Negara bermula dengan "Kepercayaan kepada Tuhan".',
            conceptTag: 'Rukun Negara',
          },
        ],
      },
    ],
  },
  {
    id: 'bahasa_melayu',
    ...SUBJECT_META.bahasa_melayu,
    code: 'BM-KSSR T5/6',
    tagline: 'Kata ganda, ayat aktif dan pasif, serta peribahasa sekolah rendah.',
    topics: [
      {
        id: 't56-bm-ayat',
        title: 'Ayat Aktif, Imbuhan & Peribahasa',
        summary: 'Membina ayat gramatis dan memahami peribahasa tahap atas sekolah rendah.',
        durationMinutes: 4,
        questions: [
          {
            id: 't56-bm1',
            question: 'Pilih ayat yang menggunakan kata ganda berentak dengan betul:',
            options: [
              'Suasana di pasar malam itu sungguh riuh-rendah.',
              'Adik makan nasi goreng-goreng di kantin.',
              'Mereka berjalan lambat-cepat ke kelas.',
              'Bunga itu berwarna merah-biru sekali.',
            ],
            correctIndex: 0,
            explanation: '"Riuh-rendah" ialah kata ganda berentak yang tepat bagi menggambarkan suasana bising dan meriah.',
            conceptTag: 'Kata Ganda',
          },
          {
            id: 't56-bm2',
            question: 'Apakah maksud peribahasa "bagai mencurah air ke daun keladi"?',
            options: [
              'Menyiram pokok di waktu pagi',
              'Nasihat yang tidak diendahkan atau sia-sia sahaja',
              'Pekerjaan yang disiapkan dengan sangat cepat',
              'Kasih sayang antara ibu dan anak',
            ],
            correctIndex: 1,
            explanation: 'Air tidak melekat pada daun keladi, melambangkan nasihat yang tidak diterima atau masuk telinga kanan keluar telinga kiri.',
            conceptTag: 'Peribahasa',
          },
        ],
      },
    ],
  },
  {
    id: 'english',
    ...SUBJECT_META.english,
    code: 'ENG-YEAR 5/6',
    tagline: 'Future forms, conjunctions, passive basics and comprehension skills.',
    topics: [
      {
        id: 't56-eng-grammar',
        title: 'Conjunctions & Tenses',
        summary: 'Connecting ideas smoothly and using past continuous and future tenses.',
        durationMinutes: 4,
        questions: [
          {
            id: 't56-e1',
            question: 'While Farah ______ her homework, the lights suddenly went out.',
            options: ['is doing', 'was doing', 'did', 'does'],
            correctIndex: 1,
            explanation: 'We use Past Continuous ("was doing") for an ongoing action in the past that was interrupted by another event.',
            conceptTag: 'Past Continuous',
          },
          {
            id: 't56-e2',
            question: '______ it was raining heavily, the boys continued their football match.',
            options: ['Because', 'Although', 'So', 'Therefore'],
            correctIndex: 1,
            explanation: '"Although" introduces a contrast between the heavy rain and continuing the match.',
            conceptTag: 'Conjunctions',
          },
        ],
      },
    ],
  },
  {
    id: 'kafa_ulum',
    ...SUBJECT_META.kafa_ulum,
    code: 'KAFA · UPKK T5/6',
    tagline: 'Fokus peperiksaan UPKK: Sifat 20 Allah, Kitab Samawi, tayamum, puasa, zakat fitrah dan rukun solat.',
    topics: [
      {
        id: 'upkk-ulum-akidah',
        title: 'Akidah UPKK: Sifat 20 & Kitab Allah',
        summary: 'Memahami sifat Wajib dan Mustahil bagi Allah serta beriman kepada kitab-kitab suci.',
        durationMinutes: 5,
        questions: [
          {
            id: 'upkk-ua1',
            question: 'Sifat Wajib bagi Allah "Wahdaniyah" (وَحْدَانِيَّة) bermaksud Allah itu:',
            options: ['Maha Berkuasa', 'Maha Esa (Tunggal)', 'Maha Mengetahui', 'Maha Mendengar'],
            correctIndex: 1,
            explanation: 'Wahdaniyah bermaksud Allah SWT Maha Esa pada zat, sifat, dan perbuatan-Nya; tiada sekutu bagi-Nya.',
            conceptTag: 'Sifat Wajib Allah',
          },
          {
            id: 'upkk-ua2',
            question: 'Apakah sifat Mustahil bagi Allah yang menjadi lawan kepada sifat "Baqa’" (Kekal)?',
            options: ['Adam (Tiada)', 'Fana’ (Binasa)', 'Huduth (Baharu)', 'Ajzun (Lemah)'],
            correctIndex: 1,
            explanation: 'Allah bersifat Baqa’ (kekal selama-lamanya), maka mustahil Allah bersifat Fana’ (binasa atau rosak).',
            conceptTag: 'Sifat Mustahil',
          },
          {
            id: 'upkk-ua3',
            question: 'Kitab Zabur telah diturunkan oleh Allah SWT kepada:',
            options: ['Nabi Musa AS', 'Nabi Daud AS', 'Nabi Isa AS', 'Nabi Muhammad SAW'],
            correctIndex: 1,
            explanation: 'Taurat (Nabi Musa AS), Zabur (Nabi Daud AS), Injil (Nabi Isa AS), dan Al-Quran (Nabi Muhammad SAW).',
            conceptTag: 'Kitab-Kitab Allah',
          },
          {
            id: 'upkk-ua4',
            question: 'Nama Allah "Al-Khaliq" (الْخَالِقُ) bermaksud:',
            options: ['Yang Maha Pemurah', 'Yang Maha Pencipta', 'Yang Maha Pengampun', 'Yang Maha Pemberi Rezeki'],
            correctIndex: 1,
            explanation: 'Al-Khaliq bermaksud Allah Maha Pencipta yang menciptakan seluruh alam semesta daripada tiada kepada ada.',
            conceptTag: 'Asmaul Husna',
          },
        ],
      },
      {
        id: 'upkk-ulum-ibadah',
        title: 'Ibadah UPKK: Tayamum, Puasa & Zakat',
        summary: 'Syarat tayamum, perkara membatalkan puasa, zakat fitrah dan rukun solat.',
        durationMinutes: 5,
        questions: [
          {
            id: 'upkk-ui1',
            question: 'Apakah alat yang digunakan untuk bertayamum sebagai ganti wuduk atau mandi wajib apabila tiada air?',
            options: ['Air hujan', 'Debu tanah yang suci', 'Daun kering', 'Pasir pantai yang basah'],
            correctIndex: 1,
            explanation: 'Tayamum dilakukan dengan menyapu debu tanah yang suci ke muka dan kedua-dua tangan hingga ke siku.',
            conceptTag: 'Tayamum',
          },
          {
            id: 'upkk-ui2',
            question: 'Antara berikut, perkara manakah yang membatalkan puasa Ramadan?',
            options: [
              'Mandi pada waktu tengah hari kerana panas',
              'Makan atau minum dengan sengaja pada siang hari',
              'Tidur sebentar di waktu petang',
              'Menggosok gigi sebelum waktu Zohor',
            ],
            correctIndex: 1,
            explanation: 'Makan, minum, atau memasukkan sesuatu ke dalam rongga terbuka dengan sengaja pada siang hari membatalkan puasa.',
            conceptTag: 'Puasa Ramadan',
          },
          {
            id: 'upkk-ui3',
            question: 'Bilakah waktu yang paling afdal (utama) untuk menunaikan Zakat Fitrah?',
            options: [
              'Selepas solat Hari Raya Aidilfitri',
              'Pada pagi Hari Raya Aidilfitri sebelum solat sunat Aidilfitri',
              'Pada hari ketiga Hari Raya',
              'Pada bulan Syaban',
            ],
            correctIndex: 1,
            explanation: 'Waktu afdal membayar Zakat Fitrah ialah selepas solat Subuh 1 Syawal sehingga sebelum solat sunat Hari Raya Aidilfitri.',
            conceptTag: 'Zakat Fitrah',
          },
          {
            id: 'upkk-ui4',
            question: 'Manakah antara berikut tergolong dalam Rukun Qauli (rukun bacaan) di dalam solat?',
            options: ['Rukuk dengan tamakninah', 'Membaca Surah al-Fatihah', 'Sujud dua kali', 'Berdiri betul'],
            correctIndex: 1,
            explanation: 'Rukun Qauli ialah rukun yang dilafazkan seperti Takbiratul Ihram, Surah al-Fatihah, Tahiyat Akhir, Selawat, dan Salam pertama.',
            conceptTag: 'Rukun Solat',
          },
        ],
      },
    ],
  },
  {
    id: 'kafa_sirah',
    ...SUBJECT_META.kafa_sirah,
    code: 'KAFA · UPKK T5/6',
    tagline: 'Wahyu pertama di Gua Hira’, peristiwa Hijrah ke Madinah dan Pembukaan Kota Mekah.',
    topics: [
      {
        id: 'upkk-sirah-nabi',
        title: 'Wahyu, Hijrah & Madinah (UPKK)',
        summary: 'Peristiwa penting kerasulan Nabi Muhammad SAW daripada Gua Hira’ hingga Fathu Makkah.',
        durationMinutes: 5,
        questions: [
          {
            id: 'upkk-sr1',
            question: 'Di manakah Nabi Muhammad SAW menerima wahyu pertama iaitu Surah al-Alaq ayat 1 hingga 5?',
            options: ['Gua Thur', 'Gua Hira’', 'Bukit Uhud', 'Padang Arafah'],
            correctIndex: 1,
            explanation: 'Nabi Muhammad SAW menerima wahyu pertama daripada Malaikat Jibril AS di Gua Hira’ pada 17 Ramadan.',
            conceptTag: 'Wahyu Pertama',
          },
          {
            id: 'upkk-sr2',
            question: 'Siapakah sahabat setia yang menemani Rasulullah SAW berhijrah ke Madinah dan bersembunyi di Gua Thur?',
            options: ['Umar al-Khattab RA', 'Abu Bakar as-Siddiq RA', 'Uthman bin Affan RA', 'Ali bin Abi Talib RA'],
            correctIndex: 1,
            explanation: 'Saidina Abu Bakar as-Siddiq RA menemani Nabi SAW dalam perjalanan Hijrah manakala Ali RA menggantikan tempat tidur Baginda.',
            conceptTag: 'Peristiwa Hijrah',
          },
          {
            id: 'upkk-sr3',
            question: 'Apakah nama asal Kota Madinah al-Munawwarah sebelum peristiwa Hijrah?',
            options: ['Taif', 'Yathrib', 'Hudaibiyah', 'Syam'],
            correctIndex: 1,
            explanation: 'Sebelum kedatangan Nabi SAW, Madinah dikenali sebagai Yathrib dan kemudian ditukar kepada Madinatun Nabi / al-Munawwarah.',
            conceptTag: 'Hijrah Madinah',
          },
          {
            id: 'upkk-sr4',
            question: 'Apakah masjid pertama yang dibina oleh Rasulullah SAW sebaik tiba di pinggir Madinah semasa Hijrah?',
            options: ['Masjidil Haram', 'Masjid Quba’', 'Masjid al-Aqsa', 'Masjid Nabawi'],
            correctIndex: 1,
            explanation: 'Masjid Quba’ ialah masjid pertama dalam sejarah Islam yang diasaskan oleh Rasulullah SAW ketika singgah di Quba’.',
            conceptTag: 'Masjid Pertama',
          },
          {
            id: 'upkk-sr5',
            question: 'Bilakah berlakunya peristiwa Pembukaan Kota Mekah (Fathu Makkah) tanpa pertumpahan darah?',
            options: ['Tahun 2 Hijrah', 'Tahun 6 Hijrah', 'Tahun 8 Hijrah', 'Tahun 10 Hijrah'],
            correctIndex: 2,
            explanation: 'Fathu Makkah berlaku pada bulan Ramadan tahun 8 Hijrah dan Rasulullah SAW memaafkan penduduk Mekah.',
            conceptTag: 'Fathu Makkah',
          },
        ],
      },
    ],
  },
  {
    id: 'kafa_adab',
    ...SUBJECT_META.kafa_adab,
    code: 'KAFA · UPKK T5/6',
    tagline: 'Adab di masjid, adab menziarahi orang sakit, adab berjiran dan adab membaca al-Quran.',
    topics: [
      {
        id: 'upkk-adab-islamiah',
        title: 'Adab Masjid, Jiran & Al-Quran (UPKK)',
        summary: 'Mempraktikkan akhlak Islamiah dalam komuniti dan ibadah mengikut sukatan UPKK.',
        durationMinutes: 5,
        questions: [
          {
            id: 'upkk-ad1',
            question: 'Apakah yang sunat dilakukan sebaik sahaja kita melangkah masuk ke dalam masjid?',
            options: [
              'Mendahulukan kaki kiri dan bersembang kuat',
              'Mendahulukan kaki kanan, berniat iktikaf dan menunaikan solat sunat Tahiyyatul Masjid',
              'Terus berbaring di ruang solat utama',
              'Membuka kasut di atas permaidani masjid',
            ],
            correctIndex: 1,
            explanation: 'Adab masuk masjid ialah mendahulukan kaki kanan, membaca doa, berniat iktikaf dan solat sunat Tahiyyatul Masjid dua rakaat.',
            conceptTag: 'Adab Masjid',
          },
          {
            id: 'upkk-ad2',
            question: 'Apakah adab yang baik ketika menziarahi rakan atau saudara yang sedang sakit?',
            options: [
              'Duduk terlalu lama sehingga pesakit kepenatan',
              'Mendoakan kesembuhannya dan memberi kata-kata semangat yang menggembirakan',
              'Bercakap tentang berita buruk dengan suara kuat',
              'Membawa makanan yang dilarang oleh doktor',
            ],
            correctIndex: 1,
            explanation: 'Ketika menziarahi pesakit, kita digalakkan mendoakan kesembuhannya, menenangkan hatinya, dan tidak berlama-lama.',
            conceptTag: 'Adab Ziarah Sakit',
          },
          {
            id: 'upkk-ad3',
            question: 'Apakah hikmah utama mengamalkan adab sopan terhadap jiran tetangga?',
            options: [
              'Mengeratkan silaturahim dan mewujudkan kejiranan yang aman harmoni',
              'Supaya jiran tidak pernah menegur kita',
              'Memudahkan kita membuang sampah di halaman jiran',
              'Menunjukkan kekayaan keluarga kepada orang ramai',
            ],
            correctIndex: 0,
            explanation: 'Berbuat baik kepada jiran mengukuhkan perpaduan, saling membantu ketika susah dan menjaga keselamatan kawasan perumahan.',
            conceptTag: 'Adab Berjiran',
          },
          {
            id: 'upkk-ad4',
            question: 'Apakah adab yang dituntut sebelum menyentuh dan membaca mushaf al-Quran?',
            options: [
              'Berwuduk, berpakaian bersih dan menghadap kiblat jika mampu',
              'Membaca sambil berlari di padang',
              'Meletakkan al-Quran di atas lantai',
              'Membaca dengan tergesa-gesa tanpa tajwid',
            ],
            correctIndex: 0,
            explanation: 'Umat Islam disyaratkan berwuduk untuk memegang mushaf al-Quran serta membacanya dengan tertib dan bertajwid.',
            conceptTag: 'Adab Al-Quran',
          },
        ],
      },
    ],
  },
  {
    id: 'kafa_jawi',
    ...SUBJECT_META.kafa_jawi,
    code: 'KAFA · UPKK T5/6',
    tagline: 'Menyambung dan menceraikan huruf Jawi, imbuhan Jawi, kata pinjaman dan asas Khat.',
    topics: [
      {
        id: 'upkk-jawi-khat',
        title: 'Ejaan Jawi, Imbuhan & Khat (UPKK)',
        summary: 'Menguasai ejaan Jawi moden, kata berimbuhan dan pengenalan seni tulisan Khat.',
        durationMinutes: 5,
        questions: [
          {
            id: 'upkk-jw1',
            question: 'Ceraikan perkataan Jawi "سكوله" kepada huruf tunggal yang betul (dari kanan ke kiri).',
            options: ['س ك و ل ه', 'ش ك و ل ح', 'س ق و ل ه', 'ص ك و ل ة'],
            correctIndex: 0,
            explanation: 'Perkataan "سكوله" (sekolah) terdiri daripada 5 huruf tunggal iaitu س (sin), ك (kaf), و (wau), ل (lam), dan ه (ha).',
            conceptTag: 'Cerakin Huruf',
          },
          {
            id: 'upkk-jw2',
            question: 'Pilih ejaan Jawi yang betul bagi perkataan berimbuhan "membaca".',
            options: ['ممباچا', 'ممباچ', 'مباچ', 'ممبچا'],
            correctIndex: 1,
            explanation: 'Imbuhan "mem-" (ممـ) + kata dasar "باچ" (baca, tanpa alif di hujung suku kata terbuka ca) menjadi "ممباچ".',
            conceptTag: 'Imbuhan Jawi',
          },
          {
            id: 'upkk-jw3',
            question: 'Apakah padanan Rumi bagi perkataan Jawi kata pinjaman "كومڤوتر"?',
            options: ['Kamera', 'Komputer', 'Kalkulator', 'Kompas'],
            correctIndex: 1,
            explanation: 'ك (k) + و (o) + م (m) + ڤ (p) + و (u) + ت (t) + ر (r) dibaca sebagai "komputer".',
            conceptTag: 'Kata Pinjaman',
          },
          {
            id: 'upkk-jw4',
            question: 'Antara jenis seni khat berikut, yang manakah lazim digunakan dalam penulisan al-Quran dan buku kerana bentuk hurufnya kemas dan mudah dibaca?',
            options: ['Khat Nasakh', 'Khat Diwani Jali', 'Khat Kufi Murabba’', 'Khat Ijazah'],
            correctIndex: 0,
            explanation: 'Khat Nasakh terkenal dengan bentuk huruf yang jelas, seragam dan mudah dibaca untuk cetakan al-Quran serta latihan sekolah.',
            conceptTag: 'Seni Khat',
          },
        ],
      },
    ],
  },
  {
    id: 'kafa_arab',
    ...SUBJECT_META.kafa_arab,
    code: 'KAFA · UPKK T5/6',
    tagline: 'Dhomir (kata ganti nama), kata arah, kosa kata sekolah dan dialog ringkas UPKK.',
    topics: [
      {
        id: 'upkk-arab-lughah',
        title: 'Kosa Kata, Dhomir & Dialog (UPKK)',
        summary: 'Latihan Bahasa Arab UPKK: kata ganti nama, kata arah, dan perbualan pendek.',
        durationMinutes: 5,
        questions: [
          {
            id: 'upkk-ar1',
            question: 'Dalam tatabahasa Arab (Dhomir), apakah perbezaan maksud antara "هُوَ" (Huwa) dan "هِيَ" (Hiya)?',
            options: [
              'Huwa = Dia lelaki, Hiya = Dia perempuan',
              'Huwa = Saya, Hiya = Kamu',
              'Huwa = Mereka, Hiya = Kami',
              'Huwa = Ini, Hiya = Itu',
            ],
            correctIndex: 0,
            explanation: 'هُوَ (Huwa) merujuk kepada seorang lelaki, manakala هِيَ (Hiya) merujuk kepada seorang perempuan.',
            conceptTag: 'Dhomir Asas',
          },
          {
            id: 'upkk-ar2',
            question: 'Apakah maksud perkataan Bahasa Arab "مُعَلِّمٌ" (Mu’allimun)?',
            options: ['Murid lelaki', 'Guru lelaki', 'Doktor lelaki', 'Bapa saudara'],
            correctIndex: 1,
            explanation: 'مُعَلِّمٌ (Mu’allimun) bermaksud guru lelaki, manakala مُعَلِّمَةٌ (Mu’allimatun) bermaksud guru perempuan.',
            conceptTag: 'Kosa Kata Sekolah',
          },
          {
            id: 'upkk-ar3',
            question: 'Jika rakan bertanya "كَيْفَ حَالُكَ؟" (Kaifa haluka?), apakah jawapan yang paling tepat?',
            options: [
              'إِلَى اللِّقَاءِ (Ila al-liqa’)',
              'بِخَيْرٍ، وَالْحَمْدُ لِلَّهِ (Bikhairin, walhamdulillah)',
              'عَفْوًا (Afwan)',
              'مَعَ السَّلَامَةِ (Ma’as salamah)',
            ],
            correctIndex: 1,
            explanation: '"Kaifa haluka?" bermaksud "Apa khabar?". Jawapannya ialah "Bikhairin, walhamdulillah" (Sihat/baik, segala puji bagi Allah).',
            conceptTag: 'Dialog Harian',
          },
          {
            id: 'upkk-ar4',
            question: 'Apakah maksud kata arah "أَمَامَ" (Amama) dan "وَرَاءَ" (Wara’a)?',
            options: [
              'Atas dan Bawah',
              'Di hadapan dan Di belakang',
              'Kanan dan Kiri',
              'Di dalam dan Di luar',
            ],
            correctIndex: 1,
            explanation: 'أَمَامَ (Amama) bermaksud di hadapan, manakala وَرَاءَ (Wara’a) bermaksud di belakang.',
            conceptTag: 'Kata Arah',
          },
        ],
      },
    ],
  },
];

// ============================================================================
// TINGKATAN 1–3 (KSSM MENENGAH RENDAH)
// ============================================================================
const KSSM_1_3_SUBJECTS: SubjectDefinition[] = [
  {
    id: 'matematik',
    ...SUBJECT_META.matematik,
    code: 'MAT-KSSM T1-3',
    tagline: 'Nombor nisbah, algebra linear, nisbah kadaran dan geometri poligon.',
    topics: [
      {
        id: 'mat-algebra',
        title: 'Persamaan Linear & Algebra',
        summary: 'Memahami pemboleh ubah, ungkapan algebra, dan penyelesaian persamaan satu pemboleh ubah.',
        durationMinutes: 6,
        questions: [
          {
            id: 'mat-q1',
            question: 'Selesaikan persamaan linear berikut untuk mencari nilai x: 3x + 7 = 22',
            options: ['x = 3', 'x = 5', 'x = 7', 'x = 15'],
            correctIndex: 1,
            explanation: 'Tolak 7 daripada kedua-dua belah: 3x = 22 - 7 = 15. Kemudian bahagikan dengan 3: x = 15 / 3 = 5.',
            conceptTag: 'Persamaan Linear',
          },
          {
            id: 'mat-q2',
            question: 'Kembangkan ungkapan algebra: 4(2y - 3) + 5y',
            options: ['13y - 12', '8y - 12', '13y - 3', '6y - 12'],
            correctIndex: 0,
            explanation: 'Kembangkan kurungan dahulu: 4(2y) - 4(3) = 8y - 12. Kemudian kumpulkan sebutan serupa: 8y + 5y - 12 = 13y - 12.',
            conceptTag: 'Kembangan Ungkapan',
          },
          {
            id: 'mat-q3',
            question: 'Jika harga 4 buah buku ialah RM28.80, berapakah harga bagi 7 buah buku yang sama?',
            options: ['RM48.60', 'RM50.40', 'RM52.20', 'RM49.00'],
            correctIndex: 1,
            explanation: 'Harga sebuah buku = RM28.80 / 4 = RM7.20. Maka harga 7 buah buku = RM7.20 × 7 = RM50.40.',
            conceptTag: 'Kadar & Kadaran',
          },
          {
            id: 'mat-q4',
            question: 'Nisbah bilangan guli merah kepada guli biru ialah 3 : 5. Jika jumlah keseluruhan guli ialah 64 biji, berapakah bilangan guli biru?',
            options: ['24', '32', '40', '48'],
            correctIndex: 2,
            explanation: 'Jumlah bahagian nisbah = 3 + 5 = 8 bahagian. 1 bahagian = 64 / 8 = 8 biji. Guli biru = 5 × 8 = 40 biji.',
            conceptTag: 'Nisbah & Kadaran',
          },
          {
            id: 'mat-q5',
            question: 'Antara berikut, yang manakah kecerunan bagi garis lurus y = -2x + 9?',
            options: ['9', '2', '-2', '-9'],
            correctIndex: 2,
            explanation: 'Dalam bentuk piawai persamaan garis lurus y = mx + c, m ialah kecerunan dan c ialah pintasan-y. Jadi kecerunan m = -2.',
            conceptTag: 'Garis Lurus',
          },
        ],
      },
      {
        id: 'mat-geometri',
        title: 'Geometri, Sudut & Perimeter',
        summary: 'Mengira sudut pedalaman poligon, luas bulatan, serta teorem Pythagoras.',
        durationMinutes: 5,
        questions: [
          {
            id: 'mat-g1',
            question: 'Berapakah hasil tambah sudut pedalaman bagi sebuah pentagon sekata?',
            options: ['360°', '540°', '720°', '180°'],
            correctIndex: 1,
            explanation: 'Formula hasil tambah sudut pedalaman poligon = (n - 2) × 180°. Untuk pentagon (n = 5): (5 - 2) × 180° = 540°.',
            conceptTag: 'Poligon',
          },
          {
            id: 'mat-g2',
            question: 'Sebuah segi tiga bersudut tegak mempunyai sisi 6 cm dan 8 cm. Berapakah panjang hipotenusnya?',
            options: ['10 cm', '12 cm', '14 cm', '9 cm'],
            correctIndex: 0,
            explanation: 'Menggunakan Teorem Pythagoras: c² = 6² + 8² = 36 + 64 = 100. Maka c = √100 = 10 cm.',
            conceptTag: 'Teorem Pythagoras',
          },
          {
            id: 'mat-g3',
            question: 'Sebuah bulatan mempunyai jejari 7 cm. Hitung lilitan bulatan tersebut (guna π = 22/7).',
            options: ['22 cm', '44 cm', '154 cm', '38.5 cm'],
            correctIndex: 1,
            explanation: 'Formula lilitan bulatan = 2πj = 2 × (22/7) × 7 = 44 cm.',
            conceptTag: 'Bulatan',
          },
        ],
      },
    ],
  },
  {
    id: 'sains',
    ...SUBJECT_META.sains,
    code: 'SCI-KSSM T1-3',
    tagline: 'Biologi sel, sistem pengangkutan tumbuhan, asid alkali dan hukum cahaya.',
    topics: [
      {
        id: 'sci-tumbuhan',
        title: 'Sel, Fotosintesis & Pengangkutan',
        summary: 'Memahami fungsi xilem, floem, kloroplas, dan kadar fotosintesis dalam tumbuhan hijau.',
        durationMinutes: 6,
        questions: [
          {
            id: 'sci-q1',
            question: 'Tisu vaskular manakah yang berfungsi mengangkut air dan garam mineral dari akar ke daun?',
            options: ['Floem', 'Xilem', 'Epidermis', 'Kambium'],
            correctIndex: 1,
            explanation: 'Xilem mengangkut air dan mineral terlarut sehala dari akar ke bahagian atas tumbuhan, manakala floem mengangkut makanan (sukrosa).',
            conceptTag: 'Sistem Vaskular',
          },
          {
            id: 'sci-q2',
            question: 'Apakah gas yang dibebaskan sebagai hasil sampingan semasa proses fotosintesis?',
            options: ['Karbon dioksida', 'Nitrogen', 'Oksigen', 'Hidrogen'],
            correctIndex: 2,
            explanation: 'Dalam fotosintesis, tumbuhan menggunakan karbon dioksida dan air dengan kehadiran cahaya matahari untuk menghasilkan glukosa dan membebaskan oksigen.',
            conceptTag: 'Fotosintesis',
          },
          {
            id: 'sci-q3',
            question: 'Organel sel manakah yang menjadi tapak berlakunya respirasi sel untuk menjana tenaga (ATP)?',
            options: ['Vakuol', 'Mitokondria', 'Ribosom', 'Dinding sel'],
            correctIndex: 1,
            explanation: 'Mitokondria ialah pusat janakuasa sel di mana pengoksidaan glukosa berlaku bagi menghasilkan tenaga kimia ATP.',
            conceptTag: 'Struktur Sel',
          },
        ],
      },
      {
        id: 'sci-kimia',
        title: 'Asid, Alkali & Optik',
        summary: 'Skala pH, tindak balas peneutralan, dan pembiasan cahaya melalui prisma.',
        durationMinutes: 5,
        questions: [
          {
            id: 'sci-k1',
            question: 'Larutan X menukarkan kertas litmus biru kepada merah dan mempunyai nilai pH 3. Apakah sifat larutan X?',
            options: ['Alkali kuat', 'Neutral', 'Berasid', 'Alkali lemah'],
            correctIndex: 2,
            explanation: 'Bahan dengan pH kurang daripada 7 adalah berasid dan menukarkan kertas litmus biru kepada merah.',
            conceptTag: 'Skala pH',
          },
          {
            id: 'sci-k2',
            question: 'Apakah hasil tindak balas peneutralan antara asid hidroklorik dengan larutan natrium hidroksida?',
            options: ['Garam dan gas hidrogen', 'Garam dan air', 'Air dan oksigen', 'Garam dan karbon dioksida'],
            correctIndex: 1,
            explanation: 'Asid + Alkali → Garam + Air. Asid hidroklorik + Natrium hidroksida menghasilkan natrium klorida (garam) dan air.',
            conceptTag: 'Peneutralan',
          },
        ],
      },
    ],
  },
  {
    id: 'sejarah',
    ...SUBJECT_META.sejarah,
    code: 'SEJ-KSSM T1-3',
    tagline: 'Warisan Kesultanan Melayu Melaka, sistem pelabuhan dan perjuangan tokoh tempatan.',
    topics: [
      {
        id: 'sej-melaka',
        title: 'Kesultanan Melayu Melaka',
        summary: 'Pengasasan Melaka, Undang-Undang Laut Melaka, dan peranan pelabuhan entrepot.',
        durationMinutes: 5,
        questions: [
          {
            id: 'sej-q1',
            question: 'Apakah tugas utama Syahbandar di pelabuhan Kesultanan Melayu Melaka?',
            options: [
              'Mengetuai angkatan tentera laut',
              'Menguruskan pentadbiran pelabuhan dan kebajikan pedagang',
              'Menulis surat diraja kepada negara luar',
              'Mengutip cukai tanah di kawasan pedalaman',
            ],
            correctIndex: 1,
            explanation: 'Syahbandar bertanggungjawab mengurus hal ehwal pelabuhan, memeriksa alat timbang sukat, dan menjaga kebajikan pedagang asing.',
            conceptTag: 'Pentadbiran Pelabuhan',
          },
          {
            id: 'sej-q2',
            question: 'Mengapakah angin monsun memainkan peranan penting kepada kemajuan perdagangan Melaka?',
            options: [
              'Menyuburkan tanaman padi di sekitar kota',
              'Menentukan jadual pelayaran pedagang dari Timur dan Barat',
              'Menghalang serangan lanun sepanjang tahun',
              'Menurunkan suhu pelabuhan ketika musim kemarau',
            ],
            correctIndex: 1,
            explanation: 'Pedagang dari China (Monsun Timur Laut) dan India/Arab (Monsun Barat Daya) singgah dan bertukar barang di Melaka sementara menunggu perubahan angin.',
            conceptTag: 'Pelabuhan Entrepot',
          },
        ],
      },
    ],
  },
  {
    id: 'bahasa_melayu',
    ...SUBJECT_META.bahasa_melayu,
    code: 'BM-KSSM T1-3',
    tagline: 'Penguasaan tatabahasa, kata sendi nama, imbuhan tepat dan peribahasa.',
    topics: [
      {
        id: 'bm-tatabahasa',
        title: 'Tatabahasa, Imbuhan & Peribahasa',
        summary: 'Membezakan kata kerja transitif, kata sendi nama tepat, serta maksud peribahasa Melayu.',
        durationMinutes: 5,
        questions: [
          {
            id: 'bm-q1',
            question: 'Pilih ayat yang menggunakan kata sendi nama dengan betul:',
            options: [
              'Hadiah ini diberikan kepada ibu di hari lahirnya.',
              'Pertandingan pidato itu berlangsung dari pagi hingga ke petang.',
              'Ali berasal daripada Kampung Baru.',
              'Mesyuarat itu membincangkan tentang masalah disiplin.',
            ],
            correctIndex: 1,
            explanation: '"Dari... hingga ke..." digunakan dengan tepat untuk menyatakan tempoh masa.',
            conceptTag: 'Kata Sendi Nama',
          },
          {
            id: 'bm-q2',
            question: 'Apakah maksud peribahasa "seperti aur dengan tebing"?',
            options: [
              'Orang yang cepat lupa akan budi baik',
              'Tolong-menolong dan hidup bermuafakat antara satu sama lain',
              'Melakukan sesuatu pekerjaan secara tergesa-gesa',
              'Bersikap sombong apabila memperoleh kejayaan',
            ],
            correctIndex: 1,
            explanation: '"Seperti aur dengan tebing" melambangkan hubungan saling bergantung dan tolong-menolong.',
            conceptTag: 'Peribahasa',
          },
        ],
      },
    ],
  },
  {
    id: 'english',
    ...SUBJECT_META.english,
    code: 'ENG-PT3/CEFR',
    tagline: 'Subject-verb agreement, conditionals, idioms and reading comprehension.',
    topics: [
      {
        id: 'eng-grammar',
        title: 'Tenses, Prepositions & Idioms',
        summary: 'Mastering subject-verb agreement, conditionals, and idiomatic expressions.',
        durationMinutes: 5,
        questions: [
          {
            id: 'eng-q1',
            question: 'Choose the best option: "Neither Aiman nor his classmates ____ ready for the science exhibition yet."',
            options: ['is', 'are', 'was', 'has been'],
            correctIndex: 1,
            explanation: 'With "neither... nor...", the verb agrees with the nearer subject ("his classmates"), so "are" is correct.',
            conceptTag: 'Subject-Verb Agreement',
          },
          {
            id: 'eng-q2',
            question: 'What does the idiom "burn the midnight oil" mean?',
            options: [
              'To waste resources unnecessarily',
              'To study or work late into the night',
              'To lose one’s temper quickly',
              'To travel across long distances',
            ],
            correctIndex: 1,
            explanation: '"Burn the midnight oil" refers to staying up late working or studying hard.',
            conceptTag: 'Idioms',
          },
        ],
      },
    ],
  },
];

// ============================================================================
// TINGKATAN 4–5 (KSSM SPM)
// ============================================================================
const KSSM_4_5_SUBJECTS: SubjectDefinition[] = [
  {
    id: 'matematik',
    ...SUBJECT_META.matematik,
    code: 'MAT-SPM T4/5',
    tagline: 'Fungsi kuadratik, set & logik matematik, kebarangkalian serta statistik.',
    topics: [
      {
        id: 'spm-mat-kuadratik',
        title: 'Fungsi Kuadratik & Kebarangkalian',
        summary: 'Menentukan punca persamaan kuadratik, titik pusingan, serta kebarangkalian peristiwa.',
        durationMinutes: 6,
        questions: [
          {
            id: 'spm-m1',
            question: 'Cari punca-punca bagi persamaan kuadratik x² - 5x + 6 = 0.',
            options: ['x = 1, 6', 'x = 2, 3', 'x = -2, -3', 'x = -1, 6'],
            correctIndex: 1,
            explanation: 'Faktorkan kepada (x - 2)(x - 3) = 0. Maka x = 2 atau x = 3.',
            conceptTag: 'Fungsi Kuadratik',
          },
          {
            id: 'spm-m2',
            question: 'Sebiji dadu adil dilambung sekali. Berapakah kebarangkalian mendapat nombor perdana?',
            options: ['1/6', '1/3', '1/2', '2/3'],
            correctIndex: 2,
            explanation: 'Nombor perdana pada dadu ialah {2, 3, 5}, iaitu 3 daripada 6 kesudahan: 3/6 = 1/2.',
            conceptTag: 'Kebarangkalian',
          },
          {
            id: 'spm-m3',
            question: 'Diberi f(x) = -2x² + 4x + 1. Apakah bentuk graf fungsi kuadratik ini?',
            options: [
              'Bentuk senyum dengan titik minimum',
              'Bentuk masam dengan titik maksimum',
              'Garis lurus menaik',
              'Garis mengufuk',
            ],
            correctIndex: 1,
            explanation: 'Pekali a = -2 < 0, maka lengkung parabola terbuka ke bawah dan mempunyai titik maksimum.',
            conceptTag: 'Graf Kuadratik',
          },
        ],
      },
    ],
  },
  {
    id: 'sains',
    ...SUBJECT_META.sains,
    code: 'SCI-SPM T4/5',
    tagline: 'Mitosis & meiosis, kadar tindak balas kimia, serta gerakan dan daya impuls.',
    topics: [
      {
        id: 'spm-sci-kadar',
        title: 'Pembahagian Sel & Daya Gerakan',
        summary: 'Memahami proses mitosis, pecutan serta prinsip keabadian momentum.',
        durationMinutes: 5,
        questions: [
          {
            id: 'spm-s1',
            question: 'Apakah perbezaan utama antara mitosis dengan meiosis?',
            options: [
              'Mitosis menghasilkan 2 sel anak seiras, meiosis menghasilkan 4 gamet berbeza genetik',
              'Mitosis berlaku di organ pembiakan sahaja',
              'Meiosis mengekalkan bilangan kromosom diploid',
              'Mitosis tidak melibatkan penduaan DNA',
            ],
            correctIndex: 0,
            explanation: 'Mitosis menghasilkan dua sel anak diploid yang seiras untuk pertumbuhan, manakala meiosis menghasilkan empat gamet haploid dengan variasi genetik.',
            conceptTag: 'Pembahagian Sel',
          },
          {
            id: 'spm-s2',
            question: 'Sebuah kereta berjisim 1 000 kg bergerak dengan pecutan 2 m s⁻². Berapakah daya bersih yang bertindak?',
            options: ['500 N', '1 000 N', '2 000 N', '4 000 N'],
            correctIndex: 2,
            explanation: 'Menggunakan hukum kedua Newton F = ma = 1 000 kg × 2 m s⁻² = 2 000 N.',
            conceptTag: 'Daya & Gerakan',
          },
        ],
      },
    ],
  },
  {
    id: 'sejarah',
    ...SUBJECT_META.sejarah,
    code: 'SEJ-SPM T4/5',
    tagline: 'Nasionalisme, Persekutuan Tanah Melayu 1957, Perlembagaan dan kedaulatan negara.',
    topics: [
      {
        id: 'sej-merdeka',
        title: 'Kemerdekaan & Perlembagaan',
        summary: 'Rundingan London 1956, Suruhanjaya Reid, dan pemasyhuran kemerdekaan 31 Ogos 1957.',
        durationMinutes: 5,
        questions: [
          {
            id: 'sej-m1',
            question: 'Apakah peranan utama Suruhanjaya Reid yang ditubuhkan pada tahun 1956?',
            options: [
              'Menggubal Perlembagaan Persekutuan Tanah Melayu yang merdeka',
              'Menentukan sempadan negeri Sabah dan Sarawak',
              'Menubuhkan pasukan keselamatan serantau',
              'Menguruskan pilihan raya majlis perbandaran pertama',
            ],
            correctIndex: 0,
            explanation: 'Suruhanjaya Reid ditugaskan merangka perlembagaan berasaskan sistem demokrasi berparlimen dan Raja Berperlembagaan.',
            conceptTag: 'Perlembagaan 1957',
          },
          {
            id: 'sej-m2',
            question: 'Di manakah pengisytiharan tarikh kemerdekaan Tanah Melayu (31 Ogos 1957) diumumkan buat kali pertama oleh Tunku Abdul Rahman?',
            options: [
              'Stadium Merdeka, Kuala Lumpur',
              'Padang Bandar Hilir, Melaka',
              'Dataran Merdeka, Selangor',
              'Istana Negara, Kuala Lumpur',
            ],
            correctIndex: 1,
            explanation: 'Tunku Abdul Rahman mengisytiharkan tarikh kemerdekaan di Padang Bandar Hilir, Melaka pada 20 Februari 1956.',
            conceptTag: 'Detik Kemerdekaan',
          },
        ],
      },
    ],
  },
  {
    id: 'bahasa_melayu',
    ...SUBJECT_META.bahasa_melayu,
    code: 'BM-SPM T4/5',
    tagline: 'Sintaksis ayat majmuk, analisis kesalahan bahasa dan wacana karangan SPM.',
    topics: [
      {
        id: 'spm-bm-sintaksis',
        title: 'Sintaksis & Kesalahan Bahasa',
        summary: 'Mengenal pasti binaan ayat majmuk dan membetulkan kesalahan istilah.',
        durationMinutes: 5,
        questions: [
          {
            id: 'spm-bm1',
            question: 'Manakah antara ayat berikut betul dari segi tatabahasa?',
            options: [
              'Berbagai kemudahan disediakan oleh kerajaan di kawasan desa.',
              'Pelbagai kemudahan disediakan oleh kerajaan di kawasan desa.',
              'Lain-lain perkara akan dibincangkan dalam mesyuarat nanti.',
              'Setengah pelajar gemar mengulang kaji pada waktu malam.',
            ],
            correctIndex: 1,
            explanation: '"Pelbagai" bermaksud beraneka jenis, manakala "berbagai-bagai" mesti digandakan dan "hal-hal lain" bukan "lain-lain perkara".',
            conceptTag: 'Kesalahan Kata',
          },
        ],
      },
    ],
  },
  {
    id: 'english',
    ...SUBJECT_META.english,
    code: 'ENG-SPM CEFR',
    tagline: 'Advanced conditionals, cohesive devices, and critical reading inference.',
    topics: [
      {
        id: 'spm-eng-grammar',
        title: 'Conditionals & Complex Structures',
        summary: 'Mastering third conditionals, inversion, and formal academic phrasing.',
        durationMinutes: 5,
        questions: [
          {
            id: 'spm-e1',
            question: 'If she had studied earlier, she ____ the scholarship interview easily.',
            options: ['will pass', 'would pass', 'would have passed', 'passed'],
            correctIndex: 2,
            explanation: 'Third conditional structure: "If + past perfect, ... would have + past participle".',
            conceptTag: 'Third Conditional',
          },
        ],
      },
    ],
  },
];

export function getSubjectsForGrade(grade: GradeLevel): SubjectDefinition[] {
  const tier = getCurriculumTier(grade);
  switch (tier) {
    case 'kssr_4':
      return KSSR_4_SUBJECTS;
    case 'kssr_5_6':
      return KSSR_5_6_SUBJECTS;
    case 'kssm_1_3':
      return KSSM_1_3_SUBJECTS;
    case 'kssm_4_5':
      return KSSM_4_5_SUBJECTS;
  }
}

export const SUBJECTS: SubjectDefinition[] = KSSM_1_3_SUBJECTS;

const PRIMARY_FLASHCARDS: StarterFlashcard[] = [
  {
    id: 'p-fc-1',
    subjectId: 'matematik',
    front: 'Berapakah minit dalam 1 jam dan saat dalam 1 minit?',
    back: '1 jam = 60 minit, dan 1 minit = 60 saat. Jadi 2 jam = 120 minit.',
  },
  {
    id: 'p-fc-2',
    subjectId: 'matematik',
    front: 'Cara mudah membundarkan nombor kepada ribu terdekat',
    back: 'Lihat digit ratus. Jika 0, 1, 2, 3 atau 4 → kekalkan digit ribu. Jika 5, 6, 7, 8 atau 9 → tambah 1 pada digit ribu.',
  },
  {
    id: 'p-fc-3',
    subjectId: 'sains',
    front: 'Nyatakan 4 jenis organ pernafasan haiwan',
    back: 'Peparu (kucing, burung), Insang (ikan, berudu), Kulit lembap (katak, cacing tanah), dan Spirakel (belalang, rama-rama).',
  },
  {
    id: 'p-fc-4',
    subjectId: 'sains',
    front: 'Mengapakah bayang-bayang terbentuk?',
    back: 'Kerana cahaya bergerak dalam garis lurus dan tidak dapat menembusi objek legap seperti kayu atau buku.',
  },
  {
    id: 'p-fc-5',
    subjectId: 'sejarah',
    front: 'Bezakan 1 Dekad, 1 Abad, dan 1 Alaf',
    back: '1 Dekad = 10 tahun · 1 Abad = 100 tahun · 1 Alaf = 1 000 tahun.',
  },
  {
    id: 'p-fc-6',
    subjectId: 'bahasa_melayu',
    front: 'Maksud simpulan bahasa "ulat buku" dan "ringan tulang"',
    back: 'Ulat buku = orang yang sangat rajin membaca. Ringan tulang = orang yang rajin bekerja dan suka menolong.',
  },
  {
    id: 'p-fc-7',
    subjectId: 'english',
    front: 'When do we add "-s" or "-es" to a verb in Simple Present Tense?',
    back: 'Add "-s" or "-es" when the subject is singular (he, she, it, Amir) — e.g., "Amir brushes his teeth every morning."',
  },
  {
    id: 'p-fc-8',
    subjectId: 'kafa_ulum',
    front: 'Beza Najis Mukhaffafah, Mutawassitah & Mughallazah (UPKK)',
    back: 'Mukhaffafah = ringan (kencing bayi lelaki < 2 tahun minum susu ibu saja). Mutawassitah = pertengahan (darah, tahi, muntah). Mughallazah = berat (anjing & babi, disucikan dengan 1 air tanah + 6 air mutlak).',
  },
  {
    id: 'p-fc-9',
    subjectId: 'kafa_sirah',
    front: 'Nama Gua Wahyu Pertama vs Gua Persembunyian Hijrah (UPKK)',
    back: 'Gua Hira’ = tempat turun wahyu pertama (Surah al-Alaq 1–5). Gua Thur = tempat Nabi SAW dan Abu Bakar RA bersembunyi semasa peristiwa Hijrah.',
  },
  {
    id: 'p-fc-10',
    subjectId: 'kafa_adab',
    front: 'Adab Masuk Masjid vs Adab Masuk Tandas (UPKK)',
    back: 'Masuk masjid: dahulukan kaki KANAN & baca doa. Masuk tandas: dahulukan kaki KIRI & baca doa.',
  },
  {
    id: 'p-fc-11',
    subjectId: 'kafa_jawi',
    front: 'Senaraikan 6 huruf pemutus Jawi yang tidak bersambung selepasnya',
    back: 'ا (alif), د (dal), ذ (zal), ر (ra), ز (zai), و (wau), dan ۏ (va). Huruf-huruf ini hanya bersambung sebelum, bukan selepas.',
  },
  {
    id: 'p-fc-12',
    subjectId: 'kafa_arab',
    front: 'Ucapan & Dhomir Asas UPKK: هُوَ (Huwa) vs هِيَ (Hiya)',
    back: 'هُوَ (Huwa) = Dia (lelaki). هِيَ (Hiya) = Dia (perempuan). "كَيْفَ حَالُكَ؟" dijawab "بِخَيْرٍ وَالْحَمْدُ لِلَّهِ".',
  },
];

const SECONDARY_FLASHCARDS: StarterFlashcard[] = [
  {
    id: 'fc-1',
    subjectId: 'matematik',
    front: 'Apakah formula Teorem Pythagoras?',
    back: 'c² = a² + b², di mana c ialah panjang sisi hipotenus (sisi terpanjang bertentangan dengan sudut tegak 90°).',
  },
  {
    id: 'fc-2',
    subjectId: 'matematik',
    front: 'Formula kecerunan garis lurus y = mx + c',
    back: 'm = (y₂ - y₁) / (x₂ - x₁). Nilai c ialah pintasan-y pada paksi menegak.',
  },
  {
    id: 'fc-3',
    subjectId: 'sains',
    front: 'Perbezaan utama antara Xilem dan Floem',
    back: 'Xilem mengangkut air & mineral sehala dari akar ke daun. Floem mengangkut bahan organik (sukrosa) dua hala dari daun ke seluruh tumbuhan.',
  },
  {
    id: 'fc-4',
    subjectId: 'sains',
    front: 'Persamaan perkataan tindak balas Peneutralan',
    back: 'Asid + Alkali → Garam + Air (contoh: HCl + NaOH → NaCl + H₂O).',
  },
  {
    id: 'fc-5',
    subjectId: 'sejarah',
    front: 'Apakah tugas Suruhanjaya Reid (1956)?',
    back: 'Merangka Perlembagaan Persekutuan Tanah Melayu yang merdeka berasaskan Demokrasi Berparlimen dan Raja Berperlembagaan.',
  },
  {
    id: 'fc-6',
    subjectId: 'bahasa_melayu',
    front: 'Bezakan penggunaan kata sendi "dari" dan "daripada"',
    back: '"Dari" digunakan untuk arah, tempat, dan masa (ATM). "Daripada" digunakan untuk punca, orang, perbandingan, dan asal kejadian.',
  },
  {
    id: 'fc-7',
    subjectId: 'english',
    front: 'Rule for "Neither... nor..." Subject-Verb Agreement',
    back: 'The verb agrees with the subject closest to it (e.g., "Neither the teacher nor the students ARE here").',
  },
];

export function getStarterFlashcardsForGrade(grade: GradeLevel): StarterFlashcard[] {
  return isPrimaryGrade(grade) ? PRIMARY_FLASHCARDS : SECONDARY_FLASHCARDS;
}

export const STARTER_FLASHCARDS: StarterFlashcard[] = SECONDARY_FLASHCARDS;
