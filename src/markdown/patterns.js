'use strict';

/* =========================================================
   موتور رندر Markdown نورا
   ========================================================= */

const URL_BODY = '(?:<([^>]+)>|((?:[^()\\r\\n]|\\([^()\\r\\n]*\\))+?)(?:\\s+"([^"]*)")?)';
const LINKED_IMG_STANDALONE_RE = new RegExp('^\\[\\s*!\\[([^\\]]*)\\]\\(' + URL_BODY + '\\)\\s*\\]\\(' + URL_BODY + '\\)$');
const LINKED_WIKI_STANDALONE_RE = new RegExp('^\\[\\s*!\\[\\[([^\\]|]+)(?:\\|([^\\]]*))?\\]\\]\\s*\\]\\(' + URL_BODY + '\\)$');
const MD_IMG_STANDALONE_RE = new RegExp('^!\\[([^\\]]*)\\]\\(' + URL_BODY + '\\)$');
const LINKED_IMG_INLINE_RE = new RegExp('\\[\\s*!\\[([^\\]]*)\\]\\(' + URL_BODY + '\\)\\s*\\]\\(' + URL_BODY + '\\)', 'g');
const LINKED_WIKI_INLINE_RE = new RegExp('\\[\\s*!\\[\\[([^\\]|]+)(?:\\|([^\\]]*))?\\]\\]\\s*\\]\\(' + URL_BODY + '\\)', 'g');
const MD_IMG_INLINE_RE = new RegExp('!\\[([^\\]]*)\\]\\(' + URL_BODY + '\\)', 'g');
const MD_LINK_INLINE_RE = new RegExp('\\[([^\\]]+)\\]\\(' + URL_BODY + '\\)', 'g');

module.exports = { URL_BODY, LINKED_IMG_STANDALONE_RE, LINKED_WIKI_STANDALONE_RE, MD_IMG_STANDALONE_RE, LINKED_IMG_INLINE_RE, LINKED_WIKI_INLINE_RE, MD_IMG_INLINE_RE, MD_LINK_INLINE_RE };
