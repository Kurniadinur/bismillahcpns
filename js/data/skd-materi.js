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
        'Langkah Cepat (20 detik): Baca kalimat terakhir soal → identifikasi faktor sebab-akibat konsisten pada data → coret opsi dengan kata ekstrem mutlak atau topik melenceng.',
        'Bedah Contoh Soal Sulit (Base-Rate Fallacy): Jika Koridor Timur pelanggarannya naik 180 → 240 kasus sementara arus kendaraan melonjak 6.000 → 15.000, rasio risiko justru turun tajam (30 → 16 per 1.000 kendaraan)! Jangan tertipu angka absolut mentah tanpa membagi dengan populasi/volume.',
        'Evaluasi Argumen (Memperlemah / Memperkuat Klaim Kausal): Untuk MELEMAHKAN klaim "karena X maka Y", cari fakta yang memutus mata rantai penghubung (menunjukkan X justru memicu faktor penghambat Y atau ada faktor pembalik lain), bukan sekadar informasi netral tentang kenyamanan.',
        'Evaluasi Dua Klaim Berlawanan (Argumen A vs B): Saat muncul fakta empiris baru, uji apakah fakta itu mengonfirmasi/membantah mekanisme sebab-akibat yang dipakai Klaim A, Klaim B, atau keduanya—hindari terkecoh opsi "tidak relevan" jika fakta menyentuh variabel inti salah satu klaim.'
      ],
      catatanFr: 'Jebakan BKN 2026: Banyak peserta terjebak memilih kata "pasti" padahal penalaran induktif yang sah selalu memakai diksi hati-hati seperti "berpeluang besar", "cenderung", atau "konsisten menunjukkan".',
      drillIds: []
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
        'Teknik Penalaran Analitis (Posisi & Jadwal): Buat slot garis bernomor [1][2][3][4][5] di kertas buram, kunci syarat PASTI (mis. "C di ujung", "A tepat di kiri B"), lalu sisipkan syarat relatif.',
        'Jebakan Subset (1) & (2) serta Pembalikan Arah: Pada "Jika semua C adalah A, dan semua A adalah B", kesimpulan "Semua B adalah C" adalah SALAH (konversi ilegal!). Di soal analitis urutan, cek teliti apakah narasi berjalan terjauh→terdekat sementara pertanyaan menanyakan terdekat→terjauh!',
        'Bedah Contoh Soal Sulit ("Hanya Jika" & De Morgan): "Dapat tugas belajar HANYA JIKA tukin penuh ∧ bebas sanksi" ditulis (TB → Tukin ∧ Sanksi), BUKAN sebaliknya! Jika pegawai gagal memenuhi salah satu syarat di (Tukin ∧ Sanksi), dengan De Morgan & Modus Tollens ia pasti ¬TB.'
      ],
      catatanFr: 'Jebakan BKN: Pengecoh klasik Modus Tollens membalik arah implikasi (p → q lalu ¬p disimpulkan ¬q = SALAH!). Yang benar: ¬q menyimpulkan ¬p!',
      drillIds: []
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
        'Aproksimasi Selektif (a × b) / c & Kesetaraan Rasio: Jika penyebut c tetap dan opsi berjarak 50, bulatkan SATU komponen pembilang ke kelipatan terdekat c tanpa membulatkan penyebutnya agar tidak timbul bias ganda ke opsi tetangga. Untuk membandingkan 5 pasangan pembagian/perkalian (a₁ ÷ b₁ = a₂ ÷ b₂), cek angka satuan atau sederhanakan faktor persekutuannya!',
        'Membaca Pola Deret Angka: Cek berturut-turut: (1) selisih tetap/bertingkat (tingkat 1 & 2), (2) lompat 1 / lompat 2 larik jika angka naik-turun, (3) rasio kali/bagi, (4) kuadrat/kubik ± konstanta, atau (5) Fibonacci (jumlah 2 suku sebelumnya).',
        'Deret Angka Bentuk Tabel (Pembaruan 2026) & Indeks Uₙ: Uji pola non-linear antar-kolom (mis. Kolom 3 = Kolom 1² + Kolom 2), terutama jika tanda "?" berada di baris ke-1 (rumuskan pola dari baris 2 dan 3). Untuk tabel indeks lompat (n vs Uₙ tidak berurutan), hitung beda sejati d = ΔUₙ ÷ Δn terlebih dahulu dan waspadai jebakan ±1 saat mencari nilai indeks n!',
        'Bedah Contoh Soal Sulit (Telescoping & Deret Prima): Untuk (1 − 1/4)(1 − 1/9)...(1 − 1/144), faktorkan (k−1)(k+1)/k² sehingga suku tengah saling mencoret dan tersisa (1/2)×(13/12) = 13/24! Pada deret 7, 11, 20, 45, 94, ?, 384, selisihnya adalah kuadrat bilangan prima (2², 3², 5², 7², 11², 13²) → ? = 94 + 121 = 215.'
      ],
      tableType: 'tiu',
      catatanFr: 'Jebakan BKN: Pada deret yang angkanya naik lalu tiba-tiba turun, hampir selalu merupakan deret lompat 2 larik atau operasi selang-seling (× lalu −).',
      drillIds: []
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
        'Metode Baku Kecukupan Data (2026): (1) Tutup Pernyataan 2, uji apakah Pernyataan (1) SAJA menghasilkan tepat SATU nilai jawaban pasti; (2) Tutup Pernyataan 1, uji Pernyataan (2) SAJA; (3) Baru gabungkan (1) & (2) jika masing-masing belum cukup.',
        'Bedah Contoh Soal Sulit (Aljabar P vs Q & Kecukupan Data): Jika 0 < x < y dan ditanya P = x/y vs Q = (x+1)/(y+1), jangan langsung menjawab "tidak dapat ditentukan"! Hitung selisih P − Q = (x − y)/(y(y+1)) < 0, jadi PASTI P < Q. Di Kecukupan Data, mencari 3a + 2b jika diberi (1) 9a + 6b = 42 cukup dibagi 3 → (1) SAJA CUKUP tanpa perlu mencari nilai a dan b terpisah!'
      ],
      catatanFr: 'Jebakan BKN 2026: Pada Kecukupan Data, jika Pernyataan (1) menghasilkan persamaan x² = 16 sehingga x = +4 atau −4 (dua nilai berbeda), maka (1) TIDAK CUKUP kecuali ada syarat x > 0!',
      drillIds: []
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
        'Cek Konsistensi Dua Arah: Setelah menemukan kandidat sel kanan bawah (3,3) dari pola baris ke-3, cocokkan ulang dengan pola kolom ke-3 untuk memastikan jawaban 100% presisi.',
        'Serial Posisi Tengah (?) & Odd-One-Out Rotasi 90°: Jika "?" terletak di langkah ke-4 dari 5 panel, cek transisi langkah 3→? sekaligus ?→5 sebagai pengunci ganda! Pada tipe gambar paling berbeda (Odd-One-Out), cek apakah 4 gambar lain sebenarnya sepasang template yang dirotasi 90° sementara 1 gambar menggeser posisi relatif atau orientasi elemen.'
      ],
      catatanFr: 'Jebakan BKN 2026: Soal Matriks 3×3 sering menggunakan aturan penggabungan elemen (superposisi / XOR) di mana garis yang bertumpuk pada kolom 1 dan kolom 2 saling meniadakan di kolom 3.',
      drillIds: []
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
        'Jebakan Melempar Tugas: Saat antrean menumpuk menjelang istirahat atau atasan tidak di tempat, opsi "meminta orang lain menggantikan" atau "menunda ke besok" lebih rendah nilainya dibanding menuntaskan dengan sigap dan teliti.',
        'Trik HOTS TKP 2026 (Pelayanan & Profesionalisme): Pilih keadilan substantif (bantu kelompok rentan/darurat dengan pencatatan resmi, siapkan fallback non-digital bila sistem antrean daring menyulitkan lansia, dan terapkan uji coba terbatas/pilot jika publik mendesak). Dalam pelaporan & konflik kepentingan: laporkan kondisi apa adanya disertai penyebab & langkah perbaikan, akui & eskalasikan asumsi data keliru meski tenggat mepet, sampaikan masukan berbasis data pada pimpinan dengan santun, serta deklarasikan kedekatan/konflik kepentingan kepada ketua panitia.',
        'Bedah Contoh Soal Sulit (Dilema Skor 5 vs 4): Saat menemukan selisih 12% pada salindia pimpinan 2 jam sebelum rapat lintas kementerian, mengubah file bersama diam-diam tanpa memberi tahu pimpinan hanya bernilai 4 (berisiko pimpinan gagap saat presentasi!); menghubungi asisten/pimpinan segera disertai salindia ralat terverifikasi dan catatan penjelas bernilai 5.'
      ],
      catatanFr: 'Jebakan BKN: Waspadai opsi yang terdengar cepat ("melayani kilat meski kurang teliti") → mengorbankan ketelitian SOP selalu bernilai rendah pada aspek Profesionalisme & Pelayanan.',
      drillIds: ['DRL-TKP-01', 'DRL-TKP-02', 'DRL-TKP-03', 'DRL-TKP-04', 'DRL-TKP-05', 'DRL-TKP-06', 'DRL-TKP-07', 'DRL-TKP-08', 'DRL-TKP-09', 'DRL-TKP-10', 'DRL-TKP-31', 'DRL-TKP-32', 'DRL-TKP-33', 'DRL-TKP-34', 'DRL-TKP-35']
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
        'Pembeda Skor 4 vs 5 Sosial Budaya: Skor 4 hanya bersikap pasif ("diam saja dan tidak ikut campur perbedaan"), sementara skor 5 aktif merangkul perbedaan menjadi kekuatan kolaborasi tim.',
        'Trik HOTS TKP 2026 (Jejaring & Sosial Budaya): Petakan kepentingan mitra sebelum membuat aturan/MoU kaku, gunakan co-branding dengan atribusi kredit proporsional saat program gabungan berhasil, dan jaga kesepakatan norma inklusif tim secara kolektif (menegur batas candaan/stereotip tanpa mempermalukan individu) serta libatkan konsultasi kelompok minoritas terdampak secara proporsional.'
      ],
      catatanFr: 'Jebakan BKN: Opsi "bekerja sendiri saja agar lebih cepat selesai tanpa melibatkan tim" sering menipu peserta yang perfeksionis—di TKP Jejaring Kerja, sikap individualistis bernilai rendah!',
      drillIds: ['DRL-TKP-11', 'DRL-TKP-12', 'DRL-TKP-13', 'DRL-TKP-14', 'DRL-TKP-15', 'DRL-TKP-16', 'DRL-TKP-17', 'DRL-TKP-18', 'DRL-TKP-19', 'DRL-TKP-20', 'DRL-TKP-36', 'DRL-TKP-37', 'DRL-TKP-38', 'DRL-TKP-39', 'DRL-TKP-40']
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
        'Pembeda Skor 4 vs 5 Anti-Radikalisme: Skor 4 hanya keluar/diam dari grup bermasalah tanpa upaya mencegah penyebaran, sedangkan skor 5 melakukan klarifikasi/edukasi moderat dan menempuh jalur pencegahan resmi agar lingkungan kerja tetap kondusif.',
        'Trik HOTS TKP 2026 (TIK, AI & Anti-Radikalisme): Waspadai risiko re-identifikasi (quasi-identifier) walau nama/NIK dihapus—terapkan data minimization sebelum memakai alat digital; JANGAN meminjam akun rekan saat darurat (pakai pemulihan admin resmi agar audit trail tetap sah); periksa bias metrik dashboard (survivorship bias jika keluhan offline tidak tercatat); dan pisahkan kritik kebijakan yang sah (dilindungi) dari narasi pembenaran kekerasan (garis merah mutlak yang wajib diluruskan/cegah proporsional).'
      ],
      catatanFr: 'Jebakan BKN 2026: Dalam soal penggunaan AI di kantor, opsi "langsung menyalin seluruh hasil AI tanpa verifikasi atau mengunggah data rahasia warga ke chatbot AI" adalah jebakan skor terendah (1–2)!',
      drillIds: ['DRL-TKP-21', 'DRL-TKP-22', 'DRL-TKP-23', 'DRL-TKP-24', 'DRL-TKP-25', 'DRL-TKP-26', 'DRL-TKP-27', 'DRL-TKP-28', 'DRL-TKP-29', 'DRL-TKP-30', 'DRL-TKP-41', 'DRL-TKP-42', 'DRL-TKP-43', 'DRL-TKP-44', 'DRL-TKP-45']
    }
  ]
};
