'use strict';

const { IMG_EXTS, AUDIO_EXTS, VIDEO_EXTS } = require('./media-types');
const { normPath, decodeSafeName } = require('../utils/text');
const { I18N } = require('../i18n/index');

function getFileExt(target, mime = '') {
  const raw = String(target || '').trim().replace(/^<|>$/g, '').trim();
  const clean = normPath(raw);
  const m = clean.match(/\.([a-z0-9]{1,8})$/i);
  if (m) return m[1].toLowerCase();
  const qm = raw.match(/[?&](?:format|fm|ext|type)=([a-z0-9]{2,6})(?:&|#|$)/i);
  if (qm) return qm[1].toLowerCase();
  if (mime) {
    if (mime.startsWith('image/')) return mime.split('/')[1].split('+')[0].toLowerCase();
    if (mime.startsWith('audio/')) return 'mp3';
    if (mime.startsWith('video/')) return 'mp4';
    if (mime === 'application/pdf') return 'pdf';
  }
  return '';
}

function detectMediaKind(target, isStandardMdImg, attached) {
  const ext = getFileExt(target, attached ? attached.type : '');
  if (attached && attached.type) {
    if (attached.type.startsWith('image/')) return 'image';
    if (attached.type.startsWith('audio/')) return 'audio';
    if (attached.type.startsWith('video/')) return 'video';
    if (attached.type === 'application/pdf') return 'pdf';
  }
  if (/^data:image\//i.test(target)) return 'image';
  if (/^data:audio\//i.test(target)) return 'audio';
  if (/^data:video\//i.test(target)) return 'video';
  if (/^data:application\/pdf/i.test(target)) return 'pdf';
  if (IMG_EXTS.has(ext)) return 'image';
  if (AUDIO_EXTS.has(ext)) return 'audio';
  if (VIDEO_EXTS.has(ext)) return 'video';
  if (ext === 'pdf') return 'pdf';
  if (/^https?:\/\//i.test(target) && (/substackcdn\.com\/image\//i.test(target) || /images\.unsplash\.com\//i.test(target) || /lh3\.googleusercontent\.com\//i.test(target))) {
    return 'image';
  }
  if (ext) return 'file';
  if (isStandardMdImg && /^https?:\/\//i.test(target)) return 'image';
  return 'file';
}

function parseSizeHint(str) {
  const s = String(str || '').trim();
  const m = s.match(/^(\d{2,4})(?:x(\d{2,4}))?$/i);
  if (!m) return null;
  return { w: parseInt(m[1], 10), h: m[2] ? parseInt(m[2], 10) : null };
}

function parseEmbedParts(rawCaption, rawTarget, lang) {
  const parts = String(rawCaption || '').split('|').map(x => x.trim()).filter(Boolean);
  let size = null;
  if (parts.length) {
    const lastSize = parseSizeHint(parts[parts.length - 1]);
    if (lastSize) {
      size = lastSize;
      parts.pop();
    }
  }
  const caption = parts.join(' — ');
  const fallbackName = decodeSafeName(rawTarget, I18N[lang].reader.fallbackAttachment);
  return { caption, size, fallbackName };
}

module.exports = { getFileExt, detectMediaKind, parseSizeHint, parseEmbedParts };
