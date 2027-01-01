'use strict';

const { fmtNum } = require('../utils/language');
const { esc, stripFrontmatter } = require('../utils/text');
const { renderEmbedHtml, matchStandaloneEmbedLine } = require('./embeds');
const { extractFootnoteDefinitions } = require('./footnotes');
const { renderInline } = require('./inline');
const { fenceOpen, isFenceClose } = require('../utils/preprocess');
const { I18N } = require('../i18n/index');

const CODE_LANG_NAMES = {
  js: 'JavaScript', javascript: 'JavaScript', mjs: 'JavaScript', cjs: 'JavaScript',
  ts: 'TypeScript', typescript: 'TypeScript',
  jsx: 'JSX', tsx: 'TSX',
  py: 'Python', python: 'Python',
  html: 'HTML', htm: 'HTML', xml: 'XML',
  css: 'CSS', scss: 'SCSS', sass: 'Sass', less: 'Less',
  json: 'JSON', yaml: 'YAML', yml: 'YAML', toml: 'TOML',
  sh: 'Bash', bash: 'Bash', zsh: 'Zsh', shell: 'Shell', powershell: 'PowerShell', ps1: 'PowerShell',
  sql: 'SQL', md: 'Markdown', markdown: 'Markdown',
  c: 'C', cpp: 'C++', 'c++': 'C++', cs: 'C#', csharp: 'C#',
  java: 'Java', kt: 'Kotlin', kotlin: 'Kotlin', swift: 'Swift',
  go: 'Go', rust: 'Rust', rs: 'Rust', php: 'PHP', rb: 'Ruby', ruby: 'Ruby',
  dart: 'Dart', r: 'R', tex: 'LaTeX', latex: 'LaTeX', diff: 'Diff', ini: 'INI', dockerfile: 'Dockerfile'
};

