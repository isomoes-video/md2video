import {code} from './community/highlight.mjs';

export const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const e = escapeHtml;
const text = (s) => typeof s === 'string' && s.trim().length > 0;

function checkList({bullets}, where, min = 1) {
  if (!Array.isArray(bullets) || bullets.length < min || bullets.length > 6 || !bullets.every(text)) {
    throw new Error(`${where} needs ${min}–6 text bullets`);
  }
}

function checkBars({bars, unit, legend}, where, min = 1, max = 6) {
  if (!Array.isArray(bars) || bars.length < min || bars.length > max ||
    bars.some((bar) => !text(bar?.label) || !Number.isFinite(bar.value) || bar.value < 0)) {
    throw new Error(`${where} needs ${min}–${max} bars with labels and non-negative numeric values`);
  }
  if (unit !== undefined && typeof unit !== 'string') throw new Error(`${where} needs a text unit`);
  if (legend !== undefined && !text(legend)) throw new Error(`${where} needs a text legend`);
}

function checkImage(block, where) {
  if (!text(block.image)) throw new Error(`${where} needs an image path`);
  const image = block.image.trim();
  if (/^[\\/]|^[a-z][a-z0-9+.-]*:/i.test(image) || image.split(/[\\/]/).includes('..')) {
    throw new Error(`${where} image must be a relative path inside the workspace`);
  }
  if (!/\.(png|jpe?g|webp|gif)$/i.test(image)) throw new Error(`${where} image must be a PNG, JPEG, WebP, or GIF file`);
  for (const [key, limit] of Object.entries({text: 200, caption: 80, alt: 160})) {
    if (block[key] !== undefined && (!text(block[key]) || block[key].length > limit)) {
      throw new Error(`${where} ${key} must be a non-empty string of at most ${limit} characters`);
    }
  }
}

const legend = (block) => block.legend ? `<div class="legend">${e(block.legend)}</div>` : '';
const grow = {selector: '.grow', from: {scaleX: 0}, to: {scaleX: 1}};

