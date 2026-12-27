'use strict';

const { Modal, Notice, requestUrl, normalizePath } = require('obsidian');
const { I18N } = require('../i18n');

const SNIPPETS_API = 'https://api.github.com/repos/singhaf9270/nora-html-exlplorer/contents/Snippets?ref=main';

class NoraSnippetBrowserModal extends Modal {
  constructor(app, plugin, onDownloaded) {
    super(app);
    this.plugin = plugin;
    this.onDownloaded = onDownloaded;
    this.items = [];
    this.selected = null;
    this.rows = new Map();
    this.previewDirection = plugin.getUiLang() === 'fa' ? 'rtl' : 'ltr';
    this.previewRequestId = 0;
    this.currentCss = '';
  }

  async onOpen() {
    this.modalEl.addClass('nora-snippet-browser');
    this.render();
    await this.loadSnippets();
  }

  render() {
    const t = I18N[this.plugin.getUiLang()];
    const isFa = this.plugin.getUiLang() === 'fa';
    this.contentEl.empty();
    this.contentEl.addClass('nora-snippet-browser-content');
    this.contentEl.addClass(isFa ? 'nora-snippet-rtl' : 'nora-snippet-ltr');
    this.contentEl.setAttribute('dir', isFa ? 'rtl' : 'ltr');

    const header = this.contentEl.createDiv({ cls: 'nora-snippet-header' });
    const heading = header.createDiv({ cls: 'nora-snippet-heading' });
    heading.createEl('h2', { text: t.remoteSnippetsTitle });
    heading.createEl('p', { text: t.remoteSnippetPreviewHint });

    const layout = this.contentEl.createDiv({ cls: 'nora-snippet-layout' });
    const sidebar = layout.createDiv({ cls: 'nora-snippet-sidebar' });
    sidebar.createEl('div', { cls: 'nora-snippet-section-label', text: isFa ? 'قالب‌های موجود' : 'AVAILABLE THEMES' });
    this.statusEl = sidebar.createDiv({ cls: 'nora-snippet-status', text: t.remoteSnippetsLoading });
    this.listEl = sidebar.createDiv({ cls: 'nora-remote-snippet-list' });

    const stage = layout.createDiv({ cls: 'nora-snippet-stage' });
    const stageHead = stage.createDiv({ cls: 'nora-snippet-stage-head' });
    this.selectedTitle = stageHead.createEl('strong', { text: isFa ? 'پیش‌نمایش قالب' : 'Theme preview' });
    stageHead.createEl('span', { text: isFa ? 'نمای نزدیک به کتاب‌خوان نورا' : 'Nora reader preview' });
    const directionControls = stageHead.createDiv({ cls: 'nora-snippet-direction-controls', attr: { role: 'group', 'aria-label': isFa ? 'جهت نمایش پیش‌نمایش' : 'Preview text direction' } });
    this.rtlBtn = directionControls.createEl('button', { text: t.remoteSnippetRtl, cls: this.previewDirection === 'rtl' ? 'is-active' : '', attr: { type: 'button', 'aria-pressed': String(this.previewDirection === 'rtl') } });
    this.ltrBtn = directionControls.createEl('button', { text: t.remoteSnippetLtr, cls: this.previewDirection === 'ltr' ? 'is-active' : '', attr: { type: 'button', 'aria-pressed': String(this.previewDirection === 'ltr') } });
    this.rtlBtn.addEventListener('click', () => this.setPreviewDirection('rtl'));
    this.ltrBtn.addEventListener('click', () => this.setPreviewDirection('ltr'));
    this.previewFrame = stage.createEl('iframe', { cls: 'nora-remote-snippet-preview' });
    this.previewFrame.setAttribute('title', t.remoteSnippetPreview);
    this.previewFrame.setAttribute('sandbox', '');
    this.previewFrame.setAttribute('loading', 'lazy');
    this.previewFrame.srcdoc = this.buildPreviewDocument('', isFa);

    this.previewStatus = stage.createDiv({ cls: 'nora-snippet-preview-status', text: isFa ? 'برای نصب، قالب را انتخاب کنید.' : 'Select a theme to install it.' });
    this.actionsEl = stage.createDiv({ cls: 'nora-remote-snippet-actions' });
    this.downloadBtn = this.actionsEl.createEl('button', { text: t.remoteSnippetDownload, cls: 'mod-cta' });
    this.downloadBtn.setAttribute('aria-label', t.remoteSnippetDownload);
    this.downloadBtn.disabled = true;
    this.downloadBtn.addEventListener('click', () => { void this.downloadSelected(); });
  }

