window.SKDApp = window.SKDApp || {};

window.SKDApp.DATA_CONTOH_TIU = [
  {
    "id": "CTI-01",
    "kategori": "TIU",
    "subtopik": "Verbal: Silogisme",
    "pola": "Rantai Kategoris Tiga Premis (∀A→B, ∀B→C, ∃D∧A)",
    "soal": "Cermati tiga premis berikut:\n(1) Semua kurator arsip digital memiliki sertifikasi preservasi naskah.\n(2) Semua pemilik sertifikasi preservasi naskah wajib menjalani audit keamanan data tahunan.\n(3) Sebagian pegawai honorer perpustakaan adalah kurator arsip digital.\n\nSimpulan yang PASTI benar adalah...",
    "opsi": [
      "Sebagian pegawai honorer perpustakaan wajib menjalani audit keamanan data tahunan.",
      "Semua pegawai honorer perpustakaan wajib menjalani audit keamanan data tahunan.",
      "Sebagian pegawai honorer perpustakaan tidak memiliki sertifikasi preservasi naskah.",
      "Semua pemilik sertifikasi preservasi naskah adalah kurator arsip digital.",
      "Tidak ada pegawai honorer perpustakaan yang wajib menjalani audit keamanan data tahunan."
    ],
    "kunci": 0,
    "pembahasan": "Langkah 1 — Bentuk rantai simbolik:\nMisalkan K = kurator arsip digital, S = memiliki sertifikasi preservasi naskah, A = wajib audit keamanan data tahunan, H = pegawai honorer perpustakaan.\n• (1) ∀K → S\n• (2) ∀S → A\n• (3) ∃H ∧ K\n\nLangkah 2 — Gabungkan transitivitas:\nDari (1) dan (2) diperoleh ∀K → A (semua kurator wajib audit).\nKarena sebagian H termasuk K (∃H ∧ K), maka sebagian H tersebut pasti memenuhi A (∃H ∧ A).\n\nJalan pintas SKD: Satu premis partikular ('sebagian') selalu memaksa simpulan berbentuk partikular ('sebagian').\n• B salah: terlalu melebar ('semua').\n• C salah: 'sebagian adalah K' tidak menjamin ada sebagian yang bukan K.\n• D salah: membalik implikasi (konvers) K → S menjadi S → K.\n• E salah: bertentangan langsung dengan simpulan.\n\nJadi jawaban tepat adalah A."
  },
  {
    "id": "CTI-02",
    "kategori": "TIU",
    "subtopik": "Verbal: Silogisme",
    "pola": "Silogisme Celarent (∀A→¬B, ∀C→A)",
    "soal": "Diketahui dua premis berikut:\n(1) Tidak ada kendaraan bermesin diesel yang diizinkan memasuki zona konservasi lembah.\n(2) Semua minibus layanan wisata malam di kawasan tersebut bermesin diesel.\n\nSimpulan yang sah dari kedua premis di atas adalah...",
    "opsi": [
      "Sebagian minibus layanan wisata malam di kawasan tersebut diizinkan memasuki zona konservasi lembah.",
      "Semua kendaraan yang dilarang memasuki zona konservasi lembah adalah minibus layanan wisata malam.",
      "Tidak ada minibus layanan wisata malam di kawasan tersebut yang diizinkan memasuki zona konservasi lembah.",
      "Semua kendaraan bukan bermesin diesel adalah minibus layanan wisata malam.",
      "Tidak dapat ditarik simpulan yang pasti mengenai izin masuk minibus layanan wisata malam."
    ],
    "kunci": 2,
    "pembahasan": "Langkah 1 — Terjemahkan ke notasi himpunan/logika:\nMisalkan D = bermesin diesel, Z = diizinkan masuk zona konservasi lembah, M = minibus layanan wisata malam.\n• (1) Tidak ada D yang Z  ≡  ∀D → ¬Z\n• (2) Semua M adalah D    ≡  ∀M → D\n\nLangkah 2 — Terapkan pola Celarent:\nJika M ⊆ D dan D terpisah total dari Z (D ∩ Z = ∅), maka M juga terpisah total dari Z (M ∩ Z = ∅), yakni ∀M → ¬Z.\nArtinya: tidak ada minibus layanan wisata malam di kawasan tersebut yang diizinkan memasuki zona konservasi lembah.\n\nMengapa opsi lain salah?\n• A bertentangan langsung dengan hasil deduksi.\n• B dan D melakukan pembalikan himpunan yang tidak dijamin premis.\n• E salah karena rantai transitif sudah lengkap.\n\nJadi jawaban tepat adalah C."
  },
  {
    "id": "CTI-03",
    "kategori": "TIU",
    "subtopik": "Verbal: Silogisme",
    "pola": "Tautan Subjek Universal dan Partikular",
    "soal": "Perhatikan dua premis berikut:\n(1) Sebagian peneliti oseanografi yang bertugas di kapal riset menggunakan drone bawah air.\n(2) Semua pengguna drone bawah air dalam ekspedisi ini wajib mengantongi izin navigasi akustik.\n\nBerdasarkan kedua premis tersebut, simpulan yang PASTI benar adalah...",
    "opsi": [
      "Tidak ada peneliti oseanografi di kapal riset yang mengantongi izin navigasi akustik.",
      "Semua peneliti oseanografi di kapal riset wajib mengantongi izin navigasi akustik.",
      "Semua pemilik izin navigasi akustik adalah peneliti oseanografi di kapal riset.",
      "Sebagian pengguna drone bawah air dalam ekspedisi ini bukan peneliti oseanografi.",
      "Sebagian peneliti oseanografi yang bertugas di kapal riset wajib mengantongi izin navigasi akustik."
    ],
    "kunci": 4,
    "pembahasan": "Langkah 1 — Identifikasi jembatan (term tengah):\nTerm tengahnya adalah 'pengguna drone bawah air' (D).\n• (1) ∃(Peneliti) ∧ D\n• (2) ∀D → Izin navigasi akustik (I)\n\nLangkah 2 — Tarik simpulan sah:\nPeneliti yang termasuk ke dalam kelompok pengguna drone bawah air pasti terkena aturan universal (2), sehingga ada sebagian peneliti oseanografi di kapal riset yang wajib mengantongi izin navigasi akustik (∃Peneliti ∧ I).\n\nCek jebakan opsi:\n• B salah: menggeneralisasi dari 'sebagian' menjadi 'semua'.\n• C salah: membalik implikasi (I → Peneliti tidak pernah disebutkan).\n• D salah: sangat mungkin kebetulan seluruh pengguna drone adalah peneliti.\n• A salah: bertentangan dengan fakta irisan yang pasti ada.\n\nJadi jawaban tepat adalah E."
  },
  {
    "id": "CTI-04",
    "kategori": "TIU",
    "subtopik": "Verbal: Silogisme",
    "pola": "Simpulan Ganda Transitivitas Himpunan Bagian (I dan II)",
    "soal": "Perhatikan premis berikut:\n(1) Semua anggota forum meteorologi daerah memahami pembacaan citra satelit inframerah.\n(2) Semua pengelola stasiun cuaca pesisir adalah anggota forum meteorologi daerah.\n\nPeriksa dua pernyataan simpulan berikut:\n(I) Semua pengelola stasiun cuaca pesisir memahami pembacaan citra satelit inframerah.\n(II) Semua orang yang memahami pembacaan citra satelit inframerah adalah anggota forum meteorologi daerah.\n\nPenilaian yang paling tepat adalah...",
    "opsi": [
      "Pernyataan (I) dan (II) keduanya pasti benar.",
      "Hanya pernyataan (I) yang pasti benar.",
      "Hanya pernyataan (II) yang pasti benar.",
      "Pernyataan (I) dan (II) keduanya pasti salah.",
      "Tidak ada pernyataan yang dapat ditentukan kebenarannya."
    ],
    "kunci": 1,
    "pembahasan": "Gambarkan diagram himpunan bersarang (subset):\nMisalkan P = pengelola stasiun cuaca pesisir, F = anggota forum meteorologi daerah, C = memahami citra satelit inframerah.\n• (2) menyatakan P ⊆ F.\n• (1) menyatakan F ⊆ C.\nAkibatnya berlaku rantai P ⊆ F ⊆ C.\n\nEvaluasi tiap pernyataan:\n• (I) P ⊆ C → PASTI BENAR oleh sifat transitivitas himpunan bagian.\n• (II) C ⊆ F → TIDAK PASTI BENAR (kesalahan konvers). Bisa saja ada orang di luar forum yang juga mampu membaca citra satelit inframerah (misalnya akademisi atau pilot).\n\nCatatan logika: 'tidak pasti benar' tidak sama dengan 'pasti salah' (bisa saja kebetulan C = F), sehingga opsi D keliru.\n\nJadi jawaban tepat adalah B (hanya pernyataan (I) yang pasti benar)."
  },
  {
    "id": "CTI-05",
    "kategori": "TIU",
    "subtopik": "Verbal: Silogisme",
    "pola": "Negasi Implikasi Majemuk ¬(P → Q ∧ R)",
    "soal": "Diberikan pernyataan:\n\"Jika sebuah proposal hibah lolos seleksi administrasi, maka proposal tersebut dinilai oleh panelis independen dan diumumkan secara terbuka di portal resmi.\"\n\nNegasi (ingkaran) yang paling tepat dari pernyataan tersebut adalah...",
    "opsi": [
      "Jika sebuah proposal hibah tidak lolos seleksi administrasi, maka proposal tersebut tidak dinilai panelis independen dan tidak diumumkan secara terbuka.",
      "Sebuah proposal hibah tidak lolos seleksi administrasi, tetapi dinilai oleh panelis independen dan diumumkan secara terbuka di portal resmi.",
      "Sebuah proposal hibah lolos seleksi administrasi, tetapi tidak dinilai panelis independen sekaligus tidak diumumkan secara terbuka di portal resmi.",
      "Sebuah proposal hibah lolos seleksi administrasi, tetapi tidak dinilai oleh panelis independen atau tidak diumumkan secara terbuka di portal resmi.",
      "Jika sebuah proposal hibah dinilai panelis independen atau diumumkan secara terbuka, maka proposal tersebut lolos seleksi administrasi."
    ],
    "kunci": 3,
    "pembahasan": "Gunakan dua aturan baku logika proposisi:\nMisalkan:\n• P = proposal hibah lolos seleksi administrasi\n• Q = dinilai oleh panelis independen\n• R = diumumkan secara terbuka di portal resmi\n\nPernyataan awal: P → (Q ∧ R).\nLangkah 1 — Negasi implikasi: ¬(P → X) ≡ P ∧ ¬X.\nDiperoleh: P ∧ ¬(Q ∧ R).\nLangkah 2 — Hukum De Morgan: ¬(Q ∧ R) ≡ ¬Q ∨ ¬R.\nHasil akhir: P ∧ (¬Q ∨ ¬R).\n\nArtinya: proposal hibah lolos seleksi administrasi, tetapi tidak dinilai oleh panelis independen ATAU tidak diumumkan secara terbuka di portal resmi.\n\nJebakan utama ada di opsi C! C menulis 'sekaligus' (dan: ¬Q ∧ ¬R), padahal cukup SALAH SATU dari Q atau R saja yang gagal untuk membatalkan implikasi P → (Q ∧ R).\n\nJadi jawaban tepat adalah D."
  },
  {
    "id": "CTI-06",
    "kategori": "TIU",
    "subtopik": "Verbal: Silogisme",
    "pola": "Ekuivalensi Kontraposisi dan Disjungsi (P→Q ≡ ¬P∨Q)",
    "soal": "Pernyataan berikut dianggap benar:\n\"Jika sensor kelembapan tanah mendeteksi kekeringan kritis, maka katup irigasi otomatis aktif.\"\n\nManakah pernyataan yang SECARA LOGIS EKUIVALEN (setara) dengan pernyataan di atas?",
    "opsi": [
      "Sensor kelembapan tanah tidak mendeteksi kekeringan kritis, atau katup irigasi otomatis aktif.",
      "Sensor kelembapan tanah mendeteksi kekeringan kritis, atau katup irigasi otomatis tidak aktif.",
      "Jika katup irigasi otomatis aktif, maka sensor kelembapan tanah mendeteksi kekeringan kritis.",
      "Sensor kelembapan tanah tidak mendeteksi kekeringan kritis dan katup irigasi otomatis tidak aktif.",
      "Katup irigasi otomatis tidak aktif, atau sensor kelembapan tanah mendeteksi kekeringan kritis."
    ],
    "kunci": 0,
    "pembahasan": "Rumus ekuivalensi implikasi wajib hafal:\nP → Q  ≡  ¬Q → ¬P (kontraposisi)  ≡  ¬P ∨ Q (disjungsi).\n\nMisalkan:\n• P = sensor kelembapan tanah mendeteksi kekeringan kritis\n• Q = katup irigasi otomatis aktif\n\nMaka ¬P ∨ Q berbunyi: \"Sensor kelembapan tanah tidak mendeteksi kekeringan kritis, atau katup irigasi otomatis aktif.\"\n\nCek cepat mengapa opsi lain gagal (uji kasus P = Benar, Q = Salah → P → Q bernilai SALAH, cari opsi yang juga SALAH di P=B, Q=S):\n• A (¬P ∨ Q): S ∨ S = SALAH ✅ (cocok penuh pada seluruh 4 baris tabel kebenaran!).\n• B (P ∨ ¬Q): B ∨ B = BENAR (berbeda → setara konvers Q → P).\n• C (Q → P): S → B = BENAR (konvers, salah).\n• D (¬P ∧ ¬Q): S ∧ B = SALAH, tetapi saat P=S, Q=B memberi SALAH (padahal P→Q bernilai BENAR!).\n• E (¬Q ∨ P): B ∨ B = BENAR (sama dengan B, setara konvers).\n\nJadi jawaban tepat adalah A."
  },
  {
    "id": "CTI-07",
    "kategori": "TIU",
    "subtopik": "Verbal: Penalaran Induktif",
    "pola": "Pergeseran Komposisi (Mix Shift) Terkendali",
    "soal": "Laporan operasional dinas perhubungan menunjukkan bahwa rata-rata konsumsi bahan bakar fosil per kilometer pada seluruh armada bus kota turun dari 0,38 liter/km menjadi 0,31 liter/km dalam setahun terakhir. Padahal, tidak ada modifikasi mesin pada satu pun bus lama, tidak ada perubahan rute layanan, dan kepadatan lalu lintas cenderung tetap.\n\nPenjelasan yang PALING MENDUKUNG temuan tersebut adalah...",
    "opsi": [
      "Harga bahan bakar nonsubsidi mengalami penurunan tipis pada triwulan keempat.",
      "Tarif penumpang bus kota disesuaikan naik sebesar 10% pada awal tahun.",
      "Rata-rata waktu berhenti bus di setiap halte bertambah beberapa detik pada jam sibuk.",
      "Proporsi jarak tempuh layanan tahun ini jauh lebih banyak ditopang oleh unit bus listrik dan hibrida dibandingkan tahun lalu.",
      "Jumlah penumpang yang menggunakan kartu pembayaran elektronik meningkat pesat."
    ],
    "kunci": 3,
    "pembahasan": "Cermati anomali rata-rata gabungan (mix shift):\nEfisiensi mesin setiap bus lama TIDAK berubah, rute sama, dan macet sama. Namun angka rata-rata konsumsi bahan bakar fosil per kilometer seluruh armada turun drastis dari 0,38 L/km ke 0,31 L/km.\n\nBagaimana rata-rata tertimbang bisa turun tanpa unit lama berubah?\nJawabannya adalah perubahan bobot/komposisi armada: jika porsi perjalanan yang diambil alih bus listrik/hibrida (konsumsi BBM fosil nol atau sangat rendah) membesar, maka rata-rata BBM per kilometer gabungan otomatis merosot.\n\nOpsi A, B, dan E berkaitan dengan biaya/pembayaran (tidak memengaruhi L/km mesin). Opsi C justru berpotensi menaikkan konsumsi BBM akibat lebih lama berhenti dengan mesin menyala.\n\nJadi jawaban tepat adalah D."
  },
  {
    "id": "CTI-08",
    "kategori": "TIU",
    "subtopik": "Verbal: Penalaran Induktif",
    "pola": "Paradoks Simpson pada Data Subkelompok",
    "soal": "Sebuah lembaga sertifikasi membandingkan tingkat kelulusan dua metode pelatihan (Metode X dan Metode Y) berdasarkan tingkat awal peserta seperti pada tabel di bawah ini.\n\nKesimpulan yang PALING TEPAT untuk menjelaskan perbandingan efektivitas kedua metode tersebut adalah...",
    "visual": {
      "kind": "data-table",
      "caption": "Jumlah Lulus dan Total Peserta per Metode Pelatihan",
      "headers": [
        "Kategori Peserta",
        "Metode X (Lulus / Total)",
        "Metode Y (Lulus / Total)"
      ],
      "rows": [
        ["Kelas Dasar", "18 / 20 (90,0%)", "160 / 200 (80,0%)"],
        ["Kelas Mahir", "120 / 200 (60,0%)", "10 / 20 (50,0%)"],
        ["Total Gabungan", "138 / 220 (62,7%)", "170 / 220 (77,3%)"]
      ]
    },
    "opsi": [
      "Metode Y terbukti lebih unggul daripada Metode X di setiap tingkat kemampuan peserta.",
      "Data pada tabel mengandung kesalahan hitung karena total kelulusan Metode Y lebih tinggi dari Metode X.",
      "Metode X sebenarnya unggul pada kedua kategori peserta, tetapi persentase totalnya lebih rendah karena didominasi peserta Kelas Mahir yang lebih sulit lulus.",
      "Kedua metode memiliki efektivitas yang persis sama karena total peserta masing-masing metode berjumlah 220 orang.",
      "Tingkat kesulitan Kelas Dasar dan Kelas Mahir sama sehingga komposisi peserta dapat diabaikan sepenuhnya."
    ],
    "kunci": 2,
    "pembahasan": "Ini adalah kasus klasik **Paradoks Simpson**: arah keunggulan pada total gabungan berbalik dibandingkan keunggulan di setiap subkelompok!\n\nVerifikasi angka:\n• Kelas Dasar: Metode X = 18/20 (90,0%) > Metode Y = 160/200 (80,0%) → X unggul +10 poin.\n• Kelas Mahir: Metode X = 120/200 (60,0%) > Metode Y = 10/20 (50,0%) → X unggul +10 poin.\n• Total Gabungan: Metode X = 138/220 (62,7%) < Metode Y = 170/220 (77,3%) → Y tampak unggul!\n\nPenyebabnya adalah variabel perancu berupa **komposisi peserta**: Metode X diisi 90,9% peserta Kelas Mahir (yang tingkat kelulusannya lebih rendah), sedangkan Metode Y diisi 90,9% peserta Kelas Dasar (yang jauh lebih mudah lulus). Maka secara adil per level, Metode X lebih efektif.\n\nJadi jawaban tepat adalah C."
  },
  {
    "id": "CTI-09",
    "kategori": "TIU",
    "subtopik": "Verbal: Penalaran Induktif",
    "pola": "Pelemah Argumen: Hambatan Hilir (Downstream Bottleneck)",
    "soal": "Manajemen sebuah rumah sakit daerah berencana menggandakan jumlah ruang operasi baru tahun depan dengan keyakinan bahwa total pasien bedah yang berhasil ditangani setiap bulan akan langsung meningkat dua kali lipat.\n\nManakah fakta berikut yang PALING MEMPERLEMAH keyakinan manajemen tersebut?",
    "opsi": [
      "Biaya pembangunan satu ruang operasi baru mengalami kenaikan 8% akibat harga peralatan impor.",
      "Sebagian dokter bedah di rumah sakit tersebut rutin mengikuti pelatihan subspesialisasi setiap enam bulan.",
      "Rumah sakit swasta di kota lain juga sedang merencanakan perluasan layanan rawat jalan.",
      "Permintaan layanan bedah elektif di wilayah layanan rumah sakit meningkat stabil setiap tahun.",
      "Kapasitas ruang rawat inap pascabedah dan jumlah perawat anestesi saat ini sudah terpakai 100% penuh setiap hari."
    ],
    "kunci": 4,
    "pembahasan": "Uji rantai proses (throughput):\nJumlah pasien bedah yang selesai ditangani ditentukan oleh **tahap paling sempit (bottleneck)** dalam alur layanan: Ruang Operasi → Anestesi → Ruang Rawat Inap Pascabedah.\n\nJika kapasitas ruang rawat inap pascabedah dan perawat anestesi sudah 100% penuh (hambatan hilir), maka penambahan ruang operasi baru tidak akan mampu menggandakan jumlah pasien yang dapat dioperasi karena pasien tidak memiliki tenaga anestesi maupun tempat pemulihan sesudahnya.\n\nEvaluasi opsi lain:\n• A membahas anggaran, bukan batas jumlah pasien setelah ruang selesai dibangun.\n• B dan C tidak langsung memblokir kapasitas bedah.\n• D justru memperkuat alasan perlunya tambahan kapasitas.\n\nJadi jawaban tepat adalah E."
  },
  {
    "id": "CTI-10",
    "kategori": "TIU",
    "subtopik": "Verbal: Penalaran Induktif",
    "pola": "Atribusi Bukti Dua Hipotesis (Memperkuat Arg1 ≠ Membantah Arg2)",
    "soal": "Keterlambatan pengiriman paket pada sebuah perusahaan logistik melonjak selama musim hujan. Dua peneliti mengemukakan penyebab berbeda:\n• Peneliti 1: Lonjakan keterlambatan dipicu oleh genangan air di jalur distribusi pinggiran kota.\n• Peneliti 2: Lonjakan keterlambatan dipicu oleh meningkatnya volume pesanan daring akhir tahun.\n\nInvestigasi lanjutan menemukan bahwa pada rute pinggiran kota yang kerap tergenang, tingkat keterlambatan naik tiga kali lipat dibandingkan rute pusat kota bebas genangan, meskipun persentase kenaikan volume pesanan di kedua jenis rute tersebut sama besar.\n\nDampak temuan tersebut terhadap kedua pendapat adalah...",
    "opsi": [
      "Memperkuat pendapat Peneliti 1, tetapi tidak secara pasti membantah pendapat Peneliti 2.",
      "Membantah pendapat Peneliti 2 secara mutlak dan membuktikan bahwa volume pesanan tidak berpengaruh.",
      "Melemahkan pendapat Peneliti 1 sekaligus memperkuat pendapat Peneliti 2.",
      "Memperkuat kedua pendapat dengan kekuatan bukti yang sama besar.",
      "Tidak memengaruhi kebenaran pendapat Peneliti 1 maupun Peneliti 2."
    ],
    "kunci": 0,
    "pembahasan": "Bedakan dengan tegas antara **memperkuat satu hipotesis** dan **menggugurkan hipotesis lain**!\n\nTemuan mengontrol variabel volume pesanan (kenaikan volume di kedua rute sama besar), namun rute tergenang tetap mengalami lonjakan keterlambatan 3× lipat dibanding rute bebas genangan.\n1. Terhadap Peneliti 1: **Memperkuat**, karena perbedaan keterlambatan berkorelasi kuat dengan ada/tidaknya genangan ketika kenaikan volume disamakan.\n2. Terhadap Peneliti 2: **Tidak membantah secara pasti**, karena temuan TIDAK menyebutkan bahwa rute bebas genangan mengalami keterlambatan 0%! Bisa saja kenaikan volume pesanan tetap menyebabkan keterlambatan dasar di kedua rute (misalnya di rute kering naik 5%, lalu di rute tergenang naik 15% akibat efek gabungan genangan + volume).\n\nJadi jawaban tepat adalah A."
  },
  {
    "id": "CTI-11",
    "kategori": "TIU",
    "subtopik": "Verbal: Penalaran Induktif",
    "pola": "Penguat Argumen Melalui Kelompok Kontrol",
    "soal": "Sebuah kelurahan menyimpulkan bahwa program pemasangan Wi-Fi gratis di taman baca masyarakat telah berhasil meningkatkan jumlah pengunjung remaja sebesar 40% dalam enam bulan terakhir.\n\nManakah temuan tambahan berikut yang PALING MEMPERKUAT simpulan sebab-akibat tersebut?",
    "opsi": [
      "Kecepatan unduh Wi-Fi di taman baca tersebut lebih tinggi pada pagi hari dibandingkan malam hari.",
      "Di kelurahan tetangga yang profil demografi, koleksi buku, dan jam bukanya serupa namun tidak memasang Wi-Fi gratis, jumlah pengunjung remaja pada periode yang sama tidak berubah berarti.",
      "Pemerintah kota berencana mengevaluasi penggunaan anggaran internet publik pada akhir tahun anggaran.",
      "Taman baca kelurahan tersebut sekaligus meluncurkan diskon sewa ruang rapat bagi komunitas warga pada bulan yang sama.",
      "Sebagian besar pengunjung remaja mengaku datang secara berkelompok bersama teman sekolahnya."
    ],
    "kunci": 1,
    "pembahasan": "Dalam penalaran induktif kausal, bukti terkuat untuk memastikan bahwa perubahan X (Wi-Fi gratis) menyebabkan Y (naiknya pengunjung 40%) adalah **kelompok kontrol pembanding** yang identik pada faktor lain namun tanpa perlakuan X.\n\nOpsi B menyediakan kelompok kontrol yang sangat baik: kelurahan tetangga memiliki demografi, koleksi buku, dan jam buka serupa tetapi tanpa Wi-Fi gratis—dan hasilnya pengunjung remaja stagnan. Ini menyingkirkan faktor musiman atau tren kota secara umum.\n\nPerhatikan opsi D: itu justru menghadirkan faktor perancu baru (memperlemah, bukan memperkuat klaim khusus soal Wi-Fi).\n\nJadi jawaban tepat adalah B."
  },
  {
    "id": "CTI-12",
    "kategori": "TIU",
    "subtopik": "Verbal: Penalaran Induktif",
    "pola": "Asumsi Dasar Argumen (Uji Negasi)",
    "soal": "Pemerintah kota berencana mengganti seluruh lampu jalan utama dengan lampu LED berdaya listrik jauh lebih rendah dengan target menurunkan total tagihan listrik penerangan jalan tahun depan sekurang-kurangnya 30%.\n\nAsumsi dasar yang HARUS dipenuhi agar target tersebut tetap masuk akal adalah...",
    "opsi": [
      "Seluruh lampu LED yang dipasang diproduksi di dalam negeri dengan garansi lima tahun.",
      "Lampu lama yang dilepas masih dapat didaur ulang menjadi komponen elektronik lain.",
      "Masyarakat di sekitar jalan utama menyetujui perubahan warna cahaya lampu dari kuning menjadi putih.",
      "Jumlah jam nyala dan tarif listrik per kWh untuk penerangan jalan tahun depan tidak melonjak sehingga menghapus penghematan daya dari lampu LED.",
      "Penggantian lampu jalan utama dapat diselesaikan oleh tim teknisi lokal tanpa bantuan kontraktor luar."
    ],
    "kunci": 3,
    "pembahasan": "Gunakan **Uji Negasi** untuk mencari asumsi dasar wajib:\nRumus tagihan listrik: `Tagihan = Daya (kW) × Jam Nyala (jam) × Tarif (Rp/kWh)`.\n\nArgumen hanya menurunkan faktor pertama (Daya). Agar total tagihan turun ≥ 30%, dua faktor pengali lainnya (Jam Nyala dan Tarif per kWh) tidak boleh naik sedemikian besar hingga memakan penghematan.\n\nCoba negasikan opsi D:\n\"Tarif listrik per kWh dan/atau jam nyala tahun depan melonjak besar sehingga menghapus penghematan daya LED.\" → Jika ini terjadi, target turun tagihan 30% **langsung runtuh**!\n\nOpsi A, B, C, dan E tidak meruntuhkan hubungan antara penurunan daya dan penurunan total tagihan listrik apabila dinegasikan.\n\nJadi jawaban tepat adalah D."
  },
  {
    "id": "CTI-13",
    "kategori": "TIU",
    "subtopik": "Verbal: Penalaran Analitis",
    "pola": "Urutan Linear Ketat 5 Entitas",
    "soal": "Lima pelari—Fajar, Gita, Hadi, Intan, dan Jaka—menyelesaikan lomba lari 10K dengan waktu finis yang semuanya berbeda:\n• Fajar finis lebih cepat daripada Intan, tetapi lebih lambat daripada Gita.\n• Jaka finis tepat setelah Intan.\n• Hadi tidak finis di urutan kedua maupun keempat, dan finis lebih lambat daripada Jaka.\n\nPelari yang menempati peringkat KETIGA tercepat adalah...",
    "opsi": [
      "Gita",
      "Fajar",
      "Intan",
      "Jaka",
      "Hadi"
    ],
    "kunci": 2,
    "pembahasan": "Susun posisi dari paling cepat (1) ke paling lambat (5):\n1. Petunjuk 1: Gita lebih cepat dari Fajar, dan Fajar lebih cepat dari Intan → `G < F < I`.\n2. Petunjuk 2: Jaka tepat setelah Intan → blok `I–J`, sehingga rantai menjadi `G < F < [I–J]`.\n3. Petunjuk 3: Hadi lebih lambat dari Jaka → `G < F < I < J < H`.\n\nCek syarat tambahan: posisi Hadi adalah ke-5 (bukan ke-2 maupun ke-4 → terpenuhi!).\nUrutan unik lengkap (1→5): **1. Gita, 2. Fajar, 3. Intan, 4. Jaka, 5. Hadi**.\n\nPeringkat ketiga tercepat adalah **Intan** (opsi C)."
  },
  {
    "id": "CTI-14",
    "kategori": "TIU",
    "subtopik": "Verbal: Penalaran Analitis",
    "pola": "Jebakan Arah Terbalik Urutan 5 Entitas",
    "soal": "Lima berkas proyek—P, Q, R, S, dan T—disusun dalam satu tumpukan vertikal di atas meja:\n• Berkas Q berada di posisi paling atas.\n• Berkas S berada tepat di atas berkas P.\n• Berkas T berada tepat di bawah berkas P.\n• Berkas R berada pada posisi yang lebih rendah daripada berkas T.\n\nJika berkas diperiksa secara berurutan **dari paling bawah ke paling atas**, susunan yang tepat adalah...",
    "opsi": [
      "Q, S, P, T, R",
      "Q, T, P, S, R",
      "R, S, P, T, Q",
      "T, P, S, R, Q",
      "R, T, P, S, Q"
    ],
    "kunci": 4,
    "pembahasan": "Hati-hati **jebakan arah baca**! Soal meminta urutan dari **bawah ke atas**, bukan dari atas ke bawah.\n\nLangkah 1 — Bentuk blok relatif (bawah → atas):\n• T tepat di bawah P dan S tepat di atas P → blok berurutan dari bawah ke atas: `[T, P, S]`.\n• R lebih rendah daripada T → `R` di bawah `[T, P, S]`.\n• Q paling atas → `Q` di atas `[T, P, S]`.\n\nUrutan lengkap (posisi 1 = terbawah → posisi 5 = teratas):\n`1: R, 2: T, 3: P, 4: S, 5: Q` → **R, T, P, S, Q**.\n\nJebakan utama ada di opsi A (`Q, S, P, T, R`), yaitu urutan terbalik dari atas ke bawah! Pastikan selalu mengecek kalimat tanya terakhir pada soal analitis.\n\nJadi jawaban tepat adalah E."
  },
  {
    "id": "CTI-15",
    "kategori": "TIU",
    "subtopik": "Verbal: Penalaran Analitis",
    "pola": "Meja Bundar 6 Kursi Menghadap ke Dalam",
    "soal": "Enam staf—Arif, Bela, Candra, Dina, Evan, dan Fani—duduk mengelilingi sebuah meja bundar dengan enam kursi berjarak sama, semuanya menghadap ke pusat meja:\n• Arif duduk tepat berhadapan dengan Dina.\n• Bela duduk tepat di sebelah kanan Arif.\n• Fani tidak duduk di sebelah Dina maupun di sebelah Bela.\n• Candra duduk tepat berhadapan dengan Fani.\n\nSiapakah yang duduk tepat di antara Candra dan Evan?",
    "opsi": [
      "Dina",
      "Bela",
      "Fani",
      "Arif",
      "Candra"
    ],
    "kunci": 0,
    "pembahasan": "Aturan arah duduk menghadap ke pusat meja:\nBeri nomor kursi 0 sampai 5 berlawanan arah jarum jam (CCW), sehingga untuk orang di kursi `i`, **sebelah kanan** berada di `i + 1` (mod 6) dan **berhadapan** berada di `i + 3` (mod 6).\n\n1. Tempatkan Arif di kursi `0`.\n2. Dina berhadapan dengan Arif → Dina di kursi `3`.\n3. Bela tepat di sebelah kanan Arif → Bela di kursi `1`.\n4. Kursi kosong tersisa: `2, 4, 5`.\n   • Tetangga Dina (`3`) adalah `2` dan `4`.\n   • Tetangga Bela (`1`) adalah `0` dan `2`.\n   • Karena Fani tidak bersebelahan dengan Dina maupun Bela, Fani hanya mungkin di kursi `5`!\n5. Candra berhadapan dengan Fani (`5`) → Candra di kursi `2`.\n6. Kursi tersisa `4` ditempati **Evan**.\n\nSusunan melingkar lengkap (CCW): `0: Arif, 1: Bela, 2: Candra, 3: Dina, 4: Evan, 5: Fani`.\nYang duduk tepat di antara Candra (`2`) dan Evan (`4`) adalah **Dina** (`3`).\n\nJadi jawaban tepat adalah A."
  },
  {
    "id": "CTI-16",
    "kategori": "TIU",
    "subtopik": "Verbal: Penalaran Analitis",
    "pola": "Penjadwalan 5 Hari dengan Blok Berdampingan",
    "soal": "Lima modul pelatihan—K, L, M, N, dan O—dijadwalkan masing-masing satu modul per hari dari Senin hingga Jumat dengan aturan:\n• Modul K dilaksanakan tepat sehari sebelum modul L.\n• Modul O dilaksanakan tepat sehari sebelum modul M.\n• Modul N tidak dijadwalkan pada hari Rabu maupun Jumat.\n• Modul K dilaksanakan lebih awal daripada modul M.\n\nModul yang dijadwalkan pada hari Rabu adalah...",
    "opsi": [
      "Modul K",
      "Modul L",
      "Modul M",
      "Modul N",
      "Modul O"
    ],
    "kunci": 1,
    "pembahasan": "Kelompokkan entitas ke dalam blok yang tidak terpisahkan:\n• Blok 1: `[K, L]` (panjang 2 hari).\n• Blok 2: `[O, M]` (panjang 2 hari).\n• Satuan: `N` (panjang 1 hari).\n\nUntuk menyusun 2 blok panjang-2 dan 1 satuan panjang-1 dalam 5 slot (Senin=1..Jumat=5), posisi `N` hanya mungkin di **Senin (1), Rabu (3), atau Jumat (5)** (jika `N` di Selasa atau Kamis, tersisa slot terpecah 1+3 yang tidak muat dua blok panjang-2!).\n\nKarena `N` dilarang di Rabu maupun Jumat, maka **`N` pasti Senin (1)**.\nTersisa Selasa–Jumat untuk dua kemungkinan susunan blok:\n1. `N, K, L, O, M` → cek syarat K < M: Selasa(2) < Jumat(5) ✅\n2. `N, O, M, K, L` → cek syarat K < M: Kamis(4) < Rabu(3) ❌\n\nJadwal unik lengkap:\nSenin: N | Selasa: K | **Rabu: L** | Kamis: O | Jumat: M.\n\nJadi jawaban tepat adalah B (Modul L)."
  },
  {
    "id": "CTI-17",
    "kategori": "TIU",
    "subtopik": "Verbal: Penalaran Analitis",
    "pola": "Seleksi Tim 4 dari 6 dengan Pengecualian Bersyarat",
    "soal": "Sebuah tim evaluasi beranggotakan tepat 4 orang akan dipilih dari 6 kandidat: Arya, Bimo, Citra, Dewi, Eka, dan Fira. Pemilihan tunduk pada ketentuan berikut:\n• Jika Arya dipilih, maka Bimo juga harus dipilih.\n• Jika Citra dipilih, maka Dewi tidak boleh dipilih.\n• Jika Eka tidak dipilih, maka Fira dan Citra harus dipilih.\n\nApabila diputuskan bahwa **Arya TIDAK dipilih**, tiga kandidat yang PASTI masuk dalam tim evaluasi adalah...",
    "opsi": [
      "Arya, Bimo, dan Citra",
      "Bimo, Citra, dan Dewi",
      "Citra, Eka, dan Fira",
      "Bimo, Eka, dan Fira",
      "Dewi, Eka, dan Fira"
    ],
    "kunci": 3,
    "pembahasan": "Gunakan prinsip **kuota gugur (pigeonhole)** agar cepat tanpa mendaftar banyak kasus!\n\nTotal kandidat = 6, yang dipilih = 4 → artinya tepat **2 orang TIDAK dipilih**.\n1. Arya sudah pasti **tidak dipilih** (1 kuota gugur terpakai).\n2. Dari 5 kandidat tersisa `{Bimo, Citra, Dewi, Eka, Fira}`, tepat **1 orang lagi** yang tidak dipilih.\n3. Perhatikan syarat kedua: \"Jika Citra dipilih, maka Dewi tidak boleh dipilih.\" Artinya Citra dan Dewi **tidak mungkin terpilih bersamaan** — jadi minimal 1 dari `{Citra, Dewi}` wajib tidak dipilih!\n4. Karena hanya ada **1** kuota gugur tersisa, satu orang yang gugur itu PASTI berasal dari `{Citra, Dewi}`.\n5. Akibatnya, seluruh kandidat lain di luar `{Arya, Citra, Dewi}` **PASTI terpilih**, yaitu: **Bimo, Eka, dan Fira**.\n\nCek kedua tim valid yang mungkin: `{Bimo, Citra, Eka, Fira}` dan `{Bimo, Dewi, Eka, Fira}`. Keduanya memenuhi ketiga syarat!\n\nJadi jawaban tepat adalah D."
  },
  {
    "id": "CTI-18",
    "kategori": "TIU",
    "subtopik": "Numerik: Berhitung",
    "pola": "Pembatalan Faktor Off-by-1 ((k·d−1)×m) ÷ d",
    "soal": "Hasil dari (749 × 75) ÷ 25 adalah...",
    "opsi": [
      "2.244",
      "2.249",
      "2.247",
      "2.250",
      "2.253"
    ],
    "kunci": 2,
    "pembahasan": "Gunakan trik **pembatalan faktor & bentuk selisih satu (off-by-1)** tanpa perkalian bersusun!\n\nLangkah 1 — Sederhanakan pengali dengan pembagi:\n`75 ÷ 25 = 3`.\nSehingga soal menjadi: `749 × 3`.\n\nLangkah 2 — Tulis `749` sebagai `(k·d − 1)` = `(30×25 − 1)` = `750 − 1`:\n`(750 − 1) × 3 = 2.250 − 3 = 2.247`.\n\nPeriksa jebakan umum:\n• Opsi B (`2.249`) muncul jika keliru mengurangi 1, bukan `1 × 3 = 3`.\n• Opsi D (`2.250`) muncul jika membulatkan `749` menjadi `750` tanpa mengembalikan `-3`.\n\nJadi jawaban tepat adalah C (2.247)."
  },
  {
    "id": "CTI-19",
    "kategori": "TIU",
    "subtopik": "Numerik: Berhitung",
    "pola": "Kembaran Pengelompokan ((k·d−1)÷d)×m",
    "soal": "Nilai eksak dari (419 ÷ 14) × 56 adalah...",
    "opsi": [
      "1.676",
      "1.679",
      "1.680",
      "1.672",
      "1.684"
    ],
    "kunci": 0,
    "pembahasan": "Jangan membagi `419 ÷ 14` secara desimal karena menghasilkan desimal berulang `29,92857...` yang rawan galat pembulatan!\n\nGunakan sifat distributif pecahan:\nPerhatikan bahwa `419 = 30 × 14 − 1 = 420 − 1` dan `56 = 4 × 14`.\nMaka:\n`(419 ÷ 14) × 56 = ((420 − 1) / 14) × 56`\n`= (30 − 1/14) × 56`\n`= (30 × 56) − (56 / 14)`\n`= 1.680 − 4 = 1.676`.\n\nCek cepat kembaran operasi: `(419 ÷ 14) × 56 = 419 × (56 ÷ 14) = 419 × 4 = 1.676`.\n\nJebakan umum:\n• C (`1.680`) jika nekat membulatkan `419 ÷ 14 ≈ 30`.\n• B (`1.679`) jika lupa bahwa angka `-1` ikut dikalikan `56/14 = 4`.\n\nJadi jawaban tepat adalah A (1.676)."
  },
  {
    "id": "CTI-20",
    "kategori": "TIU",
    "subtopik": "Numerik: Berhitung",
    "pola": "Pasangan Pembagian Eksak (Jebakan |q1−q2|=1)",
    "soal": "Manakah pasangan pembagian berikut yang menghasilkan **nilai hasil bagi yang sama persis**?",
    "opsi": [
      "1.248 ÷ 48  dan  1.458 ÷ 54",
      "1.134 ÷ 42  dan  1.400 ÷ 50",
      "1.008 ÷ 36  dan  1.188 ÷ 44",
      "936 ÷ 36  dan  1.215 ÷ 45",
      "1.026 ÷ 38  dan  1.485 ÷ 55"
    ],
    "kunci": 4,
    "pembahasan": "Uji tiap pasangan secara cepat dengan taksiran puluhan + cek angka satuan (perhatikan semua pengecoh dirancang memiliki selisih hasil bagi hanya 1!):\n\n• A: `1.248 ÷ 48 = 26`  vs  `1.458 ÷ 54 = 27` (selisih 1 → salah).\n• B: `1.134 ÷ 42 = 27`  vs  `1.400 ÷ 50 = 28` (selisih 1 → salah).\n• C: `1.008 ÷ 36 = 28`  vs  `1.188 ÷ 44 = 27` (selisih 1 → salah).\n• D: `936 ÷ 36 = 26`    vs  `1.215 ÷ 45 = 27` (selisih 1 → salah).\n• E: `1.026 ÷ 38 = 27`  dan  `1.485 ÷ 55 = 27` (sama persis = 27! ✅).\n\nVerifikasi E:\n• `38 × 27 = (40 − 2) × 27 = 1.080 − 54 = 1.026`.\n• `55 × 27 = (50 + 5) × 27 = 1.350 + 135 = 1.485`.\n\nJadi jawaban tepat adalah E."
  },
  {
    "id": "CTI-21",
    "kategori": "TIU",
    "subtopik": "Numerik: Berhitung",
    "pola": "Pencocokan Hasil Bagi Acuan (A÷B=q)",
    "soal": "Hasil dari 2.574 ÷ 78 sama dengan hasil dari...",
    "opsi": [
      "1.984 ÷ 62",
      "1.485 ÷ 45",
      "2.108 ÷ 62",
      "1.705 ÷ 55",
      "1.680 ÷ 48"
    ],
    "kunci": 1,
    "pembahasan": "Langkah 1 — Hitung hasil bagi acuan secara cerdas:\n`78 × 30 = 2.340`.\nSisa: `2.574 − 2.340 = 234`.\nPerhatikan `234 ÷ 78 = 3`.\nMaka hasil acuan: `2.574 ÷ 78 = 30 + 3 = 33`.\n\nLangkah 2 — Cocokkan dengan kelima opsi (semua bernilai sangat dekat dengan 33!):\n• A: `1.984 ÷ 62 = 32` (`62 × 30 = 1.860`, sisa `124 = 2×62`).\n• B: `1.485 ÷ 45 = 33` (`45 × 30 = 1.350`, sisa `135 = 3×45` ✅).\n• C: `2.108 ÷ 62 = 34`.\n• D: `1.705 ÷ 55 = 31`.\n• E: `1.680 ÷ 48 = 35`.\n\nJadi jawaban tepat adalah B (1.485 ÷ 45 = 33)."
  },
  {
    "id": "CTI-22",
    "kategori": "TIU",
    "subtopik": "Numerik: Berhitung",
    "pola": "Perkalian Teleskopik (1 − 1/k)",
    "soal": "Nilai dari (1 − 1/5) × (1 − 1/6) × (1 − 1/7) × … × (1 − 1/40) adalah...",
    "opsi": [
      "1/40",
      "1/8",
      "1/5",
      "1/10",
      "39/40"
    ],
    "kunci": 3,
    "pembahasan": "Ubah setiap faktor dalam kurung menjadi pecahan tunggal, lalu lihat pola coret silang (**teleskopik**):\n\n• `1 − 1/5 = 4/5`\n• `1 − 1/6 = 5/6`\n• `1 − 1/7 = 6/7`\n• …\n• `1 − 1/40 = 39/40`\n\nKalikan seluruhnya:\n`(4/5) × (5/6) × (6/7) × … × (39/40)`\n\nSetiap penyebut `5, 6, 7, …, 39` saling mencoret habis dengan pembilang suku berikutnya!\nYang tersisa hanyalah **pembilang pertama (4)** dan **penyebut terakhir (40)**:\n`4 / 40 = 1 / 10`.\n\nTrik cepat pola `(1 − 1/a) × … × (1 − 1/b)` = `(a − 1) / b = (5 − 1) / 40 = 4/40 = 1/10`.\n\nJadi jawaban tepat adalah D."
  },
  {
    "id": "CTI-23",
    "kategori": "TIU",
    "subtopik": "Numerik: Berhitung",
    "pola": "Operator Biner Kustom (◇)",
    "soal": "Didefinisikan operasi biner baru ◇ untuk dua bilangan real berbeda `p` dan `q` sebagai:\n`p ◇ q = (p² − q²) / (p − q) − 2p + 3q`\n\nBerapakah nilai dari `1.847 ◇ 524`?",
    "opsi": [
      "249",
      "259",
      "239",
      "279",
      "229"
    ],
    "kunci": 0,
    "pembahasan": "**Aturan emas operator kustom**: sederhanakan rumus aljabarnya TERLEBIH DAHULU sebelum memasukkan angka besar!\n\nLangkah 1 — Faktorkan selisih kuadrat `p² − q² = (p − q)(p + q)` (sah karena `p ≠ q`):\n`p ◇ q = (p − q)(p + q) / (p − q) − 2p + 3q`\n`= (p + q) − 2p + 3q`\n`= 4q − p`.\n\nLangkah 2 — Substitusikan `p = 1.847` dan `q = 524`:\n`1.847 ◇ 524 = 4(524) − 1.847`\n`= 2.096 − 1.847`\n`= 249`.\n\nHemat waktu luar biasa dibanding menghitung `1.847²` secara manual!\n\nJadi jawaban tepat adalah A (249)."
  },
  {
    "id": "CTI-24",
    "kategori": "TIU",
    "subtopik": "Numerik: Kecukupan Data",
    "pola": "Kecukupan Data: Persamaan Diophantine vs Paritas–Kelipatan–Interval",
    "soal": "Berapakah nilai bilangan bulat positif `n`?\n\n(1) `4n + 6m = 102`, dengan `m` adalah bilangan bulat positif.\n(2) `n` adalah bilangan ganjil kelipatan 7 yang terletak di antara 10 dan 30.\n\nPutuskan apakah pernyataan (1) dan (2) berikut cukup untuk menjawab pertanyaan tersebut.",
    "opsi": [
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (2) SAJA tidak cukup.",
      "Pernyataan (2) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (1) SAJA tidak cukup.",
      "DUA pernyataan BERSAMA-SAMA cukup untuk menjawab pertanyaan, tetapi SATU pernyataan SAJA tidak cukup.",
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan dan pernyataan (2) SAJA cukup.",
      "Pernyataan (1) dan pernyataan (2) tidak cukup untuk menjawab pertanyaan."
    ],
    "kunci": 1,
    "pembahasan": "Uji tiap pernyataan secara terpisah!\n\n**Uji (1) saja:** `4n + 6m = 102` → bagi 2 menjadi `2n + 3m = 51`.\nKarena `m` dan `n` bilangan bulat positif, kita bisa mengambil banyak pasangan solusi:\n• `m = 1` → `2n = 48` → `n = 24`\n• `m = 3` → `2n = 42` → `n = 21`\n• `m = 5` → `2n = 36` → `n = 18` (dan seterusnya).\nNilai `n` tidak tunggal → **(1) TIDAK cukup**.\n\n**Uji (2) saja:** Kelipatan 7 di antara 10 dan 30 hanyalah `14`, `21`, dan `28`.\nSaring yang **ganjil**: hanya **`n = 21`** yang memenuhi! (14 dan 28 genap).\nNilai `n` tunggal dan konsisten dengan (1) saat `m = 3` → **(2) SAJA cukup**.\n\nJadi jawaban tepat adalah B."
  },
  {
    "id": "CTI-25",
    "kategori": "TIU",
    "subtopik": "Numerik: Kecukupan Data",
    "pola": "Kecukupan Data: Persentase Basis Bertingkat (Restated-Base)",
    "soal": "Berapa persen dari seluruh armada angkutan listrik kota yang telah dilengkapi fasilitas pengisian cepat?\n\n(1) Sebanyak 48 unit armada angkutan listrik kota telah dilengkapi fasilitas pengisian cepat.\n(2) Sebesar 60% armada melayani rute utama dan setengahnya telah dilengkapi pengisian cepat; sementara pada sisa 40% armada yang melayani rute penyangga, seperempatnya telah dilengkapi pengisian cepat.\n\nPutuskan apakah pernyataan (1) dan (2) berikut cukup untuk menjawab pertanyaan tersebut.",
    "opsi": [
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (2) SAJA tidak cukup.",
      "Pernyataan (2) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (1) SAJA tidak cukup.",
      "DUA pernyataan BERSAMA-SAMA cukup untuk menjawab pertanyaan, tetapi SATU pernyataan SAJA tidak cukup.",
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan dan pernyataan (2) SAJA cukup.",
      "Pernyataan (1) dan pernyataan (2) tidak cukup untuk menjawab pertanyaan."
    ],
    "kunci": 1,
    "pembahasan": "Cermati apa yang ditanya: **persentase (proporsi)**, BUKAN jumlah unit mutlak!\n\n**Uji (1) saja:** Diketahui `48` unit sudah dilengkapi, tetapi total seluruh armada tidak diketahui. Tanpa penyebut, persentase tidak bisa dihitung → **(1) TIDAK cukup**.\n\n**Uji (2) saja:** Misalkan total seluruh armada = `T`.\n• Rute utama: `60% × T`, yang dilengkapi = `1/2 × 60% × T = 30% × T`.\n• Rute penyangga: `40% × T`, yang dilengkapi = `1/4 × 40% × T = 10% × T`.\n• Total dilengkapi = `(30% + 10%) × T = 40% × T`.\nVariabel `T` saling habis! Persentase pasti = **40%** (konsisten dengan (1): bila `40%T = 48`, maka `T = 120` unit bilangan bulat).\n→ **(2) SAJA cukup**.\n\nJadi jawaban tepat adalah B."
  },
  {
    "id": "CTI-26",
    "kategori": "TIU",
    "subtopik": "Numerik: Kecukupan Data",
    "pola": "Kecukupan Data: Laju Aliran vs Neraca Sistem Tertutup",
    "soal": "Sebuah tangki penyimpanan air bersih berkapasitas 1.200 liter mula-mula berisi 400 liter air. Pada pukul 08.00, keran pengisi dan keran keluar dibuka bersamaan hingga pukul 10.00. Berapa liter volume air di dalam tangki pada pukul 10.00 (tanpa kebocoran maupun penguapan)?\n\n(1) Laju air masuk melalui keran pengisi konstan 12 liter/menit dan laju air keluar konstan 8 liter/menit.\n(2) Selama rentang pukul 08.00 hingga 10.00, total air yang masuk adalah 1.440 liter dan total air yang keluar adalah 960 liter.\n\nPutuskan apakah pernyataan (1) dan (2) berikut cukup untuk menjawab pertanyaan tersebut.",
    "opsi": [
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (2) SAJA tidak cukup.",
      "Pernyataan (2) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (1) SAJA tidak cukup.",
      "DUA pernyataan BERSAMA-SAMA cukup untuk menjawab pertanyaan, tetapi SATU pernyataan SAJA tidak cukup.",
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan dan pernyataan (2) SAJA cukup.",
      "Pernyataan (1) dan pernyataan (2) tidak cukup untuk menjawab pertanyaan."
    ],
    "kunci": 3,
    "pembahasan": "Cek durasi: pukul 08.00–10.00 = `2 jam = 120 menit`.\n\n**Uji (1) saja (laju aliran):**\nPerubahan bersih per menit = `12 − 8 = +4 liter/menit`.\nSelama 120 menit: `4 × 120 = +480 liter`.\nVolume pukul 10.00 = `400 + 480 = 880 liter` (di bawah kapasitas 1.200 liter sehingga tidak meluap).\n→ **(1) SAJA cukup**.\n\n**Uji (2) saja (neraca sistem tertutup):**\n`Volume akhir = Volume awal + Total masuk − Total keluar`\n`= 400 + 1.440 − 960 = 880 liter`.\n(Tidak perlu mengetahui apakah lajunya konstan karena ini total akumulasi penuh; kedua pernyataan juga konsisten dengan 880 liter).\n→ **(2) SAJA cukup**.\n\nJadi jawaban tepat adalah D."
  },
  {
    "id": "CTI-27",
    "kategori": "TIU",
    "subtopik": "Numerik: Kecukupan Data",
    "pola": "Kecukupan Data: Cakupan Proyek Multibagian Tidak Lengkap",
    "soal": "Sebuah proyek digitalisasi arsip terdiri dari tiga tahap: pemindaian, verifikasi metadata, dan pengunggahan. Berapakah total biaya keseluruhan proyek tersebut?\n\n(1) Biaya tahap pemindaian sebesar Rp18.000.000 dan biaya tahap verifikasi metadata sebesar 1/3 dari biaya tahap pemindaian.\n(2) Biaya tahap pengunggahan lebih kecil daripada biaya tahap pemindaian, dan rata-rata biaya ketiga tahap kurang dari Rp15.000.000.\n\nPutuskan apakah pernyataan (1) dan (2) berikut cukup untuk menjawab pertanyaan tersebut.",
    "opsi": [
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (2) SAJA tidak cukup.",
      "Pernyataan (2) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (1) SAJA tidak cukup.",
      "DUA pernyataan BERSAMA-SAMA cukup untuk menjawab pertanyaan, tetapi SATU pernyataan SAJA tidak cukup.",
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan dan pernyataan (2) SAJA cukup.",
      "Pernyataan (1) dan pernyataan (2) tidak cukup untuk menjawab pertanyaan."
    ],
    "kunci": 4,
    "pembahasan": "Total biaya proyek = `Biaya Pemindaian (A) + Biaya Verifikasi (B) + Biaya Pengunggahan (C)`.\n\n**Uji (1) saja:** Diperoleh `A = Rp18.000.000` dan `B = 1/3 × 18.000.000 = Rp6.000.000`. Biaya tahap ketiga (`C`) tidak diketahui → **(1) TIDAK cukup**.\n\n**Uji (2) saja:** Hanya memuat pertidaksamaan tanpa nilai nominal satu pun untuk `A`, `B`, maupun `C` → **(2) TIDAK cukup**.\n\n**Uji gabungan (1) + (2):**\n• Dari (2): `C < 18.000.000`.\n• Rata-rata < 15.000.000 ⇒ `(18 + 6 + C)/3 < 15` ⇒ `24 + C < 45` ⇒ `C < 21.000.000`.\nMasih terdapat banyak sekali nilai `C` yang sah! Misalnya `C = Rp8.000.000` (total Rp32 juta) atau `C = Rp12.000.000` (total Rp36 juta).\n→ **Kedua pernyataan bersama-sama pun TIDAK cukup**.\n\nJadi jawaban tepat adalah E."
  },
  {
    "id": "CTI-28",
    "kategori": "TIU",
    "subtopik": "Numerik: Kecukupan Data",
    "pola": "Kecukupan Data: Tabel Data & Asumsi Laju Konstan",
    "soal": "Tabel berikut mencatat jumlah transaksi dan total waktu pelayanan pada satu loket layanan terpadu. Berapakah total waktu pelayanan untuk seluruh 15 transaksi Layanan Reguler?\n\n(1) Rata-rata waktu penyelesaian satu transaksi Layanan Prioritas adalah 5 menit.\n(2) Setiap transaksi Layanan Reguler membutuhkan waktu tepat 3 menit lebih lama daripada rata-rata waktu satu transaksi Layanan Prioritas (laju tiap jenis layanan konstan).\n\nPutuskan apakah pernyataan (1) dan (2) berikut cukup untuk menjawab pertanyaan tersebut.",
    "visual": {
      "kind": "data-table",
      "caption": "Rekapitulasi Waktu Loket Layanan Terpadu",
      "headers": [
        "Jenis Layanan",
        "Jumlah Transaksi",
        "Total Waktu Layanan (Menit)"
      ],
      "rows": [
        ["Layanan Reguler", "15", "?"],
        ["Layanan Prioritas", "20", "100"]
      ]
    },
    "opsi": [
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (2) SAJA tidak cukup.",
      "Pernyataan (2) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (1) SAJA tidak cukup.",
      "DUA pernyataan BERSAMA-SAMA cukup untuk menjawab pertanyaan, tetapi SATU pernyataan SAJA tidak cukup.",
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan dan pernyataan (2) SAJA cukup.",
      "Pernyataan (1) dan pernyataan (2) tidak cukup untuk menjawab pertanyaan."
    ],
    "kunci": 1,
    "pembahasan": "Baca informasi yang SUDAH tersedia di dalam tabel sebelum menilai (1) dan (2)!\nDari baris ke-2 tabel: `Layanan Prioritas = 100 menit ÷ 20 transaksi = 5 menit/transaksi`.\n\n**Uji (1) saja:** Menyatakan rata-rata Layanan Prioritas = 5 menit/transaksi. Ini informasi **redundan** (sudah ada di tabel) dan tidak menghubungkannya dengan Layanan Reguler → **(1) TIDAK cukup**.\n\n**Uji (2) saja:** Menghubungkan kedua baris tabel!\n• Rata-rata Prioritas dari tabel = `5 menit/transaksi`.\n• Waktu 1 Reguler = `5 + 3 = 8 menit/transaksi` (konstan).\n• Total 15 Reguler = `15 × 8 = 120 menit` (nilai tunggal!)\n→ **(2) SAJA cukup**.\n\nJadi jawaban tepat adalah B."
  },
  {
    "id": "CTI-29",
    "kategori": "TIU",
    "subtopik": "Numerik: Kecukupan Data",
    "pola": "Kecukupan Data: Tabel Data & Sistem 2×2 Harga Tidak Sama (p+r, p−r)",
    "soal": "Sebuah usaha katering menjual dua jenis paket boks seperti tertera pada tabel. Berapakah total pendapatan penjualan kedua paket tersebut?\n\n(1) Jumlah seluruh boks yang terjual dari kedua paket adalah 64 boks.\n(2) Paket Ekonomis terjual 16 boks lebih banyak daripada Paket Eksekutif.\n\nPutuskan apakah pernyataan (1) dan (2) berikut cukup untuk menjawab pertanyaan tersebut.",
    "visual": {
      "kind": "data-table",
      "caption": "Data Harga dan Volume Penjualan Katering",
      "headers": [
        "Jenis Paket",
        "Harga per Boks",
        "Jumlah Terjual (Boks)"
      ],
      "rows": [
        ["Paket Ekonomis", "Rp25.000", "p"],
        ["Paket Eksekutif", "Rp45.000", "r"]
      ]
    },
    "opsi": [
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (2) SAJA tidak cukup.",
      "Pernyataan (2) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (1) SAJA tidak cukup.",
      "DUA pernyataan BERSAMA-SAMA cukup untuk menjawab pertanyaan, tetapi SATU pernyataan SAJA tidak cukup.",
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan dan pernyataan (2) SAJA cukup.",
      "Pernyataan (1) dan pernyataan (2) tidak cukup untuk menjawab pertanyaan."
    ],
    "kunci": 2,
    "pembahasan": "Total pendapatan: `T = 25.000p + 45.000r`.\nPerhatikan jebakannya: karena harga kedua paket **berbeda** (`25.000 ≠ 45.000`), mengetahui `p + r` saja tidak cukup menentukan `T`!\n\n**Uji (1) saja:** `p + r = 64`. Masih banyak kombinasi `(p, r)` berbeda yang menghasilkan total pendapatan berbeda (misalnya `p=64, r=0 → Rp1.600.000` vs `p=0, r=64 → Rp2.880.000`) → **(1) TIDAK cukup**.\n\n**Uji (2) saja:** `p − r = 16`. Tanpa jumlah total, nilai `p` dan `r` tidak terbatas (misalnya `p=20, r=4` atau `p=40, r=24`) → **(2) TIDAK cukup**.\n\n**Uji gabungan (1) + (2):**\n`p + r = 64`\n`p − r = 16`\nJumlahkan kedua persamaan: `2p = 80 → p = 40`, sehingga `r = 24`.\nTotal pendapatan = `40(25.000) + 24(45.000) = 1.000.000 + 1.080.000 = Rp2.080.000` (unik!).\n→ **DUA pernyataan bersama-sama cukup**.\n\nJadi jawaban tepat adalah C."
  },
  {
    "id": "CTI-30",
    "kategori": "TIU",
    "subtopik": "Numerik: Perbandingan Kuantitatif",
    "pola": "Identitas Aljabar P vs Q Tanpa Hitung Besar",
    "soal": "Diberikan dua nilai kuantitatif berikut:\n• `P = 2.027² − 2.023²`\n• `Q = 4 × 4.048`\n\nHubungan yang benar antara kuantitas P dan Q adalah...",
    "opsi": [
      "P > Q",
      "P < Q",
      "P = Q",
      "P = 2Q",
      "Hubungan antara P dan Q tidak dapat ditentukan."
    ],
    "kunci": 0,
    "pembahasan": "Hindari mengkuadratkan bilangan ribuan! Gunakan identitas selisih dua kuadrat:\n`a² − b² = (a − b)(a + b)`.\n\nSederhanakan P:\n`P = (2.027 − 2.023)(2.027 + 2.023)`\n`= 4 × 4.050`.\n\nBandingkan langsung faktor demi faktor dengan Q:\n• `P = 4 × 4.050`\n• `Q = 4 × 4.048`\n\nKarena kedua faktor pengali positif sama (`4`) dan `4.050 > 4.048`, pasti **`P > Q`** (selisihnya tepat `4 × 2 = 8`: `P = 16.200`, `Q = 16.192`).\n\nJadi jawaban tepat adalah A."
  },
  {
    "id": "CTI-31",
    "kategori": "TIU",
    "subtopik": "Numerik: Perbandingan Kuantitatif",
    "pola": "Jebakan Domain Bilangan Real (Tanda & Pecahan)",
    "soal": "Diketahui `t` adalah sembarang bilangan real bukan nol (`t ≠ 0`). Perhatikan kuantitas berikut:\n• `P = t³`\n• `Q = t²`\n\nManakah pernyataan yang paling tepat mengenai hubungan antara P dan Q?",
    "opsi": [
      "P > Q",
      "P < Q",
      "P = Q",
      "P + Q = 0",
      "Hubungan antara P dan Q tidak dapat ditentukan."
    ],
    "kunci": 4,
    "pembahasan": "Jangan hanya menguji bilangan bulat positif ≥ 2! Pada domain **bilangan real bukan nol**, uji 3 wilayah kunci:\n\n1. Wilayah `t > 1`, ambil `t = 2`:\n   `P = 2³ = 8`, `Q = 2² = 4` → **`P > Q`**.\n2. Wilayah pecahan `0 < t < 1`, ambil `t = 1/2`:\n   `P = (1/2)³ = 1/8`, `Q = (1/2)² = 1/4` → **`P < Q`**.\n3. Wilayah negatif `t < 0`, ambil `t = −2`:\n   `P = (−2)³ = −8`, `Q = (−2)² = 4` → **`P < Q`**.\n4. Batas `t = 1`:\n   `P = 1³ = 1`, `Q = 1² = 1` → **`P = Q`**.\n\nKarena tanda pertidaksamaan berubah-ubah bergantung nilai `t`, maka hubungan P dan Q **tidak dapat ditentukan**.\n\nJadi jawaban tepat adalah E."
  },
  {
    "id": "CTI-32",
    "kategori": "TIU",
    "subtopik": "Numerik: Soal Cerita",
    "pola": "Verifikasi Tabel Penjualan 5 Baris × 3 Kolom",
    "soal": "Tabel berikut menampilkan target dan realisasi penjualan unit (dalam satuan unit) pada lima cabang toko selama triwulan berjalan.\n\nBerdasarkan data tabel tersebut, pernyataan yang BENAR adalah...",
    "visual": {
      "kind": "data-table",
      "caption": "Target dan Realisasi Penjualan Lima Cabang",
      "headers": [
        "Cabang",
        "Target (Unit)",
        "Realisasi (Unit)"
      ],
      "rows": [
        ["Cabang Utara", "120", "138"],
        ["Cabang Selatan", "150", "141"],
        ["Cabang Timur", "80", "96"],
        ["Cabang Barat", "200", "220"],
        ["Cabang Pusat", "100", "95"]
      ]
    },
    "opsi": [
      "Total realisasi seluruh cabang masih berada di bawah total target sebesar 20 unit.",
      "Cabang Barat memiliki persentase kelebihan terhadap target tertinggi dibandingkan semua cabang lain.",
      "Cabang Timur mencatat persentase kelebihan terhadap target paling tinggi, sedangkan selisih surplus unit terbesar diraih Cabang Barat.",
      "Selisih kekurangan unit terbesar terhadap target terjadi pada Cabang Pusat.",
      "Rata-rata realisasi penjualan kelima cabang adalah 134 unit."
    ],
    "kunci": 2,
    "pembahasan": "Verifikasi cepat setiap baris (selisih dan persentase terhadap target):\n• Utara: `138 − 120 = +18 unit` → `+18/120 = +15%`\n• Selatan: `141 − 150 = −9 unit` → `−9/150 = −6%`\n• Timur: `96 − 80 = +16 unit` → `+16/80 = +20%` (**% tertinggi!**)\n• Barat: `220 − 200 = +20 unit` (**unit surplus terbesar!**) → `+20/200 = +10%`\n• Pusat: `95 − 100 = −5 unit` → `−5/100 = −5%`\n\nTotal gabungan:\n• Total Target = `120 + 150 + 80 + 200 + 100 = 650 unit`.\n• Total Realisasi = `138 + 141 + 96 + 220 + 95 = 690 unit` (+40 unit di atas target!).\n• Rata-rata Realisasi = `690 ÷ 5 = 138 unit`.\n\nCek opsi: A salah (seharusnya +40), B salah (Timur +20% > Barat +10%), C benar ✅, D salah (Selatan −9 lebih besar kekurangannya daripada Pusat −5), E salah (rata-rata 138).\n\nJadi jawaban tepat adalah C."
  },
  {
    "id": "CTI-33",
    "kategori": "TIU",
    "subtopik": "Numerik: Deret Angka Bentuk Tabel",
    "pola": "Tabel Bilangan 4×3 (Col1² + k·Col2)",
    "soal": "Setiap baris pada tabel berikut mengikuti pola operasi aritmetika yang sama dari kolom kiri dan tengah untuk menghasilkan kolom kanan. Nilai yang tepat untuk menggantikan tanda tanya (?) adalah...",
    "visual": {
      "kind": "number-table",
      "rows": [
        [4, 7, 37],
        [6, 5, 51],
        [8, 4, 76],
        [9, 6, "?"]
      ]
    },
    "opsi": [
      "87",
      "93",
      "99",
      "105",
      "117"
    ],
    "kunci": 2,
    "pembahasan": "Cari hubungan antara Kolom 1 (`a`), Kolom 2 (`b`), dan Kolom 3 (`c`):\nPerhatikan bahwa nilai `c` selalu sedikit lebih besar daripada kuadrat `a` (`a²`):\n• Baris 1: `a² = 16`, selisih `37 − 16 = 21` = `3 × 7` (`3b`).\n• Baris 2: `a² = 36`, selisih `51 − 36 = 15` = `3 × 5` (`3b`).\n• Baris 3: `a² = 64`, selisih `76 − 64 = 12` = `3 × 4` (`3b`).\n\nPola konsisten: **`c = a² + 3b`**.\nTerapkan pada baris ke-4 (`a = 9, b = 6`):\n`? = 9² + 3(6) = 81 + 18 = 99`.\n\nJadi jawaban tepat adalah C (99)."
  },
  {
    "id": "CTI-34",
    "kategori": "TIU",
    "subtopik": "Numerik: Deret Angka Bentuk Tabel",
    "pola": "Tabel Aritmetika Jarang 5×2 (Indeks Invers n)",
    "soal": "Tabel berikut memuat beberapa pasangan posisi suku (`n`) dan nilai suku (`Uₙ`) dari sebuah **barisan aritmetika** (beda antar suku berurutan konstan). Nilai indeks `n` yang tepat untuk mengisi tanda tanya (?) adalah...",
    "visual": {
      "kind": "data-table",
      "caption": "Posisi Suku dan Nilai pada Barisan Aritmetika",
      "headers": [
        "Posisi (n)",
        "Nilai Suku (Uₙ)"
      ],
      "rows": [
        ["1", "14"],
        ["3", "32"],
        ["6", "59"],
        ["10", "95"],
        ["?", "212"]
      ]
    },
    "opsi": [
      "21",
      "22",
      "24",
      "25",
      "23"
    ],
    "kunci": 4,
    "pembahasan": "Tentukan beda konstan (`b`) dari pasangan indeks yang tidak berurutan (sparse table):\n• Dari `n = 1` ke `n = 3` (jarak 2): `(32 − 14) ÷ (3 − 1) = 18 ÷ 2 = 9`.\n• Cek `n = 3` ke `n = 6` (jarak 3): `(59 − 32) ÷ (6 − 3) = 27 ÷ 3 = 9`.\n• Cek `n = 6` ke `n = 10` (jarak 4): `(95 − 59) ÷ (10 − 6) = 36 ÷ 4 = 9`.\n\nBeda `b = 9` dan suku awal `U₁ = 14`, maka rumus suku ke-n:\n`Uₙ = 14 + 9(n − 1) = 9n + 5`.\n\nCari **indeks invers `n`** untuk `Uₙ = 212`:\n`9n + 5 = 212`\n`9n = 207`\n`n = 207 ÷ 9 = 23`.\n\nJadi jawaban tepat adalah E (23)."
  },
  {
    "id": "CTI-35",
    "kategori": "TIU",
    "subtopik": "Figural: Analogi Gambar",
    "pola": "Ketidaksamaan (Odd One Out): Tumpukan Opak vs Transparan",
    "soal": "Amati cara penumpukan dua bangun datar pada kelima pilihan berikut. Manakah SATU gambar yang berbeda (tidak mengikuti pola penyusunan lapisan) dibandingkan empat gambar lainnya?",
    "opsiVisual": [
      [
        { "type": "pentagon", "cx": 36, "cy": 46, "r": 21, "fill": "none" },
        { "type": "triangle", "cx": 54, "cy": 44, "r": 20, "fill": "#ffffff" }
      ],
      [
        { "type": "diamond", "cx": 35, "cy": 45, "r": 22, "fill": "none" },
        { "type": "circle", "cx": 55, "cy": 45, "r": 19, "fill": "#ffffff" }
      ],
      [
        { "type": "circle", "cx": 38, "cy": 43, "r": 20, "fill": "none" },
        { "type": "hexagon", "cx": 54, "cy": 49, "r": 19, "fill": "#ffffff" }
      ],
      [
        { "type": "square", "cx": 37, "cy": 46, "r": 19, "fill": "none" },
        { "type": "pentagon", "cx": 55, "cy": 44, "r": 20, "fill": "none" }
      ],
      [
        { "type": "hexagon", "cx": 36, "cy": 44, "r": 20, "fill": "none" },
        { "type": "diamond", "cx": 54, "cy": 46, "r": 21, "fill": "#ffffff" }
      ]
    ],
    "opsi": [
      "Gambar A",
      "Gambar B",
      "Gambar C",
      "Gambar D",
      "Gambar E"
    ],
    "kunci": 3,
    "pembahasan": "Jangan tertipu oleh perbedaan jenis bangun (segi-5, belah ketupat, lingkaran, dll.)! Fokuslah pada **sifat lapisan (layering)** saat dua bangun bertumpukan:\n\n• Gambar A, B, C, dan E: bangun kedua (di sebelah kanan/depan) bersifat **opak/tertutup warna putih (`#ffffff`)**, sehingga **memotong/menutupi** garis tepi bangun di belakangnya.\n• Gambar D: bangun kedua (segilima) bersifat **transparan (`none`)**, sehingga garis tepi persegi di belakangnya **tetap terlihat menembus** di area irisan.\n\nJadi satu gambar yang berbeda adalah **Gambar D**."
  },
  {
    "id": "CTI-36",
    "kategori": "TIU",
    "subtopik": "Figural: Analogi Gambar",
    "pola": "Siklus Kuadran 2×2 Searah Jarum Jam + Inversi Warna Selektif",
    "soal": "Perhatikan perubahan pola dari gambar pertama ke gambar kedua (perpindahan kuadran dan perubahan isian elemen). Terapkan aturan yang sama pada gambar ketiga untuk menemukan gambar pengganti tanda tanya (?).",
    "visual": {
      "kind": "analogy",
      "pair": [
        [
          { "type": "square", "cx": 45, "cy": 45, "r": 32, "fill": "none", "sw": 1.8 },
          { "type": "line", "x1": 45, "y1": 13, "x2": 45, "y2": 77, "stroke": "#94a3b8", "sw": 1.4 },
          { "type": "line", "x1": 13, "y1": 45, "x2": 77, "y2": 45, "stroke": "#94a3b8", "sw": 1.4 },
          { "type": "circle", "cx": 29, "cy": 29, "r": 9, "fill": "solid" },
          { "type": "triangle", "cx": 61, "cy": 29, "r": 10, "fill": "none" },
          { "type": "square", "cx": 61, "cy": 61, "r": 8, "fill": "muted" },
          { "type": "dot", "cx": 29, "cy": 61, "r": 4.2, "fill": "#0f172a" }
        ],
        [
          { "type": "square", "cx": 45, "cy": 45, "r": 32, "fill": "none", "sw": 1.8 },
          { "type": "line", "x1": 45, "y1": 13, "x2": 45, "y2": 77, "stroke": "#94a3b8", "sw": 1.4 },
          { "type": "line", "x1": 13, "y1": 45, "x2": 77, "y2": 45, "stroke": "#94a3b8", "sw": 1.4 },
          { "type": "circle", "cx": 61, "cy": 29, "r": 9, "fill": "none" },
          { "type": "triangle", "cx": 61, "cy": 61, "r": 10, "fill": "none" },
          { "type": "square", "cx": 29, "cy": 61, "r": 8, "fill": "muted" },
          { "type": "dot", "cx": 29, "cy": 29, "r": 4.2, "fill": "#0f172a" }
        ],
        [
          { "type": "square", "cx": 45, "cy": 45, "r": 32, "fill": "none", "sw": 1.8 },
          { "type": "line", "x1": 45, "y1": 13, "x2": 45, "y2": 77, "stroke": "#94a3b8", "sw": 1.4 },
          { "type": "line", "x1": 13, "y1": 45, "x2": 77, "y2": 45, "stroke": "#94a3b8", "sw": 1.4 },
          { "type": "square", "cx": 61, "cy": 29, "r": 8, "fill": "muted" },
          { "type": "circle", "cx": 61, "cy": 61, "r": 9, "fill": "none" },
          { "type": "dot", "cx": 29, "cy": 61, "r": 4.2, "fill": "#0f172a" },
          { "type": "triangle", "cx": 29, "cy": 29, "r": 10, "fill": "none" }
        ]
      ]
    },
    "opsiVisual": [
      [
        { "type": "square", "cx": 45, "cy": 45, "r": 32, "fill": "none", "sw": 1.8 },
        { "type": "line", "x1": 45, "y1": 13, "x2": 45, "y2": 77, "stroke": "#94a3b8", "sw": 1.4 },
        { "type": "line", "x1": 13, "y1": 45, "x2": 77, "y2": 45, "stroke": "#94a3b8", "sw": 1.4 },
        { "type": "square", "cx": 61, "cy": 61, "r": 8, "fill": "muted" },
        { "type": "circle", "cx": 29, "cy": 61, "r": 9, "fill": "none" },
        { "type": "dot", "cx": 29, "cy": 29, "r": 4.2, "fill": "#0f172a" },
        { "type": "triangle", "cx": 61, "cy": 29, "r": 10, "fill": "none" }
      ],
      [
        { "type": "square", "cx": 45, "cy": 45, "r": 32, "fill": "none", "sw": 1.8 },
        { "type": "line", "x1": 45, "y1": 13, "x2": 45, "y2": 77, "stroke": "#94a3b8", "sw": 1.4 },
        { "type": "line", "x1": 13, "y1": 45, "x2": 77, "y2": 45, "stroke": "#94a3b8", "sw": 1.4 },
        { "type": "square", "cx": 61, "cy": 61, "r": 8, "fill": "muted" },
        { "type": "circle", "cx": 29, "cy": 61, "r": 9, "fill": "solid" },
        { "type": "dot", "cx": 29, "cy": 29, "r": 4.2, "fill": "#0f172a" },
        { "type": "triangle", "cx": 61, "cy": 29, "r": 10, "fill": "none" }
      ],
      [
        { "type": "square", "cx": 45, "cy": 45, "r": 32, "fill": "none", "sw": 1.8 },
        { "type": "line", "x1": 45, "y1": 13, "x2": 45, "y2": 77, "stroke": "#94a3b8", "sw": 1.4 },
        { "type": "line", "x1": 13, "y1": 45, "x2": 77, "y2": 45, "stroke": "#94a3b8", "sw": 1.4 },
        { "type": "square", "cx": 61, "cy": 61, "r": 8, "fill": "solid" },
        { "type": "circle", "cx": 29, "cy": 61, "r": 9, "fill": "none" },
        { "type": "dot", "cx": 29, "cy": 29, "r": 4.2, "fill": "#0f172a" },
        { "type": "triangle", "cx": 61, "cy": 29, "r": 10, "fill": "none" }
      ],
      [
        { "type": "square", "cx": 45, "cy": 45, "r": 32, "fill": "none", "sw": 1.8 },
        { "type": "line", "x1": 45, "y1": 13, "x2": 45, "y2": 77, "stroke": "#94a3b8", "sw": 1.4 },
        { "type": "line", "x1": 13, "y1": 45, "x2": 77, "y2": 45, "stroke": "#94a3b8", "sw": 1.4 },
        { "type": "square", "cx": 29, "cy": 29, "r": 8, "fill": "muted" },
        { "type": "circle", "cx": 61, "cy": 29, "r": 9, "fill": "solid" },
        { "type": "dot", "cx": 61, "cy": 61, "r": 4.2, "fill": "#0f172a" },
        { "type": "triangle", "cx": 29, "cy": 61, "r": 10, "fill": "none" }
      ],
      [
        { "type": "square", "cx": 45, "cy": 45, "r": 32, "fill": "none", "sw": 1.8 },
        { "type": "line", "x1": 45, "y1": 13, "x2": 45, "y2": 77, "stroke": "#94a3b8", "sw": 1.4 },
        { "type": "line", "x1": 13, "y1": 45, "x2": 77, "y2": 45, "stroke": "#94a3b8", "sw": 1.4 },
        { "type": "square", "cx": 61, "cy": 61, "r": 8, "fill": "muted" },
        { "type": "circle", "cx": 29, "cy": 61, "r": 9, "fill": "solid" },
        { "type": "dot", "cx": 29, "cy": 29, "r": 4.2, "fill": "#0f172a" },
        { "type": "triangle", "cx": 61, "cy": 29, "r": 10, "fill": "solid" }
      ]
    ],
    "opsi": [
      "Gambar A",
      "Gambar B",
      "Gambar C",
      "Gambar D",
      "Gambar E"
    ],
    "kunci": 1,
    "pembahasan": "Amati dua aturan yang bekerja bersamaan dari gambar (1) ke gambar (2):\n1. **Siklus kuadran searah jarum jam (90° CW)**: seluruh elemen berpindah 1 kotak (`kiri-atas → kanan-atas → kanan-bawah → kiri-bawah → kiri-atas`).\n2. **Inversi warna selektif**: HANYA `lingkaran` yang bertukar warna isian (`hitam ↔ putih`), sedangkan persegi (abu-abu), segitiga (putih), dan titik (hitam) tetap tidak berubah isiannya.\n\nTerapkan ke gambar (3):\n• Persegi abu-abu: kanan-atas → **kanan-bawah** (tetap abu-abu).\n• Lingkaran putih: kanan-bawah → **kiri-bawah** (berubah menjadi **hitam penuh!**).\n• Titik hitam: kiri-bawah → **kiri-atas** (tetap hitam).\n• Segitiga putih: kiri-atas → **kanan-atas** (tetap putih).\n\nCek pengecoh: A lupa membalik warna lingkaran; C membalik warna persegi; D memutar berlawanan arah jarum jam; E ikut membalik warna segitiga.\n\nJadi jawaban tepat adalah **Gambar B**."
  },
  {
    "id": "CTI-37",
    "kategori": "TIU",
    "subtopik": "Figural: Analogi Gambar",
    "pola": "Cermin Horizontal Garis Alas + Inversi Hitam↔Putih Global",
    "soal": "Amati transformasi geometri dan warna dari gambar pertama ke gambar kedua di atas garis alas. Terapkan aturan yang sama pada gambar ketiga untuk menemukan gambar pengganti tanda tanya (?).",
    "visual": {
      "kind": "analogy",
      "pair": [
        [
          { "type": "line", "x1": 14, "y1": 72, "x2": 76, "y2": 72, "sw": 2.4 },
          { "type": "triangle", "cx": 29, "cy": 55, "r": 14, "fill": "solid" },
          { "type": "circle", "cx": 61, "cy": 55, "r": 10, "fill": "none" },
          { "type": "square", "cx": 33, "cy": 25, "r": 7, "fill": "solid" },
          { "type": "arrow", "cx": 57, "cy": 25, "r": 9, "rot": 90 }
        ],
        [
          { "type": "line", "x1": 14, "y1": 72, "x2": 76, "y2": 72, "sw": 2.4 },
          { "type": "triangle", "cx": 61, "cy": 55, "r": 14, "fill": "none" },
          { "type": "circle", "cx": 29, "cy": 55, "r": 10, "fill": "solid" },
          { "type": "square", "cx": 57, "cy": 25, "r": 7, "fill": "none" },
          { "type": "arrow", "cx": 33, "cy": 25, "r": 9, "rot": 270 }
        ],
        [
          { "type": "line", "x1": 14, "y1": 72, "x2": 76, "y2": 72, "sw": 2.4 },
          { "type": "diamond", "cx": 28, "cy": 56, "r": 12, "fill": "none" },
          { "type": "pentagon", "cx": 62, "cy": 56, "r": 12, "fill": "solid" },
          { "type": "arrow", "cx": 30, "cy": 26, "r": 9, "rot": 270 },
          { "type": "circle", "cx": 60, "cy": 26, "r": 6.5, "fill": "solid" }
        ]
      ]
    },
    "opsiVisual": [
      [
        { "type": "line", "x1": 14, "y1": 72, "x2": 76, "y2": 72, "sw": 2.4 },
        { "type": "diamond", "cx": 62, "cy": 56, "r": 12, "fill": "none" },
        { "type": "pentagon", "cx": 28, "cy": 56, "r": 12, "fill": "solid" },
        { "type": "arrow", "cx": 60, "cy": 26, "r": 9, "rot": 90 },
        { "type": "circle", "cx": 30, "cy": 26, "r": 6.5, "fill": "solid" }
      ],
      [
        { "type": "line", "x1": 14, "y1": 72, "x2": 76, "y2": 72, "sw": 2.4 },
        { "type": "diamond", "cx": 28, "cy": 56, "r": 12, "fill": "solid" },
        { "type": "pentagon", "cx": 62, "cy": 56, "r": 12, "fill": "none" },
        { "type": "arrow", "cx": 30, "cy": 26, "r": 9, "rot": 270 },
        { "type": "circle", "cx": 60, "cy": 26, "r": 6.5, "fill": "none" }
      ],
      [
        { "type": "line", "x1": 14, "y1": 72, "x2": 76, "y2": 72, "sw": 2.4 },
        { "type": "diamond", "cx": 62, "cy": 56, "r": 12, "fill": "solid" },
        { "type": "pentagon", "cx": 28, "cy": 56, "r": 12, "fill": "none" },
        { "type": "arrow", "cx": 60, "cy": 26, "r": 9, "rot": 90 },
        { "type": "circle", "cx": 30, "cy": 26, "r": 6.5, "fill": "none" }
      ],
      [
        { "type": "line", "x1": 14, "y1": 72, "x2": 76, "y2": 72, "sw": 2.4 },
        { "type": "diamond", "cx": 62, "cy": 56, "r": 12, "fill": "solid" },
        { "type": "pentagon", "cx": 28, "cy": 56, "r": 12, "fill": "none" },
        { "type": "arrow", "cx": 60, "cy": 26, "r": 9, "rot": 270 },
        { "type": "circle", "cx": 30, "cy": 26, "r": 6.5, "fill": "none" }
      ],
      [
        { "type": "line", "x1": 14, "y1": 18, "x2": 76, "y2": 18, "sw": 2.4 },
        { "type": "diamond", "cx": 28, "cy": 34, "r": 12, "fill": "solid" },
        { "type": "pentagon", "cx": 62, "cy": 34, "r": 12, "fill": "none" },
        { "type": "arrow", "cx": 30, "cy": 64, "r": 9, "rot": 270 },
        { "type": "circle", "cx": 60, "cy": 64, "r": 6.5, "fill": "none" }
      ]
    ],
    "opsi": [
      "Gambar A",
      "Gambar B",
      "Gambar C",
      "Gambar D",
      "Gambar E"
    ],
    "kunci": 2,
    "pembahasan": "Aturan dari gambar (1) ke gambar (2):\n1. **Pencerminan horizontal kiri ↔ kanan** terhadap sumbu vertikal tengah (garis alas tetap berada di bawah!): setiap elemen bertukar sisi kiri/kanan, dan arah panah juga ikut dicerminkan (`→` menjadi `←`).\n2. **Inversi warna global (hitam ↔ putih)**: seluruh bangun terisi hitam menjadi putih kosong, dan yang putih kosong menjadi hitam penuh.\n\nTerapkan ke gambar (3):\n• Belah ketupat putih di kiri bawah → **hitam di kanan bawah**.\n• Segilima hitam di kanan bawah → **putih di kiri bawah**.\n• Panah `←` di kiri atas → **panah `→` di kanan atas**.\n• Lingkaran kecil hitam di kanan atas → **putih di kiri atas**.\n\nCek pengecoh: A lupa inversi warna; B lupa mencerminkan posisi; D lupa membalik arah panah; E mencerminkan secara vertikal (garis alas pindah ke atas!).\n\nJadi jawaban tepat adalah **Gambar C**."
  },
  {
    "id": "CTI-38",
    "kategori": "TIU",
    "subtopik": "Figural: Analogi Gambar",
    "pola": "Penurunan Sisi Poligon & Jumlah Titik Dalam",
    "soal": "Tentukan hubungan perubahan jumlah sisi bangun luar dan jumlah titik di dalamnya dari gambar pertama ke gambar kedua, lalu pilih gambar yang tepat untuk menggantikan tanda tanya (?).",
    "visual": {
      "kind": "analogy",
      "pair": [
        [
          { "type": "hexagon", "cx": 45, "cy": 45, "r": 29, "fill": "none" },
          { "type": "grid-dots", "cx": 45, "cy": 45, "dotR": 3.8, "positions": [[-10, -10], [10, -10], [0, 0], [-10, 10], [10, 10]] }
        ],
        [
          { "type": "pentagon", "cx": 45, "cy": 45, "r": 29, "fill": "none" },
          { "type": "grid-dots", "cx": 45, "cy": 45, "dotR": 3.8, "positions": [[-9, 5], [0, -8], [9, 5]] }
        ],
        [
          { "type": "pentagon", "cx": 45, "cy": 45, "r": 29, "fill": "none" },
          { "type": "grid-dots", "cx": 45, "cy": 45, "dotR": 3.8, "positions": [[-9, -6], [9, -6], [-9, 8], [9, 8]] }
        ]
      ]
    },
    "opsiVisual": [
      [
        { "type": "square", "cx": 45, "cy": 45, "r": 23, "fill": "none" },
        { "type": "grid-dots", "cx": 45, "cy": 45, "dotR": 3.8, "positions": [[-8, 0], [8, 0]] }
      ],
      [
        { "type": "square", "cx": 45, "cy": 45, "r": 23, "fill": "none" },
        { "type": "grid-dots", "cx": 45, "cy": 45, "dotR": 3.8, "positions": [[-9, 5], [0, -7], [9, 5]] }
      ],
      [
        { "type": "triangle", "cx": 45, "cy": 45, "r": 29, "fill": "none" },
        { "type": "grid-dots", "cx": 45, "cy": 45, "dotR": 3.8, "positions": [[-8, 4], [8, 4]] }
      ],
      [
        { "type": "hexagon", "cx": 45, "cy": 45, "r": 29, "fill": "none" },
        { "type": "grid-dots", "cx": 45, "cy": 45, "dotR": 3.8, "positions": [[-8, 0], [8, 0]] }
      ],
      [
        { "type": "square", "cx": 45, "cy": 45, "r": 23, "fill": "none" },
        { "type": "grid-dots", "cx": 45, "cy": 45, "dotR": 3.8, "positions": [[0, 0]] }
      ]
    ],
    "opsi": [
      "Gambar A",
      "Gambar B",
      "Gambar C",
      "Gambar D",
      "Gambar E"
    ],
    "kunci": 0,
    "pembahasan": "Hitung dua kuantitas diskret pada pasangan acuan (1) → (2):\n• **Jumlah sisi poligon luar**: segi-6 → segi-5 (**berkurang 1 sisi**).\n• **Jumlah titik di dalam**: 5 titik → 3 titik (**berkurang 2 titik**).\n\nTerapkan ke gambar (3):\n• Poligon luar: segi-5 − 1 = **segi-4 (persegi)**.\n• Titik di dalam: 4 titik − 2 = **2 titik**.\n\nSatu-satunya pilihan dengan persegi dan 2 titik di dalamnya adalah **Gambar A**.\n(B = 3 titik, C = segitiga, D = segi-6, E = 1 titik).\n\nJadi jawaban tepat adalah A."
  },
  {
    "id": "CTI-39",
    "kategori": "TIU",
    "subtopik": "Figural: Serial Gambar",
    "pola": "Serial 5 Panel Rotasi Berlawanan Arah + Isi Bergantian (? di Tengah)",
    "soal": "Deret gambar berikut mengikuti dua pola rotasi yang berlawanan arah sekaligus perubahan warna isian secara bergantian. Gambar yang tepat untuk mengisi kotak tanda tanya (?) di tengah adalah...",
    "visual": {
      "kind": "serial",
      "hasInlineQuestion": true,
      "panels": [
        [
          { "type": "circle", "cx": 45, "cy": 45, "r": 31, "fill": "none", "stroke": "#94a3b8", "sw": 1.4 },
          { "type": "triangle", "cx": 45, "cy": 45, "r": 16, "rot": 0, "fill": "solid" },
          { "type": "dot", "cx": 45, "cy": 14, "r": 4.8, "fill": "#2563eb" }
        ],
        [
          { "type": "circle", "cx": 45, "cy": 45, "r": 31, "fill": "none", "stroke": "#94a3b8", "sw": 1.4 },
          { "type": "triangle", "cx": 45, "cy": 45, "r": 16, "rot": 90, "fill": "none" },
          { "type": "dot", "cx": 14, "cy": 45, "r": 4.8, "fill": "#2563eb" }
        ],
        { "questionMark": true },
        [
          { "type": "circle", "cx": 45, "cy": 45, "r": 31, "fill": "none", "stroke": "#94a3b8", "sw": 1.4 },
          { "type": "triangle", "cx": 45, "cy": 45, "r": 16, "rot": 270, "fill": "none" },
          { "type": "dot", "cx": 76, "cy": 45, "r": 4.8, "fill": "#2563eb" }
        ],
        [
          { "type": "circle", "cx": 45, "cy": 45, "r": 31, "fill": "none", "stroke": "#94a3b8", "sw": 1.4 },
          { "type": "triangle", "cx": 45, "cy": 45, "r": 16, "rot": 0, "fill": "solid" },
          { "type": "dot", "cx": 45, "cy": 14, "r": 4.8, "fill": "#2563eb" }
        ]
      ]
    },
    "opsiVisual": [
      [
        { "type": "circle", "cx": 45, "cy": 45, "r": 31, "fill": "none", "stroke": "#94a3b8", "sw": 1.4 },
        { "type": "triangle", "cx": 45, "cy": 45, "r": 16, "rot": 180, "fill": "none" },
        { "type": "dot", "cx": 45, "cy": 76, "r": 4.8, "fill": "#2563eb" }
      ],
      [
        { "type": "circle", "cx": 45, "cy": 45, "r": 31, "fill": "none", "stroke": "#94a3b8", "sw": 1.4 },
        { "type": "triangle", "cx": 45, "cy": 45, "r": 16, "rot": 180, "fill": "solid" },
        { "type": "dot", "cx": 45, "cy": 14, "r": 4.8, "fill": "#2563eb" }
      ],
      [
        { "type": "circle", "cx": 45, "cy": 45, "r": 31, "fill": "none", "stroke": "#94a3b8", "sw": 1.4 },
        { "type": "triangle", "cx": 45, "cy": 45, "r": 16, "rot": 0, "fill": "solid" },
        { "type": "dot", "cx": 45, "cy": 76, "r": 4.8, "fill": "#2563eb" }
      ],
      [
        { "type": "circle", "cx": 45, "cy": 45, "r": 31, "fill": "none", "stroke": "#94a3b8", "sw": 1.4 },
        { "type": "triangle", "cx": 45, "cy": 45, "r": 16, "rot": 270, "fill": "solid" },
        { "type": "dot", "cx": 76, "cy": 45, "r": 4.8, "fill": "#2563eb" }
      ],
      [
        { "type": "circle", "cx": 45, "cy": 45, "r": 31, "fill": "none", "stroke": "#94a3b8", "sw": 1.4 },
        { "type": "triangle", "cx": 45, "cy": 45, "r": 16, "rot": 180, "fill": "solid" },
        { "type": "dot", "cx": 45, "cy": 76, "r": 4.8, "fill": "#2563eb" }
      ]
    ],
    "opsi": [
      "Gambar A",
      "Gambar B",
      "Gambar C",
      "Gambar D",
      "Gambar E"
    ],
    "kunci": 4,
    "pembahasan": "Pisahkan dua komponen dan lacak posisi panel 1 → 2 → **3(?)** → 4 → 5:\n\n1. **Segitiga dalam** — berputar **90° searah jarum jam (CW)** dan berganti isian **hitam ↔ putih**:\n   • Panel 1: `0°` (atas), **hitam**\n   • Panel 2: `90°` (kanan), **putih**\n   • **Panel 3 (?)**: **`180°` (bawah), hitam**\n   • Panel 4: `270°` (kiri), **putih** ✅\n   • Panel 5: `0°` (atas), **hitam** ✅\n\n2. **Titik biru di lintasan luar** — bergerak **90° berlawanan arah jarum jam (CCW)**:\n   • Panel 1: atas `(45, 14)`\n   • Panel 2: kiri `(14, 45)`\n   • **Panel 3 (?)**: **bawah `(45, 76)`**\n   • Panel 4: kanan `(76, 45)` ✅\n   • Panel 5: atas `(45, 14)` ✅\n\nCek pengecoh: A putih (gagal bergantian), B titik masih di atas, C segitiga masih menghadap atas, D tertukar arah rotasi.\n\nJadi jawaban tepat adalah **Gambar E**."
  },
  {
    "id": "CTI-40",
    "kategori": "TIU",
    "subtopik": "Figural: Penalaran Matriks",
    "pola": "Matriks 3×3 Latin Square (3 Bentuk × 3 Isian Unik per Baris & Kolom)",
    "soal": "Amati susunan 3×3 di bawah ini: dalam satu baris maupun satu kolom, tiga bentuk (lingkaran, belah ketupat, segilima) dan tiga corak isian (hitam penuh, arsir miring, putih kosong) masing-masing muncul tepat satu kali tanpa pengulangan. Pilih gambar yang tepat untuk menempati kotak (?)!",
    "visual": {
      "kind": "matrix",
      "grid": [
        { "type": "circle", "cx": 45, "cy": 45, "r": 22, "fill": "solid" },
        { "type": "diamond", "cx": 45, "cy": 45, "r": 23, "fill": "striped" },
        { "type": "pentagon", "cx": 45, "cy": 45, "r": 23, "fill": "none" },
        { "type": "diamond", "cx": 45, "cy": 45, "r": 23, "fill": "none" },
        { "type": "pentagon", "cx": 45, "cy": 45, "r": 23, "fill": "solid" },
        { "type": "circle", "cx": 45, "cy": 45, "r": 22, "fill": "striped" },
        { "type": "pentagon", "cx": 45, "cy": 45, "r": 23, "fill": "striped" },
        { "type": "circle", "cx": 45, "cy": 45, "r": 22, "fill": "none" },
        { "questionMark": true }
      ]
    },
    "opsiVisual": [
      { "type": "diamond", "cx": 45, "cy": 45, "r": 23, "fill": "striped" },
      { "type": "diamond", "cx": 45, "cy": 45, "r": 23, "fill": "none" },
      { "type": "circle", "cx": 45, "cy": 45, "r": 22, "fill": "solid" },
      { "type": "diamond", "cx": 45, "cy": 45, "r": 23, "fill": "solid" },
      { "type": "pentagon", "cx": 45, "cy": 45, "r": 23, "fill": "solid" }
    ],
    "opsi": [
      "Gambar A",
      "Gambar B",
      "Gambar C",
      "Gambar D",
      "Gambar E"
    ],
    "kunci": 3,
    "pembahasan": "Periksa atribut **bentuk** dan **isian** secara terpisah pada baris ke-3 dan kolom ke-3 (pola Latin Square ganda):\n\n1. **Bentuk yang hilang**:\n   • Baris 3 sudah berisi: segilima, lingkaran → yang kurang adalah **belah ketupat**.\n   • Cek Kolom 3: segilima, lingkaran → konsisten, yang kurang **belah ketupat**.\n\n2. **Isian yang hilang**:\n   • Baris 3 sudah berisi: arsir miring, putih kosong → yang kurang adalah **hitam penuh**.\n   • Cek Kolom 3: putih kosong, arsir miring → konsisten, yang kurang **hitam penuh**.\n\nBonus cek Graeco-Latin: gabungan `(belah ketupat, hitam penuh)` juga belum pernah muncul di delapan kotak lainnya!\n\nJadi jawaban tepat adalah **Gambar D**."
  }
];