// Entries sharing a field are tried in order, with the general case last.
// The same entry drives discovery, validation and rendering, alone or inside a split.
export const components = {
  title: {
    guide: 'no body; optional subtitle, model (first scene only)',
    render: () => '',
  },
  steps: {
    field: 'bullets', guide: 'bullets: 2–6 ordered steps; auto for process headings',
    when: ({bullets}, title) => bullets?.length > 1 && /流程|步骤|阶段|工序|工作流|workflow|pipeline|\bsteps\b/i.test(title),
    validate: (b, where) => checkList(b, where, 2),
    render: ({bullets}, reveal) => `<div class="steps">${bullets.map((item, i) =>
      reveal(`step-${i}`, `<div class="step"><b>${String(i + 1).padStart(2, '0')}</b><span>${e(item)}</span></div>`)
    ).join('')}</div>`,
  },
  bullets: {
    field: 'bullets', guide: 'bullets: 1–6 short strings',
    validate: checkList,
    render: ({bullets}, reveal) => `<div class="bullets">${bullets.map((item, i) =>
      reveal(`bullet-${i}`, `<div class="bullet"><span class="accent">•</span><span>${e(item)}</span></div>`)
    ).join('')}</div>`,
  },
  metric: {
    field: 'bars', guide: 'one bar → number spotlight',
    when: ({bars}) => bars?.length === 1,
    validate: (b, where) => checkBars(b, where, 1, 1),
    render: ({bars: [bar], unit, legend}, reveal) => {
      const percent = unit === '%' && bar.value <= 100;
      const ring = percent ? `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/><circle class="arc" cx="50" cy="50" r="46" pathLength="100"/></svg>` : '';
      const label = `${e(bar.label)}${legend ? `<div class="legend">${e(legend)}</div>` : ''}`;
      const fit = percent ? ` style="--fit:${Math.floor(460 / (String(bar.value).length + 1))}px"` : '';
      return reveal('metric', `<div class="metric"><strong${fit}>${ring}${bar.value}<small>${e(unit)}</small></strong><div>${label}</div></div>`,
        percent ? {selector: '.arc', from: {strokeDashoffset: 100}, to: {strokeDashoffset: 100 - bar.value}} : undefined);
    },
  },
  trend: {
    field: 'bars', guide: 'bars: 2–6 equally spaced observations; auto for trend headings',
    when: ({bars}, title) => bars?.length > 1 && /趋势|走势|\btrend\b/i.test(title),
    validate: (b, where) => checkBars(b, where, 2),
    render: (block, reveal) => {
      const max = Math.max(...block.bars.map((bar) => bar.value)) || 1;
      const x = (i) => 100 * i / (block.bars.length - 1);
      const y = (i) => 100 - block.bars[i].value / max * 100;
      return `${legend(block)}<div class="trend">${block.bars.map((bar, i) => {
        const segment = i ? `<svg width="100%" height="100%"><line x1="${x(i - 1)}%" y1="${y(i - 1)}%" x2="${x(i)}%" y2="${y(i)}%" pathLength="1"/></svg>` : '';
        return reveal(`point-${i}`, `${segment}<b style="left:${x(i)}%;top:${y(i)}%">${bar.value}${e(block.unit)}</b><span style="left:${x(i)}%">${e(bar.label)}</span>`,
          i ? {selector: 'line', from: {strokeDashoffset: 1}, to: {strokeDashoffset: 0}} : undefined);
      }).join('')}</div>`;
    },
  },
  chart: {
    field: 'bars', guide: 'bars: 1–6 {label,value ≥ 0}; optional unit, legend',
    validate: checkBars,
    render: (block, reveal) => {
      const max = Math.max(...block.bars.map((bar) => bar.value)) || 1;
      return `${legend(block)}<div class="bars">${block.bars.map((bar, i) => reveal(`row-${i}`,
        `<div class="bar-label">${e(bar.label)} <span class="accent">${bar.value}${e(block.unit)}</span></div><div class="bar-track"><div class="bar grow" style="width:${bar.value / max * 100}%"></div></div>`, grow)
      ).join('')}</div>`;
    },
  },
  table: {
    field: 'columns', guide: 'comparison: columns: 2–4 headings, rows: 1–5 matching string arrays',
    validate: ({columns, rows}, where) => {
      if (!Array.isArray(columns) || columns.length < 2 || columns.length > 4 || !columns.every(text) ||
        !Array.isArray(rows) || !rows.length || rows.length > 5 ||
        rows.some((row) => !Array.isArray(row) || row.length !== columns.length || !row.every(text))) {
        throw new Error(`${where} needs 2–4 text columns and 1–5 matching rows`);
      }
    },
    render: ({columns, rows}, reveal) => {
      const row = (cells) => `<div class="table-row">${cells.map((cell) => `<div>${e(cell)}</div>`).join('')}</div>`;
      return `<div class="comparison">${reveal('head', row(columns))}${rows.map((cells, i) => reveal(`row-${i}`, row(cells))).join('')}</div>`;
    },
  },
  code,
  quote: {
    field: 'quote', guide: 'quote: string; optional attribution',
    validate: (b, where) => {
      if (!text(b.quote)) throw new Error(`${where} needs quote text`);
    },
    render: ({quote, attribution}, reveal) => reveal('quote',
      `<blockquote>${e(quote)}${attribution ? `<div class="attribution">${e(attribution)}</div>` : ''}</blockquote>`),
  },
  image: {
    field: 'image', guide: 'image: workspace PNG/JPEG/WebP/GIF path; optional caption, alt, text',
    validate: checkImage,
    render: (block, reveal, {title}) => {
      let column = reveal('image', `<img class="figure" src="${e(block.image)}" alt="${e(block.alt || title)}">`);
      if (block.caption) column += reveal('caption', `<div class="figure-caption">${e(block.caption)}</div>`);
      const intro = block.text ? reveal('text', `<div class="figure-text">${e(block.text)}</div>`) : '';
      return `<div class="image-layout${intro ? ' with-text' : ''}"><div class="figure-col">${column}</div>${intro}</div>`;
    },
  },
  text: {
    field: 'text', guide: 'text: short explanation (≤200 characters)',
    when: (b) => b.image === undefined,
    validate: (b, where) => {
      if (!text(b.text) || b.text.length > 200) throw new Error(`${where} needs text up to 200 characters`);
    },
    render: ({text}, reveal) => reveal('text', `<div class="prose">${e(text)}</div>`),
  },
};
