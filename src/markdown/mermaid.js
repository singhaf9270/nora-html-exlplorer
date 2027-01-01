'use strict';

const { loadMermaid } = require('obsidian');
const { stripFrontmatter } = require('../utils/text');
const { fenceOpen, isFenceClose } = require('../utils/preprocess');

/* =========================================================
   رندر دوگانه بلوک‌های Mermaid (روز و شب — کاملاً آفلاین)
   ========================================================= */

async function renderMermaidBlocksMap(md) {
  const map = new Map();
  const lines = stripFrontmatter(md).replace(/\r/g, '').split('\n');
  const codes = new Set();
  let i = 0;
  while (i < lines.length) {
    const fence = fenceOpen(lines[i]);
    if (fence) {
      const code = [];
      i++;
      while (i < lines.length && !isFenceClose(lines[i], fence)) code.push(lines[i++]);
      if (i < lines.length) i++;
      if (/^mermaid(?:\s|$|\{)/i.test(fence.info)) {
        const raw = code.join('\n').trim();
        if (raw) codes.add(raw);
      }
      continue;
    }
    i++;
  }
  if (!codes.size || typeof loadMermaid !== 'function') return map;

  try {
    const mermaid = await loadMermaid();
    if (!mermaid || typeof mermaid.render !== 'function') return map;

    // Obsidian configures mermaid itself; put its settings back afterwards.
    const previous = mermaid.mermaidAPI && typeof mermaid.mermaidAPI.getSiteConfig === 'function'
      ? mermaid.mermaidAPI.getSiteConfig()
      : null;

    const renderWithTheme = async (raw, theme, id) => {
      try {
        if (typeof mermaid.initialize === 'function') {
          mermaid.initialize({ startOnLoad: false, theme, securityLevel: 'loose' });
        }
        const res = await mermaid.render(id, raw);
        return typeof res === 'string' ? res : (res && res.svg ? res.svg : '');
      } catch (err) {
        console.warn('[Nora] Mermaid render failed:', err);
        const stray = document.getElementById('d' + id) || document.getElementById(id);
        if (stray) stray.remove();
        return '';
      }
    };

    let idx = 0;
    const stamp = Date.now();
    for (const raw of codes) {
      const n = idx++;
      const light = await renderWithTheme(raw, 'default', `nora-mmd-l-${stamp}-${n}`);
      const dark = await renderWithTheme(raw, 'dark', `nora-mmd-d-${stamp}-${n}`);
      if (light || dark) {
        map.set(raw, { light: light || dark, dark: dark || light });
      }
    }

    if (typeof mermaid.initialize === 'function') {
      const obsDark = document.body && document.body.classList.contains('theme-dark');
      mermaid.initialize(previous || { startOnLoad: false, theme: obsDark ? 'dark' : 'default' });
    }
  } catch (err) {
    console.warn('[Nora] Could not load Obsidian Mermaid:', err);
  }
  return map;
}

module.exports = { renderMermaidBlocksMap };
