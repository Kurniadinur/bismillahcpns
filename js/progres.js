(function () {
  const STORAGE_SKD_HISTORY = 'skd2026_history_v1';
  const STORAGE_SKB_HISTORY = 'skd2026_skb_sdma_history_v1';

  const TO_META = [
    { id: 'to1', label: 'Try Out 1', sub: 'Paket Harian 1 • 50 Soal • 45 mnt' },
    { id: 'to2', label: 'Try Out 2', sub: 'Paket Harian 2 • 50 Soal • 45 mnt' },
    { id: 'to3', label: 'Try Out 3', sub: 'Paket Harian 3 • 50 Soal • 45 mnt' },
    { id: 'to4', label: 'Try Out 4', sub: 'Paket Harian 4 • 50 Soal • 45 mnt' }
  ];

  const state = {
    activeTab: 'skb',
    chartMode: 'daily',
    skbFilter: 'ALL',
    confirmResetSkb: false,
    confirmResetSkd: false
  };

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function loadJsonList(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveJsonList(key, arr) {
    try {
      localStorage.setItem(key, JSON.stringify(arr));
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

  function buildTrendSvg(points, labelName) {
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

  function updateHeroStats() {
    const skbList = loadJsonList(STORAGE_SKB_HISTORY);
    const skdList = loadJsonList(STORAGE_SKD_HISTORY);

    document.getElementById('prog-count-skb').textContent = String(skbList.length);
    document.getElementById('prog-count-skd').textContent = String(skdList.length);

    const bestSkb = skbList.length ? Math.max(...skbList.map((r) => Number(r.score100) || 0)) : null;
    const fullSkd = skdList.filter((r) => r.mode === 'full');
    const skdSource = fullSkd.length ? fullSkd : skdList;
    const bestSkdRaw = skdSource.length ? Math.max(...skdSource.map((r) => Number(r.totalScore) || 0)) : null;

    document.getElementById('prog-hero-skb-best').textContent =
      bestSkb !== null ? bestSkb.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : '-';
    document.getElementById('prog-hero-skd-best').textContent = bestSkdRaw !== null ? String(bestSkdRaw) : '-';

    if (bestSkdRaw !== null && bestSkb !== null) {
      const skd100 = (bestSkdRaw / 550) * 100;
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
            <a href="materi.html?group=skb" class="btn btn-ghost" style="padding:2px 6px;font-size:11.5px;">Ulangi Materi →</a>
          </div>
        </div>`;
      })
      .join('');

    host.innerHTML = `
      <div class="panel-box" style="margin-bottom:14px;">
        <div class="panel-title-bar panel-title-bar-light">
          <span class="step-heading">Dasbor Progres Harian — Tryout SKB Analis SDMA</span>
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
                <p style="margin:0 0 14px;color:var(--text-muted);font-size:13.5px;">Kerjakan minimal 1 paket Try Out di menu <strong>Tryout SKB</strong> lalu klik <strong>Selesai &amp; Hitung Nilai</strong> untuk memantau grafik kemajuan harianmu.</p>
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
                <div class="skb-prog-chart-wrap">${buildTrendSvg(chartPoints, 'Grafik perkembangan nilai Try Out SKB')}</div>
                <p class="calc-hint" style="margin-top:8px;">Garis hijau putus-putus menandai target aman <strong>75,0</strong> (setara 375/500 pada skala CAT SKB).</p>
              </div>
            </div>

            <div class="panel-box" style="margin-bottom:14px;">
              <div class="panel-title-bar panel-title-bar-light">
                <span class="step-heading">Penguasaan Akumulatif 6 Klaster Topik (Terlemah → Terkuat)</span>
              </div>
              <div class="panel-body">
                <div class="skb-prog-topic-list">${topicCardsHtml}</div>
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
    const history = loadJsonList(STORAGE_SKD_HISTORY);

    if (!history.length) {
      host.innerHTML = `
        <div class="panel-box">
          <div class="panel-body" style="text-align:center;padding:28px 18px;">
            <h3 style="margin:0 0 6px;color:var(--navy);">Belum Ada Riwayat Tryout SKD</h3>
            <p style="margin:0 0 14px;color:var(--text-muted);font-size:13.5px;">Kerjakan salah satu dari 5 Paket Tryout CAT SKD (110 soal) di menu <strong>Tryout SKD</strong> untuk merekam skor TWK, TIU, TKP, dan status Passing Grade-mu.</p>
            <a href="index.html" class="btn btn-bkn-save">Buka Tryout SKD Sekarang →</a>
          </div>
        </div>`;
      return;
    }

    const bestSkd = history.reduce((b, it) => (Number(it.totalScore) > Number(b.totalScore) ? it : b), history[0]);
    const passedCount = history.filter((it) => it.passed).length;
    const avgTotal = history.reduce((s, it) => s + Number(it.totalScore || 0), 0) / history.length;

    const skdPoints = history
      .slice()
      .reverse()
      .slice(-14)
      .map((it, idx) => {
        const pct = Math.round(((Number(it.totalScore || 0) / Math.max(1, Number(it.totalMax || 550))) * 100) * 10) / 10;
        return {
          val: pct,
          label: `#${idx + 1}`,
          sub: `${it.totalScore || 0}`,
          title: `${it.title}: ${it.totalScore}/${it.totalMax} (${pct}%)`
        };
      });

    const rowsHtml = history
      .map((item, idx) => {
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
            : '<span class="badge badge-blue">Simulasi</span>';
        return `
        <tr>
          <td>${escHtml(dt)}</td>
          <td><strong>${escHtml(item.title)}</strong><br><small style="color:var(--text-muted);">${escHtml(item.jalurLabel || '')}</small></td>
          <td>${item.scores ? item.scores.TWK : '-'}</td>
          <td>${item.scores ? item.scores.TIU : '-'}</td>
          <td>${item.scores ? item.scores.TKP : '-'}</td>
          <td><strong>${item.totalScore}</strong> / ${item.totalMax}</td>
          <td>${badge}</td>
          <td><a href="index.html?view=history" class="btn btn-outline" style="padding:3px 9px;font-size:12px;">Buka Pembahasan</a></td>
        </tr>`;
      })
      .join('');

    host.innerHTML = `
      <div class="panel-box" style="margin-bottom:14px;">
        <div class="panel-title-bar panel-title-bar-light">
          <span class="step-heading">Ringkasan Riwayat Tryout CAT SKD</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <a href="index.html?view=history" class="btn btn-outline btn-sm-action">Kelola Backup / Pembahasan di SKD</a>
            <button type="button" id="btn-reset-skd-hist" class="btn btn-ghost btn-sm-action" style="color:#b91c1c;">${
              state.confirmResetSkd ? 'Klik Lagi untuk Hapus Semua' : 'Reset Riwayat SKD'
            }</button>
          </div>
        </div>
        <div class="panel-body">
          <div class="skb-prog-kpi-grid">
            <div class="skb-prog-kpi">
              <div class="skb-prog-kpi-label">Total Tryout SKD</div>
              <div class="skb-prog-kpi-val">${history.length} Sesi</div>
              <div class="skb-prog-kpi-sub">${passedCount}× Lulus Passing Grade</div>
            </div>
            <div class="skb-prog-kpi">
              <div class="skb-prog-kpi-label">Skor SKD Tertinggi</div>
              <div class="skb-prog-kpi-val">${bestSkd.totalScore}</div>
              <div class="skb-prog-kpi-sub">${escHtml(bestSkd.title || '')}</div>
            </div>
            <div class="skb-prog-kpi">
              <div class="skb-prog-kpi-label">Rata-rata Total SKD</div>
              <div class="skb-prog-kpi-val">${avgTotal.toFixed(0)}</div>
              <div class="skb-prog-kpi-sub">Dari skor maksimal 550</div>
            </div>
            <div class="skb-prog-kpi">
              <div class="skb-prog-kpi-label">Rincian Skor Terbaik</div>
              <div class="skb-prog-kpi-val" style="font-size:16px;">TWK ${bestSkd.scores ? bestSkd.scores.TWK : '-'} • TIU ${bestSkd.scores ? bestSkd.scores.TIU : '-'}</div>
              <div class="skb-prog-kpi-sub">TKP ${bestSkd.scores ? bestSkd.scores.TKP : '-'}</div>
            </div>
          </div>

          <div class="skb-prog-chart-wrap">${buildTrendSvg(skdPoints, 'Grafik persentase skor SKD per sesi')}</div>
        </div>
      </div>

      <div class="panel-box">
        <div class="panel-title-bar panel-title-bar-light">
          <span class="step-heading">Daftar Riwayat Nilai SKD</span>
        </div>
        <div class="panel-body">
          <div class="table-wrap">
            <table class="data-table skb-mini-table">
              <thead>
                <tr><th>Waktu</th><th>Paket &amp; Jalur</th><th>TWK</th><th>TIU</th><th>TKP</th><th>Total</th><th>Status</th><th>Pembahasan</th></tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function switchProgTab(tab) {
    state.activeTab = tab;
    document.querySelectorAll('[data-prog-tab]').forEach((btn) => {
      const on = btn.dataset.progTab === tab;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', String(on));
    });
    document.getElementById('progres-view-skb').classList.toggle('hidden', tab !== 'skb');
    document.getElementById('progres-view-skd').classList.toggle('hidden', tab !== 'skd');
  }

  function renderAll() {
    updateHeroStats();
    renderSkbProgressView();
    renderSkdProgressView();
  }

  function bindEvents() {
    document.querySelectorAll('[data-prog-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchProgTab(btn.dataset.progTab));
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
        saveJsonList(STORAGE_SKB_HISTORY, list);
        renderAll();
        return;
      }
      if (e.target.id === 'btn-reset-skb-hist') {
        if (!state.confirmResetSkb) {
          state.confirmResetSkb = true;
          renderSkbProgressView();
        } else {
          state.confirmResetSkb = false;
          saveJsonList(STORAGE_SKB_HISTORY, []);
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

    const skdHost = document.getElementById('progres-view-skd');
    skdHost.addEventListener('click', (e) => {
      if (e.target.id === 'btn-reset-skd-hist') {
        if (!state.confirmResetSkd) {
          state.confirmResetSkd = true;
          renderSkdProgressView();
        } else {
          state.confirmResetSkd = false;
          saveJsonList(STORAGE_SKD_HISTORY, []);
          renderAll();
        }
      }
    });
  }

  function init() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('tab') === 'skd') switchProgTab('skd');
    renderAll();
    bindEvents();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
