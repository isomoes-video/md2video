import {readFileSync} from 'node:fs';
import hljs from 'highlight.js/lib/common';

// Highlight.js (BSD-3-Clause): run on the host, inline just the selected stylesheet.
export const code = {
  field: 'code', guide: 'code: string; optional language for syntax highlighting',
  validate: ({code, language}, where) => {
    if (typeof code !== 'string' || !code.trim()) throw new Error(`${where} needs code`);
    if (language !== undefined && (typeof language !== 'string' || !language.trim())) throw new Error(`${where} needs a language name`);
  },
  render: ({code, language}, reveal, {escapeHtml, addStyle}) => {
    if (!language || !hljs.getLanguage(language)) return reveal('code', `<pre>${escapeHtml(code)}</pre>`);
    addStyle(highlightStyle);
    const body = hljs.highlight(code, {language, ignoreIllegals: true}).value;
    return reveal('code', `<pre class="hljs">${body}</pre>`);
  },
};

function highlightStyle({codeStyle = 'github-dark'}) {
  const file = import.meta.resolve(`highlight.js/styles/${codeStyle}.min.css`);
  return readFileSync(new URL(file), 'utf8');
}
