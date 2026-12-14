window.SKDApp = window.SKDApp || {};

window.SKDApp.SKD_MATERI_STUDY = {
  cheatSheetTiu: [
    { item: 'Pecahan Istimewa Wajib Hafal (I)', nilai: '1/2 = 50% • 1/3 = 33,33% • 2/3 = 66,67% • 1/4 = 25% • 3/4 = 75%' },
    { item: 'Pecahan Istimewa Wajib Hafal (II)', nilai: '1/5 = 20% • 1/6 = 16,67% • 1/8 = 12,5% • 3/8 = 37,5% • 5/8 = 62,5% • 7/8 = 87,5%' },
    { item: 'Aljabar Cepat Selisih Kuadrat', nilai: 'a² − b² = (a + b)(a − b)  |  (a ± b)² = a² ± 2ab + b²' },
    { item: 'Perbandingan Senilai vs Berbalik Nilai', nilai: 'Senilai: a₁/b₁ = a₂/b₂  |  Berbalik Nilai (pekerja-hari, kecepatan-waktu): a₁·b₁ = a₂·b₂' },
    { item: 'Rumus Kerja Gabungan 2 Orang/Mesin', nilai: 't_gab = (t₁ × t₂) ÷ (t₁ + t₂)  (atau jumlahkan laju 1/t₁ + 1/t₂)' },
    { item: 'Logika Ekuivalensi & Kontraposisi', nilai: 'p → q  ≡  ¬q → ¬p  ≡  ¬p ∨ q   |   Negasi (p → q)  ≡  p ∧ ¬q' },
    { item: 'Negasi Kuantor (Semua ↔ Ada/Sebagian)', nilai: 'Negasi "Semua A adalah B" = "Ada/Sebagian A yang bukan B"' },
    { item: 'Kunci Kecukupan Data (Pembaruan 2026)', nilai: 'Uji (1) sendiri → Uji (2) sendiri → Baru gabung (1)+(2). Nilai tunggal = Cukup; banyak nilai = Tidak Cukup' },
    { item: 'Trik Skor 5 TKP (Pelayanan, TIK & Radikalisme)', nilai: 'Pilih aksi yang: Patuh SOP + Solutif Nyata + Kolaboratif + Proaktif (hindari pasif/menghakimi/melanggar aturan)' },
    { item: 'Passing Grade SKD Umum (KepmenPANRB 674/2026)', nilai: 'TWK ≥ 65 (13 benar) • TIU ≥ 80 (16 benar) • TKP ≥ 166 (rata-rata ≥ 3,69/soal)' }
  ],
  modul: [
    // ==================== TWK (3 MODUL) ====================
    {
      id: 'skd-twk-nasionalisme',
      klaster: 'TWK',
      nomorReg: 'TWK • Pilar 1 & 3',
      judul: 'Nasionalisme & Bela Negara dalam Konteks ASN',
      subLabel: 'Identitas Nasional, Sumpah Pemuda 1928, Bela Negara Non-Fisik & Profesi ASN',
      ringkasan: 'Menilai kemampuan ASN mengimplementasikan semangat persatuan bangsa, cinta tanah air, dan bela negara secara proporsional di dunia kerja modern tanpa sikap otoriter.',
      poinKunci: [
        'Nasionalisme Modern vs Chauvinisme: Nasionalisme menempatkan kepentingan persatuan bangsa dan kemajuan produk/budaya lokal di atas ego golongan atau daerah, tanpa membenci bangsa lain secara membabi buta.',
        'Sumpah Pemuda 28 Oktober 1928: Menggeser perjuangan kedaerahan menjadi persatuan nasional (Satu Nusa, Satu Bangsa, Satu Bahasa) — bagi ASN berarti mengutamakan pelayanan publik lintas suku dan daerah.',
        'Makna Bela Negara (Pasal 27 ayat 3 & Pasal 30 UUD 1945 + UU 23/2019 PSDN): Keikutsertaan warga negara sesuai profesi. Bagi ASN meliputi dedikasi melayani, menjaga rahasia negara/data siber, taat pajak, serta menyaring hoaks.',
        '5 Nilai Dasar Bela Negara: (1) Cinta tanah air, (2) Sadar berbangsa dan bernegara, (3) Setia pada Pancasila sebagai ideologi negara, (4) Rela berkorban untuk bangsa dan negara, (5) Kemampuan awal bela negara.',
        'Trik Soal TWK Nasionalisme/Bela Negara: Jika opsi berisi pemaksaan/pemblokiran sepihak atau sanksi di luar wewenang vs solusi kolaboratif pemberdayaan yang sesuai koridor hukum, pilih opsi solutif yang memperkuat daya saing nasional.'
      ],
      catatanFr: 'Jebakan BKN: Soal TWK sering mengadu opsi yang "terdengar tegas tapi melanggar kebebasan/wewenang" (mis. memaksa warga/memblokir sepihak) melawan opsi pemberdayaan strategis yang tetap inklusif.',
      drillIds: ['TWK-01', 'TWK-02', 'TWK-03', 'TWK-13', 'TWK-14', 'TWK-15', 'P2-TWK-01', 'P2-TWK-13']
    },
    {
      id: 'skd-twk-integritas-konsensus',
      klaster: 'TWK',
      nomorReg: 'TWK • Pilar 2 & 4',
      judul: 'Integritas Antikorupsi & Empat Konsensus Kebangsaan',
      subLabel: '9 Nilai Integritas KPK, Pancasila Sila 1–5, Pasal Kunci UUD 1945, NKRI & Bhinneka Tunggal Ika',
      ringkasan: 'Membedah implementasi sikap antikorupsi/integritas pegawai serta pemahaman mendalam Pancasila, UUD NRI 1945, NKRI, dan Bhinneka Tunggal Ika (Pembaruan 2026).',
      poinKunci: [
        '9 Nilai Integritas (KPK): Jujur, Peduli, Mandiri, Disiplin, Tanggung Jawab, Kerja Keras, Sederhana, Berani, dan Adil. Integritas berarti keselarasan ucapan dan perbuatan bahkan saat tidak diawasi atasan.',
        'Gratifikasi vs Suap vs Pemerasan: Gratifikasi berhubungan dengan jabatan wajib dilaporkan ke UPG/KPK maksimal 30 hari kerja; Suap melibatkan kesepakatan timbal balik; Pemerasan disertai paksaan sepihak oleh pejabat.',
        'Implementasi Sila Pancasila: Sila 1 (toleransi beragama, tidak memaksakan keyakinan), Sila 2 (kemanusiaan setara tanpa diskriminasi), Sila 3 (persatuan di atas ego kelompok), Sila 4 (musyawarah mufakat tanpa monopoli), Sila 5 (keadilan sosial & keseimbangan hak-kewajiban).',
        'Pasal Kunci UUD NRI 1945: Pasal 1 (Kedaulatan rakyat, negara hukum), Pasal 18 (Otonomi daerah), Pasal 27–34 (HAM, pertahanan, pendidikan min 20% anggaran, perekonomian & kesejahteraan sosial).',
        'Empat Konsensus Kebangsaan (Pembaruan Nomenklatur 2026): Pancasila, UUD NRI 1945, NKRI, dan Bhinneka Tunggal Ika. Bhinneka Tunggal Ika menekankan harmonisasi dalam keberagaman (bukan penyeragaman budaya).'
      ],
      catatanFr: 'Jebakan BKN: Jangan tertukar penerapan Sila 2 (keadilan perlakuan antarmanusia/HAM individu) dengan Sila 5 (keadilan distribusi sumber daya/kesejahteraan sosial masyarakat luas).',
      tableType: 'twk',
      drillIds: ['TWK-07', 'TWK-08', 'TWK-09', 'TWK-19', 'TWK-20', 'TWK-21', 'P2-TWK-07', 'P2-TWK-19']
    },
    {
      id: 'skd-twk-bahasa',
      klaster: 'TWK',
      nomorReg: 'TWK • Pilar 5 (2026)',
      judul: 'Bahasa Indonesia: EYD V, Kalimat Efektif & Penalaran Teks',
      subLabel: 'Imbuhan vs Kata Depan, Huruf Miring/Kapital, Kalimat Baku, Ide Pokok & Simpulan Paragraf',
      ringkasan: 'Penguasaan kaidah ejaan yang disempurnakan (EYD V), struktur kalimat efektif dalam naskah dinas, serta analisis ketepatan gagasan utama dan kesimpulan bacaan.',
      poinKunci: [
        'Penulisan "di-" Sebagai Imbuhan vs Kata Depan: Digabung jika kata kerja pasif ("ditulis", "diubah", "diatur"), dipisah jika menunjukkan tempat/arah ("di kantor", "di atas", "ke dalam").',
        'Huruf Kapital & Miring (EYD V): Huruf kapital dipakai untuk nama jabatan yang diikuti nama orang/instansi ("Menteri Keuangan", "Presiden Republik Indonesia"), namun huruf kecil jika berdiri sendiri ("seorang menteri"). Huruf miring dipakai untuk kata asing yang belum diserap ("online", "input").',
        'Syarat Kalimat Efektif: Minimal memiliki Subjek (S) dan Predikat (P) jelas, tidak diawali kata depan di depan Subjek ("Bagi para peserta harap..." → Salah!), hemat kata/tidak pleonasme ("para hadirin" / "saling bantu-membantu" → Salah!), dan sejajar bentuk katanya.',
        'Cara Cepat Mencari Ide Pokok: Periksa kalimat pertama (deduktif) atau kalimat terakhir yang diawali konjungsi penyimpul ("oleh karena itu", "dengan demikian" — induktif).',
        'Trik Simpulan Teks BKN: Jawaban benar merangkum keseluruhan isi paragraf secara proporsional tanpa menambah opini pribadi di luar bacaan.'
      ],
      catatanFr: 'Jebakan BKN: Hati-hati jebakan pleonasme ("adalah merupakan", "agar supaya", "sejak dari") serta kalimat tanpa Subjek karena diawali preposisi ("Dalam rapat tersebut membahas..." → seharusnya "Rapat tersebut membahas...").',
      drillIds: ['TWK-25', 'TWK-26', 'TWK-27', 'TWK-28', 'TWK-29', 'TWK-30', 'P2-TWK-25', 'P2-TWK-26']
    },

    // ==================== TIU (5 MODUL LENGKAP) ====================
    {
      id: 'skd-tiu-induktif',
      klaster: 'TIU',
      nomorReg: 'TIU Verbal • Baru 2026',
      judul: 'Penalaran Induktif: Generalisasi & Prediksi Data (2026)',
      subLabel: 'Pola Konsistensi Kasus, Prediksi Beralasan vs Klaim Mutlak & Eliminasi Overgeneralization',
      ringkasan: 'Pembaruan resmi KepmenPANRB 2026 menggantikan Analogi Verbal lama. Menguji ketajaman menarik kesimpulan umum atau tren paling beralasan dari premis fakta atau tabel pengamatan khusus.',
      poinKunci: [
        'Prinsip Dasar Penalaran Induktif: Bergerak dari fakta-fakta khusus menuju kesimpulan umum yang sifatnya PROBABILISTIK ("cenderung", "berpeluang besar", "pada umumnya"), bukan kepastian mutlak 100%.',
        'Ciri Jawaban SALAH (Overgeneralization): Hindari opsi yang memakai kata ekstrem mutlak tanpa bukti penuh seperti "pasti", "selalu", "tidak pernah", "semua", atau "satu-satunya faktor", kecuali seluruh data memang membuktikan sifat mutlak.',
        'Analisis Kasus Perbandingan (Seperti Kota A–E): Bandingkan dua kelompok faktor — identifikasi faktor pembeda utama yang konsisten menghasilkan lonjakan/penurunan data di beberapa sampel berbeda.',
        'Jangan Keluar dari Konteks Fakta: Opsi yang membahas dampak lain di luar premis (mis. mendadak menyimpulkan "menghapus biaya retribusi" atau "kebocoran anggaran") adalah pengecoh asumsi liar.',
        'Langkah Cepat (20 detik): Baca kalimat terakhir soal → identifikasi faktor sebab-akibat konsisten pada data → coret opsi dengan kata ekstrem mutlak atau topik melenceng.'
      ],
      catatanFr: 'Jebakan BKN 2026: Banyak peserta terjebak memilih kata "pasti" padahal penalaran induktif yang sah selalu memakai diksi hati-hati seperti "berpeluang besar", "cenderung", atau "konsisten menunjukkan".',
      drillIds: ['TIU-01', 'TIU-02', 'TIU-09', 'TIU-10', 'TIU-11', 'P2-TIU-01', 'P2-TIU-02', 'P2-TIU-03']
    },
    {
      id: 'skd-tiu-silogisme-analitis',
      klaster: 'TIU',
      nomorReg: 'TIU Verbal • Logika & Kasus',
      judul: 'Silogisme Deduktif & Penalaran Analitis (Urutan/Posisi)',
      subLabel: 'Modus Ponens/Tollens, Kontraposisi, Ekuivalensi, Kuantor Semua/Sebagian & Diagram Syarat',
      ringkasan: 'Menguasai rumus logika matematika untuk menarik kesimpulan sah dari 2–3 premis sekaligus strategi memetakan syarat posisi duduk, antrean, atau jadwal dengan cepat.',
      poinKunci: [
        'Modus Ponens & Silogisme Rantai: Jika p → q dan p terjadi, maka q terjadi. Rantai p → q dan q → r menghasilkan p → r.',
        'Modus Tollens & Kontraposisi (PALING SERING KELUAR): Jika p → q dan ¬q terjadi (akibat tidak terjadi), maka ¬p pasti terjadi! Selain itu pernyataan "Jika p maka q" SAMA ARTINYA dengan "Jika tidak q maka tidak p" (¬q → ¬p).',
        'Ekuivalensi "Atau" & Negasi Implikasi: Pernyataan (p → q) setara dengan (¬p ∨ q = "tidak p atau q"). Sedangkan negasi/ingkaran dari "Jika p maka q" adalah (p ∧ ¬q = "p terjadi DAN tidak q").',
        'Aturan Kuantor (Semua vs Sebagian): Jika premis memakai "Semua" + "Sebagian", maka kesimpulan WAJIB memuat "Sebagian / Ada / Beberapa" — tidak pernah bisa menjadi "Semua"! Ingat juga "Sebagian A adalah B" tidak otomatis berarti "Sebagian A bukan B".',
        'Teknik Penalaran Analitis (Posisi & Jadwal): Buat slot garis bernomor [1][2][3][4][5] di kertas buram, kunci syarat PASTI (mis. "C di ujung", "A tepat di kiri B"), lalu sisipkan syarat relatif.'
      ],
      catatanFr: 'Jebakan BKN: Pengecoh klasik Modus Tollens membalik arah implikasi (p → q lalu ¬p disimpulkan ¬q = SALAH!). Yang benar: ¬q menyimpulkan ¬p!',
      drillIds: ['TIU-03', 'TIU-04', 'TIU-05', 'TIU-06', 'TIU-07', 'TIU-08', 'P2-TIU-06', 'P2-TIU-09']
    },
    {
      id: 'skd-tiu-berhitung-deret',
      klaster: 'TIU',
      nomorReg: 'TIU Numerik • Cepat & Tabel',
      judul: 'Berhitung Cepat, Pecahan Istimewa, Deret Angka & Deret Tabel',
      subLabel: 'Pecahan-Persen, Aproksimasi Angka Besar, Pola 1–2–3 Larik, Fibonacci & Deret Tabel (2026)',
      ringkasan: 'Trik menghitung soal desimal/persen dalam hitungan detik tanpa perkalian panjang serta membaca pola barisan bilangan dan Deret Bentuk Tabel terbaru 2026.',
      poinKunci: [
        'Trik Pecahan Istimewa: Ubah persen/desimal rumit ke pecahan sederhana — mis. 37,5% = 3/8, 62,5% = 5/8, 16,67% = 1/6, 33,33% = 1/3, sehingga 37,5% × 640 langsung = 3/8 × 640 = 240.',
        'Aljabar Selisih Kuadrat & Faktorisasi: Jangan hitung manual 99² − 98²; pakai (99+98)(99−98) = 197 × 1 = 197. Gunakan juga distribusi a·b + a·c = a(b + c) untuk menyederhanakan pecahan.',
        'Aproksimasi & Angka Satuan: Jika opsi jawaban terpaut jauh, bulatkan angka ke kelipatan puluhan terdekat. Jika terpaut dekat, cek digit terakhir (satuan) dari perkalian/penjumlahan!',
        'Membaca Pola Deret Angka: Cek berturut-turut: (1) selisih tetap/bertingkat (tingkat 1 & 2), (2) lompat 1 / lompat 2 larik jika angka naik-turun, (3) rasio kali/bagi, (4) kuadrat/kubik ± konstanta, atau (5) Fibonacci (jumlah 2 suku sebelumnya).',
        'Deret Angka Bentuk Tabel (Pembaruan 2026): Uji hubungan konsisten per baris ATAU per kolom — biasanya melibatkan kombinasi perkalian/penjumlahan antar-sel (mis. (Kolom 1 + Kolom 2) × 2 = Kolom 3, atau pola diagonal).'
      ],
      tableType: 'tiu',
      catatanFr: 'Jebakan BKN: Pada deret yang angkanya naik lalu tiba-tiba turun, hampir selalu merupakan deret lompat 2 larik atau operasi selang-seling (× lalu −).',
      drillIds: ['TIU-12', 'TIU-13', 'TIU-14', 'TIU-15', 'TIU-16', 'TIU-17', 'TIU-18', 'P2-TIU-17']
    },
    {
      id: 'skd-tiu-kuantitatif-kecukupan',
      klaster: 'TIU',
      nomorReg: 'TIU Numerik • 2026',
      judul: 'Perbandingan Kuantitatif, Soal Cerita & Kecukupan Data (2026)',
      subLabel: 'P vs Q, Perbandingan Senilai/Berbalik, Kecepatan-Jarak-Waktu, Untung/Rugi & Uji Pernyataan (1)/(2)',
      ringkasan: 'Menghindari kesalahan logika pada perbandingan P vs Q, hitungan pekerja-proyek berhenti di tengah jalan, serta penguasaan tipe Kecukupan Data yang ditekankan pada SKD 2026.',
      poinKunci: [
        'Strategi P vs Q (Perbandingan Kuantitatif): Substitusikan bilangan positif, negatif, nol, dan pecahan di rentang 0 < x < 1 bila syarat variabel tidak dibatasi. Jika hasil P > Q untuk x = 2 tetapi P < Q untuk x = 1/2 (atau x = −2), jawabannya langsung "Informasi tidak dapat menentukan hubungan P dan Q"!',
        'Soal Pekerja & Proyek Terhenti: Hitung total beban kerja = Pekerja × Total Hari. Kurangi beban kerja yang sudah dikerjakan, lalu bagi sisa beban kerja dengan sisa hari kerja bersih (setelah dikurangi hari libur/berhenti) untuk menemukan pekerja yang dibutuhkan.',
        'Kecepatan Susul-Menyusul & Berpapasan: Waktu berpapasan (berangkat bersama) = Jarak ÷ (v₁ + v₂). Waktu menyusul = Selisih Jarak Awal ÷ (v_cepat − v_lambat).',
        'Aritmetika Sosial & Persentase Berantai: Jika harga naik 20% lalu turun 20%, hasilnya BUKAN kembali ke 100%, melainkan 1,2 × 0,8 = 0,96 (turun 4% bersih)!',
        'Metode Baku Kecukupan Data (2026): (1) Tutup Pernyataan 2, uji apakah Pernyataan (1) SAJA menghasilkan tepat SATU nilai jawaban pasti; (2) Tutup Pernyataan 1, uji Pernyataan (2) SAJA; (3) Baru gabungkan (1) & (2) jika masing-masing belum cukup.'
      ],
      catatanFr: 'Jebakan BKN 2026: Pada Kecukupan Data, jika Pernyataan (1) menghasilkan persamaan x² = 16 sehingga x = +4 atau −4 (dua nilai berbeda), maka (1) TIDAK CUKUP kecuali ada syarat x > 0!',
      drillIds: ['TIU-19', 'TIU-20', 'TIU-21', 'TIU-22', 'TIU-23', 'TIU-24', 'TIU-25', 'P2-TIU-24']
    },
    {
      id: 'skd-tiu-figural',
      klaster: 'TIU',
      nomorReg: 'TIU Figural • Matriks 2026',
      judul: 'Figural: Serial, Analogi & Penalaran Matriks 3×3 (2026)',
      subLabel: 'Rotasi 45°/90°/180°, Pencerminan, Penambahan Elemen & Aturan Baris-Kolom/XOR Matriks 3×3',
      ringkasan: 'Panduan cepat memecahkan soal visual tanpa bingung: lacak satu elemen terlebih dahulu, pahami arah rotasi, serta kuasai Penalaran Matriks 3×3 pengganti Ketidaksamaan Gambar di 2026.',
      poinKunci: [
        'Teknik Fokus Satu Elemen (Lacak Bagian per Bagian): Jangan melihat gambar secara utuh sekaligus. Pilih 1 unsur mencolok (mis. panah atau titik hitam), ikuti arah geraknya (45°, 90°, 180° searah atau berlawanan jarum jam), lalu eliminasi opsi yang salah.',
        'Analogi Gambar (A : B = C : ?): Identifikasi transformasi tepat dari gambar A ke B — apakah mengalami rotasi, pencerminan horizontal/vertikal, inversi warna (hitam ↔ putih), atau perubahan jumlah sisi bangun datar.',
        'Serial Gambar (Urutan 1–2–3–4 → ?): Cek dua pola sekaligus: gerak posisi (berputar sudut/langkah) dan siklus perubahan warna/ukuran yang berulang periodik.',
        'Penalaran Matriks 3×3 (Pembaruan 2026): Baca pola per baris (kiri → kanan) atau per kolom (atas → bawah). Aturan tersering meliputi: (a) tiap baris wajib memuat 3 variasi bentuk/jumlah lengkap, (b) rotasi bertahap tiap kolom, atau (c) logika XOR/gabungan (elemen muncul di sel ke-3 hanya jika ada di salah satu sel, dan hilang jika sama-sama ada di sel 1 & 2!).',
        'Cek Konsistensi Dua Arah: Setelah menemukan kandidat sel kanan bawah (3,3) dari pola baris ke-3, cocokkan ulang dengan pola kolom ke-3 untuk memastikan jawaban 100% presisi.'
      ],
      catatanFr: 'Jebakan BKN 2026: Soal Matriks 3×3 sering menggunakan aturan penggabungan elemen (superposisi / XOR) di mana garis yang bertumpuk pada kolom 1 dan kolom 2 saling meniadakan di kolom 3.',
      drillIds: ['TIU-26', 'TIU-27', 'TIU-29', 'TIU-30', 'TIU-32', 'TIU-33', 'TIU-34', 'P2-TIU-32']
    },

    // ==================== TKP (3 MODUL LENGKAP) ====================
    {
      id: 'skd-tkp-pelayanan-profesional',
      klaster: 'TKP',
      nomorReg: 'TKP • Pelayanan & Kinerja',
      judul: 'Trik Skor 5 TKP: Pelayanan Publik & Profesionalisme',
      subLabel: 'Rumus SOP + Empati + Solusi Nyata, Pengendalian Diri & Tanggung Jawab Target di Bawah Tekanan',
      ringkasan: 'Membongkar pola pembeda opsi nilai 5 vs nilai 4 pada aspek Pelayanan Publik (kepuasan warga sesuai aturan) dan Profesionalisme ASN saat menghadapi dilema beban kerja.',
      poinKunci: [
        'Formula Wajib Skor 5 Pelayanan Publik = [Patuh SOP/Aturan] + [Komunikasi Ramah & Transparan] + [Inisiatif Solusi Alternatif Nyata].',
        'Jebakan Skor 1 (Melanggar Aturan demi Baik Hati): Opsi yang meloloskan berkas tidak lengkap atau melanggar SOP agar warga senang selalu bernilai 1–2. Sebaliknya, menolak kaku tanpa penjelasan/solusi juga hanya bernilai 2–3.',
        'Pembeda Skor 4 vs 5 Pelayanan: Opsi skor 4 biasanya sudah ramah dan mengarahkan, sedangkan opsi skor 5 menambahkan langkah konkret yang langsung membantu warga saat itu juga tanpa melanggar SOP (mis. cek alternatif daring / buka pencatatan manual sementara saat sistem down).',
        'Formula Skor 5 Profesionalisme: Tetap tenang di bawah tekanan, tuntaskan tugas pokok lebih dulu sebelum kepentingan pribadi/istirahat, bertanggung jawab penuh atas kekeliruan diri, dan tidak melempar kesalahan ke rekan/atasan.',
        'Jebakan Melempar Tugas: Saat antrean menumpuk menjelang istirahat atau atasan tidak di tempat, opsi "meminta orang lain menggantikan" atau "menunda ke besok" lebih rendah nilainya dibanding menuntaskan dengan sigap dan teliti.'
      ],
      catatanFr: 'Jebakan BKN: Waspadai opsi yang terdengar cepat ("melayani kilat meski kurang teliti") → mengorbankan ketelitian SOP selalu bernilai rendah pada aspek Profesionalisme & Pelayanan.',
      drillIds: ['TKP-01', 'TKP-02', 'TKP-03', 'TKP-31', 'TKP-32', 'TKP-33', 'P2-TKP-01', 'P2-TKP-31']
    },
    {
      id: 'skd-tkp-jejaring-sosbud',
      klaster: 'TKP',
      nomorReg: 'TKP • Relasi & Inklusivitas',
      judul: 'Trik Skor 5 TKP: Jejaring Kerja & Sosial Budaya',
      subLabel: 'Kolaborasi Lintas Unit, Komunikasi Asertif Konstruktif, Toleransi Majemuk & Kepekaan Sosial',
      ringkasan: 'Strategi memilih jawaban berpoin penuh pada situasi konflik tim kerja, koordinasi lintas instansi/seksi, serta penempatan diri di lingkungan masyarakat yang majemuk.',
      poinKunci: [
        'Formula Skor 5 Jejaring Kerja: Proaktif membangun sinergi lintas tim/unit, mendengarkan gagasan anggota lain secara terbuka, dan berkomunikasi asertif (lurus pada solusi tanpa mempermalukan rekan).',
        'Menghadapi Rekan/Pihak Lain yang Tidak Kooperatif: Hindari sikap membalas memboikot, bekerja sendiri secara tertutup, atau langsung mengadu provokatif. Opsi terbaik = ajak dialog konstruktif menyamakan tujuan bersama organisasi.',
        'Formula Skor 5 Sosial Budaya: Menghormati adat, bahasa, dan keyakinan setempat di tempat tugas baru, memperlakukan seluruh rekan dan pemohon setara tanpa memihak latar belakang tertentu.',
        'Menjaga Batas Profesional dalam Kebersamaan: Ikut berpartisipasi wajar dalam kegiatan sosial kantor/masyarakat untuk menjaga keharmonisan, namun tetap menjaga objektivitas pelayanan agar bebas favoritisme kelompok.',
        'Pembeda Skor 4 vs 5 Sosial Budaya: Skor 4 hanya bersikap pasif ("diam saja dan tidak ikut campur perbedaan"), sementara skor 5 aktif merangkul perbedaan menjadi kekuatan kolaborasi tim.'
      ],
      catatanFr: 'Jebakan BKN: Opsi "bekerja sendiri saja agar lebih cepat selesai tanpa melibatkan tim" sering menipu peserta yang perfeksionis—di TKP Jejaring Kerja, sikap individualistis bernilai rendah!',
      drillIds: ['TKP-09', 'TKP-10', 'TKP-11', 'TKP-16', 'TKP-17', 'TKP-18', 'P2-TKP-09', 'P2-TKP-16']
    },
    {
      id: 'skd-tkp-tik-radikalisme',
      klaster: 'TKP',
      nomorReg: 'TKP • AI, Siber & Moderasi (2026)',
      judul: 'Trik Skor 5 TKP: Adaptasi TIK (AI & Siber) & Anti-Radikalisme',
      subLabel: 'Pemanfaatan AI Secara Etis, Keamanan Data Siber ASN, Literasi Digital & Deteksi Radikalisme',
      ringkasan: 'Menguasai dua aspek paling menentukan nilai TKP 2026: pemanfaatan teknologi/AI tanpa mengorbankan privasi negara dan ketegasan moderasi menghadapi konten/ajakan intoleran.',
      poinKunci: [
        'Adaptasi terhadap TIK & AI (Penekanan 2026): ASN harus mau cepat mempelajari aplikasi kerja baru, membimbing rekan yang gagap teknologi dengan sabar, dan memanfaatkan kecerdasan buatan (AI) secara kritis serta etis.',
        'Prinsip Keamanan Siber Wajib: DILARANG keras memasukkan data pribadi warga, NIK, atau dokumen rahasia instansi ke aplikasi AI publik yang tidak tersertifikasi, menggunakan Wi-Fi publik tanpa pengamanan untuk data sensitif, atau meminjamkan akun/password ke orang lain.',
        'Menghadapi Ketidaktahuan Teknologi: Opsi skor 5 = proaktif belajar mandiri + bertanya pada tim TI + mempraktikkan langsung, bukan menyerahkan seluruh pekerjaan digital ke staf junior.',
        'Formula Skor 5 Anti-Radikalisme: Menolak tegas paham kekerasan/penolakan konsensus NKRI secara bijak, tidak menyebar ulang konten provokatif di grup WhatsApp, memverifikasi sumber informasi, serta mengedukasi/melaporkan sesuai mekanisme resmi bila berpotensi mengancam keamanan.',
        'Pembeda Skor 4 vs 5 Anti-Radikalisme: Skor 4 hanya keluar/diam dari grup bermasalah tanpa upaya mencegah penyebaran, sedangkan skor 5 melakukan klarifikasi/edukasi moderat dan menempuh jalur pencegahan resmi agar lingkungan kerja tetap kondusif.'
      ],
      catatanFr: 'Jebakan BKN 2026: Dalam soal penggunaan AI di kantor, opsi "langsung menyalin seluruh hasil AI tanpa verifikasi atau mengunggah data rahasia warga ke chatbot AI" adalah jebakan skor terendah (1–2)!',
      drillIds: ['TKP-23', 'TKP-24', 'TKP-25', 'TKP-39', 'TKP-40', 'TKP-41', 'P2-TKP-23', 'P2-TKP-39']
    }
  ]
};
