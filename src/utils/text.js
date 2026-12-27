'use strict';

/* =========================================================
   توابع کمکی عمومی و پردازش متن نورا
   ========================================================= */

const cleanTitle = s => String(s || '').replace(/\.(md|markdown|txt|html?)$/i, '').replace(/[\r\n]+/g, ' ').trim();
const safeFileName = s => cleanTitle(s).replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').trim() || 'Nora-Document';
const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function parseMultiList(raw) {
  const seen = new Set();
  const out = [];
  String(raw || '')
    .split(/[;؛،,|]+/)
    .map(x => x.trim())
    .filter(Boolean)
    .forEach(item => {
      if (!seen.has(item)) {
        seen.add(item);
        out.push(item);
      }
    });
  return out;
}

function stripFrontmatter(md) {
  const str = String(md || '').replace(/^\uFEFF/, '');
  return str.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '');
}

function safeUrl(url) {
  const u = String(url || '').trim().replace(/^<|>$/g, '').trim();
  if (!u) return '';
  if (/^(javascript|vbscript|file):/i.test(u)) return '';
  if (/^data:/i.test(u)) {
    if (/^data:(image|audio|video|application\/pdf|application\/octet-stream|text\/plain)/i.test(u)) return u;
    return '';
  }
  if (/^(https?:\/\/|app:\/\/|capacitor:\/\/|mailto:|#|\/|\.\.?\/)/i.test(u)) return u;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(u)) return u;
  return '';
}

function normPath(p) {
  let s = String(p || '').trim().replace(/^<|>$/g, '').trim();
  s = s.split('#')[0].split('?')[0];
  try { s = decodeURIComponent(s); } catch (e) {}
  return s.replace(/\\/g, '/').replace(/^\.\//, '').replace(/^\/+/, '').trim().toLowerCase();
}

function decodeSafeName(rawTarget, fallback = 'Attachment') {
  const clean = String(rawTarget || '').trim().replace(/^<|>$/g, '').split('#')[0].split('?')[0];
  let dec = clean;
  try { dec = decodeURIComponent(clean); } catch (e) {}
  const segs = dec.replace(/\\/g, '/').split('/');
  return segs[segs.length - 1] || dec || fallback;
}

function decodeURIComponentSafe(s) {
  try { return decodeURIComponent(s); } catch (e) { return s; }
}

module.exports = { cleanTitle, safeFileName, esc, parseMultiList, stripFrontmatter, safeUrl, normPath, decodeSafeName, decodeURIComponentSafe };
