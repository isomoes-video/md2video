import {components} from './components.mjs';
import {chooseTheme, themes} from './themes.mjs';

const legacyLayouts = ['title', 'bullets', 'chart', 'code', 'quote', 'image'];
const sceneFields = ['slide_number', 'title', 'subtitle', 'model', 'durationSeconds', 'revealSeconds'];
const auto = (value) => value === undefined || value === 'auto';

function resolveComponent(block, title, where, nested = false) {
  if (!block || typeof block !== 'object' || Array.isArray(block) ||
    (nested && (block.blocks !== undefined || sceneFields.some((key) => key in block)))) {
    throw new Error(`${where} must be a content component without nested scenes`);
  }
  let {layout} = block;
  if (auto(layout)) {
    const matches = Object.entries(components).filter(([, c]) =>
      c.field && block[c.field] !== undefined && (!c.when || c.when(block, title)));
    if (new Set(matches.map(([, c]) => c.field)).size > 1) {
      throw new Error(`${where} has multiple component fields; use blocks for two components`);
    }
    layout = matches[0]?.[0];
    if (!layout && !nested && Object.keys(block).every((key) => sceneFields.includes(key) || key === 'layout')) {
      layout = 'title';
    }
  }
  if (typeof layout !== 'string' || !Object.hasOwn(components, layout) || (nested && layout === 'title')) {
    throw new Error(`${where} needs a supported layout: ${Object.keys(components).join(', ')}`);
  }
  components[layout].validate?.(block, where);
  return {...block, layout};
}

export function validateSlides(data, script) {
  if (!data || !Array.isArray(data.slides) || data.slides.length === 0) {
    throw new Error('slides.json must contain a non-empty slides array');
  }
  if (!Array.isArray(script) || script.length !== data.slides.length) {
    throw new Error('script.json and slides.json must have the same slide count');
  }
  if (data.accent !== undefined && (typeof data.accent !== 'string' || !/^#[0-9a-f]{6}$/i.test(data.accent))) {
    throw new Error('accent must be a six-digit hex color');
  }
  if (!auto(data.theme) && (typeof data.theme !== 'string' || !Object.hasOwn(themes, data.theme))) {
    throw new Error(`Unknown theme: choose auto, ${Object.keys(themes).join(', ')}`);
  }
  const slides = data.slides.map((slide, index) => {
    const number = index + 1;
    if (slide?.slide_number !== number || script[index]?.slide_number !== number) {
      throw new Error(`Slides and narration must be ordered consecutively from 1 (slide ${number})`);
    }
    if (typeof script[index].narration !== 'string' || !script[index].narration.trim()) {
      throw new Error(`Missing narration for slide ${number}`);
    }
    if (typeof slide.title !== 'string' || !slide.title.trim()) throw new Error(`Slide ${number} needs a title`);
    if (slide.durationSeconds !== undefined && (!Number.isFinite(slide.durationSeconds) || slide.durationSeconds <= 0)) {
      throw new Error(`Slide ${number} durationSeconds must be positive`);
    }
    if (slide.revealSeconds !== undefined && (!Array.isArray(slide.revealSeconds) ||
      slide.revealSeconds.some((t, i, a) => !Number.isFinite(t) || t < 0 || (i > 0 && t < a[i - 1])))) {
      throw new Error(`Slide ${number} revealSeconds must be ordered non-negative times`);
    }
    if (slide.blocks === undefined && slide.layout !== 'split') {
      return resolveComponent(slide, slide.title, `Slide ${number}`);
    }
    if ((!auto(slide.layout) && slide.layout !== 'split') || !Array.isArray(slide.blocks) ||
      slide.blocks.length !== 2 || Object.values(components).some((c) => c.field && c.field in slide)) {
      throw new Error(`Slide ${number} needs exactly two blocks and no other body fields for a split`);
    }
    const blocks = slide.blocks.map((block, i) => resolveComponent(block, slide.title, `Slide ${number} block ${i + 1}`, true));
    return {...slide, layout: 'split', blocks};
  });
  const legacy = data.theme === undefined && data.slides.every((slide) => legacyLayouts.includes(slide.layout));
  const theme = legacy ? 'classic' : auto(data.theme) ? chooseTheme(slides) : data.theme;
  return {...data, slides, theme, accent: data.accent ?? themes[theme].accent};
}

export function parseSrt(text) {
  const timestamp = (value) => {
    const m = value.match(/^(\d+):(\d{2}):(\d{2})[,.](\d{3})$/);
    if (!m) throw new Error(`Invalid SRT timestamp: ${value}`);
    return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000;
  };
  return text.replace(/^\uFEFF/, '').replace(/\r/g, '').trim().split(/\n\s*\n/).filter(Boolean).map((block) => {
    const lines = block.split('\n');
    const at = lines.findIndex((line) => line.includes('-->'));
    if (at < 0) throw new Error('Invalid SRT cue: missing timestamp');
    const times = lines[at].split(/\s*-->\s*/);
    const start = timestamp(times[0]);
    const end = timestamp(times[1]);
    if (end <= start) throw new Error('SRT cue end must be after its start');
    return {start, end, text: lines.slice(at + 1).join('\n')};
  });
}

export function buildTimeline(slides, durations, fps, gapSeconds) {
  if (!Number.isInteger(fps) || fps < 1 || fps > 120) throw new Error('fps must be an integer from 1 to 120');
  if (!Number.isFinite(gapSeconds) || gapSeconds < 0) throw new Error('slide-gap must be non-negative');
  let from = 0;
  return slides.map((slide, i) => {
    const seconds = durations[i];
    if (!Number.isFinite(seconds) || seconds <= 0) throw new Error(`Invalid audio duration for slide ${i + 1}`);
    if (slide.revealSeconds?.some((t) => t >= seconds)) throw new Error(`Slide ${i + 1} reveal time exceeds narration duration`);
    const narrationFrames = Math.ceil(seconds * fps);
    const durationInFrames = narrationFrames + (i < slides.length - 1 ? Math.ceil(gapSeconds * fps) : 0);
    const scene = {...slide, from, narrationFrames, durationInFrames};
    from += durationInFrames;
    return scene;
  });
}
