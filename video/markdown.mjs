import {marked} from 'marked';

// Read structure only. No Markdown-generated HTML is passed to the composition.
function plain(token) {
  if (token.type === 'br' || token.type === 'space') return '\n';
  return token.tokens?.map(plain).join('') ?? token.text ?? '';
}

// Accept only one shared suffix: never silently convert or compare mixed units.
const quantity = /^((?:0|[1-9]\d{0,9})(?:\.\d{1,4})?)\s*([%‰℃°×a-zA-Z/\p{Script=Han}]{1,8})?$/u;

function table(token) {
  const columns = token.header.map(plain);
  const rows = token.rows.map((row) => row.map(plain));
  if (columns.length === 2 && rows.length) {
    const values = rows.map(([, value]) => quantity.exec(value));
    if (values.every((match) => match && match[2] === values[0][2])) {
      const bars = rows.map(([label], i) => ({label, value: Number(values[i][1])}));
      return {bars, unit: values[0][2], legend: columns.join(' · ')};
    }
  }
  return {columns, rows};
}

function content(token, number) {
  switch (token.type) {
    case 'list': {
      if (token.items.some((item) => item.tokens.some((t) => t.type === 'list'))) {
        throw new Error(`Slide ${number}: use a flat list`);
      }
      const bullets = token.items.map(plain);
      return token.ordered && bullets.length > 1 ? {layout: 'steps', bullets} : {bullets};
    }
    case 'table': return table(token);
    case 'code': return {code: token.text, language: token.lang?.split(/\s+/)[0] || undefined};
    case 'blockquote': return {quote: plain(token)};
    case 'paragraph': {
      const image = token.tokens.find((t) => t.type === 'image');
      if (!image) return {text: plain(token)};
      if (token.tokens.length > 1) throw new Error(`Slide ${number}: put each image in its own paragraph`);
      return {image: image.href, caption: image.title || undefined, alt: image.text || undefined};
    }
    default: throw new Error(`Slide ${number}: unsupported Markdown block: ${token.type}`);
  }
}

export function slidesFromMarkdown(markdown) {
  const sections = [];
  for (const token of marked.lexer(markdown.replace(/^\uFEFF/, ''))) {
    if (token.type === 'space' || token.type === 'hr') continue;
    if (token.type === 'heading') {
      sections.push({slide_number: sections.length + 1, title: plain(token), blocks: []});
      continue;
    }
    if (!sections.length) throw new Error('slides.md must start with a heading');
    sections.at(-1).blocks.push(content(token, sections.length));
  }
  if (!sections.length) throw new Error('slides.md must contain at least one heading');
  const slides = sections.map(({blocks, ...scene}) => {
    if (blocks.length > 2) throw new Error(`Slide ${scene.slide_number}: split more than two Markdown blocks across headings`);
    if (blocks.length === 2) return {...scene, blocks};
    if (scene.slide_number === 1 && blocks[0]?.text) return {...scene, subtitle: blocks[0].text};
    return {...scene, ...blocks[0]};
  });
  return {theme: 'auto', slides};
}
