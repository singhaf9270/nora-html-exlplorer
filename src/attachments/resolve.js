'use strict';

const { TFile, normalizePath } = require('obsidian');
const { MIME_MAP } = require('./media-types');
const { normPath, decodeURIComponentSafe } = require('../utils/text');
const { arrayBufferToBase64 } = require('../utils/hash');
const { stripHiddenSyntax } = require('../utils/preprocess');

// Linking to another note must not copy that whole note into the export.
const NOTE_EXTENSIONS = new Set(['md', 'canvas']);

/* =========================================================
   استخراج خودکار پیوست‌ها از Vault ابسیدین
   ========================================================= */

// With { embedsOnly: true } only "![[…]]" and "![](…)" targets are returned.
function collectLocalTargets(md, { embedsOnly = false } = {}) {
  const targets = new Set();
  const cleanMd = stripHiddenSyntax(md)
    .replace(/(`{3,}|~{3,})[\s\S]*?\1/g, '')
    .replace(/`[^`\n]*`/g, '');
  const add = raw => {
    const t = String(raw || '').trim().replace(/^<|>$/g, '').trim();
    if (!t || /^(https?:\/\/|data:|mailto:|#)/i.test(t)) return;
    targets.add(t);
  };
  let m;
  const wikiRe = /!\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g;
  while ((m = wikiRe.exec(cleanMd))) add(m[1]);

  const mdImgRe = /!\[[^\]]*\]\((?:<([^>]+)>|([^)\r\n]+?)(?:\s+"[^"]*")?)\)/g;
  while ((m = mdImgRe.exec(cleanMd))) add(m[1] || m[2]);

  if (!embedsOnly) {
    const mdLinkRe = /(?<!!)\[[^\]]+\]\((?:<([^>]+)>|([^)\r\n]+?)(?:\s+"[^"]*")?)\)/g;
    while ((m = mdLinkRe.exec(cleanMd))) add(m[1] || m[2]);
  }

  return [...targets];
}

function resolveVaultFile(app, rawTarget, sourcePath) {
  const cleanTarget = decodeURIComponentSafe(String(rawTarget || '').trim().replace(/^<|>$/g, '').split('#')[0].split('?')[0]);
  if (!cleanTarget) return null;

  let tfile = app.metadataCache.getFirstLinkpathDest(cleanTarget, sourcePath || '');
  if (tfile instanceof TFile) return tfile;

  const normalized = normalizePath(cleanTarget.replace(/^\.\//, ''));
  const direct = app.vault.getAbstractFileByPath(normalized);
  if (direct instanceof TFile) return direct;

  if (sourcePath) {
    const sourceDir = sourcePath.includes('/') ? sourcePath.slice(0, sourcePath.lastIndexOf('/')) : '';
    if (sourceDir) {
      const relDirect = app.vault.getAbstractFileByPath(normalizePath(`${sourceDir}/${cleanTarget}`));
      if (relDirect instanceof TFile) return relDirect;
    }
  }

  const baseName = normalized.split('/').pop();
  if (baseName && baseName !== cleanTarget) {
    const byBase = app.metadataCache.getFirstLinkpathDest(baseName, sourcePath || '');
    if (byBase instanceof TFile) return byBase;
  }

  return null;
}

async function resolveAttachmentsMap(app, md, sourceFile, { forExport = true, embedAttachments = true } = {}) {
  const map = new Map();
  const targets = collectLocalTargets(md);
  const embedded = new Set(collectLocalTargets(md, { embedsOnly: true }));
  const sourcePath = sourceFile ? sourceFile.path : '';

  for (const rawTarget of targets) {
    const tfile = resolveVaultFile(app, rawTarget, sourcePath);
    if (!tfile) continue;
    const ext = (tfile.extension || '').toLowerCase();
    if (NOTE_EXTENSIONS.has(ext) && !embedded.has(rawTarget)) continue;
    const mime = MIME_MAP[ext] || 'application/octet-stream';
    const entry = {
      name: tfile.name,
      relPath: tfile.path,
      size: tfile.stat ? tfile.stat.size : 0,
      type: mime,
      resourceUrl: app.vault.getResourcePath(tfile),
      dataUrl: ''
    };
    if (forExport && embedAttachments) {
      try {
        const bin = await app.vault.readBinary(tfile);
        const b64 = arrayBufferToBase64(bin);
        entry.dataUrl = `data:${mime};base64,${b64}`;
      } catch (err) {
        console.warn('[Nora] Failed to embed attachment:', tfile.path, err);
      }
    }
    map.set(normPath(rawTarget), entry);
  }
  return map;
}

module.exports = { collectLocalTargets, resolveVaultFile, resolveAttachmentsMap };
