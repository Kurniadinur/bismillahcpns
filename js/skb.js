(function () {
  const appNs = window.SKDApp || {};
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
    paket: 'to1',
    topic: 'ALL',
    shuffle: false,
    disabilitas: false,
    fontSize: 'md',
    quizIds: [],
    currentIndex: 0,
    answers: {},
    finished: false,
    reviewFilter: 'ALL',
    lastResult: null,
    timerId: null,
    remainingSeconds: 0,
    startedAtMs: 0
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
    pill.textContent = formatDuration(state.remainingSeconds);
    pill.className = state.remainingSeconds <= 300 ? 'skb-timer-badge skb-timer-warn' : 'skb-timer-badge skb-timer-active';
  }

  function startSkbTimer() {
    stopSkbTimer();
    const baseMins = state.disabilitas ? 120 : 90;
    const mins = Math.max(5, Math.round((state.quizIds.length / 100) * baseMins));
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

  function recordAttempt(entry) {
    try {
      const hist = loadProgressHistory();
      hist.push(entry);
      localStorage.setItem(STORAGE_SKB_HISTORY, JSON.stringify(hist.slice(-200)));
    } catch {
      // ignore
    }
    updateSessionChip();
  }

  function updateSessionChip() {
    const el = document.getElementById('skb-sessions-chip');
    if (el) el.textContent = String(loadProgressHistory().length);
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

  function renderToQuickCards() {
    const grid = document.getElementById('skb-to-cards-grid');
    if (!grid) return;
    const hist = loadProgressHistory();

    grid.innerHTML = TO_META.map((meta) => {
      const runs = hist.filter((h) => h.paket === meta.id);
      const best = runs.length ? Math.max(...runs.map((r) => Number(r.score100) || 0)) : null;
      const last = runs.length ? runs[runs.length - 1] : null;
      const isActive = state.paket === meta.id;
      const badgeHtml =
        best === null
          ? '<span class="badge badge-blue">Belum</span>'
          : `<span class="badge ${best >= 75 ? 'badge-emerald' : 'badge-amber'}">Terbaik ${best.toLocaleString('id-ID', {
              minimumFractionDigits: 0,
              maximumFractionDigits: 1
            })}</span>`;
      const metaText = last
        ? `${runs.length}× dicoba • Terakhir ${formatDateShort(last.dateKey)}`
        : 'Siap dikerjakan hari ini';

      return `
      <button type="button" class="skb-to-card ${isActive ? 'active' : ''}" data-pick-to="${meta.id}" role="listitem">
        <div class="skb-to-card-top">
          <span class="skb-to-card-title">${escHtml(meta.label)}</span>
          ${badgeHtml}
        </div>
        <div class="skb-to-card-sub">${escHtml(meta.sub)}</div>
        <div class="skb-to-card-meta">${escHtml(metaText)}</div>
      </button>`;
    }).join('');
  }

  function startQuizSession() {
    const paketEl = document.getElementById('select-skb-paket');
    const paketVal = paketEl ? paketEl.value : 'to1';
    const topicVal = document.getElementById('select-skb-topic').value;
    const doShuffle = document.getElementById('check-skb-shuffle').checked;
    const disEl = document.getElementById('check-skb-disabilitas');
    const isDisab = !!(disEl && disEl.checked);

    state.paket = paketVal;
    state.topic = topicVal;
    state.shuffle = doShuffle;
    state.disabilitas = isDisab;
    state.answers = {};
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
    document.getElementById('skb-q-source').textContent = q.sumber || 'Simulasi CAT SKB';
    document.getElementById('skb-q-text').textContent = q.soal;

    const qBody = document.getElementById('skb-question-body');
    qBody.classList.remove('font-sm', 'font-md', 'font-lg');
    qBody.classList.add(`font-${state.fontSize}`);

    const userChoice = state.answers[q.id];
    document.getElementById('skb-q-options').innerHTML = q.opsi
      .map((optText, idx) => {
        const isSelected = userChoice === idx;
        return `
        <button type="button" class="option-item ${isSelected ? 'selected' : ''}" data-skb-opt="${idx}">
          <span class="opt-radio"></span>
          <span class="opt-letter">${LETTERS[idx]}.</span>
          <span class="opt-text">${escHtml(optText)}</span>
        </button>`;
      })
      .join('');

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
      mode: 'ujian',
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
            <span class="badge ${res.score100 >= 75 ? 'badge-emerald' : 'badge-amber'}">Hasil ${escHtml(PAKET_LABELS[state.paket] || 'Ujian SKB')}</span>
            <h2 style="margin:6px 0 4px;color:var(--navy);">Skor SKB: ${scoreFormatted} / 100 <span style="font-size:14px;font-weight:600;color:var(--text-muted);">(Skala BKN: ${res.score500} / 500)</span></h2>
            <p style="margin:0;color:var(--text-muted);">Benar <strong>${res.correct}</strong> • Salah <strong>${wrongCount}</strong> • Kosong <strong>${emptyCount}</strong> dari <strong>${res.total} soal</strong>${res.elapsedSeconds ? ` • Durasi <strong>${formatDuration(res.elapsedSeconds)}</strong>` : ''}</p>
          </div>
          <div class="result-actions-top">
            <button type="button" id="btn-send-to-calc" class="btn btn-bkn-save">Kirim Skor ${scoreFormatted} ke Kalkulator →</button>
            <a href="progres.html?tab=skb" class="btn btn-outline">Lihat Progres &amp; Grafik →</a>
            <button type="button" id="btn-retry-skb" class="btn btn-outline">Ulangi Try Out</button>
            <a href="materi.html?group=skb" class="btn btn-ghost">Pelajari Ulang Materi</a>
          </div>
        </div>
      </div>

      <div class="card" style="margin-top:14px;">
        <h3 style="margin-top:0;color:var(--navy);">Pemetaan Penguasaan per Klaster Materi</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Klaster Topik</th><th>Benar</th><th>Persentase</th></tr>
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
    document.getElementById('btn-start-skb-quiz').addEventListener('click', startQuizSession);
    document.getElementById('select-skb-paket').addEventListener('change', startQuizSession);
    document.getElementById('select-skb-topic').addEventListener('change', startQuizSession);
    document.getElementById('check-skb-disabilitas').addEventListener('change', startQuizSession);

    const toGrid = document.getElementById('skb-to-cards-grid');
    if (toGrid) {
      toGrid.addEventListener('click', (e) => {
        const cardBtn = e.target.closest('[data-pick-to]');
        if (!cardBtn) return;
        document.getElementById('select-skb-paket').value = cardBtn.dataset.pickTo;
        document.getElementById('select-skb-topic').value = 'ALL';
        startQuizSession();
      });
    }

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

    document.getElementById('btn-skb-finish').addEventListener('click', () => finishSkbQuiz(false));

    document.getElementById('skb-result-stage').addEventListener('click', (e) => {
      if (e.target.id === 'btn-retry-skb') {
        startQuizSession();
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
      if (state.finished || !state.quizIds.length) return;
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
    updateSessionChip();

    const params = new URLSearchParams(window.location.search);
    const reqTo = params.get('to');
    if (reqTo && (reqTo.startsWith('to') || reqTo === 'paket1' || reqTo === 'paket2' || reqTo === 'ALL')) {
      document.getElementById('select-skb-paket').value = reqTo;
    }

    bindEvents();
    startQuizSession();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
