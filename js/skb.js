(function () {
  const appNs = window.SKDApp || {};
  const STUDY = appNs.SKB_SDMA_STUDY;
  const QUESTIONS = appNs.DATA_SKB_SDMA || [];
  const STORAGE_SKB_LAST = 'skd2026_skb_sdma_last_v1';
  const STORAGE_CALC = 'skd2026_calc_state_v1';
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];

  const state = {
    activeTab: 'study',
    activeStudyId: null,
    inlineAnswers: {},
    inlineExpanded: {},
    studyQuery: '',
    glossaryQuery: '',
    glossaryCat: 'ALL',
    paket: 'paket1',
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
    remainingSeconds: 0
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

  function switchTab(tabName) {
    state.activeTab = tabName;
    document.getElementById('btn-tab-study').classList.toggle('active', tabName === 'study');
    document.getElementById('btn-tab-quiz').classList.toggle('active', tabName === 'quiz');
    document.getElementById('btn-tab-study').setAttribute('aria-selected', String(tabName === 'study'));
    document.getElementById('btn-tab-quiz').setAttribute('aria-selected', String(tabName === 'quiz'));

    document.getElementById('skb-panel-study').classList.toggle('hidden', tabName !== 'study');
    document.getElementById('skb-panel-quiz').classList.toggle('hidden', tabName !== 'quiz');

    if (tabName !== 'quiz') {
      stopSkbTimer();
    } else if (!state.quizIds.length) {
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

    const showCheat =
      !q || STUDY.cheatSheetAngka.some((r) => `${r.item} ${r.nilai}`.toLowerCase().includes(q)) || 'cheat-sheet angka wajib hafal'.includes(q);
    const showGlos =
      !q ||
      STUDY.glosarium.some((g) => `${g.singkatan} ${g.kepanjangan} ${g.keterangan}`.toLowerCase().includes(q)) ||
      'kamus singkatan glosarium istilah'.includes(q);

    const grid = document.getElementById('skb-reg-menu-grid');
    const cards = regs.map((m) => {
      const isActive = state.activeStudyId === m.id;
      const sampleCount = Array.isArray(m.sampleQuestionIds) ? m.sampleQuestionIds.length : 0;
      const idleLabel = sampleCount ? `Baca + ${sampleCount} Soal ▼` : 'Baca Materi ▼';
      return `
      <button type="button" class="skb-reg-menu-btn ${isActive ? 'active' : ''}" data-study-id="${escHtml(m.id)}" aria-expanded="${String(isActive)}">
        <div class="skb-reg-menu-top">
          <span class="badge ${isActive ? 'badge-emerald' : 'badge-blue'}">${escHtml(m.nomorReg)}</span>
          <span class="skb-reg-menu-state">${isActive ? 'Terbuka ▲' : idleLabel}</span>
        </div>
        <h3 class="skb-reg-menu-title">${escHtml(m.judul)}</h3>
        <p class="skb-reg-menu-sub">${escHtml(m.subLabel)}</p>
      </button>`;
    });

    if (showCheat) {
      const isActive = state.activeStudyId === 'cheatsheet';
      cards.push(`
      <button type="button" class="skb-reg-menu-btn skb-reg-menu-tool ${isActive ? 'active' : ''}" data-study-id="cheatsheet" aria-expanded="${String(isActive)}">
        <div class="skb-reg-menu-top">
          <span class="badge badge-amber">Rangkuman Cepat</span>
          <span class="skb-reg-menu-state">${isActive ? 'Terbuka ▲' : 'Buka Tabel ▼'}</span>
        </div>
        <h3 class="skb-reg-menu-title">Cheat-Sheet Angka Wajib Hafal</h3>
        <p class="skb-reg-menu-sub">10 batas angka resmi yang paling sering diuji di FR SKB</p>
      </button>`);
    }

    if (showGlos) {
      const isActive = state.activeStudyId === 'glosarium';
      cards.push(`
      <button type="button" class="skb-reg-menu-btn skb-reg-menu-tool ${isActive ? 'active' : ''}" data-study-id="glosarium" aria-expanded="${String(isActive)}">
        <div class="skb-reg-menu-top">
          <span class="badge badge-indigo">Kamus Istilah</span>
          <span class="skb-reg-menu-state">${isActive ? 'Terbuka ▲' : 'Buka Kamus ▼'}</span>
        </div>
        <h3 class="skb-reg-menu-title">Kamus Singkatan Kepegawaian</h3>
        <p class="skb-reg-menu-sub">Penjabaran ${STUDY.glosarium.length} singkatan (JPT, NSPK, PDHTAPS, CLTN, PyB, FES, dll.)</p>
      </button>`);
    }

    if (!cards.length) {
      grid.innerHTML = `<div class="card" style="grid-column:1/-1;"><p style="margin:0;color:var(--text-muted);">Tidak ditemukan peraturan atau istilah yang cocok dengan kata kunci "<strong>${escHtml(state.studyQuery)}</strong>".</p></div>`;
      return;
    }

    grid.innerHTML = cards.join('');
  }

  function formatPoinKunci(text) {
    const str = String(text || '');
    const colonIdx = str.indexOf(':');
    if (colonIdx > 0 && colonIdx <= 96) {
      return `<strong>${escHtml(str.slice(0, colonIdx + 1))}</strong>${escHtml(str.slice(colonIdx + 1))}`;
    }
    return escHtml(str);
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

    panel.innerHTML = `
      <div class="panel-title-bar">
        <div>
          <span class="step-heading">${escHtml(m.nomorReg)}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          ${m.quizTopic ? `<button type="button" class="btn btn-bkn-save btn-sm-action" data-practice-topic="${escHtml(m.quizTopic)}">Latihan Soal Topik Ini →</button>` : ''}
          <button type="button" class="btn btn-ghost btn-sm-action" id="btn-close-study-detail">× Tutup Bacaan</button>
        </div>
      </div>
      <div class="panel-body">
        <h2 class="skb-detail-title">${escHtml(m.judul)}</h2>
        <p class="skb-mod-desc">${escHtml(m.ringkasan)}</p>
        <ul class="skb-mod-list">
          ${m.poinKunci.map((p) => `<li>${formatPoinKunci(p)}</li>`).join('')}
        </ul>
        ${renderEmbeddedTableHtml(m.tableType)}
        <div class="skb-fr-callout">
          <strong>Fokus &amp; Jebakan FR:</strong> ${escHtml(m.catatanFr)}
        </div>
        <div id="skb-inline-quiz-container"></div>
      </div>
    `;
    renderInlineModuleQuestions(m);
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

  function startQuizSession() {
    const paketEl = document.getElementById('select-skb-paket');
    const paketVal = paketEl ? paketEl.value : 'paket1';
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

    let pool = QUESTIONS.filter((q) => {
      const pkgOk = paketVal === 'ALL' || q.paket === paketVal;
      const topOk = topicVal === 'ALL' || q.subtopik === topicVal;
      return pkgOk && topOk;
    });
    if (doShuffle) pool = shuffleArray(pool);
    state.quizIds = pool.map((q) => q.id);

    document.getElementById('skb-quiz-count-badge').textContent = `${state.quizIds.length} Soal Aktif`;
    document.getElementById('skb-result-stage').classList.add('hidden');
    document.getElementById('skb-exam-stage').classList.remove('hidden');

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
    saveLastScore(score100, correct, total);

    state.finished = true;
    state.lastResult = { score100, correct, answered, total, perTopic: Object.values(perTopic), items };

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
            <span class="badge ${res.score100 >= 75 ? 'badge-emerald' : 'badge-amber'}">Hasil Latihan SKB Analis SDM Aparatur</span>
            <h2 style="margin:6px 0 4px;color:var(--navy);">Skor SKB: ${scoreFormatted} / 100</h2>
            <p style="margin:0;color:var(--text-muted);">Benar <strong>${res.correct}</strong> • Salah <strong>${wrongCount}</strong> • Kosong <strong>${emptyCount}</strong> dari <strong>${res.total} soal</strong></p>
          </div>
          <div class="result-actions-top">
            <button type="button" id="btn-send-to-calc" class="btn btn-bkn-save">Kirim Skor ${scoreFormatted} ke Kalkulator SKD+SKB →</button>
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

    document.getElementById('btn-goto-quiz-top').addEventListener('click', () => switchTab('quiz'));
    document.getElementById('btn-goto-quiz-bottom').addEventListener('click', () => switchTab('quiz'));

    document.getElementById('input-study-search').addEventListener('input', (e) => {
      state.studyQuery = e.target.value;
      renderRegMenuGrid();
    });

    document.getElementById('skb-reg-menu-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-study-id]');
      if (!btn) return;
      const picked = btn.dataset.studyId;
      state.activeStudyId = state.activeStudyId === picked ? null : picked;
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

    document.getElementById('skb-result-stage').addEventListener('click', (e) => {
      if (e.target.id === 'btn-retry-skb') {
        startQuizSession();
      } else if (e.target.id === 'btn-back-study') {
        switchTab('study');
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
    renderStudySection();
    bindEvents();
    const params = new URLSearchParams(window.location.search);
    if (params.get('tab') === 'quiz') {
      switchTab('quiz');
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
