window.SKDApp = window.SKDApp || {};

window.SKDApp.REGULASI_2026 = {
  nama: 'Keputusan Menteri PANRB Nomor 674 Tahun 2026',
  tentang: 'Mekanisme Seleksi Pengadaan PNS dan Nilai Ambang Batas SKD Tahun Anggaran 2026',
  tanggal: '20 November 2026',
  totalSoal: 110,
  durasiUmumMenit: 100,
  durasiDisabilitasNetraMenit: 130,
  skorMaksimal: 550,
  jalur: {
    umum: {
      id: 'umum',
      label: 'Kebutuhan Umum',
      deskripsi: 'Wajib memenuhi nilai ambang batas pada masing-masing subtes (TWK ≥ 65, TIU ≥ 80, TKP ≥ 166).',
      passingGrade: { twk: 65, tiu: 80, tkp: 166, total: null }
    },
    cumlaude: {
      id: 'cumlaude',
      label: 'Cum Laude & Diaspora',
      deskripsi: 'Nilai kumulatif SKD minimal 311 dengan nilai TIU minimal 85.',
      passingGrade: { twk: null, tiu: 85, tkp: null, total: 311 }
    },
    disabilitas: {
      id: 'disabilitas',
      label: 'Penyandang Disabilitas & Putra/Putri Papua',
      deskripsi: 'Nilai kumulatif SKD minimal 286 dengan nilai TIU minimal 60.',
      passingGrade: { twk: null, tiu: 60, tkp: null, total: 286 }
    }
  },
  subtes: [
    {
      kode: 'TWK',
      nama: 'Tes Wawasan Kebangsaan',
      jumlahSoal: 30,
      skorBenar: 5,
      skorSalah: 0,
      skorMaks: 150,
      passingGradeUmum: 65,
      tujuan: 'Menilai penguasaan pengetahuan dan kemampuan mengimplementasikan nilai-nilai kebangsaan dalam praktik bernegara dan birokrasi.',
      materi: [
        { nama: 'Nasionalisme', ket: 'Mewujudkan kepentingan nasional melalui cita-cita bersama dengan mempertahankan identitas nasional.', baru: false },
        { nama: 'Integritas', ket: 'Menjunjung tinggi kejujuran, ketangguhan, komitmen, dan konsistensi diri sebagai pelayan publik.', baru: false },
        { nama: 'Bela Negara', ket: 'Berperan aktif menjaga eksistensi bangsa melalui cinta tanah air, kesadaran berbangsa, dan kerelaan berkorban.', baru: false },
        { nama: 'Empat Konsensus Kebangsaan', ket: 'Pembaruan nomenklatur: pemahaman dan pengamalan Pancasila, UUD NRI 1945, NKRI, dan Bhinneka Tunggal Ika.', baru: true },
        { nama: 'Bahasa Indonesia', ket: 'Pembaruan nomenklatur: penguasaan kaidah EYD, kalimat efektif, penalaran paragraf, dan evaluasi teks.', baru: true }
      ]
    },
    {
      kode: 'TIU',
      nama: 'Tes Intelegensia Umum',
      jumlahSoal: 35,
      skorBenar: 5,
      skorSalah: 0,
      skorMaks: 175,
      passingGradeUmum: 80,
      tujuan: 'Menguji kemampuan penalaran verbal, numerik, dan figural untuk pemecahan masalah logis dan analitis.',
      materi: [
        { nama: 'Verbal: Penalaran Induktif', ket: 'Pembaruan 2026 (menggantikan Analogi lama): menarik kesimpulan atau tren logis dari pola data/premis khusus.', baru: true },
        { nama: 'Verbal: Silogisme & Penalaran Analitis', ket: 'Penarikan kesimpulan deduktif dari beberapa premis serta analisis kasus/urutan.', baru: false },
        { nama: 'Numerik: Berhitung & Deret Angka / Tabel', ket: 'Operasi hitung cepat, barisan bilangan, serta Deret Angka Bentuk Tabel (pola baris-kolom).', baru: true },
        { nama: 'Numerik: Perbandingan Kuantitatif & Soal Cerita', ket: 'Perbandingan besaran multi-data dan aplikasi matematika kontekstual.', baru: false },
        { nama: 'Numerik: Kecukupan Data & Pernyataan', ket: 'Penekanan 2026: menentukan kecukupan pernyataan (1) dan (2) untuk menjawab soal.', baru: true },
        { nama: 'Figural: Analogi & Serial Gambar', ket: 'Pola relasi transformasi dan kelanjutan urutan gambar.', baru: false },
        { nama: 'Figural: Penalaran Matriks', ket: 'Pembaruan 2026 (menggantikan Ketidaksamaan Gambar): melengkapi sel kosong pada matriks gambar 3×3.', baru: true }
      ]
    },
    {
      kode: 'TKP',
      nama: 'Tes Karakteristik Pribadi',
      jumlahSoal: 45,
      skorRentang: '1 – 5 (Kosong = 0)',
      skorMaks: 225,
      passingGradeUmum: 166,
      tujuan: 'Menilai kematangan perilaku kerja, integritas pelayanan, toleransi, dan kesiapan transformasi digital ASN.',
      materi: [
        { nama: 'Pelayanan Publik', ket: 'Keramahan, empati, ketanggapan, dan orientasi kepuasan layanan masyarakat.', baru: false },
        { nama: 'Jejaring Kerja', ket: 'Kolaborasi lintas unit, komunikasi efektif, dan membina relasi kerja positif.', baru: false },
        { nama: 'Sosial Budaya', ket: 'Adaptasi di lingkungan majemuk, toleransi, dan kepekaan sosial budaya.', baru: false },
        { nama: 'Adaptasi terhadap TIK', ket: 'Pembaruan 2026: literasi digital, pemanfaatan sistem/AI secara etis, dan keamanan siber.', baru: true },
        { nama: 'Profesionalisme', ket: 'Disiplin, ketuntasan tugas, dan akuntabilitas tinggi di bawah tekanan.', baru: false },
        { nama: 'Anti-Radikalisme', ket: 'Menyaring provokasi, menolak kekerasan/ekstremisme, dan menjaga moderasi beragama.', baru: false }
      ]
    }
  ]
};
