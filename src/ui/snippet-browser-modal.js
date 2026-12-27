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
  }

  async onOpen() {
    this.modalEl.addClass('nora-snippet-browser');
    this.render();
    await this.loadSnippets();
  }

  render() {
    const t = I18N[this.plugin.getUiLang()];
    this.contentEl.empty();
    this.contentEl.createEl('h2', { text: t.remoteSnippetsTitle });
    this.contentEl.createEl('p', { text: t.remoteSnippetPreviewHint, cls: 'setting-item-description' });
    this.statusEl = this.contentEl.createEl('p', { text: t.remoteSnippetsLoading });
    this.listEl = this.contentEl.createDiv({ cls: 'nora-remote-snippet-list' });
    this.previewFrame = this.contentEl.createEl('iframe', { cls: 'nora-remote-snippet-preview' });
    this.previewFrame.setAttribute('title', t.remoteSnippetPreview);
    this.previewFrame.setAttribute('sandbox', '');
    this.previewFrame.style.width = '100%';
    this.previewFrame.style.height = '270px';
    this.previewFrame.style.border = '1px solid var(--background-modifier-border)';
    this.previewFrame.style.borderRadius = '10px';
    this.previewFrame.style.background = 'white';
    this.actionsEl = this.contentEl.createDiv({ cls: 'nora-remote-snippet-actions' });
    this.downloadBtn = this.actionsEl.createEl('button', { text: t.remoteSnippetDownload, cls: 'mod-cta' });
    this.downloadBtn.disabled = true;
    this.downloadBtn.addEventListener('click', () => { void this.downloadSelected(); });
  }

  async loadSnippets() {
    const t = I18N[this.plugin.getUiLang()];
    try {
      const response = await requestUrl({ url: SNIPPETS_API, method: 'GET', headers: { Accept: 'application/vnd.github+json' } });
      const entries = response.json || JSON.parse(response.text || '[]');
      this.items = entries.filter(item => item.type === 'file' && item.name.toLowerCase().endsWith('.css') && item.name.toLowerCase().startsWith('nora'));
      this.statusEl.remove();
      if (!this.items.length) {
        this.statusEl = this.contentEl.createEl('p', { text: t.remoteSnippetsFailed });
        return;
      }
      this.items.forEach((item, index) => {
        const row = this.listEl.createDiv({ cls: 'nora-remote-snippet-row' });
        row.createEl('strong', { text: item.name.replace(/\.css$/i, '') });
        const preview = row.createEl('button', { text: t.remoteSnippetPreview });
        preview.addEventListener('click', () => { void this.preview(item); });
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
    this.downloadBtn.disabled = true;
    try {
      const response = await requestUrl({ url: item.download_url, method: 'GET' });
      const css = String(response.text || '');
      if (!css.trim()) throw new Error('Empty CSS snippet');
      const safeCss = css.replace(/<\/style/gi, '<\\/style');
      const sample = this.plugin.getUiLang() === 'fa'
        ? '<main class="article" dir="rtl"><h1>عنوان نمونه برای مطالعه</h1><h2>فصل اول: شروع داستان</h2><p>این یک متن نمونه است تا بتوانید ظاهر نوشته، اندازه قلم، فاصله خطوط و رنگ‌بندی قالب را پیش از دانلود بررسی کنید.</p><p>خواندن باید آرام، ساده و بدون مزاحمت باشد. این پاراگراف فقط برای نمایش استایل قالب آماده شده است.</p><blockquote>یک نقل‌قول نمونه برای بررسی ظاهر متن.</blockquote></main>'
        : '<main class="article"><h1>Sample reading title</h1><h2>Chapter One: A beginning</h2><p>This sample text lets you inspect typography, line spacing, colors, and the overall reading experience before downloading the theme.</p><p>Reading should feel calm, clear, and comfortable. This paragraph is only here to demonstrate the selected stylesheet.</p><blockquote>A sample quotation to preview the theme.</blockquote></main>';
      this.previewFrame.srcdoc = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;padding:24px;font:16px/1.9 system-ui;color:#222}main{max-width:720px;margin:auto}h1{font-size:1.8em}p{margin:1em 0}</style><style>'+safeCss+'</style></head><body>'+sample+'</body></html>';
      this.downloadBtn.disabled = false;
    } catch (error) {
      console.error('[Nora] Failed to preview snippet:', error);
      new Notice(t.remoteSnippetsFailed);
    }
  }

  async downloadSelected() {
    if (!this.selected) return;
    const t = I18N[this.plugin.getUiLang()];
    this.downloadBtn.disabled = true;
    try {
      const response = await requestUrl({ url: this.selected.download_url, method: 'GET' });
      const css = String(response.text || '');
      if (!css.trim()) throw new Error('Empty CSS snippet');
      const configDir = (this.app.vault && this.app.vault.configDir) || '.obsidian';
      const folder = normalizePath(configDir + '/snippets');
      if (!(await this.app.vault.adapter.exists(folder))) await this.app.vault.adapter.mkdir(folder);
      const path = normalizePath(folder + '/' + this.selected.name);
      await this.app.vault.adapter.write(path, css);
      await this.onDownloaded(path);
      new Notice(t.remoteSnippetDownloaded);
      this.close();
    } catch (error) {
      console.error('[Nora] Failed to download snippet:', error);
      new Notice(t.remoteSnippetsFailed);
      this.downloadBtn.disabled = false;
    }
  }
}

module.exports = { NoraSnippetBrowserModal };
