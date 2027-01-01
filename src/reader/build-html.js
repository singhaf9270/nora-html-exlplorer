'use strict';

const { PALETTE_SWATCHES } = require('../constants');

const { resolveReaderLang } = require('../utils/language');
const { cleanTitle, esc, stripFrontmatter } = require('../utils/text');
const { stripHiddenSyntax } = require('../utils/preprocess');
const { shortHash } = require('../utils/hash');
const { calcStats, buildMetaChipsHtml } = require('../metadata/stats');
const { renderMarkdown } = require('../markdown/render');
const { I18N } = require('../i18n/index');
const { buildReaderCss } = require('./css');
const { buildReaderScript } = require('./script');

/* =========================================================
   تولید سند کامل و مستقل HTML (خوانشگر نورا — دوزبانه)
   ========================================================= */

function buildStandaloneHtml(mdText, options, attachmentsMap, mermaidMap = null, mathMap = null) {
  const lang = resolveReaderLang(options.readerLanguage, mdText, options.uiLang || 'fa');
  const t = I18N[lang];
  const r = t.reader;
  const dark = options.theme === 'dark';
  const customCssText = options.customCss ? String(options.customCss).replace(/<\/style/gi, '<\\/style') : '';
  const hasCustomCss = Boolean(customCssText.trim());
  const customThemeLabel = String(options.customCssName || '').trim() || (lang === 'fa' ? 'استایل سفارشی' : 'Custom CSS');
  const fallbackPalette = options.palette || 'default';
  const initPalette = hasCustomCss ? 'custom' : fallbackPalette;
  const initCover = options.coverStyle || 'aurora';
  const autoDir = options.direction === 'auto';
  const dir = autoDir ? t.dir : (options.direction || t.dir);
  const initFont = options.fontFamily || 'Vazirmatn';
  const size = parseInt(options.fontSize, 10) || 16;
  const initWidth = options.width || '850';
  const initReadingMode = ['scroll', 'book', 'focus'].includes(options.readingMode) ? options.readingMode : 'paginated';
  const splitMarkedChaptersOnly = options.splitMarkedChaptersOnly === true;
  const maxW = initWidth === '100%' ? '100%' : initWidth + 'px';
  // Comments and block IDs never reach the exported file.
  const bodyMd = stripHiddenSyntax(stripFrontmatter(mdText));
  const rendered = renderMarkdown(bodyMd, { forExport: options.forExport !== false, attachmentsMap, lang, mermaidMap, mathMap, autoDir });
  const content = rendered.html;
  const footnotes = rendered.footnotes;
  const title = cleanTitle(options.title) || (bodyMd.match(/^#\s+(.+)$/m) || [])[1] || r.defaultTitle;
  const meta = {
    docType: (options.docType || '').trim() || r.defaultDocType,
    author: (options.author || '').trim(),
    subtitle: (options.subtitle || '').trim(),
    category: (options.category || '').trim(),
    year: (options.year || '').trim(),
    description: (options.description || '').trim()
  };
  const stats = calcStats(bodyMd);
  const safeTitle = esc(title);
  const safeDocType = esc(meta.docType);
  const metaHtml = buildMetaChipsHtml(meta, stats, lang);
  const bookUid = shortHash(title + '::' + stripFrontmatter(mdText).slice(0, 500));
  // Highlights, bookmarks and task checks must survive edits, so their key ignores the text.
  const noteUid = shortHash(title + '::' + (options.fileName || ''));


  const customChipHtml = hasCustomCss
    ? `<button type="button" class="swatch-btn" data-palette-val="custom" title="${esc(customThemeLabel)}"><span class="swatch-dot" style="background:linear-gradient(135deg,#ff5c8a,#ffd166,#00b8a9)"></span><span class="swatch-label">✨ ${esc(customThemeLabel)}</span></button>`
    : '';

  const paletteChipsHtml = customChipHtml + t.palettes.map(([v, label]) => {
    const [c1, c2] = PALETTE_SWATCHES[v] || ['#5849c7', '#15948f'];
    return `<button type="button" class="swatch-btn" data-palette-val="${esc(v)}" title="${esc(label)}"><span class="swatch-dot" style="background:linear-gradient(135deg,${c1},${c2})"></span><span class="swatch-label">${esc(label)}</span></button>`;
  }).join('');

  const coverChipsHtml = t.covers.map(([v, label]) =>
    `<button type="button" class="pill-btn" data-cover-val="${esc(v)}">${esc(label)}</button>`
  ).join('');

  const hlSwatches = {
    yellow: '#ffe066',
    green: '#8ce99a',
    blue: '#74c0fc',
    pink: '#faa2c1',
    purple: '#d0bfff'
  };
  const hlDotsHtml = r.hlColors.map(([v, label]) =>
    `<button type="button" class="hl-dot" data-hl-val="${esc(v)}" title="${esc(label)}" aria-label="${esc(label)}" style="--dot:${hlSwatches[v] || '#ffe066'}"></button>`
  ).join('');

  const readerStrings = {
    locale: lang === 'fa' ? 'fa-IR' : 'en-US',
    startReading: r.startReading,
    tocCoverSuffix: r.tocCoverSuffix,
    footerBrand: r.footerBrand,
    sectionWord: lang === 'fa' ? 'بخش' : 'Section',
    pageWord: lang === 'fa' ? 'صفحه' : 'Page',
    ofWord: lang === 'fa' ? 'از' : 'of',
    imgRemoteFail: r.imgRemoteFail,
    imgRemoteOpen: r.imgRemoteOpen,
    imgLocalFailPre: lang === 'fa' ? '🖼 تصویر «' : '🖼 Image "',
    imgLocalFailPost: lang === 'fa' ? '» در دسترس نیست.' : '" is unavailable.',
    markBtn: r.markBtn,
    markRemoveBtn: r.markRemoveBtn,
    coverPage: r.coverPage,
    prevSection: r.prevSection,
    nextSection: r.nextSection,
    noBookmarks: r.noBookmarks,
    bookmarksLabel: r.bookmarksLabel,
    clearAllMarks: r.clearAllMarks,
    clearAllConfirm: r.clearAllConfirm,
    delMarkTitle: r.delMarkTitle,
    dialogCancel: r.dialogCancel,
    dialogSave: r.dialogSave,
    dialogDelete: r.dialogDelete,
    dialogClose: r.dialogClose,
    noteDialogTitle: r.noteDialogTitle,
    alertBookmarkSection: r.alertBookmarkSection,
    alertAnnotateSection: r.alertAnnotateSection,
    alertSelectText: r.alertSelectText,
    alertSameSection: r.alertSameSection,
    alertInvalidSelection: r.alertInvalidSelection,
    promptNote: r.promptNote,
    titleNoteMark: r.titleNoteMark,
    titleHlMark: r.titleHlMark,
    alertNotePrefix: r.alertNotePrefix,
    confirmDeleteNote: r.confirmDeleteNote,
    confirmDeleteHl: r.confirmDeleteHl,
    searchNotFound: r.searchNotFound,
    searchMatchWord: lang === 'fa' ? 'نتیجه' : 'Match',
    searchFoundIn: lang === 'fa' ? '— در بخش' : '— found in section',
    searchFoundEnd: lang === 'fa' ? 'پیدا شد' : '',
    footnotesHeading: r.footnotesHeading,
    footnoteLabel: r.footnoteLabel,
    footnoteGoTo: r.footnoteGoTo,
    footnoteBack: r.footnoteBack,
    footnoteClose: r.footnoteClose,
    copyCode: r.copyCode,
    copiedCode: r.copiedCode
  };

  const fontFamily = initFont === 'Vazirmatn'
    ? "'Vazirmatn','Inter','Segoe UI',Tahoma,system-ui,-apple-system,sans-serif"
    : `'${initFont}','Vazirmatn','Segoe UI',Tahoma,system-ui,-apple-system,sans-serif`;

  const drawerOffTransform = dir === 'ltr' ? '-105%' : '105%';
  const settingsOffTransform = dir === 'ltr' ? '105%' : '-105%';

  const css = buildReaderCss({ size, maxW, fontFamily, drawerOffTransform, settingsOffTransform });

  const scriptClose = '</' + 'script>';
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="${dark ? '#0f1220' : '#f3f5fb'}">
<title>${safeTitle}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Vazirmatn:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
<style>${css}</style>${hasCustomCss ? `<style id="nora-custom-style">${customCssText}</style>` : ''}
</head>
<body class="${[dark ? 'night' : '', initReadingMode === 'scroll' ? 'scroll-mode' : '', initReadingMode === 'book' ? 'book-mode' : '', initReadingMode === 'focus' ? 'focus-mode' : '', autoDir ? 'auto-dir' : ''].filter(Boolean).join(' ')}" data-palette="${esc(initPalette)}">
<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100"><span></span></div>

<nav class="readerbar">
  <div class="bar-start">
    <button type="button" class="bar-btn icon-only" id="tocBtn" title="${esc(r.tocHeading)}">☷</button>
    <button type="button" class="brand" id="coverJumpBtn" title="${esc(r.coverJumpTitle)}">${esc(r.brand)}</button>
  </div>
  <div class="bar-center">
    <div class="search-wrap">
      <input id="find" type="search" placeholder="${esc(r.searchPlaceholder)}">
    </div>
  </div>
  <div class="bar-end">
    <button type="button" class="bar-btn" id="highlightBtn" title="${esc(r.hlBtn)}"><span class="hl-indicator" id="hlIndicator"></span><span class="btn-label-hide">${esc(r.hlBtn.replace(/^🖍\s*/, ''))}</span></button>
    <button type="button" class="bar-btn" id="commentBtn" title="${esc(r.commentBtn)}">💬<span class="btn-label-hide"> ${esc(r.commentBtn.replace(/^💬\s*/, ''))}</span></button>
    <button type="button" class="bar-btn" id="markBtn" title="${esc(r.markBtn)}"><span aria-hidden="true">🔖</span><span class="btn-label-hide" id="markBtnLabel">${esc(r.markBtn.replace(/^🔖\s*/, ''))}</span></button>
    <button type="button" class="bar-btn icon-only" id="themeBtn" title="${esc(r.themeTitle)}">🌓</button>
    <button type="button" class="bar-btn settings-trigger" id="settingsBtn" title="${esc(r.settingsTitle)}">⚙️ <span class="btn-label-hide">${esc(r.settingsBtn)}</span></button>
  </div>
</nav>

<div id="tocShade" class="toc-shade"></div>
<aside id="tocDrawer" class="toc-drawer" aria-label="${esc(r.tocHeading)}">
  <div class="toc-head"><strong>${esc(r.tocHeading)}</strong><button id="tocClose" aria-label="${esc(r.tocCloseAria)}">×</button></div>
  <div id="tocItems" class="toc-items"></div>
</aside>

<div id="settingsShade" class="settings-shade"></div>
<aside id="settingsDrawer" class="settings-drawer" lang="${lang}" dir="${dir}" aria-label="${esc(r.settingsTitle)}">
  <div class="settings-head">
    <strong>⚙️ ${esc(r.settingsTitle)}</strong>
    <button type="button" class="settings-close" id="settingsClose" aria-label="${esc(r.settingsClose)}">×</button>
  </div>
  <div class="settings-body" lang="${lang}" dir="${dir}">
    <div class="set-group">
      <div class="set-label"><span>${esc(r.setAppearance)}</span></div>
      <div class="seg-control">
        <button type="button" class="seg-btn" data-theme-val="light">${esc(r.setDay)}</button>
        <button type="button" class="seg-btn" data-theme-val="dark">${esc(r.setNight)}</button>
      </div>
    </div>

    <div class="set-group">
      <div class="set-label"><span>${esc(r.setFontSize)}</span><span class="set-val" id="fontSizeVal">${size}px</span></div>
      <div class="font-stepper">
        <button type="button" id="smaller" title="${esc(r.smallerTitle)}">A−</button>
        <span id="fontSizeReadout">${size}px</span>
        <button type="button" id="bigger" title="${esc(r.biggerTitle)}">A+</button>
      </div>
    </div>

    <div class="set-group">
      <div class="set-label"><span>${esc(r.setLineHeight)}</span></div>
      <div class="seg-control">
        <button type="button" class="seg-btn" data-lh-val="1.75">${esc(r.lhCompact)}</button>
        <button type="button" class="seg-btn" data-lh-val="2.05">${esc(r.lhNormal)}</button>
        <button type="button" class="seg-btn" data-lh-val="2.35">${esc(r.lhRelaxed)}</button>
      </div>
    </div>

    <div class="set-group">
      <div class="set-label"><span>${esc(r.setWidth)}</span></div>
      <div class="seg-control">
        <button type="button" class="seg-btn" data-width-val="680">${esc(r.wNarrow)}</button>
        <button type="button" class="seg-btn" data-width-val="850">${esc(r.wNormal)}</button>
        <button type="button" class="seg-btn" data-width-val="100%">${esc(r.wWide)}</button>
      </div>
    </div>

    <div class="set-group">
      <div class="set-label"><span>${esc(r.setReadingMode)}</span></div>
      <div class="seg-control">
        <button type="button" class="seg-btn" data-rm-val="paginated">${esc(r.rmPaginated)}</button>
        <button type="button" class="seg-btn" data-rm-val="book">${esc(r.rmBook)}</button>
        <button type="button" class="seg-btn" data-rm-val="scroll">${esc(r.rmScroll)}</button>
        <button type="button" class="seg-btn" data-rm-val="focus">${esc(r.rmFocus)}</button>
      </div>
    </div>

    <div class="set-group">
      <div class="set-label"><span>${esc(r.setFontFamily)}</span></div>
      <select id="readerFont" class="set-select" title="${esc(r.fontTitle)}">
        <option value="default">${esc(r.fontDefault)}</option>
        <option value="Vazirmatn">Vazirmatn</option>
        <option value="Inter">Inter</option>
        <option value="Tahoma">Tahoma</option>
        <option value="system-ui">System UI</option>
        <option value="Georgia">Georgia</option>
        <option value="serif">Serif</option>
      </select>
    </div>

    <div class="set-group">
      <div class="set-label"><span>${esc(r.setPalette)}</span></div>
      <div class="swatch-grid" id="paletteGrid">${paletteChipsHtml}</div>
    </div>

    <div class="set-group">
      <div class="set-label"><span>${esc(r.setCoverStyle)}</span></div>
      <div class="pill-grid" id="coverGrid">${coverChipsHtml}</div>
    </div>

    <div class="set-group">
      <div class="set-label"><span>${esc(r.setHlColor)}</span></div>
      <div class="hl-dots" id="hlDots">${hlDotsHtml}</div>
    </div>
  </div>
  <div class="settings-foot">
    <button type="button" id="resetSettingsBtn">↺ ${esc(r.resetSettings)}</button>
    <button type="button" class="primary-action" id="printBtn">${esc(r.printBtnFull)}</button>
  </div>
</aside>

<div class="focus-controls" id="focusControls" aria-label="Reader controls">
  <button type="button" id="focusTocBtn" title="${esc(r.tocHeading)}" aria-label="${esc(r.tocHeading)}">☷</button>
  <button type="button" id="focusSettingsBtn" title="${esc(r.settingsTitle)}" aria-label="${esc(r.settingsTitle)}">Aa</button>
  <button type="button" id="focusExitBtn" title="${esc(r.rmScroll)}" aria-label="${esc(r.rmScroll)}">↗</button>
</div>

<div id="fnPopover" class="fn-popover" role="dialog" aria-hidden="true">
  <div class="fn-pop-head">
    <span class="fn-pop-badge" id="fnPopBadge"></span>
    <button type="button" class="fn-pop-close" id="fnPopClose" aria-label="${esc(r.footnoteClose)}">×</button>
  </div>
  <div class="fn-pop-body" id="fnPopBody"></div>
  <div class="fn-pop-foot">
    <button type="button" class="fn-pop-jump" id="fnPopJump">${esc(r.footnoteGoTo)}</button>
  </div>
</div>

<div id="lightbox" class="lightbox" aria-hidden="true">
  <button type="button" class="lightbox-close" id="lightboxClose" aria-label="${esc(r.lightboxClose)}">×</button>
  <a id="lightboxOpen" class="lightbox-open" href="#" target="_blank" rel="noopener noreferrer" style="display:none">${esc(r.lightboxOpen)}</a>
  <img id="lightboxImg" alt="" referrerpolicy="no-referrer">
</div>

<div id="mmdLightbox" class="mmd-lightbox" aria-hidden="true">
  <div class="mmd-lb-bar">
    <button type="button" id="mmdZoomOut" title="Zoom out">−</button>
    <span class="mmd-lb-pct" id="mmdZoomPct">100%</span>
    <button type="button" id="mmdZoomIn" title="Zoom in">+</button>
    <button type="button" id="mmdZoomReset" title="Reset">100%</button>
    <button type="button" id="mmdLbClose" aria-label="${esc(r.lightboxClose)}">×</button>
  </div>
  <div id="mmdLbStage" class="mmd-lb-stage">
    <div id="mmdLbCanvas" class="mmd-lb-canvas"></div>
  </div>
</div>

<span id="searchStatus" aria-live="polite" class="search-status"></span>

<div class="book">
  <section class="cover active" id="coverSection" data-cover="${esc(initCover)}" aria-label="${safeDocType}">
    <div class="cover-inner">
      <div class="cover-kicker">${safeDocType}</div>
      <h1>${safeTitle}</h1>
      ${meta.subtitle ? `<div class="cover-subtitle">${esc(meta.subtitle)}</div>` : ''}
      <div class="cover-divider"></div>
      <div class="cover-meta">${metaHtml}</div>
      ${meta.description ? `<p class="cover-description">${esc(meta.description)}</p>` : ''}
      <button type="button" class="start-reading-btn" id="startReadingBtn">${esc(r.startReading)}</button>
    </div>
  </section>
  <div id="chapters"></div>
</div>
<div class="bookmarks" id="marks">${esc(r.noBookmarks)}</div>
<div class="navrow">
  <button id="prev">${esc(r.prev)}</button>
  <span class="page-indicator" id="pageIndicator">${safeDocType}</span>
  <button id="next">${esc(r.next)}</button>
</div>
<script>
${buildReaderScript({ readerStrings, footnotes, bookUid, noteUid, meta, dark, initPalette, initCover, size, initWidth, initReadingMode, content, splitMarkedChaptersOnly, hasCustomCss, customCssText, options, fallbackPalette })}${scriptClose}
</body>
</html>`;
}

module.exports = { buildStandaloneHtml };
