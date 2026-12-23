window.SKDApp = window.SKDApp || {};

window.SKDApp.DATA_TIU_P8 = [
  {
    "id": "P8-TIU-01",
    "kategori": "TIU",
    "subtopik": "Verbal: Silogisme",
    "soal": "Perhatikan ketiga premis berikut:\n1. Semua dokumen proyek strategis termasuk arsip vital.\n2. Semua arsip vital wajib disimpan di dalam brankas tahan api.\n3. Sebagian berkas yang diaudit inspektorat minggu ini adalah dokumen proyek strategis.\n\nSimpulan yang PALING TEPAT adalah...",
    "opsi": [
      "Sebagian berkas yang diaudit inspektorat minggu ini wajib disimpan di dalam brankas tahan api.",
      "Semua berkas yang diaudit inspektorat minggu ini wajib disimpan di dalam brankas tahan api.",
      "Semua arsip yang disimpan di dalam brankas tahan api adalah dokumen proyek strategis.",
      "Sebagian arsip vital tidak wajib disimpan di dalam brankas tahan api.",
      "Tidak ada berkas yang diaudit inspektorat minggu ini yang termasuk arsip vital."
    ],
    "kunci": 0,
    "pembahasan": "Rantai silogisme: (1) ∀A→B (proyek strategis → arsip vital), (2) ∀B→C (arsip vital → wajib brankas tahan api), sehingga diperoleh ∀A→C. Digabung dengan premis (3) ∃D∧A (sebagian berkas audit adalah proyek strategis), maka secara valid ditarik simpulan ∃D∧C: sebagian berkas yang diaudit inspektorat minggu ini wajib disimpan di dalam brankas tahan api (A)."
  },
  {
    "id": "P8-TIU-02",
    "kategori": "TIU",
    "subtopik": "Verbal: Silogisme",
    "soal": "Perhatikan dua premis berikut:\n1. Semua sampel pangan yang mengandung pengawet sintetis terlarang tidak boleh memperoleh label edar hijau.\n2. Semua batch minuman uji yang gagal uji kromatografi mengandung pengawet sintetis terlarang.\n\nSimpulan yang VALID berdasarkan kedua premis tersebut adalah...",
    "opsi": [
      "Sebagian batch minuman uji yang gagal uji kromatografi boleh memperoleh label edar hijau.",
      "Semua sampel pangan yang tidak memperoleh label edar hijau pasti gagal uji kromatografi.",
      "Semua batch minuman uji yang gagal uji kromatografi tidak boleh memperoleh label edar hijau.",
      "Semua sampel pangan yang lolos uji kromatografi pasti memperoleh label edar hijau.",
      "Sebagian sampel pangan yang mengandung pengawet sintetis terlarang tidak gagal uji kromatografi."
    ],
    "kunci": 2,
    "pembahasan": "Pola Celarent: ∀A→¬B (pengawet terlarang → tidak boleh label hijau) dan ∀C→A (gagal kromatografi → pengawet terlarang). Secara deduktif dihasilkan ∀C→¬B: semua batch minuman uji yang gagal uji kromatografi tidak boleh memperoleh label edar hijau (C)."
  },
  {
    "id": "P8-TIU-03",
    "kategori": "TIU",
    "subtopik": "Verbal: Silogisme",
    "soal": "Perhatikan pernyataan berikut:\n1. Semua instruktur madya menguasai bahasa pemrograman statistik.\n2. Sebagian instruktur madya bertugas menyusun modul pelatihan daring nasional.\n\nSimpulan yang PASTI BENAR dari kedua pernyataan tersebut adalah...",
    "opsi": [
      "Semua penyusun modul pelatihan daring nasional adalah instruktur madya.",
      "Semua orang yang menguasai bahasa pemrograman statistik menyusun modul pelatihan daring nasional.",
      "Sebagian instruktur madya tidak menguasai bahasa pemrograman statistik.",
      "Tidak ada penyusun modul pelatihan daring nasional yang menguasai bahasa pemrograman statistik.",
      "Sebagian penyusun modul pelatihan daring nasional menguasai bahasa pemrograman statistik."
    ],
    "kunci": 4,
    "pembahasan": "Premis berbentuk ∀A→B (semua instruktur madya menguasai pemrograman statistik) dan ∃A∧C (sebagian instruktur madya menyusun modul daring). Karena term subjek A sama, anggota A yang juga C otomatis memiliki sifat B, sehingga ∃B∧C: sebagian penyusun modul pelatihan daring nasional menguasai bahasa pemrograman statistik (E)."
  },
  {
    "id": "P8-TIU-04",
    "kategori": "TIU",
    "subtopik": "Verbal: Silogisme",
    "soal": "Diketahui:\n- Semua anggota regu inti panahan adalah penerima beasiswa pembinaan atlet.\n- Semua penerima beasiswa pembinaan atlet merupakan warga terdaftar di pusat pelatihan provinsi.\n\nPerhatikan dua simpulan berikut:\n(1) Semua warga terdaftar di pusat pelatihan provinsi adalah anggota regu inti panahan.\n(2) Semua anggota regu inti panahan merupakan warga terdaftar di pusat pelatihan provinsi.\n\nManakah pernyataan yang benar?",
    "opsi": [
      "Simpulan (1) saja yang benar.",
      "Simpulan (2) saja yang benar.",
      "Simpulan (1) dan (2) keduanya benar.",
      "Tidak dapat ditentukan kebenarannya.",
      "Tidak ada simpulan yang benar."
    ],
    "kunci": 1,
    "pembahasan": "Relasi himpunan bersarang: A ⊆ B ⊆ C (regu inti panahan ⊆ penerima beasiswa ⊆ warga pusat pelatihan provinsi). Simpulan (1) menyatakan C ⊆ A yang salah karena himpunan tidak boleh dibalik secara universal. Simpulan (2) menyatakan A ⊆ C yang pasti benar karena sifat transitif. Jadi hanya simpulan (2) yang benar (B)."
  },
  {
    "id": "P8-TIU-05",
    "kategori": "TIU",
    "subtopik": "Verbal: Penalaran Induktif",
    "soal": "Sepanjang tiga bulan terakhir, koperasi pelabuhan mencatat jumlah total penjualan air mineral kemasan selalu stabil di kisaran 48.000 dus per bulan. Pada periode yang sama, penjualan botol kaca isi ulang (X) turun dari 20.000 menjadi 11.000 dus, sementara penjualan galon lipat (Y) naik dari 28.000 menjadi 37.000 dus. Jumlah penumpang kapal dan harga rata-rata keduanya relatif tidak berubah.\n\nSimpulan induktif yang PALING TEPAT dari perbandingan tersebut adalah...",
    "opsi": [
      "Penurunan penjualan botol kaca isi ulang dipastikan disebabkan oleh pelarangan resmi botol kaca di pelabuhan.",
      "Koperasi pelabuhan pasti mengalami kenaikan omzet unit total sebesar 9.000 dus setiap bulannya.",
      "Seluruh pembeli botol kaca isi ulang pada bulan pertama telah berhenti membeli air mineral di bulan ketiga.",
      "Terdapat kecenderungan pergeseran komposisi permintaan dari produk X ke produk Y sementara total volume tetap relatif stagnan.",
      "Penjualan galon lipat tidak mungkin naik tanpa adanya kenaikan jumlah penumpang kapal."
    ],
    "kunci": 3,
    "pembahasan": "Total penjualan konstan (20.000 + 28.000 = 48.000 dan 11.000 + 37.000 = 48.000) dengan penurunan X tepat sebesar 9.000 dus dan kenaikan Y tepat sebesar 9.000 dus. Simpulan induktif yang tepat harus berhati-hati (tidak mutlak seperti \"dipastikan\", \"pasti\", atau \"seluruh\") dan menyatakan adanya indikasi pergeseran komposisi dari X ke Y saat total volume stagnan (D)."
  },
  {
    "id": "P8-TIU-06",
    "kategori": "TIU",
    "subtopik": "Verbal: Penalaran Induktif",
    "soal": "Hasil rekapitulasi uji emisi dari 1.000 mobil di Bengkel Prima menunjukkan tingkat kelulusan 82%, sedangkan dari 1.000 mobil di Bengkel Sentosa hanya 63%. Namun, saat dirinci per kelompok usia kendaraan:\n- Mobil ≤ 5 tahun: Prima meloloskan 720 dari 800 unit (90%); Sentosa meloloskan 190 dari 200 unit (95%).\n- Mobil > 5 tahun: Prima meloloskan 100 dari 200 unit (50%); Sentosa meloloskan 440 dari 800 unit (55%).\n\nSimpulan paling tepat dari data tersebut adalah...",
    "opsi": [
      "Perbedaan komposisi usia kendaraan berperan sebagai faktor perancu sehingga persentase agregat tidak menggambarkan perbandingan performa per kelompok secara akurat.",
      "Bengkel Prima terbukti lebih unggul dalam menangani mobil tua dibandingkan Bengkel Sentosa.",
      "Persentase kelulusan mobil baru di Bengkel Sentosa lebih rendah daripada di Bengkel Prima.",
      "Data rincian per kelompok usia saling bertentangan sehingga seluruh catatan pengujian pasti keliru.",
      "Menambah jumlah pelanggan mobil baru di Bengkel Sentosa akan otomatis menurunkan tingkat kelulusan mobil tua."
    ],
    "kunci": 0,
    "pembahasan": "Ini merupakan kasus Paradoks Simpson: Bengkel Sentosa unggul di kedua subkelompok (95% > 90% untuk mobil baru; 55% > 50% untuk mobil tua), tetapi angka agregatnya lebih rendah (63% < 82%) karena 80% sampelnya adalah mobil tua yang tingkat kelulusannya secara umum lebih rendah. Dengan demikian, perbedaan proporsi usia kendaraan menjadi variabel perancu (A)."
  },
  {
    "id": "P8-TIU-07",
    "kategori": "TIU",
    "subtopik": "Verbal: Penalaran Induktif",
    "soal": "Dinas perhubungan berencana melebarkan jalan akses menuju pelabuhan penyeberangan dari 2 lajur menjadi 4 lajur agar waktu tempuh truk kontainer dari gerbang tol hingga dermaga dapat dipangkas hingga 40%.\n\nPernyataan manakah yang PALING MELEMAHKAN keberhasilan rencana tersebut?",
    "opsi": [
      "Biaya pembebasan lahan untuk pelebaran ruas jalan diambil dari alokasi anggaran pemeliharaan jalan.",
      "Sebagian besar sopir truk kontainer memilih berangkat pada dini hari saat lalu lintas relatif lengang.",
      "Beberapa warung makan di pinggir jalan akses harus direlokasi ke area istirahat resmi.",
      "Pelabuhan penyeberangan berada di wilayah pesisir dengan curah hujan cukup tinggi pada akhir tahun.",
      "Jembatan pelabuhan dan pos timbang tepat di ujung ruas jalan tersebut tetap berkapasitas 2 lajur sehingga antrean truk tetap menumpuk setelah pelebaran."
    ],
    "kunci": 4,
    "pembahasan": "Argumen bahwa pelebaran jalan akan memangkas waktu tempuh 40% dilemahkan secara telak oleh hambatan lanjutan (downstream bottleneck) yang tidak ditangani: jika ujung ruas tetap menyempit menjadi 2 lajur di jembatan dan pos timbang, arus truk tetap tersendat sehingga target waktu tempuh sulit tercapai (E)."
  },
  {
    "id": "P8-TIU-08",
    "kategori": "TIU",
    "subtopik": "Verbal: Penalaran Induktif",
    "soal": "Jumlah kunjungan tahunan ke kebun raya kota menurun tahun ini. Dua pengamat menyampaikan pendapat berbeda:\n- Pengamat 1: Penurunan dipicu oleh penutupan jembatan gantung ikonik selama 8 bulan untuk perbaikan.\n- Pengamat 2: Penurunan dipicu oleh kenaikan tarif tiket masuk sebesar 15%.\n\nData terbaru menunjukkan bahwa zona wisata yang aksesnya tidak melewati jembatan gantung hanya turun 2%, sedangkan zona yang terhubung langsung dengan jembatan gantung merosot 48%.\n\nDampak temuan tersebut terhadap kedua pendapat adalah...",
    "opsi": [
      "Melemahkan pendapat Pengamat 1 sekaligus memperkuat pendapat Pengamat 2.",
      "Membuktikan secara mutlak bahwa kedua pengamat salah dalam menarik kesimpulan.",
      "Memperkuat pendapat Pengamat 1, tetapi tidak secara mutlak menggugurkan pendapat Pengamat 2.",
      "Memperkuat pendapat Pengamat 2, tetapi tidak berpengaruh pada pendapat Pengamat 1.",
      "Menggugurkan pendapat Pengamat 2 karena kenaikan tarif tiket tidak memengaruhi pengunjung sama sekali."
    ],
    "kunci": 2,
    "pembahasan": "Anjloknya kunjungan sebesar 48% khusus pada zona yang terhubung ke jembatan gantung (dibanding 2% di zona lain) sangat memperkuat dugaan Pengamat 1. Namun, masih adanya penurunan tipis 2% pada zona non-jembatan membuat dampak kenaikan tarif tiket (Pengamat 2) belum dapat dinyatakan gugur sepenuhnya (C)."
  },
  {
    "id": "P8-TIU-09",
    "kategori": "TIU",
    "subtopik": "Verbal: Penalaran Analitis",
    "soal": "Lima peserta lomba karya tulis — Fajar, Gina, Hadi, Intan, dan Joko — tampil mempresentasikan makalah secara berurutan dari urutan ke-1 hingga ke-5 dengan ketentuan berikut:\n- Gina tampil tepat sebelum Hadi.\n- Joko tampil lebih awal daripada Intan, tetapi tidak berada di urutan ke-3.\n- Fajar tampil tepat sesudah Intan.\n- Urutan ke-1 tidak ditempati oleh Gina maupun Hadi.\n- Hadi tampil lebih awal daripada Fajar.\n\nSiapakah yang tampil pada urutan ke-3?",
    "opsi": [
      "Hadi",
      "Gina",
      "Intan",
      "Fajar",
      "Joko"
    ],
    "kunci": 0,
    "pembahasan": "Blok berpasangan adalah (G–H) dan (I–F), ditambah J. Karena posisi 1 bukan G maupun H, maka blok yang mungkin di posisi 1 adalah J atau I. Syarat \"Joko lebih awal daripada Intan\" menyingkirkan I di posisi 1, sehingga J wajib di urutan ke-1. Tersisa susunan J–G–H–I–F atau J–I–F–G–H. Syarat \"Hadi lebih awal daripada Fajar\" memastikan susunan tunggal adalah Joko (1), Gina (2), Hadi (3), Intan (4), Fajar (5). Urutan ke-3 adalah Hadi (A)."
  },
  {
    "id": "P8-TIU-10",
    "kategori": "TIU",
    "subtopik": "Verbal: Penalaran Analitis",
    "soal": "Lima ruangan pelayanan — Arsip, Bendahara, Gudang, Humas, dan Lobi — berderet lurus satu baris dari arah barat ke timur dengan ketentuan:\n- Ruang Arsip berada tepat di sebelah timur Gudang.\n- Ruang Lobi berada tepat di antara Arsip dan Humas.\n- Ruang Humas berada di sebelah timur Gudang.\n- Ruang Bendahara berada di ujung paling timur.\n\nUrutan kelima ruangan tersebut dari TIMUR ke BARAT adalah...",
    "opsi": [
      "Gudang, Arsip, Lobi, Humas, Bendahara",
      "Bendahara, Arsip, Lobi, Humas, Gudang",
      "Gudang, Humas, Lobi, Arsip, Bendahara",
      "Bendahara, Humas, Lobi, Arsip, Gudang",
      "Humas, Bendahara, Lobi, Arsip, Gudang"
    ],
    "kunci": 3,
    "pembahasan": "Dari barat ke timur: Bendahara di ujung paling timur (posisi 5). Arsip tepat di sebelah timur Gudang membentuk blok (Gudang–Arsip). Karena Lobi tepat di antara Arsip dan Humas (berdampingan) serta Humas di timur Gudang, susunan barat ke timur adalah: Gudang (1) – Arsip (2) – Lobi (3) – Humas (4) – Bendahara (5). Pertanyaan meminta kebalikan arah (TIMUR ke BARAT): Bendahara, Humas, Lobi, Arsip, Gudang (D)."
  },
  {
    "id": "P8-TIU-11",
    "kategori": "TIU",
    "subtopik": "Verbal: Penalaran Analitis",
    "soal": "Enam perwakilan daerah — Arman, Bela, Ciko, Dini, Edo, dan Farah — duduk melingkar mengelilingi meja bundar dengan posisi menghadap ke pusat meja (catatan: searah jarum jam = ke arah kiri).\n- Arman duduk tepat berhadapan dengan Dini.\n- Bela duduk tepat di sebelah kiri Arman.\n- Ciko duduk tepat di sebelah kiri Bela dan tidak bersebelahan dengan Arman.\n- Edo duduk tepat berhadapan dengan Bela.\n\nSiapakah yang duduk tepat di antara Dini dan Farah?",
    "opsi": [
      "Arman",
      "Bela",
      "Ciko",
      "Dini",
      "Edo"
    ],
    "kunci": 4,
    "pembahasan": "Penomoran kursi searah jarum jam (ke kiri) dari 1 hingga 6: tetapkan Arman di kursi 1. Maka Dini tepat berhadapan di kursi 4; Bela tepat di kiri Arman di kursi 2; Ciko tepat di kiri Bela di kursi 3 (tidak bersebelahan dengan Arman, terpenuhi); Edo berhadapan dengan Bela di kursi 5. Satu kursi tersisa (kursi 6) ditempati Farah. Urutan melingkar adalah Arman (1) – Bela (2) – Ciko (3) – Dini (4) – Edo (5) – Farah (6). Yang duduk tepat di antara Dini (4) dan Farah (6) adalah Edo (E)."
  },
  {
    "id": "P8-TIU-12",
    "kategori": "TIU",
    "subtopik": "Numerik: Berhitung",
    "soal": "Hasil dari (719 × 360) ÷ 80 adalah...",
    "opsi": [
      "3.231,0",
      "3.235,5",
      "3.240,0",
      "3.244,5",
      "3.249,0"
    ],
    "kunci": 1,
    "pembahasan": "Gunakan strategi pembulatan selisih satu: 719 = 720 − 1 = (9 × 80) − 1. Maka (719 × 360) ÷ 80 = (9 × 360) − (360 ÷ 80) = 3.240 − 4,5 = 3.235,5 (B)."
  },
  {
    "id": "P8-TIU-13",
    "kategori": "TIU",
    "subtopik": "Numerik: Berhitung",
    "soal": "Nilai dari (269 ÷ 45) × 360 adalah...",
    "opsi": [
      "2.152",
      "2.144",
      "2.160",
      "2.168",
      "2.136"
    ],
    "kunci": 0,
    "pembahasan": "Perhatikan sifat pengelompokan: 360 ÷ 45 = 8 dan 269 = (6 × 45) − 1 = 270 − 1. Maka (269 ÷ 45) × 360 = 269 × 8 = (270 − 1) × 8 = 2.160 − 8 = 2.152 (A)."
  },
  {
    "id": "P8-TIU-14",
    "kategori": "TIU",
    "subtopik": "Numerik: Berhitung",
    "soal": "Dari lima pasang pembagian bilangan bulat berikut, pilih satu pasangan yang memiliki hasil bagi tepat identik!",
    "opsi": [
      "504 ÷ 18 dan 783 ÷ 27",
      "624 ÷ 24 dan 810 ÷ 30",
      "756 ÷ 28 dan 832 ÷ 32",
      "648 ÷ 27 dan 875 ÷ 35",
      "672 ÷ 24 dan 952 ÷ 34"
    ],
    "kunci": 4,
    "pembahasan": "Uji tiap pasangan: (A) 28 dan 29; (B) 26 dan 27; (C) 27 dan 26; (D) 24 dan 25; (E) 672 ÷ 24 = 28 dan 952 ÷ 34 = 28 (sama). Jadi jawaban yang benar adalah E."
  },
  {
    "id": "P8-TIU-15",
    "kategori": "TIU",
    "subtopik": "Numerik: Berhitung",
    "soal": "Sebuah gudang koperasi menata 24 rak penyimpanan dengan masing-masing rak berisi 45 botol madu. Total botol madu tersebut tepat setara dengan hasil dari operasi pembagian...",
    "opsi": [
      "3.600 ÷ 3",
      "4.500 ÷ 4",
      "5.400 ÷ 5",
      "6.480 ÷ 5",
      "4.200 ÷ 4"
    ],
    "kunci": 2,
    "pembahasan": "Gunakan teknik bagi-dua dan kali-dua: 24 × 45 = 12 × 90 = 1.080 botol. Uji tiap pilihan: 3.600 ÷ 3 = 1.200; 4.500 ÷ 4 = 1.125; 5.400 ÷ 5 = 1.080 (tepat sama); 6.480 ÷ 5 = 1.296; 4.200 ÷ 4 = 1.050. Jadi jawabannya C."
  },
  {
    "id": "P8-TIU-16",
    "kategori": "TIU",
    "subtopik": "Numerik: Berhitung",
    "soal": "Operasi pembagian manakah yang memiliki hasil bagi sama dengan 1.073 ÷ 29?",
    "opsi": [
      "1.332 ÷ 37",
      "1.443 ÷ 37",
      "1.292 ÷ 34",
      "1.591 ÷ 43",
      "1.085 ÷ 31"
    ],
    "kunci": 3,
    "pembahasan": "Hitung nilai acuan: 1.073 ÷ 29 = 37 (karena 29 × 30 = 870 dan 29 × 7 = 203; 870 + 203 = 1.073). Uji pilihan: (A) 36; (B) 39; (C) 38; (D) 1.591 ÷ 43 = 37 (karena 43 × 30 = 1.290 dan 43 × 7 = 301; 1.290 + 301 = 1.591); (E) 35. Jadi jawabannya D."
  },
  {
    "id": "P8-TIU-17",
    "kategori": "TIU",
    "subtopik": "Numerik: Kecukupan Data",
    "soal": "Variabel x menyatakan sebuah bilangan bulat positif. Tentukan apakah fakta (1) dan (2) di bawah ini mencukupi untuk memastikan satu nilai tunggal x.\n(1) 3x + 2y = 26, dengan y merupakan bilangan bulat positif.\n(2) x merupakan bilangan genap kelipatan 3 yang terletak di antara 10 dan 16.",
    "opsi": [
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (2) SAJA tidak cukup.",
      "Pernyataan (2) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (1) SAJA tidak cukup.",
      "DUA pernyataan BERSAMA-SAMA cukup untuk menjawab pertanyaan, tetapi SATU pernyataan SAJA tidak cukup.",
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan dan pernyataan (2) SAJA cukup.",
      "Pernyataan (1) dan pernyataan (2) tidak cukup untuk menjawab pertanyaan."
    ],
    "kunci": 1,
    "pembahasan": "Pernyataan (1) memiliki beberapa pasangan bulat positif, seperti (x=2, y=10), (x=4, y=7), (x=6, y=4), dan (x=8, y=1), sehingga tidak cukup. Pernyataan (2) membatasi x pada bilangan genap kelipatan 3 (yakni kelipatan 6) di selang terbuka 10 < x < 16; satu-satunya bilangan yang memenuhi adalah x = 12. Maka pernyataan (2) SAJA cukup (B)."
  },
  {
    "id": "P8-TIU-18",
    "kategori": "TIU",
    "subtopik": "Numerik: Kecukupan Data",
    "soal": "Berapa liter cat yang dibutuhkan untuk mengecat seluruh dinding luar sebuah gudang secara merata satu lapis?\n\nPutuskan apakah pernyataan (1) dan (2) berikut cukup untuk menjawab pertanyaan tersebut.\n(1) Luas seluruh dinding luar gudang adalah 240 m² dan pengerjaan ditargetkan selesai dalam 6 jam.\n(2) Luas seluruh dinding luar gudang adalah 240 m² dan 1 liter cat mampu menutupi permukaan seluas 12 m².",
    "opsi": [
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (2) SAJA tidak cukup.",
      "Pernyataan (2) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (1) SAJA tidak cukup.",
      "DUA pernyataan BERSAMA-SAMA cukup untuk menjawab pertanyaan, tetapi SATU pernyataan SAJA tidak cukup.",
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan dan pernyataan (2) SAJA cukup.",
      "Pernyataan (1) dan pernyataan (2) tidak cukup untuk menjawab pertanyaan."
    ],
    "kunci": 1,
    "pembahasan": "Dari (1) saja tidak ada informasi daya sebar cat (durasi 6 jam tidak relevan untuk menghitung volume cat), sehingga tidak cukup. Dari (2) saja: 240 m² ÷ 12 m²/liter = 20 liter (pasti dan tunggal). Maka pernyataan (2) SAJA cukup (B)."
  },
  {
    "id": "P8-TIU-19",
    "kategori": "TIU",
    "subtopik": "Numerik: Kecukupan Data",
    "soal": "Sebuah tangki penyimpanan air tertutup hanya memiliki satu keran pembuangan dan tidak ada air masuk selama pengujian. Berapa liter air yang keluar dari tangki selama 45 menit pengujian?\n\nPutuskan apakah pernyataan (1) dan (2) berikut cukup untuk menjawab pertanyaan tersebut.\n(1) Debit air keluar melalui keran pembuangan konstan sebesar 18 liter per menit.\n(2) Volume air awal dalam tangki adalah 2.400 liter dan volume air tersisa tepat setelah 45 menit adalah 1.590 liter.",
    "opsi": [
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (2) SAJA tidak cukup.",
      "Pernyataan (2) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (1) SAJA tidak cukup.",
      "DUA pernyataan BERSAMA-SAMA cukup untuk menjawab pertanyaan, tetapi SATU pernyataan SAJA tidak cukup.",
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan dan pernyataan (2) SAJA cukup.",
      "Pernyataan (1) dan pernyataan (2) tidak cukup untuk menjawab pertanyaan."
    ],
    "kunci": 3,
    "pembahasan": "Dari (1) saja: volume keluar = debit × waktu = 18 × 45 = 810 liter (cukup). Dari (2) saja: karena sistem tertutup tanpa aliran masuk, volume keluar = V_awal − V_akhir = 2.400 − 1.590 = 810 liter (cukup). Jadi masing-masing pernyataan saja cukup (D)."
  },
  {
    "id": "P8-TIU-20",
    "kategori": "TIU",
    "subtopik": "Numerik: Kecukupan Data",
    "soal": "Sebuah proyek renovasi gedung mencakup penggantian lantai, pengecatan aula, serta beberapa pekerjaan tambahan lain yang belum dirinci. Berapa total biaya bahan bangunan yang dibutuhkan untuk menyelesaikan seluruh proyek renovasi tersebut?\n\nPutuskan apakah pernyataan (1) dan (2) berikut cukup untuk menjawab pertanyaan tersebut.\n(1) Biaya keramik lantai seluas 150 m² adalah Rp18.000.000 dan biaya cat aula adalah Rp6.500.000.\n(2) Upah tukang dibayar harian sebesar Rp200.000 per orang selama 14 hari kerja.",
    "opsi": [
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (2) SAJA tidak cukup.",
      "Pernyataan (2) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (1) SAJA tidak cukup.",
      "DUA pernyataan BERSAMA-SAMA cukup untuk menjawab pertanyaan, tetapi SATU pernyataan SAJA tidak cukup.",
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan dan pernyataan (2) SAJA cukup.",
      "Pernyataan (1) dan pernyataan (2) tidak cukup untuk menjawab pertanyaan."
    ],
    "kunci": 4,
    "pembahasan": "Pernyataan (1) hanya menyebutkan biaya bahan untuk lantai dan aula, tanpa biaya bahan bagi \"beberapa pekerjaan tambahan lain\". Pernyataan (2) hanya membahas tarif upah tenaga kerja harian (bahkan jumlah tukang tidak disebutkan). Digabungkan sekalipun, total biaya bahan seluruh proyek tetap tidak dapat ditentukan (E)."
  },
  {
    "id": "P8-TIU-21",
    "kategori": "TIU",
    "subtopik": "Numerik: Kecukupan Data",
    "soal": "Berdasarkan catatan awal produksi pada tabel di atas, berapa jumlah barang yang selesai diproduksi dalam waktu 9 jam?\n\nPutuskan apakah pernyataan (1) dan (2) berikut cukup untuk menjawab pertanyaan tersebut.\n(1) Selama produksi berlangsung, jumlah operator yang bertugas tetap sebanyak 8 orang.\n(2) Laju produksi mesin bersifat konstan setiap jam sepanjang periode produksi 9 jam.",
    "visual": {
      "kind": "data-table",
      "headers": [
        "Durasi Produksi",
        "Jumlah Barang Selesai"
      ],
      "rows": [
        [
          "2 jam",
          "160 unit"
        ],
        [
          "5 jam",
          "400 unit"
        ]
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
    "pembahasan": "Data tabel baru mencakup durasi 2 jam (160 unit) dan 5 jam (400 unit). Pernyataan (1) tentang jumlah operator tetap tidak menjamin laju produksi tetap sama di jam ke-6 hingga ke-9 (tidak cukup). Pernyataan (2) menjamin laju konstan sebesar 160/2 = 400/5 = 80 unit/jam, sehingga dalam 9 jam selesai 9 × 80 = 720 unit (cukup). Jadi jawabannya B."
  },
  {
    "id": "P8-TIU-22",
    "kategori": "TIU",
    "subtopik": "Numerik: Kecukupan Data",
    "soal": "Panjang suatu lapangan upacara berbentuk persegi panjang hendak dihitung dari keterangan tambahan berikut. Evaluasi apakah informasi (1) dan (2) memadai untuk menjawabnya.\n(1) Lebar lapangan tersebut adalah 18 meter.\n(2) Luas lapangan tersebut adalah 576 meter persegi.",
    "opsi": [
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (2) SAJA tidak cukup.",
      "Pernyataan (2) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (1) SAJA tidak cukup.",
      "DUA pernyataan BERSAMA-SAMA cukup untuk menjawab pertanyaan, tetapi SATU pernyataan SAJA tidak cukup.",
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan dan pernyataan (2) SAJA cukup.",
      "Pernyataan (1) dan pernyataan (2) tidak cukup untuk menjawab pertanyaan."
    ],
    "kunci": 2,
    "pembahasan": "Dari (1) saja tidak diketahui luas atau keliling sehingga panjang tak dapat ditentukan. Dari (2) saja terdapat banyak pasangan panjang × lebar yang menghasilkan 576 m². Jika keduanya digabungkan: panjang = 576 ÷ 18 = 32 meter. Jadi dua pernyataan bersama-sama cukup (C)."
  },
  {
    "id": "P8-TIU-23",
    "kategori": "TIU",
    "subtopik": "Numerik: Kecukupan Data",
    "soal": "Berapakah harga bersih yang harus dibayar setelah diskon tunggal untuk membeli satu unit proyektor kantor?\n\nPutuskan apakah pernyataan (1) dan (2) berikut cukup untuk menjawab pertanyaan tersebut.\n(1) Harga label proyektor adalah Rp6.400.000 dengan potongan harga sebesar 15%.\n(2) Harga label proyektor adalah Rp6.400.000 dan pembeli cukup membayar 85% dari harga label.",
    "opsi": [
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (2) SAJA tidak cukup.",
      "Pernyataan (2) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (1) SAJA tidak cukup.",
      "DUA pernyataan BERSAMA-SAMA cukup untuk menjawab pertanyaan, tetapi SATU pernyataan SAJA tidak cukup.",
      "Pernyataan (1) SAJA cukup untuk menjawab pertanyaan dan pernyataan (2) SAJA cukup.",
      "Pernyataan (1) dan pernyataan (2) tidak cukup untuk menjawab pertanyaan."
    ],
    "kunci": 3,
    "pembahasan": "Dari (1) saja: harga bersih = Rp6.400.000 × (100% − 15%) = Rp6.400.000 × 0,85 = Rp5.440.000 (cukup). Dari (2) saja: harga bersih = Rp6.400.000 × 85% = Rp5.440.000 (cukup). Jadi masing-masing pernyataan saja cukup (D)."
  },
  {
    "id": "P8-TIU-24",
    "kategori": "TIU",
    "subtopik": "Numerik: Kecukupan Data",
    "soal": "Berdasarkan tabel harga dan jumlah penjualan paket layanan di atas, berapakah total pendapatan dari penjualan kedua jenis paket tersebut?\n\nPutuskan apakah pernyataan (1) dan (2) berikut cukup untuk menjawab pertanyaan tersebut.\n(1) Jumlah seluruh paket yang terjual adalah p + r = 46.\n(2) Selisih jumlah paket yang terjual adalah p − r = 10.",
    "visual": {
      "kind": "data-table",
      "headers": [
        "Jenis Paket",
        "Harga Satuan",
        "Jumlah Terjual"
      ],
      "rows": [
        [
          "Paket Reguler",
          "Rp40.000",
          "p"
        ],
        [
          "Paket Prioritas",
          "Rp75.000",
          "r"
        ]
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
    "pembahasan": "Total pendapatan adalah T = 40.000p + 75.000r. Karena harga satuan tidak sama, (1) saja (p + r = 46) tidak cukup sebab perubahan komposisi p dan r mengubah T. Pernyataan (2) saja (p − r = 10) juga tidak cukup karena banyak nilai pasangan yang memenuhi. Jika digabungkan: 2p = 56 → p = 28 dan r = 18, sehingga T = (28 × 40.000) + (18 × 75.000) = 1.120.000 + 1.350.000 = Rp2.470.000 (cukup). Jadi jawabannya C."
  },
  {
    "id": "P8-TIU-25",
    "kategori": "TIU",
    "subtopik": "Numerik: Soal Cerita",
    "soal": "Manakah pernyataan yang BENAR berdasarkan laporan penjualan alat tulis koperasi pada tabel di atas?",
    "visual": {
      "kind": "data-table",
      "caption": "Laporan Penjualan Alat Tulis Koperasi — Mei 2026",
      "headers": [
        "Jenis Barang",
        "Jumlah Terjual",
        "Harga Satuan"
      ],
      "rows": [
        [
          "Pulpen Gel",
          "60",
          "Rp4.500"
        ],
        [
          "Buku Tulis",
          "45",
          "Rp8.000"
        ],
        [
          "Map Plastik",
          "80",
          "Rp3.000"
        ],
        [
          "Spidol Papan",
          "25",
          "Rp11.000"
        ],
        [
          "Penggaris Besi",
          "30",
          "Rp6.500"
        ]
      ]
    },
    "opsi": [
      "Pendapatan penjualan Buku Tulis merupakan yang tertinggi dan mencapai Rp360.000.",
      "Pendapatan penjualan Pulpen Gel lebih besar daripada pendapatan Spidol Papan.",
      "Total barang yang terjual dari kelima jenis alat tulis berjumlah 230 unit.",
      "Total seluruh pendapatan penjualan koperasi mencapai Rp1.360.000.",
      "Pendapatan penjualan Map Plastik lebih kecil daripada pendapatan Penggaris Besi."
    ],
    "kunci": 0,
    "pembahasan": "Hitung pendapatan tiap barang: Pulpen Gel = 60 × 4.500 = Rp270.000; Buku Tulis = 45 × 8.000 = Rp360.000; Map Plastik = 80 × 3.000 = Rp240.000; Spidol Papan = 25 × 11.000 = Rp275.000; Penggaris Besi = 30 × 6.500 = Rp195.000. Total unit = 240 unit, total pendapatan = Rp1.340.000. Hanya pernyataan (A) yang benar."
  },
  {
    "id": "P8-TIU-26",
    "kategori": "TIU",
    "subtopik": "Numerik: Deret Angka Bentuk Tabel",
    "soal": "Teliti hubungan kuadratik antara kolom pertama, kolom kedua, dan kolom ketiga pada keempat baris matriks angka berikut. Berapa nilai yang seharusnya mengisi sel (?)?",
    "visual": {
      "kind": "number-table",
      "rows": [
        [
          3,
          5,
          29
        ],
        [
          5,
          2,
          33
        ],
        [
          6,
          4,
          52
        ],
        [
          7,
          6,
          "?"
        ]
      ]
    },
    "opsi": [
      "68",
      "70",
      "73",
      "75",
      "79"
    ],
    "kunci": 2,
    "pembahasan": "Pola setiap baris adalah Kolom 3 = (Kolom 1)² + 4 × (Kolom 2). Cek: baris 1 → 3² + 4(5) = 9 + 20 = 29; baris 2 → 5² + 4(2) = 25 + 8 = 33; baris 3 → 6² + 4(4) = 36 + 16 = 52. Maka baris 4 → 7² + 4(6) = 49 + 24 = 73 (C)."
  },
  {
    "id": "P8-TIU-27",
    "kategori": "TIU",
    "subtopik": "Numerik: Deret Angka Bentuk Tabel",
    "soal": "Tabel berikut menyajikan beberapa suku dari sebuah barisan aritmetika. Nilai U₁₇ yang tepat sesuai pola tersebut adalah...",
    "visual": {
      "kind": "data-table",
      "headers": [
        "n",
        "Uₙ"
      ],
      "rows": [
        [
          "2",
          "26"
        ],
        [
          "5",
          "47"
        ],
        [
          "8",
          "68"
        ],
        [
          "11",
          "89"
        ],
        [
          "17",
          "?"
        ]
      ]
    },
    "opsi": [
      "110",
      "124",
      "128",
      "138",
      "131"
    ],
    "kunci": 4,
    "pembahasan": "Setiap kenaikan Δn = 3, nilai Uₙ naik konstan sebesar 21 (sehingga beda b = 21 ÷ 3 = 7). Dari n = 11 ke n = 17 terdapat Δn = 6, sehingga U₁₇ = U₁₁ + 6b = 89 + 6(7) = 89 + 42 = 131 (E)."
  },
  {
    "id": "P8-TIU-28",
    "kategori": "TIU",
    "subtopik": "Numerik: Deret Angka Bentuk Tabel",
    "soal": "Tabel berikut menampilkan sebagian nilai dari sebuah barisan aritmetika. Jika pola berlanjut secara konsisten, pada indeks n berapakah nilai Uₙ sama dengan 159?",
    "visual": {
      "kind": "data-table",
      "headers": [
        "n",
        "Uₙ"
      ],
      "rows": [
        [
          "1",
          "15"
        ],
        [
          "4",
          "42"
        ],
        [
          "7",
          "69"
        ],
        [
          "10",
          "96"
        ]
      ]
    },
    "opsi": [
      "14",
      "15",
      "16",
      "17",
      "18"
    ],
    "kunci": 3,
    "pembahasan": "Setiap Δn = 3 menghasilkan ΔU = 27, sehingga beda b = 27 ÷ 3 = 9. Dengan U₁ = 15, rumus suku ke-n adalah Uₙ = 15 + 9(n − 1) = 9n + 6. Untuk Uₙ = 159: 9n + 6 = 159 → 9n = 153 → n = 17 (D)."
  },
  {
    "id": "P8-TIU-29",
    "kategori": "TIU",
    "subtopik": "Figural: Analogi Gambar",
    "soal": "Manakah SATU gambar yang berbeda (tidak mengikuti pola penyusunan lapisan) dibandingkan empat gambar lainnya?",
    "opsiVisual": [
      [
        { "type": "circle", "cx": 36, "cy": 45, "r": 20, "fill": "none" },
        { "type": "square", "cx": 54, "cy": 45, "r": 18, "fill": "none" }
      ],
      [
        { "type": "circle", "cx": 36, "cy": 45, "r": 20, "fill": "none" },
        { "type": "square", "cx": 54, "cy": 45, "r": 18, "fill": "#ffffff" }
      ],
      [
        { "type": "square", "cx": 36, "cy": 42, "r": 18, "fill": "none" },
        { "type": "circle", "cx": 54, "cy": 50, "r": 19, "fill": "#ffffff" }
      ],
      [
        { "type": "triangle", "cx": 38, "cy": 46, "r": 22, "fill": "none" },
        { "type": "circle", "cx": 54, "cy": 44, "r": 18, "fill": "#ffffff" }
      ],
      [
        { "type": "hexagon", "cx": 38, "cy": 45, "r": 20, "fill": "none" },
        { "type": "square", "cx": 56, "cy": 45, "r": 16, "fill": "#ffffff" }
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
    "pembahasan": "Pada gambar B, C, D, dan E, bangun di lapisan depan berwarna putih buram (#ffffff) sehingga menutupi bagian garis bangun di belakangnya. Sebaliknya, pada gambar A kedua bangun sama-sama transparan (tanpa isian) sehingga seluruh garis perpotongannya tetap terlihat (A)."
  },
  {
    "id": "P8-TIU-30",
    "kategori": "TIU",
    "subtopik": "Figural: Analogi Gambar",
    "soal": "Tentukan gambar keempat (?) yang mengikuti pola perputaran dan pembalikan warna seperti pasangan pertama!",
    "visual": {
      "kind": "analogy",
      "pair": [
        [
          { "type": "square", "cx": 30, "cy": 30, "r": 15, "fill": "#ffffff", "stroke": "none", "sw": 0 },
          { "type": "square", "cx": 60, "cy": 30, "r": 15, "fill": "solid", "stroke": "none", "sw": 0 },
          { "type": "square", "cx": 60, "cy": 60, "r": 15, "fill": "#ffffff", "stroke": "none", "sw": 0 },
          { "type": "square", "cx": 30, "cy": 60, "r": 15, "fill": "solid", "stroke": "none", "sw": 0 },
          { "type": "arrow", "cx": 30, "cy": 30, "r": 8, "rot": 0, "sw": 2.1 },
          { "type": "line", "x1": 45, "y1": 15, "x2": 45, "y2": 75, "sw": 2 },
          { "type": "line", "x1": 15, "y1": 45, "x2": 75, "y2": 45, "sw": 2 },
          { "type": "square", "cx": 45, "cy": 45, "r": 30, "fill": "none", "sw": 2.2 }
        ],
        [
          { "type": "square", "cx": 30, "cy": 30, "r": 15, "fill": "#ffffff", "stroke": "none", "sw": 0 },
          { "type": "square", "cx": 60, "cy": 30, "r": 15, "fill": "#ffffff", "stroke": "none", "sw": 0 },
          { "type": "square", "cx": 60, "cy": 60, "r": 15, "fill": "#ffffff", "stroke": "none", "sw": 0 },
          { "type": "square", "cx": 30, "cy": 60, "r": 15, "fill": "solid", "stroke": "none", "sw": 0 },
          { "type": "arrow", "cx": 60, "cy": 30, "r": 8, "rot": 0, "sw": 2.1 },
          { "type": "line", "x1": 45, "y1": 15, "x2": 45, "y2": 75, "sw": 2 },
          { "type": "line", "x1": 15, "y1": 45, "x2": 75, "y2": 45, "sw": 2 },
          { "type": "square", "cx": 45, "cy": 45, "r": 30, "fill": "none", "sw": 2.2 }
        ],
        [
          { "type": "square", "cx": 30, "cy": 30, "r": 15, "fill": "solid", "stroke": "none", "sw": 0 },
          { "type": "square", "cx": 60, "cy": 30, "r": 15, "fill": "solid", "stroke": "none", "sw": 0 },
          { "type": "square", "cx": 60, "cy": 60, "r": 15, "fill": "#ffffff", "stroke": "none", "sw": 0 },
          { "type": "square", "cx": 30, "cy": 60, "r": 15, "fill": "#ffffff", "stroke": "none", "sw": 0 },
          { "type": "arrow", "cx": 30, "cy": 60, "r": 8, "rot": 90, "sw": 2.1 },
          { "type": "line", "x1": 45, "y1": 15, "x2": 45, "y2": 75, "sw": 2 },
          { "type": "line", "x1": 15, "y1": 45, "x2": 75, "y2": 45, "sw": 2 },
          { "type": "square", "cx": 45, "cy": 45, "r": 30, "fill": "none", "sw": 2.2 }
        ]
      ]
    },
    "opsiVisual": [
      [
        { "type": "square", "cx": 30, "cy": 30, "r": 15, "fill": "#ffffff", "stroke": "none", "sw": 0 },
        { "type": "square", "cx": 60, "cy": 30, "r": 15, "fill": "#ffffff", "stroke": "none", "sw": 0 },
        { "type": "square", "cx": 60, "cy": 60, "r": 15, "fill": "#ffffff", "stroke": "none", "sw": 0 },
        { "type": "square", "cx": 30, "cy": 60, "r": 15, "fill": "solid", "stroke": "none", "sw": 0 },
        { "type": "arrow", "cx": 30, "cy": 30, "r": 8, "rot": 180, "sw": 2.1 },
        { "type": "line", "x1": 45, "y1": 15, "x2": 45, "y2": 75, "sw": 2 },
        { "type": "line", "x1": 15, "y1": 45, "x2": 75, "y2": 45, "sw": 2 },
        { "type": "square", "cx": 45, "cy": 45, "r": 30, "fill": "none", "sw": 2.2 }
      ],
      [
        { "type": "square", "cx": 30, "cy": 30, "r": 15, "fill": "#ffffff", "stroke": "none", "sw": 0 },
        { "type": "square", "cx": 60, "cy": 30, "r": 15, "fill": "solid", "stroke": "none", "sw": 0 },
        { "type": "square", "cx": 60, "cy": 60, "r": 15, "fill": "solid", "stroke": "none", "sw": 0 },
        { "type": "square", "cx": 30, "cy": 60, "r": 15, "fill": "#ffffff", "stroke": "none", "sw": 0 },
        { "type": "arrow", "cx": 30, "cy": 30, "r": 8, "rot": 90, "sw": 2.1 },
        { "type": "line", "x1": 45, "y1": 15, "x2": 45, "y2": 75, "sw": 2 },
        { "type": "line", "x1": 15, "y1": 45, "x2": 75, "y2": 45, "sw": 2 },
        { "type": "square", "cx": 45, "cy": 45, "r": 30, "fill": "none", "sw": 2.2 }
      ],
      [
        { "type": "square", "cx": 30, "cy": 30, "r": 15, "fill": "#ffffff", "stroke": "none", "sw": 0 },
        { "type": "square", "cx": 60, "cy": 30, "r": 15, "fill": "#ffffff", "stroke": "none", "sw": 0 },
        { "type": "square", "cx": 60, "cy": 60, "r": 15, "fill": "#ffffff", "stroke": "none", "sw": 0 },
        { "type": "square", "cx": 30, "cy": 60, "r": 15, "fill": "solid", "stroke": "none", "sw": 0 },
        { "type": "arrow", "cx": 30, "cy": 30, "r": 8, "rot": 90, "sw": 2.1 },
        { "type": "line", "x1": 45, "y1": 15, "x2": 45, "y2": 75, "sw": 2 },
        { "type": "line", "x1": 15, "y1": 45, "x2": 75, "y2": 45, "sw": 2 },
        { "type": "square", "cx": 45, "cy": 45, "r": 30, "fill": "none", "sw": 2.2 }
      ],
      [
        { "type": "square", "cx": 30, "cy": 30, "r": 15, "fill": "solid", "stroke": "none", "sw": 0 },
        { "type": "square", "cx": 60, "cy": 30, "r": 15, "fill": "#ffffff", "stroke": "none", "sw": 0 },
        { "type": "square", "cx": 60, "cy": 60, "r": 15, "fill": "#ffffff", "stroke": "none", "sw": 0 },
        { "type": "square", "cx": 30, "cy": 60, "r": 15, "fill": "#ffffff", "stroke": "none", "sw": 0 },
        { "type": "arrow", "cx": 60, "cy": 60, "r": 8, "rot": 90, "sw": 2.1 },
        { "type": "line", "x1": 45, "y1": 15, "x2": 45, "y2": 75, "sw": 2 },
        { "type": "line", "x1": 15, "y1": 45, "x2": 75, "y2": 45, "sw": 2 },
        { "type": "square", "cx": 45, "cy": 45, "r": 30, "fill": "none", "sw": 2.2 }
      ],
      [
        { "type": "square", "cx": 30, "cy": 30, "r": 15, "fill": "#ffffff", "stroke": "none", "sw": 0 },
        { "type": "square", "cx": 60, "cy": 30, "r": 15, "fill": "solid", "stroke": "none", "sw": 0 },
        { "type": "square", "cx": 60, "cy": 60, "r": 15, "fill": "#ffffff", "stroke": "none", "sw": 0 },
        { "type": "square", "cx": 30, "cy": 60, "r": 15, "fill": "solid", "stroke": "none", "sw": 0 },
        { "type": "arrow", "cx": 30, "cy": 30, "r": 8, "rot": 90, "sw": 2.1 },
        { "type": "line", "x1": 45, "y1": 15, "x2": 45, "y2": 75, "sw": 2 },
        { "type": "line", "x1": 15, "y1": 45, "x2": 75, "y2": 45, "sw": 2 },
        { "type": "square", "cx": 45, "cy": 45, "r": 30, "fill": "none", "sw": 2.2 }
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
    "pembahasan": "Aturan perubahan: keempat kuadran bergeser 90° searah jarum jam (TL→TR→BR→BL→TL). Tiga kuadran polos mengalami pembalikan warna (hitam↔putih), sedangkan kuadran berisi panah mempertahankan warna putih dan arah panah tetap. Pada gambar ketiga: panah di BL (arah kanan) berpindah ke TL (tetap putih, arah kanan); TL hitam → TR putih; TR hitam → BR putih; BR putih → BL hitam. Hasilnya adalah gambar C."
  },
  {
    "id": "P8-TIU-31",
    "kategori": "TIU",
    "subtopik": "Figural: Analogi Gambar",
    "soal": "Tentukan gambar keempat (?) yang menerapkan pencerminan kiri-kanan dan pembalikan warna yang sama seperti pasangan pertama!",
    "visual": {
      "kind": "analogy",
      "pair": [
        [
          { "type": "line", "x1": 14, "y1": 62, "x2": 76, "y2": 62, "sw": 2.4 },
          { "type": "arc-quarter", "cx": 28, "cy": 46, "r": 16, "rot": 0, "fill": "solid" },
          { "type": "circle", "cx": 58, "cy": 49, "r": 13, "fill": "#ffffff" },
          { "type": "square", "cx": 28, "cy": 22, "r": 5.5, "fill": "solid" }
        ],
        [
          { "type": "line", "x1": 14, "y1": 62, "x2": 76, "y2": 62, "sw": 2.4 },
          { "type": "arc-quarter", "cx": 62, "cy": 46, "r": 16, "rot": 270, "fill": "#ffffff" },
          { "type": "circle", "cx": 32, "cy": 49, "r": 13, "fill": "solid" },
          { "type": "square", "cx": 62, "cy": 22, "r": 5.5, "fill": "#ffffff" }
        ],
        [
          { "type": "line", "x1": 14, "y1": 62, "x2": 76, "y2": 62, "sw": 2.4 },
          { "type": "triangle", "cx": 28, "cy": 48, "r": 14, "rot": 0, "fill": "#ffffff" },
          { "type": "arc-quarter", "cx": 60, "cy": 46, "r": 16, "rot": 0, "fill": "solid" },
          { "type": "square", "cx": 60, "cy": 22, "r": 5.5, "fill": "#ffffff" }
        ]
      ]
    },
    "opsiVisual": [
      [
        { "type": "line", "x1": 14, "y1": 62, "x2": 76, "y2": 62, "sw": 2.4 },
        { "type": "triangle", "cx": 62, "cy": 48, "r": 14, "rot": 0, "fill": "#ffffff" },
        { "type": "arc-quarter", "cx": 30, "cy": 46, "r": 16, "rot": 270, "fill": "solid" },
        { "type": "square", "cx": 30, "cy": 22, "r": 5.5, "fill": "#ffffff" }
      ],
      [
        { "type": "line", "x1": 14, "y1": 62, "x2": 76, "y2": 62, "sw": 2.4 },
        { "type": "triangle", "cx": 28, "cy": 48, "r": 14, "rot": 0, "fill": "solid" },
        { "type": "arc-quarter", "cx": 60, "cy": 46, "r": 16, "rot": 0, "fill": "#ffffff" },
        { "type": "square", "cx": 60, "cy": 22, "r": 5.5, "fill": "solid" }
      ],
      [
        { "type": "line", "x1": 14, "y1": 62, "x2": 76, "y2": 62, "sw": 2.4 },
        { "type": "triangle", "cx": 62, "cy": 48, "r": 14, "rot": 0, "fill": "solid" },
        { "type": "arc-quarter", "cx": 30, "cy": 46, "r": 16, "rot": 0, "fill": "#ffffff" },
        { "type": "square", "cx": 30, "cy": 22, "r": 5.5, "fill": "solid" }
      ],
      [
        { "type": "line", "x1": 14, "y1": 62, "x2": 76, "y2": 62, "sw": 2.4 },
        { "type": "triangle", "cx": 62, "cy": 48, "r": 14, "rot": 0, "fill": "solid" },
        { "type": "arc-quarter", "cx": 30, "cy": 46, "r": 16, "rot": 90, "fill": "#ffffff" },
        { "type": "square", "cx": 30, "cy": 22, "r": 5.5, "fill": "solid" }
      ],
      [
        { "type": "line", "x1": 14, "y1": 62, "x2": 76, "y2": 62, "sw": 2.4 },
        { "type": "triangle", "cx": 62, "cy": 48, "r": 14, "rot": 0, "fill": "solid" },
        { "type": "arc-quarter", "cx": 30, "cy": 46, "r": 16, "rot": 270, "fill": "#ffffff" },
        { "type": "square", "cx": 30, "cy": 22, "r": 5.5, "fill": "solid" }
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
    "pembahasan": "Seluruh elemen di atas garis alas dicerminkan secara horizontal (kiri↔kanan) sekaligus mengalami pembalikan warna global (hitam↔putih). Segitiga putih di kiri berpindah ke kanan menjadi hitam; juring kanan-atas (rotasi 0°) hitam berpindah ke kiri dicerminkan menjadi juring kiri-atas (rotasi 270°) putih; persegi kecil putih di kanan atas berpindah ke kiri atas menjadi hitam (E)."
  },
  {
    "id": "P8-TIU-32",
    "kategori": "TIU",
    "subtopik": "Figural: Penalaran Matriks",
    "soal": "Amati matriks 3×3 berikut. Gambar yang tepat untuk melengkapi sel tanda tanya (?) adalah...",
    "visual": {
      "kind": "matrix",
      "grid": [
        [
          { "type": "grid-dots", "cx": 45, "cy": 18, "dotR": 3.8, "positions": [[0, 0]] },
          { "type": "circle", "cx": 45, "cy": 52, "r": 21, "fill": "solid" }
        ],
        [
          { "type": "grid-dots", "cx": 45, "cy": 18, "dotR": 3.8, "positions": [[-8, 0], [8, 0]] },
          { "type": "square", "cx": 45, "cy": 52, "r": 19, "fill": "none" }
        ],
        [
          { "type": "grid-dots", "cx": 45, "cy": 18, "dotR": 3.8, "positions": [[-14, 0], [0, 0], [14, 0]] },
          { "type": "triangle", "cx": 45, "cy": 53, "r": 23, "fill": "striped" }
        ],
        [
          { "type": "grid-dots", "cx": 45, "cy": 18, "dotR": 3.8, "positions": [[-8, 0], [8, 0]] },
          { "type": "square", "cx": 45, "cy": 52, "r": 19, "fill": "striped" }
        ],
        [
          { "type": "grid-dots", "cx": 45, "cy": 18, "dotR": 3.8, "positions": [[-14, 0], [0, 0], [14, 0]] },
          { "type": "triangle", "cx": 45, "cy": 53, "r": 23, "fill": "solid" }
        ],
        [
          { "type": "grid-dots", "cx": 45, "cy": 18, "dotR": 3.8, "positions": [[0, 0]] },
          { "type": "circle", "cx": 45, "cy": 52, "r": 21, "fill": "none" }
        ],
        [
          { "type": "grid-dots", "cx": 45, "cy": 18, "dotR": 3.8, "positions": [[-14, 0], [0, 0], [14, 0]] },
          { "type": "triangle", "cx": 45, "cy": 53, "r": 23, "fill": "none" }
        ],
        [
          { "type": "grid-dots", "cx": 45, "cy": 18, "dotR": 3.8, "positions": [[0, 0]] },
          { "type": "circle", "cx": 45, "cy": 52, "r": 21, "fill": "striped" }
        ],
        { "questionMark": true }
      ]
    },
    "opsiVisual": [
      [
        { "type": "grid-dots", "cx": 45, "cy": 18, "dotR": 3.8, "positions": [[-8, 0], [8, 0]] },
        { "type": "square", "cx": 45, "cy": 52, "r": 19, "fill": "none" }
      ],
      [
        { "type": "grid-dots", "cx": 45, "cy": 18, "dotR": 3.8, "positions": [[0, 0]] },
        { "type": "square", "cx": 45, "cy": 52, "r": 19, "fill": "solid" }
      ],
      [
        { "type": "grid-dots", "cx": 45, "cy": 18, "dotR": 3.8, "positions": [[-14, 0], [0, 0], [14, 0]] },
        { "type": "triangle", "cx": 45, "cy": 53, "r": 23, "fill": "solid" }
      ],
      [
        { "type": "grid-dots", "cx": 45, "cy": 18, "dotR": 3.8, "positions": [[-8, 0], [8, 0]] },
        { "type": "square", "cx": 45, "cy": 52, "r": 19, "fill": "solid" }
      ],
      [
        { "type": "grid-dots", "cx": 45, "cy": 18, "dotR": 3.8, "positions": [[-8, 0], [8, 0]] },
        { "type": "circle", "cx": 45, "cy": 52, "r": 21, "fill": "solid" }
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
    "pembahasan": "Matriks mengikuti pola persegi Latin pada setiap baris dan kolom: (1) bangun terdiri atas lingkaran, persegi, dan segitiga masing-masing satu kali; (2) isian terdiri atas hitam solid, putih kosong, dan arsir masing-masing satu kali; (3) titik atas berjumlah 1, 2, dan 3 masing-masing satu kali. Baris ke-3 baru memiliki segitiga kosong (3 titik) dan lingkaran arsir (1 titik), sehingga sel yang hilang wajib berupa persegi hitam solid dengan 2 titik (D)."
  },
  {
    "id": "P8-TIU-33",
    "kategori": "TIU",
    "subtopik": "Figural: Analogi Gambar",
    "soal": "Tentukan gambar keempat (?) yang tepat melengkapi hubungan pengurangan sisi dan titik berikut!",
    "visual": {
      "kind": "analogy",
      "pair": [
        [
          { "type": "hexagon", "cx": 45, "cy": 45, "r": 28, "fill": "none" },
          { "type": "grid-dots", "cx": 45, "cy": 45, "dotR": 3.2, "positions": [[-10, -6], [0, -6], [10, -6], [-10, 6], [0, 6], [10, 6]] }
        ],
        [
          { "type": "pentagon", "cx": 45, "cy": 45, "r": 28, "fill": "none" },
          { "type": "grid-dots", "cx": 45, "cy": 45, "dotR": 3.2, "positions": [[-8, -7], [8, -7], [-8, 7], [8, 7]] }
        ],
        [
          { "type": "pentagon", "cx": 45, "cy": 45, "r": 28, "fill": "none" },
          { "type": "grid-dots", "cx": 45, "cy": 45, "dotR": 3.2, "positions": [[-9, -7], [9, -7], [0, 0], [-9, 8], [9, 8]] }
        ]
      ]
    },
    "opsiVisual": [
      [
        { "type": "triangle", "cx": 45, "cy": 47, "r": 28, "fill": "none" },
        { "type": "grid-dots", "cx": 45, "cy": 47, "dotR": 3.2, "positions": [[-7, 5], [0, -6], [7, 5]] }
      ],
      [
        { "type": "square", "cx": 45, "cy": 45, "r": 24, "fill": "none" },
        { "type": "grid-dots", "cx": 45, "cy": 45, "dotR": 3.2, "positions": [[-9, 6], [0, -6], [9, 6]] }
      ],
      [
        { "type": "square", "cx": 45, "cy": 45, "r": 24, "fill": "none" },
        { "type": "grid-dots", "cx": 45, "cy": 45, "dotR": 3.2, "positions": [[-8, -7], [8, -7], [-8, 7], [8, 7]] }
      ],
      [
        { "type": "square", "cx": 45, "cy": 45, "r": 24, "fill": "none" },
        { "type": "grid-dots", "cx": 45, "cy": 45, "dotR": 3.2, "positions": [[-8, 0], [8, 0]] }
      ],
      [
        { "type": "pentagon", "cx": 45, "cy": 45, "r": 28, "fill": "none" },
        { "type": "grid-dots", "cx": 45, "cy": 45, "dotR": 3.2, "positions": [[-9, 6], [0, -6], [9, 6]] }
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
    "pembahasan": "Pada pasangan pertama: segi-6 (6 sisi) dengan 6 titik berubah menjadi segi-5 (5 sisi) dengan 4 titik (aturan: jumlah sisi − 1, jumlah titik − 2). Diterapkan pada gambar ketiga: segi-5 (5 sisi) dengan 5 titik berubah menjadi persegi/segi-4 (4 sisi) dengan 3 titik (B)."
  },
  {
    "id": "P8-TIU-34",
    "kategori": "TIU",
    "subtopik": "Figural: Serial Gambar",
    "soal": "Tentukan gambar kelima (?) yang melanjutkan pola serial rotasi berlawanan arah berikut!",
    "visual": {
      "kind": "serial",
      "panels": [
        [
          { "type": "circle", "cx": 45, "cy": 45, "r": 29, "fill": "none", "stroke": "#cbd5e1", "sw": 1.4 },
          { "type": "triangle", "cx": 45, "cy": 45, "r": 16, "rot": 0, "fill": "#ffffff" },
          { "type": "dot", "cx": 45, "cy": 16, "r": 4.4 }
        ],
        [
          { "type": "circle", "cx": 45, "cy": 45, "r": 29, "fill": "none", "stroke": "#cbd5e1", "sw": 1.4 },
          { "type": "triangle", "cx": 45, "cy": 45, "r": 16, "rot": 90, "fill": "solid" },
          { "type": "dot", "cx": 16, "cy": 45, "r": 4.4 }
        ],
        [
          { "type": "circle", "cx": 45, "cy": 45, "r": 29, "fill": "none", "stroke": "#cbd5e1", "sw": 1.4 },
          { "type": "triangle", "cx": 45, "cy": 45, "r": 16, "rot": 180, "fill": "#ffffff" },
          { "type": "dot", "cx": 45, "cy": 74, "r": 4.4 }
        ],
        [
          { "type": "circle", "cx": 45, "cy": 45, "r": 29, "fill": "none", "stroke": "#cbd5e1", "sw": 1.4 },
          { "type": "triangle", "cx": 45, "cy": 45, "r": 16, "rot": 270, "fill": "solid" },
          { "type": "dot", "cx": 74, "cy": 45, "r": 4.4 }
        ]
      ]
    },
    "opsiVisual": [
      [
        { "type": "circle", "cx": 45, "cy": 45, "r": 29, "fill": "none", "stroke": "#cbd5e1", "sw": 1.4 },
        { "type": "triangle", "cx": 45, "cy": 45, "r": 16, "rot": 0, "fill": "#ffffff" },
        { "type": "dot", "cx": 45, "cy": 16, "r": 4.4 }
      ],
      [
        { "type": "circle", "cx": 45, "cy": 45, "r": 29, "fill": "none", "stroke": "#cbd5e1", "sw": 1.4 },
        { "type": "triangle", "cx": 45, "cy": 45, "r": 16, "rot": 0, "fill": "solid" },
        { "type": "dot", "cx": 45, "cy": 16, "r": 4.4 }
      ],
      [
        { "type": "circle", "cx": 45, "cy": 45, "r": 29, "fill": "none", "stroke": "#cbd5e1", "sw": 1.4 },
        { "type": "triangle", "cx": 45, "cy": 45, "r": 16, "rot": 0, "fill": "#ffffff" },
        { "type": "dot", "cx": 45, "cy": 74, "r": 4.4 }
      ],
      [
        { "type": "circle", "cx": 45, "cy": 45, "r": 29, "fill": "none", "stroke": "#cbd5e1", "sw": 1.4 },
        { "type": "triangle", "cx": 45, "cy": 45, "r": 16, "rot": 180, "fill": "#ffffff" },
        { "type": "dot", "cx": 45, "cy": 16, "r": 4.4 }
      ],
      [
        { "type": "circle", "cx": 45, "cy": 45, "r": 29, "fill": "none", "stroke": "#cbd5e1", "sw": 1.4 },
        { "type": "triangle", "cx": 45, "cy": 45, "r": 16, "rot": 90, "fill": "#ffffff" },
        { "type": "dot", "cx": 16, "cy": 45, "r": 4.4 }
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
    "pembahasan": "Terdapat tiga pola serentak tiap langkah: (1) segitiga pusat berputar 90° searah jarum jam (0° → 90° → 180° → 270° → 0°); (2) warna segitiga bergantian putih → hitam → putih → hitam → putih; (3) titik hitam mengorbit lintasan luar 90° berlawanan jarum jam (atas → kiri → bawah → kanan → atas). Gambar kelima adalah A."
  },
  {
    "id": "P8-TIU-35",
    "kategori": "TIU",
    "subtopik": "Figural: Penalaran Matriks",
    "soal": "Amati matriks 3×3 berikut. Tentukan gambar yang tepat untuk mengisi sel tanda tanya (?) berdasarkan arah putaran kedua elemen!",
    "visual": {
      "kind": "matrix",
      "grid": [
        [
          { "type": "circle", "cx": 45, "cy": 45, "r": 31, "fill": "none", "stroke": "#cbd5e1", "sw": 1.2 },
          { "type": "lshape", "cx": 45, "cy": 45, "r": 13, "rot": 0, "sw": 2.6 },
          { "type": "line", "x1": 37, "y1": 14, "x2": 53, "y2": 14, "sw": 3.2 }
        ],
        [
          { "type": "circle", "cx": 45, "cy": 45, "r": 31, "fill": "none", "stroke": "#cbd5e1", "sw": 1.2 },
          { "type": "lshape", "cx": 45, "cy": 45, "r": 13, "rot": 90, "sw": 2.6 },
          { "type": "line", "x1": 14, "y1": 37, "x2": 14, "y2": 53, "sw": 3.2 }
        ],
        [
          { "type": "circle", "cx": 45, "cy": 45, "r": 31, "fill": "none", "stroke": "#cbd5e1", "sw": 1.2 },
          { "type": "lshape", "cx": 45, "cy": 45, "r": 13, "rot": 180, "sw": 2.6 },
          { "type": "line", "x1": 37, "y1": 76, "x2": 53, "y2": 76, "sw": 3.2 }
        ],
        [
          { "type": "circle", "cx": 45, "cy": 45, "r": 31, "fill": "none", "stroke": "#cbd5e1", "sw": 1.2 },
          { "type": "lshape", "cx": 45, "cy": 45, "r": 13, "rot": 90, "sw": 2.6 },
          { "type": "line", "x1": 76, "y1": 37, "x2": 76, "y2": 53, "sw": 3.2 }
        ],
        [
          { "type": "circle", "cx": 45, "cy": 45, "r": 31, "fill": "none", "stroke": "#cbd5e1", "sw": 1.2 },
          { "type": "lshape", "cx": 45, "cy": 45, "r": 13, "rot": 180, "sw": 2.6 },
          { "type": "line", "x1": 37, "y1": 14, "x2": 53, "y2": 14, "sw": 3.2 }
        ],
        [
          { "type": "circle", "cx": 45, "cy": 45, "r": 31, "fill": "none", "stroke": "#cbd5e1", "sw": 1.2 },
          { "type": "lshape", "cx": 45, "cy": 45, "r": 13, "rot": 270, "sw": 2.6 },
          { "type": "line", "x1": 14, "y1": 37, "x2": 14, "y2": 53, "sw": 3.2 }
        ],
        [
          { "type": "circle", "cx": 45, "cy": 45, "r": 31, "fill": "none", "stroke": "#cbd5e1", "sw": 1.2 },
          { "type": "lshape", "cx": 45, "cy": 45, "r": 13, "rot": 270, "sw": 2.6 },
          { "type": "line", "x1": 37, "y1": 76, "x2": 53, "y2": 76, "sw": 3.2 }
        ],
        [
          { "type": "circle", "cx": 45, "cy": 45, "r": 31, "fill": "none", "stroke": "#cbd5e1", "sw": 1.2 },
          { "type": "lshape", "cx": 45, "cy": 45, "r": 13, "rot": 0, "sw": 2.6 },
          { "type": "line", "x1": 76, "y1": 37, "x2": 76, "y2": 53, "sw": 3.2 }
        ],
        { "questionMark": true }
      ]
    },
    "opsiVisual": [
      [
        { "type": "circle", "cx": 45, "cy": 45, "r": 31, "fill": "none", "stroke": "#cbd5e1", "sw": 1.2 },
        { "type": "lshape", "cx": 45, "cy": 45, "r": 13, "rot": 90, "sw": 2.6 },
        { "type": "line", "x1": 37, "y1": 76, "x2": 53, "y2": 76, "sw": 3.2 }
      ],
      [
        { "type": "circle", "cx": 45, "cy": 45, "r": 31, "fill": "none", "stroke": "#cbd5e1", "sw": 1.2 },
        { "type": "lshape", "cx": 45, "cy": 45, "r": 13, "rot": 90, "sw": 2.6 },
        { "type": "line", "x1": 37, "y1": 14, "x2": 53, "y2": 14, "sw": 3.2 }
      ],
      [
        { "type": "circle", "cx": 45, "cy": 45, "r": 31, "fill": "none", "stroke": "#cbd5e1", "sw": 1.2 },
        { "type": "lshape", "cx": 45, "cy": 45, "r": 13, "rot": 270, "sw": 2.6 },
        { "type": "line", "x1": 37, "y1": 14, "x2": 53, "y2": 14, "sw": 3.2 }
      ],
      [
        { "type": "circle", "cx": 45, "cy": 45, "r": 31, "fill": "none", "stroke": "#cbd5e1", "sw": 1.2 },
        { "type": "lshape", "cx": 45, "cy": 45, "r": 13, "rot": 0, "sw": 2.6 },
        { "type": "line", "x1": 37, "y1": 14, "x2": 53, "y2": 14, "sw": 3.2 }
      ],
      [
        { "type": "circle", "cx": 45, "cy": 45, "r": 31, "fill": "none", "stroke": "#cbd5e1", "sw": 1.2 },
        { "type": "lshape", "cx": 45, "cy": 45, "r": 13, "rot": 90, "sw": 2.6 },
        { "type": "line", "x1": 14, "y1": 37, "x2": 14, "y2": 53, "sw": 3.2 }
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
    "pembahasan": "Dari kiri ke kanan dalam setiap baris berlaku dua rotasi berlawanan arah: (1) siku L di pusat berputar +90° searah jarum jam tiap kolom; (2) batang garis di tepi luar mengorbit 90° berlawanan jarum jam tiap kolom (atas → kiri → bawah → kanan → atas). Pada baris ke-3: siku L 270° → 0° → 90°, dan batang bawah → kanan → atas. Jadi sel yang tepat adalah gambar B."
  }
];
