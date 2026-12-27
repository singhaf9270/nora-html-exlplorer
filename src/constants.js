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

module.exports = { VIEW_TYPE_NORA_PREVIEW, VIEW_TYPE_NORA_GUIDE, DEFAULT_SETTINGS };
