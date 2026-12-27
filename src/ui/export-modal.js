'use strict';

const { Modal } = require('obsidian');
const { fmtNum } = require('../utils/language');
const { stripFrontmatter } = require('../utils/text');
const { calcStats } = require('../metadata/stats');
const { collectLocalTargets } = require('../attachments/resolve');
const { extractNoteMetadata } = require('../metadata/frontmatter');
const { NoraFolderExportModal } = require('./folder-export-modal');
const { I18N } = require('../i18n/index');

/* =========================================================
   پنجره تنظیمات و خروجی (Export Modal — دوزبانه)
   ========================================================= */

class NoraExportModal extends Modal {
  constructor(app, plugin, file, overrides = {}) {
    super(app);
    this.plugin = plugin;
    this.file = file;
    this.overrides = overrides;
    this.state = null;
    this.cachedMd = '';
  }

  async onOpen() {
    this.cachedMd = await this.app.vault.read(this.file);
    const uiLang = this.plugin.getUiLang();
    const meta = extractNoteMetadata(this.app, this.file, this.plugin.settings, uiLang);

    this.state = {
      ...meta,
      theme: this.overrides.theme || this.plugin.settings.theme,
      palette: this.overrides.palette || this.plugin.settings.palette,
      coverStyle: this.overrides.coverStyle || this.plugin.settings.coverStyle,
      direction: this.overrides.direction || this.plugin.settings.direction,
      fontFamily: this.overrides.fontFamily || this.plugin.settings.fontFamily || 'Vazirmatn',
      fontSize: String(this.overrides.fontSize || this.plugin.settings.fontSize),
      width: this.overrides.width || this.plugin.settings.width,
      readingMode: this.overrides.readingMode || this.plugin.settings.readingMode || 'paginated',
      readerLanguage: this.overrides.readerLanguage || this.plugin.settings.readerLanguage,
      exportFolder: this.overrides.exportFolder !== undefined ? this.overrides.exportFolder : (this.plugin.settings.exportFolder || ''),
      embedAttachments: this.plugin.settings.embedAttachments,
      openAfterExport: this.plugin.settings.openAfterExport,
      saveMetadataToFrontmatter: this.plugin.settings.saveMetadataToFrontmatter
    };

    this.renderForm();
  }

