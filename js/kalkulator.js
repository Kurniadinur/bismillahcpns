(function () {
  const STORAGE_HISTORY = 'skd2026_history_v1';
  const STORAGE_CALC = 'skd2026_calc_state_v1';

  const REGULASI = (window.SKDApp && window.SKDApp.REGULASI_2026) || {
    jalur: {
      umum: { label: 'Kebutuhan Umum', passingGrade: { twk: 65, tiu: 80, tkp: 166, total: null } },
      cumlaude: { label: 'Cum Laude & Diaspora', passingGrade: { twk: null, tiu: 85, tkp: null, total: 311 } },
      disabilitas: { label: 'Penyandang Disabilitas & Putra/Putri Papua', passingGrade: { twk: null, tiu: 60, tkp: null, total: 286 } }
    }
  };

  const SKB_PRESETS = {
    cat100: [{ nama: 'SKB CAT BKN', nilai: 78, bobot: 100 }],
    cat50_waw25_prak25: [
      { nama: 'SKB CAT BKN', nilai: 78, bobot: 50 },
      { nama: 'Wawancara', nilai: 82, bobot: 25 },
      { nama: 'Praktik Kerja', nilai: 80, bobot: 25 }
    ],
    cat60_psi20_waw20: [
      { nama: 'SKB CAT BKN', nilai: 78, bobot: 60 },
      { nama: 'Psikotes', nilai: 75, bobot: 20 },
      { nama: 'Wawancara', nilai: 82, bobot: 20 }
    ],
    cat75_waw25: [
      { nama: 'SKB CAT BKN', nilai: 78, bobot: 75 },
      { nama: 'Wawancara', nilai: 80, bobot: 25 }
    ]
  };

  function createDefaultState() {
    return {
      jalur: 'umum',
      skdMode: 'skor',
      twk: 105,
      tiu: 135,
      tkp: 185,
      skbPreset: 'cat100',
      skbComponents: [{ nama: 'SKB CAT BKN', nilai: 78, bobot: 100 }],
      catCorrect: 78,
      catTotal: 100,
      rivalSkd: 445,
      rivalSkb: 76,
      quota: 1,
      rivals: [
        { id: 'r1', nama: 'Saingan A', twk: 115, tiu: 145, tkp: 185, skb: 76 },
        { id: 'r2', nama: 'Saingan B', twk: 100, tiu: 130, tkp: 190, skb: 79 }
      ]
    };
  }

  let state = loadCalcState();

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clampNum(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function fmt(num, digits = 3) {
    return Number(num || 0).toLocaleString('id-ID', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits
    });
  }

  function loadCalcState() {
    const def = createDefaultState();
    try {
      const raw = localStorage.getItem(STORAGE_CALC);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return def;
      const merged = { ...def, ...parsed };
      if (!REGULASI.jalur[merged.jalur]) merged.jalur = 'umum';
      if (merged.skdMode !== 'skor' && merged.skdMode !== 'benar') merged.skdMode = 'skor';
      merged.twk = clampNum(merged.twk, 0, 150, def.twk);
      merged.tiu = clampNum(merged.tiu, 0, 175, def.tiu);
      merged.tkp = clampNum(merged.tkp, 0, 225, def.tkp);
      merged.rivalSkd = clampNum(merged.rivalSkd, 0, 550, def.rivalSkd);
      merged.rivalSkb = clampNum(merged.rivalSkb, 0, 100, def.rivalSkb);
      merged.quota = Math.round(clampNum(merged.quota, 1, 20, 1));
      if (!Array.isArray(merged.skbComponents) || !merged.skbComponents.length) {
        merged.skbComponents = def.skbComponents;
      }
      if (!Array.isArray(merged.rivals)) {
        merged.rivals = def.rivals;
      }
      return merged;
    } catch {
      return def;
    }
  }

  function saveCalcState() {
    try {
      localStorage.setItem(STORAGE_CALC, JSON.stringify(state));
    } catch {
      // ignore storage quota/privacy mode failures
    }
  }

  function loadTryoutHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_HISTORY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  function evaluateSkdPg(twk, tiu, tkp, jalurId) {
    const info = REGULASI.jalur[jalurId] || REGULASI.jalur.umum;
    const pg = info.passingGrade;
    const total = twk + tiu + tkp;

    if (pg.total == null) {
      const okTwk = twk >= pg.twk;
      const okTiu = tiu >= pg.tiu;
      const okTkp = tkp >= pg.tkp;
      return {
        passed: okTwk && okTiu && okTkp,
        okTwk,
        okTiu,
        okTkp,
        okTotal: true,
        twkGap: twk - pg.twk,
        tiuGap: tiu - pg.tiu,
        tkpGap: tkp - pg.tkp,
        totalGap: 0,
        pg
      };
    }

    const okTotal = total >= pg.total;
    const okTiu = tiu >= pg.tiu;
    return {
      passed: okTotal && okTiu,
      okTwk: true,
      okTiu,
      okTkp: true,
      okTotal,
      twkGap: 0,
      tiuGap: tiu - pg.tiu,
      tkpGap: 0,
      totalGap: total - pg.total,
      pg
    };
  }

  function computeMetrics() {
    const twk = clampNum(state.twk, 0, 150, 0);
    const tiu = clampNum(state.tiu, 0, 175, 0);
    const tkp = clampNum(state.tkp, 0, 225, 0);
    const totalSkd = twk + tiu + tkp;
    const pgEval = evaluateSkdPg(twk, tiu, tkp, state.jalur);

    const skd100 = (totalSkd / 550) * 100;
    const skd40 = skd100 * 0.4;

    const weightSum = state.skbComponents.reduce((acc, c) => acc + clampNum(c.bobot, 0, 100, 0), 0);
    const rawWeightedSum = state.skbComponents.reduce(
      (acc, c) => acc + clampNum(c.nilai, 0, 100, 0) * clampNum(c.bobot, 0, 100, 0),
      0
    );
    const skb100 = weightSum > 0 ? rawWeightedSum / (weightSum === 100 ? 100 : weightSum) : 0;
    const skb60 = skb100 * 0.6;
    const finalScore = skd40 + skb60;

    return {
      twk,
      tiu,
      tkp,
      totalSkd,
      pgEval,
      skd100,
      skd40,
      weightSum,
      skb100,
      skb60,
      finalScore
    };
  }

  function showNotice(text, isWarn = false) {
    const el = document.getElementById('calc-import-notice');
    if (!el) return;
    el.textContent = text;
    el.className = `calc-notice ${isWarn ? 'calc-notice-warn' : ''}`;
    el.classList.remove('hidden');
  }

  function switchCalcTab(tabName) {
    const valid = ['hitung', 'target', 'data'];
    const active = valid.includes(tabName) ? tabName : 'hitung';
    valid.forEach((t) => {
      const btn = document.getElementById(`btn-calc-tab-${t}`);
      const panel = document.getElementById(`calc-tab-${t}`);
      if (btn) {
        btn.classList.toggle('active', t === active);
        btn.setAttribute('aria-selected', String(t === active));
      }
      if (panel) panel.classList.toggle('hidden', t !== active);
    });
  }

  function switchBenchView(viewName) {
    const active = viewName === 'skd38' ? 'skd38' : 'aceh';
    document.querySelectorAll('[data-bench-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.benchView === active);
    });
    const acehEl = document.getElementById('bench-view-aceh');
    const skd38El = document.getElementById('bench-view-skd38');
    if (acehEl) acehEl.classList.toggle('hidden', active !== 'aceh');
    if (skd38El) skd38El.classList.toggle('hidden', active !== 'skd38');
  }

  function syncSkdControls() {
    const isBenar = state.skdMode === 'benar';
    document.querySelectorAll('[data-skd-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.skdMode === state.skdMode);
    });

    const twkRange = document.getElementById('range-twk');
    const twkInput = document.getElementById('input-twk');
    const tiuRange = document.getElementById('range-tiu');
    const tiuInput = document.getElementById('input-tiu');
    const tkpRange = document.getElementById('range-tkp');
    const tkpInput = document.getElementById('input-tkp');

    if (isBenar) {
      twkRange.max = '30';
      twkRange.step = '1';
      twkInput.max = '30';
      twkRange.value = String(Math.round(state.twk / 5));
      twkInput.value = String(Math.round(state.twk / 5));
      document.getElementById('unit-twk').textContent = 'benar / 30';
      document.getElementById('equiv-twk').textContent = `Nilai TWK = ${Math.round(state.twk)} / 150`;

      tiuRange.max = '35';
      tiuRange.step = '1';
      tiuInput.max = '35';
      tiuRange.value = String(Math.round(state.tiu / 5));
      tiuInput.value = String(Math.round(state.tiu / 5));
      document.getElementById('unit-tiu').textContent = 'benar / 35';
      document.getElementById('equiv-tiu').textContent = `Nilai TIU = ${Math.round(state.tiu)} / 175`;
    } else {
      twkRange.max = '150';
      twkRange.step = '5';
      twkInput.max = '150';
      twkRange.value = String(state.twk);
      twkInput.value = String(state.twk);
      document.getElementById('unit-twk').textContent = '/ 150';
      document.getElementById('equiv-twk').textContent = `Setara ${(state.twk / 5).toFixed(0)} dari 30 soal benar`;

      tiuRange.max = '175';
      tiuRange.step = '5';
      tiuInput.max = '175';
      tiuRange.value = String(state.tiu);
      tiuInput.value = String(state.tiu);
      document.getElementById('unit-tiu').textContent = '/ 175';
      document.getElementById('equiv-tiu').textContent = `Setara ${(state.tiu / 5).toFixed(0)} dari 35 soal benar`;
    }

    tkpRange.value = String(state.tkp);
    tkpInput.value = String(state.tkp);
    document.getElementById('equiv-tkp').textContent = `Rata-rata ${fmt(state.tkp / 45, 2)} poin per soal (dari 45 soal)`;
  }

  function renderSkbComponents() {
    const list = document.getElementById('skb-components-list');
    list.innerHTML = state.skbComponents
      .map(
        (comp, idx) => `
      <div class="calc-comp-row" data-comp-idx="${idx}">
        <div class="calc-comp-name">
          <label class="field-label">Nama Komponen</label>
          <input type="text" class="text-input comp-name-input" value="${escHtml(comp.nama)}" maxlength="40" />
        </div>
        <div class="calc-comp-score">
          <label class="field-label">Nilai (0–100)</label>
          <input type="number" class="text-input comp-score-input" min="0" max="100" step="0.1" value="${comp.nilai}" />
        </div>
        <div class="calc-comp-weight">
          <label class="field-label">Bobot (%)</label>
          <input type="number" class="text-input comp-weight-input" min="0" max="100" step="1" value="${comp.bobot}" />
        </div>
        <div class="calc-comp-del">
          <button type="button" class="btn btn-ghost btn-sm-action comp-remove-btn" ${
            state.skbComponents.length <= 1 ? 'disabled title="Minimal 1 komponen"' : 'title="Hapus komponen"'
          }>Hapus</button>
        </div>
      </div>`
      )
      .join('');
  }

  function updateCatHelperPreview() {
    const correct = clampNum(document.getElementById('skb-cat-correct').value, 0, 200, 0);
    const total = clampNum(document.getElementById('skb-cat-total').value, 1, 200, 100);
    const boundedCorrect = Math.min(correct, total);
    const val = (boundedCorrect / total) * 100;
    state.catCorrect = boundedCorrect;
    state.catTotal = total;
    document.getElementById('skb-cat-calc-preview').textContent = fmt(val, 2);
  }

  function renderRankTable(m) {
    const participants = [
      {
        id: '__self__',
        isSelf: true,
        nama: 'Kamu (Simulasi Utama)',
        twk: m.twk,
        tiu: m.tiu,
        tkp: m.tkp,
        totalSkd: m.totalSkd,
        skb: m.skb100,
        finalScore: m.finalScore,
        passed: m.pgEval.passed
      },
      ...state.rivals.map((r) => {
        const twk = clampNum(r.twk, 0, 150, 0);
        const tiu = clampNum(r.tiu, 0, 175, 0);
        const tkp = clampNum(r.tkp, 0, 225, 0);
        const totalSkd = twk + tiu + tkp;
        const skb = clampNum(r.skb, 0, 100, 0);
        const finalScore = (totalSkd / 550) * 40 + skb * 0.6;
        const pg = evaluateSkdPg(twk, tiu, tkp, state.jalur);
        return {
          id: r.id,
          isSelf: false,
          nama: r.nama,
          twk,
          tiu,
          tkp,
          totalSkd,
          skb,
          finalScore,
          passed: pg.passed
        };
      })
    ];

    // Sort by BKN official tie-breaker: Passing Grade -> Integrasi Akhir -> SKD -> TKP -> TIU -> TWK
    const ranked = [...participants].sort((a, b) => {
      if (a.passed !== b.passed) return a.passed ? -1 : 1;
      const diffFinal = Math.round(b.finalScore * 100000) - Math.round(a.finalScore * 100000);
      if (diffFinal !== 0) return diffFinal;
      if (b.totalSkd !== a.totalSkd) return b.totalSkd - a.totalSkd;
      if (b.tkp !== a.tkp) return b.tkp - a.tkp;
      if (b.tiu !== a.tiu) return b.tiu - a.tiu;
      return b.twk - a.twk;
    });

    const quota = Math.round(clampNum(state.quota, 1, 20, 1));
    const myRankIdx = ranked.findIndex((p) => p.isSelf);
    const myRank = myRankIdx + 1;
    const myEntry = ranked[myRankIdx];

    const myPill = document.getElementById('my-rank-pill');
    if (myEntry && !myEntry.passed) {
      myPill.className = 'badge badge-rose';
      myPill.textContent = `Peringkat #${myRank} (Tidak Lulus PG)`;
    } else if (myRank <= quota) {
      myPill.className = 'badge badge-emerald';
      myPill.textContent = `Peringkat #${myRank} • Masuk Kuota`;
    } else {
      myPill.className = 'badge badge-amber';
      myPill.textContent = `Peringkat #${myRank} dari ${ranked.length}`;
    }

    const tbody = document.getElementById('rank-table-body');
    tbody.innerHTML = ranked
      .map((p, idx) => {
        const rankNum = idx + 1;
        const inQuota = p.passed && rankNum <= quota;
        const rowCls = p.isSelf ? 'calc-row-self' : !p.passed ? 'calc-row-fail' : '';
        const statusDot = !p.passed
          ? '<span class="badge badge-rose">TMS PG</span>'
          : inQuota
            ? '<span class="badge badge-emerald">Lulus</span>'
            : '<span class="badge badge-blue">Cadangan</span>';

        if (p.isSelf) {
          return `<tr class="${rowCls}">
            <td><strong>#${rankNum}</strong> ${statusDot}</td>
            <td><strong>${escHtml(p.nama)}</strong></td>
            <td>${p.twk}</td>
            <td>${p.tiu}</td>
            <td>${p.tkp}</td>
            <td><strong>${p.totalSkd}</strong></td>
            <td>${fmt(p.skb, 2)}</td>
            <td><strong>${fmt(p.finalScore, 3)}</strong></td>
            <td><span class="calc-hint">Otomatis</span></td>
          </tr>`;
        }

        return `<tr class="${rowCls}" data-rival-id="${escHtml(p.id)}">
          <td><strong>#${rankNum}</strong> ${statusDot}</td>
          <td><input type="text" class="text-input calc-tbl-name" data-rfield="nama" value="${escHtml(p.nama)}" maxlength="28" aria-label="Nama saingan" /></td>
          <td><input type="number" class="text-input calc-tbl-num" data-rfield="twk" min="0" max="150" value="${p.twk}" aria-label="TWK saingan" /></td>
          <td><input type="number" class="text-input calc-tbl-num" data-rfield="tiu" min="0" max="175" value="${p.tiu}" aria-label="TIU saingan" /></td>
          <td><input type="number" class="text-input calc-tbl-num" data-rfield="tkp" min="0" max="225" value="${p.tkp}" aria-label="TKP saingan" /></td>
          <td><strong>${p.totalSkd}</strong></td>
          <td><input type="number" class="text-input calc-tbl-num" data-rfield="skb" min="0" max="100" step="0.1" value="${p.skb}" aria-label="SKB saingan" /></td>
          <td><strong>${fmt(p.finalScore, 3)}</strong></td>
          <td><button type="button" class="btn btn-ghost btn-sm-action rival-del-btn" aria-label="Hapus saingan">×</button></td>
        </tr>`;
      })
      .join('');
  }

  function renderAll() {
    const m = computeMetrics();

    // Hero chips
    document.getElementById('hero-skd-total').textContent = String(m.totalSkd);
    document.getElementById('hero-skb-total').textContent = fmt(m.skb100, 2);
    document.getElementById('hero-final-score').textContent = fmt(m.finalScore, 3);

    // SKD PG status & badges
    const pgBadge = document.getElementById('skd-pg-badge');
    pgBadge.className = `badge ${m.pgEval.passed ? 'badge-emerald' : 'badge-rose'}`;
    pgBadge.textContent = m.pgEval.passed ? 'Lulus Passing Grade' : 'Belum Memenuhi PG';

    const setSubBadge = (id, ok, gap, prefix) => {
      const el = document.getElementById(id);
      if (state.jalur === 'umum') {
        el.className = `badge ${ok ? 'badge-emerald' : 'badge-rose'}`;
        el.textContent = ok ? `Aman (+${gap})` : `Kurang ${Math.abs(gap)}`;
      } else if (id === 'status-tiu') {
        el.className = `badge ${ok ? 'badge-emerald' : 'badge-rose'}`;
        el.textContent = ok ? `Aman (+${gap})` : `Kurang ${Math.abs(gap)}`;
      } else {
        el.className = 'badge badge-blue';
        el.textContent = `${prefix} Masuk Total`;
      }
    };
    setSubBadge('status-twk', m.pgEval.okTwk, m.pgEval.twkGap, 'TWK');
    setSubBadge('status-tiu', m.pgEval.okTiu, m.pgEval.tiuGap, 'TIU');
    setSubBadge('status-tkp', m.pgEval.okTkp, m.pgEval.tkpGap, 'TKP');

    document.getElementById('out-skd-raw').textContent = `${m.totalSkd} / 550`;
    document.getElementById('out-skd-100').textContent = fmt(m.skd100, 3);
    document.getElementById('out-skd-40').textContent = fmt(m.skd40, 3);

    // SKB breakdown & weight check
    const weightBadge = document.getElementById('skb-weight-badge');
    const weightWarn = document.getElementById('skb-weight-warning');
    const wRounded = Math.round(m.weightSum * 100) / 100;
    document.getElementById('out-skb-weight-sum').textContent = `${wRounded}%`;
    document.getElementById('out-skb-100').textContent = fmt(m.skb100, 3);
    document.getElementById('out-skb-60').textContent = fmt(m.skb60, 3);

    if (wRounded === 100) {
      weightBadge.className = 'badge badge-emerald';
      weightBadge.textContent = 'Total Bobot: 100%';
      weightWarn.classList.add('hidden');
      weightWarn.innerHTML = '';
    } else {
      weightBadge.className = 'badge badge-amber';
      weightBadge.textContent = `Total Bobot: ${wRounded}%`;
      weightWarn.classList.remove('hidden');
      weightWarn.innerHTML = `<span>Total bobot SKB saat ini <strong>${wRounded}%</strong> (standar resmi harus 100%). Nilai SKB sementara dinormalisasi proporsional.</span>
        <button type="button" id="btn-normalize-weights" class="btn btn-outline btn-sm-action">Normalisasi ke 100%</button>`;
    }

    // Formula summary
    document.getElementById('formula-skd-40').textContent = fmt(m.skd40, 3);
    document.getElementById('formula-skd-pct').textContent = fmt(m.skd100, 3);
    document.getElementById('formula-skb-60').textContent = fmt(m.skb60, 3);
    document.getElementById('formula-skb-pct').textContent = fmt(m.skb100, 3);
    document.getElementById('formula-final-total').textContent = fmt(m.finalScore, 3);

    const eligBadge = document.getElementById('final-eligibility-badge');
    const finalAlert = document.getElementById('final-pg-alert');
    if (m.pgEval.passed) {
      eligBadge.className = 'badge badge-emerald';
      eligBadge.textContent = 'Memenuhi Syarat Integrasi';
      finalAlert.classList.add('hidden');
      finalAlert.textContent = '';
    } else {
      eligBadge.className = 'badge badge-rose';
      eligBadge.textContent = 'Belum Memenuhi PG SKD';
      finalAlert.classList.remove('hidden');
      finalAlert.textContent =
        'Catatan BKN: Peserta yang belum memenuhi Passing Grade SKD tidak dapat mengikuti SKB. Simulasi di atas tetap dihitung sebagai bahan proyeksi target belajar Anda.';
    }

    // Target Minimal SKB calculator
    const rivalSkd = clampNum(state.rivalSkd, 0, 550, 0);
    const rivalSkb = clampNum(state.rivalSkb, 0, 100, 0);
    const rivalFinal = (rivalSkd / 550) * 40 + rivalSkb * 0.6;
    const skdDiff = m.totalSkd - rivalSkd;
    const skd40Diff = (skdDiff / 550) * 40;
    const neededSkb = (rivalFinal - m.skd40) / 0.6;

    document.getElementById('target-rival-final').textContent = fmt(rivalFinal, 3);
    const gapPrefix = skdDiff >= 0 ? '+' : '';
    document.getElementById('target-skd-gap').textContent = `${gapPrefix}${skdDiff} poin (${gapPrefix}${fmt(skd40Diff, 3)} nilai akhir)`;

    const neededEl = document.getElementById('target-needed-skb');
    const noteEl = document.getElementById('target-needed-note');
    const cardEl = document.getElementById('target-needed-card');
    if (neededSkb <= 0) {
      cardEl.className = 'calc-target-highlight calc-target-ok';
      neededEl.textContent = `0,000 / 100`;
      noteEl.textContent = 'Keunggulan SKD kamu sudah melampaui perkiraan total skor akhir saingan!';
    } else if (neededSkb <= 100) {
      cardEl.className = neededSkb <= 85 ? 'calc-target-highlight calc-target-ok' : 'calc-target-highlight calc-target-warn';
      neededEl.textContent = `${fmt(neededSkb, 3)} / 100`;
      noteEl.textContent = `Dengan nilai SKB minimal ${fmt(neededSkb, 2)}, skor akhirmu menyamai estimasi saingan (${fmt(rivalFinal, 3)}).`;
    } else {
      cardEl.className = 'calc-target-highlight calc-target-hard';
      neededEl.textContent = `${fmt(neededSkb, 3)} (> 100)`;
      noteEl.textContent = 'Melebihi skala maksimum 100. Perlu mengejar nilai SKD lebih tinggi atau berharap skor SKB saingan lebih rendah.';
    }

    renderRankTable(m);
    renderBenchmarkPanel(m);
    renderSkd38Panel(m);
    saveCalcState();
  }

  const SDMA_16_MAJORS = [
    'S-1 KEBIJAKAN PEMERINTAHAN',
    'S-1 SISTEM DAN TEKNOLOGI INFORMASI',
    'S-1 SISTEM INFORMASI',
    'S-1 ILMU INFORMATIKA',
    'S-1 ADMINISTRASI NEGARA',
    'S-1 TEKNIK INFORMATIKA',
    'S-1 MANAJEMEN',
    'S-1 TEKNOLOGI INFORMASI',
    'S-1 INFORMATIKA',
    'S-1 STUDI PEMERINTAHAN',
    'S-1 ADMINISTRASI PEMERINTAHAN DAERAH',
    'S-1 ADMINISTRASI PUBLIK',
    'S-1 ILMU PEMERINTAHAN',
    'S-1 MANAJEMEN DAN KEBIJAKAN PUBLIK',
    'S-1 MANAJEMEN PEMERINTAHAN',
    'S-1 STUDI KEBIJAKAN PUBLIK'
  ];
  const SDMA_16_SET = new Set(SDMA_16_MAJORS.map((x) => x.toUpperCase()));

  const PRAKOM_38_MAJORS = [
    'D-IV ILMU KOMPUTER',
    'D-IV TEKNIK KOMPUTER',
    'D-IV STATISTIKA',
    'D-IV TEKNIK GEODESI',
    'D-IV MATEMATIKA',
    'D-IV DESAIN KOMUNIKASI VISUAL',
    'D-IV TEKNIK ELEKTRO',
    'D-IV MANAJEMEN INFORMATIKA',
    'D-IV TEKNOLOGI INFORMASI',
    'D-IV PENDIDIKAN KOMPUTER',
    'D-IV PENDIDIKAN TEKNOLOGI INFORMASI',
    'D-IV PENDIDIKAN TEKNIK INFORMATIKA',
    'D-IV SISTEM INFORMASI',
    'D-IV MANAJEMEN INFORMASI',
    'D-IV TEKNIK GEOMATIKA',
    'D-IV INFORMATIKA',
    'D-IV SAINS DATA TERAPAN',
    'D-IV TEKNIK INFORMATIKA',
    'S-1 MATEMATIKA KOMPUTER',
    'S-1 SISTEM INFORMASI',
    'S-1 TEKNIK GEODESI',
    'S-1 MATEMATIKA',
    'S-1 TEKNIK INFORMATIKA',
    'S-1 TEKNIK KOMPUTER',
    'S-1 TEKNIK GEOMATIKA',
    'S-1 PENDIDIKAN TEKNIK INFORMATIKA',
    'S-1 PENDIDIKAN KOMPUTER',
    'S-1 PENDIDIKAN TEKNOLOGI INFORMASI',
    'S-1 DESAIN KOMUNIKASI VISUAL',
    'S-1 ILMU KOMPUTER',
    'S-1 MANAJEMEN INFORMATIKA',
    'S-1 STATISTIKA',
    'S-1 TEKNOLOGI INFORMASI',
    'S-1 TEKNIK ELEKTRO',
    'S-1 INFORMATIKA',
    'S-1 MANAJEMEN INFORMASI',
    'S-1 TEKNOLOGI INFORMASI DAN KOMUNIKASI',
    'S-1 SAINS DATA'
  ];
  const PRAKOM_38_SET = new Set(PRAKOM_38_MAJORS.map((x) => x.toUpperCase()));

  function isInSdma16Majors(r) {
    return SDMA_16_SET.has(String(r.m || '').toUpperCase().trim());
  }

  function isInPrakom38Majors(r) {
    return PRAKOM_38_SET.has(String(r.m || '').toUpperCase().trim());
  }

  function isEligibleCarryoverSkd(r) {
    const ket = String(r.ket || '').toUpperCase();
    if (ket.startsWith('P/L')) return false; // sudah lulus akhir CPNS 2024
    if (r.pg === 1 || ket === 'P') return true;
    return (r.twk || 0) >= 65 && (r.tiu || 0) >= 80 && (r.tkp || 0) >= 166;
  }

  function matchRankGroup(r, group) {
    if (group === 'sdma') return isInSdma16Majors(r);
    if (group === 'prakom') return isInPrakom38Majors(r);
    return true;
  }

  function getGroupLabel(group) {
    if (group === 'sdma') return 'Analis SDMA (16 Jurusan)';
    if (group === 'prakom') return 'Pranata Komputer (38 Jurusan)';
    return 'Gabungan Semua Jurusan';
  }

  function getGroupMajorList(group) {
    if (group === 'sdma') return SDMA_16_MAJORS;
    if (group === 'prakom') return PRAKOM_38_MAJORS;
    return Array.from(new Set([...PRAKOM_38_MAJORS, ...SDMA_16_MAJORS]));
  }

  function calcMedian(nums) {
    const arr = nums.filter((n) => Number.isFinite(n)).sort((a, b) => a - b);
    if (!arr.length) return null;
    const mid = Math.floor(arr.length / 2);
    return arr.length % 2 === 1 ? arr[mid] : (arr[mid - 1] + arr[mid]) / 2;
  }

  function calcPercentile(nums, p) {
    const arr = nums.filter((n) => Number.isFinite(n)).sort((a, b) => a - b);
    if (!arr.length) return null;
    const idx = Math.min(arr.length - 1, Math.max(0, Math.floor((arr.length - 1) * p)));
    return arr[idx];
  }

  function rankUserInIntegrasi(rows, m) {
    const valid = rows.filter((r) => r.akhir != null && Number.isFinite(Number(r.akhir)));
    let higher = 0;
    for (const r of valid) {
      const rAkhir = Number(r.akhir);
      if (Math.abs(rAkhir - m.finalScore) > 1e-6) {
        if (rAkhir > m.finalScore) higher += 1;
      } else if ((r.skd || 0) !== m.totalSkd) {
        if ((r.skd || 0) > m.totalSkd) higher += 1;
      } else if ((r.tkp || 0) !== m.tkp) {
        if ((r.tkp || 0) > m.tkp) higher += 1;
      } else if ((r.tiu || 0) !== m.tiu) {
        if ((r.tiu || 0) > m.tiu) higher += 1;
      } else if ((r.twk || 0) > m.twk) {
        higher += 1;
      }
    }
    return { rank: higher + 1, total: valid.length + 1, count: valid.length };
  }

  function rankUserInSkd(rows, m) {
    const valid = rows.filter((r) => (r.skd || 0) > 0);
    let higher = 0;
    for (const r of valid) {
      if ((r.skd || 0) !== m.totalSkd) {
        if ((r.skd || 0) > m.totalSkd) higher += 1;
      } else if ((r.tkp || 0) !== m.tkp) {
        if ((r.tkp || 0) > m.tkp) higher += 1;
      } else if ((r.tiu || 0) !== m.tiu) {
        if ((r.tiu || 0) > m.tiu) higher += 1;
      } else if ((r.twk || 0) > m.twk) {
        higher += 1;
      }
    }
    return { rank: higher + 1, total: valid.length + 1, count: valid.length };
  }

  const BENCH_DATA = window.CPNS2024_ACEH_DATA || { integrasi: [], skdPidie: [], summary: {} };
  const benchState = {
    dataset: 'integrasi',
    status: 'failed',
    instansi: 'ALL',
    major: 'ALL',
    search: '',
    sortBy: 'akhir_desc',
    group: 'sdma' // 'sdma' (16 jurusan) | 'prakom' (38 jurusan)
  };

  function getActiveBenchRows() {
    return benchState.dataset === 'skdPidie' ? (BENCH_DATA.skdPidie || []) : (BENCH_DATA.integrasi || []);
  }

  function populateBenchmarkFilters() {
    const rows = getActiveBenchRows().filter((r) => matchRankGroup(r, benchState.group));
    const instSel = document.getElementById('bench-filter-instansi');
    const majSel = document.getElementById('bench-filter-major');
    const statusSel = document.getElementById('bench-filter-status');
    if (!instSel || !majSel || !statusSel) return;

    const prevInst = instSel.value;
    const prevMaj = majSel.value;

    const instList = Array.from(new Set(rows.map((r) => r.i).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'id'));
    const majList = Array.from(new Set(rows.map((r) => r.m).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'id'));

    instSel.innerHTML = `<option value="ALL">Semua Instansi (${instList.length})</option>` +
      instList.map((inst) => `<option value="${escHtml(inst)}">${escHtml(inst)}</option>`).join('');
    majSel.innerHTML = `<option value="ALL">Semua Jurusan (${majList.length})</option>` +
      majList.map((maj) => `<option value="${escHtml(maj)}">${escHtml(maj)}</option>`).join('');

    benchState.instansi = instList.includes(prevInst) ? prevInst : 'ALL';
    benchState.major = majList.includes(prevMaj) ? prevMaj : 'ALL';
    instSel.value = benchState.instansi;
    majSel.value = benchState.major;

    if (benchState.dataset === 'skdPidie') {
      benchState.status = 'failed';
      statusSel.value = 'failed';
      statusSel.disabled = true;
    } else {
      statusSel.disabled = false;
      statusSel.value = benchState.status;
    }
  }

  function renderBenchmarkPanel(m) {
    const tbody = document.getElementById('bench-table-body');
    if (!tbody) return;

    const allIntegRows = BENCH_DATA.integrasi || [];
    const sdmaIntegCount = allIntegRows.filter(isInSdma16Majors).length;
    const prakomIntegCount = allIntegRows.filter(isInPrakom38Majors).length;

    const integRows = allIntegRows.filter((r) => matchRankGroup(r, benchState.group));
    const failedInteg = integRows.filter((r) => !r.lulus && r.akhir != null);
    const passedInteg = integRows.filter((r) => r.lulus && r.akhir != null);

    const beatFailed = failedInteg.filter((r) => m.finalScore >= r.akhir).length;
    const beatPassed = passedInteg.filter((r) => m.finalScore >= r.akhir).length;
    const pctFailed = failedInteg.length ? Math.round((beatFailed / failedInteg.length) * 100) : 0;
    const pctPassed = passedInteg.length ? Math.round((beatPassed / passedInteg.length) * 100) : 0;
    const rankInfo = rankUserInIntegrasi(integRows, m);

    const badge = document.getElementById('bench-live-badge');
    if (badge) {
      if (benchState.dataset === 'skdPidie') {
        const pidieValid = (BENCH_DATA.skdPidie || []).filter((r) => matchRankGroup(r, benchState.group) && r.skd > 0);
        const beatPidieSkd = pidieValid.filter((r) => m.totalSkd >= r.skd).length;
        const pctPidie = pidieValid.length ? Math.round((beatPidieSkd / pidieValid.length) * 100) : 0;
        badge.className = `badge ${pctPidie >= 75 ? 'badge-emerald' : 'badge-blue'}`;
        badge.textContent = `SKD Ungguli ${beatPidieSkd}/${pidieValid.length} Pidie (${pctPidie}%)`;
      } else {
        badge.className = `badge ${pctPassed >= 50 ? 'badge-emerald' : pctFailed >= 75 ? 'badge-blue' : 'badge-amber'}`;
        badge.textContent = `Rank #${rankInfo.rank}/${rankInfo.total} • Ungguli ${pctPassed}% Lulus`;
      }
    }

    const rankStrip = document.getElementById('bench-rank-strip');
    if (rankStrip) {
      if (benchState.dataset === 'integrasi') {
        const minPassAkhir = passedInteg.length ? Math.min(...passedInteg.map((r) => r.akhir)) : null;
        const maxAkhir = integRows.length ? Math.max(...integRows.map((r) => r.akhir || 0)) : null;
        const minNote =
          minPassAkhir != null
            ? ` • Lulus terendah: <strong>${fmt(minPassAkhir, 3)}</strong> (${m.finalScore >= minPassAkhir ? '+' : ''}${fmt(m.finalScore - minPassAkhir, 2)})`
            : '';
        const maxNote = maxAkhir != null ? ` • Tertinggi: <strong>${fmt(maxAkhir, 3)}</strong>` : '';
        rankStrip.classList.remove('hidden');
        rankStrip.innerHTML = `<span>Ranking Integrasi di <strong>${escHtml(getGroupLabel(benchState.group))}</strong>: kamu <strong>Rank #${rankInfo.rank} dari ${rankInfo.total}</strong> peserta (Skor Akhir ${fmt(m.finalScore, 3)})${minNote}${maxNote}.</span>`;
      } else {
        const pidieGrp = (BENCH_DATA.skdPidie || []).filter((r) => matchRankGroup(r, benchState.group));
        const pidRank = rankUserInSkd(pidieGrp, m);
        rankStrip.classList.remove('hidden');
        rankStrip.innerHTML = `<span>Ranking SKD Pidie di <strong>${escHtml(getGroupLabel(benchState.group))}</strong>: kamu <strong>Rank #${pidRank.rank} dari ${pidRank.total}</strong> peserta.</span>`;
      }
    }

    const beatFailedEl = document.getElementById('bench-beat-failed');
    const beatPassedEl = document.getElementById('bench-beat-passed');
    const beatFailedSubEl = document.getElementById('bench-beat-failed-sub');
    const beatPassedSubEl = document.getElementById('bench-beat-passed-sub');
    const medFailedEl = document.getElementById('bench-med-failed');
    const medPassedEl = document.getElementById('bench-med-passed');
    const medFailedDiffEl = document.getElementById('bench-med-failed-diff');
    const medPassedDiffEl = document.getElementById('bench-med-passed-diff');

    const medFailSkd = calcMedian(failedInteg.map((r) => r.skd));
    const medFailSkb = calcMedian(failedInteg.filter((r) => r.skb != null && r.skb > 0).map((r) => r.skb));
    const medFailAkhir = calcMedian(failedInteg.map((r) => r.akhir));
    const medPassSkd = calcMedian(passedInteg.map((r) => r.skd));
    const medPassSkb = calcMedian(passedInteg.filter((r) => r.skb != null).map((r) => r.skb));
    const medPassAkhir = calcMedian(passedInteg.map((r) => r.akhir));

    if (beatFailedEl) beatFailedEl.textContent = failedInteg.length ? `${beatFailed} / ${failedInteg.length} (${pctFailed}%)` : '-';
    if (beatPassedEl) beatPassedEl.textContent = passedInteg.length ? `${beatPassed} / ${passedInteg.length} (${pctPassed}%)` : '-';
    if (beatFailedSubEl) beatFailedSubEl.textContent = `${getGroupLabel(benchState.group)} • Gagal`;
    if (beatPassedSubEl) beatPassedSubEl.textContent = `${getGroupLabel(benchState.group)} • Lulus`;
    if (medFailedEl) {
      medFailedEl.textContent = medFailAkhir != null ? `${Math.round(medFailSkd || 0)} / ${fmt(medFailSkb || 0, 1)} / ${fmt(medFailAkhir, 3)}` : '-';
    }
    if (medPassedEl) {
      medPassedEl.textContent = medPassAkhir != null ? `${Math.round(medPassSkd || 0)} / ${fmt(medPassSkb || 0, 1)} / ${fmt(medPassAkhir, 3)}` : '-';
    }

    const dsIntBtn = document.getElementById('btn-ds-integrasi');
    const dsPidBtn = document.getElementById('btn-ds-pidie');
    const sdmaBtnCnt = document.getElementById('btn-bench-sdma');
    const prakomBtnCnt = document.getElementById('btn-bench-prakom');
    const activeRowsAll = getActiveBenchRows();
    const sdmaActCnt = activeRowsAll.filter(isInSdma16Majors).length;
    const prakomActCnt = activeRowsAll.filter(isInPrakom38Majors).length;
    if (dsIntBtn) dsIntBtn.textContent = `Integrasi SKD+SKB (${allIntegRows.length})`;
    if (dsPidBtn) dsPidBtn.textContent = `SKD Pidie (${(BENCH_DATA.skdPidie || []).length})`;
    if (sdmaBtnCnt) sdmaBtnCnt.textContent = `Analis SDMA • 16 Jurusan (${sdmaActCnt})`;
    if (prakomBtnCnt) prakomBtnCnt.textContent = `Prakom • 38 Jurusan (${prakomActCnt})`;

    if (medFailedDiffEl) {
      if (medFailAkhir != null) {
        const df = m.finalScore - medFailAkhir;
        medFailedDiffEl.textContent = `Kamu ${df >= 0 ? '+' : ''}${fmt(df, 3)} vs median gagal`;
      } else {
        medFailedDiffEl.textContent = 'Tidak ada data gagal';
      }
    }
    if (medPassedDiffEl) {
      if (medPassAkhir != null) {
        const dp = m.finalScore - medPassAkhir;
        medPassedDiffEl.textContent = `Kamu ${dp >= 0 ? '+' : ''}${fmt(dp, 3)} vs median lulus`;
      } else {
        medPassedDiffEl.textContent = 'Tidak ada data lulus';
      }
    }

    const rows = getActiveBenchRows();
    const q = benchState.search.trim().toLowerCase();
    const isSkdOnly = benchState.dataset === 'skdPidie';

    const filtered = rows.filter((r) => {
      if (!matchRankGroup(r, benchState.group)) return false;
      if (!isSkdOnly) {
        if (benchState.status === 'failed' && r.lulus) return false;
        if (benchState.status === 'passed' && !r.lulus) return false;
      }
      if (benchState.instansi !== 'ALL' && r.i !== benchState.instansi) return false;
      if (benchState.major !== 'ALL' && r.m !== benchState.major) return false;
      if (q) {
        const hay = `${r.n} ${r.np} ${r.i} ${r.j} ${r.l} ${r.m} ${r.ket}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      const aMetric = isSkdOnly ? (a.skd ?? -1) : (a.akhir ?? -1);
      const bMetric = isSkdOnly ? (b.skd ?? -1) : (b.akhir ?? -1);
      if (benchState.sortBy === 'akhir_desc') return bMetric - aMetric;
      if (benchState.sortBy === 'akhir_asc') return aMetric - bMetric;
      if (benchState.sortBy === 'skd_desc') return (b.skd ?? -1) - (a.skd ?? -1);
      if (benchState.sortBy === 'skb_desc') return (b.skb ?? -1) - (a.skb ?? -1);
      return 0;
    });

    const countLabel = document.getElementById('bench-count-label');
    if (countLabel) {
      countLabel.textContent = `Menampilkan ${filtered.length} peserta (${getGroupLabel(benchState.group)})`;
    }

    document.querySelectorAll('[data-bench-group]').forEach((b) => {
      b.classList.toggle('active', b.dataset.benchGroup === benchState.group);
    });

    if (!filtered.length) {
      tbody.innerHTML = '<tr><td colspan="12" style="text-align:center;padding:18px;color:var(--text-muted);">Tidak ada peserta yang cocok dengan filter saat ini.</td></tr>';
      return;
    }

    tbody.innerHTML = filtered
      .map((r, idx) => {
        const statusCls = r.lulus ? 'badge-emerald' : r.ket === 'TMS-1' || r.ket === 'TH' ? 'badge-amber' : 'badge-rose';
        const skbCell = isSkdOnly || r.skb == null ? '-' : fmt(r.skb, 1);
        const akhirCell = isSkdOnly || r.akhir == null ? '-' : `<strong>${fmt(r.akhir, 3)}</strong>`;
        let diffHtml = '-';
        if (isSkdOnly && r.skd != null) {
          const d = m.totalSkd - r.skd;
          const cls = d >= 0 ? 'badge-emerald' : 'badge-rose';
          diffHtml = `<span class="badge ${cls}">${d >= 0 ? '+' : ''}${d} SKD</span>`;
        } else if (!isSkdOnly && r.akhir != null) {
          const d = m.finalScore - r.akhir;
          const cls = d >= 0 ? 'badge-emerald' : 'badge-rose';
          diffHtml = `<span class="badge ${cls}">${d >= 0 ? '+' : ''}${fmt(d, 2)}</span>`;
        }

        const blokNote = !isSkdOnly && r.blokMin != null && !r.lulus
          ? ` • Ambang lulus unit: ${fmt(r.blokMin, 3)}`
          : '';

        return `<tr data-bench-np="${escHtml(r.np)}" data-bench-ds="${escHtml(benchState.dataset)}">
          <td>${idx + 1}</td>
          <td><span class="badge ${statusCls}">${escHtml(r.ket)}</span></td>
          <td>
            <div class="bench-cell-title">${escHtml(r.n)}</div>
            <div class="bench-cell-sub">${escHtml(r.m)}</div>
          </td>
          <td>
            <div class="bench-cell-title">${escHtml(r.j)}</div>
            <div class="bench-cell-sub">${escHtml(r.i)} — ${escHtml(r.l)}${escHtml(blokNote)}</div>
          </td>
          <td>${r.twk ?? '-'}</td>
          <td>${r.tiu ?? '-'}</td>
          <td>${r.tkp ?? '-'}</td>
          <td><strong>${r.skd ?? '-'}</strong></td>
          <td>${skbCell}</td>
          <td>${akhirCell}</td>
          <td>${diffHtml}</td>
          <td>
            <div class="bench-btn-row">
              <button type="button" class="btn btn-outline bench-act-target" title="Salin ke Kalkulator Target SKB">Target</button>
              <button type="button" class="btn btn-outline bench-act-rank" title="Tambahkan ke Tabel Simulasi Peringkat">+ Rank</button>
            </div>
          </td>
        </tr>`;
      })
      .join('');
  }

  function bindBenchmarkEvents() {
    document.querySelectorAll('[data-bench-dataset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        benchState.dataset = btn.dataset.benchDataset;
        document.querySelectorAll('[data-bench-dataset]').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        populateBenchmarkFilters();
        renderBenchmarkPanel(computeMetrics());
      });
    });

    const statusSel = document.getElementById('bench-filter-status');
    const instSel = document.getElementById('bench-filter-instansi');
    const majSel = document.getElementById('bench-filter-major');
    const searchInp = document.getElementById('bench-filter-search');
    const sortSel = document.getElementById('bench-sort-by');

    if (statusSel) {
      statusSel.addEventListener('change', (e) => {
        benchState.status = e.target.value;
        renderBenchmarkPanel(computeMetrics());
      });
    }
    if (instSel) {
      instSel.addEventListener('change', (e) => {
        benchState.instansi = e.target.value;
        renderBenchmarkPanel(computeMetrics());
      });
    }
    if (majSel) {
      majSel.addEventListener('change', (e) => {
        benchState.major = e.target.value;
        renderBenchmarkPanel(computeMetrics());
      });
    }
    if (searchInp) {
      searchInp.addEventListener('input', (e) => {
        benchState.search = e.target.value;
        renderBenchmarkPanel(computeMetrics());
      });
    }
    if (sortSel) {
      sortSel.addEventListener('change', (e) => {
        benchState.sortBy = e.target.value;
        renderBenchmarkPanel(computeMetrics());
      });
    }

    document.querySelectorAll('[data-bench-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        benchState.group = btn.dataset.benchGroup;
        populateBenchmarkFilters();
        renderBenchmarkPanel(computeMetrics());
      });
    });

    const resetBtn = document.getElementById('btn-bench-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        benchState.dataset = 'integrasi';
        benchState.status = 'failed';
        benchState.instansi = 'ALL';
        benchState.major = 'ALL';
        benchState.search = '';
        benchState.sortBy = 'akhir_desc';
        benchState.group = 'sdma';
        document.querySelectorAll('[data-bench-dataset]').forEach((b) => {
          b.classList.toggle('active', b.dataset.benchDataset === 'integrasi');
        });
        if (searchInp) searchInp.value = '';
        if (sortSel) sortSel.value = 'akhir_desc';
        populateBenchmarkFilters();
        renderBenchmarkPanel(computeMetrics());
      });
    }

    const tbody = document.getElementById('bench-table-body');
    if (tbody) {
      tbody.addEventListener('click', (e) => {
        const isTarget = e.target.classList.contains('bench-act-target');
        const isRank = e.target.classList.contains('bench-act-rank');
        if (!isTarget && !isRank) return;

        const tr = e.target.closest('tr[data-bench-np]');
        if (!tr) return;
        const ds = tr.dataset.benchDs === 'skdPidie' ? (BENCH_DATA.skdPidie || []) : (BENCH_DATA.integrasi || []);
        const rec = ds.find((x) => x.np === tr.dataset.benchNp);
        if (!rec) return;

        if (isTarget) {
          state.rivalSkd = clampNum(rec.skd, 0, 550, state.rivalSkd);
          if (rec.skb != null) state.rivalSkb = clampNum(rec.skb, 0, 100, state.rivalSkb);
          document.getElementById('target-rival-skd').value = state.rivalSkd;
          document.getElementById('target-rival-skb').value = state.rivalSkb;
          renderAll();
          showNotice(`Nilai ${rec.n} (SKD ${rec.skd}${rec.skb != null ? `, SKB ${rec.skb}` : ''}) diterapkan ke Target Minimal SKB.`);
          switchCalcTab('target');
          document.getElementById('heading-target').scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else if (isRank) {
          if (state.rivals.length >= 6) {
            state.rivals[state.rivals.length - 1] = {
              id: `b_${rec.np}_${Date.now()}`,
              nama: `${rec.n.slice(0, 18)} (${rec.ket})`,
              twk: clampNum(rec.twk, 0, 150, 0),
              tiu: clampNum(rec.tiu, 0, 175, 0),
              tkp: clampNum(rec.tkp, 0, 225, 0),
              skb: clampNum(rec.skb != null ? rec.skb : 60, 0, 100, 0)
            };
          } else {
            state.rivals.push({
              id: `b_${rec.np}_${Date.now()}`,
              nama: `${rec.n.slice(0, 18)} (${rec.ket})`,
              twk: clampNum(rec.twk, 0, 150, 0),
              tiu: clampNum(rec.tiu, 0, 175, 0),
              tkp: clampNum(rec.tkp, 0, 225, 0),
              skb: clampNum(rec.skb != null ? rec.skb : 60, 0, 100, 0)
            });
          }
          renderAll();
          showNotice(`${rec.n} ditambahkan ke Simulasi Peringkat Formasi.`);
          switchCalcTab('target');
          document.getElementById('heading-rank').scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    }
  }

  /* ==================== PANEL 7: RANKING JURUSAN & POTENSI PAKAI SKD 2024 ==================== */
  const SKD38_DATA = window.SKD2024_38JURUSAN_DATA || { meta: {}, majors: [], rows: [] };
  const COMBINED_SKD_ROWS = (() => {
    const map = new Map();
    (SKD38_DATA.rows || []).forEach((r) => {
      map.set(r.np, { ...r });
    });
    (BENCH_DATA.integrasi || []).forEach((r) => {
      const existing = map.get(r.np);
      if (existing) {
        existing.a = 1;
        existing.skb = r.skb;
        existing.akhir = r.akhir;
      } else {
        map.set(r.np, {
          t: 'I',
          a: 1,
          i: r.i,
          j: r.j,
          l: r.l,
          np: r.np,
          n: r.n,
          m: r.m,
          twk: r.twk,
          tiu: r.tiu,
          tkp: r.tkp,
          skd: r.skd,
          ket: r.ket,
          pg: (r.twk || 0) >= 65 && (r.tiu || 0) >= 80 && (r.tkp || 0) >= 166 ? 1 : 0,
          skb: r.skb,
          akhir: r.akhir
        });
      }
    });
    (BENCH_DATA.skdPidie || []).forEach((r) => {
      if (!map.has(r.np)) {
        map.set(r.np, {
          t: 'S',
          a: 1,
          i: r.i,
          j: r.j,
          l: r.l,
          np: r.np,
          n: r.n,
          m: r.m,
          twk: r.twk,
          tiu: r.tiu,
          tkp: r.tkp,
          skd: r.skd,
          ket: r.ket,
          pg: (r.twk || 0) >= 65 && (r.tiu || 0) >= 80 && (r.tkp || 0) >= 166 ? 1 : 0
        });
      }
    });
    return Array.from(map.values());
  })();

  const SKD38_PAGE_SIZE = 100;
  const skd38State = {
    group: 'prakom', // 'prakom' (38 jurusan) | 'sdma' (16 jurusan) | 'all' (gabungan)
    tab: 'elig', // 'elig' | 'all' | 'S' | 'I' | 'majors'
    status: 'ALL',
    major: 'ALL',
    instansi: 'ALL',
    search: '',
    sortBy: 'skd_desc',
    onlyAceh: false,
    onlyAboveMe: false,
    page: 1
  };

  function getSkd38GroupRows() {
    return COMBINED_SKD_ROWS.filter((r) => matchRankGroup(r, skd38State.group));
  }

  function renderPrakom38Chips() {
    const box = document.getElementById('prakom-38-list');
    const lbl = document.getElementById('skd38-majors-pop-label');
    if (!box) return;
    const grpRows = getSkd38GroupRows();
    const majorList = getGroupMajorList(skd38State.group);
    if (lbl) {
      lbl.textContent =
        skd38State.group === 'sdma'
          ? `Daftar 16 Jurusan Syarat Analis SDMA`
          : skd38State.group === 'prakom'
            ? `Daftar 38 Jurusan Syarat Pranata Komputer`
            : `Daftar ${majorList.length} Jurusan Gabungan`;
    }
    const counts = new Map();
    grpRows.forEach((r) => {
      const k = String(r.m || '').toUpperCase().trim();
      counts.set(k, (counts.get(k) || 0) + 1);
    });
    box.innerHTML = majorList
      .map((maj) => {
        const cnt = counts.get(maj.toUpperCase()) || 0;
        return `<button type="button" class="prakom-major-chip ${cnt === 0 ? 'prakom-major-zero' : ''}" data-prakom-maj="${escHtml(maj)}">${escHtml(maj)} <span>${cnt}</span></button>`;
      })
      .join('');
  }

  function populateSkd38Filters() {
    const grpRows = getSkd38GroupRows();
    const majSel = document.getElementById('skd38-filter-major');
    const instSel = document.getElementById('skd38-filter-instansi');
    if (!majSel || !instSel) return;

    const prevMaj = skd38State.major;
    const prevInst = skd38State.instansi;

    const majCounts = new Map();
    const instCounts = new Map();
    grpRows.forEach((r) => {
      if (r.m) majCounts.set(r.m, (majCounts.get(r.m) || 0) + 1);
      if (r.i) instCounts.set(r.i, (instCounts.get(r.i) || 0) + 1);
    });
    const majList = Array.from(majCounts.entries()).sort((a, b) => b[1] - a[1]);
    const instList = Array.from(instCounts.entries()).sort((a, b) => b[1] - a[1]);

    majSel.innerHTML = `<option value="ALL">Semua Jurusan (${majList.length} prodi)</option>` +
      majList.map(([maj, cnt]) => `<option value="${escHtml(maj)}">${escHtml(maj)} (${cnt})</option>`).join('');
    instSel.innerHTML = `<option value="ALL">Semua Instansi (${instList.length})</option>` +
      instList.map(([inst, cnt]) => `<option value="${escHtml(inst)}">${escHtml(inst)} (${cnt})</option>`).join('');

    skd38State.major = majCounts.has(prevMaj) ? prevMaj : 'ALL';
    skd38State.instansi = instCounts.has(prevInst) ? prevInst : 'ALL';
    majSel.value = skd38State.major;
    instSel.value = skd38State.instansi;

    const grpPrakomBtn = document.getElementById('btn-skd38-grp-prakom');
    const grpSdmaBtn = document.getElementById('btn-skd38-grp-sdma');
    const grpAllBtn = document.getElementById('btn-skd38-grp-all');
    if (grpPrakomBtn) {
      grpPrakomBtn.textContent = `Pranata Komputer • 38 Jurusan (${COMBINED_SKD_ROWS.filter(isInPrakom38Majors).length.toLocaleString('id-ID')})`;
    }
    if (grpSdmaBtn) {
      grpSdmaBtn.textContent = `Analis SDMA • 16 Jurusan (${COMBINED_SKD_ROWS.filter(isInSdma16Majors).length.toLocaleString('id-ID')})`;
    }
    if (grpAllBtn) {
      grpAllBtn.textContent = `Gabungan (${COMBINED_SKD_ROWS.length.toLocaleString('id-ID')})`;
    }

    const btnElig = document.getElementById('btn-skd38-elig');
    const btnAll = document.getElementById('btn-skd38-all');
    const btnSkd = document.getElementById('btn-skd38-skd');
    const btnSkb = document.getElementById('btn-skd38-skb');
    const btnAceh = document.getElementById('btn-skd38-aceh');
    const eligCnt = grpRows.filter(isEligibleCarryoverSkd).length;
    const skdCnt = grpRows.filter((r) => r.t === 'S').length;
    const skbCnt = grpRows.filter((r) => r.t === 'I').length;
    const acehCnt = grpRows.filter((r) => r.a === 1).length;
    if (btnElig) btnElig.textContent = `Potensi Pakai SKD 2024 (${eligCnt.toLocaleString('id-ID')})`;
    if (btnAll) btnAll.textContent = `Semua (${grpRows.length.toLocaleString('id-ID')})`;
    if (btnSkd) btnSkd.textContent = `SKD Murni (${skdCnt.toLocaleString('id-ID')})`;
    if (btnSkb) btnSkb.textContent = `Finalis SKB (${skbCnt.toLocaleString('id-ID')})`;
    if (btnAceh) btnAceh.textContent = `Aceh & Sum I (${acehCnt})`;

    renderPrakom38Chips();
  }

  function renderSkd38Panel(m) {
    const tbody = document.getElementById('skd38-table-body');
    const majorsBody = document.getElementById('skd38-majors-body');
    if (!tbody || !majorsBody) return;

    const grpRows = getSkd38GroupRows();
    const scopedRows = skd38State.onlyAceh ? grpRows.filter((r) => r.a === 1) : grpRows;

    const eligValid = scopedRows.filter((r) => isEligibleCarryoverSkd(r) && (r.skd || 0) > 0);
    const allValid = scopedRows.filter((r) => (r.skd || 0) > 0);
    const acehEligValid = grpRows.filter((r) => r.a === 1 && isEligibleCarryoverSkd(r) && (r.skd || 0) > 0);
    const acehAllValid = grpRows.filter((r) => r.a === 1 && (r.skd || 0) > 0);

    const beatElig = eligValid.filter((r) => m.totalSkd >= r.skd).length;
    const beatAll = allValid.filter((r) => m.totalSkd >= r.skd).length;
    const pctElig = eligValid.length ? Math.round((beatElig / eligValid.length) * 100) : 0;
    const pctAll = allValid.length ? Math.round((beatAll / allValid.length) * 100) : 0;

    const beatAcehElig = acehEligValid.filter((r) => m.totalSkd >= r.skd).length;
    const beatAcehAll = acehAllValid.filter((r) => m.totalSkd >= r.skd).length;
    const pctAcehElig = acehEligValid.length ? Math.round((beatAcehElig / acehEligValid.length) * 100) : 0;
    const pctAcehAll = acehAllValid.length ? Math.round((beatAcehAll / acehAllValid.length) * 100) : 0;

    const rankElig = rankUserInSkd(eligValid, m);
    const rankAll = rankUserInSkd(allValid, m);

    const badge = document.getElementById('skd38-live-badge');
    if (badge) {
      badge.className = `badge ${pctElig >= 75 ? 'badge-emerald' : pctElig >= 50 ? 'badge-blue' : 'badge-amber'}`;
      badge.textContent = `Rank #${rankElig.rank}/${rankElig.total} Potensi SKD 2024 (${pctElig}%)`;
    }

    const rankStrip = document.getElementById('skd38-rank-strip');
    if (rankStrip) {
      const regionTxt = skd38State.onlyAceh ? ' • Aceh & Sum I' : '';
      rankStrip.classList.remove('hidden');
      rankStrip.innerHTML = `<span>Ranking SKD Kamu di <strong>${escHtml(getGroupLabel(skd38State.group))}${regionTxt}</strong>: <strong>#${rankElig.rank}/${rankElig.total}</strong> di antara kandidat <em>Potensi Pakai SKD 2024</em> (Lulus PG, belum P/L) • <strong>#${rankAll.rank}/${rankAll.total}</strong> dari seluruh kandidat lintas jabatan 2024.</span>`;
    }

    const elBeatSkd = document.getElementById('skd38-beat-skd');
    const elBeatSkdSub = document.getElementById('skd38-beat-skd-sub');
    const elBeatSkb = document.getElementById('skd38-beat-skb');
    const elBeatSkbSub = document.getElementById('skd38-beat-skb-sub');
    const elBeatAceh = document.getElementById('skd38-beat-aceh');
    const elBeatAcehSub = document.getElementById('skd38-beat-aceh-sub');
    const elMedNat = document.getElementById('skd38-med-nat');
    const elMedNatDiff = document.getElementById('skd38-med-nat-diff');

    if (elBeatSkd) elBeatSkd.textContent = `${beatElig.toLocaleString('id-ID')} / ${eligValid.length.toLocaleString('id-ID')} (${pctElig}%)`;
    if (elBeatSkdSub) elBeatSkdSub.textContent = `Rank #${rankElig.rank}/${rankElig.total} • ${eligValid.length - beatElig} skor > ${m.totalSkd}`;
    if (elBeatSkb) elBeatSkb.textContent = `${beatAll.toLocaleString('id-ID')} / ${allValid.length.toLocaleString('id-ID')} (${pctAll}%)`;
    if (elBeatSkbSub) elBeatSkbSub.textContent = `Rank #${rankAll.rank}/${rankAll.total} • ${allValid.length - beatAll} skor > ${m.totalSkd}`;
    if (elBeatAceh) elBeatAceh.textContent = `${pctAcehElig}% Potensi / ${pctAcehAll}% Semua`;
    if (elBeatAcehSub) {
      elBeatAcehSub.textContent = `Aceh: ${beatAcehElig}/${acehEligValid.length} potensi • ${beatAcehAll}/${acehAllValid.length} semua`;
    }
    const medElig = calcMedian(eligValid.map((r) => r.skd));
    const medAll = calcMedian(allValid.map((r) => r.skd));
    if (elMedNat) elMedNat.textContent = `${medElig != null ? Math.round(medElig) : '-'} / ${medAll != null ? Math.round(medAll) : '-'}`;
    if (elMedNatDiff) {
      const d1 = medElig != null ? m.totalSkd - Math.round(medElig) : null;
      const d2 = medAll != null ? m.totalSkd - Math.round(medAll) : null;
      elMedNatDiff.textContent =
        d1 != null && d2 != null
          ? `Kamu ${d1 >= 0 ? '+' : ''}${d1} vs potensi • ${d2 >= 0 ? '+' : ''}${d2} vs semua`
          : '-';
    }

    document.querySelectorAll('[data-skd38-group]').forEach((b) => {
      b.classList.toggle('active', b.dataset.skd38Group === skd38State.group);
    });

    const isMajorsTab = skd38State.tab === 'majors';
    const filterBar = document.getElementById('skd38-filter-bar');
    const metaBar = document.getElementById('skd38-meta-bar');
    const listWrap = document.getElementById('skd38-list-wrap');
    const pagEl = document.getElementById('skd38-pagination');
    const majorsWrap = document.getElementById('skd38-majors-wrap');

    if (filterBar) filterBar.classList.toggle('hidden', isMajorsTab);
    if (metaBar) metaBar.classList.toggle('hidden', isMajorsTab);
    if (listWrap) listWrap.classList.toggle('hidden', isMajorsTab);
    if (pagEl) pagEl.classList.toggle('hidden', isMajorsTab);
    if (majorsWrap) majorsWrap.classList.toggle('hidden', !isMajorsTab);

    const acehBtn = document.getElementById('btn-skd38-aceh');
    const aboveBtn = document.getElementById('btn-skd38-above');
    if (acehBtn) acehBtn.classList.toggle('active', skd38State.onlyAceh);
    if (aboveBtn) {
      aboveBtn.classList.toggle('active', skd38State.onlyAboveMe);
      aboveBtn.textContent = `Skor ≥ ${m.totalSkd}`;
    }

    if (isMajorsTab) {
      const colHead = document.getElementById('skd38-majors-col-head');
      if (colHead) colHead.textContent = `Jurusan — ${getGroupLabel(skd38State.group)}`;
      const majorOrder = getGroupMajorList(skd38State.group);
      const byMajor = new Map();
      majorOrder.forEach((mj) => byMajor.set(mj.toUpperCase(), { m: mj, rows: [] }));
      scopedRows.forEach((r) => {
        const key = String(r.m || '').toUpperCase().trim();
        if (!byMajor.has(key)) byMajor.set(key, { m: r.m, rows: [] });
        byMajor.get(key).rows.push(r);
      });
      const majorStats = Array.from(byMajor.values())
        .map((entry) => {
          const validScores = entry.rows.map((x) => x.skd).filter((s) => s > 0);
          return {
            m: entry.m,
            total: entry.rows.length,
            eligN: entry.rows.filter(isEligibleCarryoverSkd).length,
            skbN: entry.rows.filter((x) => x.t === 'I').length,
            med: validScores.length ? Math.round(calcMedian(validScores)) : null,
            p75: validScores.length ? Math.round(calcPercentile(validScores, 0.75)) : null,
            max: validScores.length ? Math.max(...validScores) : null,
            gt401: validScores.filter((s) => s > 401).length
          };
        })
        .sort((a, b) => b.total - a.total || a.m.localeCompare(b.m, 'id'));

      majorsBody.innerHTML = majorStats
        .map((x, idx) => {
          const isZero = x.total === 0;
          return `<tr class="${isZero ? 'skd38-major-zero' : ''}">
            <td>${idx + 1}</td>
            <td><strong>${escHtml(x.m)}</strong></td>
            <td><strong>${x.total}</strong></td>
            <td>${x.eligN}</td>
            <td>${x.skbN}</td>
            <td>${x.med ?? '-'}</td>
            <td>${x.p75 ?? '-'}</td>
            <td>${x.max ?? '-'}</td>
            <td>${x.gt401}</td>
            <td>${isZero ? '<span class="calc-hint">0 di PDF</span>' : `<button type="button" class="btn btn-outline btn-sm-action skd38-pick-major" data-maj="${escHtml(x.m)}">Lihat</button>`}</td>
          </tr>`;
        })
        .join('');
      return;
    }

    const q = skd38State.search.trim().toLowerCase();
    const filtered = grpRows.filter((r) => {
      if (skd38State.tab === 'elig' && !isEligibleCarryoverSkd(r)) return false;
      if (skd38State.tab === 'S' && r.t !== 'S') return false;
      if (skd38State.tab === 'I' && r.t !== 'I') return false;
      if (skd38State.onlyAceh && r.a !== 1) return false;
      if (skd38State.onlyAboveMe && ((r.skd || 0) < m.totalSkd)) return false;

      if (skd38State.status === 'PASS' && !String(r.ket || '').startsWith('P/L')) return false;
      if (skd38State.status === 'P' && r.ket !== 'P') return false;
      if (skd38State.status === 'TL' && r.ket !== 'TL') return false;
      if (skd38State.status === 'OTHER' && r.ket !== 'TH' && !String(r.ket || '').startsWith('TMS')) return false;

      if (skd38State.major !== 'ALL' && r.m !== skd38State.major) return false;
      if (skd38State.instansi !== 'ALL' && r.i !== skd38State.instansi) return false;
      if (q) {
        const hay = `${r.n} ${r.np} ${r.i} ${r.j} ${r.l} ${r.m} ${r.ket}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (skd38State.sortBy === 'skd_desc') {
        return (b.skd ?? -1) - (a.skd ?? -1) || (b.tkp ?? -1) - (a.tkp ?? -1) || (b.tiu ?? -1) - (a.tiu ?? -1) || (b.twk ?? -1) - (a.twk ?? -1);
      }
      if (skd38State.sortBy === 'skd_asc') return (a.skd ?? 999) - (b.skd ?? 999);
      if (skd38State.sortBy === 'tiu_desc') return (b.tiu ?? -1) - (a.tiu ?? -1);
      if (skd38State.sortBy === 'twk_desc') return (b.twk ?? -1) - (a.twk ?? -1);
      if (skd38State.sortBy === 'tkp_desc') return (b.tkp ?? -1) - (a.tkp ?? -1);
      return 0;
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / SKD38_PAGE_SIZE));
    if (skd38State.page > totalPages) skd38State.page = totalPages;
    if (skd38State.page < 1) skd38State.page = 1;
    const startIdx = (skd38State.page - 1) * SKD38_PAGE_SIZE;
    const pageRows = filtered.slice(startIdx, startIdx + SKD38_PAGE_SIZE);

    const countLabel = document.getElementById('skd38-count-label');
    if (countLabel) {
      countLabel.textContent = `Menampilkan ${pageRows.length ? startIdx + 1 : 0}–${startIdx + pageRows.length} dari ${filtered.length.toLocaleString('id-ID')} kandidat (${getGroupLabel(skd38State.group)})`;
    }

    const pageInfo = document.getElementById('skd38-page-info');
    const prevBtn = document.getElementById('skd38-prev-page');
    const nextBtn = document.getElementById('skd38-next-page');
    if (pageInfo) pageInfo.textContent = `Halaman ${skd38State.page} / ${totalPages}`;
    if (prevBtn) prevBtn.disabled = skd38State.page <= 1;
    if (nextBtn) nextBtn.disabled = skd38State.page >= totalPages;

    if (!pageRows.length) {
      tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:18px;color:var(--text-muted);">Tidak ada kandidat yang cocok dengan filter saat ini.</td></tr>';
      return;
    }

    tbody.innerHTML = pageRows
      .map((r, idx) => {
        const isPass = String(r.ket || '').startsWith('P/L');
        const statusCls = isPass ? 'badge-emerald' : r.ket === 'P' ? 'badge-blue' : r.ket === 'TH' || String(r.ket).startsWith('TMS') ? 'badge-amber' : 'badge-rose';
        const tahapTxt = r.t === 'S' ? 'SKD' : 'SKB';
        let diffHtml = '-';
        if (r.skd && r.skd > 0) {
          const d = m.totalSkd - r.skd;
          const cls = d >= 0 ? 'badge-emerald' : 'badge-rose';
          diffHtml = `<span class="badge ${cls}">${d >= 0 ? '+' : ''}${d}</span>`;
        }
        return `<tr data-skd38-np="${escHtml(r.np)}">
          <td>${startIdx + idx + 1}</td>
          <td>
            <span class="badge ${statusCls}">${escHtml(r.ket || '-')}</span>
            <div class="bench-cell-sub">${tahapTxt}${r.a ? ' • Aceh' : ''}</div>
          </td>
          <td>
            <div class="bench-cell-title">${escHtml(r.n)}</div>
            <div class="bench-cell-sub">${escHtml(r.m)}</div>
          </td>
          <td>
            <div class="bench-cell-title">${escHtml(r.j || '-')}</div>
            <div class="bench-cell-sub">${escHtml(r.i || '-')}${r.l ? ` — ${escHtml(r.l)}` : ''}</div>
          </td>
          <td>${r.twk ?? '-'}</td>
          <td>${r.tiu ?? '-'}</td>
          <td>${r.tkp ?? '-'}</td>
          <td><strong>${r.skd ?? '-'}</strong></td>
          <td>${diffHtml}</td>
          <td>
            <div class="bench-btn-row">
              <button type="button" class="btn btn-outline skd38-act-target" title="Salin SKD ke Kalkulator Target SKB">Target</button>
              <button type="button" class="btn btn-outline skd38-act-rank" title="Tambahkan ke Tabel Simulasi Peringkat">+ Rank</button>
            </div>
          </td>
        </tr>`;
      })
      .join('');
  }

  function bindSkd38Events() {
    document.querySelectorAll('[data-skd38-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        skd38State.group = btn.dataset.skd38Group;
        skd38State.page = 1;
        populateSkd38Filters();
        renderSkd38Panel(computeMetrics());
      });
    });

    const prakomChipBox = document.getElementById('prakom-38-list');
    if (prakomChipBox) {
      prakomChipBox.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-prakom-maj]');
        if (!chip) return;
        const maj = chip.dataset.prakomMaj;
        if (skd38State.tab === 'majors') skd38State.tab = 'elig';
        skd38State.page = 1;
        populateSkd38Filters();
        const majSelect = document.getElementById('skd38-filter-major');
        if (majSelect && Array.from(majSelect.options).some((o) => o.value === maj)) {
          skd38State.major = maj;
          majSelect.value = maj;
        }
        document.querySelectorAll('[data-skd38-tab]').forEach((b) => {
          b.classList.toggle('active', b.dataset.skd38Tab === skd38State.tab);
        });
        renderSkd38Panel(computeMetrics());
      });
    }

    document.querySelectorAll('[data-skd38-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        skd38State.tab = btn.dataset.skd38Tab;
        skd38State.page = 1;
        document.querySelectorAll('[data-skd38-tab]').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        renderSkd38Panel(computeMetrics());
      });
    });

    const statusSel = document.getElementById('skd38-filter-status');
    const majSel = document.getElementById('skd38-filter-major');
    const instSel = document.getElementById('skd38-filter-instansi');
    const searchInp = document.getElementById('skd38-filter-search');
    const sortSel = document.getElementById('skd38-sort-by');

    if (statusSel) {
      statusSel.addEventListener('change', (e) => {
        skd38State.status = e.target.value;
        skd38State.page = 1;
        renderSkd38Panel(computeMetrics());
      });
    }
    if (majSel) {
      majSel.addEventListener('change', (e) => {
        skd38State.major = e.target.value;
        skd38State.page = 1;
        renderSkd38Panel(computeMetrics());
      });
    }
    if (instSel) {
      instSel.addEventListener('change', (e) => {
        skd38State.instansi = e.target.value;
        skd38State.page = 1;
        renderSkd38Panel(computeMetrics());
      });
    }
    if (searchInp) {
      searchInp.addEventListener('input', (e) => {
        skd38State.search = e.target.value;
        skd38State.page = 1;
        renderSkd38Panel(computeMetrics());
      });
    }
    if (sortSel) {
      sortSel.addEventListener('change', (e) => {
        skd38State.sortBy = e.target.value;
        skd38State.page = 1;
        renderSkd38Panel(computeMetrics());
      });
    }

    const acehBtn = document.getElementById('btn-skd38-aceh');
    if (acehBtn) {
      acehBtn.addEventListener('click', () => {
        skd38State.onlyAceh = !skd38State.onlyAceh;
        skd38State.page = 1;
        if (skd38State.tab === 'majors') {
          skd38State.tab = 'all';
          document.querySelectorAll('[data-skd38-tab]').forEach((b) => {
            b.classList.toggle('active', b.dataset.skd38Tab === 'all');
          });
        }
        renderSkd38Panel(computeMetrics());
      });
    }

    const aboveBtn = document.getElementById('btn-skd38-above');
    if (aboveBtn) {
      aboveBtn.addEventListener('click', () => {
        skd38State.onlyAboveMe = !skd38State.onlyAboveMe;
        skd38State.page = 1;
        if (skd38State.tab === 'majors') {
          skd38State.tab = 'all';
          document.querySelectorAll('[data-skd38-tab]').forEach((b) => {
            b.classList.toggle('active', b.dataset.skd38Tab === 'all');
          });
        }
        renderSkd38Panel(computeMetrics());
      });
    }

    const resetBtn = document.getElementById('btn-skd38-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        skd38State.group = 'prakom';
        skd38State.tab = 'elig';
        skd38State.status = 'ALL';
        skd38State.major = 'ALL';
        skd38State.instansi = 'ALL';
        skd38State.search = '';
        skd38State.sortBy = 'skd_desc';
        skd38State.onlyAceh = false;
        skd38State.onlyAboveMe = false;
        skd38State.page = 1;
        document.querySelectorAll('[data-skd38-tab]').forEach((b) => {
          b.classList.toggle('active', b.dataset.skd38Tab === 'elig');
        });
        if (statusSel) statusSel.value = 'ALL';
        if (searchInp) searchInp.value = '';
        if (sortSel) sortSel.value = 'skd_desc';
        populateSkd38Filters();
        renderSkd38Panel(computeMetrics());
      });
    }

    const prevBtn = document.getElementById('skd38-prev-page');
    const nextBtn = document.getElementById('skd38-next-page');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (skd38State.page > 1) {
          skd38State.page -= 1;
          renderSkd38Panel(computeMetrics());
        }
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        skd38State.page += 1;
        renderSkd38Panel(computeMetrics());
      });
    }

    const majorsBody = document.getElementById('skd38-majors-body');
    if (majorsBody) {
      majorsBody.addEventListener('click', (e) => {
        if (!e.target.classList.contains('skd38-pick-major')) return;
        const maj = e.target.dataset.maj;
        if (!maj) return;
        skd38State.tab = 'all';
        skd38State.major = maj;
        skd38State.page = 1;
        document.querySelectorAll('[data-skd38-tab]').forEach((b) => {
          b.classList.toggle('active', b.dataset.skd38Tab === 'all');
        });
        if (majSel) majSel.value = maj;
        renderSkd38Panel(computeMetrics());
      });
    }

    const tbody = document.getElementById('skd38-table-body');
    if (tbody) {
      tbody.addEventListener('click', (e) => {
        const isTarget = e.target.classList.contains('skd38-act-target');
        const isRank = e.target.classList.contains('skd38-act-rank');
        if (!isTarget && !isRank) return;

        const tr = e.target.closest('tr[data-skd38-np]');
        if (!tr) return;
        const rec = COMBINED_SKD_ROWS.find((x) => x.np === tr.dataset.skd38Np);
        if (!rec) return;

        if (isTarget) {
          state.rivalSkd = clampNum(rec.skd, 0, 550, state.rivalSkd);
          document.getElementById('target-rival-skd').value = state.rivalSkd;
          renderAll();
          showNotice(`Skor SKD ${rec.n} (${rec.skd ?? '-'}) disalin ke Target Minimal SKB.`);
          switchCalcTab('target');
          document.getElementById('heading-target').scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else if (isRank) {
          const entry = {
            id: `s38_${rec.np}_${Date.now()}`,
            nama: `${rec.n.slice(0, 18)} (${rec.ket || rec.t})`,
            twk: clampNum(rec.twk, 0, 150, 0),
            tiu: clampNum(rec.tiu, 0, 175, 0),
            tkp: clampNum(rec.tkp, 0, 225, 0),
            skb: 65
          };
          if (state.rivals.length >= 6) {
            state.rivals[state.rivals.length - 1] = entry;
          } else {
            state.rivals.push(entry);
          }
          renderAll();
          showNotice(`${rec.n} ditambahkan ke Simulasi Peringkat Formasi.`);
          switchCalcTab('target');
          document.getElementById('heading-rank').scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    }
  }

  function populateHistoryDropdown() {
    const history = loadTryoutHistory();
    const sel = document.getElementById('select-history-attempt');
    if (!history.length) {
      sel.classList.add('hidden');
      return;
    }
    sel.classList.remove('hidden');
    sel.innerHTML = history
      .map((item, idx) => {
        const dt = new Date(item.finishedAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
        const modeTag = item.mode === 'full' ? 'Full 110' : String(item.mode || '').toUpperCase();
        return `<option value="${idx}">${escHtml(item.title || item.paket)} • ${modeTag} • Skor ${item.totalScore} (${dt})</option>`;
      })
      .join('');
  }

  function applyHistoryEntry(item) {
    if (!item || !item.scores) return;
    if (item.jalur && REGULASI.jalur[item.jalur]) {
      state.jalur = item.jalur;
      document.getElementById('calc-jalur').value = state.jalur;
    }
    if (item.maxScores && item.maxScores.TWK > 0) state.twk = clampNum(item.scores.TWK, 0, 150, state.twk);
    if (item.maxScores && item.maxScores.TIU > 0) state.tiu = clampNum(item.scores.TIU, 0, 175, state.tiu);
    if (item.maxScores && item.maxScores.TKP > 0) state.tkp = clampNum(item.scores.TKP, 0, 225, state.tkp);

    syncSkdControls();
    renderAll();

    const isPartial = item.mode !== 'full';
    showNotice(
      isPartial
        ? `Nilai diambil dari riwayat latihan parsial (${item.title}). Subtes yang tidak diujikan tetap memakai angka simulasi sebelumnya.`
        : `Nilai TWK (${state.twk}), TIU (${state.tiu}), dan TKP (${state.tkp}) berhasil dimuat dari riwayat tryout CAT.`,
      isPartial
    );
  }

  function buildCopySummary() {
    const m = computeMetrics();
    const lines = [
      '=== SIMULASI PERHITUNGAN SKOR SKD & SKB CPNS ===',
      `Jalur         : ${(REGULASI.jalur[state.jalur] || REGULASI.jalur.umum).label}`,
      `SKD Total     : ${m.totalSkd} / 550 (TWK ${m.twk}, TIU ${m.tiu}, TKP ${m.tkp})`,
      `Status PG SKD : ${m.pgEval.passed ? 'Memenuhi Passing Grade' : 'Belum Memenuhi Passing Grade'}`,
      `SKD (40%)     : ${fmt(m.skd100, 3)} × 40% = ${fmt(m.skd40, 3)}`,
      `SKB (60%)     : ${fmt(m.skb100, 3)} × 60% = ${fmt(m.skb60, 3)}`,
      `SKOR AKHIR    : ${fmt(m.finalScore, 3)} / 100`
    ];
    return lines.join('\n');
  }

  function bindEvents() {
    document.getElementById('calc-jalur').addEventListener('change', (e) => {
      state.jalur = e.target.value;
      renderAll();
    });

    document.querySelectorAll('[data-skd-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.skdMode = btn.dataset.skdMode;
        syncSkdControls();
        renderAll();
      });
    });

    const handleTwkChange = (rawVal) => {
      if (state.skdMode === 'benar') {
        const cnt = Math.round(clampNum(rawVal, 0, 30, 0));
        state.twk = cnt * 5;
      } else {
        state.twk = Math.round(clampNum(rawVal, 0, 150, 0));
      }
      syncSkdControls();
      renderAll();
    };
    document.getElementById('range-twk').addEventListener('input', (e) => handleTwkChange(e.target.value));
    document.getElementById('input-twk').addEventListener('input', (e) => handleTwkChange(e.target.value));

    const handleTiuChange = (rawVal) => {
      if (state.skdMode === 'benar') {
        const cnt = Math.round(clampNum(rawVal, 0, 35, 0));
        state.tiu = cnt * 5;
      } else {
        state.tiu = Math.round(clampNum(rawVal, 0, 175, 0));
      }
      syncSkdControls();
      renderAll();
    };
    document.getElementById('range-tiu').addEventListener('input', (e) => handleTiuChange(e.target.value));
    document.getElementById('input-tiu').addEventListener('input', (e) => handleTiuChange(e.target.value));

    const handleTkpChange = (rawVal) => {
      state.tkp = Math.round(clampNum(rawVal, 0, 225, 0));
      syncSkdControls();
      renderAll();
    };
    document.getElementById('range-tkp').addEventListener('input', (e) => handleTkpChange(e.target.value));
    document.getElementById('input-tkp').addEventListener('input', (e) => handleTkpChange(e.target.value));

    // SKB presets & component editor
    document.getElementById('select-skb-preset').addEventListener('change', (e) => {
      const key = e.target.value;
      state.skbPreset = key;
      if (SKB_PRESETS[key]) {
        state.skbComponents = SKB_PRESETS[key].map((c) => ({ ...c }));
        renderSkbComponents();
      }
      renderAll();
    });

    document.getElementById('skb-cat-correct').addEventListener('input', updateCatHelperPreview);
    document.getElementById('skb-cat-total').addEventListener('input', updateCatHelperPreview);
    document.getElementById('btn-apply-skb-cat').addEventListener('click', () => {
      updateCatHelperPreview();
      const val = Math.round(((Math.min(state.catCorrect, state.catTotal) / state.catTotal) * 100) * 100) / 100;
      if (state.skbComponents.length) {
        state.skbComponents[0].nilai = val;
        renderSkbComponents();
        renderAll();
        showNotice(`Nilai SKB CAT (${fmt(val, 2)}) berhasil diterapkan ke ${state.skbComponents[0].nama}.`);
      }
    });

    document.getElementById('btn-add-skb-comp').addEventListener('click', () => {
      if (state.skbComponents.length >= 6) {
        showNotice('Maksimal 6 komponen penilaian SKB.', true);
        return;
      }
      state.skbPreset = 'custom';
      document.getElementById('select-skb-preset').value = 'custom';
      state.skbComponents.push({ nama: `Komponen ${state.skbComponents.length + 1}`, nilai: 80, bobot: 0 });
      renderSkbComponents();
      renderAll();
    });

    document.getElementById('skb-components-list').addEventListener('input', (e) => {
      const row = e.target.closest('.calc-comp-row');
      if (!row) return;
      const idx = Number(row.dataset.compIdx);
      const comp = state.skbComponents[idx];
      if (!comp) return;
      if (e.target.classList.contains('comp-name-input')) comp.nama = e.target.value;
      if (e.target.classList.contains('comp-score-input')) comp.nilai = clampNum(e.target.value, 0, 100, 0);
      if (e.target.classList.contains('comp-weight-input')) {
        comp.bobot = clampNum(e.target.value, 0, 100, 0);
        state.skbPreset = 'custom';
        document.getElementById('select-skb-preset').value = 'custom';
      }
      renderAll();
    });

    document.getElementById('skb-components-list').addEventListener('click', (e) => {
      if (!e.target.classList.contains('comp-remove-btn')) return;
      const row = e.target.closest('.calc-comp-row');
      if (!row || state.skbComponents.length <= 1) return;
      const idx = Number(row.dataset.compIdx);
      state.skbComponents.splice(idx, 1);
      state.skbPreset = 'custom';
      document.getElementById('select-skb-preset').value = 'custom';
      renderSkbComponents();
      renderAll();
    });

    document.getElementById('skb-weight-warning').addEventListener('click', (e) => {
      if (e.target.id !== 'btn-normalize-weights') return;
      const sum = state.skbComponents.reduce((acc, c) => acc + clampNum(c.bobot, 0, 100, 0), 0);
      if (sum <= 0) {
        const even = Math.floor(100 / state.skbComponents.length);
        state.skbComponents.forEach((c, i) => {
          c.bobot = i === 0 ? 100 - even * (state.skbComponents.length - 1) : even;
        });
      } else {
        let assigned = 0;
        state.skbComponents.forEach((c, i) => {
          if (i === state.skbComponents.length - 1) {
            c.bobot = Math.max(0, Math.round((100 - assigned) * 10) / 10);
          } else {
            const w = Math.round(((clampNum(c.bobot, 0, 100, 0) / sum) * 100) * 10) / 10;
            c.bobot = w;
            assigned += w;
          }
        });
      }
      renderSkbComponents();
      renderAll();
    });

    // Target rival inputs
    document.getElementById('target-rival-skd').addEventListener('input', (e) => {
      state.rivalSkd = clampNum(e.target.value, 0, 550, 0);
      renderAll();
    });
    document.getElementById('target-rival-skb').addEventListener('input', (e) => {
      state.rivalSkb = clampNum(e.target.value, 0, 100, 0);
      renderAll();
    });

    // Rank table events
    document.getElementById('input-quota-formasi').addEventListener('input', (e) => {
      state.quota = Math.round(clampNum(e.target.value, 1, 20, 1));
      renderAll();
    });

    document.getElementById('btn-add-rival').addEventListener('click', () => {
      if (state.rivals.length >= 6) {
        showNotice('Maksimal 6 peserta pembanding agar tabel tetap ringkas.', true);
        return;
      }
      const nextChar = String.fromCharCode(65 + state.rivals.length);
      state.rivals.push({
        id: `r_${Date.now()}`,
        nama: `Saingan ${nextChar}`,
        twk: 105,
        tiu: 130,
        tkp: 180,
        skb: 75
      });
      renderAll();
    });

    document.getElementById('rank-table-body').addEventListener('change', (e) => {
      const tr = e.target.closest('tr[data-rival-id]');
      if (!tr) return;
      const r = state.rivals.find((item) => item.id === tr.dataset.rivalId);
      if (!r) return;
      const field = e.target.dataset.rfield;
      if (field === 'nama') r.nama = e.target.value || 'Saingan';
      if (field === 'twk') r.twk = clampNum(e.target.value, 0, 150, 0);
      if (field === 'tiu') r.tiu = clampNum(e.target.value, 0, 175, 0);
      if (field === 'tkp') r.tkp = clampNum(e.target.value, 0, 225, 0);
      if (field === 'skb') r.skb = clampNum(e.target.value, 0, 100, 0);
      renderAll();
    });

    document.getElementById('rank-table-body').addEventListener('click', (e) => {
      if (!e.target.classList.contains('rival-del-btn')) return;
      const tr = e.target.closest('tr[data-rival-id]');
      if (!tr) return;
      state.rivals = state.rivals.filter((item) => item.id !== tr.dataset.rivalId);
      renderAll();
    });

    // Toolbar actions
    document.getElementById('btn-import-history').addEventListener('click', () => {
      const history = loadTryoutHistory();
      if (!history.length) {
        showNotice('Belum ada riwayat tryout SKD di perangkat ini. Selesaikan tryout dahulu atau masukkan nilai secara manual.', true);
        return;
      }
      const sel = document.getElementById('select-history-attempt');
      const idx = sel && !sel.classList.contains('hidden') ? Number(sel.value || 0) : 0;
      applyHistoryEntry(history[idx] || history[0]);
    });

    document.getElementById('select-history-attempt').addEventListener('change', (e) => {
      const history = loadTryoutHistory();
      const idx = Number(e.target.value || 0);
      if (history[idx]) applyHistoryEntry(history[idx]);
    });

    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.preset === 'kompetitif') {
          state.jalur = 'umum';
          state.twk = 115;
          state.tiu = 150;
          state.tkp = 195;
          state.skbPreset = 'cat100';
          state.skbComponents = [{ nama: 'SKB CAT BKN', nilai: 82, bobot: 100 }];
          state.rivalSkd = 445;
          state.rivalSkb = 80;
          showNotice('Dimuat contoh skenario kompetitif (SKD 460 + SKB 82).');
        } else {
          state.jalur = 'umum';
          state.twk = 70;
          state.tiu = 85;
          state.tkp = 170;
          state.skbPreset = 'cat100';
          state.skbComponents = [{ nama: 'SKB CAT BKN', nilai: 86, bobot: 100 }];
          state.rivalSkd = 385;
          state.rivalSkb = 70;
          showNotice('Dimuat contoh skenario SKD mepet PG (325) mengejar lewat SKB tinggi (86).');
        }
        document.getElementById('calc-jalur').value = state.jalur;
        document.getElementById('select-skb-preset').value = state.skbPreset;
        document.getElementById('target-rival-skd').value = state.rivalSkd;
        document.getElementById('target-rival-skb').value = state.rivalSkb;
        syncSkdControls();
        renderSkbComponents();
        renderAll();
      });
    });

    document.getElementById('btn-reset-calc').addEventListener('click', () => {
      state = createDefaultState();
      hydrateControls();
      syncSkdControls();
      renderSkbComponents();
      renderAll();
      showNotice('Kalkulator dikembalikan ke nilai awal.');
    });

    document.querySelectorAll('[data-calc-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchCalcTab(btn.dataset.calcTab);
      });
    });

    document.querySelectorAll('[data-bench-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchBenchView(btn.dataset.benchView);
      });
    });

    document.getElementById('btn-copy-calc').addEventListener('click', () => {
      const txt = buildCopySummary();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(
          () => showNotice('Ringkasan hitungan berhasil disalin ke clipboard!'),
          () => window.prompt('Salin ringkasan perhitungan di bawah ini:', txt)
        );
      } else {
        window.prompt('Salin ringkasan perhitungan di bawah ini:', txt);
      }
    });
  }

  function hydrateControls() {
    document.getElementById('calc-jalur').value = state.jalur;
    document.getElementById('select-skb-preset').value = state.skbPreset;
    document.getElementById('skb-cat-correct').value = state.catCorrect;
    document.getElementById('skb-cat-total').value = state.catTotal;
    document.getElementById('target-rival-skd').value = state.rivalSkd;
    document.getElementById('target-rival-skb').value = state.rivalSkb;
    document.getElementById('input-quota-formasi').value = state.quota;
  }

  function init() {
    hydrateControls();
    populateHistoryDropdown();
    updateCatHelperPreview();
    syncSkdControls();
    renderSkbComponents();
    populateBenchmarkFilters();
    populateSkd38Filters();
    renderPrakom38Chips();
    bindEvents();
    bindBenchmarkEvents();
    bindSkd38Events();
    renderAll();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
