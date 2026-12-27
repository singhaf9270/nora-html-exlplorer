'use strict';

const { fmtNum } = require('../utils/language');
const { esc, parseMultiList } = require('../utils/text');
const { I18N } = require('../i18n/index');

function calcStats(md) {
  const plain = String(md || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/\[\s*!\[[^\]]*\]\([^\r\n]+?\)\s*\]\([^\r\n]+?\)/g, ' ')
    .replace(/!\[\[[^\]]*\]\]/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/[#>*_`|[\]()!-]+/g, ' ')
    .trim();
  const words = plain ? (plain.match(/\S+/g) || []).length : 0;
  const minutes = words ? Math.max(1, Math.ceil(words / 220)) : 0;
  return { words, minutes };
}

function buildMetaChipsHtml(meta, stats, lang) {
  const r = I18N[lang].reader;
  const chips = [];
  const authors = parseMultiList(meta.author);
  const categories = parseMultiList(meta.category);

  if (authors.length === 1) {
    chips.push(`<span class="meta-chip"><b>${esc(r.authorSingle)}</b> ${esc(authors[0])}</span>`);
  } else if (authors.length > 1) {
    chips.push(`<span class="meta-chip meta-group"><b>${esc(r.authorMulti)}</b> ${authors.map(a => `<span class="meta-tag">${esc(a)}</span>`).join('')}</span>`);
  }

  if (categories.length === 1) {
    chips.push(`<span class="meta-chip"><b>${esc(r.categorySingle)}</b> ${esc(categories[0])}</span>`);
  } else if (categories.length > 1) {
    chips.push(`<span class="meta-chip meta-group"><b>${esc(r.categoryMulti)}</b> ${categories.map(c => `<span class="meta-tag">${esc(c)}</span>`).join('')}</span>`);
  }

  if (meta.year) {
    chips.push(`<span class="meta-chip"><b>${esc(r.yearLabel)}</b> ${esc(meta.year)}</span>`);
  }

  if (stats.words > 0) {
    chips.push(`<span class="meta-chip stat">${esc(r.minRead(fmtNum(stats.minutes, lang)))}</span>`);
    chips.push(`<span class="meta-chip stat">${esc(r.wordCount(fmtNum(stats.words, lang)))}</span>`);
  } else {
    chips.push(`<span class="meta-chip stat">${esc(r.zeroWords)}</span>`);
  }
  return chips.join('');
}

module.exports = { calcStats, buildMetaChipsHtml };
