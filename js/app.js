(function () {
  const appNs = window.SKDApp || {};
  const REGULASI_2026 = appNs.REGULASI_2026;
  const Figural = appNs.Figural;
  const DATA_TWK = appNs.DATA_TWK || [];
  const DATA_TIU = appNs.DATA_TIU || [];
  const DATA_TKP = appNs.DATA_TKP || [];
  const DATA_TWK_P2 = appNs.DATA_TWK_P2 || [];
  const DATA_TIU_P2 = appNs.DATA_TIU_P2 || [];
  const DATA_TKP_P2 = appNs.DATA_TKP_P2 || [];
  const DATA_TWK_P3 = appNs.DATA_TWK_P3 || [];
  const DATA_TIU_P3 = appNs.DATA_TIU_P3 || [];
  const DATA_TKP_P3 = appNs.DATA_TKP_P3 || [];
  const DATA_TWK_P4 = appNs.DATA_TWK_P4 || [];
  const DATA_TIU_P4 = appNs.DATA_TIU_P4 || [];
  const DATA_TKP_P4 = appNs.DATA_TKP_P4 || [];
  const DATA_TWK_P5 = appNs.DATA_TWK_P5 || [];
  const DATA_TIU_P5 = appNs.DATA_TIU_P5 || [];
  const DATA_TKP_P5 = appNs.DATA_TKP_P5 || [];
  const DATA_TWK_P6 = appNs.DATA_TWK_P6 || [];
  const DATA_TIU_P6 = appNs.DATA_TIU_P6 || [];
  const DATA_TKP_P6 = appNs.DATA_TKP_P6 || [];
  const DATA_TWK_P7 = appNs.DATA_TWK_P7 || [];
  const DATA_TIU_P7 = appNs.DATA_TIU_P7 || [];
  const DATA_TKP_P7 = appNs.DATA_TKP_P7 || [];
  const DATA_TWK_P8 = appNs.DATA_TWK_P8 || [];
  const DATA_TIU_P8 = appNs.DATA_TIU_P8 || [];
  const DATA_TKP_P8 = appNs.DATA_TKP_P8 || [];
  const DATA_DRILLING_TWK = appNs.DATA_DRILLING_TWK || [];
  const DATA_DRILLING_TIU_VERBAL = appNs.DATA_DRILLING_TIU_VERBAL || [];
  const DATA_DRILLING_TIU_NUMERIK = appNs.DATA_DRILLING_TIU_NUMERIK || [];
  const DATA_DRILLING_TIU_FIGURAL = appNs.DATA_DRILLING_TIU_FIGURAL || [];
  const MATERI_TWK = appNs.MATERI_TWK || null;
  const DATA_DRILLING_TIU = [
    ...DATA_DRILLING_TIU_VERBAL,
    ...DATA_DRILLING_TIU_NUMERIK,
    ...DATA_DRILLING_TIU_FIGURAL
  ];

  if (!REGULASI_2026 || !Figural || !DATA_TWK.length || !DATA_TIU.length || !DATA_TKP.length) {
    document.addEventListener('DOMContentLoaded', () => {
      const warn = document.getElementById('inapp-warning');
      if (warn) {
        warn.innerHTML =
          '<strong>Koneksi terganggu saat memuat halaman:</strong> Sebagian data soal gagal terunduh. Silakan muat ulang (refresh) halaman ini saat sinyal stabil.';
        warn.classList.remove('hidden');
      }
    });
    return;
  }

  const STORAGE_ACTIVE = 'skd2026_active_session_v1';
  const STORAGE_HISTORY = 'skd2026_history_v1';
  const STORAGE_PROFILE = 'skd2026_profile_v1';
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];

  const PACKAGES = {
    paket1: {
      id: 'paket1',
      shortLabel: 'Paket 1 • Standar 2026',
      label: 'Paket 1 (Standar CAT 2026)',
      deskripsi: 'Simulasi standar resmi 110 soal mengikuti seluruh sub-materi KepmenPANRB No. 674/2026.',
      twk: DATA_TWK,
      tiu: DATA_TIU,
      tkp: DATA_TKP,
      quickIds: [
        'TWK-19', 'TWK-20', 'TWK-25', 'TWK-27',
        'TIU-01', 'TIU-09', 'TIU-17', 'TIU-18', 'TIU-24', 'TIU-32', 'TIU-34',
        'TKP-24', 'TKP-25', 'TKP-30', 'TKP-39'
      ]
    },
    paket2: {
      id: 'paket2',
      shortLabel: 'Paket 2 • HOTS Intensif',
      label: 'Paket 2 (HOTS Intensif Ala Bimbel)',
      deskripsi: 'Gaya HOTS ala bimbel populer: trik pecahan istimewa, ekuivalensi logika, tabel deret, matriks XOR visual, dan dilema TKP skor 4 vs 5.',
      twk: DATA_TWK_P2,
      tiu: DATA_TIU_P2,
      tkp: DATA_TKP_P2,
      quickIds: [
        'P2-TWK-19', 'P2-TWK-20', 'P2-TWK-25', 'P2-TWK-27',
        'P2-TIU-02', 'P2-TIU-06', 'P2-TIU-13', 'P2-TIU-17', 'P2-TIU-19', 'P2-TIU-32', 'P2-TIU-33',
        'P2-TKP-01', 'P2-TKP-26', 'P2-TKP-31', 'P2-TKP-39'
      ]
    },
    paket3: {
      id: 'paket3',
      shortLabel: 'Paket 3 • FR Tahun Lalu × 2026',
      label: 'Paket 3 (Referensi FR Tahun Lalu × Kisi 2026)',
      deskripsi: 'Disusun dari pola soal FR CPNS 2023–2024 yang masih masuk kisi-kisi 2026 (penulisan gelar, peneliti bela negara, debit/bruto, silogisme) dipadukan dengan Penalaran Induktif, Tabel Deret & Matriks 3×3.',
      twk: DATA_TWK_P3,
      tiu: DATA_TIU_P3,
      tkp: DATA_TKP_P3,
      quickIds: [
        'P3-TWK-19', 'P3-TWK-21', 'P3-TWK-25', 'P3-TWK-26',
        'P3-TIU-02', 'P3-TIU-05', 'P3-TIU-17', 'P3-TIU-18', 'P3-TIU-24', 'P3-TIU-32', 'P3-TIU-33',
        'P3-TKP-23', 'P3-TKP-24', 'P3-TKP-26', 'P3-TKP-39'
      ]
    },
    paket4: {
      id: 'paket4',
      shortLabel: 'Paket 4 • Prediksi 2026',
      label: 'Paket 4 (Prediksi SKD 2026 — Riset Bimbel & Tren FR)',
      deskripsi: 'Bank soal prediksi 2026 hasil sintesis tren soal bimbel CPNS (studi kasus integritas/bela negara, EYD V, pecahan istimewa, pekerja berbalik nilai, penalaran induktif, tabel deret, kecukupan data, matriks 3×3, SPBE & keamanan siber).',
      twk: DATA_TWK_P4,
      tiu: DATA_TIU_P4,
      tkp: DATA_TKP_P4,
      quickIds: [
        'P4-TWK-19', 'P4-TWK-20', 'P4-TWK-25', 'P4-TWK-27',
        'P4-TIU-01', 'P4-TIU-02', 'P4-TIU-17', 'P4-TIU-18', 'P4-TIU-24', 'P4-TIU-32', 'P4-TIU-34',
        'P4-TKP-23', 'P4-TKP-24', 'P4-TKP-25', 'P4-TKP-40'
      ]
    },
    paket5: {
      id: 'paket5',
      shortLabel: 'Paket 5 • Prediksi Tinggi 2026',
      label: 'Paket 5 (Prediksi Tinggi SKD 2026 — Sintesis FR Wajib)',
      deskripsi: 'Bank soal prediksi tinggi SKD 2026 berisi skenario penalaran pasal & etika ASN, EYD V mutakhir, penalaran induktif/analitis, tabel deret, kecukupan data, matriks figural, serta TKP BerAKHLAK jebakan opsi mirip BKN.',
      twk: DATA_TWK_P5,
      tiu: DATA_TIU_P5,
      tkp: DATA_TKP_P5,
      quickIds: [
        'P5-TWK-07', 'P5-TWK-14', 'P5-TWK-20', 'P5-TWK-26',
        'P5-TIU-01', 'P5-TIU-06', 'P5-TIU-12', 'P5-TIU-17', 'P5-TIU-19', 'P5-TIU-24', 'P5-TIU-32',
        'P5-TKP-02', 'P5-TKP-23', 'P5-TKP-24', 'P5-TKP-39'
      ]
    },
    paket6: {
      id: 'paket6',
      shortLabel: 'Paket 6 • Model Baru 2026',
      label: 'Paket 6 (Model Terbaru 2026 — HOTS & Kisi Pembaruan)',
      deskripsi: 'Bank soal model terbaru 110 soal orisinal: Pasal 14 & Uji Materiil, 9 Nilai KPK, evaluasi dua argumen, aproksimasi selektif, kecukupan data 5 variasi, tabel indeks lompat, figural serial posisi tengah, dan 45 dilema TKP 2026.',
      twk: DATA_TWK_P6,
      tiu: DATA_TIU_P6,
      tkp: DATA_TKP_P6,
      quickIds: [
        'P6-TWK-09', 'P6-TWK-13', 'P6-TWK-14', 'P6-TWK-25',
        'P6-TIU-01', 'P6-TIU-02', 'P6-TIU-13', 'P6-TIU-18', 'P6-TIU-25', 'P6-TIU-30', 'P6-TIU-33',
        'P6-TKP-02', 'P6-TKP-24', 'P6-TKP-31', 'P6-TKP-38'
      ]
    },
    paket7: {
      id: 'paket7',
      shortLabel: 'Paket 7 • Pola Campuran',
      label: 'Paket 7 (Variasi Baru 2026 — Pola Campuran & HOTS Lanjutan)',
      deskripsi: 'Bank soal variasi terbaru 110 soal acak: Perppu/Pemakzulan/BPK, EYD V & paralelisme, penguatan argumen & asumsi kritis, logika ekuivalensi, P vs Q, matriks XOR 3×3, serta 45 dilema TKP acak berimbang.',
      twk: DATA_TWK_P7,
      tiu: DATA_TIU_P7,
      tkp: DATA_TKP_P7,
      quickIds: [
        'P7-TWK-01', 'P7-TWK-05', 'P7-TWK-07', 'P7-TWK-18',
        'P7-TIU-02', 'P7-TIU-06', 'P7-TIU-15', 'P7-TIU-19', 'P7-TIU-22', 'P7-TIU-30', 'P7-TIU-33',
        'P7-TKP-03', 'P7-TKP-12', 'P7-TKP-25', 'P7-TKP-39'
      ]
    },
    paket8: {
      id: 'paket8',
      shortLabel: 'Paket 8 • Dual-Poros 2026',
      label: 'Paket 8 (HOTS Dual-Poros, Kecukupan Data Tabel & Figural Multi-Lapis)',
      deskripsi: 'Bank soal 110 butir HOTS lanjutan: matriks 3 aktor, jebakan Pasal 14/24A, pembeda Sederhana/Jujur/Berani, inferensi subkelompok, kecukupan data tabel berprasyarat, deret tabel non-linier, figural rotasi berlawanan & Latin square, serta 45 dilema TKP proporsional.',
      twk: DATA_TWK_P8,
      tiu: DATA_TIU_P8,
      tkp: DATA_TKP_P8,
      quickIds: [
        'P8-TWK-11', 'P8-TWK-15', 'P8-TWK-19', 'P8-TWK-28',
        'P8-TIU-04', 'P8-TIU-06', 'P8-TIU-10', 'P8-TIU-14', 'P8-TIU-21', 'P8-TIU-26', 'P8-TIU-35',
        'P8-TKP-01', 'P8-TKP-12', 'P8-TKP-27', 'P8-TKP-40'
      ]
    }
  };

  const ALL_QUESTIONS = [
    ...DATA_TWK,
    ...DATA_TIU,
    ...DATA_TKP,
    ...DATA_TWK_P2,
    ...DATA_TIU_P2,
    ...DATA_TKP_P2,
    ...DATA_TWK_P3,
    ...DATA_TIU_P3,
    ...DATA_TKP_P3,
    ...DATA_TWK_P4,
    ...DATA_TIU_P4,
    ...DATA_TKP_P4,
    ...DATA_TWK_P5,
    ...DATA_TIU_P5,
    ...DATA_TKP_P5,
    ...DATA_TWK_P6,
    ...DATA_TIU_P6,
    ...DATA_TKP_P6,
    ...DATA_TWK_P7,
    ...DATA_TIU_P7,
    ...DATA_TKP_P7,
    ...DATA_TWK_P8,
    ...DATA_TIU_P8,
    ...DATA_TKP_P8,
    ...DATA_DRILLING_TWK,
    ...DATA_DRILLING_TIU
  ];
  const QUESTION_MAP = Object.fromEntries(ALL_QUESTIONS.map((q) => [q.id, q]));

  const DRILLING_GROUPS = {
    TWK: [
      {
        title: 'Tes Wawasan Kebangsaan (5 Kisi-Kisi × 15 Soal)',
        items: [
          { subtopik: 'Nasionalisme', desc: 'Sumpah Pemuda, P3DN/TKDN, tokoh nasional, dan nasionalisme sipil.' },
          { subtopik: 'Integritas', desc: 'Gratifikasi, konflik kepentingan, WBS, SPJ akuntabel, dan teladan antikorupsi.' },
          { subtopik: 'Bela Negara', desc: 'Sishankamrata, ancaman siber/nirmiliter, PDRI, dan bela negara profesi ASN.' },
          { subtopik: 'Empat Konsensus Kebangsaan', desc: 'Pancasila, pasal kunci UUD 1945, NKRI, Deklarasi Djuanda, dan Bhinneka Tunggal Ika.' },
          { subtopik: 'Bahasa Indonesia', desc: 'EYD V, penulisan gelar, kalimat efektif, kata baku KBBI, dan penalaran paragraf.' }
        ]
      }
    ],
    TIU: [
      {
        title: 'Kemampuan Verbal (3 Kisi-Kisi × 15 Soal)',
        items: [
          { subtopik: 'Verbal: Penalaran Induktif', desc: 'Generalisasi data teks & tabel, tren logis, serta kewaspadaan kausalitas.' },
          { subtopik: 'Verbal: Silogisme', desc: 'Modus ponens/tollens, ekuivalensi implikasi, hukum De Morgan, dan kuantor.' },
          { subtopik: 'Verbal: Penalaran Analitis', desc: 'Urutan linier, meja bundar/persegi, jadwal shift, dan kombinasi syarat.' }
        ]
      },
      {
        title: 'Kemampuan Numerik (6 Kisi-Kisi × 15 Soal)',
        items: [
          { subtopik: 'Numerik: Berhitung', desc: 'Pecahan istimewa, identitas aljabar, akar/eksponen, dan hitung cepat.' },
          { subtopik: 'Numerik: Deret Angka', desc: 'Deret 2–3 larik, bertingkat, Tribonacci, pecahan, dan operasi bergantian.' },
          { subtopik: 'Numerik: Deret Angka Bentuk Tabel', desc: 'Pola aritmetis baris, kolom, dan diagonal pada tabel angka 3×3 / 3×4.' },
          { subtopik: 'Numerik: Perbandingan Kuantitatif', desc: 'Perbandingan P vs Q aljabar bersyarat, persentase, geometri, dan tak tentu.' },
          { subtopik: 'Numerik: Soal Cerita', desc: 'Pekerja terhenti, berpapasan/menyusul, bruto-tara-neto, himpunan, dan peluang.' },
          { subtopik: 'Numerik: Kecukupan Data', desc: 'Evaluasi kecukupan pernyataan (1) dan (2) pada aljabar, geometri, & bilangan.' }
        ]
      },
      {
        title: 'Kemampuan Figural (3 Kisi-Kisi × 15 Soal)',
        items: [
          { subtopik: 'Figural: Serial Gambar', desc: 'Rotasi bertahap, pergerakan berlawanan arah, dan siklus elemen/arsiran.' },
          { subtopik: 'Figural: Analogi Gambar', desc: 'Tukar luar-dalam, pencerminan, penambahan sisi, dan transformasi berpasangan.' },
          { subtopik: 'Figural: Penalaran Matriks', desc: 'Matriks 3×3 Latin square, superposisi, XOR/irisan, dan rotasi multi-aturan.' }
        ]
      }
    ]
  };

  let state = {
    currentView: 'home',
    participantName: '',
    paket: 'paket1',
    jalur: 'umum',
    drillTab: 'TWK',
    drillHotsOnly: false,
    materiTwkTab: 'nasionalisme',
    materiTwkSearch: '',
    shuffle: false,
    disabilitasNetra: false,
    fontSize: 'md',
    session: null,
    timerId: null,
    lastTickMs: 0,
    navFilter: 'ALL',
    reviewFilter: 'ALL',
    activeResult: null
  };

  function escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatRichInline(str) {
    return escHtml(str)
      .replace(/&lt;i&gt;([\s\S]*?)&lt;\/i&gt;/g, '<em>$1</em>')
      .replace(/&lt;em&gt;([\s\S]*?)&lt;\/em&gt;/g, '<em>$1</em>');
  }

  function formatTime(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function catBadgeClass(cat) {
    if (cat === 'TWK') return 'badge-rose';
    if (cat === 'TIU') return 'badge-indigo';
    return 'badge-emerald';
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function showToast(msg) {
    const old = document.querySelector('.toast-msg');
    if (old) old.remove();
    const el = document.createElement('div');
    el.className = 'toast-msg';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function loadProfile() {
    try {
      const raw = localStorage.getItem(STORAGE_PROFILE);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveProfile() {
    try {
      localStorage.setItem(
        STORAGE_PROFILE,
        JSON.stringify({
          participantName: state.participantName,
          paket: state.paket,
          jalur: state.jalur,
          shuffle: state.shuffle,
          disabilitasNetra: state.disabilitasNetra,
          fontSize: state.fontSize
        })
      );
    } catch {
      // ignore
    }
  }

  function applyQuestionFontSize(size) {
    const allowed = ['sm', 'md', 'lg'];
    const nextSize = allowed.includes(size) ? size : 'md';
    state.fontSize = nextSize;

    const qBody = document.getElementById('question-body');
    if (qBody) {
      qBody.classList.remove('font-sm', 'font-md', 'font-lg');
      qBody.classList.add(`font-${nextSize}`);
    }

    const controls = document.getElementById('font-size-controls');
    if (controls) {
      controls.querySelectorAll('.font-btn').forEach((btn) => {
        const isActive = btn.dataset.fontSize === nextSize;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });
    }
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_HISTORY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveHistory(list) {
    const caps = [30, 15, 5, 1];
    for (const cap of caps) {
      try {
        localStorage.setItem(STORAGE_HISTORY, JSON.stringify(list.slice(0, cap)));
        return true;
      } catch {
        // retry with fewer entries on quota pressure
      }
    }
    return false;
  }

  let storageWarned = false;
  function saveActiveSession() {
    if (!state.session) return;
    try {
      localStorage.setItem(STORAGE_ACTIVE, JSON.stringify(state.session));
    } catch {
      if (!storageWarned) {
        storageWarned = true;
        showToast('Peringatan: penyimpanan browser penuh/terbatas. Jangan tutup tab sampai ujian selesai.');
      }
    }
  }

  function clearActiveSession() {
    try {
      localStorage.removeItem(STORAGE_ACTIVE);
    } catch {
      // ignore
    }
  }

  function loadActiveSession() {
    try {
      const raw = localStorage.getItem(STORAGE_ACTIVE);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function checkInAppBrowser() {
    const banner = document.getElementById('inapp-warning');
    if (!banner) return;
    const ua = navigator.userAgent || '';
    const isInApp = /FBAN|FBAV|Instagram|Line\/|WhatsApp|TikTok|BytedanceWebview|Musical_ly/i.test(ua);
    if (isInApp) {
      banner.innerHTML =
        '<strong>Tips:</strong> Anda sedang membuka halaman ini lewat browser bawaan aplikasi pesan/media sosial. Agar progres ujian dan riwayat nilai tidak hilang saat jendela ditutup, ketuk menu titik tiga lalu pilih <strong>Buka di Browser Utama (Chrome / Safari)</strong>.';
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }

  function switchView(viewName) {
    state.currentView = viewName;
    document.querySelectorAll('.view').forEach((el) => el.classList.remove('active'));
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.add('active');

    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });

    const topbar = document.getElementById('main-topbar');
    const footer = document.getElementById('site-footer');
    if (viewName === 'exam') {
      topbar.classList.add('hidden');
      if (footer) footer.classList.add('hidden');
    } else {
      topbar.classList.remove('hidden');
      if (footer) footer.classList.remove('hidden');
    }

    if (viewName === 'home') renderResumeBanner();
    if (viewName === 'materi-twk') renderMateriTwkView();
    if (viewName === 'kisi') renderKisiView();
    if (viewName === 'history') renderHistoryView();

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ==================== HOME & CONFIG ====================
  function applySavedProfileToInputs() {
    const prof = loadProfile();
    const nameInput = document.getElementById('input-participant-name');
    const selectPaket = document.getElementById('select-paket');
    const selectJalur = document.getElementById('select-jalur');
    const checkShuffle = document.getElementById('check-shuffle');
    const checkNetra = document.getElementById('check-netra');

    if (nameInput && typeof prof.participantName === 'string') nameInput.value = prof.participantName;
    if (selectPaket && prof.paket && PACKAGES[prof.paket]) selectPaket.value = prof.paket;
    if (selectJalur && prof.jalur && REGULASI_2026.jalur[prof.jalur]) selectJalur.value = prof.jalur;
    if (checkShuffle && typeof prof.shuffle === 'boolean') checkShuffle.checked = prof.shuffle;
    if (checkNetra && typeof prof.disabilitasNetra === 'boolean') checkNetra.checked = prof.disabilitasNetra;
    applyQuestionFontSize(prof.fontSize || 'md');
  }

  function updateConfigState() {
    const nameInput = document.getElementById('input-participant-name');
    const selectPaket = document.getElementById('select-paket');
    const selectJalur = document.getElementById('select-jalur');
    const checkShuffle = document.getElementById('check-shuffle');
    const checkNetra = document.getElementById('check-netra');

    if (nameInput) state.participantName = nameInput.value.trim();
    if (selectPaket) state.paket = selectPaket.value;
    state.jalur = selectJalur.value;
    if (checkShuffle) state.shuffle = checkShuffle.checked;
    state.disabilitasNetra = checkNetra.checked;

    const pkg = PACKAGES[state.paket] || PACKAGES.paket1;
    const paketDescEl = document.getElementById('paket-desc');
    if (paketDescEl) paketDescEl.textContent = pkg.deskripsi;

    document.querySelectorAll('[data-select-paket]').forEach((card) => {
      const isActive = card.dataset.selectPaket === state.paket;
      card.classList.toggle('active', isActive);
      card.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      const stateBadge = card.querySelector('.paket-pick-state');
      if (stateBadge) stateBadge.textContent = isActive ? 'Dipilih' : 'Pilih';
    });

    const pillClass =
      state.paket === 'paket2'
        ? 'badge badge-amber'
        : state.paket === 'paket3'
          ? 'badge badge-emerald'
          : state.paket === 'paket4'
            ? 'badge badge-indigo'
            : state.paket === 'paket5'
              ? 'badge badge-rose'
              : state.paket === 'paket6'
                ? 'badge badge-indigo'
                : state.paket === 'paket7'
                  ? 'badge badge-emerald'
                  : state.paket === 'paket8'
                    ? 'badge badge-rose'
                    : 'badge badge-blue';
    const pillText = `Paket Aktif: ${pkg.shortLabel}`;
    const pill = document.getElementById('active-package-pill');
    if (pill) {
      pill.textContent = pillText;
      pill.className = pillClass;
    }
    const latPill = document.getElementById('latihan-package-pill');
    if (latPill) {
      latPill.textContent = pillText;
      latPill.className = pillClass;
    }

    const info = REGULASI_2026.jalur[state.jalur];
    document.getElementById('jalur-desc').textContent = info ? info.deskripsi : '';
    const mult = state.disabilitasNetra ? 1.3 : 1;
    document.getElementById('full-duration-label').textContent = String(Math.round(100 * mult));

    saveProfile();
  }

  function isSessionNoTimer(s) {
    return !!(s && (s.noTimer || (s.mode && s.mode !== 'full')));
  }

  function renderResumeBanner() {
    const banner = document.getElementById('resume-banner');
    const saved = loadActiveSession();
    if (!saved || !Array.isArray(saved.questionIds) || saved.questionIds.length === 0) {
      banner.classList.add('hidden');
      banner.innerHTML = '';
      return;
    }

    const answered = Object.values(saved.answers || {}).filter((v) => v !== null && v !== undefined).length;
    const nameTag = saved.participantName ? ` (${escHtml(saved.participantName)})` : '';
    const timeText = isSessionNoTimer(saved) ? 'Tanpa Timer' : `Sisa waktu ${formatTime(saved.remainingSeconds)}`;
    const sessionLabel = isSessionNoTimer(saved) ? 'Sesi Latihan Belum Selesai:' : 'Sesi Ujian Belum Selesai:';
    const resumeBtnLabel = isSessionNoTimer(saved) ? 'Lanjutkan Latihan' : 'Lanjutkan Ujian';
    banner.innerHTML = `
      <div>
        <strong>${sessionLabel}</strong> ${escHtml(saved.title)}${nameTag}
        — ${answered} / ${saved.questionIds.length} soal terjawab • ${timeText}
      </div>
      <div class="resume-banner-actions">
        <button class="btn btn-outline" id="btn-discard-session">Hapus Sesi</button>
        <button class="btn btn-primary" id="btn-resume-session">${resumeBtnLabel}</button>
      </div>
    `;
    banner.classList.remove('hidden');

    document.getElementById('btn-resume-session').addEventListener('click', () => {
      state.session = saved;
      state.navFilter = 'ALL';
      startExamUI();
    });

    document.getElementById('btn-discard-session').addEventListener('click', () => {
      clearActiveSession();
      renderResumeBanner();
    });
  }

  function getDrillingQuestions(cat, subtopik, hotsOnly) {
    const pool = cat === 'TWK' ? DATA_DRILLING_TWK : DATA_DRILLING_TIU;
    let filtered = !subtopik || subtopik === 'ALL' ? pool : pool.filter((q) => q.subtopik === subtopik);
    if (hotsOnly) filtered = filtered.filter((q) => q.level === 'hots');
    return filtered;
  }

  function renderDrillingGrid() {
    const container = document.getElementById('drilling-grid-container');
    if (!container) return;
    const cat = state.drillTab === 'TIU' ? 'TIU' : 'TWK';
    const groups = DRILLING_GROUPS[cat] || [];
    const badgeCls = cat === 'TWK' ? 'badge-rose' : 'badge-indigo';
    const totalAllCat = getDrillingQuestions(cat, 'ALL', false).length;
    const totalHotsCat = getDrillingQuestions(cat, 'ALL', true).length;
    const hotsOnly = !!state.drillHotsOnly && totalHotsCat > 0;

    document.querySelectorAll('[data-drill-tab]').forEach((tab) => {
      const isAct = tab.dataset.drillTab === cat;
      tab.classList.toggle('active', isAct);
      tab.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });

    const groupsHtml = groups
      .map((grp) => {
        const cardsHtml = grp.items
          .map((item) => {
            const countAll = getDrillingQuestions(cat, item.subtopik, false).length;
            const countHots = getDrillingQuestions(cat, item.subtopik, true).length;
            const activeCount = hotsOnly ? countHots : countAll;
            const modeKey = hotsOnly ? `drill-hots:${cat}|${item.subtopik}` : `drill:${cat}|${item.subtopik}`;
            return `
              <article class="drilling-card">
                <div>
                  <div class="drilling-card-top">
                    <span class="badge ${badgeCls}">${cat}</span>
                    <span class="mode-meta">${countAll} Soal${countHots ? ` • ${countHots} Sulit/HOTS` : ''}</span>
                  </div>
                  <h4>${escHtml(item.subtopik)}</h4>
                  <p>${escHtml(item.desc)}</p>
                </div>
                <button type="button" class="btn btn-outline btn-block" data-start-mode="${escHtml(modeKey)}" ${activeCount === 0 ? 'disabled' : ''}>Mulai ${hotsOnly ? 'HOTS Sulit' : 'Drilling'} (${activeCount})</button>
              </article>
            `;
          })
          .join('');

        return `
          <div class="drilling-group">
            <div class="drilling-group-head">
              <span class="drilling-group-title">${escHtml(grp.title)}</span>
            </div>
            <div class="drilling-grid">${cardsHtml}</div>
          </div>
        `;
      })
      .join('');

    const totalCat = hotsOnly ? totalHotsCat : totalAllCat;
    const allModeKey = hotsOnly
      ? (cat === 'TWK' ? 'drill-twk-hots' : 'drill-tiu-hots')
      : (cat === 'TWK' ? 'drill-twk-all' : 'drill-tiu-all');
    const studyBtnHtml =
      cat === 'TWK'
        ? '<button type="button" class="btn btn-outline btn-sm-action" id="btn-drill-goto-materi-twk">Baca Materi TWK Dulu →</button>'
        : '';
    const levelFilterHtml = totalHotsCat > 0
      ? `<div class="nav-filter-row" style="margin:0 0 14px;">
          <button type="button" class="chip ${!hotsOnly ? 'active' : ''}" data-app-drill-level="ALL">Semua Level (${totalAllCat})</button>
          <button type="button" class="chip ${hotsOnly ? 'active' : ''}" data-app-drill-level="HOTS">Khusus Soal Sulit / HOTS (${totalHotsCat})</button>
        </div>`
      : '';
    container.innerHTML = `
      ${levelFilterHtml}
      ${groupsHtml}
      <div class="drilling-footer-bar">
        <span>Ingin maraton seluruh bank soal ${hotsOnly ? '<strong>HOTS Sulit ' + cat + '</strong>' : 'drilling <strong>' + cat + '</strong>'} sekaligus (${totalCat} soal)?</span>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${studyBtnHtml}
          <button type="button" class="btn btn-primary btn-sm-action" data-start-mode="${allModeKey}">Drilling ${hotsOnly ? 'HOTS Sulit ' : 'Semua '}${cat} (${totalCat} Soal)</button>
        </div>
      </div>
    `;

    const btnStudyTwk = document.getElementById('btn-drill-goto-materi-twk');
    if (btnStudyTwk) btnStudyTwk.addEventListener('click', () => switchView('materi-twk'));

    container.querySelectorAll('[data-app-drill-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.drillHotsOnly = btn.dataset.appDrillLevel === 'HOTS';
        renderDrillingGrid();
      });
    });

    container.querySelectorAll('[data-start-mode]').forEach((btn) => {
      btn.addEventListener('click', () => startNewSession(btn.dataset.startMode));
    });
  }

  function buildQuestionIdsForMode(mode) {
    const pkg = PACKAGES[state.paket] || PACKAGES.paket1;
    const maybeShuffle = (list) => (state.shuffle ? shuffleArray(list) : list);

    if (mode === 'drill-twk-all') return maybeShuffle(DATA_DRILLING_TWK.map((q) => q.id));
    if (mode === 'drill-twk-hots') return maybeShuffle(DATA_DRILLING_TWK.filter((q) => q.level === 'hots').map((q) => q.id));
    if (mode === 'drill-tiu-all') return maybeShuffle(DATA_DRILLING_TIU.map((q) => q.id));
    if (mode === 'drill-tiu-hots') return maybeShuffle(DATA_DRILLING_TIU.filter((q) => q.level === 'hots').map((q) => q.id));
    if (mode.startsWith('drill-hots:')) {
      const rest = mode.slice(11);
      const sepIdx = rest.indexOf('|');
      const cat = sepIdx >= 0 ? rest.slice(0, sepIdx) : 'TWK';
      const subtopik = sepIdx >= 0 ? rest.slice(sepIdx + 1) : '';
      return maybeShuffle(getDrillingQuestions(cat, subtopik, true).map((q) => q.id));
    }
    if (mode.startsWith('drill:')) {
      const rest = mode.slice(6);
      const sepIdx = rest.indexOf('|');
      const cat = sepIdx >= 0 ? rest.slice(0, sepIdx) : 'TWK';
      const subtopik = sepIdx >= 0 ? rest.slice(sepIdx + 1) : '';
      return maybeShuffle(getDrillingQuestions(cat, subtopik, false).map((q) => q.id));
    }

    if (mode === 'twk') return maybeShuffle(pkg.twk.map((q) => q.id));
    if (mode === 'tiu') return maybeShuffle(pkg.tiu.map((q) => q.id));
    if (mode === 'tkp') return maybeShuffle(pkg.tkp.map((q) => q.id));
    if (mode === 'quick2026') {
      const ids = pkg.quickIds.filter((id) => QUESTION_MAP[id]);
      const twkIds = ids.filter((id) => QUESTION_MAP[id].kategori === 'TWK');
      const tiuIds = ids.filter((id) => QUESTION_MAP[id].kategori === 'TIU');
      const tkpIds = ids.filter((id) => QUESTION_MAP[id].kategori === 'TKP');
      return [...maybeShuffle(twkIds), ...maybeShuffle(tiuIds), ...maybeShuffle(tkpIds)];
    }
    return [
      ...maybeShuffle(pkg.twk.map((q) => q.id)),
      ...maybeShuffle(pkg.tiu.map((q) => q.id)),
      ...maybeShuffle(pkg.tkp.map((q) => q.id))
    ];
  }

  function getModeMeta(mode) {
    if (mode === 'drill-twk-all') {
      return { title: `Drilling Lengkap TWK FR & HOTS (${DATA_DRILLING_TWK.length} Soal)`, minutes: 0, instantExplain: true, noTimer: true };
    }
    if (mode === 'drill-twk-hots') {
      const n = DATA_DRILLING_TWK.filter((q) => q.level === 'hots').length;
      return { title: `Drilling HOTS Sulit TWK (${n} Soal)`, minutes: 0, instantExplain: true, noTimer: true };
    }
    if (mode === 'drill-tiu-all') {
      return { title: `Drilling Lengkap TIU FR & HOTS (${DATA_DRILLING_TIU.length} Soal)`, minutes: 0, instantExplain: true, noTimer: true };
    }
    if (mode === 'drill-tiu-hots') {
      const n = DATA_DRILLING_TIU.filter((q) => q.level === 'hots').length;
      return { title: `Drilling HOTS Sulit TIU (${n} Soal)`, minutes: 0, instantExplain: true, noTimer: true };
    }
    if (mode.startsWith('drill-hots:')) {
      const rest = mode.slice(11);
      const sepIdx = rest.indexOf('|');
      const cat = sepIdx >= 0 ? rest.slice(0, sepIdx) : 'TWK';
      const subtopik = sepIdx >= 0 ? rest.slice(sepIdx + 1) : '';
      const count = getDrillingQuestions(cat, subtopik, true).length;
      return { title: `Drilling HOTS Sulit ${cat}: ${subtopik} (${count} Soal)`, minutes: 0, instantExplain: true, noTimer: true };
    }
    if (mode.startsWith('drill:')) {
      const rest = mode.slice(6);
      const sepIdx = rest.indexOf('|');
      const cat = sepIdx >= 0 ? rest.slice(0, sepIdx) : 'TWK';
      const subtopik = sepIdx >= 0 ? rest.slice(sepIdx + 1) : '';
      const count = getDrillingQuestions(cat, subtopik, false).length;
      return { title: `Drilling ${cat}: ${subtopik} (${count} Soal)`, minutes: 0, instantExplain: true, noTimer: true };
    }

    const pkgTag =
      state.paket === 'paket2'
        ? 'Paket 2 HOTS'
        : state.paket === 'paket3'
          ? 'Paket 3 FR × 2026'
          : state.paket === 'paket4'
            ? 'Paket 4 Prediksi 2026'
            : state.paket === 'paket5'
              ? 'Paket 5 Prediksi Tinggi 2026'
              : state.paket === 'paket6'
                ? 'Paket 6 Model Baru 2026'
                : state.paket === 'paket7'
                  ? 'Paket 7 Pola Campuran'
                  : state.paket === 'paket8'
                    ? 'Paket 8 Dual-Poros 2026'
                    : 'Paket 1';
    const mult = state.disabilitasNetra ? 1.3 : 1;
    const map = {
      full: { title: `Simulasi Full CAT SKD 2026 — ${pkgTag}`, minutes: Math.round(100 * mult), instantExplain: false, noTimer: false },
      twk: { title: `Latihan Subtes TWK — ${pkgTag}`, minutes: 0, instantExplain: true, noTimer: true },
      tiu: { title: `Latihan Subtes TIU — ${pkgTag}`, minutes: 0, instantExplain: true, noTimer: true },
      tkp: { title: `Latihan Subtes TKP — ${pkgTag}`, minutes: 0, instantExplain: true, noTimer: true },
      quick2026: { title: `Latihan Kilat Pembaruan 2026 — ${pkgTag}`, minutes: 0, instantExplain: true, noTimer: true }
    };
    return map[mode] || map.full;
  }

  function startNewSession(mode) {
    const existing = loadActiveSession();
    if (existing && Array.isArray(existing.questionIds) && existing.questionIds.length > 0) {
      const answered = Object.values(existing.answers || {}).filter((v) => v !== null && v !== undefined).length;
      if (answered > 0) {
        const ok = window.confirm(
          `Masih ada sesi ujian yang belum selesai (${existing.title}, ${answered} soal terjawab). Mulai ujian baru dan hapus sesi lama?`
        );
        if (!ok) return;
      }
    }

    stopTimer();
    const meta = getModeMeta(mode);
    const questionIds = buildQuestionIdsForMode(mode);

    state.session = {
      id: `ses-${Date.now()}`,
      mode,
      paket: state.paket,
      participantName: state.participantName,
      shuffled: state.shuffle,
      title: meta.title,
      jalur: state.jalur,
      instantExplain: meta.instantExplain,
      noTimer: !!meta.noTimer,
      questionIds,
      currentIndex: 0,
      answers: {},
      ragu: {},
      showExplain: {},
      catTimeSpent: { TWK: 0, TIU: 0, TKP: 0 },
      elapsedSeconds: 0,
      totalSeconds: meta.noTimer ? 0 : meta.minutes * 60,
      remainingSeconds: meta.noTimer ? 0 : meta.minutes * 60,
      startedAt: new Date().toISOString()
    };
    state.navFilter = 'ALL';
    saveActiveSession();
    startExamUI();
  }

  // ==================== EXAM ENGINE ====================
  function stopTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function updateTimerDisplay() {
    const el = document.getElementById('exam-timer');
    if (!state.session || !el) return;
    if (isSessionNoTimer(state.session)) {
      el.textContent = 'Tanpa Timer';
      el.classList.remove('warn', 'danger');
      el.classList.add('no-timer');
      return;
    }
    el.classList.remove('no-timer');
    const sec = state.session.remainingSeconds;
    el.textContent = formatTime(sec);
    el.classList.toggle('warn', sec <= 600 && sec > 180);
    el.classList.toggle('danger', sec <= 180);
  }

  function syncTimerDelta() {
    if (!state.session || state.currentView !== 'exam') return;
    const now = Date.now();
    const elapsedSec = Math.floor((now - state.lastTickMs) / 1000);
    if (elapsedSec <= 0) return;

    const s = state.session;
    if (!s.catTimeSpent || typeof s.catTimeSpent !== 'object') {
      s.catTimeSpent = { TWK: 0, TIU: 0, TKP: 0 };
    }
    const curQ = getCurrentQuestion();

    if (isSessionNoTimer(s)) {
      if (curQ && curQ.kategori) {
        s.catTimeSpent[curQ.kategori] = (s.catTimeSpent[curQ.kategori] || 0) + elapsedSec;
      }
      s.elapsedSeconds = (s.elapsedSeconds || 0) + elapsedSec;
      state.lastTickMs += elapsedSec * 1000;
      saveActiveSession();
      return;
    }

    const activeDelta = Math.min(elapsedSec, s.remainingSeconds);
    if (curQ && curQ.kategori && activeDelta > 0) {
      s.catTimeSpent[curQ.kategori] = (s.catTimeSpent[curQ.kategori] || 0) + activeDelta;
    }

    state.lastTickMs += elapsedSec * 1000;
    s.remainingSeconds = Math.max(0, s.remainingSeconds - elapsedSec);
    updateTimerDisplay();
    saveActiveSession();

    if (s.remainingSeconds <= 0) {
      stopTimer();
      finishExam(true);
    }
  }

  function startTimer() {
    stopTimer();
    updateTimerDisplay();
    state.lastTickMs = Date.now();
    state.timerId = setInterval(syncTimerDelta, 1000);
  }

  function startExamUI() {
    const s = state.session;
    if (!s || !Array.isArray(s.questionIds) || s.questionIds.length === 0) return;
    if (typeof s.currentIndex !== 'number' || s.currentIndex < 0 || s.currentIndex >= s.questionIds.length) {
      s.currentIndex = 0;
    }
    if (!isSessionNoTimer(s) && s.remainingSeconds <= 0) {
      finishExam(true);
      return;
    }
    const jalurInfo = REGULASI_2026.jalur[s.jalur] || REGULASI_2026.jalur.umum;
    const namePrefix = s.participantName ? `${s.participantName} • ` : '';
    const modeSuffix = isSessionNoTimer(s)
      ? ' • Latihan Tanpa Timer'
      : s.instantExplain
        ? ' • Mode Belajar'
        : '';
    document.getElementById('exam-title').textContent = s.title;
    document.getElementById('exam-subtitle').textContent =
      `${namePrefix}Jalur ${jalurInfo.label}${s.shuffled ? ' • Soal Diacak' : ''}${modeSuffix}`;
    document.getElementById('exam-total-count').textContent = String(s.questionIds.length);
    const finishBtn = document.getElementById('btn-finish-exam');
    if (finishBtn) finishBtn.textContent = isSessionNoTimer(s) ? 'Selesai Latihan' : 'Selesai Ujian';

    const navPanel = document.getElementById('navigator-panel');
    if (navPanel) navPanel.classList.add('mobile-collapsed');
    const btnNavMob = document.getElementById('btn-toggle-nav-mobile');
    if (btnNavMob) btnNavMob.textContent = 'Daftar Soal';

    switchView('exam');
    try {
      if (window.history && window.history.pushState) {
        window.history.pushState({ skdExamGuard: true }, '');
      }
    } catch {
      // ignore
    }
    renderCurrentQuestion();
    renderNavigator();
    startTimer();
  }

  function getCurrentQuestion() {
    const s = state.session;
    const qId = s.questionIds[s.currentIndex];
    return QUESTION_MAP[qId];
  }

  function renderCurrentQuestion() {
    const s = state.session;
    const q = getCurrentQuestion();
    if (!q) return;

    const total = s.questionIds.length;
    const idx = s.currentIndex;
    const selected = s.answers[q.id];
    const isRagu = !!s.ragu[q.id];

    document.getElementById('q-number-badge').textContent = `Soal No. ${idx + 1} dari ${total}`;
    const catBadge = document.getElementById('q-cat-badge');
    catBadge.textContent = q.kategori;
    catBadge.className = `badge ${catBadgeClass(q.kategori)}`;
    const subtopicBadge = document.getElementById('q-subtopic-badge');
    subtopicBadge.textContent = q.level === 'hots' ? `${q.subtopik} • HOTS Sulit` : q.subtopik;
    subtopicBadge.classList.toggle('hidden', !s.instantExplain && q.level !== 'hots');

    document.getElementById('q-flag-status').classList.toggle('hidden', !isRagu);
    const btnRagu = document.getElementById('btn-ragu');
    btnRagu.classList.toggle('active', isRagu);
    btnRagu.textContent = isRagu ? 'Hapus Tanda Ragu' : 'Tandai Ragu-Ragu';

    document.getElementById('q-text').innerHTML = formatRichInline(q.soal);

    const visualEl = document.getElementById('q-visual');
    visualEl.innerHTML = q.visual ? Figural.renderPromptVisual(q.visual) : '';

    const optionsEl = document.getElementById('q-options');
    const isVisualOptions = Array.isArray(q.opsiVisual);
    optionsEl.className = isVisualOptions ? 'options-list options-visual-grid' : 'options-list';

    optionsEl.innerHTML = q.opsi
      .map((label, i) => {
        const isSel = selected === i;
        if (isVisualOptions) {
          return `
            <button type="button" class="option-item option-visual-card ${isSel ? 'selected' : ''}" data-opt-index="${i}">
              <div style="display:flex;align-items:center;gap:6px;">
                <span class="opt-radio"></span>
                <span class="opt-letter">${LETTERS[i]}.</span>
              </div>
              <div>${Figural.renderCellSvg(q.opsiVisual[i], 88)}</div>
            </button>
          `;
        }
        return `
          <button type="button" class="option-item ${isSel ? 'selected' : ''}" data-opt-index="${i}">
            <span class="opt-radio"></span>
            <span class="opt-letter">${LETTERS[i]}.</span>
            <span class="opt-text">${formatRichInline(label)}</span>
          </button>
        `;
      })
      .join('');

    optionsEl.querySelectorAll('.option-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const optIndex = Number(btn.dataset.optIndex);
        s.answers[q.id] = optIndex;
        saveActiveSession();
        renderCurrentQuestion();
        renderNavigator();
      });
    });

    const explainBtn = document.getElementById('btn-toggle-explain');
    const explainBox = document.getElementById('q-instant-explain');
    if (s.instantExplain) {
      explainBtn.classList.remove('hidden');
      const open = !!s.showExplain[q.id];
      explainBtn.textContent = open ? 'Sembunyikan Pembahasan' : 'Lihat Pembahasan';
      if (open) {
        let keyLine = '';
        if (q.kategori === 'TKP') {
          const maxIdx = q.bobot.indexOf(5);
          keyLine = `<strong>Jawaban Skor 5: ${LETTERS[maxIdx]}</strong> (Urutan bobot A–E: ${q.bobot.join(', ')})`;
        } else {
          keyLine = `<strong>Kunci Jawaban: ${LETTERS[q.kunci]}</strong>`;
        }
        explainBox.innerHTML = `${keyLine}<br>${formatRichInline(q.pembahasan)}`;
        explainBox.classList.remove('hidden');
      } else {
        explainBox.classList.add('hidden');
      }
    } else {
      explainBtn.classList.add('hidden');
      explainBox.classList.add('hidden');
    }

    document.getElementById('btn-prev').disabled = idx === 0;
    document.getElementById('btn-clear').disabled = selected === undefined || selected === null;
    const nextBtn = document.getElementById('btn-save-next');
    nextBtn.textContent =
      idx === total - 1
        ? isSessionNoTimer(s)
          ? 'Simpan & Selesai Latihan'
          : 'Simpan & Selesai Ujian'
        : 'Simpan dan Lanjutkan';

    const answeredCount = Object.values(s.answers).filter((v) => v !== null && v !== undefined).length;
    document.getElementById('exam-answered-count').textContent = String(answeredCount);
    const unansEl = document.getElementById('exam-unanswered-count');
    if (unansEl) unansEl.textContent = String(Math.max(0, total - answeredCount));
  }

  function renderNavigator() {
    const s = state.session;
    if (!s) return;

    const total = s.questionIds.length;
    const answeredTotal = s.questionIds.filter((id) => s.answers[id] !== undefined && s.answers[id] !== null).length;
    const emptyTotal = total - answeredTotal;
    const raguTotal = s.questionIds.filter((id) => !!s.ragu[id]).length;
    document.getElementById('nav-summary-mini').textContent = `${answeredTotal} isi • ${emptyTotal} kosong • ${raguTotal} ragu`;

    const availableCats = ['TWK', 'TIU', 'TKP'].filter((cat) =>
      s.questionIds.some((id) => QUESTION_MAP[id] && QUESTION_MAP[id].kategori === cat)
    );
    const navChips = [{ key: 'ALL', label: `Semua (${total})` }];
    if (availableCats.length > 1) {
      availableCats.forEach((cat) => {
        const cnt = s.questionIds.filter((id) => QUESTION_MAP[id] && QUESTION_MAP[id].kategori === cat).length;
        navChips.push({ key: cat, label: `${cat} (${cnt})` });
      });
    }
    navChips.push({ key: 'EMPTY', label: `Kosong (${emptyTotal})` });
    navChips.push({ key: 'RAGU', label: `Ragu (${raguTotal})` });

    if (!navChips.some((c) => c.key === state.navFilter)) {
      state.navFilter = 'ALL';
    }

    const filterRow = document.getElementById('nav-filter-row');
    filterRow.innerHTML = navChips
      .map(
        (c) =>
          `<button type="button" class="chip ${state.navFilter === c.key ? 'active' : ''}" data-nav-filter="${c.key}">${c.label}</button>`
      )
      .join('');

    const grid = document.getElementById('question-grid');
    const items = [];
    s.questionIds.forEach((id, idx) => {
      const q = QUESTION_MAP[id];
      if (!q) return;
      const isAns = s.answers[id] !== undefined && s.answers[id] !== null;
      const isRagu = !!s.ragu[id];
      if (state.navFilter === 'RAGU' && !isRagu) return;
      if (state.navFilter === 'EMPTY' && isAns) return;
      if (['TWK', 'TIU', 'TKP'].includes(state.navFilter) && q.kategori !== state.navFilter) return;

      const isCur = idx === s.currentIndex;
      let cls = 'q-grid-btn';
      if (isRagu) cls += ' ragu';
      else if (isAns) cls += ' answered';
      if (isCur) cls += ' current';

      items.push(`<button type="button" class="${cls}" data-jump-idx="${idx}">${idx + 1}</button>`);
    });

    grid.innerHTML = items.length
      ? items.join('')
      : '<div style="grid-column: 1 / -1; font-size: 13px; color: #64748b; padding: 8px 0;">Tidak ada soal pada filter ini.</div>';

    const curBtn = grid.querySelector('.q-grid-btn.current');
    if (curBtn && curBtn.scrollIntoView) {
      curBtn.scrollIntoView({ block: 'nearest' });
    }

    grid.querySelectorAll('.q-grid-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        s.currentIndex = Number(btn.dataset.jumpIdx);
        saveActiveSession();
        renderCurrentQuestion();
        renderNavigator();
        const navPanel = document.getElementById('navigator-panel');
        if (navPanel && window.innerWidth <= 980) {
          navPanel.classList.add('mobile-collapsed');
          const btnNavMob = document.getElementById('btn-toggle-nav-mobile');
          if (btnNavMob) btnNavMob.textContent = 'Daftar Soal';
        }
      });
    });
  }

  function openFinishModal() {
    const s = state.session;
    if (!s) return;
    const total = s.questionIds.length;
    const answered = s.questionIds.filter((id) => s.answers[id] !== undefined && s.answers[id] !== null).length;
    const ragu = s.questionIds.filter((id) => !!s.ragu[id]).length;
    const empty = total - answered;

    const noTimer = isSessionNoTimer(s);
    document.getElementById('modal-title').textContent = noTimer
      ? 'Akhiri & Lihat Hasil Latihan?'
      : 'Akhiri & Selesaikan Ujian?';
    document.getElementById('modal-desc').textContent = noTimer
      ? `Anda telah menjawab ${answered} dari ${total} soal (${empty} belum dijawab, ${ragu} ditandai ragu-ragu). Mode latihan ini tanpa batas waktu. Yakin ingin mengakhiri latihan sekarang?`
      : `Anda telah menjawab ${answered} dari ${total} soal (${empty} belum dijawab, ${ragu} ditandai ragu-ragu). Sisa waktu ${formatTime(s.remainingSeconds)}. Yakin ingin mengakhiri ujian sekarang?`;
    document.getElementById('modal-cancel').textContent = noTimer ? 'Lanjutkan Latihan' : 'Lanjutkan Ujian';
    document.getElementById('modal-confirm').textContent = noTimer ? 'Ya, Selesai Latihan' : 'Ya, Selesai Ujian';
    document.getElementById('confirm-modal').classList.remove('hidden');
  }

  function closeFinishModal() {
    document.getElementById('confirm-modal').classList.add('hidden');
  }

  // ==================== SCORING & RESULT ====================
  function evaluateSession(s, isTimeout) {
    const scores = { TWK: 0, TIU: 0, TKP: 0 };
    const maxScores = { TWK: 0, TIU: 0, TKP: 0 };
    const counts = { TWK: 0, TIU: 0, TKP: 0 };
    const correctCounts = { TWK: 0, TIU: 0 };
    const subtopics = {};

    s.questionIds.forEach((id) => {
      const q = QUESTION_MAP[id];
      if (!q) return;
      const ans = s.answers[id];
      const hasAns = ans !== undefined && ans !== null;

      counts[q.kategori] += 1;
      maxScores[q.kategori] += 5;

      let pts = 0;
      if (q.kategori === 'TKP') {
        pts = hasAns ? (q.bobot[ans] || 0) : 0;
      } else {
        const ok = hasAns && ans === q.kunci;
        pts = ok ? 5 : 0;
        if (ok) correctCounts[q.kategori] += 1;
      }
      scores[q.kategori] += pts;

      const key = `${q.kategori} • ${q.subtopik}`;
      if (!subtopics[key]) {
        subtopics[key] = { label: key, kategori: q.kategori, earned: 0, max: 0, totalQ: 0 };
      }
      subtopics[key].earned += pts;
      subtopics[key].max += 5;
      subtopics[key].totalQ += 1;
    });

    const totalScore = scores.TWK + scores.TIU + scores.TKP;
    const totalMax = maxScores.TWK + maxScores.TIU + maxScores.TKP;
    const jalurInfo = REGULASI_2026.jalur[s.jalur] || REGULASI_2026.jalur.umum;
    const pg = jalurInfo.passingGrade;

    let passed = null;
    let passNotes = [];

    if (s.mode === 'full') {
      if (s.jalur === 'umum') {
        const okTwk = scores.TWK >= pg.twk;
        const okTiu = scores.TIU >= pg.tiu;
        const okTkp = scores.TKP >= pg.tkp;
        passed = okTwk && okTiu && okTkp;
        passNotes = [
          `TWK: ${scores.TWK} / min ${pg.twk} (${okTwk ? 'Memenuhi' : 'Kurang'})`,
          `TIU: ${scores.TIU} / min ${pg.tiu} (${okTiu ? 'Memenuhi' : 'Kurang'})`,
          `TKP: ${scores.TKP} / min ${pg.tkp} (${okTkp ? 'Memenuhi' : 'Kurang'})`
        ];
      } else {
        const okTotal = totalScore >= pg.total;
        const okTiu = scores.TIU >= pg.tiu;
        passed = okTotal && okTiu;
        passNotes = [
          `Total Kumulatif: ${totalScore} / min ${pg.total} (${okTotal ? 'Memenuhi' : 'Kurang'})`,
          `TIU: ${scores.TIU} / min ${pg.tiu} (${okTiu ? 'Memenuhi' : 'Kurang'})`
        ];
      }
    }

    const durationUsed = isSessionNoTimer(s)
      ? Math.max(0, s.elapsedSeconds || (s.totalSeconds > 0 ? s.totalSeconds - s.remainingSeconds : 0))
      : Math.max(0, s.totalSeconds - s.remainingSeconds);

    return {
      id: s.id,
      finishedAt: new Date().toISOString(),
      isTimeout: !!isTimeout,
      noTimer: isSessionNoTimer(s),
      mode: s.mode,
      paket: s.paket || 'paket1',
      participantName: s.participantName || '',
      title: s.title,
      jalur: s.jalur,
      jalurLabel: jalurInfo.label,
      questionIds: s.questionIds,
      answers: s.answers,
      scores,
      maxScores,
      counts,
      correctCounts,
      totalScore,
      totalMax,
      passed,
      passNotes,
      durationUsed,
      catTimeSpent: s.catTimeSpent || { TWK: 0, TIU: 0, TKP: 0 },
      subtopics: Object.values(subtopics)
    };
  }

  function buildResultSummaryText(res) {
    const dt = new Date(res.finishedAt).toLocaleString('id-ID');
    const statusLine =
      res.mode === 'full'
        ? res.passed
          ? 'MEMENUHI AMBANG BATAS (LULUS PG)'
          : 'BELUM MEMENUHI AMBANG BATAS'
        : 'SELESAI (MODE LATIHAN)';

    const lines = [
      '=== HASIL TRYOUT CAT SKD CPNS 2026 ===',
      `Peserta : ${res.participantName || '-'}`,
      `Paket   : ${res.title}`,
      `Jalur   : ${res.jalurLabel}`,
      `Tanggal : ${dt}`,
      `Durasi  : ${formatTime(res.durationUsed)}`,
      `Status  : ${statusLine}`,
      '',
      `TOTAL   : ${res.totalScore} / ${res.totalMax}`
    ];

    if (res.maxScores.TWK > 0) lines.push(`TWK     : ${res.scores.TWK} / ${res.maxScores.TWK} (Benar ${res.correctCounts.TWK}/${res.counts.TWK})`);
    if (res.maxScores.TIU > 0) lines.push(`TIU     : ${res.scores.TIU} / ${res.maxScores.TIU} (Benar ${res.correctCounts.TIU}/${res.counts.TIU})`);
    if (res.maxScores.TKP > 0) lines.push(`TKP     : ${res.scores.TKP} / ${res.maxScores.TKP}`);

    if (res.passNotes && res.passNotes.length) {
      lines.push('', 'Rincian Passing Grade (KepmenPANRB No. 674/2026):');
      res.passNotes.forEach((n) => lines.push(`- ${n}`));
    }

    lines.push('', 'Capaian per Subtopik:');
    res.subtopics.forEach((st) => {
      const pct = st.max ? Math.round((st.earned / st.max) * 100) : 0;
      lines.push(`- ${st.label}: ${st.earned}/${st.max} (${pct}%)`);
    });

    return lines.join('\n');
  }

  function copyResultSummary(res) {
    const text = buildResultSummaryText(res);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast('Ringkasan skor berhasil disalin ke clipboard!'),
        () => window.prompt('Salin ringkasan skor di bawah ini:', text)
      );
    } else {
      window.prompt('Salin ringkasan skor di bawah ini:', text);
    }
  }

  function downloadResultTxt(res) {
    const text = buildResultSummaryText(res);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeName = (res.participantName || 'peserta').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    a.download = `hasil-skd-2026-${safeName}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('File hasil tryout (.txt) berhasil diunduh.');
  }

  function finishExam(isTimeout) {
    closeFinishModal();
    stopTimer();
    const s = state.session;
    if (!s) return;

    const result = evaluateSession(s, isTimeout);
    state.activeResult = result;
    state.session = null;
    state.reviewFilter = 'ALL';
    clearActiveSession();

    const history = loadHistory();
    history.unshift(result);
    const savedOk = saveHistory(history);

    renderResultView();
    switchView('result');
    if (!savedOk) {
      showToast('Penyimpanan browser penuh/diblokir. Klik "Unduh (.txt)" atau "Salin Ringkasan" agar hasil Anda tidak hilang!');
    }
  }

  function renderResultView() {
    const res = state.activeResult;
    const container = document.getElementById('result-container');
    if (!res) {
      container.innerHTML = '<div class="card"><p>Belum ada hasil ujian.</p></div>';
      return;
    }

    let heroClass = 'practice';
    let statusTitle = `Selesai: ${res.title}`;
    let statusDesc = `Waktu pengerjaan ${formatTime(res.durationUsed)}.`;

    if (res.mode === 'full') {
      heroClass = res.passed ? 'pass' : 'fail';
      statusTitle = res.passed
        ? 'MEMENUHI AMBANG BATAS SKD 2026'
        : 'BELUM MEMENUHI AMBANG BATAS SKD 2026';
      statusDesc = `Jalur ${res.jalurLabel} (${REGULASI_2026.nama}) • ${res.passNotes.join(' | ')}`;
    }
    if (res.participantName) {
      statusDesc = `Peserta: ${res.participantName} • ${statusDesc}`;
    }
    if (res.isTimeout) {
      statusDesc = `Waktu habis (auto-submit). ${statusDesc}`;
    }

    const pg = (REGULASI_2026.jalur[res.jalur] || REGULASI_2026.jalur.umum).passingGrade;

    const renderKpi = (label, score, max, pgVal, extra) => {
      if (max === 0) return '';
      const pct = Math.min(100, Math.round((score / max) * 100));
      const ok = pgVal ? score >= pgVal : true;
      return `
        <div class="kpi-card">
          <div class="kpi-label">${label}</div>
          <div class="kpi-val">${score} <span style="font-size:15px;font-weight:600;color:#64748b">/ ${max}</span></div>
          <div class="kpi-sub">${extra}${pgVal ? ` • PG: ${pgVal}` : ''}</div>
          <div class="progress-track">
            <div class="progress-fill ${pgVal ? (ok ? 'ok' : 'bad') : ''}" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    };

    const subtopicHtml = res.subtopics
      .map((st) => {
        const pct = st.max ? Math.round((st.earned / st.max) * 100) : 0;
        const barCls = pct >= 70 ? 'ok' : pct < 50 ? 'bad' : '';
        return `
          <div class="subtopic-row">
            <div class="subtopic-row-top">
              <span>${escHtml(st.label)}</span>
              <span>${st.earned} / ${st.max} (${pct}%)</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill ${barCls}" style="width:${pct}%"></div>
            </div>
          </div>
        `;
      })
      .join('');

    const activeCats = ['TWK', 'TIU', 'TKP'].filter((cat) => (res.counts[cat] || 0) > 0);
    const totalCount = res.questionIds.length;
    let emptyCount = 0;
    let wrongCount = 0;
    res.questionIds.forEach((id) => {
      const q = QUESTION_MAP[id];
      if (!q) return;
      const ans = res.answers[id];
      const hasAns = ans !== undefined && ans !== null;
      if (!hasAns) emptyCount += 1;
      if (q.kategori === 'TKP') {
        if ((hasAns ? q.bobot[ans] || 0 : 0) < 5) wrongCount += 1;
      } else if (!hasAns || ans !== q.kunci) {
        wrongCount += 1;
      }
    });

    const revChips = [
      { key: 'ALL', label: `Semua (${totalCount})` },
      { key: 'WRONG', label: `Perlu Evaluasi (${wrongCount})` },
      { key: 'EMPTY', label: `Kosong (${emptyCount})` }
    ];
    if (activeCats.length > 1) {
      activeCats.forEach((cat) => {
        revChips.push({ key: cat, label: `${cat} (${res.counts[cat]})` });
      });
    }
    if (!revChips.some((c) => c.key === state.reviewFilter)) {
      state.reviewFilter = 'ALL';
    }
    const reviewFilterHtml = revChips
      .map(
        (c) =>
          `<button type="button" class="chip ${state.reviewFilter === c.key ? 'active' : ''}" data-rev-filter="${c.key}">${c.label}</button>`
      )
      .join('');

    const answeredTotal = totalCount - emptyCount;
    const accuracyPct = res.totalMax ? Math.round((res.totalScore / res.totalMax) * 100) : 0;
    const showTotalCard = activeCats.length > 1;
    const singleStatCard =
      activeCats.length === 1
        ? `
        <div class="kpi-card">
          <div class="kpi-label">KETUNTASAN &amp; WAKTU</div>
          <div class="kpi-val">${accuracyPct}%</div>
          <div class="kpi-sub">Terjawab ${answeredTotal}/${totalCount} • Durasi ${formatTime(res.durationUsed)}</div>
          <div class="progress-track">
            <div class="progress-fill ${accuracyPct >= 65 ? 'ok' : ''}" style="width:${accuracyPct}%"></div>
          </div>
        </div>
      `
        : '';

    const catTargets = { TWK: 36, TIU: 60, TKP: 52 };
    const catTimeObj = res.catTimeSpent || {};
    const timeCardsHtml = activeCats
      .map((cat) => {
        const sec = catTimeObj[cat] || 0;
        const nQ = res.counts[cat] || 1;
        const avg = sec > 0 ? Math.round(sec / nQ) : 0;
        const paceNote =
          sec === 0
            ? 'Belum tercatat (ujian diselesaikan cepat)'
            : avg <= catTargets[cat]
              ? `Kecepatan baik (target ≤ ${catTargets[cat]} dtk/soal)`
              : `Cukup lambat (target ideal ≤ ${catTargets[cat]} dtk/soal)`;
        return `
          <div class="time-eval-item">
            <strong>${cat}: ${formatTime(sec)}</strong>
            <small>Rata-rata ${avg} detik/soal (${nQ} soal) • ${paceNote}</small>
          </div>
        `;
      })
      .join('');
    const timeEvalCardHtml = activeCats.length
      ? `
        <div class="card">
          <h3 style="margin-top:0;">Evaluasi Manajemen Waktu per Subtes</h3>
          <div class="time-eval-grid">${timeCardsHtml}</div>
        </div>
      `
      : '';

    container.innerHTML = `
      <div class="result-hero ${heroClass}">
        <div>
          <h2 style="margin:0 0 6px;">${escHtml(statusTitle)}</h2>
          <p style="margin:0;opacity:0.95;font-size:14px;">${escHtml(statusDesc)}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a href="progres.html?tab=skd" class="btn btn-outline" style="background:#fff;color:#0f172a;">Lihat Progres &amp; Nilai</a>
          <a href="kalkulator.html" class="btn btn-outline" style="background:#fff;color:#0f172a;">Hitung SKD + SKB</a>
          <button class="btn btn-outline" style="background:#fff;color:#0f172a;" id="btn-copy-result">Salin Ringkasan</button>
          <button class="btn btn-outline" style="background:#fff;color:#0f172a;" id="btn-download-result">Unduh (.txt)</button>
          <button class="btn btn-outline" style="background:rgba(255,255,255,0.16);color:#fff;border-color:rgba(255,255,255,0.4);" id="btn-back-home">Beranda</button>
        </div>
      </div>

      <div class="kpi-grid">
        ${showTotalCard ? renderKpi('TOTAL SKOR', res.totalScore, res.totalMax, res.mode === 'full' ? pg.total : null, `Durasi: ${formatTime(res.durationUsed)}`) : ''}
        ${renderKpi('TWK', res.scores.TWK, res.maxScores.TWK, res.mode === 'full' ? pg.twk : null, `Benar ${res.correctCounts.TWK}/${res.counts.TWK}`)}
        ${renderKpi('TIU', res.scores.TIU, res.maxScores.TIU, res.mode === 'full' ? pg.tiu : null, `Benar ${res.correctCounts.TIU}/${res.counts.TIU}`)}
        ${renderKpi('TKP', res.scores.TKP, res.maxScores.TKP, res.mode === 'full' ? pg.tkp : null, `${res.counts.TKP} soal (bobot 1–5)`)}
        ${singleStatCard}
      </div>

      ${timeEvalCardHtml}

      <div class="card">
        <h3 style="margin-top:0;">Analisis Capaian per Subtopik Kisi-Kisi 2026</h3>
        <div class="subtopic-grid">${subtopicHtml}</div>
      </div>

      <div class="card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px;">
          <h3 style="margin:0;">Pembahasan & Review Jawaban</h3>
          <div class="nav-filter-row" id="review-filter-row" style="margin:0;">${reviewFilterHtml}</div>
        </div>
        <div id="review-list"></div>
      </div>
    `;

    document.getElementById('btn-copy-result').addEventListener('click', () => copyResultSummary(res));
    document.getElementById('btn-download-result').addEventListener('click', () => downloadResultTxt(res));
    document.getElementById('btn-back-home').addEventListener('click', () => switchView('home'));
    document.getElementById('review-filter-row').querySelectorAll('.chip').forEach((ch) => {
      ch.addEventListener('click', () => {
        state.reviewFilter = ch.dataset.revFilter;
        renderResultView();
      });
    });

    renderReviewList(res);
  }

  function renderReviewList(res) {
    const listEl = document.getElementById('review-list');
    const items = [];

    res.questionIds.forEach((id, idx) => {
      const q = QUESTION_MAP[id];
      if (!q) return;
      const ans = res.answers[id];
      const hasAns = ans !== undefined && ans !== null;

      let needsEval = false;
      let scoreTag = '';
      if (q.kategori === 'TKP') {
        const pts = hasAns ? (q.bobot[ans] || 0) : 0;
        needsEval = pts < 5;
        scoreTag = hasAns ? `Skor Anda: ${pts}/5` : 'Tidak Dijawab (0/5)';
      } else {
        const ok = hasAns && ans === q.kunci;
        needsEval = !ok;
        scoreTag = ok ? 'Benar (+5)' : hasAns ? 'Salah (0)' : 'Kosong (0)';
      }

      if (state.reviewFilter === 'WRONG' && !needsEval) return;
      if (state.reviewFilter === 'EMPTY' && hasAns) return;
      if (['TWK', 'TIU', 'TKP'].includes(state.reviewFilter) && q.kategori !== state.reviewFilter) return;

      const isVisual = Array.isArray(q.opsiVisual);
      const bestTkpIdx = q.kategori === 'TKP' ? q.bobot.indexOf(5) : q.kunci;

      const optsHtml = q.opsi
        .map((label, i) => {
          const isBest = i === bestTkpIdx;
          const isUser = hasAns && ans === i;
          let cls = 'review-opt';
          if (isBest) cls += ' is-correct';
          else if (isUser && (q.kategori !== 'TKP' || q.bobot[i] < 4)) cls += ' is-user-wrong';

          const rightBadge =
            q.kategori === 'TKP'
              ? `<span><strong>Bobot ${q.bobot[i]}</strong>${isUser ? ' • Pilihan Anda' : ''}</span>`
              : `<span>${isBest ? 'Kunci' : ''}${isBest && isUser ? ' & ' : ''}${isUser ? 'Pilihan Anda' : ''}</span>`;

          const body = isVisual
            ? `<div style="display:flex;align-items:center;gap:10px;"><strong>${LETTERS[i]}.</strong>${Figural.renderCellSvg(q.opsiVisual[i], 64)}</div>`
            : `<span><strong>${LETTERS[i]}.</strong> ${formatRichInline(label)}</span>`;

          return `<div class="${cls}">${body}${rightBadge}</div>`;
        })
        .join('');

      const issueTitle = encodeURIComponent(`[Koreksi Soal] ${q.id} (${q.kategori} - ${q.subtopik})`);
      const issueBody = encodeURIComponent(
        `ID Soal: ${q.id}\nKategori/Subtopik: ${q.kategori} / ${q.subtopik}\nCuplikan Soal: ${String(q.soal || '').replace(/<\/?(i|em)>/gi, '').slice(0, 140)}...\n\nJelaskan kendala atau usul perbaikan (typo/hitungan/kunci/bobot):`
      );
      const reportUrl = `https://github.com/Kurniadinur/tryoutskdskb/issues/new?title=${issueTitle}&body=${issueBody}`;

      items.push(`
        <article class="review-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <div>
              <strong>No. ${idx + 1}</strong>
              <span class="badge ${catBadgeClass(q.kategori)}" style="margin:0 6px;">${q.kategori}</span>
              <span style="font-size:13px;color:#475569;font-weight:600;">${escHtml(q.subtopik)}</span>
            </div>
            <span class="badge ${needsEval ? 'badge-amber' : 'badge-emerald'}">${scoreTag}</span>
          </div>
          <div style="white-space:pre-line;margin-bottom:12px;">${formatRichInline(q.soal)}</div>
          ${q.visual ? `<div style="margin-bottom:12px;">${Figural.renderPromptVisual(q.visual)}</div>` : ''}
          <div>${optsHtml}</div>
          <div class="review-explain"><strong>Pembahasan:</strong> ${formatRichInline(q.pembahasan)}</div>
          <div class="review-card-meta-foot">
            <span>Kode Soal: <code>${escHtml(q.id)}</code></span>
            <a class="report-q-link" href="${reportUrl}" target="_blank" rel="noopener noreferrer">Laporkan / Usul Koreksi →</a>
          </div>
        </article>
      `);
    });

    listEl.innerHTML = items.length
      ? items.join('')
      : '<p style="color:#64748b;">Tidak ada soal pada filter yang dipilih.</p>';
  }

  // ==================== KISI-KISI & HISTORY ====================
  function renderKisiView() {
    const container = document.getElementById('kisi-container');
    const reg = REGULASI_2026;

    const subtesHtml = reg.subtes
      .map((st) => {
        const materiHtml = st.materi
          .map(
            (m) => `
          <div class="kisi-item">
            <h4>
              <span>${escHtml(m.nama)}</span>
              ${m.baru ? '<span class="tag-new">Pembaruan 2026</span>' : ''}
            </h4>
            <p>${escHtml(m.ket)}</p>
          </div>
        `
          )
          .join('');

        return `
          <div class="card" style="margin-bottom:0;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <span class="badge ${catBadgeClass(st.kode)}">${st.kode}</span>
              <span style="font-size:13px;font-weight:700;color:#475569;">${st.jumlahSoal} Soal • PG Umum: ${st.passingGradeUmum}</span>
            </div>
            <h3 style="margin:0 0 6px;">${escHtml(st.nama)}</h3>
            <p style="font-size:13.5px;color:#475569;margin:0 0 14px;">${escHtml(st.tujuan)}</p>
            ${materiHtml}
          </div>
        `;
      })
      .join('');

    container.innerHTML = `
      <div class="card">
        <span class="badge badge-blue">${escHtml(reg.nama)} (${escHtml(reg.tanggal)})</span>
        <h2 style="margin:10px 0 6px;">Kisi-Kisi & Nilai Ambang Batas Resmi SKD CPNS 2026</h2>
        <p style="color:#475569;margin-top:0;">${escHtml(reg.tentang)}. Total <strong>110 butir soal</strong> dikerjakan dalam <strong>100 menit</strong> (130 menit untuk disabilitas sensorik netra) dengan skor maksimal <strong>550</strong>.</p>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Jalur Formasi</th>
                <th>TWK (30 Soal)</th>
                <th>TIU (35 Soal)</th>
                <th>TKP (45 Soal)</th>
                <th>Total Kumulatif Minimal</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Kebutuhan Umum</strong></td>
                <td>≥ 65 (Benar +5, Salah 0)</td>
                <td>≥ 80 (Benar +5, Salah 0)</td>
                <td>≥ 166 (Skala 1–5, Kosong 0)</td>
                <td>Memenuhi ketiga PG subtes</td>
              </tr>
              <tr>
                <td><strong>Cum Laude & Diaspora</strong></td>
                <td>Mengikuti kumulatif</td>
                <td>≥ 85</td>
                <td>Mengikuti kumulatif</td>
                <td><strong>≥ 311</strong></td>
              </tr>
              <tr>
                <td><strong>Disabilitas & Putra/Putri Papua</strong></td>
                <td>Mengikuti kumulatif</td>
                <td>≥ 60</td>
                <td>Mengikuti kumulatif</td>
                <td><strong>≥ 286</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="kisi-grid">${subtesHtml}</div>

      <div class="card" style="margin-top:20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <div>
          <strong>Siap menguji pemahaman kisi-kisi 2026?</strong>
          <div style="font-size:13.5px;color:#475569;">Pilih Paket 1 atau Paket 2 HOTS di halaman Beranda untuk memulai simulasi CAT.</div>
        </div>
        <button class="btn btn-primary" id="btn-kisi-home">Pilih Paket Tryout →</button>
      </div>
    `;

    const btnKisiHome = document.getElementById('btn-kisi-home');
    if (btnKisiHome) btnKisiHome.addEventListener('click', () => switchView('home'));
  }

  function renderMateriTwkBody() {
    const bodyEl = document.getElementById('materi-twk-body');
    if (!bodyEl || !MATERI_TWK) return;

    const q = (state.materiTwkSearch || '').trim().toLowerCase();
    const tab = state.materiTwkTab || 'nasionalisme';

    document.querySelectorAll('[data-materi-tab]').forEach((btn) => {
      const isAct = !q && btn.dataset.materiTab === tab;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });

    if (q) {
      const hits = [];
      MATERI_TWK.modul.forEach((mod) => {
        mod.konsepInti.forEach((sec) => {
          const matchedPoin = sec.poin.filter(
            (p) => p.toLowerCase().includes(q) || sec.judul.toLowerCase().includes(q) || mod.subtopik.toLowerCase().includes(q)
          );
          if (matchedPoin.length) {
            hits.push({ mod, judul: sec.judul, poin: matchedPoin });
          }
        });
        const matchedTrap = mod.jebakanBKN.filter((t) => t.toLowerCase().includes(q));
        if (matchedTrap.length) {
          hits.push({ mod, judul: 'Waspada Jebakan BKN', poin: matchedTrap });
        }
      });

      const pasalHits = (MATERI_TWK.cheatsheets.pasalUUD || []).filter(
        (r) => r.pasal.toLowerCase().includes(q) || r.isi.toLowerCase().includes(q)
      );

      if (!hits.length && !pasalHits.length) {
        bodyEl.innerHTML = `<div class="card"><p style="margin:0;color:var(--text-muted);">Tidak ditemukan materi yang cocok dengan kata kunci "<strong>${escHtml(state.materiTwkSearch)}</strong>". Coba kata lain seperti <em>gratifikasi</em>, <em>24C</em>, <em>Sishankamrata</em>, <em>antre</em>, atau <em>pasca</em>.</p></div>`;
        return;
      }

      const hitsHtml = hits
        .map(
          (h) => `
          <div class="materi-section-box">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
              <span class="badge badge-rose">${escHtml(h.mod.nomor)} • ${escHtml(h.mod.subtopik)}</span>
              <button type="button" class="btn btn-outline btn-sm-action" data-jump-materi="${escHtml(h.mod.id)}">Buka Modul Penuh →</button>
            </div>
            <h4>${escHtml(h.judul)}</h4>
            <ul>${h.poin.map((p) => `<li>${formatRichInline(p)}</li>`).join('')}</ul>
          </div>
        `
        )
        .join('');

      const pasalHtml = pasalHits.length
        ? `
          <div class="materi-section-box">
            <h4>Pasal Kunci UUD NRI Tahun 1945</h4>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Pasal</th><th>Ringkasan Muatan</th></tr></thead>
                <tbody>${pasalHits.map((r) => `<tr><td><strong>${escHtml(r.pasal)}</strong></td><td>${escHtml(r.isi)}</td></tr>`).join('')}</tbody>
              </table>
            </div>
          </div>
        `
        : '';

      bodyEl.innerHTML = `
        <div class="card">
          <div class="materi-head-bar">
            <div>
              <span class="badge badge-blue">Hasil Pencarian</span>
              <h3 style="margin:6px 0 0;color:var(--navy);">Ditemukan ${hits.length + (pasalHits.length ? 1 : 0)} bagian materi untuk "${escHtml(state.materiTwkSearch)}"</h3>
            </div>
            <button type="button" class="btn btn-outline btn-sm-action" id="btn-clear-materi-search">Hapus Pencarian</button>
          </div>
          ${hitsHtml}
          ${pasalHtml}
        </div>
      `;

      const clearBtn = document.getElementById('btn-clear-materi-search');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          state.materiTwkSearch = '';
          const inp = document.getElementById('input-materi-twk-search');
          if (inp) inp.value = '';
          renderMateriTwkBody();
        });
      }
      bodyEl.querySelectorAll('[data-jump-materi]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.materiTwkSearch = '';
          state.materiTwkTab = btn.dataset.jumpMateri;
          const inp = document.getElementById('input-materi-twk-search');
          if (inp) inp.value = '';
          renderMateriTwkBody();
        });
      });
      return;
    }

    if (tab === 'pembeda') {
      bodyEl.innerHTML = `
        <div class="card">
          <div class="materi-head-bar">
            <div>
              <span class="badge badge-amber">Cheat-Sheet Cepat</span>
              <h3 style="margin:6px 0 4px;color:var(--navy);">Matriks Pembeda: Nasionalisme vs Integritas vs Bela Negara</h3>
              <p style="margin:0;font-size:13.5px;color:var(--text-muted);">Gunakan tabel ini bila ragu menentukan konteks utama soal studi kasus TWK.</p>
            </div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Aspek</th>
                  <th>Nasionalisme</th>
                  <th>Integritas</th>
                  <th>Bela Negara</th>
                </tr>
              </thead>
              <tbody>
                ${MATERI_TWK.cheatsheets.pembeda
                  .map(
                    (row) => `
                  <tr>
                    <td><strong>${escHtml(row.aspek)}</strong></td>
                    <td>${escHtml(row.nasionalisme)}</td>
                    <td>${escHtml(row.integritas)}</td>
                    <td>${escHtml(row.belaNegara)}</td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
      return;
    }

    if (tab === 'pasal') {
      bodyEl.innerHTML = `
        <div class="card">
          <div class="materi-head-bar">
            <div>
              <span class="badge badge-indigo">Cheat-Sheet Konstitusi</span>
              <h3 style="margin:6px 0 4px;color:var(--navy);">Pasal-Pasal Kunci UUD NRI Tahun 1945 (Langganan FR)</h3>
              <p style="margin:0;font-size:13.5px;color:var(--text-muted);">Ringkasan pasal yang paling sering diujikan pada kisi-kisi Empat Konsensus Kebangsaan &amp; Bela Negara.</p>
            </div>
            <button type="button" class="btn btn-primary btn-sm-action" data-drill-from-materi="drill:TWK|Empat Konsensus Kebangsaan">Drilling 15 Soal Konsensus →</button>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Pasal UUD NRI 1945</th>
                  <th>Inti Ketentuan &amp; Penalaran</th>
                </tr>
              </thead>
              <tbody>
                ${MATERI_TWK.cheatsheets.pasalUUD
                  .map(
                    (row) => `
                  <tr>
                    <td><strong>${escHtml(row.pasal)}</strong></td>
                    <td>${escHtml(row.isi)}</td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
      bodyEl.querySelectorAll('[data-drill-from-materi]').forEach((btn) => {
        btn.addEventListener('click', () => startNewSession(btn.dataset.drillFromMateri));
      });
      return;
    }

    const mod = MATERI_TWK.modul.find((m) => m.id === tab) || MATERI_TWK.modul[0];
    const drillCount = getDrillingQuestions('TWK', mod.subtopik).length;
    const drillMode = `drill:TWK|${mod.subtopik}`;

    bodyEl.innerHTML = `
      <div class="card">
        <div class="materi-head-bar">
          <div>
            <span class="badge badge-rose">${escHtml(mod.nomor)} • ${escHtml(mod.subtopik)}</span>
            <h3 style="margin:6px 0 4px;color:var(--navy);">${escHtml(mod.tagline)}</h3>
            <p style="margin:0;font-size:13.5px;color:var(--text-muted);"><strong>Target Penguasaan:</strong> ${escHtml(mod.target)}</p>
          </div>
          <button type="button" class="btn btn-bkn-save" data-drill-from-materi="${escHtml(drillMode)}">Drilling ${drillCount} Soal ${escHtml(mod.subtopik)} →</button>
        </div>

        ${mod.konsepInti
          .map(
            (sec) => `
          <div class="materi-section-box">
            <h4>${escHtml(sec.judul)}</h4>
            <ul>${sec.poin.map((p) => `<li>${formatRichInline(p)}</li>`).join('')}</ul>
          </div>
        `
          )
          .join('')}

        <div class="materi-trap-box">
          <h4>Waspada Jebakan Pengecoh BKN</h4>
          <ul>${mod.jebakanBKN.map((t) => `<li>${formatRichInline(t)}</li>`).join('')}</ul>
        </div>
      </div>
    `;

    bodyEl.querySelectorAll('[data-drill-from-materi]').forEach((btn) => {
      btn.addEventListener('click', () => startNewSession(btn.dataset.drillFromMateri));
    });
  }

  function renderMateriTwkView() {
    const container = document.getElementById('materi-twk-container');
    if (!container || !MATERI_TWK) return;

    if (!container.dataset.initialized) {
      container.dataset.initialized = '1';
      container.innerHTML = `
        <div class="portal-header-strip portal-header-compact">
          <div>
            <h1>Materi Belajar TWK CPNS 2026</h1>
            <p>${escHtml(MATERI_TWK.intro.ringkasan)}</p>
          </div>
          <div class="portal-mini-stats">
            <div class="stat-chip"><strong>5</strong><span>Modul Kisi</span></div>
            <div class="stat-chip"><strong>75</strong><span>Soal Drilling</span></div>
            <div class="stat-chip stat-chip-accent"><strong>≥ 65</strong><span>PG Umum</span></div>
          </div>
        </div>

        <div class="card" style="margin-bottom:14px;">
          <strong style="display:block;margin-bottom:8px;color:var(--navy);">3 Prinsip Emas Menjawab Soal TWK:</strong>
          <ul class="materi-strategy-list">
            ${MATERI_TWK.intro.tipsUtama.map((t) => `<li>${escHtml(t)}</li>`).join('')}
          </ul>
        </div>

        <div class="panel-box" style="margin-bottom:14px;">
          <div class="panel-title-bar panel-title-bar-light">
            <span class="step-heading">Pilih Modul Materi atau Cari Kata Kunci</span>
            <span class="badge badge-rose">Rujukan: LAN RI, KPK, BPIP &amp; EYD V</span>
          </div>
          <div class="panel-body">
            <div class="materi-twk-toolbar">
              <input type="search" id="input-materi-twk-search" class="text-input" placeholder="Cari topik, tokoh, pasal, atau kata baku (misal: gratifikasi, 24C, antre, Djuanda)..." aria-label="Cari materi TWK" />
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn btn-outline btn-sm-action" data-materi-tab="pembeda">Matriks Pembeda</button>
                <button type="button" class="btn btn-outline btn-sm-action" data-materi-tab="pasal">Pasal Kunci UUD 1945</button>
              </div>
            </div>
            <div class="materi-twk-pills">
              ${MATERI_TWK.modul
                .map(
                  (mod) => `
                <button type="button" class="materi-twk-pill" data-materi-tab="${escHtml(mod.id)}">
                  <span class="materi-twk-pill-num">${escHtml(mod.nomor)}</span>
                  <span class="materi-twk-pill-title">${escHtml(mod.subtopik)}</span>
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        </div>

        <div id="materi-twk-body" aria-live="polite"></div>
      `;

      const searchInp = document.getElementById('input-materi-twk-search');
      if (searchInp) {
        searchInp.value = state.materiTwkSearch || '';
        searchInp.addEventListener('input', () => {
          state.materiTwkSearch = searchInp.value;
          renderMateriTwkBody();
        });
      }

      container.querySelectorAll('[data-materi-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.materiTwkSearch = '';
          if (searchInp) searchInp.value = '';
          state.materiTwkTab = btn.dataset.materiTab;
          renderMateriTwkBody();
        });
      });
    }

    renderMateriTwkBody();
  }

  function buildTransferBundle() {
    if (state.currentView === 'exam' && state.session) {
      syncTimerDelta();
      saveActiveSession();
    }
    return {
      type: 'skd2026_transfer_v1',
      exportedAt: new Date().toISOString(),
      profile: loadProfile(),
      activeSession: state.session || loadActiveSession() || null,
      history: loadHistory()
    };
  }

  function encodeTransferCode(bundle) {
    const json = JSON.stringify(bundle);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    return 'SKD26:' + btoa(bin);
  }

  function decodeTransferCode(raw) {
    const cleaned = String(raw || '').trim();
    const prefixIdx = cleaned.indexOf('SKD26:');
    if (prefixIdx < 0) {
      throw new Error('Format kode tidak valid');
    }
    const b64 = cleaned.slice(prefixIdx + 6).replace(/\s+/g, '');
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  function applyTransferPayload(parsed) {
    let incomingHistory = [];
    let incomingSession = null;
    let incomingProfile = null;

    if (Array.isArray(parsed)) {
      incomingHistory = parsed;
    } else if (parsed && parsed.type === 'skd2026_transfer_v1') {
      incomingHistory = Array.isArray(parsed.history) ? parsed.history : [];
      incomingSession = parsed.activeSession || null;
      incomingProfile = parsed.profile || null;
    } else {
      throw new Error('Format backup tidak dikenali');
    }

    const validHistory = incomingHistory.filter(
      (item) => item && item.id && Array.isArray(item.questionIds) && item.scores
    );

    const currentHistory = loadHistory();
    const existingIds = new Set(currentHistory.map((c) => c.id));
    const addedHistoryCount = validHistory.filter((v) => !existingIds.has(v.id)).length;
    const mergedHistory = [...validHistory.filter((v) => !existingIds.has(v.id)), ...currentHistory].sort(
      (a, b) => new Date(b.finishedAt) - new Date(a.finishedAt)
    );
    saveHistory(mergedHistory);

    if (incomingProfile && typeof incomingProfile === 'object') {
      if (typeof incomingProfile.participantName === 'string') state.participantName = incomingProfile.participantName;
      if (incomingProfile.paket && PACKAGES[incomingProfile.paket]) state.paket = incomingProfile.paket;
      if (incomingProfile.jalur && REGULASI_2026.jalur[incomingProfile.jalur]) state.jalur = incomingProfile.jalur;
      if (typeof incomingProfile.shuffle === 'boolean') state.shuffle = incomingProfile.shuffle;
      if (typeof incomingProfile.disabilitasNetra === 'boolean') state.disabilitasNetra = incomingProfile.disabilitasNetra;
      if (incomingProfile.fontSize) applyQuestionFontSize(incomingProfile.fontSize);
      saveProfile();
      applySavedProfileToInputs();
      updateConfigState();
    }

    let restoredSession = false;
    if (incomingSession && Array.isArray(incomingSession.questionIds) && incomingSession.questionIds.length > 0) {
      const existingActive = state.session || loadActiveSession();
      let allowOverwrite = true;
      if (existingActive && existingActive.id !== incomingSession.id) {
        const curAns = Object.values(existingActive.answers || {}).filter((v) => v !== null && v !== undefined).length;
        if (curAns > 0) {
          allowOverwrite = window.confirm(
            `Perangkat ini juga memiliki sesi ujian aktif (${existingActive.title}, ${curAns} soal terjawab). Ganti dengan sesi dari perangkat lain?`
          );
        }
      }
      if (allowOverwrite) {
        try {
          localStorage.setItem(STORAGE_ACTIVE, JSON.stringify(incomingSession));
          restoredSession = true;
        } catch {
          showToast('Penyimpanan browser penuh, sesi aktif gagal disimpan. Hapus sebagian riwayat atau gunakan mode incognito normal.');
        }
      }
    }

    closeTransferModal();
    if (state.currentView === 'history') renderHistoryView();
    if (state.currentView === 'home') renderResumeBanner();

    if (restoredSession) {
      const ansCount = Object.values(incomingSession.answers || {}).filter((v) => v !== null && v !== undefined).length;
      if (state.currentView !== 'exam') {
        const goNow = window.confirm(
          `Data berhasil dipulihkan (+${addedHistoryCount} riwayat baru & sesi ujian "${incomingSession.title}", ${ansCount} soal terjawab). Langsung lanjutkan ujian sekarang?`
        );
        if (goNow) {
          state.session = incomingSession;
          state.navFilter = 'ALL';
          startExamUI();
          return;
        }
      } else {
        state.session = incomingSession;
        state.navFilter = 'ALL';
        startExamUI();
      }
    }

    showToast(`Data berhasil dipulihkan (+${addedHistoryCount} riwayat${restoredSession ? ' + sesi aktif' : ''}).`);
  }

  function openTransferModal() {
    const bundle = buildTransferBundle();
    const histCount = (bundle.history || []).length;
    const ses = bundle.activeSession;
    const sesDesc = ses
      ? `1 sesi aktif (${ses.title}, ${isSessionNoTimer(ses) ? 'tanpa timer' : `sisa ${formatTime(ses.remainingSeconds)}`})`
      : 'tidak ada sesi ujian aktif';
    document.getElementById('transfer-summary-desc').textContent =
      `Data perangkat ini yang siap dibawa: ${sesDesc} dan ${histCount} riwayat skor.`;
    document.getElementById('input-transfer-code').value = '';
    document.getElementById('transfer-modal').classList.remove('hidden');
  }

  function closeTransferModal() {
    document.getElementById('transfer-modal').classList.add('hidden');
  }

  function bindHistoryBackupControls(history) {
    const fileInput = document.getElementById('input-import-history');
    const btnImport = document.getElementById('btn-import-history');
    const btnExport = document.getElementById('btn-export-history');
    const btnTransfer = document.getElementById('btn-history-transfer');

    if (btnTransfer) {
      btnTransfer.addEventListener('click', openTransferModal);
    }

    if (btnExport) {
      btnExport.addEventListener('click', () => {
        const bundle = buildTransferBundle();
        const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'backup-lengkap-skd-2026.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast('Backup lengkap (.json) berhasil diunduh.');
      });
    }

    if (btnImport && fileInput) {
      btnImport.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result || '{}'));
            applyTransferPayload(parsed);
          } catch {
            showToast('File backup tidak valid. Pilih file .json hasil ekspor aplikasi ini.');
          }
        };
        reader.readAsText(file);
      });
    }
  }

  function renderHistoryView() {
    const container = document.getElementById('history-container');
    const history = loadHistory();

    if (!history.length) {
      container.innerHTML = `
        <div class="card">
          <h2 style="margin-top:0;">Riwayat Tryout</h2>
          <p style="color:#475569;">Belum ada riwayat pengerjaan tryout. Mulai simulasi atau latihan soal dari halaman Beranda, atau pulihkan file backup jika sudah pernah ekspor.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-primary" id="btn-hist-home">Mulai Tryout Sekarang</button>
            <button class="btn btn-outline" id="btn-history-transfer">Pindah Perangkat (Kode / File)</button>
            <button class="btn btn-outline" id="btn-import-history">Impor Backup (.json)</button>
            <input type="file" id="input-import-history" accept=".json,application/json" class="hidden" />
          </div>
        </div>
      `;
      document.getElementById('btn-hist-home').addEventListener('click', () => switchView('home'));
      bindHistoryBackupControls(history);
      return;
    }

    const rows = history
      .map((item, i) => {
        const dt = new Date(item.finishedAt).toLocaleString('id-ID');
        let status = '<span class="badge badge-blue">Latihan</span>';
        if (item.mode === 'full') {
          status = item.passed
            ? '<span class="badge badge-emerald">Lulus PG</span>'
            : '<span class="badge badge-rose">Belum Lulus PG</span>';
        }
        const who = item.participantName ? `${escHtml(item.participantName)} • ` : '';
        return `
          <tr>
            <td>${escHtml(dt)}</td>
            <td><strong>${escHtml(item.title)}</strong><br><small style="color:#64748b">${who}${escHtml(item.jalurLabel)}</small></td>
            <td>${item.scores.TWK}</td>
            <td>${item.scores.TIU}</td>
            <td>${item.scores.TKP}</td>
            <td><strong>${item.totalScore}</strong> / ${item.totalMax}</td>
            <td>${status}</td>
            <td><button class="btn btn-outline" data-open-hist="${i}">Pembahasan</button></td>
          </tr>
        `;
      })
      .join('');

    container.innerHTML = `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
          <h2 style="margin:0;">Riwayat Nilai & Pembahasan</h2>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-primary" id="btn-history-transfer">Pindah Perangkat</button>
            <button class="btn btn-outline" id="btn-export-history">Ekspor (.json)</button>
            <button class="btn btn-outline" id="btn-import-history">Impor (.json)</button>
            <button class="btn btn-outline" id="btn-clear-history">Hapus Semua</button>
            <input type="file" id="input-import-history" accept=".json,application/json" class="hidden" />
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Waktu</th>
                <th>Paket & Jalur</th>
                <th>TWK</th>
                <th>TIU</th>
                <th>TKP</th>
                <th>Total</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-open-hist]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeResult = history[Number(btn.dataset.openHist)];
        state.reviewFilter = 'ALL';
        renderResultView();
        switchView('result');
      });
    });

    bindHistoryBackupControls(history);

    document.getElementById('btn-clear-history').addEventListener('click', () => {
      if (!window.confirm('Yakin ingin menghapus seluruh riwayat skor di browser ini?')) return;
      saveHistory([]);
      renderHistoryView();
    });
  }

  // ==================== EVENT WIRING ====================
  function init() {
    checkInAppBrowser();
    applySavedProfileToInputs();

    document.querySelectorAll('.nav-btn').forEach((btn) => {
      if (btn.dataset.view) {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          switchView(btn.dataset.view);
        });
      }
    });

    const brandHome = document.getElementById('brand-home');
    if (brandHome) {
      brandHome.addEventListener('click', () => switchView('home'));
      brandHome.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          switchView('home');
        }
      });
    }

    document.querySelectorAll('[data-goto-home]').forEach((btn) => {
      btn.addEventListener('click', () => switchView('home'));
    });

    document.querySelectorAll('[data-switch-view]').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.switchView));
    });

    const nameInput = document.getElementById('input-participant-name');
    if (nameInput) nameInput.addEventListener('input', updateConfigState);

    const selectPaket = document.getElementById('select-paket');
    if (selectPaket) selectPaket.addEventListener('change', updateConfigState);

    document.querySelectorAll('[data-select-paket]').forEach((card) => {
      card.addEventListener('click', () => {
        if (selectPaket && PACKAGES[card.dataset.selectPaket]) {
          selectPaket.value = card.dataset.selectPaket;
          updateConfigState();
        }
      });
    });

    const checkShuffle = document.getElementById('check-shuffle');
    if (checkShuffle) checkShuffle.addEventListener('change', updateConfigState);

    document.getElementById('select-jalur').addEventListener('change', updateConfigState);
    document.getElementById('check-netra').addEventListener('change', updateConfigState);
    updateConfigState();

    document.querySelectorAll('[data-start-mode]').forEach((btn) => {
      btn.addEventListener('click', () => startNewSession(btn.dataset.startMode));
    });

    document.querySelectorAll('[data-drill-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.drillTab = tab.dataset.drillTab;
        renderDrillingGrid();
      });
    });
    renderDrillingGrid();

    const btnNavMobile = document.getElementById('btn-toggle-nav-mobile');
    if (btnNavMobile) {
      btnNavMobile.addEventListener('click', () => {
        const navPanel = document.getElementById('navigator-panel');
        if (!navPanel) return;
        const willOpen = navPanel.classList.contains('mobile-collapsed');
        navPanel.classList.toggle('mobile-collapsed');
        btnNavMobile.textContent = willOpen ? 'Tutup Daftar' : 'Daftar Soal';
        if (willOpen) {
          navPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    const fontSizeControls = document.getElementById('font-size-controls');
    if (fontSizeControls) {
      fontSizeControls.addEventListener('click', (e) => {
        const btn = e.target.closest('.font-btn');
        if (!btn) return;
        applyQuestionFontSize(btn.dataset.fontSize);
        saveProfile();
      });
    }

    document.getElementById('btn-prev').addEventListener('click', () => {
      if (!state.session || state.session.currentIndex <= 0) return;
      state.session.currentIndex -= 1;
      saveActiveSession();
      renderCurrentQuestion();
      renderNavigator();
    });

    document.getElementById('btn-save-next').addEventListener('click', () => {
      const s = state.session;
      if (!s) return;
      if (s.currentIndex < s.questionIds.length - 1) {
        s.currentIndex += 1;
        saveActiveSession();
        renderCurrentQuestion();
        renderNavigator();
      } else {
        openFinishModal();
      }
    });

    const btnSkip = document.getElementById('btn-skip');
    if (btnSkip) {
      btnSkip.addEventListener('click', () => {
        const s = state.session;
        if (!s) return;
        if (s.currentIndex < s.questionIds.length - 1) {
          s.currentIndex += 1;
        } else {
          const firstEmpty = s.questionIds.findIndex((id) => s.answers[id] === undefined || s.answers[id] === null);
          if (firstEmpty >= 0) {
            s.currentIndex = firstEmpty;
            showToast(`Melompat ke soal belum terjawab (No. ${firstEmpty + 1}).`);
          } else {
            openFinishModal();
            return;
          }
        }
        saveActiveSession();
        renderCurrentQuestion();
        renderNavigator();
      });
    }

    document.getElementById('btn-ragu').addEventListener('click', () => {
      const s = state.session;
      if (!s) return;
      const q = getCurrentQuestion();
      s.ragu[q.id] = !s.ragu[q.id];
      saveActiveSession();
      renderCurrentQuestion();
      renderNavigator();
    });

    document.getElementById('btn-clear').addEventListener('click', () => {
      const s = state.session;
      if (!s) return;
      const q = getCurrentQuestion();
      delete s.answers[q.id];
      saveActiveSession();
      renderCurrentQuestion();
      renderNavigator();
    });

    document.getElementById('btn-toggle-explain').addEventListener('click', () => {
      const s = state.session;
      if (!s) return;
      const q = getCurrentQuestion();
      s.showExplain[q.id] = !s.showExplain[q.id];
      saveActiveSession();
      renderCurrentQuestion();
    });

    document.getElementById('nav-filter-row').addEventListener('click', (e) => {
      const chip = e.target && e.target.closest('.chip');
      if (!chip || !chip.dataset.navFilter) return;
      state.navFilter = chip.dataset.navFilter;
      renderNavigator();
    });

    document.getElementById('btn-finish-exam').addEventListener('click', openFinishModal);
    document.getElementById('modal-cancel').addEventListener('click', closeFinishModal);
    document.getElementById('modal-confirm').addEventListener('click', () => finishExam(false));

    const btnHomeTransfer = document.getElementById('btn-home-transfer');
    if (btnHomeTransfer) btnHomeTransfer.addEventListener('click', openTransferModal);
    const btnExamTransfer = document.getElementById('btn-exam-transfer');
    if (btnExamTransfer) btnExamTransfer.addEventListener('click', openTransferModal);
    document.getElementById('btn-transfer-close').addEventListener('click', closeTransferModal);

    document.getElementById('btn-transfer-copy-code').addEventListener('click', () => {
      const code = encodeTransferCode(buildTransferBundle());
      const box = document.getElementById('input-transfer-code');
      const fallbackShow = () => {
        if (box) {
          box.value = code;
          box.focus();
          box.select();
        }
        showToast('Salin teks kode di kotak bawah secara manual (Ctrl+C / tekan lama).');
      };
      const okMsg =
        code.length > 35000
          ? `Kode disalin (${code.length} karakter). Karena sangat panjang, disarankan juga pakai "Unduh File Lengkap (.json)" agar tidak terpotong di chat.`
          : 'Kode Pindah berhasil disalin! Tempelkan di perangkat lain.';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(
          () => showToast(okMsg),
          fallbackShow
        );
      } else {
        fallbackShow();
      }
    });

    document.getElementById('btn-transfer-download').addEventListener('click', () => {
      const bundle = buildTransferBundle();
      const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'pindah-perangkat-skd-2026.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('File Pindah Perangkat (.json) berhasil diunduh.');
    });

    document.getElementById('btn-transfer-restore-code').addEventListener('click', () => {
      const raw = document.getElementById('input-transfer-code').value;
      try {
        const parsed = decodeTransferCode(raw);
        applyTransferPayload(parsed);
      } catch {
        showToast('Kode Pindah tidak valid. Pastikan seluruh kode SKD26:... tersalin utuh.');
      }
    });

    const transferFileInput = document.getElementById('input-transfer-file');
    document.getElementById('btn-transfer-import-file').addEventListener('click', () => {
      transferFileInput.value = '';
      transferFileInput.click();
    });
    transferFileInput.addEventListener('change', () => {
      const file = transferFileInput.files && transferFileInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || '{}'));
          applyTransferPayload(parsed);
        } catch {
          showToast('File .json tidak valid atau rusak.');
        }
      };
      reader.readAsText(file);
    });

    document.addEventListener('keydown', (e) => {
      const confirmOpen = !document.getElementById('confirm-modal').classList.contains('hidden');
      const transferOpen = !document.getElementById('transfer-modal').classList.contains('hidden');
      if (confirmOpen || transferOpen) {
        if (e.key === 'Escape') {
          if (confirmOpen) closeFinishModal();
          if (transferOpen) closeTransferModal();
        }
        return;
      }
      if (state.currentView !== 'exam' || !state.session) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

      const key = e.key.toUpperCase();
      const letterIdx = LETTERS.indexOf(key);
      if (letterIdx >= 0) {
        const q = getCurrentQuestion();
        state.session.answers[q.id] = letterIdx;
        saveActiveSession();
        renderCurrentQuestion();
        renderNavigator();
      } else if (e.key === 'ArrowRight') {
        document.getElementById('btn-save-next').click();
      } else if (e.key === 'ArrowLeft') {
        document.getElementById('btn-prev').click();
      } else if (key === 'R') {
        document.getElementById('btn-ragu').click();
      }
    });

    window.addEventListener('beforeunload', (e) => {
      if (state.currentView === 'exam' && state.session) {
        saveActiveSession();
        e.preventDefault();
        e.returnValue = '';
      }
    });

    window.addEventListener('pagehide', () => {
      if (state.session) saveActiveSession();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        if (state.session) saveActiveSession();
      } else if (state.currentView === 'exam' && state.session) {
        syncTimerDelta();
      }
    });

    window.addEventListener('popstate', () => {
      if (state.currentView === 'exam' && state.session) {
        try {
          if (window.history && window.history.pushState) {
            window.history.pushState({ skdExamGuard: true }, '');
          }
        } catch {
          // ignore
        }
        showToast(
          isSessionNoTimer(state.session)
            ? 'Latihan sedang berlangsung. Gunakan tombol "Selesai Latihan" jika ingin selesai.'
            : 'Ujian sedang berlangsung. Gunakan tombol "Selesai Ujian" jika ingin selesai.'
        );
      }
    });

    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_ACTIVE && state.currentView === 'exam' && state.session) {
        showToast('Perhatian: aplikasi ini juga dibuka/diubah di tab browser lain. Gunakan satu tab saja agar jawaban tidak tertimpa.');
      }
      if (e.key === STORAGE_ACTIVE && state.currentView === 'home') {
        renderResumeBanner();
      }
      if (e.key === STORAGE_HISTORY && state.currentView === 'history') {
        renderHistoryView();
      }
    });

    const params = new URLSearchParams(window.location.search);
    const reqView = params.get('view');
    if (reqView === 'kisi' || reqView === 'materi-twk' || reqView === 'history' || reqView === 'skb' || reqView === 'home') {
      switchView(reqView);
    } else {
      renderResumeBanner();
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
