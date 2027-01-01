'use strict';

const VIEW_TYPE_NORA_PREVIEW = 'nora-html-live-preview';
const VIEW_TYPE_NORA_GUIDE = 'nora-user-guide-view';

const DEFAULT_SETTINGS = {
  uiLanguage: 'fa',        // 'fa' | 'en' | 'auto'
  readerLanguage: 'auto',  // 'auto' | 'fa' | 'en'
  theme: 'light',
  palette: 'default',
  coverStyle: 'aurora',
  direction: 'auto',
  fontFamily: 'Vazirmatn',
  fontSize: 16,
  width: '850',
  readingMode: 'paginated',
  docType: '',
  exportFolder: 'Nora Exports',
  embedAttachments: true,
  openAfterExport: true,
  saveMetadataToFrontmatter: true,
  chapterHeadingLevel: '1',
  customCssPath: '',
  customCss: '',
  lastSeenVersion: '',
  guideDownloaded: false
};

const PALETTE_SWATCHES = {
  default: ['#5849c7', '#15948f'],
  ocean: ['#156fa3', '#129a95'],
  forest: ['#227a56', '#a47f2f'],
  sunset: ['#c2513d', '#c78328'],
  royal: ['#393c97', '#be8534'],
  plum: ['#8a3fa8', '#c9507f'],
  mono: ['#454f5e', '#8a7248']
};

// Small versions of the reader cover styles, used by the style pickers.
const COVER_PREVIEWS = {
  aurora: 'radial-gradient(circle at 18% 20%,rgba(55,190,193,.45),transparent 55%),radial-gradient(circle at 82% 80%,rgba(128,112,240,.5),transparent 60%),#fbfaff',
  ocean: 'radial-gradient(ellipse at 85% 15%,rgba(14,165,233,.45),transparent 55%),linear-gradient(160deg,#f0f9ff,#cfeef5)',
  botanical: 'radial-gradient(circle at 88% 16%,rgba(130,195,65,.5),transparent 55%),linear-gradient(150deg,#f4fbf4,#d8efdf)',
  classic: 'linear-gradient(180deg,#fdfaf3,#efe2c8)',
  minimal: 'linear-gradient(180deg,#5849c7 0 14%,#ffffff 14%)'
};

module.exports = { VIEW_TYPE_NORA_PREVIEW, VIEW_TYPE_NORA_GUIDE, DEFAULT_SETTINGS, PALETTE_SWATCHES, COVER_PREVIEWS };
