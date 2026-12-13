import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdir, mkdtemp, readFile, writeFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {validateSlides, buildTimeline} from '../video/data.mjs';
import {slidesFromMarkdown} from '../video/markdown.mjs';
import {createComposition} from '../video/html.mjs';

const resolve = (data) => validateSlides(data, data.slides.map(({slide_number}) => ({slide_number, narration: '旁白'})));
const single = (scene, theme) => resolve({theme, slides: [{slide_number: 1, title: '标题', ...scene}]});

test('content selects a stable theme and compatible components; pins and legacy decks take precedence', () => {
  const bullets = ['准备材料', '烘焙'];
  const data = {title: '制作流程', bullets};
  assert.equal(single(data).slides[0].layout, 'steps');
  assert.equal(single({...data, title: '两点建议'}).slides[0].layout, 'bullets');
  assert.equal(single({...data, layout: 'bullets'}, 'auto').slides[0].layout, 'bullets');
  assert.equal(single({...data, layout: 'bullets'}).theme, 'classic');
  assert.equal(single({code: 'print(1)'}).theme, 'blueprint');
  assert.equal(single({title: '年度财报', bullets}).theme, 'report');
  assert.equal(single({title: '一次访谈', quote: '回忆'}).theme, 'paper');
  assert.equal(single({title: 'API 教程'}, 'paper').theme, 'paper');
  const illustrated = resolve({slides: [
    {slide_number: 1, title: 'Rust API'},
    ...[2, 3, 4].map((slide_number) => ({slide_number, title: '示例', image: `${slide_number}.png`})),
  ]});
  assert.equal(illustrated.theme, 'atlas');
  const source = {accent: '#abcdef', slides: [{slide_number: 1, title: 'API 教程'}, {slide_number: 2, ...data}]};
  const result = resolve(source);
  assert.equal(result.accent, '#abcdef');
  assert.equal(result.theme, 'blueprint');
  assert.deepEqual(result.slides.map((s) => s.layout), ['title', 'steps']);
  assert.deepEqual(resolve(source), result);
  assert.equal(source.slides[1].layout, undefined);
});

test('Markdown maps headings and GFM structures into the same validated, narrated scenes', async () => {
  const source = await readFile('examples/adaptive-scenes/slides.md', 'utf8');
  const script = JSON.parse(await readFile('examples/adaptive-scenes/script.json', 'utf8'));
  const data = validateSlides(slidesFromMarkdown(source), script);
  assert.equal(data.theme, 'report');
  assert.deepEqual(data.slides.map((s) => s.layout), ['title', 'steps', 'table', 'split', 'trend', 'split', 'quote']);
  const [chart, metric] = data.slides[3].blocks;
  assert.equal(chart.layout, 'chart');
  assert.deepEqual(chart.bars.map((b) => b.value), [800, 200]);
  assert.equal(chart.unit, 'ms');
  assert.equal(metric.layout, 'metric');
  assert.equal(metric.bars[0].value, 75);
  assert.equal(metric.unit, '%');
  const [code, explanation] = data.slides[5].blocks;
  assert.equal(code.language, 'js');
  assert.equal(explanation.layout, 'text');
  const mixed = resolve(slidesFromMarkdown('# **测量**\n\n|对象|数值|\n|---|---|\n|甲|1s|\n|乙|900ms|')).slides[0];
  assert.equal(mixed.title, '测量');
  assert.equal(mixed.layout, 'table');
  assert.deepEqual(mixed.rows[1], ['乙', '900ms']);
});

test('rejects unsupported, ambiguous and malformed components before rendering', () => {
  for (const theme of ['../x', '__proto__', 'constructor', ['paper']]) {
    assert.throws(() => single({}, theme), /theme/);
  }
  assert.throws(() => single({layout: 'toString'}), /supported layout/);
  assert.throws(() => single({bullets: ['a'], code: 'b'}), /multiple component fields/);
  assert.throws(() => single({layout: 'steps', bullets: ['only']}), /bullets/);
  assert.throws(() => single({columns: ['A', 'B'], rows: [['incomplete']]}), /rows/);
  assert.throws(() => single({layout: 'metric', bars: [{label: 'a', value: -1}]}), /bars/);
  assert.throws(() => single({blocks: [{text: 'a'}]}), /two blocks/);
  assert.throws(() => single({blocks: [{quote: 'a'}, {blocks: []}]}), /block 2/);
  assert.throws(() => single({blocks: [{image: 'https://example.com/a.png'}, {text: 'b'}]}), /relative path/);
  assert.throws(() => slidesFromMarkdown('# A\n\none\n\ntwo\n\nthree'), /Slide 1/);
  assert.throws(() => slidesFromMarkdown('No heading'), /heading/);
});

