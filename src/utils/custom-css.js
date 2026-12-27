'use strict';

const { TFile, TFolder, normalizePath } = require('obsidian');

async function listVaultCssSnippets(app) {
  const seen = new Set();
  const items = [];
  const configDir = (app.vault && app.vault.configDir) || '.obsidian';
  const snippetsDir = normalizePath(`${configDir}/snippets`);
  const isNoraCss = name => Boolean(name) && !name.startsWith('.') && /^nora/i.test(name);
  try {
    if (await app.vault.adapter.exists(snippetsDir)) {
      const listed = await app.vault.adapter.list(snippetsDir);
      const files = (listed && Array.isArray(listed.files)) ? listed.files : [];
      for (const fPath of files) {
        if (/\.css$/i.test(fPath)) {
          const norm = normalizePath(fPath);
          const name = norm.split('/').pop() || '';
          if (!isNoraCss(name)) continue;
          if (!seen.has(norm)) {
            seen.add(norm);
            items.push({ path: norm, label: `🎨 ${name}` });
          }
        }
      }
    }
  } catch (err) {
    console.warn('[Nora] Failed to list snippets folder:', err);
  }
  for (const candidateDir of ['Snippets', 'snippets']) {
    try {
      const folder = app.vault.getAbstractFileByPath(candidateDir);
      if (folder instanceof TFolder) {
        for (const child of folder.children || []) {
          if (child instanceof TFile && child.extension && child.extension.toLowerCase() === 'css') {
            const norm = normalizePath(child.path);
            const name = child.name || '';
            if (!isNoraCss(name)) continue;
            if (!seen.has(norm)) {
              seen.add(norm);
              items.push({ path: norm, label: `📄 ${norm}` });
            }
          }
        }
      }
    } catch (err) {}
  }
  return items.sort((a, b) => a.label.localeCompare(b.label));
}

async function resolveCustomCss(app, settings) {
  const parts = [];
  let name = '';
  const rawPath = String((settings && settings.customCssPath) || '').trim();
  if (rawPath) {
    const cleanPath = normalizePath(rawPath);
    try {
      if (await app.vault.adapter.exists(cleanPath)) {
        const fileCss = await app.vault.adapter.read(cleanPath);
        if (fileCss && fileCss.trim()) {
          parts.push(fileCss.trim());
          const base = (cleanPath.split('/').pop() || '').replace(/\.css$/i, '').trim();
          if (base) name = base;
        }
      }
    } catch (err) {
      console.warn('[Nora] Failed to read custom CSS file:', cleanPath, err);
    }
  }
  const inlineCss = String((settings && settings.customCss) || '').trim();
  if (inlineCss) parts.push(inlineCss);
  if (!parts.length) return { css: '', name: '' };
  return {
    css: '\n/* ===== Custom User CSS ===== */\n' + parts.join('\n\n').replace(/<\/style/gi, '<\\/style'),
    name
  };
}

module.exports = { listVaultCssSnippets, resolveCustomCss };
