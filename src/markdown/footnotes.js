'use strict';

const { fmtNum } = require('../utils/language');
const { esc } = require('../utils/text');
const { I18N } = require('../i18n/index');

function extractFootnoteDefinitions(bodyMd) {
  const lines = String(bodyMd || '').replace(/\r/g, '').split('\n');
  const defs = new Map();
  const kept = [];
  let inCode = false;
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    if (/^```/.test(trimmed)) {
      inCode = !inCode;
      kept.push(line);
      i++;
      continue;
    }
    if (!inCode) {
      const m = line.match(/^\[\^([^\]]+)\]:\s*(.*)$/);
      if (m) {
        const key = m[1].trim();
        const buf = [m[2].trim()];
        i++;
        while (i < lines.length) {
          const next = lines[i];
          if (/^(?: {2,}|\t)/.test(next)) {
            buf.push(next.replace(/^(?: {2,4}|\t)/, ''));
            i++;
          } else if (!next.trim() && i + 1 < lines.length && /^(?: {2,}|\t)/.test(lines[i + 1])) {
            buf.push('');
            i++;
          } else {
            break;
          }
        }
        defs.set(key, buf.join('\n').trim());
        continue;
      }
    }
    kept.push(line);
    i++;
  }

  return { cleanLines: kept, fnDefs: defs };
}

function registerFootnote(fnState, key, rawContent, lang) {
  let item = null;
  if (key && fnState.byKey.has(key)) {
    item = fnState.byKey.get(key);
  } else {
    const num = fnState.list.length + 1;
    item = { num, key: key || null, rawContent: String(rawContent || '').trim(), refIds: [], html: '' };
    fnState.list.push(item);
    if (key) fnState.byKey.set(key, item);
  }
  const refUid = `${item.num}-${item.refIds.length + 1}`;
  item.refIds.push(refUid);
  const label = fmtNum(item.num, lang);
  const aria = `${I18N[lang].reader.footnoteLabel} ${label}`;
  return `<sup class="fn-ref" id="fnref-${refUid}"><a href="#fn-${item.num}" class="fn-link" data-fn-num="${item.num}" data-fn-ref="fnref-${refUid}" role="button" aria-label="${esc(aria)}">${esc(label)}</a></sup>`;
}

module.exports = { extractFootnoteDefinitions, registerFootnote };
