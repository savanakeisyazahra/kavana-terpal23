export type ArticleCategory =
  | 'Semua'
  | 'Bahan & Ketebalan'
  | 'Ukuran & Persiapan'
  | 'Perawatan & Pemasangan';

export interface ArticleSubItem {
  subtitle: string;
  description: string;
}

export interface ArticleSection {
  id: string;
  number: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
  subItems?: ArticleSubItem[];
  afterNote?: string;
}

export interface ArticleChecklistBlock {
  title: string;
  intro?: string;
  items: string[];
  variant?: 'checklist' | 'warning';
}

export interface Article {
  id: string;
  indexLabel: string;
  category: Exclude<ArticleCategory, 'Semua'>;
  shortTitle: string;
  title: string;
  excerpt: string;
  readTime: string;
  publishedLabel: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  introParagraphs: string[];
  sections: ArticleSection[];
  extraBlock?: ArticleChecklistBlock;
  conclusionParagraphs: string[];
  ctaLine: string;
  recommendedAction: {
    label: string;
    targetPage: 'produk' | 'kalkulator' | 'kontak';
  };
}

export const ARTICLES: Article[] = [
  {
    id: 'mengenal-jenis-bahan-kolam-terpal',
    indexLabel: '01',
    category: 'Bahan & Ketebalan',
    shortTitle: 'Mengenal Jenis Bahan Kolam Terpal',
    title: 'Mengenal Jenis Bahan Kolam Terpal: A8, A12, A15, A20, Semi Karet hingga Orchid',
    excerpt:
      'Setiap jenis bahan terpal mulai dari Korea A8, A12, A15, A20, semi karet, hingga Orchid memiliki karakter ketebalan dan kelenturan berbeda sesuai kebutuhan budidaya.',
    readTime: '4 menit baca',
    publishedLabel: 'Panduan Material · Kavana Collection',
    image: '/src/assets/images/artikel_jenis_bahan_terpal_1797320883862.jpg',
    imageAlt:
      'Tumpukan gulungan dan lembaran bahan kolam terpal biru, oren-biru, hijau tua, dan Orchid semi karet di workshop',
    imageCaption:
      'Fig. 01 — Ragam bahan terpal Korea PE hingga lembaran PVC semi karet dan Orchid di workshop.',
    introParagraphs: [
      'Kolam terpal menjadi salah satu alternatif wadah budidaya ikan yang banyak diminati masyarakat. Selain praktis, kolam terpal memiliki pilihan bahan dan ukuran yang beragam sehingga dapat disesuaikan dengan kebutuhan pembudidaya.',
      'Namun, sebelum membeli kolam terpal, penting untuk mengenal jenis bahan yang tersedia. Setiap bahan memiliki karakteristik dan tingkat ketebalan yang berbeda.',
    ],
    sections: [
      {
        id: 'terpal-a8',
        number: '1',
        title: 'Terpal A8',
        paragraphs: [
          'Terpal A8 merupakan salah satu pilihan bahan dengan ketebalan relatif tipis. Bahan ini dapat dipertimbangkan untuk kebutuhan tertentu dengan memperhatikan ukuran kolam, kondisi pemasangan, dan penggunaannya.',
        ],
      },
      {
        id: 'terpal-a12',
        number: '2',
        title: 'Terpal A12',
        paragraphs: [
          'Terpal A12 memiliki ketebalan di atas A8. Jenis ini dapat menjadi alternatif bagi pelanggan yang membutuhkan pilihan bahan dengan tingkat ketebalan berbeda.',
        ],
      },
      {
        id: 'terpal-a15',
        number: '3',
        title: 'Terpal A15',
        paragraphs: [
          'Terpal A15 memiliki ketebalan lebih tinggi dibandingkan A12. Bahan ini dapat dipertimbangkan untuk kebutuhan kolam dengan spesifikasi yang sesuai.',
        ],
      },
      {
        id: 'terpal-a20',
        number: '4',
        title: 'Terpal A20',
        paragraphs: [
          'Terpal A20 merupakan pilihan bahan dengan ketebalan lebih tinggi dibandingkan A15. Banyak pelanggan mempertimbangkannya ketika mencari bahan kolam yang lebih tebal.',
        ],
      },
      {
        id: 'terpal-semi-karet',
        number: '5',
        title: 'Terpal Semi Karet',
        paragraphs: [
          'Bahan semi karet memiliki karakteristik yang berbeda dari terpal biasa. Jenis ini dapat menjadi pilihan bagi pelanggan yang menginginkan material dengan karakter lebih lentur.',
        ],
      },
      {
        id: 'terpal-orchid',
        number: '6',
        title: 'Terpal Orchid',
        paragraphs: [
          'Terpal Orchid merupakan pilihan bahan paling tebal dalam koleksi Kavana Collection. Bahan ini dapat dipertimbangkan oleh pelanggan yang mengutamakan ketebalan material.',
        ],
      },
    ],
    extraBlock: {
      title: 'Bagaimana Cara Memilih Bahan yang Tepat?',
      intro: 'Sebelum menentukan pilihan, perhatikan beberapa hal berikut:',
      items: [
        'Sesuaikan bahan dengan ukuran kolam.',
        'Pertimbangkan lokasi dan kondisi pemasangan.',
        'Sesuaikan dengan kebutuhan budidaya ikan.',
        'Perhatikan anggaran yang tersedia.',
        'Konsultasikan spesifikasi bahan sebelum membeli.',
      ],
      variant: 'checklist',
    },
    conclusionParagraphs: [
      'Memilih bahan kolam terpal tidak hanya berdasarkan ketebalannya, tetapi juga harus memperhatikan kebutuhan dan kondisi penggunaannya.',
      'Kavana Collection menyediakan berbagai pilihan bahan mulai dari A8, A12, A15, A20, semi karet, hingga Orchid.',
    ],
    ctaLine: 'Kavana Collection — Temukan pilihan kolam terpal yang sesuai dengan kebutuhan Anda!',
    recommendedAction: {
      label: 'Lihat Katalog Bahan & Produk',
      targetPage: 'produk',
    },
  },
  {
    id: 'tips-memilih-ukuran-kolam-terpal',
    indexLabel: '02',
    category: 'Ukuran & Persiapan',
    shortTitle: 'Tips Memilih Ukuran Kolam Terpal',
    title: 'Tips Memilih Ukuran Kolam Terpal yang Tepat untuk Budidaya Ikan',
    excerpt:
      'Menentukan ukuran kolam yang pas membantu pembudidaya mengatur luas lahan, kapasitas benih ikan, model bulat atau kotak, serta kemudahan perawatan harian.',
    readTime: '4 menit baca',
    publishedLabel: 'Perencanaan Lahan · Kavana Collection',
    image: '/src/assets/images/artikel_ukuran_kolam_lahan_1797320883828.jpg',
    imageAlt:
      'Penataan kolam terpal bulat dan kolam terpal kotak berdampingan di halaman rumah dengan jalur perawatan rapi',
    imageCaption:
      'Fig. 02 — Perbandingan penataan model kolam terpal bulat dan kotak pada lahan pekarangan.',
    introParagraphs: [
      'Memulai usaha budidaya ikan membutuhkan persiapan yang matang, salah satunya menentukan ukuran kolam. Ukuran kolam yang tepat dapat membantu pembudidaya mengatur penggunaan lahan, jumlah ikan, serta kebutuhan perawatan sehari-hari.',
      'Saat ini, kolam terpal tersedia dalam berbagai ukuran dan model yang dapat disesuaikan dengan kondisi tempat budidaya.',
    ],
    sections: [
      {
        id: 'sesuaikan-luas-lahan',
        number: '1',
        title: 'Sesuaikan dengan Luas Lahan',
        paragraphs: [
          'Langkah pertama adalah mengukur lahan yang akan digunakan. Pastikan tersedia ruang yang cukup untuk kolam, akses pemberian pakan, saluran pembuangan air, dan kegiatan perawatan.',
          'Jangan hanya memperhitungkan ukuran kolam, tetapi sisakan ruang untuk aktivitas di sekitarnya.',
        ],
      },
      {
        id: 'tentukan-kebutuhan-budidaya',
        number: '2',
        title: 'Tentukan Kebutuhan Budidaya',
        paragraphs: [
          'Setiap pembudidaya memiliki kebutuhan berbeda. Ada yang menggunakan kolam untuk memelihara lele, nila, gurame, maupun jenis ikan lainnya.',
          'Jenis ikan, ukuran benih, jumlah ikan, dan sistem pemeliharaan perlu dipertimbangkan sebelum menentukan ukuran kolam.',
        ],
      },
      {
        id: 'pilih-model-kolam',
        number: '3',
        title: 'Pilih Model Kolam',
        paragraphs: ['Ada beberapa model kolam terpal yang dapat dipilih:'],
        subItems: [
          {
            subtitle: 'Kolam Terpal Bulat',
            description:
              'Memiliki bentuk melingkar dan dapat digunakan untuk berbagai kebutuhan budidaya ikan. Model ini juga dapat dipadukan dengan sistem pengelolaan air yang sesuai.',
          },
          {
            subtitle: 'Kolam Terpal Kotak',
            description:
              'Memiliki bentuk persegi atau persegi panjang. Model ini cocok dipertimbangkan untuk lahan yang membutuhkan pengaturan ruang lebih terstruktur.',
          },
        ],
      },
      {
        id: 'contoh-pilihan-ukuran',
        number: '4',
        title: 'Contoh Pilihan Ukuran',
        paragraphs: ['Berikut beberapa contoh ukuran kolam yang dapat menjadi referensi:'],
        bullets: [
          '2 x 3 meter',
          '2 x 4 meter',
          '2 x 5 meter',
          '3 x 3 meter',
          '3 x 4 meter',
          '3 x 5 meter',
        ],
        afterNote:
          'Ukuran tersebut merupakan contoh pilihan dan dapat disesuaikan dengan ketersediaan produk.',
      },
      {
        id: 'perhatikan-kedalaman-kolam',
        number: '5',
        title: 'Perhatikan Kedalaman Kolam',
        paragraphs: [
          'Selain panjang dan lebar, kedalaman juga perlu diperhatikan. Kedalaman kolam sebaiknya disesuaikan dengan jenis ikan, sistem budidaya, dan kebutuhan pengelolaan air.',
        ],
      },
    ],
    conclusionParagraphs: [
      'Memilih ukuran kolam terpal harus mempertimbangkan luas lahan, jenis ikan, jumlah ikan, serta kemudahan perawatan.',
      'Kavana Collection menyediakan berbagai pilihan ukuran dan model kolam terpal untuk membantu memenuhi kebutuhan budidaya Anda.',
    ],
    ctaLine: 'Konsultasikan kebutuhan ukuran kolam Anda bersama Kavana Collection!',
    recommendedAction: {
      label: 'Hitung Ukuran di Kalkulator',
      targetPage: 'kalkulator',
    },
  },
  {
    id: 'cara-merawat-kolam-terpal-agar-awet',
    indexLabel: '03',
    category: 'Perawatan & Pemasangan',
    shortTitle: 'Cara Merawat Kolam Terpal agar Awet',
    title: 'Cara Merawat Kolam Terpal agar Awet dan Tetap Bersih',
    excerpt:
      'Enam langkah perawatan rutin mulai dari pembersihan awal, menjaga kualitas air, menghindari benda tajam, hingga pemeriksaan sambungan secara berkala.',
    readTime: '4 menit baca',
    publishedLabel: 'Pemeliharaan Kolam · Kavana Collection',
    image: '/src/assets/images/artikel_perawatan_kolam_awet_1797320884382.jpg',
    imageAlt:
      'Kolam terpal bulat biru berair jernih dengan dinding bersih dan area lantai sekitar kolam terawat rapi',
    imageCaption:
      'Fig. 03 — Kondisi air jernih dan area sekitar kolam yang bersih mendukung ketahanan bahan terpal.',
    introParagraphs: [
      'Kolam terpal merupakan salah satu pilihan praktis untuk kegiatan budidaya ikan. Namun, agar dapat digunakan dalam jangka waktu yang lebih lama, kolam perlu dirawat dengan baik.',
      'Perawatan yang tepat tidak hanya membantu menjaga kondisi bahan terpal, tetapi juga mendukung lingkungan budidaya ikan agar tetap terjaga.',
      'Berikut beberapa cara merawat kolam terpal yang dapat diterapkan.',
    ],
    sections: [
      {
        id: 'bersihkan-sebelum-digunakan',
        number: '1',
        title: 'Bersihkan Kolam Sebelum Digunakan',
        paragraphs: [
          'Sebelum kolam digunakan, pastikan bagian dalamnya bersih dari debu, kotoran, dan sisa material pemasangan.',
          'Bersihkan menggunakan air bersih dan hindari penggunaan bahan kimia yang dapat meninggalkan residu berbahaya bagi ikan.',
        ],
      },
      {
        id: 'perhatikan-kondisi-air',
        number: '2',
        title: 'Perhatikan Kondisi Air',
        paragraphs: [
          'Kualitas air menjadi salah satu faktor penting dalam budidaya ikan. Perhatikan warna, bau, dan kondisi air secara rutin.',
          'Jika air mulai kotor atau kualitasnya menurun, lakukan pengelolaan air sesuai kebutuhan jenis ikan yang dipelihara.',
        ],
      },
      {
        id: 'hindari-benda-tajam',
        number: '3',
        title: 'Hindari Benda Tajam',
        paragraphs: [
          'Pastikan area sekitar kolam bebas dari benda tajam seperti paku, pecahan kaca, kawat, atau benda lain yang berpotensi merusak permukaan terpal.',
          'Hal ini penting terutama saat melakukan pemasangan maupun pemindahan kolam.',
        ],
      },
      {
        id: 'periksa-bagian-sambungan',
        number: '4',
        title: 'Periksa Bagian Sambungan',
        paragraphs: [
          'Periksa bagian sambungan, sudut, dan area yang sering terkena tekanan air.',
          'Jika ditemukan tanda-tanda kebocoran atau kerusakan, segera lakukan pemeriksaan dan perbaikan agar masalah tidak semakin besar.',
        ],
      },
      {
        id: 'jangan-melebihi-kapasitas',
        number: '5',
        title: 'Jangan Melebihi Kapasitas Kolam',
        paragraphs: [
          'Penggunaan kolam harus disesuaikan dengan ukuran dan spesifikasi produk. Perhatikan volume air serta kapasitas pemeliharaan ikan.',
          'Pengisian air yang tidak sesuai dapat memberikan tekanan berlebih pada struktur kolam.',
        ],
      },
      {
        id: 'pemeriksaan-berkala',
        number: '6',
        title: 'Lakukan Pemeriksaan Secara Berkala',
        paragraphs: [
          'Buat jadwal pemeriksaan untuk melihat kondisi terpal, rangka, sambungan, dan kualitas air.',
          'Pemeriksaan rutin dapat membantu mengetahui kerusakan sejak awal.',
        ],
      },
    ],
    conclusionParagraphs: [
      'Kolam terpal yang dirawat dengan benar dapat membantu mendukung kegiatan budidaya ikan agar berjalan lebih nyaman dan teratur.',
      'Kavana Collection menyediakan berbagai pilihan kolam terpal untuk kebutuhan budidaya Anda. Pilih bahan dan ukuran yang sesuai, kemudian lakukan perawatan secara rutin.',
    ],
    ctaLine:
      'Rawat kolam Anda dengan baik untuk mendukung budidaya yang lebih optimal bersama Kavana Collection.',
    recommendedAction: {
      label: 'Layanan Perawatan & CS Workshop',
      targetPage: 'kontak',
    },
  },
  {
    id: 'keuntungan-budidaya-ikan-kolam-terpal',
    indexLabel: '04',
    category: 'Ukuran & Persiapan',
    shortTitle: 'Keuntungan Budidaya Kolam Terpal',
    title: '7 Keuntungan Budidaya Ikan Menggunakan Kolam Terpal',
    excerpt:
      'Dari fleksibilitas penempatan di lahan terbatas hingga kemudahan perawatan harian, kenali tujuh keunggulan kolam terpal beserta persiapan awal budidaya.',
    readTime: '5 menit baca',
    publishedLabel: 'Wawasan Budidaya · Kavana Collection',
    image: '/src/assets/images/artikel_keuntungan_budidaya_terpal_1797320885707.jpg',
    imageAlt:
      'Deretan kolam terpal bulat dan kolam kotak budidaya ikan di pekarangan hijau dengan sistem aerasi teratur',
    imageCaption:
      'Fig. 04 — Budidaya ikan skala rumahan hingga usaha komersial memanfaatkan deretan kolam terpal.',
    introParagraphs: [
      'Budidaya ikan merupakan salah satu kegiatan usaha yang memiliki peluang untuk dikembangkan. Saat ini, masyarakat tidak harus selalu memiliki lahan luas atau membuat kolam permanen untuk memulai kegiatan budidaya.',
      'Salah satu alternatif yang dapat digunakan adalah kolam terpal. Kolam ini memiliki sejumlah keunggulan yang membuatnya menarik untuk dipertimbangkan oleh pembudidaya pemula maupun yang sudah berpengalaman.',
    ],
    sections: [
      {
        id: 'fleksibel-penempatan',
        number: '1',
        title: 'Lebih Fleksibel dalam Penempatan',
        paragraphs: [
          'Kolam terpal dapat dipasang di berbagai lokasi dengan kondisi lahan yang sesuai. Pengguna dapat menyesuaikan penempatan kolam berdasarkan ketersediaan ruang.',
        ],
      },
      {
        id: 'pilihan-ukuran-beragam',
        number: '2',
        title: 'Pilihan Ukuran yang Beragam',
        paragraphs: [
          'Kolam terpal tersedia dalam berbagai ukuran. Mulai dari ukuran kecil untuk kebutuhan terbatas hingga ukuran lebih besar untuk kegiatan budidaya yang lebih luas.',
        ],
      },
      {
        id: 'berbagai-pilihan-model',
        number: '3',
        title: 'Memiliki Berbagai Pilihan Model',
        paragraphs: [
          'Terdapat model kolam berbentuk bulat maupun kotak. Pengguna dapat memilih model berdasarkan kondisi lahan dan kebutuhan budidaya.',
        ],
      },
      {
        id: 'pilihan-bahan-beragam',
        number: '4',
        title: 'Pilihan Bahan yang Beragam',
        paragraphs: [
          'Kolam terpal tersedia dalam beberapa pilihan bahan, seperti A8, A12, A15, A20, semi karet, dan Orchid.',
          'Setiap bahan memiliki karakteristik berbeda sehingga dapat disesuaikan dengan kebutuhan dan anggaran.',
        ],
      },
      {
        id: 'pemasangan-praktis',
        number: '5',
        title: 'Pemasangan Relatif Praktis',
        paragraphs: [
          'Dibandingkan pembangunan kolam permanen, kolam terpal dapat menjadi alternatif pemasangan yang lebih praktis apabila didukung persiapan lahan dan rangka yang sesuai.',
        ],
      },
      {
        id: 'perawatan-mudah-diatur',
        number: '6',
        title: 'Perawatan Lebih Mudah Diatur',
        paragraphs: [
          'Kolam terpal dapat dibersihkan dan diperiksa secara berkala. Pengelolaan air juga dapat dilakukan sesuai kebutuhan budidaya.',
        ],
      },
      {
        id: 'cocok-berbagai-skala',
        number: '7',
        title: 'Cocok untuk Berbagai Skala Budidaya',
        paragraphs: [
          'Kolam terpal dapat dipertimbangkan untuk kebutuhan budidaya skala rumahan maupun usaha. Tentunya, ukuran kolam dan kapasitas ikan harus direncanakan dengan baik.',
        ],
      },
    ],
    extraBlock: {
      title: 'Apa yang Harus Dipersiapkan Sebelum Memulai?',
      intro: 'Sebelum memulai budidaya, siapkan beberapa kebutuhan berikut:',
      items: [
        'Lahan yang sesuai.',
        'Kolam terpal dengan ukuran dan bahan yang tepat.',
        'Rangka atau penyangga sesuai model kolam.',
        'Sumber air yang memadai.',
        'Benih ikan berkualitas.',
        'Pakan dan perlengkapan perawatan.',
      ],
      variant: 'checklist',
    },
    conclusionParagraphs: [
      'Kolam terpal menawarkan berbagai kemudahan bagi masyarakat yang ingin memulai budidaya ikan. Dengan pemilihan bahan, ukuran, dan sistem pemeliharaan yang tepat, kegiatan budidaya dapat direncanakan dengan lebih teratur.',
      'Kavana Collection hadir untuk membantu menyediakan pilihan kolam terpal sesuai kebutuhan Anda.',
    ],
    ctaLine: 'Mulai persiapkan budidaya ikan Anda bersama Kavana Collection!',
    recommendedAction: {
      label: 'Pilih Paket Kolam di Katalog',
      targetPage: 'produk',
    },
  },
  {
    id: 'panduan-memasang-kolam-terpal-pemula',
    indexLabel: '05',
    category: 'Perawatan & Pemasangan',
    shortTitle: 'Panduan Memasang Kolam Terpal',
    title: 'Panduan Memasang Kolam Terpal untuk Pemula: Persiapan hingga Siap Digunakan',
    excerpt:
      'Langkah sistematis memasang kolam terpal mulai dari meratakan lokasi, merakit rangka, memasang terpal, mengisi air bertahap, hingga hal yang harus dihindari.',
    readTime: '5 menit baca',
    publishedLabel: 'Panduan Teknis · Kavana Collection',
    image: '/src/assets/images/artikel_panduan_pasang_kolam_1797320885708.jpg',
    imageAlt:
      'Proses pemasangan rangka besi wiremesh, pelindung dinding karpet talang, dan terpal kolam bulat di atas tanah rata',
    imageCaption:
      'Fig. 05 — Pemasangan terpal kolam bulat pada rangka besi wiremesh dan pelindung dinding di lahan datar.',
    introParagraphs: [
      'Kolam terpal menjadi pilihan menarik bagi masyarakat yang ingin memulai budidaya ikan dengan cara yang lebih praktis. Namun, pemasangan kolam tetap membutuhkan persiapan agar dapat digunakan dengan baik.',
      'Pemasangan yang benar membantu menjaga bentuk kolam, mengurangi risiko kerusakan, dan mendukung kegiatan budidaya.',
      'Berikut panduan dasar memasang kolam terpal untuk pemula.',
    ],
    sections: [
      {
        id: 'tentukan-lokasi-pemasangan',
        number: '1',
        title: 'Tentukan Lokasi Pemasangan',
        paragraphs: [
          'Pilih lokasi yang memiliki permukaan tanah rata, stabil, dan tidak mudah tergenang.',
          'Pastikan lokasi juga mudah dijangkau untuk kegiatan pemberian pakan, penggantian air, serta pemeriksaan kondisi kolam.',
        ],
      },
      {
        id: 'siapkan-peralatan-material',
        number: '2',
        title: 'Siapkan Peralatan dan Material',
        paragraphs: ['Beberapa kebutuhan yang perlu disiapkan antara lain:'],
        bullets: [
          'Kolam terpal sesuai ukuran.',
          'Rangka atau penyangga sesuai model.',
          'Perlengkapan sambungan.',
          'Saluran pengisian dan pembuangan air.',
          'Peralatan pendukung pemasangan.',
        ],
        afterNote: 'Pastikan seluruh perlengkapan sesuai dengan spesifikasi kolam yang akan dipasang.',
      },
      {
        id: 'persiapkan-rangka-kolam',
        number: '3',
        title: 'Persiapkan Rangka Kolam',
        paragraphs: [
          'Untuk model kolam yang menggunakan rangka, pastikan rangka terpasang dengan kuat, stabil, dan tidak memiliki bagian tajam.',
          'Rangka harus mampu menopang beban kolam dan air sesuai perencanaan konstruksi.',
        ],
      },
      {
        id: 'pasang-terpal-rapi',
        number: '4',
        title: 'Pasang Terpal dengan Rapi',
        paragraphs: [
          'Letakkan terpal pada rangka secara perlahan. Atur posisi setiap bagian agar tidak terlipat secara berlebihan.',
          'Pastikan bagian sambungan dan sudut kolam berada pada posisi yang tepat.',
        ],
      },
      {
        id: 'periksa-bagian-kolam',
        number: '5',
        title: 'Periksa Bagian Kolam',
        paragraphs: [
          'Sebelum mengisi air, lakukan pemeriksaan pada seluruh bagian kolam.',
          'Perhatikan kondisi bahan, sambungan, saluran pembuangan, dan kekuatan rangka.',
        ],
      },
      {
        id: 'isi-air-bertahap',
        number: '6',
        title: 'Isi Air Secara Bertahap',
        paragraphs: [
          'Isi kolam menggunakan air secara bertahap sambil memperhatikan perubahan bentuk dan kondisi rangka.',
          'Jangan langsung mengisi kolam hingga penuh sebelum memastikan seluruh bagian terpasang dengan baik.',
          'Periksa apakah terdapat kebocoran atau perubahan bentuk yang tidak normal.',
        ],
      },
      {
        id: 'siapkan-kolam-sebelum-ikan',
        number: '7',
        title: 'Siapkan Kolam Sebelum Memasukkan Ikan',
        paragraphs: [
          'Pastikan kualitas air sesuai dengan kebutuhan jenis ikan yang akan dibudidayakan.',
          'Lakukan persiapan air dan pengondisian kolam terlebih dahulu sebelum ikan dimasukkan.',
        ],
      },
    ],
    extraBlock: {
      title: 'Kesalahan yang Harus Dihindari',
      intro: 'Beberapa kesalahan yang perlu diperhatikan saat pemasangan kolam terpal:',
      items: [
        'Memasang kolam di tanah yang tidak rata.',
        'Menggunakan rangka yang tidak sesuai.',
        'Membiarkan benda tajam berada di sekitar terpal.',
        'Tidak memeriksa sambungan kolam.',
        'Mengisi air terlalu cepat tanpa pemeriksaan.',
        'Memasukkan ikan sebelum kondisi air siap.',
      ],
      variant: 'warning',
    },
    conclusionParagraphs: [
      'Pemasangan kolam terpal membutuhkan persiapan dan ketelitian. Dengan memilih bahan yang sesuai, menyiapkan lokasi, serta melakukan pemeriksaan sebelum digunakan, kolam dapat lebih siap untuk mendukung kegiatan budidaya ikan.',
      'Kavana Collection menyediakan berbagai pilihan kolam terpal dengan bahan dan ukuran yang dapat disesuaikan dengan kebutuhan Anda.',
    ],
    ctaLine:
      'Butuh bantuan memilih kolam terpal? Hubungi Kavana Collection dan konsultasikan kebutuhan Anda sekarang!',
    recommendedAction: {
      label: 'Konsultasi Pemasangan via Kontak',
      targetPage: 'kontak',
    },
  },
];