  setPreviewDirection(direction) {
    this.previewDirection = direction === 'rtl' ? 'rtl' : 'ltr';
    this.rtlBtn.classList.toggle('is-active', this.previewDirection === 'rtl');
    this.ltrBtn.classList.toggle('is-active', this.previewDirection === 'ltr');
    this.rtlBtn.setAttribute('aria-pressed', String(this.previewDirection === 'rtl'));
    this.ltrBtn.setAttribute('aria-pressed', String(this.previewDirection === 'ltr'));
    if (this.currentCss) this.renderPreview();
  }

  renderPreview() {
    this.previewFrame.srcdoc = this.buildPreviewDocument(this.currentCss, this.plugin.getUiLang() === 'fa', this.previewDirection);
  }

  buildPreviewDocument(css, isFa, direction) {
    direction = direction || (isFa ? 'rtl' : 'ltr');
    const sample = isFa
      ? `<div class="readerbar"><span class="brand">NORA</span><span class="preview-meta">مطالعه آرام و متمرکز</span><span>☷　Aa</span></div>
        <main class="book">
          <section class="cover active" data-cover="aurora"><div class="cover-inner"><span class="eyebrow">کتابخانه نورا</span><h1>هنرِ خواندنِ عمیق</h1><p>یادداشت‌هایی درباره تمرکز، یادگیری و لذت مطالعه</p><button class="start-reading-btn">شروع مطالعه</button></div></section>
          <section class="chapter-page active"><div class="book-viewport"><article class="article">
            <div class="chapter-kicker">فصل اول · اندیشه و یادگیری</div><h1>قدرت یک صفحه در هر بار</h1>
            <p>خواندن فقط عبور چشم از روی واژه‌ها نیست؛ فرصتی است برای مکث، ارتباط دادن ایده‌ها و ساختن معنایی تازه. یک کتاب‌خوان خوب باید اجازه دهد محتوا در مرکز توجه بماند.</p>
            <h2>آرام‌تر بخوانیم</h2><p>وقتی فاصله خطوط، اندازه قلم و پهنای ستون متن درست انتخاب شوند، چشم کمتر خسته می‌شود و ذهن فرصت بیشتری برای دنبال کردن مفهوم پیدا می‌کند. طراحی خوب، خودش را تحمیل نمی‌کند؛ فقط تجربه را بهتر می‌کند.</p>
            <blockquote>«گاهی یک جمله خوب، دریچه‌ای تازه به جهان باز می‌کند.»</blockquote>
            <p>در این پیش‌نمایش می‌توانید ظاهر عنوان‌ها، متن، نقل‌قول‌ها، فاصله‌ها و رنگ پس‌زمینه را در فضایی شبیه خوانشگر واقعی ببینید.</p>
            <h2>نکته‌های کلیدی</h2><ul><li>خوانایی متن و تضاد رنگی مناسب</li><li>فاصله‌گذاری متعادل میان بخش‌ها</li><li>رنگ‌بندی هماهنگ در حالت روز و شب</li></ul>
          </article></div><div class="chapter-footer"><span>NORA</span><span>۱ از ۱۲</span></div></section>
        </main>`
      : `<div class="readerbar"><span class="brand">NORA</span><span class="preview-meta">A calm reading experience</span><span>☷　Aa</span></div>
        <main class="book">
          <section class="cover active" data-cover="aurora"><div class="cover-inner"><span class="eyebrow">NORA LIBRARY</span><h1>The Art of Deep Reading</h1><p>Notes on focus, learning, and the joy of reading</p><button class="start-reading-btn">Start reading</button></div></section>
          <section class="chapter-page active"><div class="book-viewport"><article class="article">
            <div class="chapter-kicker">CHAPTER ONE · THINKING & LEARNING</div><h1>The power of one page at a time</h1>
            <p>Reading is more than moving your eyes across words. It is an opportunity to pause, connect ideas, and build new meaning. A good reader should let the content remain at the center of attention.</p>
            <h2>Read at a gentler pace</h2><p>When line spacing, font size, and text width are thoughtfully chosen, the eyes feel less strain and the mind has more room to follow each idea. Good design does not demand attention; it quietly improves the experience.</p>
            <blockquote>“Sometimes a single good sentence opens a new window on the world.”</blockquote>
            <p>This preview lets you inspect headings, body text, quotations, spacing, and background colors in a layout inspired by the real reader.</p>
            <h2>Key details</h2><ul><li>Comfortable typography and contrast</li><li>Balanced spacing between sections</li><li>A coordinated day and night palette</li></ul>
          </article></div><div class="chapter-footer"><span>NORA</span><span>1 of 12</span></div></section>
        </main>`;

    const baseCss = `
      *{box-sizing:border-box}
      :root{--bg:#f3f5fb;--paper:#fff;--ink:#25283a;--muted:#6b7280;--line:#e4e7ef;--accent:#5849c7;--accent2:#15948f;--quote-bg:#f4f2ff}
      html,body{margin:0;min-height:100%;background:var(--bg);color:var(--ink);font-family:Inter,system-ui,-apple-system,sans-serif}
      body{padding:18px;direction:${direction};font-size:14px;line-height:1.9}
      .readerbar{max-width:760px;margin:0 auto 16px;padding:9px 14px;background:var(--paper);border:1px solid var(--line);border-radius:13px;display:flex;justify-content:space-between;align-items:center;color:var(--muted);font-size:11px}
      .brand{font-weight:900;color:var(--accent);letter-spacing:.08em}
      .book{max-width:760px;margin:0 auto;background:var(--paper);border:1px solid var(--line);border-radius:16px;overflow:hidden;box-shadow:0 16px 42px rgba(20,25,45,.09)}
      .cover{min-height:210px;padding:30px 24px;display:flex;align-items:center;justify-content:center;text-align:center;background:linear-gradient(145deg,#f4f2ff,#e7f6f3);color:var(--ink)}
      .cover-inner{max-width:560px}.eyebrow,.chapter-kicker{font-size:10px;font-weight:800;letter-spacing:.12em;color:var(--accent);text-transform:uppercase}
      .cover h1{font-size:clamp(24px,4vw,36px);line-height:1.3;margin:10px 0}.cover p{color:var(--muted);margin:0 0 16px}
      .start-reading-btn{border:0;border-radius:999px;padding:9px 20px;background:var(--accent);color:white;font-weight:700}
      .chapter-page{padding:30px 38px}.book-viewport{max-width:650px;margin:auto}
      .article{font-size:15px;line-height:2;color:var(--ink)}.article h1{font-size:27px;line-height:1.45;margin:8px 0 22px;color:var(--ink)}
      .article h2{font-size:19px;margin:28px 0 10px;color:var(--accent)}.article p{margin:0 0 16px;text-align:justify}
      .article blockquote{margin:22px 0;padding:12px 18px;border-inline-start:3px solid var(--accent2);background:var(--quote-bg);border-radius:8px;color:var(--muted)}
      .article ul{padding-inline-start:22px}.article li{margin:5px 0}
      .chapter-footer{display:flex;justify-content:space-between;margin:22px 38px 0;padding-top:10px;border-top:1px solid var(--line);font-size:10px;color:var(--muted)}
      ${css}
      @media(max-width:560px){body{padding:8px}.readerbar{margin-bottom:9px}.chapter-page{padding:22px 18px}.article{font-size:14px}.article h1{font-size:23px}.chapter-footer{margin:18px}}
    `;
    return '<!doctype html><html lang="' + (isFa ? 'fa' : 'en') + '" dir="' + direction + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>' +
      baseCss.replace(/<\/style/gi, '<\\/style') +
      '</style></head><body data-palette="default">' + sample + '</body></html>';
  }

