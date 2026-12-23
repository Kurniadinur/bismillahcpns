(function () {
  const STORAGE_SKD_HISTORY = 'skd2026_history_v1';
  const STORAGE_SKB_HISTORY = 'skd2026_skb_sdma_history_v1';
  const STORAGE_DRILL_PROGRESS = 'skd2026_drill_progress_v1';

  const TO_META = [
    { id: 'to1', label: 'Try Out 1', sub: 'Paket Harian 1 • 50 Soal • 45 mnt' },
    { id: 'to2', label: 'Try Out 2', sub: 'Paket Harian 2 • 50 Soal • 45 mnt' },
    { id: 'to3', label: 'Try Out 3', sub: 'Paket Harian 3 • 50 Soal • 45 mnt' },
    { id: 'to4', label: 'Try Out 4', sub: 'Paket Harian 4 • 50 Soal • 45 mnt' }
  ];

  const DEFAULT_DRILL_TOTAL_BANK = 507;

  const state = {
    activeTab: 'skd',
    skdFilter: 'auto',
    skdChartMode: 'daily',
    chartMode: 'daily',
    skbFilter: 'ALL',
    drillFilter: 'ALL',
    confirmResetSkb: false,
    confirmResetSkd: false,
    confirmResetDrill: false
  };

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function loadJsonValue(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch {
      return fallback;
    }
  }

  function loadJsonList(key) {
    const val = loadJsonValue(key, []);
    return Array.isArray(val) ? val : [];
  }

  function saveJsonValue(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // ignore
    }
  }

  function loadDrillProgress() {
    const val = loadJsonValue(STORAGE_DRILL_PROGRESS, {});
    return {
      answers: val && val.answers && typeof val.answers === 'object' ? val.answers : {},
      catalog: val && Array.isArray(val.catalog) ? val.catalog : []
    };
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

  function buildTrendSvg(points, labelName, targetTick = 75) {
    if (!points.length) return '';
    const W = 720;
    const H = 220;
    const padL = 42;
    const padR = 18;
    const padT = 20;
    const padB = 42;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;
    const slotW = chartW / points.length;
    const barW = Math.min(38, Math.max(14, slotW * 0.52));

    const yFor = (val) => padT + chartH - (Math.max(0, Math.min(100, val)) / 100) * chartH;

    const gridLines = [0, 25, 50, 75, 100]
      .map((tick) => {
        const y = yFor(tick).toFixed(1);
        const isTarget = tick === targetTick;
        return `
          <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="${isTarget ? '#86efac' : '#e2e8f0'}" stroke-width="1" stroke-dasharray="${tick === 0 ? '' : '4 3'}" />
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
        const fill = pt.val >= targetTick ? '#059669' : pt.val >= 55 ? '#2563eb' : '#d97706';
        return `
          <rect x="${bx}" y="${pt.cy.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh}" rx="4" fill="${fill}" opacity="0.22" />
          <text x="${pt.cx.toFixed(1)}" y="${(pt.cy - 6).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#0f2c59">${pt.val.toFixed(0)}</text>
          <text x="${pt.cx.toFixed(1)}" y="${H - 18}" text-anchor="middle" font-size="10.5" fill="#475569">${escHtml(pt.label)}</text>
          <text x="${pt.cx.toFixed(1)}" y="${H - 5}" text-anchor="middle" font-size="9.5" fill="#94a3b8">${escHtml(pt.sub || '')}</text>`;
      })
      .join('');

    const polyPts = coords.map((pt) => `${pt.cx.toFixed(1)},${pt.cy.toFixed(1)}`).join(' ');
    const dots = coords
      .map(
        (pt) =>
          `<circle cx="${pt.cx.toFixed(1)}" cy="${pt.cy.toFixed(1)}" r="4.5" fill="#0f2c59" stroke="#ffffff" stroke-width="2"><title>${escHtml(pt.title)}</title></circle>`
      )
      .join('');

    return `
    <svg class="skb-prog-chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escHtml(labelName)}">
      ${gridLines}
      ${bars}
      ${coords.length > 1 ? `<polyline fill="none" stroke="#0f2c59" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${polyPts}" />` : ''}
      ${dots}
    </svg>`;
  }

  function renderWeaknessCards(items, actionHref, actionText) {
    return items
      .map((tp) => {
        const pct = tp.max ? Math.round((tp.earned / tp.max) * 100) : 0;
        const barColor = pct >= 75 ? '#059669' : pct >= 55 ? '#2563eb' : '#d97706';
        const badgeCls = pct >= 75 ? 'badge-emerald' : pct >= 55 ? 'badge-blue' : 'badge-amber';
        return `
        <div class="skb-prog-topic-card">
          <div class="skb-prog-topic-head">
            <span>${escHtml(tp.label)}</span>
            <span class="badge ${badgeCls}">${pct}%</span>
          </div>
          <div class="skb-prog-bar-track">
            <div class="skb-prog-bar-fill" style="width:${pct}%;background:${barColor};"></div>
          </div>
          <div class="skb-prog-topic-foot">
            <span>${escHtml(tp.footText)}</span>
            <a href="${escHtml(tp.href || actionHref)}" class="btn btn-ghost" style="padding:2px 6px;font-size:11.5px;">${escHtml(tp.cta || actionText)}</a>
          </div>
        </div>`;
      })
      .join('');
  }

  function updateHeroStats() {
    const skbList = loadJsonList(STORAGE_SKB_HISTORY);
    const skdList = loadJsonList(STORAGE_SKD_HISTORY);
    const drillProg = loadDrillProgress();
    const drillCount = Object.keys(drillProg.answers).length;

    document.getElementById('prog-count-skb').textContent = String(skbList.length);
    document.getElementById('prog-count-skd').textContent = String(skdList.length);
    document.getElementById('prog-count-drill').textContent = String(drillCount);

    // Hero SKD Terbaik strictly uses Full CAT Tryout SKD (not Drill, and prioritizes mode === 'full')
    const fullSkd = skdList.filter((r) => r.mode === 'full');
    const skdSource = fullSkd.length ? fullSkd : skdList;
    const bestSkdRaw = skdSource.length ? Math.max(...skdSource.map((r) => Number(r.totalScore) || 0)) : null;
    const bestSkb = skbList.length ? Math.max(...skbList.map((r) => Number(r.score100) || 0)) : null;

    document.getElementById('prog-hero-skd-best').textContent = bestSkdRaw !== null ? String(bestSkdRaw) : '-';
    document.getElementById('prog-hero-skb-best').textContent =
      bestSkb !== null ? bestSkb.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : '-';

    if (bestSkdRaw !== null && bestSkb !== null) {
      const bestMax = fullSkd.length ? 550 : Math.max(1, Number(skdSource[0].totalMax || 550));
      const skd100 = (bestSkdRaw / bestMax) * 100;
      const integrasi = skd100 * 0.4 + bestSkb * 0.6;
      document.getElementById('prog-hero-integrasi').textContent = integrasi.toLocaleString('id-ID', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
    } else {
      document.getElementById('prog-hero-integrasi').textContent = '-';
    }
  }

  function renderSkbProgressView() {
    const host = document.getElementById('progres-view-skb');
    if (!host) return;

    const allHist = loadJsonList(STORAGE_SKB_HISTORY);
    const filtered = allHist.filter((item) => {
      if (state.skbFilter === 'to_only') return item.paket && item.paket.startsWith('to');
      if (state.skbFilter === 'cat100') return item.paket === 'paket1' || item.paket === 'paket2';
      return true;
    });

    const dailyMap = {};
    for (const h of filtered) {
      const k = h.dateKey || getLocalDateKey(h.timestamp);
      if (!dailyMap[k]) dailyMap[k] = { dateKey: k, runs: [], totalSoal: 0, totalBenar: 0 };
      dailyMap[k].runs.push(h);
      dailyMap[k].totalSoal += Number(h.total) || 0;
      dailyMap[k].totalBenar += Number(h.correct) || 0;
    }
    const dailyList = Object.values(dailyMap).sort((a, b) => a.dateKey.localeCompare(b.dateKey));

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
      trendText = Number(filtered[0].score100).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      trendSub = 'Sesi pertama tercatat';
    }

    const topicAcc = {};
    for (const h of filtered) {
      for (const tp of h.perTopic || []) {
        if (!topicAcc[tp.nama]) topicAcc[tp.nama] = { label: tp.nama, earned: 0, max: 0 };
        topicAcc[tp.nama].earned += Number(tp.benar) || 0;
        topicAcc[tp.nama].max += Number(tp.total) || 0;
      }
    }
    const topicStats = Object.values(topicAcc)
      .sort((a, b) => (a.max ? a.earned / a.max : 0) - (b.max ? b.earned / b.max : 0))
      .map((tp) => ({
        ...tp,
        footText: `${tp.earned} benar dari ${tp.max} soal dikerjakan`
      }));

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
          <a href="skb.html?to=${escHtml(meta.id)}" class="btn btn-outline" style="padding:4px 10px;font-size:12px;">
            ${runs.length ? 'Ulangi Try Out →' : 'Kerjakan Try Out →'}
          </a>
        </div>
      </div>`;
    }).join('');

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
      .map((d) => {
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
          <td>${r.correct} / ${r.total}</td>
          <td><span class="badge ${cls}">${sc.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</span> <span class="calc-hint" style="display:inline;">(${r.score500 || Math.round(sc * 5)}/500)</span></td>
          <td><button type="button" class="btn btn-ghost" style="padding:3px 8px;font-size:11.5px;color:#b91c1c;" data-del-skb="${escHtml(r.id)}">Hapus</button></td>
        </tr>`;
      })
      .join('');

    host.innerHTML = `
      <div class="panel-box" style="margin-bottom:14px;">
        <div class="panel-title-bar panel-title-bar-light">
          <span class="step-heading">Dasbor Progres Harian — Khusus Tryout SKB Analis SDMA</span>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <select id="select-prog-skb-filter" class="select-input" style="width:auto;padding:5px 10px;font-size:12.5px;" aria-label="Filter riwayat SKB">
              <option value="ALL" ${state.skbFilter === 'ALL' ? 'selected' : ''}>Semua Paket (${allHist.length})</option>
              <option value="to_only" ${state.skbFilter === 'to_only' ? 'selected' : ''}>Khusus Try Out 1–4 (50 Soal)</option>
              <option value="cat100" ${state.skbFilter === 'cat100' ? 'selected' : ''}>Khusus Full CAT (100 Soal)</option>
            </select>
            ${
              allHist.length
                ? `<button type="button" id="btn-reset-skb-hist" class="btn btn-ghost" style="padding:5px 10px;font-size:12px;color:#b91c1c;">${
                    state.confirmResetSkb ? 'Klik Lagi untuk Hapus Semua' : 'Reset Riwayat SKB'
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
                <h3 style="margin:0 0 6px;color:var(--navy);">Belum Ada Riwayat Tryout SKB</h3>
                <p style="margin:0 0 14px;color:var(--text-muted);font-size:13.5px;">Kerjakan minimal 1 paket Try Out di menu <strong>Tryout SKB</strong> lalu klik <strong>Selesai &amp; Hitung Nilai</strong>. Latihan drill di halaman Materi tidak dicampur ke sini.</p>
                <a href="skb.html?to=to1" class="btn btn-bkn-save">Mulai Try Out 1 Sekarang →</a>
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
                <div class="skb-prog-chart-wrap">${buildTrendSvg(chartPoints, 'Grafik perkembangan nilai Try Out SKB', 75)}</div>
                <p class="calc-hint" style="margin-top:8px;">Garis hijau putus-putus menandai target aman <strong>75,0</strong> (setara 375/500 pada skala CAT SKB).</p>
              </div>
            </div>

            <div class="panel-box" style="margin-bottom:14px;">
              <div class="panel-title-bar panel-title-bar-light">
                <span class="step-heading">Penguasaan Akumulatif 6 Klaster Topik (Terlemah → Terkuat)</span>
              </div>
              <div class="panel-body">
                <div class="skb-prog-topic-list">${renderWeaknessCards(topicStats, 'materi.html?group=skb', 'Ulangi Materi →')}</div>
              </div>
            </div>

            <div class="panel-box" style="margin-bottom:14px;">
              <div class="panel-title-bar panel-title-bar-light">
                <span class="step-heading">Rekap Tryout SKB per Hari</span>
              </div>
              <div class="panel-body">
                <div class="table-wrap">
                  <table class="data-table skb-mini-table">
                    <thead>
                      <tr><th>Tanggal</th><th>Jumlah Sesi</th><th>Akumulasi Benar</th><th>Rata-rata Nilai</th><th>Nilai Tertinggi</th></tr>
                    </thead>
                    <tbody>${dailyRowsHtml}</tbody>
                  </table>
                </div>
              </div>
            </div>

            <div class="panel-box">
              <div class="panel-title-bar panel-title-bar-light">
                <span class="step-heading">Riwayat Sesi Tryout SKB</span>
              </div>
              <div class="panel-body">
                <div class="table-wrap">
                  <table class="data-table skb-mini-table">
                    <thead>
                      <tr><th>Waktu</th><th>Paket</th><th>Benar</th><th>Skor (Skala 500)</th><th>Aksi</th></tr>
                    </thead>
                    <tbody>${sessionRowsHtml}</tbody>
                  </table>
                </div>
              </div>
            </div>`
      }
    `;
  }

  function renderSkdProgressView() {
    const host = document.getElementById('progres-view-skd');
    if (!host) return;
    const allHistory = loadJsonList(STORAGE_SKD_HISTORY);

    if (!allHistory.length) {
      host.innerHTML = `
        <div class="panel-box">
          <div class="panel-body" style="text-align:center;padding:28px 18px;">
            <h3 style="margin:0 0 6px;color:var(--navy);">Belum Ada Riwayat Tryout SKD</h3>
            <p style="margin:0 0 14px;color:var(--text-muted);font-size:13.5px;">Kerjakan salah satu dari <strong>8 Paket Tryout CAT SKD (110 soal)</strong> di menu <strong>Tryout SKD</strong> untuk merekam progres harian TWK, TIU, TKP, dan status Passing Grade. Latihan drill di halaman Materi dicatat terpisah.</p>
            <a href="index.html" class="btn btn-bkn-save">Buka Tryout SKD Sekarang →</a>
          </div>
        </div>`;
      return;
    }

    const fullRuns = allHistory.filter((r) => r.mode === 'full');
    const quickRuns = allHistory.filter((r) => r.mode !== 'full');
    const activeFilter =
      state.skdFilter === 'auto'
        ? fullRuns.length > 0
          ? 'full'
          : quickRuns.length > 0
            ? 'quick'
            : 'full'
        : state.skdFilter;

    const filteredNewestFirst = allHistory.filter((it) => {
      if (activeFilter === 'full') return it.mode === 'full';
      if (activeFilter === 'quick') return it.mode !== 'full';
      return true;
    });
    const chronoRuns = [...filteredNewestFirst].sort(
      (a, b) => new Date(a.finishedAt || 0).getTime() - new Date(b.finishedAt || 0).getTime()
    );

    // Daily aggregation strictly within selected SKD mode filter
    const dailyMap = {};
    for (const it of chronoRuns) {
      const k = getLocalDateKey(it.finishedAt);
      if (!dailyMap[k]) dailyMap[k] = { dateKey: k, runs: [] };
      dailyMap[k].runs.push(it);
    }
    const dailyList = Object.values(dailyMap).sort((a, b) => a.dateKey.localeCompare(b.dateKey));

    const totalRuns = chronoRuns.length;
    const passedCount = chronoRuns.filter((it) => it.passed).length;
    const bestSkd = totalRuns
      ? chronoRuns.reduce((b, it) => (Number(it.totalScore) > Number(b.totalScore) ? it : b), chronoRuns[0])
      : null;

    const avgTotal = totalRuns ? chronoRuns.reduce((s, it) => s + Number(it.totalScore || 0), 0) / totalRuns : 0;
    const avgMax = totalRuns ? chronoRuns.reduce((s, it) => s + Number(it.totalMax || 550), 0) / totalRuns : 550;
    const avgPct = totalRuns
      ? chronoRuns.reduce((s, it) => s + (Number(it.totalScore || 0) / Math.max(1, Number(it.totalMax || 550))) * 100, 0) / totalRuns
      : 0;
    const avgTwk = totalRuns ? chronoRuns.reduce((s, it) => s + Number((it.scores && it.scores.TWK) || 0), 0) / totalRuns : 0;
    const avgTiu = totalRuns ? chronoRuns.reduce((s, it) => s + Number((it.scores && it.scores.TIU) || 0), 0) / totalRuns : 0;
    const avgTkp = totalRuns ? chronoRuns.reduce((s, it) => s + Number((it.scores && it.scores.TKP) || 0), 0) / totalRuns : 0;

    // Trend delta across sessions (percentage points so even ALL mode stays apples-to-apples)
    let trendText = 'Belum ada tren';
    let trendSub = 'Selesaikan minimal 2 sesi';
    if (totalRuns >= 2) {
      const firstPct = (Number(chronoRuns[0].totalScore || 0) / Math.max(1, Number(chronoRuns[0].totalMax || 550))) * 100;
      const lastPct = (Number(chronoRuns[totalRuns - 1].totalScore || 0) / Math.max(1, Number(chronoRuns[totalRuns - 1].totalMax || 550))) * 100;
      const deltaPts = Number(chronoRuns[totalRuns - 1].totalScore || 0) - Number(chronoRuns[0].totalScore || 0);
      if (activeFilter === 'ALL') {
        const dPct = lastPct - firstPct;
        trendText = `${dPct >= 0 ? '+' : ''}${dPct.toFixed(1)}%`;
        trendSub = dPct >= 0 ? 'Capaian % dibanding sesi awal ↑' : 'Capaian % dibanding sesi awal ↓';
      } else {
        trendText = `${deltaPts >= 0 ? '+' : ''}${deltaPts} poin`;
        trendSub = deltaPts >= 0 ? 'Dibanding percobaan pertama ↑' : 'Dibanding percobaan pertama ↓';
      }
    } else if (totalRuns === 1) {
      trendText = `${chronoRuns[0].totalScore}/${chronoRuns[0].totalMax}`;
      trendSub = 'Sesi pertama tercatat';
    }

    const chartPoints =
      state.skdChartMode === 'daily'
        ? dailyList.slice(-14).map((d) => {
            const avgDayPct =
              d.runs.reduce((s, r) => s + (Number(r.totalScore || 0) / Math.max(1, Number(r.totalMax || 550))) * 100, 0) /
              d.runs.length;
            const avgDayScore = d.runs.reduce((s, r) => s + Number(r.totalScore || 0), 0) / d.runs.length;
            const dShort = formatDateShort(d.dateKey).replace(/\s\d{4}$/, '');
            return {
              val: Math.round(avgDayPct * 10) / 10,
              label: dShort,
              sub: activeFilter === 'ALL' ? `${d.runs.length} sesi` : `${avgDayScore.toFixed(0)} (${d.runs.length}×)`,
              title: `${formatDateDay(d.dateKey)}: rata-rata ${avgDayScore.toFixed(0)} (${avgDayPct.toFixed(1)}%, ${d.runs.length} sesi)`
            };
          })
        : chronoRuns.slice(-14).map((it, idx) => {
            const pct = Math.round((Number(it.totalScore || 0) / Math.max(1, Number(it.totalMax || 550))) * 1000) / 10;
            return {
              val: pct,
              label: `#${Math.max(1, chronoRuns.length - Math.min(14, chronoRuns.length) + idx + 1)}`,
              sub: `${it.totalScore || 0}/${it.totalMax || 550}`,
              title: `${it.title} (${formatDateShort(getLocalDateKey(it.finishedAt))}): ${it.totalScore}/${it.totalMax} (${pct}%)`
            };
          });

    const dailyRowsHtml = [...dailyList]
      .reverse()
      .map((d) => {
        const n = d.runs.length;
        const dTwk = d.runs.reduce((s, r) => s + Number((r.scores && r.scores.TWK) || 0), 0) / n;
        const dTiu = d.runs.reduce((s, r) => s + Number((r.scores && r.scores.TIU) || 0), 0) / n;
        const dTkp = d.runs.reduce((s, r) => s + Number((r.scores && r.scores.TKP) || 0), 0) / n;
        const dTotal = d.runs.reduce((s, r) => s + Number(r.totalScore || 0), 0) / n;
        const maxDay = Math.max(...d.runs.map((r) => Number(r.totalScore || 0)));
        const dPct = d.runs.reduce((s, r) => s + (Number(r.totalScore || 0) / Math.max(1, Number(r.totalMax || 550))) * 100, 0) / n;
        const badgeCls = dPct >= 70 ? 'badge-emerald' : dPct >= 56 ? 'badge-blue' : 'badge-amber';
        return `
        <tr>
          <td><strong>${escHtml(formatDateDay(d.dateKey))}</strong></td>
          <td>${n} sesi</td>
          <td>TWK ${dTwk.toFixed(0)} • TIU ${dTiu.toFixed(0)} • TKP ${dTkp.toFixed(0)}</td>
          <td><span class="badge ${badgeCls}">${dTotal.toFixed(0)} (${dPct.toFixed(0)}%)</span></td>
          <td><strong>${maxDay}</strong></td>
        </tr>`;
      })
      .join('');

    const subtopicMap = {};
    for (const it of chronoRuns) {
      for (const st of it.subtopics || []) {
        if (!subtopicMap[st.label]) subtopicMap[st.label] = { label: st.label, earned: 0, max: 0, totalQ: 0 };
        subtopicMap[st.label].earned += Number(st.earned || 0);
        subtopicMap[st.label].max += Number(st.max || 0);
        subtopicMap[st.label].totalQ += Number(st.totalQ || 0);
      }
    }
    const weakSubtopics = Object.values(subtopicMap)
      .filter((st) => st.max > 0)
      .sort((a, b) => a.earned / a.max - b.earned / b.max)
      .slice(0, 12)
      .map((st) => ({
        ...st,
        footText: `Skor ${st.earned} / ${st.max} (${st.totalQ} butir)`
      }));

    const rowsHtml = filteredNewestFirst
      .map((item) => {
        const dt = new Date(item.finishedAt).toLocaleString('id-ID', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
        const badge =
          item.mode === 'full'
            ? item.passed
              ? '<span class="badge badge-emerald">Lulus PG</span>'
              : '<span class="badge badge-rose">Belum PG</span>'
            : '<span class="badge badge-blue">Simulasi 15</span>';
        return `
        <tr>
          <td>${escHtml(dt)}</td>
          <td><strong>${escHtml(item.title)}</strong><br><small style="color:var(--text-muted);">${escHtml(item.jalurLabel || '')}</small></td>
          <td>${item.scores ? item.scores.TWK : '-'}</td>
          <td>${item.scores ? item.scores.TIU : '-'}</td>
          <td>${item.scores ? item.scores.TKP : '-'}</td>
          <td><strong>${item.totalScore}</strong> / ${item.totalMax}</td>
          <td>${badge}</td>
          <td style="white-space:nowrap;">
            <a href="index.html?view=history" class="btn btn-outline" style="padding:3px 9px;font-size:12px;">Buka</a>
            <button type="button" class="btn btn-ghost" style="padding:3px 8px;font-size:11.5px;color:#b91c1c;" data-del-skd="${escHtml(item.id)}">Hapus</button>
          </td>
        </tr>`;
      })
      .join('');

    host.innerHTML = `
      <div class="panel-box" style="margin-bottom:14px;">
        <div class="panel-title-bar panel-title-bar-light">
          <span class="step-heading">Dasbor Progres Harian — Khusus Tryout CAT SKD</span>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            ${
              quickRuns.length > 0
                ? `<select id="select-prog-skd-filter" class="select-input" style="width:auto;padding:5px 10px;font-size:12.5px;" aria-label="Filter mode Tryout SKD">
                    <option value="full" ${activeFilter === 'full' ? 'selected' : ''}>Khusus Full CAT 110 Soal (${fullRuns.length})</option>
                    <option value="quick" ${activeFilter === 'quick' ? 'selected' : ''}>Khusus Simulasi Cepat 15 Soal (${quickRuns.length})</option>
                    <option value="ALL" ${activeFilter === 'ALL' ? 'selected' : ''}>Semua Mode SKD (${allHistory.length})</option>
                  </select>`
                : ''
            }
            <a href="index.html?view=history" class="btn btn-outline btn-sm-action">Backup / Pembahasan SKD</a>
            <button type="button" id="btn-reset-skd-hist" class="btn btn-ghost btn-sm-action" style="color:#b91c1c;">${
              state.confirmResetSkd ? 'Klik Lagi untuk Hapus Semua' : 'Reset Riwayat SKD'
            }</button>
          </div>
        </div>
        <div class="panel-body">
          ${
            !totalRuns
              ? `<p style="margin:6px 0;color:var(--text-muted);font-size:13.5px;">Belum ada riwayat pada filter mode ini. Pilih filter lain di kanan atas atau kerjakan paket Full CAT 110 soal di <a href="index.html">Tryout SKD</a>.</p>`
              : `<div class="skb-prog-kpi-grid">
                  <div class="skb-prog-kpi">
                    <div class="skb-prog-kpi-label">Total Sesi SKD</div>
                    <div class="skb-prog-kpi-val">${totalRuns} Sesi</div>
                    <div class="skb-prog-kpi-sub">${dailyList.length} hari aktif${activeFilter === 'full' ? ` • ${passedCount}× Lulus PG` : ''}</div>
                  </div>
                  <div class="skb-prog-kpi">
                    <div class="skb-prog-kpi-label">Skor SKD Tertinggi</div>
                    <div class="skb-prog-kpi-val">${bestSkd.totalScore} <span style="font-size:13px;font-weight:600;color:var(--text-muted);">/ ${bestSkd.totalMax}</span></div>
                    <div class="skb-prog-kpi-sub">${escHtml(bestSkd.title || '')}</div>
                  </div>
                  <div class="skb-prog-kpi">
                    <div class="skb-prog-kpi-label">Rata-rata Total &amp; Tren</div>
                    <div class="skb-prog-kpi-val">${avgTotal.toFixed(0)} <span style="font-size:13px;font-weight:600;color:var(--text-muted);">(${avgPct.toFixed(0)}%)</span></div>
                    <div class="skb-prog-kpi-sub">${escHtml(trendText)} • ${escHtml(trendSub)}</div>
                  </div>
                  <div class="skb-prog-kpi">
                    <div class="skb-prog-kpi-label">Rata-rata TWK • TIU • TKP</div>
                    <div class="skb-prog-kpi-val" style="font-size:15.5px;">${avgTwk.toFixed(0)} • ${avgTiu.toFixed(0)} • ${avgTkp.toFixed(0)}</div>
                    <div class="skb-prog-kpi-sub">Terbaik: ${bestSkd.scores ? `${bestSkd.scores.TWK} / ${bestSkd.scores.TIU} / ${bestSkd.scores.TKP}` : '-'}</div>
                  </div>
                </div>`
          }
        </div>
      </div>

      ${
        !totalRuns
          ? ''
          : `<div class="panel-box" style="margin-bottom:14px;">
              <div class="panel-title-bar panel-title-bar-light">
                <span class="step-heading">Grafik Perkembangan Capaian SKD (%)</span>
                <div class="nav-filter-row" style="margin:0;">
                  <button type="button" class="chip ${state.skdChartMode === 'daily' ? 'active' : ''}" data-skd-chart="daily">Rata-rata per Hari</button>
                  <button type="button" class="chip ${state.skdChartMode === 'session' ? 'active' : ''}" data-skd-chart="session">Per Sesi (${Math.min(14, totalRuns)})</button>
                </div>
              </div>
              <div class="panel-body">
                <div class="skb-prog-chart-wrap">${buildTrendSvg(chartPoints, 'Grafik persentase skor Tryout SKD', 75)}</div>
                <p class="calc-hint" style="margin-top:8px;">Ditampilkan dalam persentase skor terhadap total maksimal (${activeFilter === 'quick' ? '75' : '550'}) agar konsisten; garis hijau putus-putus menandai target aman <strong>75%</strong> (≈ 412/550).</p>
              </div>
            </div>

            <div class="panel-box" style="margin-bottom:14px;">
              <div class="panel-title-bar panel-title-bar-light">
                <span class="step-heading">Rekap Tryout SKD per Hari</span>
              </div>
              <div class="panel-body">
                <div class="table-wrap">
                  <table class="data-table skb-mini-table">
                    <thead>
                      <tr><th>Tanggal</th><th>Sesi</th><th>Rata-rata TWK / TIU / TKP</th><th>Rata-rata Total</th><th>Skor Terbaik</th></tr>
                    </thead>
                    <tbody>${dailyRowsHtml}</tbody>
                  </table>
                </div>
              </div>
            </div>

            ${
              weakSubtopics.length
                ? `<div class="panel-box" style="margin-bottom:14px;">
                    <div class="panel-title-bar panel-title-bar-light">
                      <span class="step-heading">Pemetaan Subtopik SKD (Terlemah → Terkuat)</span>
                    </div>
                    <div class="panel-body">
                      <div class="skb-prog-topic-list">${renderWeaknessCards(weakSubtopics, 'materi.html?group=skd', 'Latih Subtopik →')}</div>
                    </div>
                  </div>`
                : ''
            }

            <div class="panel-box">
              <div class="panel-title-bar panel-title-bar-light">
                <span class="step-heading">Daftar Riwayat Sesi Tryout SKD</span>
              </div>
              <div class="panel-body">
                <div class="table-wrap">
                  <table class="data-table skb-mini-table">
                    <thead>
                      <tr><th>Waktu</th><th>Paket &amp; Jalur</th><th>TWK</th><th>TIU</th><th>TKP</th><th>Total</th><th>Status</th><th>Aksi</th></tr>
                    </thead>
                    <tbody>${rowsHtml}</tbody>
                  </table>
                </div>
              </div>
            </div>`
      }
    `;
  }

  function renderDrillProgressView() {
    const host = document.getElementById('progres-view-drill');
    if (!host) return;

    const prog = loadDrillProgress();
    const entries = Object.entries(prog.answers || {}).map(([qid, rec]) => ({ qid, ...(rec || {}) }));
    const catalog = prog.catalog || [];

    if (!entries.length) {
      host.innerHTML = `
        <div class="panel-box">
          <div class="panel-body" style="text-align:center;padding:28px 18px;">
            <h3 style="margin:0 0 6px;color:var(--navy);">Belum Ada Progres Latihan Drill &amp; Contoh Soal</h3>
            <p style="margin:0 0 14px;color:var(--text-muted);font-size:13.5px;">Kerjakan contoh soal &amp; drill mandiri di menu <strong>Materi &amp; Drill</strong> (${DEFAULT_DRILL_TOTAL_BANK} soal across 25 modul). Progres ini khusus memantau ketuntasan belajar dan <strong>tidak dicampur</strong> ke skor Tryout SKD maupun SKB.</p>
            <a href="materi.html" class="btn btn-bkn-save">Buka Materi &amp; Drill Sekarang →</a>
          </div>
        </div>`;
      return;
    }

    const filterKlaster = state.drillFilter;
    const filtered = entries.filter((it) => filterKlaster === 'ALL' || it.klaster === filterKlaster);
    const filteredCatalog = catalog.filter((m) => filterKlaster === 'ALL' || m.klaster === filterKlaster);

    const totalBankScope = filteredCatalog.length
      ? filteredCatalog.reduce((s, m) => s + Number(m.totalDrill || 0), 0)
      : filterKlaster === 'ALL'
        ? DEFAULT_DRILL_TOTAL_BANK
        : filtered.length;

    const pctBankDone = totalBankScope ? Math.round((filtered.length / totalBankScope) * 1000) / 10 : 0;

    // Accuracy for concept questions (TWK, TIU, SKB) vs TKP quality average (1-5)
    const conceptItems = filtered.filter((it) => !it.isTkp);
    const conceptRight = conceptItems.filter((it) => it.isRight).length;
    const conceptAccStr = conceptItems.length ? `${Math.round((conceptRight / conceptItems.length) * 100)}%` : '-';

    const tkpItems = filtered.filter((it) => it.isTkp);
    const tkpAvg = tkpItems.length
      ? (tkpItems.reduce((s, it) => s + Number(it.tkpScore || 0), 0) / tkpItems.length).toLocaleString('id-ID', {
          minimumFractionDigits: 1,
          maximumFractionDigits: 2
        })
      : '-';

    const touchedModuleSet = new Set(filtered.map((it) => it.modulId).filter(Boolean));

    // Daily drill activity breakdown
    const dailyMap = {};
    for (const it of filtered) {
      const k = it.dateKey || getLocalDateKey(it.updatedAt);
      if (!dailyMap[k]) {
        dailyMap[k] = { dateKey: k, items: [], counts: { TWK: 0, TIU: 0, TKP: 0, SKB: 0 }, conceptTotal: 0, conceptRight: 0, tkpTotal: 0, tkpSum: 0 };
      }
      const bucket = dailyMap[k];
      bucket.items.push(it);
      if (bucket.counts[it.klaster] !== undefined) bucket.counts[it.klaster] += 1;
      if (it.isTkp) {
        bucket.tkpTotal += 1;
        bucket.tkpSum += Number(it.tkpScore || 0);
      } else {
        bucket.conceptTotal += 1;
        if (it.isRight) bucket.conceptRight += 1;
      }
    }
    const dailyList = Object.values(dailyMap).sort((a, b) => a.dateKey.localeCompare(b.dateKey));

    const chartPoints = dailyList.slice(-14).map((d) => {
      const qualityPts = d.conceptRight + d.tkpSum / 5;
      const pct = Math.round((qualityPts / Math.max(1, d.items.length)) * 1000) / 10;
      const dShort = formatDateShort(d.dateKey).replace(/\s\d{4}$/, '');
      return {
        val: pct,
        label: dShort,
        sub: `${d.items.length} soal`,
        title: `${formatDateDay(d.dateKey)}: ${d.items.length} soal drill (${pct}% ketepatan)`
      };
    });

    const dailyRowsHtml = [...dailyList]
      .reverse()
      .map((d) => {
        const cAcc = d.conceptTotal ? `${Math.round((d.conceptRight / d.conceptTotal) * 100)}% (${d.conceptRight}/${d.conceptTotal})` : '-';
        const tAvg = d.tkpTotal ? `${(d.tkpSum / d.tkpTotal).toFixed(1)} / 5,0` : '-';
        const breakdown = [`TWK ${d.counts.TWK}`, `TIU ${d.counts.TIU}`, `TKP ${d.counts.TKP}`, `SKB ${d.counts.SKB}`].join(' • ');
        return `
        <tr>
          <td><strong>${escHtml(formatDateDay(d.dateKey))}</strong></td>
          <td><strong>${d.items.length}</strong> soal</td>
          <td style="font-size:12.5px;">${escHtml(breakdown)}</td>
          <td>${escHtml(cAcc)}</td>
          <td>${escHtml(tAvg)}</td>
        </tr>`;
      })
      .join('');

    // Module completion cards (sorted: lowest completion / accuracy first, complete modules at bottom)
    const moduleRows = (filteredCatalog.length ? filteredCatalog : [])
      .map((m) => {
        const ids = m.drillIds || [];
        const ansList = ids.map((id) => prog.answers[id]).filter(Boolean);
        const done = ansList.length;
        const total = m.totalDrill || ids.length || 1;
        const earnedScore = ansList.reduce((s, r) => s + (r.isTkp ? Number(r.tkpScore || 0) / 5 : r.isRight ? 1 : 0), 0);
        const accPct = done ? Math.round((earnedScore / done) * 100) : 0;
        const donePct = Math.round((done / total) * 100);
        return {
          label: `${m.nomorReg} • ${m.judul}`,
          earned: done,
          max: total,
          donePct,
          accPct,
          footText: done === 0 ? `0 / ${total} dikerjakan` : `${done}/${total} selesai • Ketepatan ${accPct}%`,
          href: `materi.html?modul=${encodeURIComponent(m.id)}&tab=drill`,
          cta: done >= total ? 'Ulangi Drill →' : done > 0 ? 'Lanjut Drill →' : 'Mulai Drill →'
        };
      })
      .sort((a, b) => a.donePct - b.donePct || a.accPct - b.accPct);

    const klasterCounts = {
      ALL: entries.length,
      TWK: entries.filter((x) => x.klaster === 'TWK').length,
      TIU: entries.filter((x) => x.klaster === 'TIU').length,
      TKP: entries.filter((x) => x.klaster === 'TKP').length,
      SKB: entries.filter((x) => x.klaster === 'SKB').length
    };

    host.innerHTML = `
      <div class="panel-box" style="margin-bottom:14px;">
        <div class="panel-title-bar panel-title-bar-light">
          <span class="step-heading">Dasbor Ketuntasan Drill &amp; Contoh Soal (Terpisah dari Tryout)</span>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <a href="materi.html" class="btn btn-outline btn-sm-action">Buka Materi &amp; Drill</a>
            <button type="button" id="btn-reset-drill-hist" class="btn btn-ghost btn-sm-action" style="color:#b91c1c;">${
              state.confirmResetDrill ? 'Klik Lagi untuk Hapus Progres Drill' : 'Reset Progres Drill'
            }</button>
          </div>
        </div>
        <div class="panel-body">
          <div class="nav-filter-row" style="margin:0 0 12px;">
            ${['ALL', 'TWK', 'TIU', 'TKP', 'SKB']
              .map(
                (k) =>
                  `<button type="button" class="chip ${state.drillFilter === k ? 'active' : ''}" data-drill-filter="${k}">${
                    k === 'ALL' ? 'Semua Klaster' : k
                  } (${klasterCounts[k]})</button>`
              )
              .join('')}
          </div>

          <div class="skb-prog-kpi-grid">
            <div class="skb-prog-kpi">
              <div class="skb-prog-kpi-label">Soal Drill Dikerjakan</div>
              <div class="skb-prog-kpi-val">${filtered.length} <span style="font-size:13px;font-weight:600;color:var(--text-muted);">/ ${totalBankScope}</span></div>
              <div class="skb-prog-kpi-sub">Ketuntasan bank soal ${pctBankDone}%</div>
            </div>
            <div class="skb-prog-kpi">
              <div class="skb-prog-kpi-label">Hari Aktif Belajar</div>
              <div class="skb-prog-kpi-val">${dailyList.length} Hari</div>
              <div class="skb-prog-kpi-sub">${touchedModuleSet.size} dari ${filteredCatalog.length || '-'} modul disentuh</div>
            </div>
            <div class="skb-prog-kpi">
              <div class="skb-prog-kpi-label">Akurasi Konsep (TWK/TIU/SKB)</div>
              <div class="skb-prog-kpi-val">${conceptAccStr}</div>
              <div class="skb-prog-kpi-sub">${conceptItems.length ? `${conceptRight} tepat dari ${conceptItems.length} soal` : 'Belum ada soal non-TKP'}</div>
            </div>
            <div class="skb-prog-kpi">
              <div class="skb-prog-kpi-label">Kualitas Pilihan TKP</div>
              <div class="skb-prog-kpi-val">${tkpAvg} <span style="font-size:13px;font-weight:600;color:var(--text-muted);">/ 5,0</span></div>
              <div class="skb-prog-kpi-sub">${tkpItems.length ? `Dari ${tkpItems.length} soal drill TKP` : 'Belum ada soal TKP'}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="panel-box" style="margin-bottom:14px;">
        <div class="panel-title-bar panel-title-bar-light">
          <span class="step-heading">Grafik Aktivitas &amp; Pemahaman Drill per Hari</span>
        </div>
        <div class="panel-body">
          <div class="skb-prog-chart-wrap">${buildTrendSvg(chartPoints, 'Grafik ketepatan drill harian', 75)}</div>
          <p class="calc-hint" style="margin-top:8px;">Menampilkan persentase ketepatan soal drill yang Anda kerjakan tiap hari. Angka ini murni untuk memantau pemahaman konsep belajar, bukan nilai ujian CAT.</p>
        </div>
      </div>

      <div class="panel-box" style="margin-bottom:14px;">
        <div class="panel-title-bar panel-title-bar-light">
          <span class="step-heading">Rekap Aktivitas Drill per Hari</span>
        </div>
        <div class="panel-body">
          <div class="table-wrap">
            <table class="data-table skb-mini-table">
              <thead>
                <tr><th>Tanggal</th><th>Volume</th><th>Sebaran Klaster</th><th>Akurasi Konsep</th><th>Rata-rata TKP</th></tr>
              </thead>
              <tbody>${dailyRowsHtml}</tbody>
            </table>
          </div>
        </div>
      </div>

      ${
        moduleRows.length
          ? `<div class="panel-box">
              <div class="panel-title-bar panel-title-bar-light">
                <span class="step-heading">Ketuntasan Drill per Modul (Belum Tuntas → Tuntas)</span>
              </div>
              <div class="panel-body">
                <div class="skb-prog-topic-list">${renderWeaknessCards(moduleRows, 'materi.html', 'Buka Drill →')}</div>
              </div>
            </div>`
          : ''
      }
    `;
  }

  function switchProgTab(tab) {
    const valid = tab === 'skb' || tab === 'drill' ? tab : 'skd';
    state.activeTab = valid;
    document.querySelectorAll('[data-prog-tab]').forEach((btn) => {
      const on = btn.dataset.progTab === valid;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', String(on));
    });
    document.getElementById('progres-view-skd').classList.toggle('hidden', valid !== 'skd');
    document.getElementById('progres-view-skb').classList.toggle('hidden', valid !== 'skb');
    document.getElementById('progres-view-drill').classList.toggle('hidden', valid !== 'drill');
  }

  function renderAll() {
    updateHeroStats();
    renderSkdProgressView();
    renderSkbProgressView();
    renderDrillProgressView();
  }

  function bindEvents() {
    document.querySelectorAll('[data-prog-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchProgTab(btn.dataset.progTab));
    });

    const skdHost = document.getElementById('progres-view-skd');
    skdHost.addEventListener('click', (e) => {
      const chartBtn = e.target.closest('[data-skd-chart]');
      if (chartBtn) {
        state.skdChartMode = chartBtn.dataset.skdChart;
        renderSkdProgressView();
        return;
      }
      const delBtn = e.target.closest('[data-del-skd]');
      if (delBtn) {
        const list = loadJsonList(STORAGE_SKD_HISTORY).filter((x) => x.id !== delBtn.dataset.delSkd);
        saveJsonValue(STORAGE_SKD_HISTORY, list);
        renderAll();
        return;
      }
      if (e.target.id === 'btn-reset-skd-hist') {
        if (!state.confirmResetSkd) {
          state.confirmResetSkd = true;
          renderSkdProgressView();
        } else {
          state.confirmResetSkd = false;
          saveJsonValue(STORAGE_SKD_HISTORY, []);
          renderAll();
        }
      }
    });

    skdHost.addEventListener('change', (e) => {
      if (e.target.id === 'select-prog-skd-filter') {
        state.skdFilter = e.target.value;
        state.confirmResetSkd = false;
        renderSkdProgressView();
      }
    });

    const skbHost = document.getElementById('progres-view-skb');
    skbHost.addEventListener('click', (e) => {
      const modeBtn = e.target.closest('[data-chart-mode]');
      if (modeBtn) {
        state.chartMode = modeBtn.dataset.chartMode;
        renderSkbProgressView();
        return;
      }
      const delBtn = e.target.closest('[data-del-skb]');
      if (delBtn) {
        const list = loadJsonList(STORAGE_SKB_HISTORY).filter((x) => x.id !== delBtn.dataset.delSkb);
        saveJsonValue(STORAGE_SKB_HISTORY, list);
        renderAll();
        return;
      }
      if (e.target.id === 'btn-reset-skb-hist') {
        if (!state.confirmResetSkb) {
          state.confirmResetSkb = true;
          renderSkbProgressView();
        } else {
          state.confirmResetSkb = false;
          saveJsonValue(STORAGE_SKB_HISTORY, []);
          renderAll();
        }
      }
    });

    skbHost.addEventListener('change', (e) => {
      if (e.target.id === 'select-prog-skb-filter') {
        state.skbFilter = e.target.value;
        state.confirmResetSkb = false;
        renderSkbProgressView();
      }
    });

    const drillHost = document.getElementById('progres-view-drill');
    drillHost.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-drill-filter]');
      if (chip) {
        state.drillFilter = chip.dataset.drillFilter;
        state.confirmResetDrill = false;
        renderDrillProgressView();
        return;
      }
      if (e.target.id === 'btn-reset-drill-hist') {
        if (!state.confirmResetDrill) {
          state.confirmResetDrill = true;
          renderDrillProgressView();
        } else {
          state.confirmResetDrill = false;
          saveJsonValue(STORAGE_DRILL_PROGRESS, { updatedAt: new Date().toISOString(), answers: {}, catalog: loadDrillProgress().catalog });
          renderAll();
        }
      }
    });
  }

  function init() {
    const params = new URLSearchParams(window.location.search);
    const reqTab = params.get('tab');
    switchProgTab(reqTab || 'skd');
    renderAll();
    bindEvents();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
