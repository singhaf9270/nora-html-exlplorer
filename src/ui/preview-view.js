'use strict';

const { ItemView, Notice } = require('obsidian');
const { icon, plain } = require('./components');
const { VIEW_TYPE_NORA_PREVIEW } = require('../constants');
const { resolveReaderLang } = require('../utils/language');
const { resolveAttachmentsMap } = require('../attachments/resolve');
const { renderMermaidBlocksMap } = require('../markdown/mermaid');
const { renderMathBlocksMap } = require('../markdown/math');
const { resolveCustomCss } = require('../utils/custom-css');
const { buildStandaloneHtml } = require('../reader/build-html');
const { extractNoteMetadata } = require('../metadata/frontmatter');
const { NoraExportModal } = require('./export-modal');
const { I18N } = require('../i18n/index');

/* =========================================================
   پنل پیش‌نمایش زنده (Live Preview Side View — دوزبانه)
   ========================================================= */

class NoraPreviewView extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.currentFile = null;
    this.viewPrefs = {
      theme: plugin.settings.theme,
      palette: plugin.settings.palette,
      coverStyle: plugin.settings.coverStyle,
      direction: plugin.settings.direction,
      readerLanguage: plugin.settings.readerLanguage
    };
    this.debounceTimer = null;
  }

  getViewType() { return VIEW_TYPE_NORA_PREVIEW; }
  getDisplayText() { return I18N[this.plugin.getUiLang()].viewDisplayText; }
  getIcon() { return 'book-open'; }

  async onOpen() {
    this.buildUi();

    this.registerEvent(this.app.workspace.on('active-leaf-change', () => {
      const active = this.app.workspace.getActiveFile();
      // Clicking around the same note must not reload the preview.
      if (active && active.extension === 'md' && active !== this.currentFile) {
        this.currentFile = active;
        this.scheduleRefresh();
      }
    }));

    this.registerEvent(this.app.vault.on('modify', file => {
      if (this.currentFile && file.path === this.currentFile.path) {
        this.scheduleRefresh();
      }
    }));

    const initial = this.currentFile || this.app.workspace.getActiveFile();
    if (initial && initial.extension === 'md') {
      this.currentFile = initial;
    }
    await this.refresh();
  }

  buildUi() {
    const uiLang = this.plugin.getUiLang();
    const t = I18N[uiLang];
    const container = this.containerEl.children[1];
    container.empty();
    container.addClass('nora-preview-root', 'nora-ui');
    container.toggleClass('nora-rtl', t.dir === 'rtl');
    container.toggleClass('nora-ltr', t.dir === 'ltr');

    const toolbar = container.createDiv({ cls: 'nora-preview-toolbar' });
    const brand = toolbar.createDiv({ cls: 'nora-preview-brand' });
    brand.createDiv({ cls: 'nora-preview-dot', text: t.logoChar });
    this.titleSpan = brand.createSpan({ text: t.viewBrandDefault });

    const controls = toolbar.createDiv({ cls: 'nora-preview-controls' });

    const langBtn = controls.createEl('button', {
      cls: 'nora-btn is-icon',
      attr: { 'aria-label': t.langSwitchTitle, type: 'button' }
    });
    icon(langBtn, 'languages');
    langBtn.onclick = async () => {
      await this.plugin.toggleUiLanguage();
    };

    this.themeSel = controls.createEl('select', { attr: { title: t.fieldTheme } });
    [['light', t.optLight], ['dark', t.optDark]].forEach(([v, label]) => {
      const o = this.themeSel.createEl('option', { value: v, text: plain(label) });
      if (v === this.viewPrefs.theme) o.selected = true;
    });
    this.themeSel.onchange = () => { this.viewPrefs.theme = this.themeSel.value; this.refresh(); };

    this.paletteSel = controls.createEl('select', { attr: { title: t.fieldPalette } });
    t.palettes.forEach(([v, label]) => {
      const o = this.paletteSel.createEl('option', { value: v, text: label });
      if (v === this.viewPrefs.palette) o.selected = true;
    });
    this.paletteSel.onchange = () => { this.viewPrefs.palette = this.paletteSel.value; this.refresh(); };

    this.coverSel = controls.createEl('select', { attr: { title: t.fieldCoverStyle } });
    t.covers.forEach(([v, label]) => {
      const o = this.coverSel.createEl('option', { value: v, text: label });
      if (v === this.viewPrefs.coverStyle) o.selected = true;
    });
    this.coverSel.onchange = () => { this.viewPrefs.coverStyle = this.coverSel.value; this.refresh(); };

    const exportBtn = controls.createEl('button', { cls: 'nora-btn primary', attr: { type: 'button' } });
    icon(exportBtn, 'download');
    exportBtn.createSpan({ text: plain(t.viewExportBtn) });
    exportBtn.onclick = () => {
      const targetFile = this.currentFile || this.app.workspace.getActiveFile();
      if (!targetFile) {
        new Notice(I18N[this.plugin.getUiLang()].noticeOpenMdFirst);
        return;
      }
      new NoraExportModal(this.app, this.plugin, targetFile, this.viewPrefs).open();
    };

    this.iframe = container.createEl('iframe', { cls: 'nora-preview-iframe' });
    this.emptyState = container.createDiv({ cls: 'nora-preview-empty' });
    this.emptyState.createDiv({ cls: 'big', text: '📖' });
    this.emptyState.createDiv({ text: t.viewEmptyText });
  }

  setFileAndPrefs(file, prefs = {}) {
    if (file) this.currentFile = file;
    if (prefs.theme) { this.viewPrefs.theme = prefs.theme; if (this.themeSel) this.themeSel.value = prefs.theme; }
    if (prefs.palette) { this.viewPrefs.palette = prefs.palette; if (this.paletteSel) this.paletteSel.value = prefs.palette; }
    if (prefs.coverStyle) { this.viewPrefs.coverStyle = prefs.coverStyle; if (this.coverSel) this.coverSel.value = prefs.coverStyle; }
    if (prefs.direction) this.viewPrefs.direction = prefs.direction;
    if (prefs.readingMode) this.viewPrefs.readingMode = prefs.readingMode;
    if (prefs.readerLanguage) this.viewPrefs.readerLanguage = prefs.readerLanguage;
    this.scheduleRefresh();
  }

  scheduleRefresh() {
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => this.refresh(), 300);
  }

  async refresh() {
    if (!this.iframe) return;
    const uiLang = this.plugin.getUiLang();
    const t = I18N[uiLang];

    if (!this.currentFile || this.currentFile.extension !== 'md') {
      this.iframe.style.display = 'none';
      this.emptyState.style.display = 'flex';
      return;
    }
    this.iframe.style.display = 'block';
    this.emptyState.style.display = 'none';
    this.titleSpan.textContent = t.viewBrandNote(this.currentFile.basename);

    const md = await this.app.vault.read(this.currentFile);
    const effectiveReaderLang = resolveReaderLang(this.viewPrefs.readerLanguage, md, uiLang);
    const meta = extractNoteMetadata(this.app, this.currentFile, this.plugin.settings, effectiveReaderLang);
    const attachmentsMap = await resolveAttachmentsMap(this.app, md, this.currentFile, {
      forExport: false,
      embedAttachments: false
    });

    const mermaidMap = await renderMermaidBlocksMap(md);
    const mathMap = await renderMathBlocksMap(md);
    const customStyle = await resolveCustomCss(this.app, this.plugin.settings);
    const html = buildStandaloneHtml(md, {
      ...meta,
      ...this.viewPrefs,
      uiLang,
      fontFamily: this.viewPrefs.fontFamily || this.plugin.settings.fontFamily || 'Vazirmatn',
      fontSize: this.plugin.settings.fontSize,
      width: this.plugin.settings.width,
      readingMode: this.viewPrefs.readingMode || this.plugin.settings.readingMode || 'paginated',
      customCss: customStyle.css,
      customCssName: customStyle.name,
      forExport: false
    }, attachmentsMap, mermaidMap, mathMap);

    // Keep the reading position while the same note is being edited.
    const sameNote = this.shownPath === this.currentFile.path;
    const scrollY = sameNote && this.iframe.contentWindow ? this.iframe.contentWindow.scrollY : 0;
    this.iframe.onload = () => {
      if (scrollY) setTimeout(() => this.iframe.contentWindow && this.iframe.contentWindow.scrollTo(0, scrollY), 50);
    };
    this.shownPath = this.currentFile.path;
    this.iframe.srcdoc = html;
  }

  async onClose() {
    clearTimeout(this.debounceTimer);
  }
}

module.exports = { NoraPreviewView };
