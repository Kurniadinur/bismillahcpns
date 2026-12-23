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
    ...(appNs.DATA_DRILLING_TIU_FIGURAL || []),
    ...(appNs.DATA_DRILLING_TKP || []),
    ...(appNs.DATA_DRILLING_SKB || [])
  ];

  // Materi & Drill memakai bank soal drill mandiri (terpisah dari paket Tryout SKD/SKB agar tidak plek ketiplek sama)
  const Q_BY_ID = new Map(DRILL_BANK.map((q) => [q.id, q]));
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];

  const SKD_SUBTOPIC_MAP = {
    'skd-tiu-induktif': ['Verbal: Penalaran Induktif'],
    'skd-tiu-silogisme-analitis': ['Verbal: Silogisme', 'Verbal: Penalaran Analitis'],
    'skd-tiu-berhitung-deret': ['Numerik: Berhitung', 'Numerik: Deret Angka', 'Numerik: Deret Angka Bentuk Tabel'],
    'skd-tiu-kuantitatif-kecukupan': ['Numerik: Perbandingan Kuantitatif', 'Numerik: Soal Cerita', 'Numerik: Kecukupan Data'],
    'skd-tiu-figural': ['Figural: Serial Gambar', 'Figural: Analogi Gambar', 'Figural: Penalaran Matriks']
  };

  const TWK_MODULES = (MATERI_TWK && Array.isArray(MATERI_TWK.modul) ? MATERI_TWK.modul : []).map((m) => ({
    id: `skd-twk-${m.id}`,
    klaster: 'TWK',
    subtopikKey: m.subtopik,
    nomorReg: `TWK • ${m.nomor}`,
    judul: m.subtopik,
    subLabel: m.tagline,
    ringkasan: m.target,
    konsepInti: m.konsepInti || [],
    jebakanBKN: m.jebakanBKN || [],
    tableType:
      m.id === 'konsensus'
        ? 'pasalUUD'
        : m.id === 'nasionalisme' || m.id === 'integritas' || m.id === 'bela-negara'
          ? 'pembedaTwk'
          : null
  }));

  const ALL_SKD_MODULES = [
    ...TWK_MODULES,
    ...(SKD_STUDY && Array.isArray(SKD_STUDY.modul) ? SKD_STUDY.modul.filter((m) => m.klaster !== 'TWK') : [])
  ];

  const STORAGE_DRILL_PROGRESS = 'skd2026_drill_progress_v1';

  const state = {
    group: 'skd',
    skdSubFilter: 'ALL',
    query: '',
    activeId: null,
    detailTab: 'materi',
    drillIndex: {},
    drillAnswers: {},
    drillProgress: { answers: {}, catalog: [] },
    glossaryQuery: '',
    glossaryCat: 'ALL'
  };

  function getLocalDateKey(dateObj) {
    const d = dateObj instanceof Date ? dateObj : new Date(dateObj || Date.now());
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function buildModuleCatalogSnapshot() {
    const skdList = ALL_SKD_MODULES.map((m) => {
      const ids = getSkdDrillIds(m);
      return {
        id: m.id,
        kind: 'skd',
        klaster: m.klaster || 'SKD',
        nomorReg: m.nomorReg || m.klaster,
        judul: m.judul,
        drillIds: ids,
        totalDrill: ids.length
      };
    });
    const skbList = (SKB_STUDY && Array.isArray(SKB_STUDY.modul) ? SKB_STUDY.modul : []).map((m) => {
      const ids = getSkbDrillIds(m);
      return {
        id: m.id,
        kind: 'skb',
        klaster: 'SKB',
        nomorReg: m.nomorReg || 'SKB',
        judul: m.judul,
        drillIds: ids,
        totalDrill: ids.length
      };
    });
    return [...skdList, ...skbList];
  }

  function loadDrillProgress() {
    let parsed = null;
    try {
      const raw = localStorage.getItem(STORAGE_DRILL_PROGRESS);
      if (raw) parsed = JSON.parse(raw);
    } catch {
      parsed = null;
    }
    const answers = parsed && parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {};
    state.drillProgress = {
      answers,
      catalog: buildModuleCatalogSnapshot()
    };
    state.drillAnswers = {};
    Object.keys(answers).forEach((qid) => {
      const rec = answers[qid];
      if (rec && typeof rec.picked === 'number') {
        state.drillAnswers[qid] = rec.picked;
      }
    });
  }

  function saveDrillProgress() {
    try {
      state.drillProgress.catalog = buildModuleCatalogSnapshot();
      localStorage.setItem(
        STORAGE_DRILL_PROGRESS,
        JSON.stringify({
          updatedAt: new Date().toISOString(),
          catalog: state.drillProgress.catalog,
          answers: state.drillProgress.answers || {}
        })
      );
    } catch {
      // ignore storage quota/private mode errors
    }
  }

  function recordDrillAnswer(modObj, kind, qid, picked) {
    const q = Q_BY_ID.get(qid);
    if (!q) return;
    const isTkp = q.kategori === 'TKP' && Array.isArray(q.bobot);
    const bestIdx = isTkp ? q.bobot.indexOf(5) : q.kunci;
    const tkpScore = isTkp ? Number(q.bobot[picked] || 0) : null;
    const isRight = isTkp ? tkpScore === 5 : picked === q.kunci;
    const klaster = kind === 'skb' ? 'SKB' : (q.kategori || (modObj && modObj.klaster) || 'SKD');
    const now = new Date();

    state.drillAnswers[qid] = picked;
    state.drillProgress.answers[qid] = {
      picked,
      bestIdx,
      isRight,
      isTkp,
      tkpScore,
      klaster,
      modulId: modObj ? modObj.id : '',
      subtopik: q.subtopik || '',
      dateKey: getLocalDateKey(now),
      updatedAt: now.toISOString()
    };
    saveDrillProgress();
  }

  function getModuleDrillDoneCount(ids) {
    let done = 0;
    (ids || []).forEach((id) => {
      if (typeof state.drillAnswers[id] === 'number') done += 1;
    });
    return done;
  }

  function formatCardDrillState(done, total) {
    if (!total) return '0 Drill →';
    if (done >= total) return `<span class="badge badge-emerald">✓ ${done}/${total}</span>`;
    if (done > 0) return `<span class="badge badge-blue">${done}/${total} Drill</span>`;
    return `${total} Drill →`;
  }

  function getSkdDrillIds(mod) {
    if (mod.klaster === 'TWK' && mod.subtopikKey) {
      return DRILL_BANK.filter((q) => q.kategori === 'TWK' && q.subtopik === mod.subtopikKey).map((q) => q.id);
    }
    const base = Array.isArray(mod.drillIds) ? mod.drillIds : [];
    const subs = SKD_SUBTOPIC_MAP[mod.id] || [];
    if (!subs.length) return base;
    const extra = DRILL_BANK.filter((q) => subs.includes(q.subtopik)).map((q) => q.id);
    return [...new Set([...base, ...extra])];
  }

  function getSkbDrillIds(mod) {
    const byMod = (appNs.DATA_DRILLING_SKB || []).filter((q) => q.modulId === mod.id).map((q) => q.id);
    if (byMod.length) return byMod;
    return Array.isArray(mod.sampleQuestionIds) ? mod.sampleQuestionIds : [];
  }

  function escHtml(str) {
    return String(str == null ? '' : str)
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

  function formatSoalHtml(text) {
    return formatRichInline(text).replace(/\n/g, '<br>');
  }

  function klasterBadgeClass(klaster) {
    if (klaster === 'TWK') return 'badge-rose';
    if (klaster === 'TIU') return 'badge-indigo';
    if (klaster === 'TKP') return 'badge-emerald';
    return 'badge-blue';
  }

  function renderEmbeddedTable(tableType) {
    if (tableType === 'pembedaTwk' && MATERI_TWK && MATERI_TWK.cheatsheets) {
      const pembeda = MATERI_TWK.cheatsheets.pembeda || [];
      return `
      <div class="skb-detail-table-wrap">
        <h4 class="skb-mini-heading">Matriks Pembeda Nasionalisme vs Integritas vs Bela Negara</h4>
        <div class="table-wrap">
          <table class="data-table skb-mini-table">
            <thead><tr><th>Aspek</th><th>Nasionalisme</th><th>Integritas</th><th>Bela Negara</th></tr></thead>
            <tbody>${pembeda.map((r) => `<tr><td><strong>${escHtml(r.aspek)}</strong></td><td>${escHtml(r.nasionalisme)}</td><td>${escHtml(r.integritas)}</td><td>${escHtml(r.belaNegara)}</td></tr>`).join('')}</tbody>
          </table>
        </div>
      </div>`;
    }

    if (tableType === 'pasalUUD' && MATERI_TWK && MATERI_TWK.cheatsheets) {
      const pasal = MATERI_TWK.cheatsheets.pasalUUD || [];
      return `
      <div class="skb-detail-table-wrap">
        <h4 class="skb-mini-heading">Pasal Kunci UUD NRI 1945 (Langganan FR)</h4>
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
              <tr><th>Pecahan</th><th>Desimal</th><th>Persen</th><th>Pecahan</th><th>Desimal</th><th>Persen</th></tr>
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
              <tr><th>Predikat Kinerja</th><th>Pengali</th><th>Ahli Pertama (12,5)</th><th>Ahli Muda (25)</th><th>Ahli Madya (37,5)</th><th>Ahli Utama (50)</th></tr>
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
              <tr><th>Hasil Kerja \\ Perilaku Kerja</th><th>Di Bawah Ekspektasi</th><th>Sesuai Ekspektasi</th><th>Di Atas Ekspektasi</th></tr>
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
              <tr><th>Tingkat</th><th>Akumulasi Hari / Tahun</th><th>Jenis Hukuman Disiplin</th></tr>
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
      <div style="margin-top:4px;">
        <div style="margin-bottom:14px;">
          <span class="badge badge-blue">${escHtml(REG_2026.nama)} (${escHtml(REG_2026.tanggal)})</span>
          <h3 style="margin:8px 0 4px;color:var(--navy);">Ambang Batas Resmi &amp; Kisi-Kisi SKD CPNS 2026</h3>
          <p style="margin:0 0 12px;color:var(--text-muted);font-size:13.5px;">Total <strong>110 butir soal</strong> dikerjakan dalam <strong>100 menit</strong> (130 menit disabilitas netra) dengan skor maksimal <strong>550</strong>.</p>
          <div class="table-wrap">
            <table class="data-table skb-mini-table">
              <thead>
                <tr><th>Jalur Formasi</th><th>TWK (30 Soal)</th><th>TIU (35 Soal)</th><th>TKP (45 Soal)</th><th>Total Minimal</th></tr>
              </thead>
              <tbody>
                <tr><td><strong>Kebutuhan Umum</strong></td><td>≥ 65 (+5 / 0)</td><td>≥ 80 (+5 / 0)</td><td>≥ 166 (Skala 1–5)</td><td>Memenuhi ketiga PG subtes</td></tr>
                <tr><td><strong>Cum Laude &amp; Diaspora</strong></td><td>Mengikuti kumulatif</td><td>≥ 85</td><td>Mengikuti kumulatif</td><td><strong>≥ 311</strong></td></tr>
                <tr><td><strong>Disabilitas &amp; Papua</strong></td><td>Mengikuti kumulatif</td><td>≥ 60</td><td>Mengikuti kumulatif</td><td><strong>≥ 286</strong></td></tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="kisi-grid">${subtesCards}</div>
      </div>`;
  }

  function getMenuCardsHtml() {
    const q = state.query.trim().toLowerCase();
    const skdMods = ALL_SKD_MODULES.filter((m) => {
      if (state.skdSubFilter !== 'ALL' && m.klaster !== state.skdSubFilter) return false;
      if (!q) return true;
      const nestedPts = (m.konsepInti || []).flatMap((sec) => [sec.judul, ...(sec.poin || [])]);
      return [
        m.klaster,
        m.nomorReg,
        m.judul,
        m.subLabel,
        m.ringkasan,
        m.catatanFr || '',
        ...(m.jebakanBKN || []),
        ...(m.poinKunci || []),
        ...nestedPts
      ]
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

    const showShortcutSkd =
      state.skdSubFilter === 'ALL' &&
      (!q ||
        'shortcut trik cepat tips waktu 100 menit twk tiu tkp operator biner diamond xor kecukupan data silogisme analitis teleskopik figural eyd'
          .includes(q));
    const showCheatTiu =
      state.skdSubFilter === 'ALL' &&
      (!q ||
        (SKD_STUDY && SKD_STUDY.cheatSheetTiu.some((r) => `${r.item} ${r.nilai}`.toLowerCase().includes(q))) ||
        'rumus cepat pecahan logika tiu tkp passing grade'.includes(q));
    const showKisi =
      state.skdSubFilter === 'ALL' &&
      (!q || 'kisi-kisi kepmenpanrb 674 2026 passing grade ambang batas umum cum laude disabilitas'.includes(q));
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
          const ids = getSkdDrillIds(m);
          const done = getModuleDrillDoneCount(ids);
          return `
          <button type="button" class="skb-reg-menu-btn" data-mat-id="${escHtml(m.id)}" role="listitem">
            <div class="skb-reg-menu-top">
              <span class="badge ${klasterBadgeClass(m.klaster)}">${escHtml(m.nomorReg)}</span>
              <span class="skb-reg-menu-state">${formatCardDrillState(done, ids.length)}</span>
            </div>
            <div class="skb-reg-menu-title">${escHtml(m.judul)}</div>
            <div class="skb-reg-menu-sub mat-clamp-2">${escHtml(m.subLabel)}</div>
          </button>`;
        })
        .join('');

      const toolShortcutSkd = showShortcutSkd
        ? `<button type="button" class="skb-reg-menu-btn skb-reg-menu-tool" data-mat-id="tool-shortcut-skd" role="listitem">
            <div class="skb-reg-menu-top">
              <span class="badge badge-emerald">Strategi Cepat SKD</span>
              <span class="skb-reg-menu-state">Buka →</span>
            </div>
            <div class="skb-reg-menu-title">Shortcut &amp; Trik Cepat Segala Jenis Soal SKD</div>
            <div class="skb-reg-menu-sub mat-clamp-2">Alokasi 100 menit, eliminasi TWK/TKP, rumus TIU, operator ◇ &amp; figural</div>
          </button>`
        : '';

      const toolTiu = showCheatTiu
        ? `<button type="button" class="skb-reg-menu-btn skb-reg-menu-tool" data-mat-id="tool-cheat-tiu" role="listitem">
            <div class="skb-reg-menu-top">
              <span class="badge badge-amber">Rumus Cepat SKD</span>
              <span class="skb-reg-menu-state">Buka →</span>
            </div>
            <div class="skb-reg-menu-title">Cheat-Sheet Rumus Cepat TIU, Logika &amp; TKP</div>
            <div class="skb-reg-menu-sub mat-clamp-2">Pecahan istimewa, aljabar cepat, ekuivalensi logika &amp; trik skor 5</div>
          </button>`
        : '';

      const toolKisi = showKisi
        ? `<button type="button" class="skb-reg-menu-btn skb-reg-menu-tool" data-mat-id="tool-kisi-2026" role="listitem">
            <div class="skb-reg-menu-top">
              <span class="badge badge-blue">KepmenPANRB 674/2026</span>
              <span class="skb-reg-menu-state">Buka →</span>
            </div>
            <div class="skb-reg-menu-title">Kisi-Kisi Resmi &amp; Nilai Ambang Batas 2026</div>
            <div class="skb-reg-menu-sub mat-clamp-2">Rincian pembaruan submateri 2026 &amp; tabel PG semua jalur</div>
          </button>`
        : '';

      if (skdCards || toolShortcutSkd || toolTiu || toolKisi) {
        blocks.push(`
          <div class="mat-section-block">
            <div class="mat-section-head">
              <h3>Materi &amp; Drill SKD (TWK, TIU &amp; TKP)</h3>
              <span class="badge badge-indigo">${skdMods.length} Modul</span>
            </div>
            <div class="skb-reg-menu-grid" role="list">${skdCards}${toolShortcutSkd}${toolTiu}${toolKisi}</div>
          </div>
        `);
      }
    }

    if (state.group === 'all' || state.group === 'skb') {
      const skbCards = skbMods
        .map((m) => {
          const ids = getSkbDrillIds(m);
          const done = getModuleDrillDoneCount(ids);
          return `
          <button type="button" class="skb-reg-menu-btn" data-mat-id="${escHtml(m.id)}" role="listitem">
            <div class="skb-reg-menu-top">
              <span class="badge badge-blue">${escHtml(m.nomorReg)}</span>
              <span class="skb-reg-menu-state">${formatCardDrillState(done, ids.length)}</span>
            </div>
            <div class="skb-reg-menu-title">${escHtml(m.judul)}</div>
            <div class="skb-reg-menu-sub mat-clamp-2">${escHtml(m.subLabel)}</div>
          </button>`;
        })
        .join('');

      const toolCheatSkb = showCheatSkb
        ? `<button type="button" class="skb-reg-menu-btn skb-reg-menu-tool" data-mat-id="tool-cheat-skb" role="listitem">
            <div class="skb-reg-menu-top">
              <span class="badge badge-amber">Hafalan Cepat SKB</span>
              <span class="skb-reg-menu-state">Buka →</span>
            </div>
            <div class="skb-reg-menu-title">Cheat-Sheet Angka Kunci &amp; Batas Waktu SKB</div>
            <div class="skb-reg-menu-sub mat-clamp-2">15 angka wajib hafal: AK, BUP, Cuti, Bolos, BPASN &amp; 5 Thn Pindah</div>
          </button>`
        : '';

      const toolGlosSkb = showGlosSkb
        ? `<button type="button" class="skb-reg-menu-btn skb-reg-menu-tool" data-mat-id="tool-glos-skb" role="listitem">
            <div class="skb-reg-menu-top">
              <span class="badge badge-emerald">46 Istilah Resmi</span>
              <span class="skb-reg-menu-state">Buka →</span>
            </div>
            <div class="skb-reg-menu-title">Kamus Singkatan Kepegawaian &amp; SDMA</div>
            <div class="skb-reg-menu-sub mat-clamp-2">JPT, NSPK, CLTN, DPCP, PDHTAPS, MHPK, FES, I-Dis, BPASN, SPIP</div>
          </button>`
        : '';

      if (skbCards || toolCheatSkb || toolGlosSkb) {
        blocks.push(`
          <div class="mat-section-block">
            <div class="mat-section-head">
              <h3>Materi &amp; Drill SKB — Analis SDM Aparatur Ahli Pertama</h3>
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
      : '<p style="color:var(--text-muted);margin:10px 0;">Tidak ada modul atau istilah yang cocok dengan kata kunci pencarian.</p>';
  }

  function renderMenuSection() {
    const catalog = document.getElementById('materi-catalog-box');
    const tabsBar = document.getElementById('materi-tabs-bar');
    const subPills = document.getElementById('mat-subfilter-pills');
    const container = document.getElementById('materi-menu-container');
    const badge = document.getElementById('materi-count-badge');

    const isFocused = !!state.activeId;
    if (catalog) catalog.classList.toggle('hidden', isFocused);
    if (tabsBar) tabsBar.classList.toggle('hidden', isFocused);
    if (isFocused || !container) return;

    const showSkdSubs = state.group === 'skd' || state.group === 'all';
    if (subPills) subPills.classList.toggle('hidden', !showSkdSubs);
    const searchEl = document.getElementById('input-materi-search');
    if (searchEl) searchEl.closest('.mat-toolbar-row').classList.toggle('hidden', state.group === 'kisi');

    if (badge) {
      if (state.group === 'skd') badge.textContent = '13 Modul + 3 Alat';
      else if (state.group === 'skb') badge.textContent = '12 Regulasi + Kamus';
      else if (state.group === 'kisi') badge.textContent = 'KepmenPANRB 674/2026';
      else badge.textContent = '25 Modul + 5 Alat Bantu';
    }

    container.innerHTML = getMenuCardsHtml();
  }

  function renderDrillStepper(modObj, drillIds) {
    const host = document.getElementById('materi-inline-drill');
    if (!host) return;

    const items = (drillIds || []).map((id) => Q_BY_ID.get(id)).filter(Boolean);
    if (!items.length) {
      host.innerHTML = '<p style="color:var(--text-muted);">Belum ada soal drill untuk modul ini.</p>';
      return;
    }

    let curIdx = Number(state.drillIndex[modObj.id] || 0);
    if (curIdx < 0 || curIdx >= items.length) curIdx = 0;
    state.drillIndex[modObj.id] = curIdx;

    let answeredCount = 0;
    let nonTkpCorrect = 0;
    let nonTkpAnswered = 0;
    let tkpEarned = 0;
    let tkpMax = 0;

    items.forEach((q) => {
      const picked = state.drillAnswers[q.id];
      if (typeof picked === 'number') {
        answeredCount += 1;
        if (q.kategori === 'TKP' && Array.isArray(q.bobot)) {
          tkpMax += 5;
          tkpEarned += Number(q.bobot[picked] || 0);
        } else {
          nonTkpAnswered += 1;
          if (picked === q.kunci) nonTkpCorrect += 1;
        }
      }
    });

    const summaryText =
      answeredCount === 0
        ? 'Pilih jawaban A–E untuk cek pembahasan langsung'
        : tkpMax > 0 && nonTkpAnswered === 0
          ? `Skor TKP: <strong>${tkpEarned}/${tkpMax}</strong> (${answeredCount}/${items.length} dijawab)`
          : `Benar <strong>${nonTkpCorrect}</strong> dari ${answeredCount} dijawab (${items.length} soal)`;

    const navChips = items
      .map((item, idx) => {
        const picked = state.drillAnswers[item.id];
        const hasAns = typeof picked === 'number';
        const isTkp = item.kategori === 'TKP' && Array.isArray(item.bobot);
        const bestIdx = isTkp ? item.bobot.indexOf(5) : item.kunci;
        let stateCls = '';
        if (hasAns) {
          stateCls = picked === bestIdx ? 'mat-dot-ok' : isTkp && item.bobot[picked] >= 4 ? 'mat-dot-mid' : 'mat-dot-bad';
        }
        return `<button type="button" class="mat-drill-num ${stateCls} ${idx === curIdx ? 'current' : ''}" data-drill-jump="${idx}">${idx + 1}</button>`;
      })
      .join('');

    const q = items[curIdx];
    const picked = state.drillAnswers[q.id];
    const hasAns = typeof picked === 'number';
    const isTkp = q.kategori === 'TKP' && Array.isArray(q.bobot);
    const bestIdx = isTkp ? q.bobot.indexOf(5) : q.kunci;
    const isRight = hasAns && picked === bestIdx;
    const tkpWeight = isTkp && hasAns ? q.bobot[picked] : 0;
    const isVisualOpts = Array.isArray(q.opsiVisual) && Figural;

    const visualHtml =
      q.visual && Figural ? `<div class="question-visual" style="margin-bottom:12px;">${Figural.renderPromptVisual(q.visual)}</div>` : '';

    const optsHtml = q.opsi
      .map((optText, oIdx) => {
        let cls = 'option-item';
        if (isVisualOpts) cls += ' option-visual-card';
        if (hasAns) {
          if (oIdx === bestIdx) cls += ' option-correct';
          else if (oIdx === picked && oIdx !== bestIdx) cls += ' option-wrong';
        }
        const weightTag =
          hasAns && isTkp
            ? `<span class="badge ${q.bobot[oIdx] === 5 ? 'badge-emerald' : q.bobot[oIdx] === 4 ? 'badge-blue' : 'badge-amber'}" style="margin-left:auto;">Poin ${q.bobot[oIdx]}</span>`
            : '';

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
          <span class="opt-text">${formatRichInline(optText)}</span>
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
        ? `Poin ${tkpWeight}/5 • Pilihan Kamu ${LETTERS[picked]}`
        : isRight
          ? 'Jawaban Tepat!'
          : `Kurang Tepat (Pilihan Kamu: ${LETTERS[picked]})`;

      explainHtml = `
      <div class="instant-explain" style="margin-top:14px;">
        <div class="explain-head">
          <span class="badge ${statusCls}">${statusTxt}</span>
          <strong>${isTkp ? `Poin 5: ${LETTERS[bestIdx]}` : `Kunci: ${LETTERS[bestIdx]}`}</strong>
        </div>
        <p class="explain-body">${formatRichInline(q.pembahasan)}</p>
      </div>`;
    }

    host.innerHTML = `
      <div class="mat-drill-workspace">
        <div class="mat-drill-topbar">
          <div>
            <strong>Drill #${curIdx + 1} dari ${items.length}</strong>
            <span class="mat-drill-score-txt">${summaryText}</span>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <a href="progres.html?tab=drill" class="btn btn-outline btn-sm-action">Progres Drill →</a>
            ${answeredCount > 0 ? '<button type="button" id="btn-reset-drill" class="btn btn-ghost btn-sm-action">Ulangi Drill</button>' : ''}
          </div>
        </div>

        <div class="mat-drill-numstrip" aria-label="Nomor soal drill">${navChips}</div>

        <article class="mat-drill-card">
          <div class="skb-inline-qhead">
            <span class="badge badge-blue">Soal ${curIdx + 1}/${items.length}</span>
            <span class="calc-hint" style="display:inline;">${escHtml(q.subtopik || q.kategori)} • ${escHtml(q.id)}</span>
          </div>
          <p class="mat-drill-stem">${formatSoalHtml(q.soal)}</p>
          ${visualHtml}
          <div class="${isVisualOpts ? 'options-list options-visual-grid' : 'options-list'}">${optsHtml}</div>
          ${explainHtml}
        </article>

        <div class="mat-drill-footer-nav">
          <button type="button" id="btn-drill-prev" class="btn btn-outline" ${curIdx === 0 ? 'disabled' : ''}>← Soal Sebelumnya</button>
          <button type="button" id="btn-drill-next" class="btn btn-bkn-save" ${curIdx === items.length - 1 ? 'disabled' : ''}>Soal Berikutnya →</button>
        </div>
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
    const skd = ALL_SKD_MODULES.find((m) => m.id === id) || null;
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

    if (state.activeId === 'tool-shortcut-skd') {
      panel.innerHTML = `
        <div class="panel-title-bar">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <button type="button" id="btn-close-mat-detail" class="btn btn-outline btn-sm-action" style="background:#fff;">← Daftar Modul</button>
            <span class="step-heading">Shortcut &amp; Trik Cepat Segala Jenis Soal SKD</span>
          </div>
          <a href="index.html" class="btn btn-bkn-save btn-sm-action">Simulasi CAT SKD →</a>
        </div>
        <div class="panel-body mat-reading-body">
          <p class="skb-mod-desc">Panduan universal memangkas waktu pengerjaan untuk seluruh tipe soal TWK, TIU, dan TKP — fokus pada teknik baca cepat, rumus sekali tembak, serta eliminasi opsi jebakan.</p>

          <details class="mat-sec-collapse" open>
            <summary>1. Strategi Waktu 100 Menit &amp; Aturan 60 Detik <span class="badge badge-emerald">Wajib</span></summary>
            <div class="mat-sec-collapse-body">
              <div class="table-wrap" style="margin-bottom:10px;">
                <table class="data-table skb-mini-table">
                  <thead><tr><th>Kategori</th><th>Jumlah</th><th>Target Waktu</th><th>Batas / Soal</th><th>Urutan</th></tr></thead>
                  <tbody>
                    <tr><td><strong>TKP</strong></td><td>45</td><td>26–28 menit</td><td>~35 detik</td><td><strong>Ke-1</strong> (panen poin 1–5)</td></tr>
                    <tr><td><strong>TWK</strong></td><td>30</td><td>20–22 menit</td><td>~40–45 detik</td><td><strong>Ke-2</strong> (kata kunci &amp; struktur)</td></tr>
                    <tr><td><strong>TIU</strong></td><td>35</td><td>40–45 menit</td><td>~65–75 detik</td><td><strong>Ke-3</strong> (2 putaran: cepat → berat)</td></tr>
                    <tr><td><strong>Cadangan</strong></td><td>—</td><td>7–10 menit</td><td>—</td><td>Selesaikan Ragu-Ragu &amp; pastikan 0 kosong</td></tr>
                  </tbody>
                </table>
              </div>
              <ul>
                <li><strong>Aturan 60 Detik:</strong> bila buntu lebih dari 60 detik, pilih opsi paling masuk akal → klik <em>Tandai Ragu-Ragu</em> → <em>Lewatkan</em>. Jangan korbankan 3–4 soal mudah demi 1 soal sulit.</li>
                <li><strong>0 Nomor Kosong:</strong> SKD tidak memiliki pengurangan nilai; 30 detik terakhir wajib isi semua nomor yang belum terjawab.</li>
              </ul>
            </div>
          </details>

          <details class="mat-sec-collapse">
            <summary>2. Shortcut TWK: Kata Kunci, Pembeda 3 Klaster &amp; EYD V <span class="badge badge-rose">30 Soal</span></summary>
            <div class="mat-sec-collapse-body">
              <ul>
                <li><strong>Baca kalimat tanya paling akhir dulu:</strong> tentukan apakah soal menguji pengamalan sila, pasal UUD, klaster sikap, atau tata bahasa sebelum membaca paragraf panjang.</li>
                <li><strong>Pemicu 1 kata → Pasal UUD:</strong> Pemakzulan = <code>Pasal 7A–7B</code> • Perppu/kegentingan = <code>Pasal 22</code> • BPK = <code>Pasal 23E</code> • Beragama = <code>Pasal 29(2)</code> • Pembatasan HAM = <code>Pasal 28J(2)</code>.</li>
              </ul>
              <div class="table-wrap" style="margin:8px 0;">
                <table class="data-table skb-mini-table">
                  <thead><tr><th>Klaster</th><th>Ciri Cepat di Soal</th></tr></thead>
                  <tbody>
                    <tr><td><strong>Nasionalisme</strong></td><td>Identitas, cinta produk lokal, menghargai pahlawan, persatuan bangsa.</td></tr>
                    <tr><td><strong>Bela Negara</strong></td><td>Menangkal ancaman nyata/non-militer (hoaks, siber, krisis pangan, kedaulatan).</td></tr>
                    <tr><td><strong>Integritas</strong></td><td>Kejujuran, etika jabatan, tolak gratifikasi/SPJ fiktif, lapor penyimpangan.</td></tr>
                  </tbody>
                </table>
              </div>
              <ul>
                <li><strong>Bahasa Indonesia (EYD V):</strong> langsung cari <em>pembunuh subjek</em> di awal kalimat (<code>Bagi</code>, <code>Dalam</code>, <code>Untuk</code>, <code>Kepada</code>, <code>Menurut</code> + kata kerja pasif) dan pleonasme (<code>agar supaya</code>, <code>para hadirin</code>).</li>
                <li><strong>Tiga titik cek EYD V:</strong> bentuk terikat serangkai (<code>pascapandemi</code>), Rupiah tanpa titik/spasi (<code>Rp25.000.000,00</code>), gelar depan <code>Dr.</code> (doktor) vs <code>dr.</code> (dokter).</li>
                <li><strong>Gagasan utama paragraf:</strong> baca kalimat pertama dan terakhir dulu.</li>
              </ul>
            </div>
          </details>

          <details class="mat-sec-collapse">
            <summary>3. Shortcut TIU Verbal: Induktif, Silogisme, Negasi &amp; Analitis <span class="badge badge-indigo">Verbal</span></summary>
            <div class="mat-sec-collapse-body">
              <ul>
                <li><strong>Penalaran Induktif (bacaan panjang):</strong> baca kalimat tanya paling bawah dulu. Ubah klaim ke panah <code>X → Y</code>. Untuk <em>memperlemah</em>, cari faktor lain <code>Z</code>; untuk <em>asumsi tersirat</em>, lakukan <strong>uji negasi</strong> (balik opsi jadi TIDAK—jika klaim runtuh, itulah asumsinya). Buang opsi berlabel absolut (<em>semua/pasti/selalu</em>) bila tak ditegaskan teks.</li>
                <li><strong>Silogisme &amp; Ekuivalensi:</strong> <code>P → Q ≡ ¬Q → ¬P ≡ ¬P ∨ Q</code>.</li>
                <li><strong>Negasi Implikasi Tunggal:</strong> <code>¬(P → Q) ≡ P ∧ ¬Q</code> (hapus "Jika... maka...", ubah jadi "DAN tidak...").</li>
                <li><strong>Negasi Implikasi Majemuk:</strong> <code>¬(P → (Q ∧ R)) ≡ P ∧ (¬Q ∨ ¬R)</code> — pertahankan syarat depan, ganti <em>dan</em> menjadi <em>atau</em>, lalu negasikan dua belakangnya.</li>
                <li><strong>Penalaran Analitis (urutan/jadwal/tim):</strong> gambar slot kosong 1 baris → masukkan syarat paling kaku dulu → langsung eliminasi opsi A–E tanpa menyusun semua kemungkinan.</li>
              </ul>
            </div>
          </details>

          <details class="mat-sec-collapse">
            <summary>4. Shortcut TIU Numerik: Berhitung, Operator ◇, Cerita &amp; Kecukupan Data <span class="badge badge-indigo">Numerik</span></summary>
            <div class="mat-sec-collapse-body">
              <ul>
                <li><strong>Pembagian dulu, baru bulatkan:</strong> pada <code>(699 × 195) ÷ 15</code>, bagi <code>195 ÷ 15 = 13</code> dulu, lalu <code>700 × 13 = 9.100</code>.</li>
                <li><strong>Perkalian berantai teleskopik:</strong> pada <code>(1−1/3)(1−1/4)⋯(1−1/n)</code> = <code>(2/3)(3/4)⋯((n−1)/n)</code>, coret tengahnya → tersisa <code>2/n</code>.</li>
                <li><strong>Akar desimal:</strong> akar angka bulatnya lalu bagi dua jumlah digit belakang koma (<code>√0,0144 = 0,12</code>).</li>
                <li><strong>Operator biner buatan (<code>◇</code>, <code>*</code>, <code>#</code>, <code>@</code>):</strong> sederhanakan rumusnya dulu sebelum substitusi angka (mis. <code>(p²−q²)/(p−q) + 2p = 3p + q</code>).</li>
                <li><strong>Tambahan pekerja (proyek terhenti):</strong> <code>Δp = (pekerja × hari_henti) ÷ sisa_hari_bersih</code>.</li>
                <li><strong>Kecepatan menyusul:</strong> <code>t_susul = (v_awal × Δt) ÷ (v_pengejar − v_awal)</code> (dihitung setelah pengejar berangkat).</li>
                <li><strong>Diskon beruntun:</strong> <code>d₁ + d₂ − (d₁ × d₂)/100</code>.</li>
                <li><strong>Perbandingan P vs Q:</strong> cek identitas aljabar dulu (mis. <code>(a+b)² − 4ab = (a−b)²</code>). Jika domain bilangan real tak nol, uji 3 angka jebakan: <code>t = 2</code>, <code>t = 1/2</code>, dan <code>t = −2</code>; bila tanda berubah, langsung pilih <em>tidak dapat ditentukan</em>.</li>
                <li><strong>Kecukupan Data (jangan hitung hasil akhir!):</strong> cukup cek apakah jawabannya <em>unik</em>. Satu persamaan linier 2 variabel tidak cukup; pangkat genap (<code>z² = 81</code> → 2 akar) tidak cukup, pangkat ganjil (<code>z³ = −729</code> → 1 akar) cukup; rata-rata gabungan butuh <em>rasio</em> jumlah, bukan sekadar selisih.</li>
                <li><strong>Deret &amp; Tabel:</strong> bila naik-turun, pisah larik ganjil-genap atau cek pola 2 operasi bergantian (mis. <code>×2, −3</code>). Pada tabel baris, uji cepat <code>(Col1+Col2)×k</code>, <code>Col1×Col2±k</code>, dan <code>Col1²±Col2</code>.</li>
              </ul>
            </div>
          </details>

          <details class="mat-sec-collapse">
            <summary>5. Shortcut TIU Figural: Matriks XOR, Serial Tengah &amp; Rotasi <span class="badge badge-indigo">Figural</span></summary>
            <div class="mat-sec-collapse-body">
              <ul>
                <li><strong>Matriks 3×3 / XOR:</strong> jangan bandingkan seluruh gambar! Lacak <strong>1 elemen saja</strong> dulu (mis. garis diagonal). Jika muncul di dua sel awal, elemen hilang di sel ke-3 → langsung coret opsi yang salah. Dua elemen saja biasanya sudah menyisakan 1 jawaban.</li>
                <li><strong>Serial dengan <code>?</code> di posisi tengah:</strong> baca pola perubahan dari 3 → 4 → 5 terlebih dahulu, lalu balik arahnya untuk menebak posisi ke-2.</li>
                <li><strong>Rotasi &amp; Pencerminan:</strong> tandai 1 sudut/ujung panah saja dan ikuti perpindahannya (<code>90° CW</code>: kanan → bawah → kiri → atas).</li>
              </ul>
            </div>
          </details>

          <details class="mat-sec-collapse">
            <summary>6. Shortcut TKP: Saring Cepat Skor 5 vs Skor 4 <span class="badge badge-emerald">45 Soal</span></summary>
            <div class="mat-sec-collapse-body">
              <p style="margin-top:0;">Singkirkan 3 opsi yang jelas pasif, emosional, melanggar SOP/data, atau melempar tanggung jawab. Fokus bandingkan 2 opsi terbaik dengan kompas 6 aspek:</p>
              <div class="table-wrap" style="margin-bottom:8px;">
                <table class="data-table skb-mini-table">
                  <thead><tr><th>Aspek</th><th>Pola Utama Skor 5</th></tr></thead>
                  <tbody>
                    <tr><td><strong>Pelayanan Publik</strong></td><td>Proaktif + solusi alternatif + komunikasi adil ke antrean/pihak rentan.</td></tr>
                    <tr><td><strong>Jejaring Kerja</strong></td><td>Kolaborasi setara + win-win + tetap patuh aturan/privasi data (UU PDP).</td></tr>
                    <tr><td><strong>Profesionalisme</strong></td><td>Tanggung jawab penuh + cari akar masalah + perbaiki sistem + utamakan dinas.</td></tr>
                    <tr><td><strong>Sosial Budaya</strong></td><td>Hargai adat/agama/perbedaan sambil menjaga netralitas &amp; aturan.</td></tr>
                    <tr><td><strong>TIK</strong></td><td>Adaptif teknologi + keamanan siber/phishing + verifikasi &amp; pelindungan data.</td></tr>
                    <tr><td><strong>Anti-Radikalisme</strong></td><td>Tenang + edukasi/counter-narasi moderat + lapor saluran resmi/atasan.</td></tr>
                  </tbody>
                </table>
              </div>
              <p style="margin-bottom:0;"><strong>Cheat Rule Skor 5 vs 4:</strong> jika dua opsi sama-sama baik, pilih opsi yang <strong>menyelesaikan masalah hari ini sekaligus mencegah masalah terulang</strong> (sistem/SOP/edukasi/koordinasi resmi).</p>
            </div>
          </details>
        </div>`;
      return;
    }

    if (state.activeId === 'tool-cheat-tiu') {
      panel.innerHTML = `
        <div class="panel-title-bar">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <button type="button" id="btn-close-mat-detail" class="btn btn-outline btn-sm-action" style="background:#fff;">← Daftar Modul</button>
            <span class="step-heading">Cheat-Sheet Rumus Cepat TIU, Logika &amp; Trik TKP</span>
          </div>
        </div>
        <div class="panel-body mat-reading-body">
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
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <button type="button" id="btn-close-mat-detail" class="btn btn-outline btn-sm-action" style="background:#fff;">← Daftar Modul</button>
            <span class="step-heading">Kisi-Kisi Resmi &amp; Nilai Ambang Batas SKD 2026</span>
          </div>
        </div>
        <div class="panel-body">${renderKisiFullHtml()}</div>`;
      return;
    }

    if (state.activeId === 'tool-cheat-skb') {
      panel.innerHTML = `
        <div class="panel-title-bar">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <button type="button" id="btn-close-mat-detail" class="btn btn-outline btn-sm-action" style="background:#fff;">← Daftar Modul</button>
            <span class="step-heading">Cheat-Sheet Angka Kunci &amp; Batas Waktu SKB SDMA</span>
          </div>
        </div>
        <div class="panel-body mat-reading-body">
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
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <button type="button" id="btn-close-mat-detail" class="btn btn-outline btn-sm-action" style="background:#fff;">← Daftar Modul</button>
            <span class="step-heading">Kamus Singkatan Resmi Kepegawaian &amp; SDMA</span>
          </div>
          <span class="badge badge-emerald" id="materi-glos-count">${SKB_STUDY.glosarium.length} Istilah</span>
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
    const drillIds = found.kind === 'skd' ? getSkdDrillIds(m) : getSkbDrillIds(m);
    const ctaHref = found.kind === 'skd' ? 'index.html' : 'skb.html';
    const ctaText = found.kind === 'skd' ? 'Simulasi CAT SKD →' : 'Simulasi CAT SKB →';
    const isDrillTab = state.detailTab === 'drill';

    const bodyContentHtml =
      Array.isArray(m.konsepInti) && m.konsepInti.length
        ? m.konsepInti
            .map(
              (sec, idx) => `
            <details class="mat-sec-collapse" ${idx === 0 ? 'open' : ''}>
              <summary>${escHtml(sec.judul)} <span class="badge badge-blue">${(sec.poin || []).length} poin</span></summary>
              <div class="mat-sec-collapse-body">
                <ul>${(sec.poin || []).map((pt) => `<li>${formatRichInline(pt)}</li>`).join('')}</ul>
              </div>
            </details>`
            )
            .join('')
        : `<ul class="skb-mod-list mat-clean-list">${(m.poinKunci || []).map((p) => `<li>${formatRichInline(p)}</li>`).join('')}</ul>`;

    const trapHtml =
      Array.isArray(m.jebakanBKN) && m.jebakanBKN.length
        ? `<details class="mat-trap-collapse"><summary>Waspada Jebakan BKN</summary><div class="mat-trap-collapse-body"><ul>${m.jebakanBKN.map((j) => `<li>${formatRichInline(j)}</li>`).join('')}</ul></div></details>`
        : `<details class="mat-trap-collapse"><summary>Fokus &amp; Jebakan BKN</summary><div class="mat-trap-collapse-body">${formatRichInline(m.catatanFr)}</div></details>`;

    panel.innerHTML = `
      <div class="panel-title-bar">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <button type="button" id="btn-close-mat-detail" class="btn btn-outline btn-sm-action" style="background:#fff;">← Daftar Modul</button>
          <span class="step-heading">${escHtml(m.nomorReg)}</span>
        </div>
        <a href="${ctaHref}" class="btn btn-bkn-save btn-sm-action">${ctaText}</a>
      </div>
      <div class="panel-body">
        <div class="mat-detail-header">
          <div>
            <h2 class="skb-detail-title">${escHtml(m.judul)}</h2>
            <p class="skb-mod-desc" style="margin-bottom:0;">${escHtml(m.ringkasan)}</p>
          </div>
          <div class="skb-module-subtabs" role="tablist" aria-label="Tampilan materi atau drill">
            <button type="button" class="skb-tab-btn ${!isDrillTab ? 'active' : ''}" data-detail-tab="materi" role="tab" aria-selected="${!isDrillTab}">1. Ringkasan Materi</button>
            <button type="button" class="skb-tab-btn ${isDrillTab ? 'active' : ''}" data-detail-tab="drill" role="tab" aria-selected="${isDrillTab}">2. Drill Soal (${drillIds.length})</button>
          </div>
        </div>

        <div class="mat-reading-body ${isDrillTab ? 'hidden' : ''}">
          ${bodyContentHtml}
          ${renderEmbeddedTable(m.tableType)}
          ${trapHtml}
          <div class="mat-bottom-drill-cta">
            <span>Sudah selesai membaca ringkasan materi? Uji pemahaman langsung di <strong>${drillIds.length} soal drill</strong>.</span>
            <button type="button" class="btn btn-primary btn-sm-action" data-detail-tab="drill">Kerjakan ${drillIds.length} Drill Soal →</button>
          </div>
        </div>

        <div id="materi-inline-drill" class="${isDrillTab ? '' : 'hidden'}"></div>
      </div>
    `;

    if (isDrillTab) {
      renderDrillStepper(m, drillIds);
    }
  }

  function bindEvents() {
    document.querySelectorAll('[data-mat-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.group = btn.dataset.matGroup;
        state.skdSubFilter = 'ALL';
        document.querySelectorAll('[data-skd-sub]').forEach((c) => c.classList.toggle('active', c.dataset.skdSub === 'ALL'));
        document.querySelectorAll('[data-mat-group]').forEach((b) => {
          const on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-selected', String(on));
        });
        renderMenuSection();
      });
    });

    const subPills = document.getElementById('mat-subfilter-pills');
    if (subPills) {
      subPills.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-skd-sub]');
        if (!chip) return;
        state.skdSubFilter = chip.dataset.skdSub;
        subPills.querySelectorAll('[data-skd-sub]').forEach((c) => c.classList.toggle('active', c === chip));
        renderMenuSection();
      });
    }

    document.getElementById('input-materi-search').addEventListener('input', (e) => {
      state.query = e.target.value;
      renderMenuSection();
    });

    document.getElementById('materi-menu-container').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-mat-id]');
      if (!btn) return;
      state.activeId = btn.dataset.matId;
      state.detailTab = 'materi';
      renderMenuSection();
      renderDetailPanel();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    const detailPanel = document.getElementById('materi-detail-panel');
    detailPanel.addEventListener('click', (e) => {
      if (e.target.id === 'btn-close-mat-detail') {
        state.activeId = null;
        renderMenuSection();
        renderDetailPanel();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const dTabBtn = e.target.closest('[data-detail-tab]');
      if (dTabBtn) {
        state.detailTab = dTabBtn.dataset.detailTab;
        renderDetailPanel();
        return;
      }

      const jumpBtn = e.target.closest('[data-drill-jump]');
      if (jumpBtn) {
        const found = findActiveModule(state.activeId);
        if (found) {
          state.drillIndex[found.mod.id] = Number(jumpBtn.dataset.drillJump);
          renderDrillStepper(found.mod, found.kind === 'skd' ? getSkdDrillIds(found.mod) : getSkbDrillIds(found.mod));
        }
        return;
      }

      if (e.target.id === 'btn-drill-prev' || e.target.id === 'btn-drill-next') {
        const found = findActiveModule(state.activeId);
        if (found) {
          const cur = Number(state.drillIndex[found.mod.id] || 0);
          state.drillIndex[found.mod.id] = e.target.id === 'btn-drill-next' ? cur + 1 : Math.max(0, cur - 1);
          renderDrillStepper(found.mod, found.kind === 'skd' ? getSkdDrillIds(found.mod) : getSkbDrillIds(found.mod));
        }
        return;
      }

      if (e.target.id === 'btn-reset-drill') {
        const found = findActiveModule(state.activeId);
        if (found) {
          const ids = found.kind === 'skd' ? getSkdDrillIds(found.mod) : getSkbDrillIds(found.mod);
          (ids || []).forEach((id) => {
            delete state.drillAnswers[id];
            delete state.drillProgress.answers[id];
          });
          saveDrillProgress();
          state.drillIndex[found.mod.id] = 0;
          renderDrillStepper(found.mod, ids);
        }
        return;
      }

      const optBtn = e.target.closest('[data-drill-qid]');
      if (optBtn) {
        const found = findActiveModule(state.activeId);
        const qid = optBtn.dataset.drillQid;
        const picked = Number(optBtn.dataset.drillOpt);
        recordDrillAnswer(found ? found.mod : null, found ? found.kind : 'skd', qid, picked);
        if (found) {
          renderDrillStepper(found.mod, found.kind === 'skd' ? getSkdDrillIds(found.mod) : getSkbDrillIds(found.mod));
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
    loadDrillProgress();
    saveDrillProgress();

    const params = new URLSearchParams(window.location.search);
    const g = params.get('group');
    if (g === 'skd' || g === 'skb' || g === 'kisi' || g === 'all') {
      state.group = g;
      document.querySelectorAll('[data-mat-group]').forEach((b) => {
        const on = b.dataset.matGroup === g;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
      });
    }
    const openMod = params.get('modul');
    if (openMod) state.activeId = openMod;
    if (params.get('tab') === 'drill') state.detailTab = 'drill';

    renderMenuSection();
    renderDetailPanel();
    bindEvents();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
