'use strict';

const { ItemView, MarkdownRenderer } = require('obsidian');
const { VIEW_TYPE_NORA_GUIDE } = require('../constants');
const { renderMarkdown } = require('../markdown/render');
const { fa } = require('../i18n/fa');
const { I18N } = require('../i18n/index');

/* =========================================================
   تب تنظیمات پلاگین (Settings Tab — دوزبانه)
   ========================================================= */

class NoraGuideView extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.language = 'fa';
    this.markdown = '';
    this.filePath = '';
  }

  getViewType() { return VIEW_TYPE_NORA_GUIDE; }
  getDisplayText() {
    const t = I18N[this.language === 'en' ? 'en' : 'fa'];
    return this.language === 'en' ? t.guideEn : t.guideFa;
  }
  getIcon() { return 'book-open'; }

  async setGuideContent(language, markdown, filePath = '') {
    this.language = language === 'en' ? 'en' : 'fa';
    this.markdown = markdown || '';
    this.filePath = filePath || '';
    if (this.leaf && typeof this.leaf.updateHeader === 'function') {
      this.leaf.updateHeader();
    }
    await this.renderGuide();
  }

  async onOpen() {
    await this.renderGuide();
  }

  async renderGuide() {
    const container = this.containerEl.children[1];
    if (!container) return;
    const fa = this.language === 'fa';
    container.empty();
    container.addClass('markdown-preview-view', 'markdown-rendered', 'is-readable-line-width');
    container.setAttribute('dir', fa ? 'rtl' : 'ltr');
    container.style.padding = '24px 32px';
    container.style.overflowY = 'auto';

    const sizer = container.createDiv({ cls: 'markdown-preview-sizer markdown-preview-section' });
    sizer.style.maxWidth = '820px';
    sizer.style.margin = '0 auto';
    sizer.style.lineHeight = '1.9';

    if (!this.markdown) return;
    if (MarkdownRenderer && typeof MarkdownRenderer.render === 'function') {
      await MarkdownRenderer.render(this.app, this.markdown, sizer, this.filePath, this);
    } else {
      sizer.innerHTML = renderMarkdown(this.markdown, { forExport: false, lang: this.language }).html;
    }
  }

  async onClose() {
    const container = this.containerEl.children[1];
    if (container) container.empty();
  }
}

module.exports = { NoraGuideView };
