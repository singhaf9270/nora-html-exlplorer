'use strict';

const { formatBytes } = require('../utils/language');
const { esc, safeUrl, normPath, decodeURIComponentSafe } = require('../utils/text');
const { getFileExt, detectMediaKind, parseEmbedParts } = require('../attachments/detect');
const { LINKED_IMG_STANDALONE_RE, LINKED_WIKI_STANDALONE_RE, MD_IMG_STANDALONE_RE } = require('./patterns');
const { I18N } = require('../i18n/index');

function buildUrlForOutput(rawTarget, attached, forExport) {
  const hashPart = String(rawTarget || '').includes('#') ? '#' + String(rawTarget).split('#').slice(1).join('#') : '';
  if (attached) {
    const baseSrc = forExport ? (attached.dataUrl || '') : (attached.resourceUrl || '');
    if (baseSrc) {
      return baseSrc + (baseSrc.startsWith('data:') ? '' : hashPart);
    }
  }
  const safe = safeUrl(rawTarget);
  if (!safe) return '';
  if (/^(https?:\/\/|app:\/\/|capacitor:\/\/|data:|mailto:|#)/i.test(safe)) return safe;
  const [pathOnly, ...rest] = safe.split('#');
  const encodedPath = pathOnly.split('/').map(seg => encodeURIComponent(decodeURIComponentSafe(seg))).join('/');
  return encodedPath + (rest.length ? '#' + rest.join('#') : '');
}

function renderEmbedHtml(rawTarget, rawCaption, opts = {}) {
  const { block = false, isStandardMdImg = false, forExport = false, linkUrl = '', attachmentsMap = null, lang = 'fa' } = opts;
  const r = I18N[lang].reader;
  const attached = attachmentsMap ? (attachmentsMap.get(normPath(rawTarget)) || null) : null;
  const url = buildUrlForOutput(rawTarget, attached, forExport);
  const kind = detectMediaKind(rawTarget, isStandardMdImg, attached);
  const { caption, size, fallbackName } = parseEmbedParts(rawCaption, rawTarget, lang);
  const label = caption || fallbackName;
  const ext = (getFileExt(rawTarget, attached ? attached.type : '') || 'FILE').toUpperCase();
  const isRemote = /^https?:\/\//i.test(rawTarget);
  const isEmbeddedData = Boolean(attached && (forExport ? attached.dataUrl : attached.resourceUrl));
  const sizeText = attached && attached.size ? formatBytes(attached.size, lang) : '';
  const dimStyle = size
    ? ` style="width:${size.w}px;max-width:100%;${size.h ? `height:${size.h}px;object-fit:contain;` : ''}"`
    : '';
  const refAttr = isRemote ? ' referrerpolicy="no-referrer"' : '';
  const downloadAttr = isEmbeddedData
    ? ` download="${esc(attached.name)}"`
    : (isRemote ? ' target="_blank" rel="noopener noreferrer"' : ' download');

  if (kind === 'image') {
    if (!url) {
      return `<span class="md-img-missing">${r.imgUnavailable(esc(fallbackName))}</span>`;
    }
    const cleanLink = linkUrl ? safeUrl(linkUrl) : '';
    const linkIsImage = cleanLink && detectMediaKind(cleanLink, false, null) === 'image';
    const fullSrcAttr = linkIsImage ? ` data-full-src="${esc(cleanLink)}"` : '';
    const zoomClass = (!cleanLink || linkIsImage) ? ' class="md-zoomable"' : '';
    const imgTag = `<img${zoomClass} src="${esc(url)}" alt="${esc(label)}" loading="lazy"${refAttr}${dimStyle}${fullSrcAttr} data-fallback-name="${esc(fallbackName)}"${isRemote ? ` data-remote-url="${esc(url)}"` : ''}>`;
    const wrapped = (cleanLink && !linkIsImage)
      ? `<a class="md-img-link" href="${esc(cleanLink)}" target="_blank" rel="noopener noreferrer">${imgTag}</a>`
      : imgTag;
    if (block) {
      return `<figure class="md-figure">${wrapped}${caption ? `<figcaption>${esc(caption)}</figcaption>` : ''}</figure>`;
    }
    return wrapped;
  }

  if (!block) {
    if (kind === 'audio' && url) {
      return `<span class="md-inline-file">🎵 ${esc(label)} <audio controls preload="metadata" src="${esc(url)}" style="height:28px;max-width:200px;vertical-align:middle"></audio></span>`;
    }
    const hrefAttr = url ? ` href="${esc(url)}"${downloadAttr}` : '';
    const icon = kind === 'pdf' ? '📕' : kind === 'video' ? '🎬' : kind === 'audio' ? '🎵' : '📎';
    return `<a class="md-inline-file"${hrefAttr}>${icon} ${esc(label)} <small>${esc(ext)}</small></a>`;
  }

  if (kind === 'audio') {
    return `<div class="md-embed-card">
      <div class="md-embed-row">
        <div class="md-file-icon">${esc(ext)}</div>
        <div class="md-file-info">
          <span class="md-file-name">🎵 ${esc(label)}</span>
          <span class="md-file-sub">${esc(fallbackName)}${sizeText ? ' · ' + esc(sizeText) : ''}</span>
        </div>
        <div class="md-file-actions">
          ${url ? `<a class="md-file-btn" href="${esc(url)}"${downloadAttr}>${esc(r.btnDownload)}</a>` : ''}
        </div>
      </div>
      ${url ? `<div class="md-audio-wrap"><audio controls preload="metadata" src="${esc(url)}"></audio></div>` : ''}
    </div>`;
  }

  if (kind === 'video') {
    return `<div class="md-embed-card">
      <div class="md-embed-row">
        <div class="md-file-icon">${esc(ext)}</div>
        <div class="md-file-info">
          <span class="md-file-name">🎬 ${esc(label)}</span>
          <span class="md-file-sub">${esc(fallbackName)}${sizeText ? ' · ' + esc(sizeText) : ''}</span>
        </div>
        <div class="md-file-actions">
          ${url ? `<a class="md-file-btn" href="${esc(url)}"${downloadAttr}>${esc(r.btnDownload)}</a>` : ''}
        </div>
      </div>
      ${url ? `<div class="md-video-wrap"><video controls playsinline preload="metadata" src="${esc(url)}"${dimStyle}></video></div>` : ''}
    </div>`;
  }

  if (kind === 'pdf') {
    return `<div class="md-embed-card">
      <div class="md-embed-row">
        <div class="md-file-icon">PDF</div>
        <div class="md-file-info">
          <span class="md-file-name">📕 ${esc(label)}</span>
          <span class="md-file-sub">${esc(fallbackName)}${sizeText ? ' · ' + esc(sizeText) : ''}${!isRemote && !isEmbeddedData ? esc(r.pdfNotFound) : ''}</span>
        </div>
        <div class="md-file-actions">
          ${url ? `<a class="md-file-btn" href="${esc(url)}"${downloadAttr}>${esc(r.btnOpenDownload)}</a>` : ''}
        </div>
      </div>
      ${url ? `<details class="md-pdf-details"><summary>${esc(r.pdfPreviewSummary)}</summary><iframe class="md-pdf-frame" ${forExport ? `data-pdf-src="${esc(url)}"` : `src="${esc(url)}"`} title="${esc(label)}"></iframe></details>` : ''}
    </div>`;
  }

  return `<div class="md-embed-card">
    <div class="md-embed-row">
      <div class="md-file-icon">${esc(ext.slice(0, 5))}</div>
      <div class="md-file-info">
        <span class="md-file-name">📎 ${esc(label)}</span>
        <span class="md-file-sub">${esc(fallbackName)}${sizeText ? ' · ' + esc(sizeText) : ''}</span>
      </div>
      <div class="md-file-actions">
        ${url ? `<a class="md-file-btn" href="${esc(url)}"${downloadAttr}>${esc(r.btnGetFile)}</a>` : ''}
      </div>
    </div>
  </div>`;
}

function matchStandaloneEmbedLine(trimmedLine) {
  let m = trimmedLine.match(LINKED_IMG_STANDALONE_RE);
  if (m) {
    return { target: (m[2] || m[3] || '').trim(), caption: (m[1] || m[4] || '').trim(), linkUrl: (m[5] || m[6] || '').trim(), isStandardMdImg: true };
  }
  m = trimmedLine.match(LINKED_WIKI_STANDALONE_RE);
  if (m) {
    return { target: m[1].trim(), caption: (m[2] || '').trim(), linkUrl: (m[3] || m[4] || '').trim(), isStandardMdImg: false };
  }
  m = trimmedLine.match(/^!\[\[([^\]|]+)(?:\|([^\]]*))?\]\]$/);
  if (m) return { target: m[1].trim(), caption: (m[2] || '').trim(), linkUrl: '', isStandardMdImg: false };

  m = trimmedLine.match(MD_IMG_STANDALONE_RE);
  if (m) {
    return { target: (m[2] || m[3] || '').trim(), caption: (m[1] || m[4] || '').trim(), linkUrl: '', isStandardMdImg: true };
  }
  m = trimmedLine.match(/^<?(https?:\/\/[^\s<>]+)>?$/i);
  if (m) {
    const url = m[1].trim();
    const kind = detectMediaKind(url, false, null);
    if (kind === 'image' || kind === 'audio' || kind === 'video' || kind === 'pdf') {
      return { target: url, caption: '', linkUrl: '', isStandardMdImg: false };
    }
  }
  return null;
}

function trimBareUrlTrailing(rawUrl) {
  let u = rawUrl, trail = '';
  while (u.length) {
    const last = u[u.length - 1];
    if (/[.,،؛;!?»"'›]/.test(last)) {
      trail = last + trail; u = u.slice(0, -1); continue;
    }
    if (last === ')') {
      const opens = (u.match(/\(/g) || []).length, closes = (u.match(/\)/g) || []).length;
      if (closes > opens) { trail = last + trail; u = u.slice(0, -1); continue; }
    }
    if (last === ']') {
      const opens = (u.match(/\[/g) || []).length, closes = (u.match(/\]/g) || []).length;
      if (closes > opens) { trail = last + trail; u = u.slice(0, -1); continue; }
    }
    break;
  }
  return { url: u, trail };
}

module.exports = { buildUrlForOutput, renderEmbedHtml, matchStandaloneEmbedLine, trimBareUrlTrailing };
