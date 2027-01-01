'use strict';

const { ItemView, MarkdownRenderer } = require('obsidian');
const { VIEW_TYPE_NORA_GUIDE } = require('../constants');
const { renderMarkdown } = require('../markdown/render');
const { I18N } = require('../i18n/index');

// Persian-aware heading slug, so "[text](#عنوان)" links in the guide can find their heading.
const slugify = value => String(value || '')
  .normalize('NFKC')
  .toLocaleLowerCase()
  .replace(/[\u064B-\u065F\u0670]/g, '')
  .replace(/[يى]/g, 'ی')
  .replace(/ك/g, 'ک')
  .replace(/[\u200c\u200f\u202a-\u202e]/g, '')
  .replace(/[^\p{L}\p{N}]+/gu, '-')
  .replace(/^-+|-+$/g, '');

/* =========================================================
   نمای راهنمای کاربر (User Guide View — دوزبانه)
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
    this.setupGuideToc(sizer);
  }

  setupGuideToc(root) {
    const headings = [...root.querySelectorAll('h1,h2,h3,h4,h5,h6')];
    const bySlug = new Map();
    for (const heading of headings) {
      const base = slugify(heading.textContent);
      let slug = base;
      for (let n = 1; bySlug.has(slug); n++) slug = `${base}-${n}`;
      bySlug.set(slug, heading);
      heading.style.scrollMarginTop = '20px';
    }
    root.addEventListener('click', event => {
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;
      let fragment = link.getAttribute('href').slice(1);
      try {
        fragment = decodeURIComponent(fragment);
      } catch (err) {
        // A stray "%" in the heading: use the text as written.
      }
      const target = [...root.querySelectorAll('[id]')].find(el => el.id === fragment) || bySlug.get(slugify(fragment));
      if (!target) return;
      event.preventDefault();
      event.stopPropagation();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  async onClose() {
    const container = this.containerEl.children[1];
    if (container) container.empty();
  }
}

module.exports = { NoraGuideView };
