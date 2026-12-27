'use strict';

const { moment } = require('obsidian');
const { stripFrontmatter } = require('./text');
const { fa } = require('../i18n/fa');
const { I18N } = require('../i18n/index');

function resolveUiLang(settingVal) {
  if (settingVal === 'fa' || settingVal === 'en') return settingVal;
  try {
    const obsLang = (moment && typeof moment.locale === 'function' && moment.locale())
      || (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang)
      || '';
    if (/^fa/i.test(obsLang)) return 'fa';
    if (obsLang) return 'en';
  } catch (e) {}
  return 'fa';
}

function detectContentLanguage(md) {
  const plain = stripFrontmatter(md)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/https?:\/\/\S+/gi, ' ');
  const faMatches = plain.match(/[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]/g) || [];
  const enMatches = plain.match(/[A-Za-z]/g) || [];
  if (faMatches.length === 0 && enMatches.length === 0) return 'fa';
  return faMatches.length >= enMatches.length * 0.35 ? 'fa' : 'en';
}

function resolveReaderLang(settingVal, md, fallbackUiLang = 'fa') {
  if (settingVal === 'fa' || settingVal === 'en') return settingVal;
  return detectContentLanguage(md) || fallbackUiLang;
}

function fmtNum(n, lang) {
  return Number(n || 0).toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-US');
}

function formatBytes(bytes, lang) {
  const b = Number(bytes || 0);
  const r = I18N[lang].reader;
  if (!b) return '';
  if (b < 1024) return r.bytes(fmtNum(b, lang));
  if (b < 1024 * 1024) {
    const val = (b / 1024).toFixed(1);
    return r.kb(lang === 'fa' ? val.replace('.', '٫') : val);
  }
  const val = (b / (1024 * 1024)).toFixed(1);
  return r.mb(lang === 'fa' ? val.replace('.', '٫') : val);
}

module.exports = { resolveUiLang, detectContentLanguage, resolveReaderLang, fmtNum, formatBytes };