  renderForm() {
    const { contentEl } = this;
    const uiLang = this.plugin.getUiLang();
    const t = I18N[uiLang];
    const state = this.state;

    contentEl.empty();
    this.modalEl.addClass('nora-modal');
    this.modalEl.toggleClass('nora-rtl', t.dir === 'rtl');
    this.modalEl.toggleClass('nora-ltr', t.dir === 'ltr');

    const bodyMd = stripFrontmatter(this.cachedMd);
    const stats = calcStats(bodyMd);
    const localTargets = collectLocalTargets(this.cachedMd);

    // Header + Quick Language Toggle
    const header = contentEl.createDiv({ cls: 'nora-modal-header' });
    header.createDiv({ cls: 'nora-modal-logo', text: t.logoChar });
    const titleWrap = header.createDiv({ cls: 'nora-modal-title-wrap' });
    titleWrap.createEl('h2', { text: t.modalTitle });
    titleWrap.createEl('p', { text: t.modalNoteLabel(this.file.path) });

    const headerActions = header.createDiv({ cls: 'nora-header-actions' });
    const batchBtn = headerActions.createEl('button', {
      cls: 'nora-lang-switch',
      text: t.btnBatchHeader,
      attr: { title: t.btnBatchHeaderTitle, type: 'button' }
    });
    batchBtn.addEventListener('click', () => {
      const parentFolder = this.file ? this.file.parent : this.app.vault.getRoot();
      this.close();
      new NoraFolderExportModal(this.app, this.plugin, parentFolder).open();
    });

    const langBtn = headerActions.createEl('button', {
      cls: 'nora-lang-switch',
      text: t.langSwitchLabel,
      attr: { title: t.langSwitchTitle, type: 'button' }
    });
    langBtn.addEventListener('click', async () => {
      await this.plugin.toggleUiLanguage();
      this.renderForm();
    });

    // Section 1: Cover & Metadata
    contentEl.createDiv({ cls: 'nora-section-title', text: t.sectionCover });
    const metaGrid = contentEl.createDiv({ cls: 'nora-grid' });

    const addInput = (parent, label, key, placeholder = '', wide = false, multiline = false) => {
      const wrap = parent.createDiv({ cls: 'nora-field' + (wide ? ' wide' : '') });
      wrap.createEl('label', { text: label });
      const el = multiline
        ? wrap.createEl('textarea', { attr: { placeholder, rows: '3' } })
        : wrap.createEl('input', { type: 'text', attr: { placeholder } });
      el.value = state[key] || '';
      el.addEventListener('input', () => { state[key] = el.value; });
      return el;
    };

    const addSelect = (parent, label, key, options, wide = false) => {
      const wrap = parent.createDiv({ cls: 'nora-field' + (wide ? ' wide' : '') });
      wrap.createEl('label', { text: label });
      const sel = wrap.createEl('select');
      options.forEach(([val, text]) => {
        const opt = sel.createEl('option', { value: val, text });
        if (val === state[key]) opt.selected = true;
      });
      sel.addEventListener('change', () => { state[key] = sel.value; });
      return sel;
    };

    addInput(metaGrid, t.fieldTitle, 'title', t.phTitle);
    addInput(metaGrid, t.fieldFileName, 'fileName', t.phFileName);
    addInput(metaGrid, t.fieldExportFolder, 'exportFolder', t.phExportFolder, true);
    addInput(metaGrid, t.fieldDocType, 'docType', t.phDocType);
    addInput(metaGrid, t.fieldAuthor, 'author', t.phAuthor);
    addInput(metaGrid, t.fieldSubtitle, 'subtitle', t.phSubtitle);
    addInput(metaGrid, t.fieldCategory, 'category', t.phCategory);
    addInput(metaGrid, t.fieldYear, 'year', t.phYear);
    addInput(metaGrid, t.fieldDescription, 'description', t.phDescription, true, true);

    // Section 2: Appearance & Language
    contentEl.createDiv({ cls: 'nora-section-title', text: t.sectionStyle });
    const styleGrid = contentEl.createDiv({ cls: 'nora-grid-3' });

    addSelect(styleGrid, t.fieldTheme, 'theme', [['light', t.optLight], ['dark', t.optDark]]);
    addSelect(styleGrid, t.fieldPalette, 'palette', t.palettes);
    addSelect(styleGrid, t.fieldCoverStyle, 'coverStyle', t.covers);
    addSelect(styleGrid, t.fieldDirection, 'direction', t.directions);
    addSelect(styleGrid, t.fieldFontFamily, 'fontFamily', t.fontFamilies);
    addSelect(styleGrid, t.fieldFontSize, 'fontSize', t.fontSizes);
    addSelect(styleGrid, t.fieldWidth, 'width', t.widths);
    addSelect(styleGrid, t.fieldReadingMode, 'readingMode', t.readingModes);
    addSelect(styleGrid, t.fieldReaderLang, 'readerLanguage', t.readerLangs);

    // Toggles
    const toggleRow = contentEl.createDiv({ cls: 'nora-toggle-row' });
    const embedLabel = toggleRow.createEl('label');
    const embedCb = embedLabel.createEl('input', { type: 'checkbox' });
    embedCb.checked = state.embedAttachments;
    embedCb.addEventListener('change', () => { state.embedAttachments = embedCb.checked; });
    embedLabel.appendText(t.toggleEmbed);

    const openLabel = toggleRow.createEl('label');
    const openCb = openLabel.createEl('input', { type: 'checkbox' });
    openCb.checked = state.openAfterExport;
    openCb.addEventListener('change', () => { state.openAfterExport = openCb.checked; });
    openLabel.appendText(t.toggleOpen);

    const fmLabel = toggleRow.createEl('label');
    const fmCb = fmLabel.createEl('input', { type: 'checkbox' });
    fmCb.checked = state.saveMetadataToFrontmatter;
    fmCb.addEventListener('change', () => { state.saveMetadataToFrontmatter = fmCb.checked; });
    fmLabel.appendText(t.toggleSaveFrontmatter);

    // Stats bar
    const statsBar = contentEl.createDiv({ cls: 'nora-stats-bar' });
    statsBar.createSpan({ cls: 'nora-stat-pill', text: t.statWords(fmtNum(stats.words, uiLang)) });
    statsBar.createSpan({ cls: 'nora-stat-pill', text: t.statMinutes(fmtNum(stats.minutes, uiLang)) });
    statsBar.createSpan({ cls: 'nora-stat-pill', text: t.statAttach(fmtNum(localTargets.length, uiLang)) });

    // Action buttons
    const actions = contentEl.createDiv({ cls: 'nora-actions' });
    const leftGroup = actions.createDiv({ cls: 'nora-actions-group' });
    const rightGroup = actions.createDiv({ cls: 'nora-actions-group' });

    const previewBtn = leftGroup.createEl('button', { cls: 'nora-btn', text: t.btnPreview });
    previewBtn.addEventListener('click', async () => {
      await this.plugin.activatePreviewView(this.file, state);
      this.close();
    });

    const downloadBtn = rightGroup.createEl('button', { cls: 'nora-btn', text: t.btnDownload });
    downloadBtn.addEventListener('click', async () => {
      downloadBtn.disabled = true;
      try {
        await this.plugin.exportNote(this.file, state, { mode: 'download' });
        this.close();
      } finally {
        downloadBtn.disabled = false;
      }
    });

    const saveVaultBtn = rightGroup.createEl('button', { cls: 'nora-btn primary', text: t.btnSaveVault });
    saveVaultBtn.addEventListener('click', async () => {
      saveVaultBtn.disabled = true;
      try {
        await this.plugin.exportNote(this.file, state, { mode: 'vault' });
        this.close();
      } finally {
        saveVaultBtn.disabled = false;
      }
    });
  }

  onClose() {
    this.contentEl.empty();
  }
}

module.exports = { NoraExportModal };
