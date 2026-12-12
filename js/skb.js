(function () {
  const appNs = window.SKDApp || {};
  const STUDY = appNs.SKB_SDMA_STUDY;
  const QUESTIONS = appNs.DATA_SKB_SDMA || [];
  const STORAGE_SKB_LAST = 'skd2026_skb_sdma_last_v1';
  const STORAGE_SKB_HISTORY = 'skd2026_skb_sdma_history_v1';
  const STORAGE_CALC = 'skd2026_calc_state_v1';
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];

  const TO_META = [
    { id: 'to1', label: 'Try Out 1', sub: 'Paket Harian 1 • 50 Soal • 45 mnt' },
    { id: 'to2', label: 'Try Out 2', sub: 'Paket Harian 2 • 50 Soal • 45 mnt' },
    { id: 'to3', label: 'Try Out 3', sub: 'Paket Harian 3 • 50 Soal • 45 mnt' },
    { id: 'to4', label: 'Try Out 4', sub: 'Paket Harian 4 • 50 Soal • 45 mnt' }
  ];

  const PAKET_LABELS = {
    to1: 'Try Out 1 (50 Soal)',
    to2: 'Try Out 2 (50 Soal)',
    to3: 'Try Out 3 (50 Soal)',
    to4: 'Try Out 4 (50 Soal)',
    paket1: 'Simulasi Full CAT 1 (100 Soal)',
    paket2: 'Simulasi Full CAT 2 (100 Soal)',
    ALL: 'Gabungan Lengkap (200 Soal)'
  };

  const state = {
    activeTab: 'study',
    activeStudyId: null,
    detailView: 'materi',
    settingsOpen: false,
    inlineAnswers: {},
    inlineExpanded: {},
    studyQuery: '',
    glossaryQuery: '',
    glossaryCat: 'ALL',
    paket: 'to1',
    topic: 'ALL',
    mode: 'belajar',
    shuffle: false,
    disabilitas: false,
    fontSize: 'md',
    quizIds: [],
    currentIndex: 0,
    answers: {},
    showExplain: {},
    finished: false,
    reviewFilter: 'ALL',
    lastResult: null,
    timerId: null,
    remainingSeconds: 0,
    startedAtMs: 0,
    chartMode: 'daily',
    progressFilter: 'ALL',
    confirmResetHistory: false
  };

  function formatDuration(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    return [h, m, r].map((v) => String(v).padStart(2, '0')).join(':');
  }

  function stopSkbTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function updateSkbTimerUI() {
    const pill = document.getElementById('skb-timer-pill');
    if (!pill) return;
    if (state.mode !== 'ujian') {
      pill.className = 'skb-timer-badge';
      pill.textContent = 'Mode Belajar • Tanpa Timer';
      return;
    }
    pill.textContent = formatDuration(state.remainingSeconds);
    pill.className = state.remainingSeconds <= 300 ? 'skb-timer-badge skb-timer-warn' : 'skb-timer-badge skb-timer-active';
  }

  function startSkbTimer() {
    stopSkbTimer();
    if (state.mode !== 'ujian') {
      state.remainingSeconds = 0;
      updateSkbTimerUI();
      return;
    }
    const baseMins = state.disabilitas ? 120 : 90;
    const mins =
      state.quizIds.length >= 100 ? baseMins : Math.max(5, Math.round((state.quizIds.length / 100) * baseMins));
    state.remainingSeconds = mins * 60;
    updateSkbTimerUI();
    state.timerId = setInterval(() => {
      state.remainingSeconds -= 1;
      updateSkbTimerUI();
      if (state.remainingSeconds <= 0) {
        stopSkbTimer();
        finishSkbQuiz(true);
      }
    }, 1000);
  }

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getQuestionById(id) {
    return QUESTIONS.find((q) => q.id === id);
  }

  function loadLastScoreChip() {
    try {
      const raw = localStorage.getItem(STORAGE_SKB_LAST);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && Number.isFinite(Number(parsed.score100))) {
        document.getElementById('skb-last-score-chip').textContent = Number(parsed.score100).toLocaleString('id-ID', {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1
        });
      }
    } catch {
      // ignore
    }
  }

  function saveLastScore(score100, correct, total) {
    try {
      localStorage.setItem(
        STORAGE_SKB_LAST,
        JSON.stringify({ score100, correct, total, savedAt: new Date().toISOString() })
      );
      loadLastScoreChip();
    } catch {
      // ignore
    }
  }

  function getLocalDateKey(dateObj) {
    const d = dateObj instanceof Date ? dateObj : new Date(dateObj || Date.now());
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatDateShort(dateKey) {
    if (!dateKey) return '-';
    const parts = String(dateKey).split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return dateKey;
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function formatDateDay(dateKey) {
    if (!dateKey) return '-';
    const parts = String(dateKey).split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return dateKey;
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.toLocaleDateString('id-ID', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
  }

  function loadProgressHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_SKB_HISTORY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveProgressHistory(list) {
    try {
      const trimmed = Array.isArray(list) ? list.slice(-200) : [];
      localStorage.setItem(STORAGE_SKB_HISTORY, JSON.stringify(trimmed));
    } catch {
      // ignore
    }
    updateProgressCounters();
  }

  function recordAttempt(entry) {
    const hist = loadProgressHistory();
    hist.push(entry);
    saveProgressHistory(hist);
  }

  function deleteHistoryEntry(id) {
    const hist = loadProgressHistory().filter((item) => item.id !== id);
    saveProgressHistory(hist);
    renderToQuickCards();
    renderProgressTab();
  }

  function updateProgressCounters() {
    const hist = loadProgressHistory();
    const heroSessions = document.getElementById('skb-sessions-chip');
    const tabCount = document.getElementById('skb-tab-progress-count');
    if (heroSessions) heroSessions.textContent = String(hist.length);
    if (tabCount) tabCount.textContent = String(hist.length);
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    document.getElementById('btn-tab-study').classList.toggle('active', tabName === 'study');
    document.getElementById('btn-tab-quiz').classList.toggle('active', tabName === 'quiz');
    const progBtn = document.getElementById('btn-tab-progress');
    if (progBtn) progBtn.classList.toggle('active', tabName === 'progress');

    document.getElementById('btn-tab-study').setAttribute('aria-selected', String(tabName === 'study'));
    document.getElementById('btn-tab-quiz').setAttribute('aria-selected', String(tabName === 'quiz'));
    if (progBtn) progBtn.setAttribute('aria-selected', String(tabName === 'progress'));

    document.getElementById('skb-panel-study').classList.toggle('hidden', tabName !== 'study');
    document.getElementById('skb-panel-quiz').classList.toggle('hidden', tabName !== 'quiz');
    const progPanel = document.getElementById('skb-panel-progress');
    if (progPanel) progPanel.classList.toggle('hidden', tabName !== 'progress');

    if (tabName === 'progress') {
      stopSkbTimer();
      renderProgressTab();
    } else if (tabName !== 'quiz') {
      stopSkbTimer();
    } else {
      renderToQuickCards();
      if (!state.quizIds.length) {
        startQuizSession();
      } else if (state.mode === 'ujian' && !state.finished && !state.timerId && state.remainingSeconds > 0) {
        state.timerId = setInterval(() => {
          state.remainingSeconds -= 1;
          updateSkbTimerUI();
          if (state.remainingSeconds <= 0) {
            stopSkbTimer();
            finishSkbQuiz(true);
          }
        }, 1000);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderStudySection() {
    if (!STUDY) return;
    document.getElementById('skb-jabatan-badge').textContent = STUDY.jabatanKode;
    renderRegMenuGrid();
    renderStudyDetailPanel();
    renderQuizGlossaryQuick();
  }

  function renderEmbeddedTableHtml(tableType) {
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
              <tr>
                <td><strong>Di Atas Ekspektasi</strong></td>
                <td><span class="badge badge-rose">Kurang / Misconduct</span></td>
                <td><strong>Baik</strong></td>
                <td><span class="badge badge-emerald">Sangat Baik</span></td>
              </tr>
              <tr>
                <td><strong>Sesuai Ekspektasi</strong></td>
                <td><span class="badge badge-rose">Kurang / Misconduct</span></td>
                <td><strong>Baik</strong></td>
                <td><strong>Baik</strong></td>
              </tr>
              <tr>
                <td><strong>Di Bawah Ekspektasi</strong></td>
                <td><strong>Sangat Kurang</strong></td>
                <td><strong>Butuh Perbaikan</strong></td>
                <td><strong>Butuh Perbaikan</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>`;
    }

    if (tableType === 'disiplin') {
      return `
      <div class="skb-detail-table-wrap">
        <h4 class="skb-mini-heading">Skala Sanksi Tidak Masuk Kerja Tanpa Alasan Sah (Pasal 9–11 &amp; 15 PP 94/2021)</h4>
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
              <tr>
                <td><span class="badge badge-blue">Ringan</span></td>
                <td>3 • 4–6 • 7–10 hari</td>
                <td>Teguran lisan • Teguran tertulis • Pernyataan tidak puas secara tertulis</td>
              </tr>
              <tr>
                <td><span class="badge badge-amber">Sedang</span></td>
                <td>11–13 • 14–16 • 17–20 hari</td>
                <td>Pemotongan Tukin 25% selama: 6 bulan • 9 bulan • 12 bulan</td>
              </tr>
              <tr>
                <td><span class="badge badge-rose">Berat</span></td>
                <td>21–24 • 25–27 • ≥28 / <strong>10 berturut-turut</strong></td>
                <td>Penurunan jabatan 12 bln • Pembebasan jadi pelaksana 12 bln • <strong>Pemberhentian Dengan Hormat Tidak Atas Permintaan Sendiri (PDHTAPS) + stop gaji bulan berikutnya</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>`;
    }

    return '';
  }

  function renderRegMenuGrid() {
    if (!STUDY) return;
    const q = state.studyQuery.trim().toLowerCase();
    const regs = STUDY.modul.filter((m) => {
      if (!q) return true;
      const blob = [m.nomorReg, m.judul, m.subLabel, m.ringkasan, m.catatanFr, ...m.poinKunci].join(' ').toLowerCase();
      return blob.includes(q);
    });

    document.querySelectorAll('[data-study-tool]').forEach((btn) => {
      const isActive = state.activeStudyId === btn.dataset.studyTool;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-expanded', String(isActive));
    });

    const grid = document.getElementById('skb-reg-menu-grid');
    const cards = regs.map((m) => {
      const isActive = state.activeStudyId === m.id;
      return `
      <button type="button" class="skb-reg-menu-btn ${isActive ? 'active' : ''}" data-study-id="${escHtml(m.id)}" aria-expanded="${String(isActive)}">
        <span class="badge ${isActive ? 'badge-emerald' : 'badge-blue'}">${escHtml(m.nomorReg)}</span>
        <h3 class="skb-reg-menu-title">${escHtml(m.judul)}</h3>
      </button>`;
    });

    if (!cards.length) {
      grid.innerHTML = `<div class="card" style="grid-column:1/-1;"><p style="margin:0;color:var(--text-muted);">Tidak ditemukan regulasi untuk kata kunci "<strong>${escHtml(state.studyQuery)}</strong>".</p></div>`;
      return;
    }

    grid.innerHTML = cards.join('');
  }

  function renderStudyDetailPanel() {
    const panel = document.getElementById('skb-study-detail-panel');
    if (!STUDY || !state.activeStudyId) {
      panel.classList.add('hidden');
      panel.innerHTML = '';
      return;
    }

    panel.classList.remove('hidden');

    if (state.activeStudyId === 'cheatsheet') {
      const rowsHtml = STUDY.cheatSheetAngka
        .map(
          (row) => `
        <tr>
          <td><strong>${escHtml(row.item)}</strong></td>
          <td><code>${escHtml(row.nilai)}</code></td>
        </tr>`
        )
        .join('');

      panel.innerHTML = `
        <div class="panel-title-bar">
          <span class="step-heading">Cheat-Sheet Angka Wajib Hafal (FR SKB Analis SDMA)</span>
          <button type="button" class="btn btn-ghost btn-sm-action" id="btn-close-study-detail">× Tutup Bacaan</button>
        </div>
        <div class="panel-body">
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Topik / Ketentuan</th>
                  <th>Angka / Batas Resmi</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        </div>
      `;
      return;
    }

    if (state.activeStudyId === 'glosarium') {
      panel.innerHTML = `
        <div class="panel-title-bar">
          <div>
            <span class="step-heading">Kamus Singkatan Resmi Kepegawaian &amp; SKB</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="badge badge-blue" id="skb-glossary-count">${STUDY.glosarium.length} Istilah</span>
            <button type="button" class="btn btn-ghost btn-sm-action" id="btn-close-study-detail">× Tutup Bacaan</button>
          </div>
        </div>
        <div class="panel-body">
          <div class="skb-glossary-toolbar">
            <input type="search" id="input-glossary-search" class="text-input" value="${escHtml(state.glossaryQuery)}" placeholder="Cari singkatan atau kepanjangannya (misal: JPT, PDHTAPS, FES, PyB, CLTN)..." aria-label="Cari singkatan kepegawaian" />
            <div class="nav-filter-row" id="skb-glossary-filters" style="margin:0;">
              <button type="button" class="chip ${state.glossaryCat === 'ALL' ? 'active' : ''}" data-glos-cat="ALL">Semua</button>
              <button type="button" class="chip ${state.glossaryCat === 'Kelembagaan & Dasar' ? 'active' : ''}" data-glos-cat="Kelembagaan & Dasar">Kelembagaan &amp; Dasar</button>
              <button type="button" class="chip ${state.glossaryCat === 'Jabatan & Karier' ? 'active' : ''}" data-glos-cat="Jabatan & Karier">Jabatan &amp; Karier</button>
              <button type="button" class="chip ${state.glossaryCat === 'Kinerja, Cuti & Disiplin' ? 'active' : ''}" data-glos-cat="Kinerja, Cuti & Disiplin">Kinerja, Cuti &amp; Disiplin</button>
              <button type="button" class="chip ${state.glossaryCat === 'Seleksi & Skor' ? 'active' : ''}" data-glos-cat="Seleksi & Skor">Seleksi &amp; Skor</button>
            </div>
          </div>
          <div id="skb-glossary-grid" class="skb-glossary-grid"></div>
        </div>
      `;
      renderGlossarySection();
      return;
    }

    const m = STUDY.modul.find((item) => item.id === state.activeStudyId);
    if (!m) {
      state.activeStudyId = null;
      panel.classList.add('hidden');
      return;
    }

    const sampleCount = Array.isArray(m.sampleQuestionIds) ? m.sampleQuestionIds.length : 0;
    const activeView = sampleCount && state.detailView === 'contoh' ? 'contoh' : 'materi';

    panel.innerHTML = `
      <div class="panel-title-bar">
        <div>
          <span class="step-heading">${escHtml(m.nomorReg)}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          ${m.quizTopic ? `<button type="button" class="btn btn-bkn-save btn-sm-action" data-practice-topic="${escHtml(m.quizTopic)}">Latihan Topik Ini →</button>` : ''}
          <button type="button" class="btn btn-ghost btn-sm-action" id="btn-close-study-detail">× Tutup</button>
        </div>
      </div>
      <div class="panel-body">
        <div class="skb-detail-head-row">
          <h2 class="skb-detail-title">${escHtml(m.judul)}</h2>
          ${
            sampleCount
              ? `<div class="skb-module-subtabs" role="tablist">
                  <button type="button" class="chip ${activeView === 'materi' ? 'active' : ''}" data-detail-view="materi">Ringkasan Materi</button>
                  <button type="button" class="chip ${activeView === 'contoh' ? 'active' : ''}" data-detail-view="contoh">Contoh Soal (${sampleCount})</button>
                </div>`
              : ''
          }
        </div>
        <div class="skb-reading-wrap ${activeView !== 'materi' ? 'hidden' : ''}">
          <p class="skb-mod-desc">${escHtml(m.ringkasan)}</p>
          <ul class="skb-mod-list">
            ${m.poinKunci.map((p) => `<li>${escHtml(p)}</li>`).join('')}
          </ul>
          ${renderEmbeddedTableHtml(m.tableType)}
          <div class="skb-fr-callout">
            <strong>Fokus FR:</strong> ${escHtml(m.catatanFr)}
          </div>
        </div>
        <div id="skb-inline-quiz-container" class="${activeView !== 'contoh' ? 'hidden' : ''}"></div>
      </div>
    `;
    if (activeView === 'contoh') {
      renderInlineModuleQuestions(m);
    }
  }

  function renderInlineModuleQuestions(m) {
    const container = document.getElementById('skb-inline-quiz-container');
    if (!container || !m || !Array.isArray(m.sampleQuestionIds) || !m.sampleQuestionIds.length) {
      if (container) container.innerHTML = '';
      return;
    }

    const qs = m.sampleQuestionIds.map((id) => getQuestionById(id)).filter(Boolean);
    if (!qs.length) {
      container.innerHTML = '';
      return;
    }

    let answeredCount = 0;
    let correctCount = 0;
    qs.forEach((q) => {
      const ans = state.inlineAnswers[q.id];
      if (typeof ans === 'number') {
        answeredCount += 1;
        if (ans === q.kunci) correctCount += 1;
      }
    });

    const showAll = !!state.inlineExpanded[m.id] || qs.length <= 4;
    const visibleQs = showAll ? qs : qs.slice(0, 4);

    const itemsHtml = visibleQs
      .map((q, qIdx) => {
        const userAns = state.inlineAnswers[q.id];
        const isAnswered = typeof userAns === 'number';
        const isCorrect = isAnswered && userAns === q.kunci;

        const opsiHtml = q.opsi
          .map((optText, oIdx) => {
            let cls = 'option-item skb-inline-opt';
            if (isAnswered) {
              if (oIdx === q.kunci) cls += ' option-correct';
              else if (oIdx === userAns) cls += ' option-wrong';
              if (oIdx === userAns) cls += ' selected';
            }
            return `
            <button type="button" class="${cls}" data-inline-qid="${escHtml(q.id)}" data-inline-opt="${oIdx}">
              <span class="opt-radio"></span>
              <span class="opt-letter">${LETTERS[oIdx]}.</span>
              <span class="opt-text">${escHtml(optText)}</span>
            </button>`;
          })
          .join('');

        const feedbackHtml = isAnswered
          ? `
          <div class="instant-explain ${isCorrect ? '' : 'skb-inline-explain-bad'}">
            <div class="explain-head">
              <span class="badge ${isCorrect ? 'badge-emerald' : 'badge-rose'}">
                ${isCorrect ? 'Jawaban Tepat!' : `Pilihan ${LETTERS[userAns]} Kurang Tepat`}
              </span>
              <strong>Kunci Jawaban: ${LETTERS[q.kunci]}</strong>
            </div>
            <p class="explain-body">${escHtml(q.pembahasan)}</p>
          </div>`
          : '';

        return `
        <article class="skb-inline-qcard">
          <div class="skb-inline-qhead">
            <span class="badge badge-blue">Contoh Soal ${qIdx + 1}</span>
            <span class="q-subtopic">${escHtml(q.sumber || '')}</span>
          </div>
          <p class="skb-inline-qstem">${escHtml(q.soal)}</p>
          <div class="options-list skb-inline-opts">${opsiHtml}</div>
          ${feedbackHtml}
        </article>`;
      })
      .join('');

    const scoreBadgeClass =
      answeredCount === 0 ? 'badge-blue' : correctCount === qs.length ? 'badge-emerald' : 'badge-amber';

    const toggleFooter =
      qs.length > 4
        ? `<div style="margin-top:12px;display:flex;justify-content:center;">
            <button type="button" class="btn ${showAll ? 'btn-outline' : 'btn-primary'}" id="btn-toggle-inline-all">
              ${showAll ? 'Ringkas Jadi 4 Soal Awal ▲' : `Tampilkan Semua ${qs.length} Contoh Soal (+${qs.length - 4} Soal Lagi) ▼`}
            </button>
          </div>`
        : '';

    container.innerHTML = `
      <div class="skb-inline-quiz-box">
        <div class="skb-inline-quiz-head">
          <div>
            <h3>Latihan Mini: Contoh Soal Peraturan Ini (${qs.length} Soal)</h3>
            <p>Klik langsung salah satu pilihan A–E di bawah untuk menguji pemahaman &amp; melihat pembahasannya.</p>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="badge ${scoreBadgeClass}" id="skb-inline-score-badge">Terjawab ${answeredCount}/${qs.length} • Benar ${correctCount}</span>
            ${answeredCount > 0 ? '<button type="button" class="btn btn-ghost btn-sm-action" id="btn-reset-inline-quiz">Reset Contoh</button>' : ''}
          </div>
        </div>
        <div class="skb-inline-qlist">${itemsHtml}</div>
        ${toggleFooter}
      </div>
    `;
  }

  function renderGlossarySection() {
    if (!STUDY || !Array.isArray(STUDY.glosarium)) return;
    const countEl = document.getElementById('skb-glossary-count');
    const grid = document.getElementById('skb-glossary-grid');
    if (!grid || !countEl) return;

    const q = state.glossaryQuery.trim().toLowerCase();
    const list = STUDY.glosarium.filter((item) => {
      const catOk = state.glossaryCat === 'ALL' || item.kategori === state.glossaryCat;
      if (!catOk) return false;
      if (!q) return true;
      const blob = `${item.singkatan} ${item.kepanjangan} ${item.kategori} ${item.keterangan}`.toLowerCase();
      return blob.includes(q);
    });

    countEl.textContent = `${list.length} Istilah`;
    if (!list.length) {
      grid.innerHTML = `<p style="margin:0;color:var(--text-muted);">Tidak ditemukan singkatan untuk kata kunci "<strong>${escHtml(state.glossaryQuery)}</strong>".</p>`;
      return;
    }

    grid.innerHTML = list
      .map(
        (item) => `
      <div class="skb-glossary-card">
        <div class="skb-glossary-head">
          <strong class="skb-glos-abbr">${escHtml(item.singkatan)}</strong>
          <span class="badge badge-blue">${escHtml(item.kategori)}</span>
        </div>
        <div class="skb-glos-full">${escHtml(item.kepanjangan)}</div>
        <p class="skb-glos-desc">${escHtml(item.keterangan)}</p>
      </div>`
      )
      .join('');
  }

  function renderQuizGlossaryQuick() {
    if (!STUDY || !Array.isArray(STUDY.glosarium)) return;
    const body = document.getElementById('skb-quiz-glossary-body');
    if (!body) return;
    body.innerHTML = STUDY.glosarium
      .map(
        (item) =>
          `<div class="skb-qglos-item"><strong>${escHtml(item.singkatan)}</strong>: ${escHtml(item.kepanjangan)}</div>`
      )
      .join('');
  }

  function renderToQuickCards() {
    const grid = document.getElementById('skb-to-cards-grid');
    if (!grid) return;
    const hist = loadProgressHistory();

    grid.innerHTML = TO_META.map((meta) => {
      const runs = hist.filter((h) => h.paket === meta.id);
      const best = runs.length ? Math.max(...runs.map((r) => Number(r.score100) || 0)) : null;
      const isActive = state.paket === meta.id;
      const badgeHtml =
        best === null
          ? ''
          : `<span class="badge ${best >= 75 ? 'badge-emerald' : 'badge-amber'}">${best.toLocaleString('id-ID', {
              minimumFractionDigits: 0,
              maximumFractionDigits: 0
            })}</span>`;

      return `
      <button type="button" class="skb-to-pill ${isActive ? 'active' : ''}" data-pick-to="${meta.id}" role="listitem" title="${escHtml(meta.sub)}">
        <span>${escHtml(meta.label)}</span>
        ${badgeHtml}
      </button>`;
    }).join('');
  }

  function startQuizSession() {
    const paketEl = document.getElementById('select-skb-paket');
    const paketVal = paketEl ? paketEl.value : 'to1';
    const topicVal = document.getElementById('select-skb-topic').value;
    const modeVal = document.getElementById('select-skb-quiz-mode').value;
    const doShuffle = document.getElementById('check-skb-shuffle').checked;
    const disEl = document.getElementById('check-skb-disabilitas');
    const isDisab = !!(disEl && disEl.checked);

    state.paket = paketVal;
    state.topic = topicVal;
    state.mode = modeVal;
    state.shuffle = doShuffle;
    state.disabilitas = isDisab;
    state.answers = {};
    state.showExplain = {};
    state.finished = false;
    state.currentIndex = 0;
    state.reviewFilter = 'ALL';
    state.lastResult = null;
    state.startedAtMs = Date.now();

    let pool = QUESTIONS.filter((q) => {
      const pkgOk =
        paketVal === 'ALL' ? true : paketVal.startsWith('to') ? q.to === paketVal : q.paket === paketVal;
      const topOk = topicVal === 'ALL' || q.subtopik === topicVal;
      return pkgOk && topOk;
    });
    if (doShuffle) pool = shuffleArray(pool);
    state.quizIds = pool.map((q) => q.id);

    document.getElementById('skb-quiz-count-badge').textContent = `${state.quizIds.length} Soal Aktif`;
    document.getElementById('skb-result-stage').classList.add('hidden');
    document.getElementById('skb-exam-stage').classList.remove('hidden');

    renderToQuickCards();
    startSkbTimer();
    renderCurrentQuizQuestion();
    renderQuizNavigator();
  }

  function renderCurrentQuizQuestion() {
    if (!state.quizIds.length) return;
    const q = getQuestionById(state.quizIds[state.currentIndex]);
    if (!q) return;

    const total = state.quizIds.length;
    document.getElementById('skb-q-number').textContent = `Soal No. ${state.currentIndex + 1} dari ${total}`;
    document.getElementById('skb-q-topic').textContent = q.subtopik;
    document.getElementById('skb-q-source').textContent = q.sumber || 'Referensi FR SKB';
    document.getElementById('skb-q-text').textContent = q.soal;

    const qBody = document.getElementById('skb-question-body');
    qBody.classList.remove('font-sm', 'font-md', 'font-lg');
    qBody.classList.add(`font-${state.fontSize}`);

    const userChoice = state.answers[q.id];
    const explainOpen = state.mode === 'belajar' && !!state.showExplain[q.id];

    document.getElementById('skb-q-options').innerHTML = q.opsi
      .map((optText, idx) => {
        const isSelected = userChoice === idx;
        let cls = `option-item ${isSelected ? 'selected' : ''}`;
        if (explainOpen) {
          if (idx === q.kunci) cls += ' option-correct';
          else if (isSelected && idx !== q.kunci) cls += ' option-wrong';
        }
        return `
        <button type="button" class="${cls}" data-skb-opt="${idx}">
          <span class="opt-radio"></span>
          <span class="opt-letter">${LETTERS[idx]}.</span>
          <span class="opt-text">${escHtml(optText)}</span>
        </button>`;
      })
      .join('');

    const explainBox = document.getElementById('skb-instant-explain');
    const explainBtn = document.getElementById('btn-skb-explain');
    if (state.mode === 'belajar') {
      explainBtn.classList.remove('hidden');
      explainBtn.textContent = explainOpen ? 'Tutup Pembahasan' : 'Lihat Pembahasan';
      if (explainOpen) {
        const answered = typeof userChoice === 'number';
        const isRight = answered && userChoice === q.kunci;
        explainBox.classList.remove('hidden');
        explainBox.innerHTML = `
          <div class="explain-head">
            <span class="badge ${!answered ? 'badge-blue' : isRight ? 'badge-emerald' : 'badge-rose'}">
              ${!answered ? 'Belum Dijawab' : isRight ? 'Jawaban Tepat!' : `Jawaban Kamu ${LETTERS[userChoice]} • Kurang Tepat`}
            </span>
            <strong>Kunci Jawaban: ${LETTERS[q.kunci]}</strong>
          </div>
          <p class="explain-body">${escHtml(q.pembahasan)}</p>
        `;
      } else {
        explainBox.classList.add('hidden');
        explainBox.innerHTML = '';
      }
    } else {
      explainBtn.classList.add('hidden');
      explainBox.classList.add('hidden');
      explainBox.innerHTML = '';
    }

    document.getElementById('btn-skb-prev').disabled = state.currentIndex === 0;
    document.getElementById('btn-skb-next').textContent =
      state.currentIndex === total - 1 ? 'Simpan (Soal Terakhir)' : 'Simpan & Lanjut →';
  }

  function renderQuizNavigator() {
    const grid = document.getElementById('skb-question-grid');
    let answeredCount = 0;

    grid.innerHTML = state.quizIds
      .map((qid, idx) => {
        const hasAns = typeof state.answers[qid] === 'number';
        if (hasAns) answeredCount += 1;
        const cls = [
          'q-grid-btn',
          hasAns ? 'answered' : 'empty',
          idx === state.currentIndex ? 'current' : ''
        ]
          .filter(Boolean)
          .join(' ');
        return `<button type="button" class="${cls}" data-skb-jump="${idx}">${idx + 1}</button>`;
      })
      .join('');

    const emptyCount = state.quizIds.length - answeredCount;
    document.getElementById('skb-nav-summary').textContent = `${answeredCount} terisi • ${emptyCount} kosong`;
  }

  function finishSkbQuiz(isTimeout = false) {
    if (!state.quizIds.length) return;
    stopSkbTimer();
    let correct = 0;
    let answered = 0;
    const perTopic = {};

    const items = state.quizIds.map((qid, idx) => {
      const q = getQuestionById(qid);
      const ans = state.answers[qid];
      const hasAns = typeof ans === 'number';
      if (hasAns) answered += 1;
      const isRight = hasAns && ans === q.kunci;
      if (isRight) correct += 1;

      if (!perTopic[q.subtopik]) perTopic[q.subtopik] = { nama: q.subtopik, benar: 0, total: 0 };
      perTopic[q.subtopik].total += 1;
      if (isRight) perTopic[q.subtopik].benar += 1;

      return { no: idx + 1, q, ans, hasAns, isRight };
    });

    const total = state.quizIds.length;
    const score100 = total > 0 ? (correct / total) * 100 : 0;
    const score500 = Math.round((score100 / 100) * 500);
    const elapsedSeconds = state.startedAtMs ? Math.max(1, Math.round((Date.now() - state.startedAtMs) / 1000)) : 0;
    const now = new Date();
    const topicArr = Object.values(perTopic);

    saveLastScore(score100, correct, total);
    recordAttempt({
      id: `skb-${now.getTime()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: now.toISOString(),
      dateKey: getLocalDateKey(now),
      paket: state.paket,
      paketLabel: PAKET_LABELS[state.paket] || state.paket,
      topic: state.topic,
      mode: state.mode,
      correct,
      answered,
      total,
      score100: Math.round(score100 * 100) / 100,
      score500,
      elapsedSeconds,
      isTimeout: !!isTimeout,
      perTopic: topicArr
    });
    renderToQuickCards();

    state.finished = true;
    state.lastResult = { score100, score500, elapsedSeconds, correct, answered, total, perTopic: topicArr, items };

    document.getElementById('skb-exam-stage').classList.add('hidden');
    document.getElementById('skb-result-stage').classList.remove('hidden');
    renderSkbResult();
  }

  function renderSkbResult() {
    const res = state.lastResult;
    const box = document.getElementById('skb-result-stage');
    if (!res) return;

    const wrongCount = res.answered - res.correct;
    const emptyCount = res.total - res.answered;

    const topicRows = res.perTopic
      .map((tp) => {
        const pct = tp.total ? Math.round((tp.benar / tp.total) * 100) : 0;
        const badgeCls = pct >= 75 ? 'badge-emerald' : pct >= 50 ? 'badge-amber' : 'badge-rose';
        return `
        <tr>
          <td><strong>${escHtml(tp.nama)}</strong></td>
          <td>${tp.benar} / ${tp.total}</td>
          <td><span class="badge ${badgeCls}">${pct}%</span></td>
        </tr>`;
      })
      .join('');

    const filteredItems = res.items.filter((it) => {
      if (state.reviewFilter === 'SALAH') return !it.isRight;
      if (state.reviewFilter === 'BENAR') return it.isRight;
      return true;
    });

    const reviewHtml = filteredItems
      .map((it) => {
        const statusBadge = !it.hasAns
          ? '<span class="badge badge-amber">Kosong</span>'
          : it.isRight
            ? '<span class="badge badge-emerald">Benar</span>'
            : '<span class="badge badge-rose">Salah</span>';
        const userAnsText = it.hasAns ? `${LETTERS[it.ans]}. ${escHtml(it.q.opsi[it.ans])}` : 'Tidak dijawab';
        const keyText = `${LETTERS[it.q.kunci]}. ${escHtml(it.q.opsi[it.q.kunci])}`;

        return `
        <article class="review-card ${it.isRight ? 'review-ok' : 'review-bad'}">
          <div class="review-card-head">
            <div>
              <strong>Soal #${it.no}</strong> • <span class="badge badge-blue">${escHtml(it.q.subtopik)}</span>
              <span class="calc-hint" style="display:inline;margin-left:6px;">${escHtml(it.q.sumber || '')}</span>
            </div>
            ${statusBadge}
          </div>
          <p class="review-stem">${escHtml(it.q.soal)}</p>
          <div class="review-answers">
            <div><strong>Jawaban Anda:</strong> ${userAnsText}</div>
            <div><strong>Kunci Jawaban:</strong> ${keyText}</div>
          </div>
          <div class="review-explain"><strong>Pembahasan:</strong> ${escHtml(it.q.pembahasan)}</div>
        </article>`;
      })
      .join('');

    const scoreFormatted = res.score100.toLocaleString('id-ID', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

    box.innerHTML = `
      <div class="card result-summary-card">
        <div class="result-top">
          <div>
            <span class="badge ${res.score100 >= 75 ? 'badge-emerald' : 'badge-amber'}">Hasil ${escHtml(PAKET_LABELS[state.paket] || 'Latihan SKB')}</span>
            <h2 style="margin:6px 0 4px;color:var(--navy);">Skor SKB: ${scoreFormatted} / 100 <span style="font-size:14px;font-weight:600;color:var(--text-muted);">(Skala BKN: ${res.score500} / 500)</span></h2>
            <p style="margin:0;color:var(--text-muted);">Benar <strong>${res.correct}</strong> • Salah <strong>${wrongCount}</strong> • Kosong <strong>${emptyCount}</strong> dari <strong>${res.total} soal</strong>${res.elapsedSeconds ? ` • Durasi <strong>${formatDuration(res.elapsedSeconds)}</strong>` : ''}</p>
          </div>
          <div class="result-actions-top">
            <button type="button" id="btn-send-to-calc" class="btn btn-bkn-save">Kirim Skor ${scoreFormatted} ke Kalkulator SKD+SKB →</button>
            <button type="button" id="btn-goto-progress" class="btn btn-outline">Lihat Grafik Progres Harian</button>
            <button type="button" id="btn-retry-skb" class="btn btn-outline">Ulangi Latihan</button>
            <button type="button" id="btn-back-study" class="btn btn-ghost">Kembali ke Bahan Belajar</button>
          </div>
        </div>
      </div>

      <div class="card" style="margin-top:14px;">
        <h3 style="margin-top:0;color:var(--navy);">Pemetaan Penguasaan per Klaster Materi FR</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Klaster Topik</th>
                <th>Benar</th>
                <th>Persentase</th>
              </tr>
            </thead>
            <tbody>${topicRows}</tbody>
          </table>
        </div>
      </div>

      <div class="card" style="margin-top:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
          <h3 style="margin:0;color:var(--navy);">Pembahasan Lengkap Soal SKB</h3>
          <div class="nav-filter-row" style="margin:0;">
            <button type="button" class="chip ${state.reviewFilter === 'ALL' ? 'active' : ''}" data-skb-rev="ALL">Semua (${res.total})</button>
            <button type="button" class="chip ${state.reviewFilter === 'SALAH' ? 'active' : ''}" data-skb-rev="SALAH">Salah / Kosong (${res.total - res.correct})</button>
            <button type="button" class="chip ${state.reviewFilter === 'BENAR' ? 'active' : ''}" data-skb-rev="BENAR">Benar (${res.correct})</button>
          </div>
        </div>
        <div class="review-list">${reviewHtml || '<p style="color:var(--text-muted);">Tidak ada soal pada filter ini.</p>'}</div>
      </div>
    `;
  }

  function buildTrendSvg(points) {
    if (!points.length) return '';
    const W = 720;
    const H = 220;
    const padL = 42;
    const padR = 18;
    const padT = 20;
    const padB = 42;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;
    const count = points.length;
    const slotW = chartW / count;
    const barW = Math.min(38, Math.max(14, slotW * 0.52));

    const yFor = (val) => padT + chartH - (Math.max(0, Math.min(100, val)) / 100) * chartH;

    const gridLines = [0, 25, 50, 75, 100]
      .map((tick) => {
        const y = yFor(tick).toFixed(1);
        return `
          <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="${tick === 75 ? '#86efac' : '#e2e8f0'}" stroke-width="1" stroke-dasharray="${tick === 0 ? '' : '4 3'}" />
          <text x="${padL - 8}" y="${Number(y) + 4}" text-anchor="end" font-size="11" fill="#64748b">${tick}</text>`;
      })
      .join('');

    const coords = points.map((pt, idx) => {
      const cx = padL + slotW * idx + slotW / 2;
      const cy = yFor(pt.val);
      return { ...pt, cx, cy };
    });

    const bars = coords
      .map((pt) => {
        const bx = (pt.cx - barW / 2).toFixed(1);
        const bh = Math.max(2, padT + chartH - pt.cy).toFixed(1);
        const fill = pt.val >= 75 ? '#059669' : pt.val >= 55 ? '#2563eb' : '#d97706';
        return `
          <rect x="${bx}" y="${pt.cy.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh}" rx="4" fill="${fill}" opacity="0.22" />
          <text x="${pt.cx.toFixed(1)}" y="${(pt.cy - 6).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#0f2c59">${pt.val.toFixed(0)}</text>
          <text x="${pt.cx.toFixed(1)}" y="${H - 18}" text-anchor="middle" font-size="10.5" fill="#475569">${escHtml(pt.label)}</text>
          <text x="${pt.cx.toFixed(1)}" y="${H - 5}" text-anchor="middle" font-size="9.5" fill="#94a3b8">${escHtml(pt.sub || '')}</text>`;
      })
      .join('');

    const polyPts = coords.map((pt) => `${pt.cx.toFixed(1)},${pt.cy.toFixed(1)}`).join(' ');
    const dots = coords
      .map((pt) => `<circle cx="${pt.cx.toFixed(1)}" cy="${pt.cy.toFixed(1)}" r="4.5" fill="#0f2c59" stroke="#ffffff" stroke-width="2"><title>${escHtml(pt.title)}</title></circle>`)
      .join('');

    return `
    <svg class="skb-prog-chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik perkembangan nilai Try Out SKB">
      ${gridLines}
      ${bars}
      ${coords.length > 1 ? `<polyline fill="none" stroke="#0f2c59" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${polyPts}" />` : ''}
      ${dots}
    </svg>`;
  }

  function renderProgressTab() {
    const panel = document.getElementById('skb-panel-progress');
    if (!panel) return;

    const allHist = loadProgressHistory();
    const filtered = allHist.filter((item) => {
      if (state.progressFilter === 'ujian') return item.mode === 'ujian';
      if (state.progressFilter === 'to_only') return item.paket && item.paket.startsWith('to');
      return true;
    });

    // Build daily summary from filtered list
    const dailyMap = {};
    for (const h of filtered) {
      const k = h.dateKey || getLocalDateKey(h.timestamp);
      if (!dailyMap[k]) dailyMap[k] = { dateKey: k, runs: [], totalSoal: 0, totalBenar: 0 };
      dailyMap[k].runs.push(h);
      dailyMap[k].totalSoal += Number(h.total) || 0;
      dailyMap[k].totalBenar += Number(h.correct) || 0;
    }
    const dailyList = Object.values(dailyMap).sort((a, b) => a.dateKey.localeCompare(b.dateKey));

    // KPI computations
    const totalRuns = filtered.length;
    const avg100 = totalRuns ? filtered.reduce((s, r) => s + Number(r.score100 || 0), 0) / totalRuns : 0;
    const avg500 = Math.round((avg100 / 100) * 500);
    const bestRun = totalRuns
      ? filtered.reduce((best, r) => (Number(r.score100) > Number(best.score100) ? r : best), filtered[0])
      : null;

    let trendText = 'Belum ada tren';
    let trendSub = 'Selesaikan minimal 2 sesi';
    if (totalRuns >= 2) {
      const firstScore = Number(filtered[0].score100 || 0);
      const lastScore = Number(filtered[filtered.length - 1].score100 || 0);
      const delta = lastScore - firstScore;
      const sign = delta > 0 ? '+' : '';
      trendText = `${sign}${delta.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} poin`;
      trendSub = delta >= 0 ? 'Dibanding percobaan pertama ↑' : 'Dibanding percobaan pertama ↓';
    } else if (totalRuns === 1) {
      trendText = `${Number(filtered[0].score100).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`;
      trendSub = 'Sesi pertama tercatat';
    }

    // Topic cumulative mastery
    const topicAcc = {};
    for (const h of filtered) {
      for (const tp of h.perTopic || []) {
        if (!topicAcc[tp.nama]) topicAcc[tp.nama] = { nama: tp.nama, benar: 0, total: 0 };
        topicAcc[tp.nama].benar += Number(tp.benar) || 0;
        topicAcc[tp.nama].total += Number(tp.total) || 0;
      }
    }
    const topicStats = Object.values(topicAcc).sort((a, b) => {
      const pa = a.total ? a.benar / a.total : 0;
      const pb = b.total ? b.benar / b.total : 0;
      return pa - pb;
    });

    // TO 1..TO 4 completion summary
    const toCardsHtml = TO_META.map((meta) => {
      const runs = allHist.filter((h) => h.paket === meta.id);
      const best = runs.length ? Math.max(...runs.map((r) => Number(r.score100) || 0)) : null;
      const last = runs.length ? runs[runs.length - 1] : null;
      return `
      <div class="skb-to-card">
        <div class="skb-to-card-top">
          <span class="skb-to-card-title">${escHtml(meta.label)}</span>
          ${
            best === null
              ? '<span class="badge badge-blue">Belum Dicoba</span>'
              : `<span class="badge ${best >= 75 ? 'badge-emerald' : 'badge-amber'}">Terbaik ${best.toLocaleString('id-ID', {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1
                })}</span>`
          }
        </div>
        <div class="skb-to-card-sub">${escHtml(meta.sub)}</div>
        <div class="skb-to-card-meta">${
          last ? `${runs.length}× selesai • Terakhir ${formatDateShort(last.dateKey)}` : 'Belum ada riwayat nilai'
        }</div>
        <div style="margin-top:6px;">
          <button type="button" class="btn btn-outline" style="padding:4px 10px;font-size:12px;" data-start-to="${meta.id}">
            ${runs.length ? 'Ulangi Try Out →' : 'Kerjakan Try Out →'}
          </button>
        </div>
      </div>`;
    }).join('');

    // Chart data points
    const chartPoints =
      state.chartMode === 'daily'
        ? dailyList.slice(-14).map((d) => {
            const dayAvg = d.runs.reduce((s, r) => s + Number(r.score100 || 0), 0) / d.runs.length;
            const dShort = formatDateShort(d.dateKey).replace(/\s\d{4}$/, '');
            return {
              val: Math.round(dayAvg * 10) / 10,
              label: dShort,
              sub: `${d.runs.length} sesi`,
              title: `${formatDateDay(d.dateKey)}: rata-rata ${dayAvg.toFixed(1)} (${d.runs.length} sesi)`
            };
          })
        : filtered.slice(-14).map((r, idx) => ({
            val: Math.round(Number(r.score100 || 0) * 10) / 10,
            label: `#${Math.max(1, filtered.length - Math.min(14, filtered.length) + idx + 1)}`,
            sub: (r.paket || '').toUpperCase(),
            title: `${r.paketLabel} (${formatDateShort(r.dateKey)}): ${Number(r.score100).toFixed(1)}/100`
          }));

    const dailyRowsHtml = [...dailyList]
      .reverse()
      .map((d, idx) => {
        const avg = d.runs.reduce((s, r) => s + Number(r.score100 || 0), 0) / d.runs.length;
        const maxDay = Math.max(...d.runs.map((r) => Number(r.score100 || 0)));
        const badgeCls = avg >= 75 ? 'badge-emerald' : avg >= 55 ? 'badge-blue' : 'badge-amber';
        return `
        <tr>
          <td><strong>${escHtml(formatDateDay(d.dateKey))}</strong></td>
          <td>${d.runs.length} sesi</td>
          <td>${d.totalBenar} / ${d.totalSoal} soal</td>
          <td><span class="badge ${badgeCls}">${avg.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</span></td>
          <td><strong>${maxDay.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</strong></td>
        </tr>`;
      })
      .join('');

    const sessionRowsHtml = [...filtered]
      .reverse()
      .map((r) => {
        const sc = Number(r.score100 || 0);
        const cls = sc >= 75 ? 'badge-emerald' : sc >= 55 ? 'badge-blue' : 'badge-amber';
        const timeStr = r.timestamp
          ? new Date(r.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
          : '-';
        return `
        <tr>
          <td><strong>${escHtml(formatDateShort(r.dateKey))}</strong> <span class="calc-hint" style="display:inline;">${escHtml(timeStr)}</span></td>
          <td>${escHtml(r.paketLabel || r.paket)}</td>
          <td><span class="badge badge-blue">${r.mode === 'ujian' ? 'CAT Timer' : 'Belajar'}</span></td>
          <td>${r.correct} / ${r.total}</td>
          <td><span class="badge ${cls}">${sc.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</span> <span class="calc-hint" style="display:inline;">(${r.score500 || Math.round(sc * 5)}/500)</span></td>
          <td><button type="button" class="btn btn-ghost" style="padding:3px 8px;font-size:11.5px;color:#b91c1c;" data-del-hist="${escHtml(r.id)}">Hapus</button></td>
        </tr>`;
      })
      .join('');

    const topicCardsHtml = topicStats
      .map((tp) => {
        const pct = tp.total ? Math.round((tp.benar / tp.total) * 100) : 0;
        const barColor = pct >= 75 ? '#059669' : pct >= 55 ? '#2563eb' : '#d97706';
        return `
        <div class="skb-prog-topic-card">
          <div class="skb-prog-topic-head">
            <span>${escHtml(tp.nama)}</span>
            <span class="badge ${pct >= 75 ? 'badge-emerald' : pct >= 55 ? 'badge-blue' : 'badge-amber'}">${pct}%</span>
          </div>
          <div class="skb-prog-bar-track">
            <div class="skb-prog-bar-fill" style="width:${pct}%;background:${barColor};"></div>
          </div>
          <div class="skb-prog-topic-foot">
            <span>${tp.benar} benar dari ${tp.total} soal dikerjakan</span>
            <button type="button" class="btn btn-ghost" style="padding:2px 6px;font-size:11.5px;" data-prog-topic="${escHtml(tp.nama)}">Latih Topik →</button>
          </div>
        </div>`;
      })
      .join('');

    panel.innerHTML = `
      <div class="panel-box" style="margin-bottom:14px;">
        <div class="panel-title-bar panel-title-bar-light">
          <span class="step-heading">Dasbor Progres Harian &amp; Riwayat Try Out SKB</span>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <select id="select-prog-filter" class="select-input" style="width:auto;padding:5px 10px;font-size:12.5px;" aria-label="Filter riwayat sesi">
              <option value="ALL" ${state.progressFilter === 'ALL' ? 'selected' : ''}>Semua Mode (${allHist.length})</option>
              <option value="to_only" ${state.progressFilter === 'to_only' ? 'selected' : ''}>Khusus Paket Try Out 1–4</option>
              <option value="ujian" ${state.progressFilter === 'ujian' ? 'selected' : ''}>Khusus Simulasi CAT Timer</option>
            </select>
            ${
              allHist.length
                ? `<button type="button" id="btn-reset-prog-history" class="btn btn-ghost" style="padding:5px 10px;font-size:12px;color:#b91c1c;">${
                    state.confirmResetHistory ? 'Klik Lagi untuk Hapus Semua' : 'Reset Riwayat'
                  }</button>`
                : ''
            }
          </div>
        </div>
        <div class="panel-body">
          <div class="skb-prog-kpi-grid">
            <div class="skb-prog-kpi">
              <div class="skb-prog-kpi-label">Total Sesi Selesai</div>
              <div class="skb-prog-kpi-val">${totalRuns} Sesi</div>
              <div class="skb-prog-kpi-sub">${dailyList.length} hari aktif berlatih</div>
            </div>
            <div class="skb-prog-kpi">
              <div class="skb-prog-kpi-label">Rata-rata Nilai SKB</div>
              <div class="skb-prog-kpi-val">${avg100.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</div>
              <div class="skb-prog-kpi-sub">Setara skala BKN ${avg500} / 500</div>
            </div>
            <div class="skb-prog-kpi">
              <div class="skb-prog-kpi-label">Nilai Tertinggi</div>
              <div class="skb-prog-kpi-val">${
                bestRun ? Number(bestRun.score100).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : '-'
              }</div>
              <div class="skb-prog-kpi-sub">${bestRun ? escHtml(bestRun.paketLabel || bestRun.paket) : 'Belum ada data'}</div>
            </div>
            <div class="skb-prog-kpi">
              <div class="skb-prog-kpi-label">Tren Kemajuan</div>
              <div class="skb-prog-kpi-val" style="font-size:19px;">${escHtml(trendText)}</div>
              <div class="skb-prog-kpi-sub">${escHtml(trendSub)}</div>
            </div>
          </div>

          <h3 style="margin:4px 0 8px;font-size:14.5px;color:var(--navy);">Status Penyelesaian 4 Paket Try Out Harian</h3>
          <div class="skb-to-cards-grid">${toCardsHtml}</div>
        </div>
      </div>

      ${
        totalRuns === 0
          ? `<div class="panel-box">
              <div class="panel-body" style="text-align:center;padding:28px 18px;">
                <h3 style="margin:0 0 6px;color:var(--navy);">Belum Ada Riwayat Try Out yang Tersimpan</h3>
                <p style="margin:0 0 14px;color:var(--text-muted);font-size:13.5px;">Kerjakan minimal 1 paket Try Out (misalnya Try Out 1 — 50 soal) lalu tekan <strong>Selesai &amp; Hitung Nilai</strong> untuk mulai memantau grafik perkembangan nilaimu setiap hari.</p>
                <button type="button" class="btn btn-bkn-save" data-start-to="to1">Mulai Try Out 1 Sekarang →</button>
              </div>
            </div>`
          : `<div class="panel-box" style="margin-bottom:14px;">
              <div class="panel-title-bar panel-title-bar-light">
                <span class="step-heading">Grafik Perkembangan Nilai SKB</span>
                <div class="nav-filter-row" style="margin:0;">
                  <button type="button" class="chip ${state.chartMode === 'daily' ? 'active' : ''}" data-chart-mode="daily">Rata-rata per Hari</button>
                  <button type="button" class="chip ${state.chartMode === 'session' ? 'active' : ''}" data-chart-mode="session">Per Sesi (${Math.min(14, filtered.length)})</button>
                </div>
              </div>
              <div class="panel-body">
                <div class="skb-prog-chart-wrap">${buildTrendSvg(chartPoints)}</div>
                <p class="calc-hint" style="margin-top:8px;">Garis hijau putus-putus menandai target aman <strong>75,0</strong> (setara 375/500 pada skala CAT SKB).</p>
              </div>
            </div>

            <div class="panel-box" style="margin-bottom:14px;">
              <div class="panel-title-bar panel-title-bar-light">
                <span class="step-heading">Penguasaan Akumulatif 6 Klaster Topik (Terlemah → Terkuat)</span>
              </div>
              <div class="panel-body">
                <div class="skb-prog-topic-list">${topicCardsHtml || '<p class="calc-hint">Belum ada data klaster topik.</p>'}</div>
              </div>
            </div>

            <div class="panel-box" style="margin-bottom:14px;">
              <div class="panel-title-bar panel-title-bar-light">
                <span class="step-heading">Rekap Latihan per Hari</span>
              </div>
              <div class="panel-body">
                <div class="table-wrap">
                  <table class="data-table skb-mini-table">
                    <thead>
                      <tr>
                        <th>Tanggal</th>
                        <th>Jumlah Sesi</th>
                        <th>Akumulasi Benar</th>
                        <th>Rata-rata Nilai</th>
                        <th>Nilai Tertinggi</th>
                      </tr>
                    </thead>
                    <tbody>${dailyRowsHtml}</tbody>
                  </table>
                </div>
              </div>
            </div>

            <div class="panel-box">
              <div class="panel-title-bar panel-title-bar-light">
                <span class="step-heading">Riwayat Sesi Try Out &amp; Latihan</span>
              </div>
              <div class="panel-body">
                <div class="table-wrap">
                  <table class="data-table skb-mini-table">
                    <thead>
                      <tr>
                        <th>Waktu</th>
                        <th>Paket</th>
                        <th>Mode</th>
                        <th>Benar</th>
                        <th>Skor (Skala 500)</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>${sessionRowsHtml}</tbody>
                  </table>
                </div>
              </div>
            </div>`
      }
    `;
  }

  function sendScoreToCalculator(score100) {
    const cleanScore = Math.round(Number(score100) * 100) / 100;
    try {
      const raw = localStorage.getItem(STORAGE_CALC);
      const calcState = raw ? JSON.parse(raw) : {};
      if (!Array.isArray(calcState.skbComponents) || !calcState.skbComponents.length) {
        calcState.skbPreset = 'cat100';
        calcState.skbComponents = [{ nama: 'SKB CAT BKN (Analis SDMA)', nilai: cleanScore, bobot: 100 }];
      } else {
        calcState.skbComponents[0].nilai = cleanScore;
      }
      localStorage.setItem(STORAGE_CALC, JSON.stringify(calcState));
    } catch {
      // ignore
    }
    window.location.href = 'kalkulator.html';
  }

  function bindEvents() {
    document.querySelectorAll('[data-skb-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.skbTab));
    });

    const gotoTop = document.getElementById('btn-goto-quiz-top');
    if (gotoTop) gotoTop.addEventListener('click', () => switchTab('quiz'));
    const gotoBot = document.getElementById('btn-goto-quiz-bottom');
    if (gotoBot) gotoBot.addEventListener('click', () => switchTab('quiz'));

    document.querySelectorAll('[data-study-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = btn.dataset.studyTool;
        state.activeStudyId = state.activeStudyId === picked ? null : picked;
        state.detailView = 'materi';
        renderRegMenuGrid();
        renderStudyDetailPanel();
        if (state.activeStudyId) {
          const panel = document.getElementById('skb-study-detail-panel');
          if (panel && panel.scrollIntoView) {
            panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }
      });
    });

    const toggleSettingsBtn = document.getElementById('btn-toggle-skb-settings');
    const advDrawer = document.getElementById('skb-advanced-setup');
    if (toggleSettingsBtn && advDrawer) {
      toggleSettingsBtn.addEventListener('click', () => {
        state.settingsOpen = !state.settingsOpen;
        advDrawer.classList.toggle('hidden', !state.settingsOpen);
        toggleSettingsBtn.setAttribute('aria-expanded', String(state.settingsOpen));
        toggleSettingsBtn.textContent = state.settingsOpen ? 'Pengaturan ▴' : 'Pengaturan ▾';
      });
    }

    document.getElementById('input-study-search').addEventListener('input', (e) => {
      state.studyQuery = e.target.value;
      renderRegMenuGrid();
    });

    document.getElementById('skb-reg-menu-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-study-id]');
      if (!btn) return;
      const picked = btn.dataset.studyId;
      state.activeStudyId = state.activeStudyId === picked ? null : picked;
      state.detailView = 'materi';
      renderRegMenuGrid();
      renderStudyDetailPanel();
      if (state.activeStudyId) {
        const panel = document.getElementById('skb-study-detail-panel');
        if (panel && panel.scrollIntoView) {
          panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    });

    document.getElementById('skb-study-detail-panel').addEventListener('click', (e) => {
      const viewBtn = e.target.closest('[data-detail-view]');
      if (viewBtn) {
        state.detailView = viewBtn.dataset.detailView;
        renderStudyDetailPanel();
        return;
      }
      if (e.target.id === 'btn-close-study-detail') {
        state.activeStudyId = null;
        renderRegMenuGrid();
        renderStudyDetailPanel();
        return;
      }
      if (e.target.id === 'btn-toggle-inline-all') {
        const m = STUDY && STUDY.modul.find((item) => item.id === state.activeStudyId);
        if (m) {
          state.inlineExpanded[m.id] = !state.inlineExpanded[m.id];
          renderInlineModuleQuestions(m);
        }
        return;
      }
      if (e.target.id === 'btn-reset-inline-quiz') {
        const m = STUDY && STUDY.modul.find((item) => item.id === state.activeStudyId);
        if (m && Array.isArray(m.sampleQuestionIds)) {
          m.sampleQuestionIds.forEach((qid) => delete state.inlineAnswers[qid]);
          renderInlineModuleQuestions(m);
        }
        return;
      }
      const inlineBtn = e.target.closest('[data-inline-qid]');
      if (inlineBtn) {
        const qid = inlineBtn.dataset.inlineQid;
        const optIdx = Number(inlineBtn.dataset.inlineOpt);
        state.inlineAnswers[qid] = optIdx;
        const m = STUDY && STUDY.modul.find((item) => item.id === state.activeStudyId);
        if (m) renderInlineModuleQuestions(m);
        return;
      }
      const topicBtn = e.target.closest('[data-practice-topic]');
      if (topicBtn) {
        const paketEl = document.getElementById('select-skb-paket');
        if (paketEl) paketEl.value = 'ALL';
        document.getElementById('select-skb-topic').value = topicBtn.dataset.practiceTopic;
        switchTab('quiz');
        startQuizSession();
        return;
      }
      const chip = e.target.closest('[data-glos-cat]');
      if (chip) {
        state.glossaryCat = chip.dataset.glosCat;
        document.querySelectorAll('[data-glos-cat]').forEach((b) => b.classList.toggle('active', b === chip));
        renderGlossarySection();
      }
    });

    document.getElementById('skb-study-detail-panel').addEventListener('input', (e) => {
      if (e.target.id === 'input-glossary-search') {
        state.glossaryQuery = e.target.value;
        renderGlossarySection();
      }
    });

    document.getElementById('btn-start-skb-quiz').addEventListener('click', startQuizSession);
    const paketSel = document.getElementById('select-skb-paket');
    if (paketSel) paketSel.addEventListener('change', startQuizSession);
    document.getElementById('select-skb-topic').addEventListener('change', startQuizSession);
    document.getElementById('select-skb-quiz-mode').addEventListener('change', startQuizSession);
    const disCheck = document.getElementById('check-skb-disabilitas');
    if (disCheck) disCheck.addEventListener('change', startQuizSession);

    document.querySelectorAll('[data-skb-font]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.fontSize = btn.dataset.skbFont;
        document.querySelectorAll('[data-skb-font]').forEach((b) => b.classList.toggle('active', b === btn));
        renderCurrentQuizQuestion();
      });
    });

    document.getElementById('skb-q-options').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-skb-opt]');
      if (!btn || !state.quizIds.length) return;
      const qid = state.quizIds[state.currentIndex];
      state.answers[qid] = Number(btn.dataset.skbOpt);
      renderCurrentQuizQuestion();
      renderQuizNavigator();
    });

    document.getElementById('skb-question-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-skb-jump]');
      if (!btn) return;
      state.currentIndex = Number(btn.dataset.skbJump);
      renderCurrentQuizQuestion();
      renderQuizNavigator();
    });

    document.getElementById('btn-skb-prev').addEventListener('click', () => {
      if (state.currentIndex > 0) {
        state.currentIndex -= 1;
        renderCurrentQuizQuestion();
        renderQuizNavigator();
      }
    });

    document.getElementById('btn-skb-next').addEventListener('click', () => {
      if (state.currentIndex < state.quizIds.length - 1) {
        state.currentIndex += 1;
        renderCurrentQuizQuestion();
        renderQuizNavigator();
      }
    });

    document.getElementById('btn-skb-clear').addEventListener('click', () => {
      const qid = state.quizIds[state.currentIndex];
      delete state.answers[qid];
      renderCurrentQuizQuestion();
      renderQuizNavigator();
    });

    document.getElementById('btn-skb-explain').addEventListener('click', () => {
      const qid = state.quizIds[state.currentIndex];
      state.showExplain[qid] = !state.showExplain[qid];
      renderCurrentQuizQuestion();
    });

    document.getElementById('btn-skb-finish').addEventListener('click', () => finishSkbQuiz(false));

    const toGrid = document.getElementById('skb-to-cards-grid');
    if (toGrid) {
      toGrid.addEventListener('click', (e) => {
        const cardBtn = e.target.closest('[data-pick-to]');
        if (!cardBtn) return;
        const picked = cardBtn.dataset.pickTo;
        const paketEl = document.getElementById('select-skb-paket');
        if (paketEl) paketEl.value = picked;
        document.getElementById('select-skb-topic').value = 'ALL';
        startQuizSession();
      });
    }

    document.getElementById('skb-result-stage').addEventListener('click', (e) => {
      if (e.target.id === 'btn-retry-skb') {
        startQuizSession();
      } else if (e.target.id === 'btn-back-study') {
        switchTab('study');
      } else if (e.target.id === 'btn-goto-progress') {
        switchTab('progress');
      } else if (e.target.id === 'btn-send-to-calc' && state.lastResult) {
        sendScoreToCalculator(state.lastResult.score100);
      } else {
        const revBtn = e.target.closest('[data-skb-rev]');
        if (revBtn) {
          state.reviewFilter = revBtn.dataset.skbRev;
          renderSkbResult();
        }
      }
    });

    const progPanel = document.getElementById('skb-panel-progress');
    if (progPanel) {
      progPanel.addEventListener('click', (e) => {
        const modeBtn = e.target.closest('[data-chart-mode]');
        if (modeBtn) {
          state.chartMode = modeBtn.dataset.chartMode;
          renderProgressTab();
          return;
        }
        const delBtn = e.target.closest('[data-del-hist]');
        if (delBtn) {
          deleteHistoryEntry(delBtn.dataset.delHist);
          return;
        }
        const startToBtn = e.target.closest('[data-start-to]');
        if (startToBtn) {
          const toId = startToBtn.dataset.startTo;
          const paketEl = document.getElementById('select-skb-paket');
          if (paketEl) paketEl.value = toId;
          document.getElementById('select-skb-topic').value = 'ALL';
          switchTab('quiz');
          startQuizSession();
          return;
        }
        const progTopicBtn = e.target.closest('[data-prog-topic]');
        if (progTopicBtn) {
          const paketEl = document.getElementById('select-skb-paket');
          if (paketEl) paketEl.value = 'ALL';
          document.getElementById('select-skb-topic').value = progTopicBtn.dataset.progTopic;
          switchTab('quiz');
          startQuizSession();
          return;
        }
        if (e.target.id === 'btn-reset-prog-history') {
          if (!state.confirmResetHistory) {
            state.confirmResetHistory = true;
            renderProgressTab();
          } else {
            state.confirmResetHistory = false;
            saveProgressHistory([]);
            renderToQuickCards();
            renderProgressTab();
          }
        }
      });

      progPanel.addEventListener('change', (e) => {
        if (e.target.id === 'select-prog-filter') {
          state.progressFilter = e.target.value;
          state.confirmResetHistory = false;
          renderProgressTab();
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if (state.activeTab !== 'quiz' || state.finished || !state.quizIds.length) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

      const idx = LETTERS.indexOf(e.key.toUpperCase());
      if (idx >= 0) {
        const qid = state.quizIds[state.currentIndex];
        state.answers[qid] = idx;
        renderCurrentQuizQuestion();
        renderQuizNavigator();
      } else if (e.key === 'ArrowRight') {
        document.getElementById('btn-skb-next').click();
      } else if (e.key === 'ArrowLeft') {
        document.getElementById('btn-skb-prev').click();
      }
    });
  }

  function init() {
    loadLastScoreChip();
    updateProgressCounters();
    renderToQuickCards();
    renderStudySection();
    bindEvents();
    const params = new URLSearchParams(window.location.search);
    if (params.get('tab') === 'quiz') {
      switchTab('quiz');
    } else if (params.get('tab') === 'progress') {
      switchTab('progress');
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
