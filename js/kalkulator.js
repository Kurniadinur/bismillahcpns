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
    renderSainganPanel(m);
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

  const STATISTISI_24_MAJORS = [
    'D-IV MANAJEMEN',
    'D-IV TEKNIK INDUSTRI',
    'D-IV TEKNIK LINGKUNGAN',
    'D-IV ILMU KOMUNIKASI',
    'D-IV EKONOMI',
    'D-IV STATISTIKA',
    'D-IV TEKNIK PERTAMBANGAN',
    'D-IV MATEMATIKA',
    'D-IV PERTANIAN',
    'D-IV PENDIDIKAN MATEMATIKA',
    'D-IV ILMU SOSIAL',
    'D-IV SAINS DATA TERAPAN',
    'S-1 MATEMATIKA',
    'S-1 EKONOMI',
    'S-1 MANAJEMEN',
    'S-1 PERTANIAN',
    'S-1 ILMU SOSIAL',
    'S-1 TEKNIK LINGKUNGAN',
    'S-1 TEKNIK PERTAMBANGAN',
    'S-1 TEKNIK INDUSTRI',
    'S-1 PENDIDIKAN MATEMATIKA',
    'S-1 STATISTIKA',
    'S-1 ILMU KOMUNIKASI',
    'S-1 SAINS DATA'
  ];
  const STATISTISI_24_SET = new Set(STATISTISI_24_MAJORS.map((x) => x.toUpperCase()));

  function isInSdma16Majors(r) {
    return SDMA_16_SET.has(String(r.m || '').toUpperCase().trim());
  }

  function isInPrakom38Majors(r) {
    return PRAKOM_38_SET.has(String(r.m || '').toUpperCase().trim());
  }

  function isInStatistisi24Majors(r) {
    return STATISTISI_24_SET.has(String(r.m || '').toUpperCase().trim());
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
    if (group === 'statistisi') return isInStatistisi24Majors(r);
    return true;
  }

  function getGroupLabel(group) {
    if (group === 'sdma') return 'Analis SDMA (16 Jurusan)';
    if (group === 'prakom') return 'Pranata Komputer (38 Jurusan)';
    if (group === 'statistisi') return 'Statistisi Ahli Pertama (24 Jurusan)';
    return 'Gabungan Semua Jurusan';
  }

  function getGroupMajorList(group) {
    if (group === 'sdma') return SDMA_16_MAJORS;
    if (group === 'prakom') return PRAKOM_38_MAJORS;
    if (group === 'statistisi') return STATISTISI_24_MAJORS;
    return Array.from(new Set([...PRAKOM_38_MAJORS, ...SDMA_16_MAJORS, ...STATISTISI_24_MAJORS]));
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
  const SKD38_DATA = window.SKD2024_38JURUSAN_DATA || { meta: {}, majors: [], rows: [] };
  const STAT_ACEH_DATA = window.STATISTISI2024_ACEH_DATA || { rows: [], integrasi: [] };

  function isStrictlyAcehRow(r) {
    const blob = `${r.i || ''} ${r.l || ''}`;
    if (/sumatera\s+(ii|iii|iv)\b|pekanbaru|batam|tanjung\s*pinang|palembang|padang|jambi|bengkulu|lampung/i.test(blob) && !/aceh|banda aceh|sabang|lhokseumawe|langsa|pidie|simeulue/i.test(blob)) {
      return false;
    }
    return true;
  }

  const ACEH_INTEG_ROWS = (() => {
    const map = new Map();
    (BENCH_DATA.integrasi || []).forEach((r) => {
      if (isStrictlyAcehRow(r)) map.set(r.np, { ...r });
    });
    (STAT_ACEH_DATA.integrasi || []).forEach((r) => {
      if (isStrictlyAcehRow(r) && !map.has(r.np)) map.set(r.np, { ...r });
    });
    return Array.from(map.values());
  })();

  // Khusus kandidat penempatan Aceh & Sumatera I (deduplikasi by nomor peserta)
  const ACEH_SKD_ROWS = (() => {
    const map = new Map();
    (SKD38_DATA.rows || []).forEach((r) => {
      if (r.a === 1 && isStrictlyAcehRow(r)) map.set(r.np, { ...r });
    });
    (STAT_ACEH_DATA.rows || []).forEach((r) => {
      if (!isStrictlyAcehRow(r)) return;
      const ex = map.get(r.np);
      if (ex) {
        if (r.skb != null && ex.skb == null) ex.skb = r.skb;
        if (r.akhir != null && ex.akhir == null) ex.akhir = r.akhir;
        if (r.lulus != null && ex.lulus == null) ex.lulus = r.lulus;
      } else {
        map.set(r.np, { ...r, a: 1 });
      }
    });
    ACEH_INTEG_ROWS.forEach((r) => {
      if (!isStrictlyAcehRow(r)) return;
      const ex = map.get(r.np);
      if (ex) {
        ex.a = 1;
        ex.skb = r.skb;
        ex.akhir = r.akhir;
        ex.lulus = r.lulus;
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
          akhir: r.akhir,
          lulus: r.lulus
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

  function shortInstansi(raw) {
    const s = String(raw || '-');
    if (/pekerjaan umum|pupr/i.test(s)) return 'KemenPUPR';
    if (/kesehatan/i.test(s)) return 'Kemenkes';
    if (/agraria|pertanahan|atr/i.test(s)) return 'ATR/BPN';
    if (/pendidikan|kemdikbud|kemendik/i.test(s)) return 'Kemendikbud';
    if (/kepegawaian negara/i.test(s)) return 'BKN';
    if (/pemerintah.*aceh barat/i.test(s)) return 'Kab. Aceh Barat';
    if (/pemerintah.*aceh besar/i.test(s)) return 'Kab. Aceh Besar';
    if (/pemerintah.*simeulue/i.test(s)) return 'Kab. Simeulue';
    if (/pemerintah.*banda aceh/i.test(s)) return 'Kota Banda Aceh';
    if (/pemerintah.*pidie/i.test(s)) return 'Kab. Pidie';
    if (/pemerintah.*aceh/i.test(s)) return 'Pemprov Aceh';
    return s.replace(/^\d+\s+/, '').trim();
  }

  function cleanLokasiPart(seg) {
    return seg
      .replace(/\s+\d+\s+/g, ' ')
      .replace(/^\d+\s+/, '')
      .replace(/\s+\d+$/, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function formatDetailLokasi(r) {
    const raw = String(r.l || '').trim();
    if (!raw) return '';
    const parts = raw
      .split('|')
      .map(cleanLokasiPart)
      .filter((p) => {
        if (!p) return false;
        if (/^(ACEH|PEMERINTAH (KABUPATEN|KOTA|PROVINSI)?\s*[A-Z\s]*|KEMENTERIAN .*|BADAN KEPEGAWAIAN NEGARA|PERGURUAN TINGGI NEGERI)$/i.test(p)) {
          return false;
        }
        if (/^Direktorat Jenderal /i.test(p)) return false;
        if (/^ANAK PEMERINTAH /i.test(p)) return false;
        if (/^Kementerian ATR\/BPN - /i.test(p)) return true;
        return true;
      });
    const cleanParts = parts.length ? parts : [cleanLokasiPart(raw)];
    return cleanParts.join(' • ');
  }

  const SAINGAN_PAGE_SIZE = 50;
  const sState = {
    group: 'prakom',  // 'prakom' (38) | 'sdma' (16) | 'statistisi' (24)
    onlyElig: true,   // hanya potensi pakai SKD 2024 (Lulus PG & belum P/L)
    modeInteg: false, // Integrasi SKD+SKB Aceh
    showRekap: false,
    majorPickerOpen: false,
    availableMajors: [], // [{ m, cnt }]
    excludedMajors: new Set(), // jurusan yang dikecualikan (unchecked)
    status: 'ALL',    // 'ALL' | 'PASS' | 'FAIL'
    sort: 'desc',
    search: '',
    page: 1
  };

  function getSainganBaseRows() {
    const src = sState.modeInteg ? ACEH_INTEG_ROWS : ACEH_SKD_ROWS;
    return src.filter((r) => matchRankGroup(r, sState.group));
  }

  function isMajorIncluded(majorName) {
    return !sState.excludedMajors.has(String(majorName || '').toUpperCase().trim());
  }

  function updateMajorTriggerLabel() {
    const btn = document.getElementById('btn-s-major-toggle');
    if (!btn) return;
    const total = sState.availableMajors.length;
    const active = sState.availableMajors.filter((x) => isMajorIncluded(x.m)).length;
    const arrow = sState.majorPickerOpen ? '▴' : '▾';
    if (total === 0 || active === total) {
      btn.textContent = `Jurusan: Semua (${total}) ${arrow}`;
      btn.classList.remove('saingan-major-filtered');
    } else if (active === 1) {
      const only = sState.availableMajors.find((x) => isMajorIncluded(x.m));
      const shortM = only ? (only.m.length > 22 ? only.m.slice(0, 20) + '…' : only.m) : '1 Jurusan';
      btn.textContent = `${shortM} ${arrow}`;
      btn.classList.add('saingan-major-filtered');
    } else {
      btn.textContent = `Jurusan: ${active}/${total} aktif ${arrow}`;
      btn.classList.add('saingan-major-filtered');
    }
    btn.setAttribute('aria-expanded', String(sState.majorPickerOpen));
  }

  function populateSainganMajors(resetSelection = false) {
    const listBox = document.getElementById('s-major-checklist');
    const base = getSainganBaseRows().filter((r) => {
      if (!sState.modeInteg && sState.onlyElig && !isEligibleCarryoverSkd(r)) return false;
      return true;
    });
    const counts = new Map();
    base.forEach((r) => {
      if (r.m) counts.set(r.m, (counts.get(r.m) || 0) + 1);
    });
    const list = Array.from(counts.entries())
      .map(([m, cnt]) => ({ m, cnt }))
      .sort((a, b) => b.cnt - a.cnt || a.m.localeCompare(b.m, 'id'));
    sState.availableMajors = list;
    if (resetSelection) {
      sState.excludedMajors = new Set();
    } else {
      const validSet = new Set(list.map((x) => x.m.toUpperCase()));
      sState.excludedMajors = new Set(Array.from(sState.excludedMajors).filter((k) => validSet.has(k)));
    }

    if (listBox) {
      listBox.innerHTML = list
        .map((item) => {
          const checked = isMajorIncluded(item.m);
          return `<label class="saingan-maj-opt ${checked ? 'checked' : 'excluded'}">
            <input type="checkbox" data-maj-check="${escHtml(item.m)}" ${checked ? 'checked' : ''} />
            <span>${escHtml(item.m)}</span>
            <small>${item.cnt}</small>
          </label>`;
        })
        .join('');
    }
    updateMajorTriggerLabel();
  }

  function renderSainganPanel(m) {
    const tbody = document.getElementById('s-table-body');
    const thead = document.getElementById('s-table-head');
    const rekapBody = document.getElementById('s-rekap-body');
    if (!tbody || !thead || !rekapBody) return;

    document.querySelectorAll('[data-s-group]').forEach((b) => {
      b.classList.toggle('active', b.dataset.sGroup === sState.group);
    });
    const btnElig = document.getElementById('btn-s-elig');
    const btnInteg = document.getElementById('btn-s-integ');
    const btnRekap = document.getElementById('btn-s-rekap');
    if (btnElig) {
      btnElig.classList.toggle('active', !sState.modeInteg && sState.onlyElig);
      btnElig.classList.toggle('hidden', sState.modeInteg);
    }
    if (btnInteg) btnInteg.classList.toggle('active', sState.modeInteg);
    if (btnRekap) btnRekap.classList.toggle('active', sState.showRekap);

    const base = getSainganBaseRows();
    const majorScoped = base.filter((r) => isMajorIncluded(r.m));
    const scoped = majorScoped.filter((r) => {
      if (!sState.modeInteg && sState.onlyElig && !isEligibleCarryoverSkd(r)) return false;
      return true;
    });

    const pickerEl = document.getElementById('s-major-picker');
    if (pickerEl) pickerEl.classList.toggle('hidden', sState.showRekap || !sState.majorPickerOpen);
    updateMajorTriggerLabel();

    const rankEl = document.getElementById('s-kpi-rank');
    const pctEl = document.getElementById('s-kpi-pct');
    const medLbl = document.getElementById('s-kpi-med-label');
    const medEl = document.getElementById('s-kpi-med');
    const ctxEl = document.getElementById('s-kpi-context');
    const totEl = document.getElementById('s-kpi-total');

    if (sState.modeInteg) {
      const valid = scoped.filter((r) => r.akhir != null);
      const rk = rankUserInIntegrasi(valid, m);
      const beat = valid.filter((r) => m.finalScore >= r.akhir).length;
      const pct = valid.length ? Math.round((beat / valid.length) * 100) : 0;
      const med = calcMedian(valid.map((r) => r.akhir));
      if (rankEl) rankEl.textContent = `#${rk.rank} / ${rk.total}`;
      if (pctEl) pctEl.textContent = `${pct}%`;
      if (medLbl) medLbl.textContent = 'Median Akhir';
      if (medEl) medEl.textContent = med != null ? fmt(med, 2) : '-';
      if (ctxEl) ctxEl.textContent = 'Integrasi Aceh';
      if (totEl) totEl.textContent = `${valid.length} peserta`;
    } else {
      const valid = scoped.filter((r) => (r.skd || 0) > 0);
      const rk = rankUserInSkd(valid, m);
      const beat = valid.filter((r) => m.totalSkd >= r.skd).length;
      const pct = valid.length ? Math.round((beat / valid.length) * 100) : 0;
      const med = calcMedian(valid.map((r) => r.skd));
      if (rankEl) rankEl.textContent = `#${rk.rank} / ${rk.total}`;
      if (pctEl) pctEl.textContent = `${pct}%`;
      if (medLbl) medLbl.textContent = 'Median SKD';
      if (medEl) {
        if (med != null) {
          const diff = m.totalSkd - Math.round(med);
          medEl.textContent = `${Math.round(med)} (${diff >= 0 ? '+' : ''}${diff})`;
        } else {
          medEl.textContent = '-';
        }
      }
      if (ctxEl) ctxEl.textContent = sState.onlyElig ? 'Potensi SKD Aceh' : 'Semua SKD Aceh';
      if (totEl) totEl.textContent = `${valid.length.toLocaleString('id-ID')} peserta`;
    }

    const filterRow = document.getElementById('s-filter-row');
    const listWrap = document.getElementById('s-list-wrap');
    const pagWrap = document.getElementById('s-pagination');
    const rekapWrap = document.getElementById('s-rekap-wrap');
    if (filterRow) filterRow.classList.toggle('hidden', sState.showRekap);
    if (listWrap) listWrap.classList.toggle('hidden', sState.showRekap);
    if (rekapWrap) rekapWrap.classList.toggle('hidden', !sState.showRekap);

    if (sState.showRekap) {
      if (pagWrap) pagWrap.classList.add('hidden');
      const majorOrder = getGroupMajorList(sState.group);
      const byMajor = new Map();
      majorOrder.forEach((mj) => byMajor.set(mj.toUpperCase(), { m: mj, rows: [] }));
      base.forEach((r) => {
        const key = String(r.m || '').toUpperCase().trim();
        if (!byMajor.has(key)) byMajor.set(key, { m: r.m, rows: [] });
        byMajor.get(key).rows.push(r);
      });
      const stats = Array.from(byMajor.values())
        .map((e) => {
          const scores = e.rows.map((x) => (sState.modeInteg ? x.akhir : x.skd)).filter((v) => v != null && v > 0);
          return {
            m: e.m,
            total: e.rows.length,
            elig: e.rows.filter(isEligibleCarryoverSkd).length,
            med: scores.length ? (sState.modeInteg ? fmt(calcMedian(scores), 2) : Math.round(calcMedian(scores))) : '-',
            max: scores.length ? (sState.modeInteg ? fmt(Math.max(...scores), 2) : Math.max(...scores)) : '-'
          };
        })
        .sort((a, b) => b.total - a.total || a.m.localeCompare(b.m, 'id'));

      rekapBody.innerHTML = stats
        .map(
          (x, i) => `<tr class="${x.total === 0 ? 'skd38-major-zero' : ''}">
          <td>${i + 1}</td>
          <td><strong>${escHtml(x.m)}</strong></td>
          <td>${x.total}</td>
          <td>${x.elig}</td>
          <td>${x.med}</td>
          <td>${x.max}</td>
          <td>${x.total ? `<button type="button" class="btn btn-outline btn-sm-action s-pick-major" data-maj="${escHtml(x.m)}">Lihat</button>` : '<span class="calc-hint">0</span>'}</td>
        </tr>`
        )
        .join('');
      return;
    }

    const q = sState.search.trim().toLowerCase();
    const filtered = scoped.filter((r) => {
      const isPass = sState.modeInteg ? !!r.lulus : String(r.ket || '').toUpperCase().startsWith('P/L');
      if (sState.status === 'PASS' && !isPass) return false;
      if (sState.status === 'FAIL' && isPass) return false;
      if (q) {
        const hay = `${r.n} ${r.m} ${r.i} ${shortInstansi(r.i)} ${r.l || ''} ${r.j} ${r.ket}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (sState.modeInteg) {
        if (sState.sort === 'asc') return (a.akhir ?? 999) - (b.akhir ?? 999);
        if (sState.sort === 'tiu') return (b.tiu ?? -1) - (a.tiu ?? -1);
        if (sState.sort === 'twk') return (b.twk ?? -1) - (a.twk ?? -1);
        if (sState.sort === 'tkp') return (b.tkp ?? -1) - (a.tkp ?? -1);
        return (b.akhir ?? -1) - (a.akhir ?? -1) || (b.skd ?? -1) - (a.skd ?? -1);
      }
      if (sState.sort === 'asc') return (a.skd ?? 999) - (b.skd ?? 999);
      if (sState.sort === 'tiu') return (b.tiu ?? -1) - (a.tiu ?? -1);
      if (sState.sort === 'twk') return (b.twk ?? -1) - (a.twk ?? -1);
      if (sState.sort === 'tkp') return (b.tkp ?? -1) - (a.tkp ?? -1);
      return (b.skd ?? -1) - (a.skd ?? -1) || (b.tkp ?? -1) - (a.tkp ?? -1) || (b.tiu ?? -1) - (a.tiu ?? -1) || (b.twk ?? -1) - (a.twk ?? -1);
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / SAINGAN_PAGE_SIZE));
    if (sState.page > totalPages) sState.page = totalPages;
    if (sState.page < 1) sState.page = 1;
    const startIdx = (sState.page - 1) * SAINGAN_PAGE_SIZE;
    const pageRows = filtered.slice(startIdx, startIdx + SAINGAN_PAGE_SIZE);

    if (pagWrap) pagWrap.classList.toggle('hidden', totalPages <= 1);
    const pageInfo = document.getElementById('s-page-info');
    const prevBtn = document.getElementById('s-prev');
    const nextBtn = document.getElementById('s-next');
    if (pageInfo) pageInfo.textContent = `Hal ${sState.page} / ${totalPages} (${filtered.length.toLocaleString('id-ID')} data)`;
    if (prevBtn) prevBtn.disabled = sState.page <= 1;
    if (nextBtn) nextBtn.disabled = sState.page >= totalPages;

    if (sState.modeInteg) {
      thead.innerHTML = '<tr><th>#</th><th>Peserta</th><th>Instansi &amp; Lokasi</th><th>SKD</th><th>SKB</th><th>Akhir</th><th>Status</th><th></th></tr>';
    } else {
      thead.innerHTML = '<tr><th>#</th><th>Peserta</th><th>Instansi &amp; Lokasi</th><th>TWK</th><th>TIU</th><th>TKP</th><th>SKD</th><th>Status</th><th></th></tr>';
    }

    if (!pageRows.length) {
      tbody.innerHTML = `<tr><td colspan="${sState.modeInteg ? 8 : 9}" style="text-align:center;padding:24px;color:var(--text-muted);">Tidak ada peserta yang cocok.</td></tr>`;
      return;
    }

    tbody.innerHTML = pageRows
      .map((r, idx) => {
        const isPass = sState.modeInteg ? !!r.lulus : String(r.ket || '').toUpperCase().startsWith('P/L');
        const statusCls = isPass ? 'badge-emerald' : r.ket === 'P' ? 'badge-blue' : 'badge-rose';
        const instShort = shortInstansi(r.i);
        const lokDetail = formatDetailLokasi(r);
        const instHtml = `<div class="bench-cell-title">${escHtml(instShort)}</div>${lokDetail ? `<div class="bench-cell-sub">${escHtml(lokDetail)}</div>` : ''}`;
        const actions = `<div class="bench-btn-row"><button type="button" class="btn btn-outline s-act-target">Target</button><button type="button" class="btn btn-outline s-act-rank">+Rank</button></div>`;

        if (sState.modeInteg) {
          return `<tr data-s-np="${escHtml(r.np)}">
            <td>${startIdx + idx + 1}</td>
            <td><div class="bench-cell-title">${escHtml(r.n)}</div><div class="bench-cell-sub">${escHtml(r.m)}</div></td>
            <td>${instHtml}</td>
            <td>${r.skd ?? '-'}</td>
            <td>${r.skb != null ? fmt(r.skb, 1) : '-'}</td>
            <td><strong>${r.akhir != null ? fmt(r.akhir, 2) : '-'}</strong></td>
            <td><span class="badge ${statusCls}">${escHtml(r.ket || '-')}</span></td>
            <td>${actions}</td>
          </tr>`;
        }

        return `<tr data-s-np="${escHtml(r.np)}">
          <td>${startIdx + idx + 1}</td>
          <td><div class="bench-cell-title">${escHtml(r.n)}</div><div class="bench-cell-sub">${escHtml(r.m)}</div></td>
          <td>${instHtml}</td>
          <td>${r.twk ?? '-'}</td>
          <td>${r.tiu ?? '-'}</td>
          <td>${r.tkp ?? '-'}</td>
          <td><strong>${r.skd ?? '-'}</strong></td>
          <td><span class="badge ${statusCls}">${escHtml(r.ket || '-')}</span></td>
          <td>${actions}</td>
        </tr>`;
      })
      .join('');
  }

  function bindSainganEvents() {
    document.querySelectorAll('[data-s-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sState.group = btn.dataset.sGroup;
        sState.page = 1;
        populateSainganMajors(true);
        renderSainganPanel(computeMetrics());
      });
    });

    const btnElig = document.getElementById('btn-s-elig');
    if (btnElig) {
      btnElig.addEventListener('click', () => {
        sState.onlyElig = !sState.onlyElig;
        sState.showRekap = false;
        sState.page = 1;
        populateSainganMajors(false);
        renderSainganPanel(computeMetrics());
      });
    }

    const btnInteg = document.getElementById('btn-s-integ');
    if (btnInteg) {
      btnInteg.addEventListener('click', () => {
        sState.modeInteg = !sState.modeInteg;
        sState.showRekap = false;
        sState.page = 1;
        populateSainganMajors();
        renderSainganPanel(computeMetrics());
      });
    }

    const btnRekap = document.getElementById('btn-s-rekap');
    if (btnRekap) {
      btnRekap.addEventListener('click', () => {
        sState.showRekap = !sState.showRekap;
        renderSainganPanel(computeMetrics());
      });
    }

    const searchEl = document.getElementById('s-search');
    const majorToggleBtn = document.getElementById('btn-s-major-toggle');
    const majorChecklist = document.getElementById('s-major-checklist');
    const btnMajAll = document.getElementById('btn-s-maj-all');
    const btnMajNone = document.getElementById('btn-s-maj-none');
    const btnMajClose = document.getElementById('btn-s-maj-close');
    const statusEl = document.getElementById('s-status');
    const sortEl = document.getElementById('s-sort');

    if (majorToggleBtn) {
      majorToggleBtn.addEventListener('click', () => {
        sState.majorPickerOpen = !sState.majorPickerOpen;
        renderSainganPanel(computeMetrics());
        if (sState.majorPickerOpen) {
          const p = document.getElementById('s-major-picker');
          if (p && p.scrollIntoView) p.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }
    if (btnMajClose) {
      btnMajClose.addEventListener('click', () => {
        sState.majorPickerOpen = false;
        renderSainganPanel(computeMetrics());
      });
    }
    if (btnMajAll) {
      btnMajAll.addEventListener('click', () => {
        sState.excludedMajors = new Set();
        sState.page = 1;
        populateSainganMajors(false);
        renderSainganPanel(computeMetrics());
      });
    }
    if (btnMajNone) {
      btnMajNone.addEventListener('click', () => {
        sState.excludedMajors = new Set(sState.availableMajors.map((x) => x.m.toUpperCase()));
        sState.page = 1;
        populateSainganMajors(false);
        renderSainganPanel(computeMetrics());
      });
    }
    if (majorChecklist) {
      majorChecklist.addEventListener('change', (e) => {
        const cb = e.target.closest('input[data-maj-check]');
        if (!cb) return;
        const key = cb.dataset.majCheck.toUpperCase();
        if (cb.checked) sState.excludedMajors.delete(key);
        else sState.excludedMajors.add(key);
        const lbl = cb.closest('.saingan-maj-opt');
        if (lbl) {
          lbl.classList.toggle('checked', cb.checked);
          lbl.classList.toggle('excluded', !cb.checked);
        }
        sState.page = 1;
        renderSainganPanel(computeMetrics());
      });
    }

    if (searchEl) {
      searchEl.addEventListener('input', (e) => {
        sState.search = e.target.value;
        sState.page = 1;
        renderSainganPanel(computeMetrics());
      });
    }
    if (statusEl) {
      statusEl.addEventListener('change', (e) => {
        sState.status = e.target.value;
        sState.page = 1;
        renderSainganPanel(computeMetrics());
      });
    }
    if (sortEl) {
      sortEl.addEventListener('change', (e) => {
        sState.sort = e.target.value;
        sState.page = 1;
        renderSainganPanel(computeMetrics());
      });
    }

    const prevBtn = document.getElementById('s-prev');
    const nextBtn = document.getElementById('s-next');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (sState.page > 1) {
          sState.page -= 1;
          renderSainganPanel(computeMetrics());
        }
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        sState.page += 1;
        renderSainganPanel(computeMetrics());
      });
    }

    const rekapBody = document.getElementById('s-rekap-body');
    if (rekapBody) {
      rekapBody.addEventListener('click', (e) => {
        if (!e.target.classList.contains('s-pick-major')) return;
        const maj = e.target.dataset.maj;
        if (!maj) return;
        const keepKey = maj.toUpperCase();
        sState.showRekap = false;
        sState.excludedMajors = new Set(
          sState.availableMajors.map((x) => x.m.toUpperCase()).filter((k) => k !== keepKey)
        );
        sState.page = 1;
        populateSainganMajors(false);
        renderSainganPanel(computeMetrics());
      });
    }

    const tbody = document.getElementById('s-table-body');
    if (tbody) {
      tbody.addEventListener('click', (e) => {
        const isTarget = e.target.classList.contains('s-act-target');
        const isRank = e.target.classList.contains('s-act-rank');
        if (!isTarget && !isRank) return;
        const tr = e.target.closest('tr[data-s-np]');
        if (!tr) return;
        const pool = sState.modeInteg ? ACEH_INTEG_ROWS : ACEH_SKD_ROWS;
        const rec = pool.find((x) => x.np === tr.dataset.sNp);
        if (!rec) return;

        if (isTarget) {
          state.rivalSkd = clampNum(rec.skd, 0, 550, state.rivalSkd);
          if (rec.skb != null) state.rivalSkb = clampNum(rec.skb, 0, 100, state.rivalSkb);
          document.getElementById('target-rival-skd').value = state.rivalSkd;
          document.getElementById('target-rival-skb').value = state.rivalSkb;
          renderAll();
          showNotice(`${rec.n} (SKD ${rec.skd ?? '-'}${rec.skb != null ? `, SKB ${rec.skb}` : ''}) disalin ke Target SKB.`);
          switchCalcTab('target');
          document.getElementById('heading-target').scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else if (isRank) {
          const entry = {
            id: `s_${rec.np}_${Date.now()}`,
            nama: `${rec.n.slice(0, 18)} (${rec.ket || '-'})`,
            twk: clampNum(rec.twk, 0, 150, 0),
            tiu: clampNum(rec.tiu, 0, 175, 0),
            tkp: clampNum(rec.tkp, 0, 225, 0),
            skb: clampNum(rec.skb != null ? rec.skb : 65, 0, 100, 0)
          };
          if (state.rivals.length >= 6) state.rivals[state.rivals.length - 1] = entry;
          else state.rivals.push(entry);
          renderAll();
          showNotice(`${rec.n} ditambahkan ke Simulasi Peringkat.`);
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
    populateSainganMajors();
    bindEvents();
    bindSainganEvents();
    renderAll();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