function formatCodeLangLabel(rawLang) {
  const token = String(rawLang || '').trim().split(/[\s{]/)[0].toLowerCase();
  if (!token) return 'CODE';
  return CODE_LANG_NAMES[token] || token.toUpperCase();
}

// Raw SVG from a note must not be able to run code (the live preview is same-origin with Obsidian).
const SVG_BLOCKED_TAGS = new Set(['script', 'iframe', 'object', 'embed', 'meta', 'link', 'base', 'form', 'frame', 'frameset']);

function sanitizeInlineSvg(raw) {
  if (typeof DOMParser === 'undefined') return esc(raw);
  const doc = new DOMParser().parseFromString(String(raw || ''), 'text/html');
  for (const el of [...doc.body.querySelectorAll('*')]) {
    if (SVG_BLOCKED_TAGS.has(el.localName.toLowerCase())) {
      el.remove();
      continue;
    }
    for (const attr of [...el.attributes]) {
      // Browsers ignore whitespace and control characters inside "javascript:".
      const value = attr.value.replace(/[\u0000-\u0020]+/g, '').toLowerCase();
      if (/^on/i.test(attr.name) || attr.name === 'srcdoc' || /javascript:|vbscript:|data:text\/html/.test(value)) {
        el.removeAttribute(attr.name);
      }
    }
  }
  return doc.body.innerHTML;
}

const LIST_ITEM_RE = /^([ \t]*)([-*+]|\d+\.)[ \t]+(.*)$/;
const indentOf = line => line.match(/^[ \t]*/)[0].replace(/\t/g, '    ').length;
const startsBlock = text => /^(`{3,}|~{3,}|>|#{1,6}\s|\$\$|<svg\b)/i.test(text);

// Collects one list, including nested levels and indented continuation lines.
function readList(lines, start) {
  const items = [];
  let i = start;
  while (i < lines.length) {
    const line = lines[i];
    const match = line.match(LIST_ITEM_RE);
    if (match) {
      items.push({ indent: indentOf(line), ordered: /\d/.test(match[2]), number: parseInt(match[2], 10), text: [match[3]] });
      i++;
      continue;
    }
    if (!line.trim()) {
      const next = lines[i + 1];
      if (next !== undefined && (LIST_ITEM_RE.test(next) || (next.trim() && indentOf(next) > items[0].indent + 1))) {
        i++;
        continue;
      }
      break;
    }
    const last = items[items.length - 1];
    if (indentOf(line) > last.indent + 1 && !startsBlock(line.trim())) {
      last.text.push(line.trim());
      i++;
      continue;
    }
    break;
  }
  return { items, next: i };
}

function renderList(items, inlineOpts, dirAttr) {
  const inline = parts => parts.map(part => renderInline(part, inlineOpts)).join('<br>');
  const stack = [];
  let html = '';
  const top = () => stack[stack.length - 1];
  const open = item => {
    const tag = item.ordered ? 'ol' : 'ul';
    const start = item.ordered && item.number !== 1 ? ` start="${item.number}"` : '';
    html += `<${tag}${start}${dirAttr}>`;
    stack.push({ indent: item.indent, ordered: item.ordered, tag });
  };
  const close = () => { html += `</li></${stack.pop().tag}>`; };

  for (const item of items) {
    if (!stack.length || item.indent >= top().indent + 2) {
      open(item);
    } else {
      while (stack.length > 1 && item.indent < top().indent) close();
      if (top().ordered !== item.ordered) {
        close();
        open(item);
      } else {
        html += '</li>';
      }
    }
    const [first, ...rest] = item.text;
    const task = first.match(/^\[([ xX])\]\s*(.*)$/);
    if (task) {
      const checked = task[1].toLowerCase() === 'x';
      html += `<li class="nora-task-item${checked ? ' is-checked' : ''}"${dirAttr}><label class="nora-task-label"><input type="checkbox" class="nora-task-cb"${checked ? ' checked' : ''}><span class="nora-task-text">${inline([task[2], ...rest])}</span></label>`;
    } else {
      html += `<li${dirAttr}>${inline(item.text)}`;
    }
  }
  while (stack.length) close();
  return html;
}

// ":---:" style separator cells set the column alignment.
function tableAlignments(separator) {
  return separator.trim().replace(/^\||\|$/g, '').split('|').map(cell => {
    const c = cell.trim();
    const align = c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : c.startsWith(':') ? 'left' : '';
    return align ? ` style="text-align:${align}"` : '';
  });
}

const CALLOUT_META = {
  note:      { cls: 'note',     icon: '📝' },
  abstract:  { cls: 'abstract', icon: '📋' },
  summary:   { cls: 'abstract', icon: '📋' },
  tldr:      { cls: 'abstract', icon: '📋' },
  info:      { cls: 'info',     icon: 'ℹ️' },
  todo:      { cls: 'todo',     icon: '☑️' },
  tip:       { cls: 'tip',      icon: '🔥' },
  hint:      { cls: 'tip',      icon: '🔥' },
  important: { cls: 'tip',      icon: '🔥' },
  success:   { cls: 'success',  icon: '✅' },
  check:     { cls: 'success',  icon: '✅' },
  done:      { cls: 'success',  icon: '✅' },
  question:  { cls: 'question', icon: '❓' },
  help:      { cls: 'question', icon: '❓' },
  faq:       { cls: 'question', icon: '❓' },
  warning:   { cls: 'warning',  icon: '⚠️' },
  caution:   { cls: 'warning',  icon: '⚠️' },
  attention: { cls: 'warning',  icon: '⚠️' },
  failure:   { cls: 'danger',   icon: '❌' },
  fail:      { cls: 'danger',   icon: '❌' },
  missing:   { cls: 'danger',   icon: '❌' },
  danger:    { cls: 'danger',   icon: '⚡' },
  error:     { cls: 'danger',   icon: '⚡' },
  bug:       { cls: 'danger',   icon: '🐞' },
  example:   { cls: 'example',  icon: '🧪' },
  quote:     { cls: 'quote',    icon: '❝' },
  cite:      { cls: 'quote',    icon: '❝' }
};

function renderMarkdown(md, opts = {}) {
  const { forExport = false, attachmentsMap = null, lang = 'fa', mermaidMap = null, mathMap = null, autoDir = false, ctx: parentCtx = null } = opts;
  const dirAttr = autoDir ? ' dir="auto"' : '';
  const r = I18N[lang].reader;
  const isNested = Boolean(parentCtx);
  // Quotes and callouts share footnotes and ids with the document around them.
  let lines;
  let ctx = parentCtx;
  if (isNested) {
    lines = String(md).split('\n');
  } else {
    const extracted = extractFootnoteDefinitions(stripFrontmatter(md));
    lines = extracted.cleanLines;
    ctx = { fnState: { list: [], byKey: new Map() }, fnDefs: extracted.fnDefs, nextId: 0 };
  }
  const { fnState, fnDefs } = ctx;
  const inlineOpts = { forExport, attachmentsMap, lang, fnState, fnDefs, inFootnote: false, mathMap };
  const nested = source => (source.trim() ? renderMarkdown(source, { ...opts, ctx }).html : '');

  let html = '', i = 0;
  const headings = [];
  const isHr = s => /^(---+|\*\*\*+|___+)$/.test(s);
  const isTable = n => n + 1 < lines.length && lines[n].includes('|') && /^\s*\|?[\s:|-]+\|?\s*$/.test(lines[n + 1]) && lines[n + 1].includes('-');

  while (i < lines.length) {
    let l = lines[i], t = l.trim();
    if (!t) { i++; continue; }

    const fence = fenceOpen(t);
    if (fence) {
      const langCode = fence.info, code = [];
      i++;
      while (i < lines.length && !isFenceClose(lines[i], fence)) code.push(lines[i++]);
      if (i < lines.length) i++;
      if (/^mermaid(?:\s|$|\{)/i.test(langCode)) {
        const rawMmd = code.join('\n').trim();
        const svgs = mermaidMap ? mermaidMap.get(rawMmd) : null;
        html += `<div class="nora-mermaid-wrap">${
          svgs
            ? `<div class="nora-mermaid-svg nora-mermaid-light">${svgs.light}</div><div class="nora-mermaid-svg nora-mermaid-dark">${svgs.dark}</div>`
            : `<pre class="nora-mermaid-fallback"><code class="language-mermaid">${esc(rawMmd)}</code></pre>`
        }</div>`;
      } else if (/^svg(?:\s|$|\{)/i.test(langCode) && /<svg\b[\s\S]*<\/svg>/i.test(code.join('\n'))) {
        const rawSvg = sanitizeInlineSvg(code.join('\n').trim());
        html += `<div class="nora-svg-wrap">${rawSvg}</div>`;
      } else {
        const langLabel = formatCodeLangLabel(langCode);
        const langClass = langCode ? ` class="language-${esc(langCode.split(/[\s{]/)[0])}"` : '';
        html += `<div class="nora-code-block"><div class="nora-code-head"><span class="nora-code-lang"><span class="nora-code-dots" aria-hidden="true"><i></i><i></i><i></i></span>${esc(langLabel)}</span><button type="button" class="nora-code-copy" aria-label="${esc(r.copyCode)}">${esc(r.copyCode)}</button></div><pre><code${langClass}>${esc(code.join('\n'))}</code></pre></div>`;
      }
      continue;
    }

    if (/^\$\$/.test(t)) {
      let tex = '';
      const single = t.match(/^\$\$(.+)\$\$$/);
      if (single) {
        tex = single[1].trim();
        i++;
      } else {
        const buf = [];
        const firstRest = t.slice(2).trim();
        if (firstRest) buf.push(firstRest);
        i++;
        while (i < lines.length) {
          const cur = lines[i].trim();
          if (cur === '$$') { i++; break; }
          if (/\$\$$/.test(cur)) {
            const before = cur.slice(0, -2).trim();
            if (before) buf.push(before);
            i++;
            break;
          }
          buf.push(lines[i]);
          i++;
        }
        tex = buf.join('\n').trim();
      }
      const renderedMath = mathMap ? (mathMap.get('D::' + tex) || '') : '';
      html += `<div class="nora-math-block">${
        renderedMath
          ? `<div class="nora-math-inner">${renderedMath}</div>`
          : `<pre class="nora-math-fallback"><code>$$\n${esc(tex)}\n$$</code></pre>`
      }</div>`;
      continue;
    }

    if (/^<svg\b/i.test(t)) {
      const svgLines = [lines[i]];
      let closed = /<\/svg>/i.test(lines[i]);
      i++;
      while (!closed && i < lines.length) {
        svgLines.push(lines[i]);
        if (/<\/svg>/i.test(lines[i])) closed = true;
        i++;
      }
      const rawSvg = sanitizeInlineSvg(svgLines.join('\n').trim());
      html += `<div class="nora-svg-wrap">${rawSvg}</div>`;
      continue;
    }

    const chMatch = t.match(/^:::NORA_CHAPTER_START::(.+?):::$/);
    if (chMatch) {
      const chTitle = chMatch[1].trim();
      const id = 'chapter-' + ctx.nextId++;
      headings.push({ level: 0, text: chTitle, id, isChapter: true });
      html += `<div class="nora-chapter-banner" id="${id}" data-nora-chapter="true"${dirAttr}><span class="nora-chapter-icon" aria-hidden="true">📝</span><span class="nora-chapter-name">${esc(chTitle)}</span></div>`;
      i++;
      continue;
    }

    if (/^#{1,6}\s/.test(t)) {
      let m = t.match(/^(#{1,6})\s+(.*)$/), level = m[1].length, text = m[2].replace(/\s+#+\s*$/, '');
      const isNoraChapter = text.startsWith('NORA_CHAPTER_START::');
      if (isNoraChapter) text = text.slice('NORA_CHAPTER_START::'.length).trim();
      const id = 'section-' + ctx.nextId++;
      text = text.replace(/\*\*(.*?)\*\*/g, '$1').replace(/__(.*?)__/g, '$1');
      headings.push({ level, text, id, isChapter: isNoraChapter });
      html += `<h${level} id="${id}"${isNoraChapter ? ' data-nora-chapter="true"' : ''}${dirAttr}>${renderInline(text, inlineOpts)}</h${level}>`;
      i++;
      continue;
    }

    if (isHr(t)) { html += '<hr>'; i++; continue; }

    const standalone = matchStandaloneEmbedLine(t);
    if (standalone) {
      html += renderEmbedHtml(standalone.target, standalone.caption, {
        block: true,
        isStandardMdImg: standalone.isStandardMdImg,
        linkUrl: standalone.linkUrl || '',
        forExport,
        attachmentsMap,
        lang
      });
      i++;
      continue;
    }

    if (/^>\s?/.test(t)) {
      let q = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) q.push(lines[i++].replace(/^\s*>\s?/, ''));
      const calloutMatch = q[0] && q[0].trim().match(/^\[!([a-zA-Z0-9_-]+)\]([+-])?(?:\s+(.*))?$/);
      if (calloutMatch) {
        const rawType = calloutMatch[1].toLowerCase();
        const fold = calloutMatch[2] || '';
        const customTitle = (calloutMatch[3] || '').trim();
        const meta = CALLOUT_META[rawType] || { cls: 'note', icon: 'ℹ️' };
        const titleText = customTitle || (rawType.charAt(0).toUpperCase() + rawType.slice(1));
        const bodyRaw = q.slice(1).join('\n').trim();
        const bodyHtml = nested(bodyRaw);
        if (fold === '+' || fold === '-') {
          html += `<details class="nora-callout nora-callout-${meta.cls}"${fold === '+' ? ' open' : ''}${dirAttr}><summary class="nora-callout-title"><span class="nora-callout-icon" aria-hidden="true">${meta.icon}</span><span class="nora-callout-label">${renderInline(titleText, inlineOpts)}</span><span class="nora-callout-chevron" aria-hidden="true"></span></summary>${bodyHtml ? `<div class="nora-callout-body">${bodyHtml}</div>` : ''}</details>`;
        } else {
          html += `<div class="nora-callout nora-callout-${meta.cls}"${dirAttr}><div class="nora-callout-title"><span class="nora-callout-icon" aria-hidden="true">${meta.icon}</span><span class="nora-callout-label">${renderInline(titleText, inlineOpts)}</span></div>${bodyHtml ? `<div class="nora-callout-body">${bodyHtml}</div>` : ''}</div>`;
        }
      } else {
        html += `<blockquote${dirAttr}>${nested(q.join('\n'))}</blockquote>`;
      }
      continue;
    }

    if (isTable(i)) {
      const align = tableAlignments(lines[i + 1]);
      const rows = [];
      while (i < lines.length && lines[i].includes('|')) {
        const rawLine = lines[i].trim();
        const cells = rawLine.replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(x => x.replace(/\\\|/g, '|').trim());
        if (!/^\|?[\s:|-]+\|?$/.test(rawLine)) rows.push(cells);
        i++;
      }
      if (rows.length) {
        const cell = (tag, value, j) => `<${tag}${align[j] || ''}${dirAttr}>${renderInline(value, inlineOpts)}</${tag}>`;
        html += '<table><thead><tr>' + rows[0].map((x, j) => cell('th', x, j)).join('') + '</tr></thead><tbody>' +
          rows.slice(1).map(row => '<tr>' + rows[0].map((_, j) => cell('td', row[j] || '', j)).join('') + '</tr>').join('') +
          '</tbody></table>';
      }
      continue;
    }

    if (LIST_ITEM_RE.test(l)) {
      const list = readList(lines, i);
      i = list.next;
      html += renderList(list.items, inlineOpts, dirAttr);
      continue;
    }

    let para = [t];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(`{3,}|~{3,})|^\$\$|^<svg\b|^:::NORA_CHAPTER_START::|^#{1,6}\s|^>\s?|^([-*+]|\d+\.)\s+/i.test(lines[i].trim()) &&
      !isHr(lines[i].trim()) &&
      !matchStandaloneEmbedLine(lines[i].trim()) &&
      !isTable(i)
    ) {
      para.push(lines[i].trim());
      i++;
    }
    html += `<p${dirAttr}>${para.map(line => renderInline(line, inlineOpts)).join('<br>')}</p>`;
  }

  if (isNested) return { html, footnotes: [] };

  if (headings.length > 0) {
    const hasChapters = headings.some(h => h.isChapter);
    let toc = `<nav class="toc"><div class="toc-title">${esc(r.tocTitleInline)}</div>`;
    if (hasChapters) {
      let groupOpen = false;
      headings.forEach(h => {
        if (h.isChapter) {
          if (groupOpen) toc += '</div></div>';
          toc += `<div class="toc-group"><a class="toc-file-link" href="#${h.id}">📝 ${esc(h.text)}</a><div class="toc-group-children">`;
          groupOpen = true;
        } else if (h.level <= 3) {
          if (!groupOpen) {
            toc += '<div class="toc-group"><div class="toc-group-children">';
            groupOpen = true;
          }
          toc += `<a class="level${h.level}" href="#${h.id}">${renderInline(h.text, { ...inlineOpts, inFootnote: true })}</a>`;
        }
      });
      if (groupOpen) toc += '</div></div>';
    } else {
      headings.forEach(h => {
        if (h.level <= 3) {
          toc += `<a class="level${h.level}" href="#${h.id}">${renderInline(h.text, { ...inlineOpts, inFootnote: true })}</a>`;
        }
      });
    }
    toc += '</nav>';
    html = toc + html;
  }

  const footnotes = fnState.list.map(item => ({
    num: item.num,
    label: fmtNum(item.num, lang),
    firstRefId: 'fnref-' + (item.refIds[0] || (item.num + '-1')),
    html: item.rawContent
      .split(/\n{2,}/)
      .map(block => block.split('\n').map(ln => renderInline(ln, { forExport, attachmentsMap, lang, inFootnote: true, mathMap })).join('<br>'))
      .join('<br>')
  }));

  return {
    html: html || `<div class="empty"><div class="big">📖</div>${esc(r.emptyText)}</div>`,
    footnotes
  };
}

module.exports = { CODE_LANG_NAMES, formatCodeLangLabel, sanitizeInlineSvg, CALLOUT_META, renderMarkdown };
