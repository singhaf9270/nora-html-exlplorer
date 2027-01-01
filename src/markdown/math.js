'use strict';

const { loadMathJax, renderMath, finishRenderMath } = require('obsidian');
const { stripFrontmatter } = require('../utils/text');
const { fenceOpen, isFenceClose } = require('../utils/preprocess');

/* =========================================================
   رندر برداری و کاملاً آفلاین فرمول‌های LaTeX (بدون افت کیفیت)
   ========================================================= */

const INLINE_DISPLAY_MATH_RE = /(?<!\\)\$\$([^\n$]+?)(?<!\\)\$\$/g;
const INLINE_MATH_RE = /(?<!\\)\$(?!\s)((?:\\.|[^$\\\n])+?)(?<!\s)(?<!\\)\$(?!\d)/g;

function collectMathExpressions(md) {
  const lines = stripFrontmatter(md).replace(/\r/g, '').split('\n');
  const seen = new Set();
  const items = [];
  const pushItem = (tex, display) => {
    const clean = String(tex || '').trim();
    if (!clean) return;
    const key = (display ? 'D::' : 'I::') + clean;
    if (seen.has(key)) return;
    seen.add(key);
    items.push({ tex: clean, display, key });
  };

  let i = 0;
  while (i < lines.length) {
    const t = lines[i].trim();
    // Skip fenced code blocks
    const fence = fenceOpen(t);
    if (fence) {
      i++;
      while (i < lines.length && !isFenceClose(lines[i], fence)) i++;
      if (i < lines.length) i++;
      continue;
    }

    // Block display math: single-line $$...$$ or multi-line $$ ... $$
    if (/^\$\$/.test(t)) {
      const single = t.match(/^\$\$(.+)\$\$$/);
      if (single) {
        pushItem(single[1], true);
        i++;
        continue;
      }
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
      pushItem(buf.join('\n'), true);
      continue;
    }

    // Strip inline code spans before scanning inline math
    const noCode = lines[i].replace(/`[^`]+`/g, ' ');
    let m;
    INLINE_DISPLAY_MATH_RE.lastIndex = 0;
    while ((m = INLINE_DISPLAY_MATH_RE.exec(noCode))) pushItem(m[1], true);

    const noDouble = noCode.replace(INLINE_DISPLAY_MATH_RE, ' ');
    INLINE_MATH_RE.lastIndex = 0;
    while ((m = INLINE_MATH_RE.exec(noDouble))) pushItem(m[1], false);

    i++;
  }
  return items;
}

async function renderMathBlocksMap(md) {
  const map = new Map();
  const items = collectMathExpressions(md);
  if (!items.length) return map;

  try {
    if (typeof loadMathJax === 'function') {
      await loadMathJax();
    }
  } catch (err) {
    console.warn('[Nora] Could not load Obsidian MathJax:', err);
  }

  const mjx = window.MathJax;
  const renderOne = async (tex, display) => {
    // 1. Prefer pure SVG if MathJax.tex2svg is available
    if (mjx && typeof mjx.tex2svg === 'function') {
      try {
        const node = mjx.tex2svg(tex, { display });
        const svg = node && node.querySelector ? node.querySelector('svg') : null;
        if (svg) return svg.outerHTML;
      } catch (e) {}
    }

    // 2. Native MathML via MathJax.tex2mml (100% vector, offline, crisp at any zoom)
    if (mjx && typeof mjx.tex2mml === 'function') {
      try {
        const mml = mjx.tex2mml(tex, { display });
        if (mml && /<math[\s>]/i.test(mml)) return mml;
      } catch (e) {}
    }

    // 3. Fallback via Obsidian's renderMath -> extract vector <svg> or <math>
    if (typeof renderMath === 'function') {
      try {
        const el = renderMath(tex, display);
        if (typeof finishRenderMath === 'function') {
          await finishRenderMath();
        }
        if (el) {
          const svg = el.querySelector('svg');
          if (svg) return svg.outerHTML;
          const mml = el.querySelector('mjx-assistive-mml math, math');
          if (mml) {
            if (display && !mml.getAttribute('display')) {
              mml.setAttribute('display', 'block');
            }
            return mml.outerHTML;
          }
        }
      } catch (e) {
        console.warn('[Nora] renderMath failed:', e);
      }
    }

    return '';
  };

  for (const item of items) {
    const rendered = await renderOne(item.tex, item.display);
    if (rendered) map.set(item.key, rendered);
  }
  return map;
}

module.exports = { INLINE_DISPLAY_MATH_RE, INLINE_MATH_RE, collectMathExpressions, renderMathBlocksMap };
