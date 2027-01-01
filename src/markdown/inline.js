'use strict';

const { esc, safeUrl, normPath, decodeURIComponentSafe } = require('../utils/text');
const { detectMediaKind } = require('../attachments/detect');
const { INLINE_DISPLAY_MATH_RE, INLINE_MATH_RE } = require('./math');
const { LINKED_IMG_INLINE_RE, LINKED_WIKI_INLINE_RE, MD_IMG_INLINE_RE, MD_LINK_INLINE_RE } = require('./patterns');
const { buildUrlForOutput, renderEmbedHtml, trimBareUrlTrailing } = require('./embeds');
const { registerFootnote } = require('./footnotes');

function renderInline(s, opts = {}) {
  const { forExport = false, attachmentsMap = null, lang = 'fa', fnState = null, fnDefs = null, inFootnote = false, mathMap = null } = opts;
  const slots = [];
  const stash = html => {
    const key = `\u0000SLOT${slots.length}\u0000`;
    slots.push(html);
    return key;
  };
  let out = String(s || '');

  out = out.replace(/`([^`]+)`/g, (_, c) => stash(`<code>${esc(c)}</code>`));

  out = out.replace(INLINE_DISPLAY_MATH_RE, (_, tex) => {
    const clean = tex.trim();
    const rendered = mathMap ? (mathMap.get('D::' + clean) || '') : '';
    return stash(rendered
      ? `<span class="nora-math-inline nora-math-display-inline">${rendered}</span>`
      : `<code class="nora-math-fallback">$$${esc(clean)}$$</code>`);
  });

  out = out.replace(INLINE_MATH_RE, (_, tex) => {
    const clean = tex.trim();
    const rendered = mathMap ? (mathMap.get('I::' + clean) || '') : '';
    return stash(rendered
      ? `<span class="nora-math-inline">${rendered}</span>`
      : `<code class="nora-math-fallback">$${esc(clean)}$</code>`);
  });

  out = out.replace(LINKED_IMG_INLINE_RE, (_, alt, i1, i2, iTitle, l1, l2) => {
    const target = (i1 || i2 || '').trim();
    const cap = (alt || iTitle || '').trim();
    const linkUrl = (l1 || l2 || '').trim();
    return stash(renderEmbedHtml(target, cap, { block: false, isStandardMdImg: true, forExport, linkUrl, attachmentsMap, lang }));
  });

  out = out.replace(LINKED_WIKI_INLINE_RE, (_, target, cap, l1, l2) => {
    const linkUrl = (l1 || l2 || '').trim();
    return stash(renderEmbedHtml(target.trim(), (cap || '').trim(), { block: false, isStandardMdImg: false, forExport, linkUrl, attachmentsMap, lang }));
  });

  out = out.replace(/!\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g, (_, target, cap) => {
    return stash(renderEmbedHtml(target.trim(), (cap || '').trim(), { block: false, isStandardMdImg: false, forExport, attachmentsMap, lang }));
  });

  // پاورقی‌های درون‌خطی ابسیدین: ^[متن پاورقی]
  if (fnState && !inFootnote) {
    out = out.replace(/\^\[((?:[^\[\]]|\[[^\]]*\])+)\]/g, (_, content) => {
      return stash(registerFootnote(fnState, null, content, lang));
    });
  }

  // پاورقی‌های مرجعی ابسیدین/مارک‌داون: [^1] یا [^note]
  if (fnState && fnDefs && !inFootnote) {
    out = out.replace(/\[\^([^\]]+)\]/g, (full, rawKey) => {
      const key = rawKey.trim();
      if (!fnDefs.has(key)) return full;
      return stash(registerFootnote(fnState, key, fnDefs.get(key), lang));
    });
  }

  out = out.replace(/(?<!!)\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, target, alias) => {
    const heading = target.trim().startsWith('#') ? target.trim().slice(1) : '';
    const display = (alias || target.split('#')[0] || heading || target).trim();
    // "[[#Heading]]" jumps inside this document.
    if (heading) return stash(`<a href="#${esc(encodeURIComponent(heading))}">${esc(display)}</a>`);
    return stash(`<span class="md-wikilink">${esc(display)}</span>`);
  });

  out = out.replace(MD_IMG_INLINE_RE, (_, alt, u1, u2, title) => {
    const target = (u1 || u2 || '').trim();
    const cap = (alt || title || '').trim();
    return stash(renderEmbedHtml(target, cap, { block: false, isStandardMdImg: true, forExport, attachmentsMap, lang }));
  });

  out = out.replace(MD_LINK_INLINE_RE, (_, label, u1, u2) => {
    const rawTarget = (u1 || u2 || '').trim();
    // A link to another note has no file to open in the export.
    if (!/^[a-z][a-z0-9+.-]*:/i.test(rawTarget) && /\.md$/i.test(decodeURIComponentSafe(rawTarget.split('#')[0]))) {
      return stash(`<span class="md-wikilink">${esc(label)}</span>`);
    }
    const attached = attachmentsMap ? (attachmentsMap.get(normPath(rawTarget)) || null) : null;
    const clean = buildUrlForOutput(rawTarget, attached, forExport);
    if (!clean) return esc(label);
    const isExt = /^https?:\/\//i.test(clean);
    const attrs = attached
      ? ` download="${esc(attached.name)}"`
      : (isExt ? ' target="_blank" rel="noopener noreferrer"' : '');
    return stash(`<a href="${esc(clean)}"${attrs}>${esc(label)}</a>`);
  });

  out = out.replace(/<(https?:\/\/[^\s<>]+)>/gi, (_, rawUrl) => {
    const kind = detectMediaKind(rawUrl, false, null);
    if (kind === 'image' || kind === 'audio' || kind === 'video' || kind === 'pdf') {
      return stash(renderEmbedHtml(rawUrl, '', { block: false, isStandardMdImg: false, forExport, attachmentsMap, lang }));
    }
    return stash(`<a href="${esc(rawUrl)}" target="_blank" rel="noopener noreferrer">${esc(rawUrl)}</a>`);
  });

  out = out.replace(/https?:\/\/[^\s<>\u0000]+/gi, match => {
    const { url, trail } = trimBareUrlTrailing(match);
    const clean = safeUrl(url);
    if (!clean) return match;
    const kind = detectMediaKind(clean, false, null);
    if (kind === 'image' || kind === 'audio' || kind === 'video' || kind === 'pdf') {
      return stash(renderEmbedHtml(clean, '', { block: false, isStandardMdImg: false, forExport, attachmentsMap, lang })) + trail;
    }
    return stash(`<a href="${esc(clean)}" target="_blank" rel="noopener noreferrer">${esc(clean)}</a>`) + trail;
  });

  // Backslash escapes: "\*" is a literal asterisk, not emphasis.
  out = out.replace(/\\([\\*_~=$#[\]<>|{}()+\-.!%^])/g, (_, ch) => stash(esc(ch)));

  out = esc(out);

  // A few harmless tags Obsidian users rely on (e.g. <br> inside table cells).
  out = out.replace(/&lt;(\/?)(br|u|sub|sup|kbd|mark|small)\s*\/?&gt;/gi, (_, close, tag) => `<${close}${tag.toLowerCase()}>`);

  // Markers must touch the text they wrap, so "2 * 3 * 4" or "a == b" stay as typed.
  out = out.replace(/\*\*\*(?=\S)(.+?)(?<=\S)\*\*\*/g, '<strong><em>$1</em></strong>');
  out = out.replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(?<![\p{L}\p{N}_])__(?=\S)(.+?)(?<=\S)__(?![\p{L}\p{N}_])/gu, '<strong>$1</strong>');
  out = out.replace(/(?<!\*)\*(?=[^\s*])([^*]*?[^\s*])\*(?!\*)/g, '<em>$1</em>');
  out = out.replace(/(?<![\p{L}\p{N}_])_(?=[^\s_])([^_]*?[^\s_])_(?![\p{L}\p{N}_])/gu, '<em>$1</em>');
  out = out.replace(/~~(?=\S)(.+?)(?<=\S)~~/g, '<del>$1</del>');
  out = out.replace(/==(?=\S)(.+?)(?<=\S)==/g, '<mark class="hl-yellow">$1</mark>');

  let guard = 0;
  while (/\u0000SLOT\d+\u0000/.test(out) && guard++ < 10) {
    out = out.replace(/\u0000SLOT(\d+)\u0000/g, (_, idx) => slots[+idx]);
  }
  return out;
}

module.exports = { renderInline };