  async loadSnippets() {
    const t = I18N[this.plugin.getUiLang()];
    try {
      const response = await requestUrl({ url: SNIPPETS_API, method: 'GET', headers: { Accept: 'application/vnd.github+json' } });
      const entries = response.json || JSON.parse(response.text || '[]');
      this.items = entries
        .filter(item => item.type === 'file' && item.name.toLowerCase().endsWith('.css') && item.name.toLowerCase().startsWith('nora'))
        .sort((a, b) => a.name.localeCompare(b.name));
      this.statusEl.remove();
      if (!this.items.length) {
        this.statusEl = this.listEl.createDiv({ cls: 'nora-snippet-status', text: t.remoteSnippetsFailed });
        return;
      }
      this.items.forEach((item, index) => {
        const label = item.name.replace(/^Nora\s*-\s*/i, '').replace(/\.css$/i, '');
        const row = this.listEl.createEl('button', { cls: 'nora-remote-snippet-row', attr: { type: 'button', 'aria-pressed': 'false' } });
        row.createSpan({ cls: 'nora-snippet-swatch', attr: { 'aria-hidden': 'true' } });
        const copy = row.createDiv({ cls: 'nora-snippet-row-copy' });
        copy.createEl('strong', { text: label });
        copy.createSpan({ text: item.name, cls: 'nora-snippet-filename' });
        row.createSpan({ cls: 'nora-snippet-row-arrow', text: '›' });
        row.addEventListener('click', () => { void this.preview(item); });
        this.rows.set(item.name, row);
        if (index === 0) void this.preview(item);
      });
    } catch (error) {
      console.error('[Nora] Failed to load remote snippets:', error);
      this.statusEl.setText(t.remoteSnippetsFailed);
    }
  }