test('split components have isolated targets and one left-to-right, frame-aligned reveal schedule', () => {
  const block = {bars: [{label: 'start', value: 0}, {label: '<end>', value: 0.25}]};
  const data = single({blocks: [block, block], revealSeconds: [0.21, 1, 2, 3]});
  const scenes = buildTimeline(data.slides, [4], 30, 0);
  const html = createComposition({scenes, theme: data.theme, fps: 30, width: 1920, height: 1080});
  const calls = [];
  const timeline = {fromTo: (...args) => calls.push(args), to() {}};
  runInNewContext(html.match(/<script>\n([\s\S]*?)<\/script>/)[1], {window: {}, gsap: {timeline: () => timeline}});
  const rows = calls.filter(([id]) => /-row-\d+$/.test(id));
  assert.equal(new Set(rows.map(([id]) => id)).size, 4);
  assert.deepEqual(rows.map((args) => args[3]), [0.2, 1, 2, 3]);
  assert.ok(rows.every(([target]) => html.includes(`id="${target.slice(1)}"`)));
  assert.match(html, /&lt;end&gt;/);
  assert.doesNotMatch(html, /<end>/);
});

test('highlighting, plain fallback and table cells never interpolate source markup as HTML', () => {
  const unsafe = '</script><img src=x onerror=alert(1)>';
  const data = resolve({theme: 'paper', slides: [
    {slide_number: 1, title: 'Code', code: `const val = "${unsafe}"`, language: 'js'},
    {slide_number: 2, title: 'Plain', code: unsafe, language: 'unregistered'},
    {slide_number: 3, title: 'Table', columns: ['A', 'B'], rows: [[unsafe, 'ok']]},
  ]});
  const scenes = buildTimeline(data.slides, [2, 2, 2], 30, 0);
  const html = createComposition({scenes, theme: data.theme, fps: 30, width: 1920, height: 1080});
  assert.match(html, /<span class="hljs-keyword">const/);
  assert.match(html, /<pre>&lt;\/script&gt;/);
  assert.doesNotMatch(html, /<img |<link |<script src="http/);
});

test('CLI stages both Markdown images, resolves the override, and prefers an explicit JSON deck', async () => {
  await mkdir('/tmp/opencode', {recursive: true});
  const workspace = await mkdtemp('/tmp/opencode/md2video-visuals-');
  const prepare = (...args) => execFileSync(process.execPath,
    ['scripts/render_video.mjs', '--workspace', workspace, '--silent', '--prepare-only', ...args], {stdio: 'pipe'});
  const timeline = async () => JSON.parse(await readFile(`${workspace}/video-work/timeline.json`, 'utf8'));
  await writeFile(`${workspace}/script.json`, JSON.stringify([{slide_number: 1, narration: '说明'}]));
  await writeFile(`${workspace}/slides.md`, '# 两张图\n\n![左](甲.png "图一")\n\n![右](乙.png "图二")');
  await writeFile(`${workspace}/甲.png`, 'left');
  await writeFile(`${workspace}/乙.png`, 'right');
  prepare('--theme', 'blueprint');
  const props = await timeline();
  assert.equal(props.theme, 'blueprint');
  const [left, right] = props.scenes[0].blocks;
  assert.equal(left.caption, '图一');
  assert.equal(await readFile(`${workspace}/video-work/${left.image}`, 'utf8'), 'left');
  assert.equal(await readFile(`${workspace}/video-work/${right.image}`, 'utf8'), 'right');
  await writeFile(`${workspace}/slides.json`, JSON.stringify({slides: [{slide_number: 1, layout: 'title', title: 'JSON'}]}));
  prepare();
  assert.equal((await timeline()).scenes[0].title, 'JSON');
});
