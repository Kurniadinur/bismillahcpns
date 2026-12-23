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
        'shortcut trik cepat tips waktu 100 menit twk tiu tkp operator biner diamond xor kecukupan data silogisme analitis teleskopik figural eyd venn peluang kombinasi permutasi kubus sudut jam bruto neto tara bunga tunggal analogi kata kuadrat 11 99'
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

  function getDrillShortcutTip(q) {
    if (!q) return null;
    const text = String(q.soal || '');
    const sub = String(q.subtopik || '');
    const kat = String(q.kategori || '');
    const low = text.toLowerCase();

    // 1) TIU — dikelompokkan ketat sesuai subtopik agar tidak pernah salah pasang!
    if (kat === 'TIU') {
      if (sub.startsWith('Figural:')) {
        if (/\bxor\b|saling meniadakan/i.test(text)) {
          return {
            label: 'Trik Matriks XOR 1 Elemen',
            tip: 'Jangan lacak seluruh gambar! Pilih 1 garis saja: muncul di sel 1 & 2 berarti hilang di sel 3. Dua elemen saja biasanya langsung menyisakan 1 opsi.'
          };
        }
        if (/jaring-jaring|\bkubus\b/i.test(text)) {
          return {
            label: 'Trik Jaring-Jaring Kubus',
            tip: 'Dua sisi yang terpisah tepat 1 kotak lurus selalu BERHADAPAN, jadi tidak mungkin terlihat bersamaan pada satu sudut pandang kubus.'
          };
        }
      } else if (sub.startsWith('Verbal:')) {
        if (/\b(ingkaran|negasi)\b/i.test(text)) {
          return {
            label: 'Rumus Negasi Cepat',
            tip: '¬(P → Q) ≡ P ∧ ¬Q; untuk ¬(P → Q ∧ R) pertahankan P, ubah "dan" menjadi "atau", negasikan Q & R. Kuantor: "Semua" ↔ "Ada/sebagian ... tidak".'
          };
        }
        if (/\b(memperlemah|melemahkan)\b/i.test(text)) {
          return {
            label: 'Trik Memperlemah Argumen',
            tip: 'Ubah klaim menjadi panah X → Y. Cari opsi yang menyebut faktor lain Z penyebab Y, atau kasus X terjadi tetapi Y gagal.'
          };
        }
        if (/\b(memperkuat|menguatkan)\b/i.test(text)) {
          return {
            label: 'Trik Memperkuat Argumen',
            tip: 'Cari opsi yang menyingkirkan faktor pengganggu (kontrol pembanding) atau memberi bukti empiris bahwa X mendorong Y.'
          };
        }
        if (/\b(asumsi|anggapan)\b/i.test(text)) {
          return {
            label: 'Trik Uji Negasi Asumsi',
            tip: 'Balik opsi menjadi kalimat "TIDAK". Jika kesimpulan soal langsung runtuh, itulah asumsi tersiratnya.'
          };
        }
      } else if (sub.startsWith('Numerik:')) {
        // --- Berhitung spesifik ---
        if (sub === 'Numerik: Berhitung') {
          if (/[◇⊗⊕⊙★☆#]/.test(text) || /didefinisikan operasi|operasi biner/i.test(text)) {
            return {
              label: 'Trik Operator Buatan',
              tip: 'Sederhanakan rumus simbolnya terlebih dahulu sebelum memasukkan angka, agar tidak menghitung pecahan/kuadrat berulang kali.'
            };
          }
          if (/paling mendekati|aproksimasi|perkiraan/i.test(text)) {
            return {
              label: 'Trik Bagi Dulu & Pembulatan Selektif',
              tip: 'Jangan mengalikan angka besar dulu! 1) Cari faktor yang habis membagi penyebut terlebih dahulu. 2) Bulatkan faktor seperti ×499 menjadi (×500 − 1) agar mudah dihitung di kepala lalu koreksi sedikit bila perlu.'
            };
          }
          if (/sama persis dengan.*÷|pembagian berikut yang menghasilkan/i.test(text)) {
            return {
              label: 'Trik Pembagian Ekuivalen',
              tip: 'Dua pembagian bernilai sama jika pembilang & penyebut dikali atau dibagi faktor yang sama persis. Sederhanakan dulu ke bentuk paling kecil, lalu cocokkan opsinya.'
            };
          }
          if (/0,\d{2,}\.{2,}/.test(text) || /\d,\d+\.{3}/.test(text)) {
            return {
              label: 'Trik Desimal Berulang',
              tip: 'Ubah ke pecahan berpenyebut 9: 0,aaa... = a/9 dan 0,abab... = ab/99. Jika penyebut sama (mis. sama-sama /99), langsung bandingkan atau jumlahkan pembilangnya!'
            };
          }
          if (/\d+!/.test(text)) {
            return {
              label: 'Trik Faktorial Cepat',
              tip: 'Jangan hitung nilai faktorial penuh! Faktorkan keluar faktorial terkecil (mis. 11! − 10! = 10!(11 − 1) = 10 × 10 × 9!) lalu coret dengan penyebut.'
            };
          }
          if (/angka satuan/i.test(text)) {
            return {
              label: 'Trik Siklus Angka Satuan (Mod 4)',
              tip: 'Ambil digit terakhir basis saja; pangkat dari 2, 3, 7, 8 berulang tiap 4 langkah. Bagi eksponen dengan 4, lalu pakai sisa baginya (sisa 0 = pangkat ke-4).'
            };
          }
          if (/\d+\s*\+\s*1\s*\/\s*\(/.test(text) || /pecahan sederhana dari \d+ \+ 1/i.test(text)) {
            return {
              label: 'Trik Pecahan Bersusun',
              tip: 'Kerjakan bertahap dari tingkat PALING BAWAH ke atas: ubah a + b/c → balik menjadi c/(ac+b) → ulangi hingga puncak.'
            };
          }
          if (/\/\s*\(?√\d+\s*[−-]\s*√\d+/.test(text) || (/√/.test(text) && /rasional/i.test(text))) {
            return {
              label: 'Trik Rasionalkan Penyebut',
              tip: 'Kalikan pembilang & penyebut dengan sekawan (√a + √b) agar penyebut berubah jadi (a − b), lalu sederhanakan dengan pembilang.'
            };
          }
          if (/\(1\s*[−-]\s*1\/\d+\)\(1\s*[−-]\s*1\/\d+\)/.test(text)) {
            return {
              label: 'Trik Perkalian Teleskopik',
              tip: 'Ubah tiap kurung menjadi pecahan tunggal: (1 − 1/k) = (k−1)/k. Coret silang seluruh angka tengah — biasanya hanya tersisa pembilang awal & penyebut akhir!'
            };
          }
          if (/\d+²\s*[−-]\s*\d+²/.test(text)) {
            return {
              label: 'Trik Selisih Kuadrat',
              tip: 'Jangan menguadratkan satu per satu! Gunakan a² − b² = (a + b)(a − b), lalu coret faktor yang sama pada pembilang dan penyebut.'
            };
          }
          if (/x\s*\+\s*1\/x|a\s*\+\s*b\s*=.*ab\s*=/.test(low)) {
            return {
              label: 'Trik Identitas Aljabar',
              tip: 'Gunakan bentuk cepat: a² + b² = (a + b)² − 2ab dan x² + 1/x² = (x + 1/x)² − 2. Tidak perlu mencari nilai a, b, atau x satu per satu.'
            };
          }
          if (/\d+\^\(/.test(low) || (/[⁸⁹0-9][⁵⁴³²⁶⁷]/.test(text) && /\//.test(text))) {
            return {
              label: 'Trik Basis Berpangkat',
              tip: 'Ubah semua bilangan ke basis prima yang sama (mis. 8 = 2³, 16 = 2⁴, 9 = 3², 27 = 3³). Kalikan pangkatnya, lalu jumlahkan/kurangkan sesuai kali atau bagi.'
            };
          }
          if (/³√|√\d/.test(text)) {
            return {
              label: 'Trik Akar Kuadrat & Kubik',
              tip: 'Tentukan rentang puluhan lalu cek digit satuan! Pada akar kubik, digit akhir 7 berasal dari 3 (3³=27), 8 dari 2, 3 dari 7, dan sisanya tetap sama.'
            };
          }
          if (/%/.test(text)) {
            return {
              label: 'Trik Pecahan Istimewa',
              tip: 'Ubah persen berulang ke pecahan agar bebas koma: 12,5% = 1/8 • 37,5% = 3/8 • 62,5% = 5/8 • 87,5% = 7/8 • 16 2/3% = 1/6 • 14 2/7% = 1/7.'
            };
          }
        }

        // --- Soal Cerita & Perbandingan spesifik (Kecukupan Data pakai aturan emas sendiri!) ---
        if (sub === 'Numerik: Soal Cerita' || sub === 'Numerik: Perbandingan Kuantitatif') {
          if (/\b(terhenti|libur)\b|pekerja tambahan|tambahan pekerja/i.test(text)) {
            return {
              label: 'Rumus Cepat Proyek Terhenti',
              tip: 'Δp = (pekerja × hari_henti) ÷ sisa_hari_bersih. Pastikan sisa_hari_bersih = target − hari_berjalan − hari_henti.'
            };
          }
          if (/mesin.*mencetak|identik mampu/i.test(text)) {
            return {
              label: 'Rumus 3 Variabel (O-W-P)',
              tip: 'Pakai perbandingan (Mesin₁ × Waktu₁) / Hasil₁ = (Mesin₂ × Waktu₂) / Hasil₂. Coret nol terlebih dahulu sebelum mengalikan.'
            };
          }
          if (/keran.*mengisi|mengisi penuh|bekerja bersama/i.test(text)) {
            return {
              label: 'Rumus Kerja / Keran Gabungan',
              tip: 'Untuk 2 pihak bekerja bersama: t = (a × b) ÷ (a + b). Bila salah satu menguras, ubah penyebut menjadi (a − b).'
            };
          }
          if (/\bmenyusul\b/i.test(text)) {
            return {
              label: 'Rumus Cepat Menyusul',
              tip: 't_susul = (v_awal × Δt) ÷ (v_pengejar − v_awal), dihitung sejak jam berangkat pengejar. Pastikan Δt dalam satuan jam.'
            };
          }
          if (/\bberpapasan\b/i.test(text)) {
            return {
              label: 'Rumus Cepat Berpapasan',
              tip: 't_papas = jarak_sisa ÷ (v₁ + v₂). Bila berangkat beda jam, kurangi dulu jarak yang sudah ditempuh pihak pertama.'
            };
          }
          if (/pergi-pulang|90 km pertama|kecepatan rata-rata/i.test(text) && /\bkm\b/.test(low)) {
            return {
              label: 'Rumus Kecepatan Rata-Rata PP',
              tip: 'Untuk dua jarak yang sama besar, JANGAN dirata biasa! Pakai rata-rata harmonik: v_rata = (2 × v₁ × v₂) ÷ (v₁ + v₂).'
            };
          }
          if (/\b(bruto|neto|tara)\b/i.test(text)) {
            return {
              label: 'Rumus Bruto–Neto–Tara',
              tip: 'Ingat B = N + T (Bruto = bersih + kemasan). Hitung berat bersih (Neto) dulu sebelum mencari harga per kg atau untung/rugi.'
            };
          }
          if (/dinaikkan.*didiskon|ditambah.*dikurangi/i.test(low)) {
            return {
              label: 'Trik Perubahan Persen Beruntun',
              tip: 'Pakai a + b + (a×b)/100 (tanda minus untuk turun). Jika naik p% lalu turun p%, hasil akhir PASTI turun sebesar p²/100 %.'
            };
          }
          if (/\bdiskon\b/i.test(text)) {
            return {
              label: 'Rumus Diskon Beruntun',
              tip: 'Diskon tidak dijumlahkan langsung! Diskon total = d₁ + d₂ − (d₁ × d₂)/100. Untuk cari harga awal: bagi harga jual dengan (1 − diskon_total/100).'
            };
          }
          if (/mengikuti kelas|irisan|\bgemar\b|\bmenyukai\b/i.test(text)) {
            return {
              label: 'Rumus Himpunan Venn',
              tip: 'Total = A + B − Irisan + Tidak_Keduanya. Masukkan angka ke rumus ini satu baris tanpa perlu menggambar lingkaran panjang.'
            };
          }
          if (/\b(usia|umur)\b/i.test(low)) {
            return {
              label: 'Trik Soal Umur',
              tip: 'Selisih umur dua orang SELALU tetap di masa lalu, sekarang, maupun masa depan. Susun rasio atau uji cepat opsi pilihan.'
            };
          }
          if (/bunga majemuk|bunga tunggal|bunga per tahun|tabungan/i.test(text)) {
            return {
              label: 'Trik Bunga Tunggal vs Majemuk',
              tip: 'Tunggal: B = M × i% × (t_bln/12). Majemuk selalu lebih besar mulai tahun ke-2 karena menghasilkan bunga di atas bunga.'
            };
          }
          if (/mencampur|larutan.*kadar/i.test(text)) {
            return {
              label: 'Trik Campuran (Selisih Kadar)',
              tip: 'Rasio volume larutan berbanding terbalik dengan jarak kadarnya ke target: V₁ : V₂ = |k₂ − k_target| : |k_target − k₁|.'
            };
          }
          if (/ubin persegi.*paling besar|paling banyak.*sama rata/i.test(text)) {
            return {
              label: 'Trik FPB vs KPK',
              tip: 'Mencari ukuran/potongan TERBESAR sama rata → FPB (faktor persekutuan terbesar). Mencari jadwal bertemu kembali → KPK.'
            };
          }
          if (/\bdadu\b/i.test(text)) {
            return {
              label: 'Trik Ruang Sampel 2 Dadu',
              tip: 'Total = 36 titik sampel. Banyaknya pasangan berjumlah 2..12 membentuk piramida simetris: 1-2-3-4-5-6-5-4-3-2-1!'
            };
          }
          if (/\b(peluang|kombinasi|permutasi|susunan|berfoto|meja bundar)\b|dibentuk.*tim.*beranggotakan/i.test(text)) {
            return {
              label: 'Trik Peluang & Susunan',
              tip: 'Urutan penting → Permutasi; urutan bebas (tim/jabat tangan) → Kombinasi; meja bundar → (n−1)!. Untuk "minimal satu", pakai komplemen 1 − P(tidak ada).'
            };
          }
          if (/sudut.*\bjam\b|jarum jam/i.test(text)) {
            return {
              label: 'Rumus Sudut Jarum Jam',
              tip: 'Gunakan |30J − 5,5M|. Jika hasilnya > 180°, kurangkan dari 360° untuk mendapat sudut terkecil.'
            };
          }
          if (/jari-jari.*volume|tinggi.*volume/i.test(low)) {
            return {
              label: 'Trik Skala Luas & Volume',
              tip: 'Abaikan π dan konstanta! Cukup kalikan faktor perubahan sesuai pangkatnya: r² untuk luas/tabung, t¹ untuk tinggi (mis. (2)² × (1/2) = 2× volume).'
            };
          }
          if (/pangkat besar/i.test(low) && sub.includes('Perbandingan')) {
            return {
              label: 'Trik Basis Berpangkat',
              tip: 'Bagi kedua eksponen dengan FPB-nya (atau samakan basis prima), sehingga tinggal membandingkan bilangan pangkat kecil!'
            };
          }
          if (/bandingkan.*akar|akar kuadrat/i.test(low) && sub.includes('Perbandingan')) {
            return {
              label: 'Trik Bandingkan Akar',
              tip: 'Kuadratkan kedua kuantitas (P² vs Q²) untuk menghilangkan tanda akar — bilangan positif yang lebih besar kuadratnya pasti lebih besar!'
            };
          }
          if (/\btabel berikut mencatat\b/i.test(text)) {
            return {
              label: 'Trik Baca Tabel Data',
              tip: 'Jangan hitung semua sel! Cek langsung baris dan perbandingan yang diminta oleh masing-masing opsi pilihan A–E.'
            };
          }
          if (sub.includes('Perbandingan') && /0\s*<\s*x\s*<\s*1|x\s*<\s*0|bilangan real tak nol|x²\s*=/.test(low)) {
            return {
              label: 'Trik Uji Angka Domain',
              tip: 'Perhatikan syarat domain! Untuk 0 < x < 1 uji x = 1/2 (pangkat makin besar justru makin kecil). Untuk real bebas uji t = 2 dan t = −2; bila arah berubah → tak dapat ditentukan.'
            };
          }
        }
      }
    }

    if (kat === 'TWK' && sub === 'Bahasa Indonesia' && /\bbagi\s|agar supaya|efektif|\bsubjek\b|\bbaku\b|\beyd\b/i.test(text)) {
      return {
        label: 'Trik EYD V & Kalimat Efektif',
        tip: 'Coret "pembunuh subjek" di awal kalimat (Bagi/Dalam/Untuk/Kepada + pasif) & pleonasme (agar supaya, para hadirin). Cek: bentuk terikat serangkai (pasca-), Rupiah tanpa titik (Rp10.000,00).'
      };
    }

    // 2) Fallback terarah berdasarkan ke-29 subtopik (nol contoh tidak nyambung!)
    const BY_SUB = {
      'TWK :: Nasionalisme': { label: 'Pemicu Cepat Nasionalisme', tip: 'Cek motif: kebanggaan identitas bangsa, produk lokal, persatuan lintas suku, dan jasa pahlawan. Bila fokus ancaman negara → Bela Negara.' },
      'TWK :: Bela Negara': { label: 'Pemicu Cepat Bela Negara', tip: 'Fokus pada kesiapsiagaan melindungi kedaulatan/keselamatan rakyat dari ancaman nyata maupun non-militer (hoaks, siber, krisis pangan, radikalisme).' },
      'TWK :: Integritas': { label: 'Pemicu Cepat Integritas', tip: 'Pilih tindakan yang konsisten antara kata, aturan, dan perbuatan — tolak gratifikasi/SPJ fiktif/konflik kepentingan meski tidak diawasi.' },
      'TWK :: Empat Konsensus Kebangsaan': { label: 'Trik Konsensus & Pasal UUD', tip: 'Baca kalimat tanya akhir dulu. Bedakan Sila 2 (martabat/kemanusiaan individu) vs Sila 5 (keadilan distribusi/fasilitas publik) serta pasal kunci UUD (7A-B, 22, 23E, 28J, 29, 31, 33, 34).' },
      'TWK :: Bahasa Indonesia': { label: 'Trik Baca Cepat Bahasa Indonesia', tip: 'Untuk gagasan utama baca kalimat 1 & terakhir dulu. Untuk ejaan/kalimat baku, pindai subjek-predikat, kesejajaran imbuhan (me-/me-), dan kata serapan KBBI.' },
      'TIU :: Verbal: Penalaran Induktif': { label: 'Trik Teks Induktif Panjang', tip: 'Baca kalimat pertanyaan paling bawah DULU agar tidak buang waktu. Eliminasi opsi berlabel absolut (semua/pasti/selalu) bila teks tidak menyatakan mutlak.' },
      'TIU :: Verbal: Silogisme': { label: 'Rumus Silogisme Cepat', tip: 'Ubah ke simbol: P→Q ≡ ¬Q→¬P ≡ ¬P∨Q. Kuantor "Semua A = B" + "Sebagian C = A" → "Sebagian C = B" (tidak boleh lompat ke "Semua").' },
      'TIU :: Verbal: Penalaran Analitis': { label: 'Trik Slot & Eliminasi Analitis', tip: 'Jangan susun semua permutasi! Gambar slot 1 baris, isi syarat paling kaku dulu, lalu langsung coret opsi A–E yang melanggar 1 aturan.' },
      'TIU :: Numerik: Berhitung': { label: 'Trik Sederhanakan Dulu', tip: 'Sebelum menghitung panjang, cek apakah ada faktor yang dapat dicoret, disederhanakan, atau dikelompokkan menjadi kelipatan 10/100.' },
      'TIU :: Numerik: Deret Angka': { label: 'Trik Pola Deret', tip: 'Cek selisih 1 langkah. Bila naik-turun, pisah 2 larik ganjil-genap atau cek operasi bergantian. Bila melonjak tajam, uji pola kali/kuadrat/Fibonacci.' },
      'TIU :: Numerik: Deret Angka Bentuk Tabel': { label: 'Trik Deret Tabel Baris', tip: 'Uji 3 rumus di Baris 1 & 2 secara berurutan: (Col1+Col2)×k, Col1×Col2±k, dan Col1²±Col2. Konfirmasi baris ke-2 sebelum hitung tanda (?).' },
      'TIU :: Numerik: Perbandingan Kuantitatif': { label: 'Trik Cepat P vs Q', tip: 'Sederhanakan bentuk aljabar dan coret suku sama di P & Q sebelum menghitung angka. Selalu cek tanda negatif dan syarat domain.' },
      'TIU :: Numerik: Soal Cerita': { label: 'Trik Terjemah Soal Cerita', tip: 'Catat besaran diketahui + satuan yang sama di awal, lalu ubah kalimat menjadi 1 persamaan singkat sebelum menghitung.' },
      'TIU :: Numerik: Kecukupan Data': { label: 'Aturan Emas Kecukupan Data', tip: 'JANGAN hitung nilai akhir! Cek cukup/tidaknya untuk 1 jawaban UNIK: uji (1) saja → (2) saja → gabung (1)+(2). Waspada pangkat genap (±) & rasio vs selisih.' },
      'TIU :: Figural: Serial Gambar': { label: 'Trik Serial Gambar', tip: 'Pisahkan perubahan tiap elemen (rotasi, jumlah titik, warna isi). Jika tanda (?) ada di tengah/langkah ke-2, baca pola dari kanan ke kiri (3→4→5) lalu balik arahnya.' },
      'TIU :: Figural: Analogi Gambar': { label: 'Trik Analogi Gambar', tip: 'Ubah hubungan gambar 1→2 menjadi kata kerja singkat (rotasi/pencerminan/balik warna/tukar ukuran), lalu terapkan persis ke gambar 3.' },
      'TIU :: Figural: Penalaran Matriks': { label: 'Trik Matriks 3×3', tip: 'Cek pola baris dulu (kiri→tengah→kanan), lalu kolom bila perlu. Lacak 1 elemen saja pada satu waktu untuk mencoret 3–4 opsi sekaligus.' },
      'TKP :: Pelayanan Publik': { label: 'Kompas Skor 5 Pelayanan Publik', tip: 'Buang opsi kaku/menolak/emosional. Menangkan opsi yang proaktif membantu (terutama pihak rentan/darurat), transparan ke antrean, dan tetap sesuai prosedur.' },
      'TKP :: Jejaring Kerja': { label: 'Kompas Skor 5 Jejaring Kerja', tip: 'Pilih kolaborasi setara + jalan tengah win-win yang menjaga hubungan jangka panjang tanpa melanggar aturan atau membocorkan data rahasia.' },
      'TKP :: Profesionalisme': { label: 'Kompas Skor 5 Profesionalisme', tip: 'Ambil tanggung jawab penuh, cari akar masalah, perbaiki sistem/SOP, dan utamakan tugas kedinasan di atas kepentingan pribadi.' },
      'TKP :: Sosial Budaya': { label: 'Kompas Skor 5 Sosial Budaya', tip: 'Hargai tradisi, agama, dan keberagaman secara inklusif sambil tetap menjaga netralitas ASN serta kepatuhan hukum.' },
      'TKP :: Teknologi Informasi dan Komunikasi': { label: 'Kompas Skor 5 TIK', tip: 'Pilih opsi melek digital + aman siber (cek phishing, jaga privasi data/UU PDP, audit output AI) dan sediakan fallback bila sistem error.' },
      'TKP :: Anti-Radikalisme': { label: 'Kompas Skor 5 Anti-Radikalisme', tip: 'Respons tenang (jangan diam & jangan main hakim sendiri): lakukan edukasi/counter-narasi moderat lalu laporkan melalui saluran resmi/atasan.' },
      'SKB-SDMA :: UU 20/2023 & Sistem Merit': { label: 'Jangkar Hafalan UU 20/2023', tip: 'Ingat 3 pilar merit: kualifikasi, kompetensi, kinerja. Pindahkan kata kunci ke prinsip dasar (netralitas, objektivitas, tanpa diskriminasi) dan beda peran PANRB/BKN/LAN.' },
      'SKB-SDMA :: Jabfung SDMA & Angka Kredit': { label: 'Jangkar Hafalan JF & AK', tip: 'Bedakan jenjang Pertama (12,5/thn), Muda (25/thn), Madya (37,5/thn), Utama (50/thn) dan fokus butir kegiatan inti vs pengembangan profesi.' },
      'SKB-SDMA :: Kebutuhan, Pengadaan & Bangkom': { label: 'Jangkar Pengadaan & Bangkom', tip: 'Cek urutan siklus: Anjab/ABK → Formasi → Seleksi → CPNS/PPPK → Bangkom (hak minimal 20 JP/tahun PNS). Waspada masa kerja & syarat pindah instansi.' },
      'SKB-SDMA :: Kinerja, Cuti & Pensiun': { label: 'Jangkar Kinerja, Cuti & Pensiun', tip: 'Ingat kuadran predikat SKP (Hasil × Perilaku): salah satu di bawah ekspektasi maksimal Butuh Perbaikan / Kurang. Cek BUP: 58 (Pelaksana/Pengawas/Ahli Muda) vs 60 (JPT/Madya) vs 65 (Utama).' },
      'SKB-SDMA :: Disiplin PNS & Studi Kasus': { label: 'Jangkar Bolos PP 94/2021', tip: 'Hafal tangga hari tanpa alasan sah: 3–10 (Ringan) • 11–20 (Sedang: potong Tukin 25% 6/9/12 bln) • 21–24 turun jabatan, 25–27 bebas pelaksana, ≥28 atau 10 berturut-turut = PDHTAPS.' },
      'SKB-SDMA :: Tata Laksana, ZI, Penghargaan & Kebijakan': { label: 'Jangkar ZI & Tata Laksana', tip: 'Bedakan 6 area perubahan Zona Integritas (WBK/WBBM), peta proses bisnis vs SOP, dan mekanisme penghargaan/SPIP tanpa tertukar istilah.' }
    };

    return BY_SUB[`${kat} :: ${sub}`] || null;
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

      const trick = getDrillShortcutTip(q);
      const showGuideBtn = q.kategori !== 'SKB-SDMA';
      const trickHtml = trick
        ? `<div class="drill-trick-box">
            <div class="drill-trick-head">
              <span>⚡ ${escHtml(trick.label)}</span>
              ${showGuideBtn ? '<button type="button" class="drill-trick-link" data-open-mat-tool="tool-shortcut-skd">Semua Trik + Contoh →</button>' : ''}
            </div>
            <div>${escHtml(trick.tip)}</div>
          </div>`
        : '';

      explainHtml = `
      <div class="instant-explain" style="margin-top:14px;">
        <div class="explain-head">
          <span class="badge ${statusCls}">${statusTxt}</span>
          <strong>${isTkp ? `Poin 5: ${LETTERS[bestIdx]}` : `Kunci: ${LETTERS[bestIdx]}`}</strong>
        </div>
        <p class="explain-body">${formatRichInline(q.pembahasan)}</p>
        ${trickHtml}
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
          <p class="skb-mod-desc">Pustaka universal trik cepat CAT SKD BKN (tidak terbatas pada soal di portal ini) lengkap dengan <strong>contoh perhitungan/eliminasi mini</strong> di setiap trik agar langsung bisa dipraktikkan.</p>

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
                <li><strong>Aturan 60 Detik:</strong> bila buntu &gt; 60 detik, pilih jawaban paling masuk akal → klik <em>Tandai Ragu-Ragu</em> → <em>Lewatkan</em>.
                  <span class="shortcut-ex">Contoh: soal Analitis jadwal yang macet di menit ke-2 lebih baik di-skip dulu untuk menyelamatkan 3 soal Deret/Figural yang masing-masing hanya 20 detik.</span>
                </li>
                <li><strong>0 Nomor Kosong:</strong> TWK, TIU, dan TKP tidak ada minus — 30 detik terakhir wajib terisi semua.</li>
              </ul>
            </div>
          </details>

          <details class="mat-sec-collapse">
            <summary>2. Shortcut TWK: Pancasila, Pasal UUD, 3 Klaster &amp; EYD V <span class="badge badge-rose">30 Soal</span></summary>
            <div class="mat-sec-collapse-body">
              <ul>
                <li><strong>Baca kalimat tanya paling akhir dulu:</strong> langsung tahu apakah yang diminta pengamalan sila, nomor pasal, klaster sikap, atau tata bahasa.</li>
                <li><strong>Pembeda Sila 2 vs Sila 5 (sering tertukar!):</strong>
                  <span class="shortcut-ex"><strong>Sila 2</strong> = martabat &amp; hak individu/kemanusiaan (<em>mis. menolong korban kecelakaan, tolak perundungan</em>). <strong>Sila 5</strong> = keadilan sosial &amp; fasilitas publik/kolektif (<em>mis. sekolah gratis daerah 3T, subsidi pupuk petani</em>).</span>
                </li>
                <li><strong>Pembeda Sila 3 vs Sila 4:</strong> Sila 3 = persatuan &amp; rela berkorban untuk bangsa; Sila 4 = musyawarah, pemilu, &amp; menerima keputusan bersama.</li>
                <li><strong>Pemicu 1 kata → Pasal UUD NRI 1945:</strong> Pemakzulan <code>7A–7B</code> • Perang/damai/perjanjian <code>11</code> • Grasi/amnesti <code>14</code> • Legislasi DPR <code>20</code> • Perppu <code>22</code> • BPK <code>23E</code> • Pembatasan HAM <code>28J(2)</code> • Beragama <code>29(2)</code> • Bela Negara/Pertahanan <code>30</code> • Pendidikan <code>31</code> • Ekonomi/Bumi-air <code>33</code> • Fakir miskin <code>34</code>.</li>
              </ul>
              <div class="table-wrap" style="margin:8px 0;">
                <table class="data-table skb-mini-table">
                  <thead><tr><th>Klaster</th><th>Ciri Cepat</th><th>Contoh Singkat</th></tr></thead>
                  <tbody>
                    <tr><td><strong>Nasionalisme</strong></td><td>Identitas, cinta produk lokal, persatuan, pahlawan</td><td>Pilih produk dalam negeri di e-katalog; kembali mengabdi usai kuliah luar negeri.</td></tr>
                    <tr><td><strong>Bela Negara</strong></td><td>Tangkal ancaman nyata &amp; non-militer</td><td>Lawan hoaks/penipuan siber/ransomware; jaga ketahanan pangan &amp; kedaulatan.</td></tr>
                    <tr><td><strong>Integritas</strong></td><td>Kejujuran, konsistensi aturan vs godaan</td><td>Tolak bingkisan rekanan; kembalikan sisa SPJ perjalanan dinas.</td></tr>
                  </tbody>
                </table>
              </div>
              <ul>
                <li><strong>EYD V — Pembunuh subjek &amp; pleonasme:</strong>
                  <span class="shortcut-ex">Salah: <em>"<u>Bagi</u> seluruh peserta <u>diharapkan agar supaya</u> hadir."</em> → Coret <code>Bagi</code> (agar ada subjek) &amp; <code>agar supaya</code> → Benar: <em>"Seluruh peserta diharapkan hadir."</em></span>
                </li>
                <li><strong>Peluluhan <code>meN-</code> (K-P-T-S + vokal):</strong> luluh jika diikuti huruf vokal tunggal (<code>memengaruhi</code>, <code>memesona</code>, <code>mengubah</code> — bukan <em>merubah</em>!), tidak luluh jika gugus konsonan (<code>memproses</code>, <code>mentransfer</code>).</li>
                <li><strong>Bentuk terikat, gelar &amp; Rupiah:</strong> <code>pascapandemi</code> (serangkai huruf kecil), <code>non-ASN</code> (pakai tanda hubung bila huruf kapital), <code>Dr.</code> (doktor) vs <code>dr.</code> (dokter), <code>Rp25.000.000,00</code> (tanpa titik/spasi).</li>
                <li><strong>Gagasan utama paragraf:</strong> baca kalimat ke-1 &amp; terakhir dulu; pastikan kalimat penjelas merujuk padanya.</li>
              </ul>
            </div>
          </details>

          <details class="mat-sec-collapse">
            <summary>3. Shortcut TIU Verbal: Induktif, Silogisme, Analitis &amp; Analogi Kata <span class="badge badge-indigo">Verbal</span></summary>
            <div class="mat-sec-collapse-body">
              <ul>
                <li><strong>Induktif (Memperkuat / Memperlemah):</strong> ubah klaim jadi panah <code>X → Y</code>.
                  <span class="shortcut-ex">Klaim: "Layar GPS di halte menaikkan penumpang 20%." <strong>Memperlemah:</strong> "Tarif bus dipangkas 50% di periode sama" (ada faktor Z lain). <strong>Memperkuat:</strong> "Halte tanpa GPS pada rute sama tidak naik."</span>
                </li>
                <li><strong>Asumsi tersirat (Uji Negasi):</strong> balik opsi jadi kalimat TIDAK; jika kesimpulan langsung runtuh, itulah asumsinya.</li>
                <li><strong>Silogisme &amp; Ekuivalensi:</strong> <code>P → Q ≡ ¬Q → ¬P ≡ ¬P ∨ Q</code>.
                  <span class="shortcut-ex">Premis: "Jika lulus seleksi, peserta ikut pelatihan." Setara dengan: "Jika tidak ikut pelatihan, berarti tidak lulus seleksi" atau "Tidak lulus seleksi atau ikut pelatihan."</span>
                </li>
                <li><strong>Negasi Implikasi Majemuk:</strong> <code>¬(P → (Q ∧ R)) ≡ P ∧ (¬Q ∨ ¬R)</code>.
                  <span class="shortcut-ex">"Jika audit selesai, kabid tanda tangan <u>dan</u> kirim laporan" → Negasi: "Audit selesai, tetapi kabid <u>tidak</u> tanda tangan <u>atau tidak</u> kirim laporan."</span>
                </li>
                <li><strong>Kuantor (Semua / Sebagian / Tidak ada):</strong> ingkaran "Semua" = "Ada/sebagian ... tidak". "Semua A = B" + "Sebagian C = A" → "Sebagian C = B".</li>
                <li><strong>Analitis (urutan/jadwal/melingkar/tim):</strong> gambar slot kosong 1 baris → masukkan syarat mutlak dulu → langsung coret opsi A–E.
                  <span class="shortcut-ex">Untuk meja bundar 6 orang, kunci 1 orang tetap di posisi "jam 12" agar tidak menghitung rotasi ganda.</span>
                </li>
                <li><strong>Analogi Hubungan Kata (umum di CAT):</strong> buat 1 kalimat jembatan aktif lalu terapkan persis ke opsi.
                  <span class="shortcut-ex"><code>KUAS : PELUKIS</code> → "<strong>Kuas</strong> adalah <u>alat utama</u> seorang <strong>pelukis</strong>" (sejalan dengan <code>STETOSKOP : DOKTER</code>, bukan <code>DOKTER : STETOSKOP</code> — cek arah!).</span>
                </li>
              </ul>
            </div>
          </details>

          <details class="mat-sec-collapse">
            <summary>4. Shortcut TIU Numerik: Hitung Kilat, Pecahan, Cerita, Peluang &amp; Kecukupan Data <span class="badge badge-indigo">Numerik</span></summary>
            <div class="mat-sec-collapse-body">
              <ul>
                <li><strong>Kuadrat akhiran 5:</strong> kalikan puluhan dengan <code>(puluhan + 1)</code>, tempel <code>25</code>.
                  <span class="shortcut-ex"><code>75²</code> → <code>7 × 8 = 56</code> → <strong><code>5.625</code></strong>.</span>
                </li>
                <li><strong>Perkalian 11 &amp; 99:</strong>
                  <span class="shortcut-ex"><code>43 × 11</code> → sisipkan <code>4+3=7</code> di tengah → <strong><code>473</code></strong>. • <code>34 × 99</code> → <code>3.400 − 34</code> → <strong><code>3.366</code></strong>.</span>
                </li>
                <li><strong>Selisih kuadrat &amp; Persen bolak-balik (<code>a% × b = b% × a</code>):</strong>
                  <span class="shortcut-ex"><code>52² − 48² = (52+48)(52−48) = 100 × 4 = <strong>400</strong></code>. • <code>16% dari 25 = 25% dari 16 = <strong>4</strong></code>.</span>
                </li>
                <li><strong>Pecahan istimewa wajib hafal:</strong> <code>1/3 ≈ 33,3%</code> • <code>1/6 ≈ 16,7%</code> • <code>1/7 ≈ 14,3%</code> • <code>1/8 = 12,5%</code> • <code>3/8 = 37,5%</code> • <code>5/8 = 62,5%</code> • <code>7/8 = 87,5%</code> • <code>1/9 ≈ 11,1%</code> • <code>1/12 ≈ 8,3%</code>.</li>
                <li><strong>Pembagian dulu, baru bulatkan:</strong>
                  <span class="shortcut-ex"><code>(699 × 195) ÷ 15</code> → bagi <code>195 ÷ 15 = 13</code> dulu, lalu <code>700 × 13 = <strong>9.100</strong></code>.</span>
                </li>
                <li><strong>Teleskopik &amp; Akar Desimal:</strong>
                  <span class="shortcut-ex"><code>(1−1/3)(1−1/4)⋯(1−1/30) = (2/3)(3/4)⋯(29/30) = 2/30 = <strong>1/15</strong></code>. • <code>√0,0144</code> → <code>√144 = 12</code>, 4 desimal ÷ 2 → <strong><code>0,12</code></strong>.</span>
                </li>
                <li><strong>Operator biner buatan (<code>◇</code>, <code>*</code>, <code>#</code>, <code>@</code>):</strong> sederhanakan rumus simbolnya dulu sebelum substitusi!
                  <span class="shortcut-ex"><code>p ◇ q = (p²−q²)/(p−q) + 2p</code> → <code>(p+q)+2p = 3p+q</code>. Maka <code>(17◇13) − (9◇5) = 64 − 32 = <strong>32</strong></code>.</span>
                </li>
                <li><strong>Perbandingan 3 variabel (O-W-P) &amp; Kerja gabungan 2 orang:</strong>
                  <span class="shortcut-ex"><code>(Orang₁ × Waktu₁)/Hasil₁ = (Orang₂ × Waktu₂)/Hasil₂</code>. Kerja bareng 2 orang: <code>t = (a × b) / (a + b)</code> (mis. 6 jam &amp; 3 jam → <code>18/9 = <strong>2 jam</strong></code>).</span>
                </li>
                <li><strong>Proyek terhenti (tambahan pekerja):</strong> <code>Δp = (p × hari_henti) ÷ sisa_hari_bersih</code>.
                  <span class="shortcut-ex">18 orang, 40 hari, kerja 12 hari, henti 4 hari → sisa bersih 24 → <code>(18×4) ÷ 24 = <strong>3 pekerja tambahan</strong></code>.</span>
                </li>
                <li><strong>Kecepatan (Menyusul, Berpapasan, &amp; Rata-rata PP):</strong>
                  <span class="shortcut-ex"><strong>Menyusul:</strong> <code>ΔJ ÷ (v₂−v₁)</code>. <strong>Berpapasan:</strong> <code>J_sisa ÷ (v₁+v₂)</code>. <strong>Rata-rata pulang-pergi (jarak sama):</strong> <code>2v₁v₂ ÷ (v₁+v₂)</code> (mis. pergi 40, pulang 60 → <code>4.800/100 = <strong>48 km/jam</strong></code>, bukan 50!).</span>
                </li>
                <li><strong>Aritmetika sosial:</strong> Diskon beruntun <code>d₁+d₂−(d₁d₂)/100</code> • Harga beli awal dari jual untung <code>p%</code> = <code>HJ ÷ (1 + p/100)</code> • <code>Bruto = Neto + Tara</code> • Bunga tunggal <code>M × i% × (t/12)</code>.</li>
                <li><strong>Himpunan Venn 2 lingkaran &amp; Sudut Jarum Jam:</strong>
                  <span class="shortcut-ex"><strong>Venn:</strong> <code>Total = A + B − Irisan + Tidak_Keduanya</code>. <strong>Jam:</strong> <code>|30J − 5,5M|</code> (pukul 03.20 → <code>|90−110| = <strong>20°</strong></code>).</span>
                </li>
                <li><strong>Peluang, Kombinasi, Permutasi &amp; Meja Bundar:</strong>
                  <span class="shortcut-ex">Urutan penting → <code>Permutasi</code>; urutan bebas (tim/jabat tangan) → <code>Kombinasi = n(n−1)/2</code> (mis. 6 orang jabat tangan = <code>6×5/2 = <strong>15 kali</strong></code>); meja bundar → <code>(n−1)!</code>; "minimal satu" → <code>1 − P(gagal semua)</code>.</span>
                </li>
                <li><strong>Perbandingan P vs Q:</strong> cek identitas aljabar dulu; jika variabel real tak nol, uji <code>t = 2</code>, <code>t = 1/2</code>, dan <code>t = −2</code>. Begitu tanda <code>&lt;</code> / <code>&gt;</code> berubah, langsung pilih <em>tidak dapat ditentukan</em>.</li>
                <li><strong>Kecukupan Data (jangan hitung nilai akhir!):</strong> 1 persamaan linier 2 variabel tidak cukup; pangkat genap (<code>z²=81 → ±9</code>) tidak cukup vs ganjil (<code>z³=−729 → −9</code>) cukup; rata-rata gabungan butuh <em>rasio</em> jumlah peserta, bukan selisih.</li>
                <li><strong>Deret Angka, Huruf &amp; Tabel:</strong> naik-turun → pisah larik ganjil-genap / operasi bergantian (<code>×2, −3</code>). <strong>Deret huruf:</strong> ubah ke angka 1–26 (patokan 5: <em>EJOTY</em> = 5, 10, 15, 20, 25!). <strong>Tabel baris:</strong> uji <code>(Col1+Col2)×k</code>, <code>Col1×Col2±k</code>, dan <code>Col1²±Col2</code>.</li>
              </ul>
            </div>
          </details>

          <details class="mat-sec-collapse">
            <summary>5. Shortcut TIU Figural: Matriks XOR, Serial Tengah, Rotasi &amp; Kubus <span class="badge badge-indigo">Figural</span></summary>
            <div class="mat-sec-collapse-body">
              <ul>
                <li><strong>Matriks 3×3 / XOR:</strong> jangan bandingkan seluruh gambar! Lacak <strong>1 garis/elemen saja</strong>.
                  <span class="shortcut-ex">Diagonal muncul di sel (3,1) &amp; (3,2) → pasti hilang di (3,3). Coret semua opsi yang ada diagonalnya. Lanjut 1 garis lagi untuk langsung dapat 1 jawaban.</span>
                </li>
                <li><strong>Serial dengan <code>?</code> di tengah/posisi ke-2:</strong> baca aturan dari langkah 3 → 4 → 5 terlebih dahulu, lalu balik arahnya mundur ke posisi ke-2.</li>
                <li><strong>Rotasi &amp; Pencerminan:</strong> tandai 1 sudut/panah saja (<code>90° CW</code>: kanan → bawah → kiri → atas).</li>
                <li><strong>Jaring-Jaring Kubus (klasik CAT):</strong> dua kotak yang terpisah tepat <strong>1 kotak lurus</strong> pasti <strong>berhadapan</strong>.
                  <span class="shortcut-ex">Jika sisi ★ dan sisi ● terpisah 1 kotak pada deret lurus, opsi kubus 3D yang menampilkan ★ sekaligus ● langsung salah!</span>
                </li>
              </ul>
            </div>
          </details>

          <details class="mat-sec-collapse">
            <summary>6. Shortcut TKP: Kata Kunci Hijau vs Merah &amp; Saring Skor 5 vs 4 <span class="badge badge-emerald">45 Soal</span></summary>
            <div class="mat-sec-collapse-body">
              <p style="margin-top:0;">Coret cepat 3 opsi yang mengandung <strong>Kata Kunci Merah (skor 1–2)</strong>: <em>diam/mengabaikan, marah/menolak mentah-mentah, melanggar SOP/membocorkan data, menunda tanpa solusi, melempar semua ke atasan</em>. Lalu pilih pemenang <strong>skor 5 vs 4</strong>:</p>
              <div class="table-wrap" style="margin-bottom:8px;">
                <table class="data-table skb-mini-table">
                  <thead><tr><th>Aspek</th><th>Pola Skor 5</th><th>Contoh Skor 5 vs Skor 4</th></tr></thead>
                  <tbody>
                    <tr><td><strong>Pelayanan Publik</strong></td><td>Proaktif + solusi alternatif + adil</td><td><strong>5:</strong> beri jalur prioritas rentan &amp; jelaskan ke antrean. • <em>4:</em> bantu tapi lupa mengomunikasikan ke antrean.</td></tr>
                    <tr><td><strong>Jejaring Kerja</strong></td><td>Kolaborasi + win-win + patuh aturan/data</td><td><strong>5:</strong> bagikan data anonim/agregat + MoU resmi. • <em>4:</em> tolak mentah tanpa opsi alternatif.</td></tr>
                    <tr><td><strong>Profesionalisme</strong></td><td>Tanggung jawab penuh + perbaiki sistem</td><td><strong>5:</strong> evaluasi akar masalah &amp; buat SOP cek ulang. • <em>4:</em> hanya perbaiki kesalahan kali ini saja.</td></tr>
                    <tr><td><strong>Sosial Budaya</strong></td><td>Hargai perbedaan + tetap netral</td><td><strong>5:</strong> dengarkan tokoh adat lalu selaraskan aturan hukum. • <em>4:</em> patuh aturan tanpa komunikasi budaya.</td></tr>
                    <tr><td><strong>TIK</strong></td><td>Adaptif digital + aman siber/privasi</td><td><strong>5:</strong> blokir/lapor phishing &amp; edukasi tim. • <em>4:</em> cukup hapus pesan sendiri tanpa melapor.</td></tr>
                    <tr><td><strong>Anti-Radikalisme</strong></td><td>Tenang + moderat + lapor saluran resmi</td><td><strong>5:</strong> edukasi fakta moderat &amp; lapor atasan/saluran resmi. • <em>4:</em> hanya menegur singkat tanpa tindak lanjut.</td></tr>
                  </tbody>
                </table>
              </div>
              <p style="margin-bottom:0;"><strong>Cheat Rule Skor 5 vs 4:</strong> antara dua opsi sama-sama baik, pilih yang <strong>menyelesaikan masalah hari ini sekaligus mencegahnya terulang</strong> (sistem/SOP/edukasi/koordinasi resmi).</p>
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

      const openToolBtn = e.target.closest('[data-open-mat-tool]');
      if (openToolBtn) {
        state.activeId = openToolBtn.dataset.openMatTool;
        state.detailTab = 'materi';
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