  async preview(item) {
    const t = I18N[this.plugin.getUiLang()];
    this.selected = item;
    const requestId = ++this.previewRequestId;
    this.downloadBtn.disabled = true;
    this.previewStatus.setText(this.plugin.getUiLang() === 'fa' ? 'در حال بارگذاری پیش‌نمایش…' : 'Loading preview…');
    this.selectedTitle.setText(item.name.replace(/^Nora\\s*-\\s*/i, '').replace(/\\.css$/i, ''));
    this.rows.forEach((row, name) => {
      const active = name === item.name;
      row.classList.toggle('is-selected', active);
      row.setAttribute('aria-pressed', String(active));
    });
    try {
      const response = await requestUrl({ url: item.download_url, method: 'GET' });
      const css = String(response.text || '');
      if (!css.trim()) throw new Error('Empty CSS snippet');
      if (requestId !== this.previewRequestId) return;
      this.currentCss = css;
      this.renderPreview();
      this.previewStatus.setText(this.plugin.getUiLang() === 'fa' ? 'پیش‌نمایش آماده است؛ برای نصب روی دکمه زیر بزنید.' : 'Preview ready. Use the button below to install this theme.');
      this.downloadBtn.disabled = false;
    } catch (error) {
      if (requestId !== this.previewRequestId) return;
      console.error('[Nora] Failed to preview snippet:', error);
      this.previewStatus.setText(t.remoteSnippetsFailed);
      new Notice(t.remoteSnippetsFailed);
    }
  }

  async downloadSelected() {
    if (!this.selected) return;
    const item = this.selected;
    const t = I18N[this.plugin.getUiLang()];
    this.downloadBtn.disabled = true;
    this.downloadBtn.setText(t.remoteSnippetInstalling);
    try {
      const response = await requestUrl({ url: item.download_url, method: 'GET' });
      const css = String(response.text || '');
      if (!css.trim()) throw new Error('Empty CSS snippet');
      const configDir = (this.app.vault && this.app.vault.configDir) || '.obsidian';
      const folder = normalizePath(configDir + '/snippets');
      if (!(await this.app.vault.adapter.exists(folder))) await this.app.vault.adapter.mkdir(folder);
      const path = normalizePath(folder + '/' + item.name);
      await this.app.vault.adapter.write(path, css);
      await this.onDownloaded(path);
      new Notice(t.remoteSnippetDownloaded);
      this.close();
    } catch (error) {
      console.error('[Nora] Failed to download snippet:', error);
      new Notice(t.remoteSnippetsFailed);
      this.downloadBtn.setText(t.remoteSnippetDownload);
      this.downloadBtn.disabled = false;
    }
  }

  onClose() {
    this.contentEl.removeClass('nora-snippet-browser-content');
    this.contentEl.removeClass('nora-snippet-rtl');
    this.contentEl.removeClass('nora-snippet-ltr');
    this.contentEl.empty();
  }
}

module.exports = { NoraSnippetBrowserModal };
