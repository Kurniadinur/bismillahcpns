(function () {
  const appNs = window.SKDApp || {};
  const SKD_STUDY = appNs.SKD_MATERI_STUDY;
  const SKB_STUDY = appNs.SKB_SDMA_STUDY;
  const MATERI_TWK = appNs.MATERI_TWK || null;
  const REG_2026 = appNs.REGULASI_2026;
  const Figural = appNs.Figural;

  const DRILL_BANK = [
    ...(appNs.DATA_DRILLING_TWK || []),
    ...(appNs.DATA_DRILLING_TIU_VERBAL || []),
    ...(appNs.DATA_DRILLING_TIU_NUMERIK || []),
    ...(appNs.DATA_DRILLING_TIU_FIGURAL || [])
  ];

  const ALL_QUESTIONS = [
    ...(appNs.DATA_TWK || []),
    ...(appNs.DATA_TWK_P2 || []),
    ...(appNs.DATA_TIU || []),
    ...(appNs.DATA_TIU_P2 || []),
    ...(appNs.DATA_TKP || []),
    ...(appNs.DATA_TKP_P2 || []),
    ...DRILL_BANK,
    ...(appNs.DATA_SKB_SDMA || [])
  ];
  const Q_BY_ID = new Map(ALL_QUESTIONS.map((q) => [q.id, q]));

  const SKD_SUBTOPIC_MAP = {
    'skd-twk-nasionalisme': ['Nasionalisme', 'Bela Negara'],
    'skd-twk-integritas-konsensus': ['Integritas', 'Empat Konsensus Kebangsaan'],
    'skd-twk-bahasa': ['Bahasa Indonesia'],
    'skd-tiu-induktif': ['Verbal: Penalaran Induktif'],
    'skd-tiu-silogisme-analitis': ['Verbal: Silogisme', 'Verbal: Penalaran Analitis'],
    'skd-tiu-berhitung-deret': ['Numerik: Berhitung', 'Numerik: Deret Angka', 'Numerik: Deret Angka Bentuk Tabel'],
    'skd-tiu-kuantitatif-kecukupan': ['Numerik: Perbandingan Kuantitatif', 'Numerik: Soal Cerita', 'Numerik: Kecukupan Data'],
    'skd-tiu-figural': ['Figural: Serial Gambar', 'Figural: Analogi Gambar', 'Figural: Penalaran Matriks']
  };

  function getSkdDrillIds(mod) {
    const base = Array.isArray(mod.drillIds) ? mod.drillIds : [];
    const subs = SKD_SUBTOPIC_MAP[mod.id] || [];
    if (!subs.length) return base;
    const extra = DRILL_BANK.filter((q) => subs.includes(q.subtopik)).map((q) => q.id);
    return [...new Set([...base, ...extra])];
  }
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];

  const state = {
    group: 'all',
    query: '',
    activeId: null,
    drillAnswers: {},
    drillExpanded: {},
    glossaryQuery: '',
    glossaryCat: 'ALL'
  };

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatSoalHtml(text) {
    return escHtml(text).replace(/\n/g, '<br>');
  }

  function klasterBadgeClass(klaster) {
    if (klaster === 'TWK') return 'badge-rose';
    if (klaster === 'TIU') return 'badge-indigo';
    if (klaster === 'TKP') return 'badge-emerald';
    return 'badge-blue';
  }

  function renderEmbeddedTable(tableType) {
    if (tableType === 'twk' && MATERI_TWK && MATERI_TWK.cheatsheets) {
      const pembeda = MATERI_TWK.cheatsheets.pembeda || [];
      const pasal = MATERI_TWK.cheatsheets.pasalUUD || [];
      return `
      <div class="skb-detail-table-wrap">
        <h4 class="skb-mini-heading">Matriks Pembeda Nasionalisme vs Integritas vs Bela Negara</h4>
        <div class="table-wrap" style="margin-bottom:14px;">
          <table class="data-table skb-mini-table">
            <thead><tr><th>Aspek</th><th>Nasionalisme</th><th>Integritas</th><th>Bela Negara</th></tr></thead>
            <tbody>${pembeda.map((r) => `<tr><td><strong>${escHtml(r.aspek)}</strong></td><td>${escHtml(r.nasionalisme)}</td><td>${escHtml(r.integritas)}</td><td>${escHtml(r.belaNegara)}</td></tr>`).join('')}</tbody>
          </table>
        </div>
        <h4 class="skb-mini-heading">Pasal Kunci UUD NRI 1945 (Wajib Hafal)</h4>
        <div class="table-wrap">
          <table class="data-table skb-mini-table">
            <thead><tr><th>Pasal</th><th>Pokok Ketentuan</th></tr></thead>
            <tbody>${pasal.map((r) => `<tr><td><strong>${escHtml(r.pasal)}</strong></td><td>${escHtml(r.isi)}</td></tr>`).join('')}</tbody>
          </table>
        </div>
      </div>`;
    }

    if (tableType === 'tiu') {
      return `
      <div class="skb-detail-table-wrap">
        <h4 class="skb-mini-heading">Tabel Hafalan Pecahan Istimewa &amp; Rumus Cepat TIU</h4>
        <div class="table-wrap">
          <table class="data-table skb-mini-table">
            <thead>
              <tr>
                <th>Pecahan</th>
                <th>Desimal</th>
                <th>Persen</th>
                <th>Pecahan</th>
                <th>Desimal</th>
                <th>Persen</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><strong>1/2</strong></td><td>0,50</td><td>50%</td><td><strong>1/6</strong></td><td>0,1667</td><td>16,67%</td></tr>
              <tr><td><strong>1/3</strong></td><td>0,333</td><td>33,33%</td><td><strong>1/8</strong></td><td>0,125</td><td>12,5%</td></tr>
              <tr><td><strong>2/3</strong></td><td>0,667</td><td>66,67%</td><td><strong>3/8</strong></td><td>0,375</td><td>37,5%</td></tr>
              <tr><td><strong>1/4</strong></td><td>0,25</td><td>25%</td><td><strong>5/8</strong></td><td>0,625</td><td>62,5%</td></tr>
              <tr><td><strong>3/4</strong></td><td>0,75</td><td>75%</td><td><strong>7/8</strong></td><td>0,875</td><td>87,5%</td></tr>
            </tbody>
          </table>
        </div>
      </div>`;
    }

    if (tableType === 'konversi') {
      return `
      <div class="skb-detail-table-wrap">
        <h4 class="skb-mini-heading">Tabel Konversi Predikat Kinerja ke Angka Kredit (PermenPANRB 1/2023)</h4>
        <div class="table-wrap">
          <table class="data-table skb-mini-table">
            <thead>
              <tr>
                <th>Predikat Kinerja</th>
                <th>Pengali</th>
                <th>Ahli Pertama (12,5)</th>
                <th>Ahli Muda (25)</th>
                <th>Ahli Madya (37,5)</th>
                <th>Ahli Utama (50)</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><span class="badge badge-emerald">Sangat Baik</span></td><td>150%</td><td><strong>18,75</strong></td><td>37,50</td><td>56,25</td><td>75,00</td></tr>
              <tr><td><span class="badge badge-blue">Baik</span></td><td>100%</td><td><strong>12,50</strong></td><td>25,00</td><td>37,50</td><td>50,00</td></tr>
              <tr><td><span class="badge badge-amber">Butuh Perbaikan</span></td><td>75%</td><td>9,375</td><td>18,75</td><td>28,125</td><td>37,50</td></tr>
              <tr><td><span class="badge badge-rose">Kurang</span></td><td>50%</td><td>6,25</td><td>12,50</td><td>18,75</td><td>25,00</td></tr>
              <tr><td><span class="badge badge-rose">Sangat Kurang</span></td><td>25%</td><td>3,125</td><td>6,25</td><td>9,375</td><td>12,50</td></tr>
            </tbody>
          </table>
        </div>
      </div>`;
    }

    if (tableType === 'kuadran') {
      return `
      <div class="skb-detail-table-wrap">
        <h4 class="skb-mini-heading">Matriks Kuadran Kinerja Pegawai (PermenPANRB No. 6 Tahun 2022)</h4>
        <div class="table-wrap">
          <table class="data-table skb-mini-table">
            <thead>
              <tr>
                <th>Hasil Kerja \\ Perilaku Kerja</th>
                <th>Di Bawah Ekspektasi</th>
                <th>Sesuai Ekspektasi</th>
                <th>Di Atas Ekspektasi</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><strong>Di Atas Ekspektasi</strong></td><td><span class="badge badge-rose">Kurang / Misconduct</span></td><td><strong>Baik</strong></td><td><span class="badge badge-emerald">Sangat Baik</span></td></tr>
              <tr><td><strong>Sesuai Ekspektasi</strong></td><td><span class="badge badge-rose">Kurang / Misconduct</span></td><td><strong>Baik</strong></td><td><strong>Baik</strong></td></tr>
              <tr><td><strong>Di Bawah Ekspektasi</strong></td><td><strong>Sangat Kurang</strong></td><td><strong>Butuh Perbaikan</strong></td><td><strong>Butuh Perbaikan</strong></td></tr>
            </tbody>
          </table>
        </div>
      </div>`;
    }

    if (tableType === 'disiplin') {
      return `
      <div class="skb-detail-table-wrap">
        <h4 class="skb-mini-heading">Skala Sanksi Tidak Masuk Kerja Tanpa Alasan Sah (PP 94/2021)</h4>
        <div class="table-wrap">
          <table class="data-table skb-mini-table">
            <thead>
              <tr>
                <th>Tingkat</th>
                <th>Akumulasi Hari / Tahun</th>
                <th>Jenis Hukuman Disiplin</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><span class="badge badge-blue">Ringan</span></td><td>3 • 4–6 • 7–10 hari</td><td>Teguran lisan • Teguran tertulis • Pernyataan tidak puas secara tertulis</td></tr>
              <tr><td><span class="badge badge-amber">Sedang</span></td><td>11–13 • 14–16 • 17–20 hari</td><td>Pemotongan Tukin 25% selama: 6 bulan • 9 bulan • 12 bulan</td></tr>
              <tr><td><span class="badge badge-rose">Berat</span></td><td>21–24 • 25–27 • ≥28 / <strong>10 berturut-turut</strong></td><td>Penurunan jabatan 12 bln • Pembebasan jadi pelaksana 12 bln • <strong>PDHTAPS + stop gaji bulan berikutnya</strong></td></tr>
            </tbody>
          </table>
        </div>
      </div>`;
    }

    return '';
  }

  function getMenuCardsHtml() {
    const q = state.query.trim().toLowerCase();
    const skdMods = (SKD_STUDY ? SKD_STUDY.modul : []).filter((m) => {
      if (!q) return true;
      return [m.klaster, m.nomorReg, m.judul, m.subLabel, m.ringkasan, m.catatanFr, ...(m.poinKunci || [])]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });

    const skbMods = (SKB_STUDY ? SKB_STUDY.modul : []).filter((m) => {
      if (!q) return true;
      return [m.nomorReg, m.judul, m.subLabel, m.ringkasan, m.catatanFr, ...(m.poinKunci || [])]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });

    const showCheatTiu =
      !q ||
      (SKD_STUDY && SKD_STUDY.cheatSheetTiu.some((r) => `${r.item} ${r.nilai}`.toLowerCase().includes(q))) ||
      'rumus cepat pecahan logika tiu tkp passing grade'.includes(q);
    const showKisi =
      !q || 'kisi-kisi kepmenpanrb 674 2026 passing grade ambang batas umum cum laude disabilitas'.includes(q);
    const showCheatSkb =
      !q ||
      (SKB_STUDY && SKB_STUDY.cheatSheetAngka.some((r) => `${r.item} ${r.nilai}`.toLowerCase().includes(q))) ||
      'cheat-sheet angka wajib hafal skb batas waktu'.includes(q);
    const showGlosSkb =
      !q ||
      (SKB_STUDY && SKB_STUDY.glosarium.some((g) => `${g.singkatan} ${g.kepanjangan} ${g.keterangan}`.toLowerCase().includes(q))) ||
      'kamus singkatan glosarium istilah kepegawaian'.includes(q);

    const blocks = [];

    if (state.group === 'all' || state.group === 'skd') {
      const skdCards = skdMods
        .map((m) => {
          const isActive = state.activeId === m.id;
          const cnt = getSkdDrillIds(m).length;
          return `
          <button type="button" class="skb-reg-menu-card ${isActive ? 'active' : ''}" data-mat-id="${escHtml(m.id)}" role="listitem">
            <div class="skb-reg-menu-top">
              <span class="badge ${klasterBadgeClass(m.klaster)}">${escHtml(m.nomorReg)}</span>
              <span class="skb-reg-menu-state">${isActive ? 'Dibuka' : `${cnt} Drill →`}</span>
            </div>
            <div class="skb-reg-menu-title">${escHtml(m.judul)}</div>
            <div class="skb-reg-menu-sub">${escHtml(m.subLabel)}</div>
          </button>`;
        })
        .join('');

      const toolTiu = showCheatTiu
        ? `<button type="button" class="skb-reg-menu-card skb-reg-menu-tool ${state.activeId === 'tool-cheat-tiu' ? 'active' : ''}" data-mat-id="tool-cheat-tiu" role="listitem">
            <div class="skb-reg-menu-top">
              <span class="badge badge-amber">Rumus Cepat SKD</span>
              <span class="skb-reg-menu-state">${state.activeId === 'tool-cheat-tiu' ? 'Dibuka' : 'Lihat →'}</span>
            </div>
            <div class="skb-reg-menu-title">Cheat-Sheet Rumus Cepat TIU, Logika &amp; Trik TKP</div>
            <div class="skb-reg-menu-sub">Pecahan istimewa, aljabar, ekuivalensi, kecukupan data &amp; PG 2026</div>
          </button>`
        : '';

      const toolKisi = showKisi
        ? `<button type="button" class="skb-reg-menu-card skb-reg-menu-tool ${state.activeId === 'tool-kisi-2026' ? 'active' : ''}" data-mat-id="tool-kisi-2026" role="listitem">
            <div class="skb-reg-menu-top">
              <span class="badge badge-blue">KepmenPANRB 674/2026</span>
              <span class="skb-reg-menu-state">${state.activeId === 'tool-kisi-2026' ? 'Dibuka' : 'Lihat →'}</span>
            </div>
            <div class="skb-reg-menu-title">Kisi-Kisi Resmi &amp; Nilai Ambang Batas SKD 2026</div>
            <div class="skb-reg-menu-sub">Rincian submateri baru 2026 &amp; tabel PG tiap jalur formasi</div>
          </button>`
        : '';

      if (skdCards || toolTiu || toolKisi) {
        blocks.push(`
          <div class="mat-section-block">
            <div class="mat-section-head">
              <h3>A. Materi &amp; Drill SKD (TWK, TIU &amp; TKP)</h3>
              <span class="badge badge-indigo">${skdMods.length} Modul + Trik Cepat</span>
            </div>
            <div class="skb-reg-menu-grid" role="list">${skdCards}${toolTiu}${toolKisi}</div>
          </div>
        `);
      }
    }

    if (state.group === 'all' || state.group === 'skb') {
      const skbCards = skbMods
        .map((m) => {
          const isActive = state.activeId === m.id;
          const cnt = (m.sampleQuestionIds || []).length;
          return `
          <button type="button" class="skb-reg-menu-card ${isActive ? 'active' : ''}" data-mat-id="${escHtml(m.id)}" role="listitem">
            <div class="skb-reg-menu-top">
              <span class="badge badge-blue">${escHtml(m.nomorReg)}</span>
              <span class="skb-reg-menu-state">${isActive ? 'Dibuka' : `${cnt} Drill →`}</span>
            </div>
            <div class="skb-reg-menu-title">${escHtml(m.judul)}</div>
            <div class="skb-reg-menu-sub">${escHtml(m.subLabel)}</div>
          </button>`;
        })
        .join('');

      const toolCheatSkb = showCheatSkb
        ? `<button type="button" class="skb-reg-menu-card skb-reg-menu-tool ${state.activeId === 'tool-cheat-skb' ? 'active' : ''}" data-mat-id="tool-cheat-skb" role="listitem">
            <div class="skb-reg-menu-top">
              <span class="badge badge-amber">Hafalan Cepat SKB</span>
              <span class="skb-reg-menu-state">${state.activeId === 'tool-cheat-skb' ? 'Dibuka' : 'Lihat →'}</span>
            </div>
            <div class="skb-reg-menu-title">Cheat-Sheet Angka Kunci &amp; Batas Waktu SKB</div>
            <div class="skb-reg-menu-sub">15 angka wajib hafal: AK, BUP, Cuti, Bolos, BPASN &amp; 5 Thn Pindah</div>
          </button>`
        : '';

      const toolGlosSkb = showGlosSkb
        ? `<button type="button" class="skb-reg-menu-card skb-reg-menu-tool ${state.activeId === 'tool-glos-skb' ? 'active' : ''}" data-mat-id="tool-glos-skb" role="listitem">
            <div class="skb-reg-menu-top">
              <span class="badge badge-emerald">46 Istilah Resmi</span>
              <span class="skb-reg-menu-state">${state.activeId === 'tool-glos-skb' ? 'Dibuka' : 'Lihat →'}</span>
            </div>
            <div class="skb-reg-menu-title">Kamus Singkatan Kepegawaian &amp; SDMA</div>
            <div class="skb-reg-menu-sub">JPT, NSPK, CLTN, DPCP, PDHTAPS, MHPK, FES, I-Dis, BPASN, SPIP, dll.</div>
          </button>`
        : '';

      if (skbCards || toolCheatSkb || toolGlosSkb) {
        blocks.push(`
          <div class="mat-section-block">
            <div class="mat-section-head">
              <h3>B. Materi &amp; Drill SKB — Analis SDM Aparatur Ahli Pertama</h3>
              <span class="badge badge-blue">${skbMods.length} Regulasi + Kamus</span>
            </div>
            <div class="skb-reg-menu-grid" role="list">${skbCards}${toolCheatSkb}${toolGlosSkb}</div>
          </div>
        `);
      }
    }

    if (state.group === 'kisi') {
      blocks.push(renderKisiFullHtml());
    }

    return blocks.length
      ? blocks.join('')
      : '<p style="color:var(--text-muted);margin:8px 0;">Tidak ada modul atau istilah yang cocok dengan kata kunci pencarian.</p>';
  }

  function renderKisiFullHtml() {
    if (!REG_2026) return '';
    const subtesCards = REG_2026.subtes
      .map(
        (st) => `
      <div class="card" style="margin-bottom:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span class="badge ${klasterBadgeClass(st.kode)}">${escHtml(st.kode)}</span>
          <span style="font-size:12.5px;font-weight:700;color:var(--text-muted);">${st.jumlahSoal} Soal • PG Umum: ${st.passingGradeUmum}</span>
        </div>
        <h3 style="margin:0 0 6px;font-size:16px;color:var(--navy);">${escHtml(st.nama)}</h3>
        <p style="font-size:13px;color:var(--text-muted);margin:0 0 12px;">${escHtml(st.tujuan)}</p>
        ${st.materi
          .map(
            (m) => `
          <div class="kisi-item">
            <h4><span>${escHtml(m.nama)}</span>${m.baru ? '<span class="tag-new">Pembaruan 2026</span>' : ''}</h4>
            <p>${escHtml(m.ket)}</p>
          </div>`
          )
          .join('')}
      </div>`
      )
      .join('');

    return `
      <div style="margin-top:6px;">
        <div style="margin-bottom:14px;">
          <span class="badge badge-blue">${escHtml(REG_2026.nama)} (${escHtml(REG_2026.tanggal)})</span>
          <h3 style="margin:8px 0 4px;color:var(--navy);">Ambang Batas Resmi &amp; Kisi-Kisi SKD CPNS 2026</h3>
          <p style="margin:0 0 12px;color:var(--text-muted);font-size:13.5px;">Total <strong>110 butir soal</strong> dikerjakan dalam <strong>100 menit</strong> (130 menit disabilitas netra) dengan skor maksimal <strong>550</strong>.</p>
          <div class="table-wrap">
            <table class="data-table skb-mini-table">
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
                <tr><td><strong>Kebutuhan Umum</strong></td><td>≥ 65 (Benar +5, Salah 0)</td><td>≥ 80 (Benar +5, Salah 0)</td><td>≥ 166 (Skala 1–5, Kosong 0)</td><td>Memenuhi ketiga PG subtes</td></tr>
                <tr><td><strong>Cum Laude &amp; Diaspora</strong></td><td>Mengikuti kumulatif</td><td>≥ 85</td><td>Mengikuti kumulatif</td><td><strong>≥ 311</strong></td></tr>
                <tr><td><strong>Disabilitas &amp; Putra/Putri Papua</strong></td><td>Mengikuti kumulatif</td><td>≥ 60</td><td>Mengikuti kumulatif</td><td><strong>≥ 286</strong></td></tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="kisi-grid">${subtesCards}</div>
      </div>`;
  }

  function renderMenuSection() {
    const container = document.getElementById('materi-menu-container');
    if (!container) return;
    container.innerHTML = getMenuCardsHtml();
  }

  function renderDrillBlock(modObj, drillIds) {
    const host = document.getElementById('materi-inline-drill');
    if (!host) return;

    const items = (drillIds || []).map((id) => Q_BY_ID.get(id)).filter(Boolean);
    if (!items.length) {
      host.innerHTML = '';
      return;
    }

    const isExpanded = !!state.drillExpanded[modObj.id];
    const shownItems = isExpanded ? items : items.slice(0, 4);

    let answeredCount = 0;
    let maxPossible = 0;
    let earnedScore = 0;
    let nonTkpCorrect = 0;
    let nonTkpAnswered = 0;

    for (const q of items) {
      const picked = state.drillAnswers[q.id];
      if (typeof picked === 'number') {
        answeredCount += 1;
        if (q.kategori === 'TKP' && Array.isArray(q.bobot)) {
          maxPossible += 5;
          earnedScore += Number(q.bobot[picked] || 0);
        } else {
          nonTkpAnswered += 1;
          if (picked === q.kunci) nonTkpCorrect += 1;
        }
      }
    }

    const scoreBadge =
      answeredCount === 0
        ? 'Klik opsi A–E untuk uji pemahaman &amp; lihat pembahasan'
        : maxPossible > 0 && nonTkpAnswered === 0
          ? `Skor TKP sementara: <strong>${earnedScore}/${maxPossible}</strong> (${answeredCount}/${items.length} soal)`
          : `Skor sementara: <strong>${nonTkpCorrect} benar</strong> dari ${answeredCount} dijawab (${items.length} total)`;

    const cardsHtml = shownItems
      .map((q, idx) => {
        const picked = state.drillAnswers[q.id];
        const hasAns = typeof picked === 'number';
        const isTkp = q.kategori === 'TKP' && Array.isArray(q.bobot);
        const bestIdx = isTkp ? q.bobot.indexOf(5) : q.kunci;
        const isRight = hasAns && picked === bestIdx;
        const tkpWeight = isTkp && hasAns ? q.bobot[picked] : 0;
        const isVisualOpts = Array.isArray(q.opsiVisual) && Figural;

        const visualHtml = q.visual && Figural ? `<div class="question-visual" style="margin-bottom:10px;">${Figural.renderPromptVisual(q.visual)}</div>` : '';

        const optsHtml = q.opsi
          .map((optText, oIdx) => {
            let cls = 'option-item';
            if (isVisualOpts) cls += ' option-visual-card';
            if (hasAns) {
              if (oIdx === bestIdx) cls += ' option-correct';
              else if (oIdx === picked && oIdx !== bestIdx) cls += ' option-wrong';
            }
            const weightTag = hasAns && isTkp ? `<span class="badge ${q.bobot[oIdx] === 5 ? 'badge-emerald' : q.bobot[oIdx] === 4 ? 'badge-blue' : 'badge-amber'}" style="margin-left:auto;">Poin ${q.bobot[oIdx]}</span>` : '';
            if (isVisualOpts) {
              return `
              <button type="button" class="${cls}" data-drill-qid="${escHtml(q.id)}" data-drill-opt="${oIdx}">
                <div style="display:flex;align-items:center;gap:6px;">
                  <span class="opt-radio"></span>
                  <span class="opt-letter">${LETTERS[oIdx]}.</span>
                </div>
                <div>${Figural.renderCellSvg(q.opsiVisual[oIdx], 76)}</div>
              </button>`;
            }
            return `
            <button type="button" class="${cls}" data-drill-qid="${escHtml(q.id)}" data-drill-opt="${oIdx}">
              <span class="opt-radio"></span>
              <span class="opt-letter">${LETTERS[oIdx]}.</span>
              <span class="opt-text">${escHtml(optText)}</span>
              ${weightTag}
            </button>`;
          })
          .join('');

        let explainHtml = '';
        if (hasAns) {
          const statusCls = isTkp
            ? tkpWeight === 5
              ? 'badge-emerald'
              : tkpWeight === 4
                ? 'badge-blue'
                : 'badge-amber'
            : isRight
              ? 'badge-emerald'
              : 'badge-rose';
          const statusTxt = isTkp
            ? `Poin ${tkpWeight}/5 • Jawaban Kamu ${LETTERS[picked]}`
            : isRight
              ? 'Tepat!'
              : `Kurang Tepat (Kamu: ${LETTERS[picked]})`;

          explainHtml = `
          <div class="instant-explain" style="margin-top:10px;">
            <div class="explain-head">
              <span class="badge ${statusCls}">${statusTxt}</span>
              <strong>${isTkp ? `Skor 5: ${LETTERS[bestIdx]}` : `Kunci: ${LETTERS[bestIdx]}`}</strong>
            </div>
            <p class="explain-body">${escHtml(q.pembahasan)}</p>
          </div>`;
        }

        return `
        <article class="skb-inline-qcard">
          <div class="skb-inline-qhead">
            <span class="badge badge-blue">Drill #${idx + 1}</span>
            <span class="calc-hint" style="display:inline;">${escHtml(q.subtopik || q.kategori)} • ${escHtml(q.id)}</span>
          </div>
          <p class="skb-inline-qstem">${formatSoalHtml(q.soal)}</p>
          ${visualHtml}
          <div class="${isVisualOpts ? 'options-list options-visual-grid' : 'options-list'}">${optsHtml}</div>
          ${explainHtml}
        </article>`;
      })
      .join('');

    const toggleBtn =
      items.length > 4
        ? `<button type="button" id="btn-toggle-drill-all" class="btn btn-outline btn-sm-action">${
            isExpanded ? 'Ringkas ke 4 Drill ▲' : `Tampilkan Semua ${items.length} Drill (+${items.length - 4} Lagi) ▼`
          }</button>`
        : '';

    host.innerHTML = `
      <div class="skb-inline-quiz-box">
        <div class="skb-inline-quiz-head">
          <div>
            <h3>Drill Soal Topik Ini (${items.length} Soal)</h3>
            <p>${scoreBadge}</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${toggleBtn}
            ${answeredCount > 0 ? '<button type="button" id="btn-reset-drill" class="btn btn-ghost btn-sm-action">Ulangi Drill</button>' : ''}
          </div>
        </div>
        <div class="skb-inline-qlist">${cardsHtml}</div>
      </div>
    `;
  }

  function renderGlossaryInside(targetId) {
    if (!SKB_STUDY || !Array.isArray(SKB_STUDY.glosarium)) return;
    const grid = document.getElementById(targetId);
    if (!grid) return;
    const q = state.glossaryQuery.trim().toLowerCase();
    const list = SKB_STUDY.glosarium.filter((item) => {
      const catOk = state.glossaryCat === 'ALL' || item.kategori === state.glossaryCat;
      if (!catOk) return false;
      if (!q) return true;
      return `${item.singkatan} ${item.kepanjangan} ${item.keterangan} ${item.kategori}`.toLowerCase().includes(q);
    });
    const badge = document.getElementById('materi-glos-count');
    if (badge) badge.textContent = `${list.length} Istilah`;

    grid.innerHTML = list.length
      ? list
          .map(
            (item) => `
          <div class="skb-glossary-card">
            <div class="skb-glos-top">
              <strong class="skb-glos-abbr">${escHtml(item.singkatan)}</strong>
              <span class="badge badge-blue">${escHtml(item.kategori)}</span>
            </div>
            <div class="skb-glos-full">${escHtml(item.kepanjangan)}</div>
            <p class="skb-glos-desc">${escHtml(item.keterangan)}</p>
          </div>`
          )
          .join('')
      : '<p style="color:var(--text-muted);grid-column:1/-1;margin:0;">Tidak ada singkatan yang cocok.</p>';
  }

  function findActiveModule(id) {
    if (!id) return null;
    const skd = (SKD_STUDY && SKD_STUDY.modul.find((m) => m.id === id)) || null;
    if (skd) return { kind: 'skd', mod: skd };
    const skb = (SKB_STUDY && SKB_STUDY.modul.find((m) => m.id === id)) || null;
    if (skb) return { kind: 'skb', mod: skb };
    return null;
  }

  function renderDetailPanel() {
    const panel = document.getElementById('materi-detail-panel');
    if (!panel) return;

    if (!state.activeId) {
      panel.classList.add('hidden');
      panel.innerHTML = '';
      return;
    }

    panel.classList.remove('hidden');

    if (state.activeId === 'tool-cheat-tiu') {
      panel.innerHTML = `
        <div class="panel-title-bar">
          <span class="step-heading">Cheat-Sheet Rumus Cepat TIU, Logika &amp; Trik TKP</span>
          <button type="button" id="btn-close-mat-detail" class="btn btn-outline btn-sm-action" style="background:#fff;">Tutup Materi ✕</button>
        </div>
        <div class="panel-body">
          <p class="skb-mod-desc">Ringkasan rumus hafalan cepat agar pengerjaan TIU &amp; TKP di simulasi CAT tetap di bawah 50 detik per soal.</p>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Topik / Rumus Cepat</th><th>Pegangan Wajib Hafal</th></tr></thead>
              <tbody>
                ${SKD_STUDY.cheatSheetTiu.map((r) => `<tr><td><strong>${escHtml(r.item)}</strong></td><td>${escHtml(r.nilai)}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>
          ${renderEmbeddedTable('tiu')}
        </div>`;
      return;
    }

    if (state.activeId === 'tool-kisi-2026') {
      panel.innerHTML = `
        <div class="panel-title-bar">
          <span class="step-heading">Kisi-Kisi Resmi &amp; Nilai Ambang Batas SKD 2026</span>
          <button type="button" id="btn-close-mat-detail" class="btn btn-outline btn-sm-action" style="background:#fff;">Tutup Materi ✕</button>
        </div>
        <div class="panel-body">${renderKisiFullHtml()}</div>`;
      return;
    }

    if (state.activeId === 'tool-cheat-skb') {
      panel.innerHTML = `
        <div class="panel-title-bar">
          <span class="step-heading">Cheat-Sheet Angka Kunci &amp; Batas Waktu SKB SDMA</span>
          <button type="button" id="btn-close-mat-detail" class="btn btn-outline btn-sm-action" style="background:#fff;">Tutup Materi ✕</button>
        </div>
        <div class="panel-body">
          <p class="skb-mod-desc">Angka batas waktu, BUP, AK, dan hukuman disiplin paling sering muncul di CAT SKB Analis SDMA.</p>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Topik / Aturan</th><th>Angka &amp; Batas Wajib Hafal</th></tr></thead>
              <tbody>
                ${SKB_STUDY.cheatSheetAngka.map((r) => `<tr><td><strong>${escHtml(r.item)}</strong></td><td>${escHtml(r.nilai)}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>`;
      return;
    }

    if (state.activeId === 'tool-glos-skb') {
      panel.innerHTML = `
        <div class="panel-title-bar">
          <span class="step-heading">Kamus Singkatan Resmi Kepegawaian &amp; SDMA</span>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="badge badge-emerald" id="materi-glos-count">${SKB_STUDY.glosarium.length} Istilah</span>
            <button type="button" id="btn-close-mat-detail" class="btn btn-outline btn-sm-action" style="background:#fff;">Tutup Materi ✕</button>
          </div>
        </div>
        <div class="panel-body">
          <div class="skb-glossary-toolbar">
            <input type="search" id="input-mat-glos-search" class="text-input" value="${escHtml(state.glossaryQuery)}" placeholder="Cari singkatan (misal: JPT, BPASN, DPCP, CLTN, FES)..." aria-label="Cari singkatan" />
            <div class="nav-filter-row" style="margin:0;">
              <button type="button" class="chip ${state.glossaryCat === 'ALL' ? 'active' : ''}" data-mat-glos-cat="ALL">Semua</button>
              <button type="button" class="chip ${state.glossaryCat === 'Kelembagaan & Dasar' ? 'active' : ''}" data-mat-glos-cat="Kelembagaan & Dasar">Kelembagaan</button>
              <button type="button" class="chip ${state.glossaryCat === 'Jabatan & Karier' ? 'active' : ''}" data-mat-glos-cat="Jabatan & Karier">Jabatan &amp; Karier</button>
              <button type="button" class="chip ${state.glossaryCat === 'Kinerja, Cuti & Disiplin' ? 'active' : ''}" data-mat-glos-cat="Kinerja, Cuti & Disiplin">Kinerja &amp; Disiplin</button>
              <button type="button" class="chip ${state.glossaryCat === 'Seleksi & Skor' ? 'active' : ''}" data-mat-glos-cat="Seleksi & Skor">Seleksi</button>
            </div>
          </div>
          <div id="materi-glossary-grid" class="skb-glossary-grid"></div>
        </div>`;
      renderGlossaryInside('materi-glossary-grid');
      return;
    }

    const found = findActiveModule(state.activeId);
    if (!found) {
      panel.classList.add('hidden');
      return;
    }

    const m = found.mod;
    const drillIds = found.kind === 'skd' ? getSkdDrillIds(m) : m.sampleQuestionIds;
    const ctaHref = found.kind === 'skd' ? 'index.html' : 'skb.html';
    const ctaText = found.kind === 'skd' ? 'Lanjut Tryout Full CAT SKD →' : 'Lanjut Tryout CAT SKB →';

    panel.innerHTML = `
      <div class="panel-title-bar">
        <span class="step-heading">${escHtml(m.nomorReg)}</span>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <a href="${ctaHref}" class="btn btn-bkn-save btn-sm-action">${ctaText}</a>
          <button type="button" id="btn-close-mat-detail" class="btn btn-outline btn-sm-action" style="background:#fff;">Tutup Materi ✕</button>
        </div>
      </div>
      <div class="panel-body">
        <h2 class="skb-detail-title">${escHtml(m.judul)}</h2>
        <p class="skb-mod-desc">${escHtml(m.ringkasan)}</p>
        <ul class="skb-mod-list">
          ${m.poinKunci.map((p) => `<li>${escHtml(p)}</li>`).join('')}
        </ul>
        ${renderEmbeddedTable(m.tableType)}
        <div class="skb-fr-callout">
          <strong>Fokus &amp; Jebakan BKN:</strong> ${escHtml(m.catatanFr)}
        </div>
        <div id="materi-inline-drill"></div>
      </div>
    `;

    renderDrillBlock(m, drillIds);
  }

  function bindEvents() {
    document.querySelectorAll('[data-mat-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.group = btn.dataset.matGroup;
        document.querySelectorAll('[data-mat-group]').forEach((b) => {
          const on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-selected', String(on));
        });
        if (state.group === 'kisi') {
          state.activeId = null;
          renderDetailPanel();
        }
        renderMenuSection();
      });
    });

    document.getElementById('input-materi-search').addEventListener('input', (e) => {
      state.query = e.target.value;
      renderMenuSection();
    });

    document.getElementById('materi-menu-container').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-mat-id]');
      if (!btn) return;
      const picked = btn.dataset.matId;
      state.activeId = state.activeId === picked ? null : picked;
      renderMenuSection();
      renderDetailPanel();
      if (state.activeId) {
        const panel = document.getElementById('materi-detail-panel');
        if (panel && panel.scrollIntoView) {
          panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    });

    const detailPanel = document.getElementById('materi-detail-panel');
    detailPanel.addEventListener('click', (e) => {
      if (e.target.id === 'btn-close-mat-detail') {
        state.activeId = null;
        renderMenuSection();
        renderDetailPanel();
        return;
      }

      if (e.target.id === 'btn-toggle-drill-all') {
        const found = findActiveModule(state.activeId);
        if (found) {
          state.drillExpanded[found.mod.id] = !state.drillExpanded[found.mod.id];
          renderDrillBlock(found.mod, found.kind === 'skd' ? getSkdDrillIds(found.mod) : found.mod.sampleQuestionIds);
        }
        return;
      }

      if (e.target.id === 'btn-reset-drill') {
        const found = findActiveModule(state.activeId);
        if (found) {
          const ids = found.kind === 'skd' ? getSkdDrillIds(found.mod) : found.mod.sampleQuestionIds;
          (ids || []).forEach((id) => delete state.drillAnswers[id]);
          renderDrillBlock(found.mod, ids);
        }
        return;
      }

      const optBtn = e.target.closest('[data-drill-qid]');
      if (optBtn) {
        state.drillAnswers[optBtn.dataset.drillQid] = Number(optBtn.dataset.drillOpt);
        const found = findActiveModule(state.activeId);
        if (found) {
          renderDrillBlock(found.mod, found.kind === 'skd' ? getSkdDrillIds(found.mod) : found.mod.sampleQuestionIds);
        }
        return;
      }

      const chip = e.target.closest('[data-mat-glos-cat]');
      if (chip) {
        state.glossaryCat = chip.dataset.matGlosCat;
        document.querySelectorAll('[data-mat-glos-cat]').forEach((b) => b.classList.toggle('active', b === chip));
        renderGlossaryInside('materi-glossary-grid');
      }
    });

    detailPanel.addEventListener('input', (e) => {
      if (e.target.id === 'input-mat-glos-search') {
        state.glossaryQuery = e.target.value;
        renderGlossaryInside('materi-glossary-grid');
      }
    });
  }

  function init() {
    const params = new URLSearchParams(window.location.search);
    const g = params.get('group');
    if (g === 'skd' || g === 'skb' || g === 'kisi') {
      state.group = g;
      document.querySelectorAll('[data-mat-group]').forEach((b) => {
        const on = b.dataset.matGroup === g;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
      });
    }
    const openMod = params.get('modul');
    if (openMod) state.activeId = openMod;

    renderMenuSection();
    renderDetailPanel();
    bindEvents();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
