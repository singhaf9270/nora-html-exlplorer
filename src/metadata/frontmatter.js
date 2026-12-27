'use strict';

const { safeFileName } = require('../utils/text');

/* =========================================================
   استخراج متادیتا از Frontmatter یادداشت
   ========================================================= */

function formatFrontmatterValue(val, sep = '؛ ') {
  if (val === undefined || val === null) return '';
  if (Array.isArray(val)) {
    return val.map(v => String(v || '').replace(/^#/, '').trim()).filter(Boolean).join(sep);
  }
  return String(val).replace(/^#/, '').trim();
}

function extractNoteMetadata(app, file, settings, lang = 'fa') {
  const cache = app.metadataCache.getFileCache(file);
  const fm = (cache && cache.frontmatter) || {};
  const sep = lang === 'fa' ? '؛ ' : '; ';
  return {
    title: formatFrontmatterValue(fm.title || fm['عنوان'], sep) || file.basename,
    fileName: safeFileName(formatFrontmatterValue(fm.exportName, sep) || file.basename),
    docType: formatFrontmatterValue(fm.docType || fm.type || fm['نوع'], sep) || settings.docType || '',
    author: formatFrontmatterValue(fm.author || fm.authors || fm['نویسنده'] || fm['نویسندگان'], sep),
    subtitle: formatFrontmatterValue(fm.subtitle || fm['زیرعنوان'], sep),
    category: formatFrontmatterValue(fm.category || fm.categories || fm.tags || fm['موضوع'] || fm['موضوعات'], sep),
    year: formatFrontmatterValue(fm.year || fm.date || fm['سال'] || fm['تاریخ'], sep),
    description: formatFrontmatterValue(fm.description || fm.summary || fm['توضیحات'] || fm['معرفی'], sep)
  };
}

module.exports = { formatFrontmatterValue, extractNoteMetadata };
