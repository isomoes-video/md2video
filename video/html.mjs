import {readFileSync} from 'node:fs';
import {components, escapeHtml} from './components.mjs';
import {themes} from './themes.mjs';

export {escapeHtml};
const baseStyles = readFileSync(new URL('./styles.css', import.meta.url), 'utf8');

// Collect reveals first so different components can share a single narration clock.
function renderScene(scene, {fps, theme, subtitles, total, animations, styles}) {
  const id = `scene-${scene.slide_number}`;
  const start = scene.from / fps;
  const length = scene.durationInFrames / fps;
  const narration = scene.narrationFrames / fps;
  const design = themes[theme];
  const entry = design.entry ?? {y: 28};
  const reveal = (target, html) => `<div id="${target}" class="reveal">${html}</div>`;
  const tween = (target, from, to, at, duration) => {
    const end = {...to, duration: Math.min(duration, length - at), ease: 'none', immediateRender: false};
    animations.push(`tl.fromTo('#${target}', ${JSON.stringify(from)}, ${JSON.stringify(end)}, ${start + at});`);
  };
  function enter(target, at, effect) {
    tween(target, {opacity: 0, ...entry}, {opacity: 1, x: 0, y: 0, scale: 1}, at, 0.45);
    if (effect) tween(`${target} ${effect.selector}`, effect.from, effect.to, at, 0.7);
  }
  function header(name, html, at) {
    enter(`${id}-${name}`, Math.min(at, narration / 3));
    return reveal(`${id}-${name}`, html);
  }

  const hero = scene.layout === 'title';
  let heading = header('title', `<h1 class="${hero ? 'hero' : ''}">${escapeHtml(scene.title)}</h1>`, 0);
  if (scene.subtitle) heading += header('subtitle', `<div class="subtitle">${escapeHtml(scene.subtitle)}</div>`, 0.2);
  if (scene.model && scene.slide_number === 1) heading += header('model', `<div class="model">${escapeHtml(scene.model)}</div>`, 0.3);
  let art = '';
  if (hero && theme !== 'classic') {
    const layers = [0, 1, 2].map((i) => {
      const target = `${id}-art-${i}`;
      tween(target, {opacity: 0, y: 32}, {opacity: 1, y: 0}, Math.min(0.15 + i * 0.25, narration / 2), 0.6);
      return `<div id="${target}" class="reveal"><i></i></div>`;
    });
    art = `<div class="art-frame"><div class="art">${layers.join('')}</div></div>`;
  }

  const beats = [];
  const body = (scene.blocks ?? [scene]).map((block, index) => {
    const component = components[block.layout];
    const prefix = scene.blocks ? `${id}-block-${index}` : id;
    const html = component.render(block, (name, markup, effect) => {
      const target = `${prefix}-${name}`;
      beats.push({target, effect});
      return reveal(target, markup);
    }, {title: scene.title, escapeHtml, addStyle: (css) => styles.add(css)});
    return `<div class="component" data-component="${block.layout}">${html}</div>`;
  }).join('');
  // Leave enough time for the last animation to settle, even in a short scene.
  const first = Math.min(0.55, narration / (beats.length + 2));
  const last = narration - Math.min(1.2, narration / 2);
  const spacing = beats.length > 1
    ? Math.min((narration - first) / beats.length, (last - first) / (beats.length - 1)) : 0;
  let previous = 0;
  beats.forEach(({target, effect}, i) => {
    const automatic = theme === 'classic'
      ? Math.min(0.55 + 0.7 * i, narration * (i + 1) / (beats.length + 2))
      : first + spacing * i;
    const frame = Math.round((scene.revealSeconds?.[i] ?? automatic) * fps);
    const at = Math.max(previous, Math.min(frame, scene.narrationFrames - 1) / fps);
    enter(target, at, effect);
    previous = at;
  });

  const captions = subtitles ? (scene.cues ?? []).map((cue, i) => {
    const end = Math.min(cue.end, narration);
    if (cue.start >= end) return '';
    const target = `${id}-cue-${i}`;
    animations.push(`tl.set('#${target}', {opacity: 1}, ${start + cue.start});`, `tl.set('#${target}', {opacity: 0}, ${start + end});`);
    return `<div id="${target}" class="caption">${escapeHtml(cue.text)}</div>`;
  }).join('') : '';
  const fade = Math.max(1, Math.min(Math.round(fps * 0.25), scene.durationInFrames - 1)) / fps;
  tween(id, {opacity: 1}, {opacity: 0}, length - fade, fade);
  const audio = scene.audio ? `<audio id="${id}-audio" src="${escapeHtml(scene.audio)}" data-start="${start}" data-duration="${narration}" data-track-index="1"></audio>` : '';
  return `<section id="${id}" class="clip scene" data-layout="${scene.layout}" data-start="${start}" data-duration="${length}" data-track-index="0">
    <div class="rule"></div><header>${heading}</header>${art}
    ${hero ? '' : `<div class="body">${body}</div>`}
    ${captions}<div class="counter">${scene.slide_number} / ${total}</div>
  </section>${audio}`;
}

export function createComposition({scenes, fps, width, height, theme = 'classic', accent, subtitles}) {
  const animations = [];
  const styles = new Set([baseStyles, themes[theme].css]);
  const duration = scenes.reduce((sum, scene) => sum + scene.durationInFrames, 0) / fps;
  const markup = scenes.map((scene) => renderScene(scene, {
    fps, theme, subtitles, total: scenes.length, animations, styles,
  })).join('\n');
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>md2video</title>
<style>
html, body, #stage { margin: 0; width: ${width}px; height: ${height}px; overflow: hidden; }
#stage { --accent: ${accent ?? themes[theme].accent}; }
${[...styles].map((css) => typeof css === 'function' ? css(themes[theme]) : css).join('\n')}
</style></head><body>
<div id="stage" data-theme="${theme}" data-composition-id="md2video" data-start="0" data-duration="${duration}" data-width="${width}" data-height="${height}" data-fps="${fps}">
${markup}
</div>
<script src="assets/gsap.min.js"></script>
<script>
const tl = gsap.timeline({paused: true});
${animations.join('\n')}
// Keep the animation clock alive through the final frame.
tl.to({}, {duration: ${duration}}, 0);
window.__timelines = {md2video: tl};
</script></body></html>\n`;
}
