window.SKDApp = window.SKDApp || {};

(function () {
  function regularPolygonPoints(cx, cy, r, sides, rotationDeg) {
    const pts = [];
    const offset = ((rotationDeg || 0) - 90) * (Math.PI / 180);
    for (let i = 0; i < sides; i++) {
      const angle = offset + (i * 2 * Math.PI) / sides;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }

  function starPoints(cx, cy, outerR, innerR, points, rotationDeg) {
    const pts = [];
    const offset = ((rotationDeg || 0) - 90) * (Math.PI / 180);
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = offset + (i * Math.PI) / points;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }

  function renderPrimitive(item, patternId) {
    const cx = item.cx !== undefined ? item.cx : 45;
    const cy = item.cy !== undefined ? item.cy : 45;
    const r = item.r !== undefined ? item.r : 20;
    const rot = item.rot || 0;
    const stroke = item.stroke || '#0f172a';
    const sw = item.sw || 2.2;
    let fill = item.fill || 'none';
    if (fill === 'solid') fill = '#0f172a';
    if (fill === 'accent') fill = '#2563eb';
    if (fill === 'muted') fill = '#cbd5e1';
    if (fill === 'striped') fill = `url(#${patternId})`;

    switch (item.type) {
      case 'circle':
        return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" />`;

      case 'dot':
        return `<circle cx="${cx}" cy="${cy}" r="${item.r || 4.2}" fill="${item.fill || '#0f172a'}" />`;

      case 'square': {
        const half = r;
        return `<rect x="${cx - half}" y="${cy - half}" width="${half * 2}" height="${half * 2}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" transform="rotate(${rot} ${cx} ${cy})" />`;
      }

      case 'diamond':
        return `<polygon points="${regularPolygonPoints(cx, cy, r, 4, rot)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" />`;

      case 'triangle':
        return `<polygon points="${regularPolygonPoints(cx, cy, r, 3, rot)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" />`;

      case 'pentagon':
        return `<polygon points="${regularPolygonPoints(cx, cy, r, 5, rot)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" />`;

      case 'hexagon':
        return `<polygon points="${regularPolygonPoints(cx, cy, r, 6, rot)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" />`;

      case 'star':
        return `<polygon points="${starPoints(cx, cy, r, r * 0.45, item.points || 5, rot)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" />`;

      case 'plus': {
        const len = r;
        return `<g transform="rotate(${rot} ${cx} ${cy})" stroke="${stroke}" stroke-width="${sw + 0.6}" stroke-linecap="round">
          <line x1="${cx - len}" y1="${cy}" x2="${cx + len}" y2="${cy}" />
          <line x1="${cx}" y1="${cy - len}" x2="${cx}" y2="${cy + len}" />
        </g>`;
      }

      case 'line': {
        const x1 = item.x1 !== undefined ? item.x1 : cx - r;
        const y1 = item.y1 !== undefined ? item.y1 : cy;
        const x2 = item.x2 !== undefined ? item.x2 : cx + r;
        const y2 = item.y2 !== undefined ? item.y2 : cy;
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" transform="rotate(${rot} ${cx} ${cy})" />`;
      }

      case 'arrow': {
        const len = r;
        const head = Math.max(6, r * 0.36);
        return `<g transform="rotate(${rot} ${cx} ${cy})" stroke="${stroke}" stroke-width="${sw}" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <line x1="${cx}" y1="${cy + len}" x2="${cx}" y2="${cy - len}" />
          <polyline points="${cx - head},${cy - len + head} ${cx},${cy - len} ${cx + head},${cy - len + head}" />
        </g>`;
      }

      case 'lshape': {
        const s = r;
        return `<polyline points="${cx},${cy - s} ${cx},${cy} ${cx + s},${cy}" fill="none" stroke="${stroke}" stroke-width="${sw + 0.6}" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${rot} ${cx} ${cy})" />`;
      }

      case 'arc-quarter': {
        const rad = r;
        return `<path d="M ${cx} ${cy} L ${cx} ${cy - rad} A ${rad} ${rad} 0 0 1 ${cx + rad} ${cy} Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" transform="rotate(${rot} ${cx} ${cy})" />`;
      }

      case 'grid-dots': {
        const positions = item.positions || [];
        return positions.map(([dx, dy]) =>
          `<circle cx="${cx + dx}" cy="${cy + dy}" r="${item.dotR || 4.2}" fill="${item.dotFill || '#0f172a'}" />`
        ).join('');
      }

      case 'bars': {
        const count = item.count || 1;
        const gap = 8;
        const startX = cx - ((count - 1) * gap) / 2;
        let out = '';
        for (let i = 0; i < count; i++) {
          const x = startX + i * gap;
          out += `<line x1="${x}" y1="${cy - r}" x2="${x}" y2="${cy + r}" stroke="${stroke}" stroke-width="${sw + 0.6}" stroke-linecap="round" />`;
        }
        return `<g transform="rotate(${rot} ${cx} ${cy})">${out}</g>`;
      }

      default:
        return '';
    }
  }

  let uidCounter = 0;

  function renderCellSvg(cell, size) {
    const s = size || 90;
    if (!cell || cell.questionMark) {
      return `<svg viewBox="0 0 90 90" width="${s}" height="${s}" class="fig-cell-svg fig-qmark" aria-label="Tanda tanya">
        <rect x="2" y="2" width="86" height="86" rx="10" fill="#eff6ff" stroke="#3b82f6" stroke-width="2" stroke-dasharray="5 4" />
        <text x="45" y="55" text-anchor="middle" font-size="32" font-weight="700" fill="#1d4ed8">?</text>
      </svg>`;
    }

    const patternId = `hatch_${++uidCounter}`;
    const items = Array.isArray(cell) ? cell : (cell.items || [cell]);
    const content = items.map((it) => renderPrimitive(it, patternId)).join('');

    return `<svg viewBox="0 0 90 90" width="${s}" height="${s}" class="fig-cell-svg" role="img" aria-label="Diagram figural">
      <defs>
        <pattern id="${patternId}" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="6" stroke="#334155" stroke-width="2" />
        </pattern>
      </defs>
      <rect x="2" y="2" width="86" height="86" rx="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.8" />
      ${content}
    </svg>`;
  }

  function renderPromptVisual(visual) {
    if (!visual) return '';

    if (visual.kind === 'serial') {
      const cells = visual.panels.map((p) => `<div class="fig-panel">${renderCellSvg(p, 88)}</div>`).join('<span class="fig-arrow">→</span>');
      return `<div class="fig-board fig-serial">${cells}<span class="fig-arrow">→</span><div class="fig-panel">${renderCellSvg({ questionMark: true }, 88)}</div></div>`;
    }

    if (visual.kind === 'analogy') {
      return `<div class="fig-board fig-analogy">
        <div class="fig-panel">${renderCellSvg(visual.pair[0], 88)}</div>
        <span class="fig-rel">:</span>
        <div class="fig-panel">${renderCellSvg(visual.pair[1], 88)}</div>
        <span class="fig-rel fig-rel-double">::</span>
        <div class="fig-panel">${renderCellSvg(visual.pair[2], 88)}</div>
        <span class="fig-rel">:</span>
        <div class="fig-panel">${renderCellSvg({ questionMark: true }, 88)}</div>
      </div>`;
    }

    if (visual.kind === 'matrix') {
      const cells = visual.grid.map((cell) => `<div class="fig-matrix-cell">${renderCellSvg(cell, 84)}</div>`).join('');
      return `<div class="fig-board fig-matrix">${cells}</div>`;
    }

    if (visual.kind === 'number-table') {
      const rowsHtml = visual.rows
        .map((row) => {
          const cols = row
            .map((val) => {
              const isQ = val === '?';
              return `<td class="${isQ ? 'num-cell-q' : ''}">${isQ ? '?' : val}</td>`;
            })
            .join('');
          return `<tr>${cols}</tr>`;
        })
        .join('');
      return `<div class="num-table-wrap"><table class="num-table" aria-label="Tabel deret angka">${rowsHtml}</table></div>`;
    }

    if (visual.kind === 'data-table') {
      const esc = (v) =>
        String(v)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      const capHtml = visual.caption ? `<caption class="data-table-cap">${esc(visual.caption)}</caption>` : '';
      const headHtml = Array.isArray(visual.headers)
        ? `<thead><tr>${visual.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>`
        : '';
      const bodyHtml = (visual.rows || [])
        .map((row) => `<tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join('')}</tr>`)
        .join('');
      return `<div class="data-table-wrap"><table class="data-table" aria-label="Tabel data soal">${capHtml}${headHtml}<tbody>${bodyHtml}</tbody></table></div>`;
    }

    return '';
  }

  window.SKDApp.Figural = {
    renderCellSvg,
    renderPromptVisual
  };
})();
