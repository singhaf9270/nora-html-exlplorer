'use strict';

const { Modal, Platform } = require('obsidian');
const { fmtNum } = require('../utils/language');
const { stripFrontmatter } = require('../utils/text');
const { stripHiddenSyntax } = require('../utils/preprocess');
const { calcStats } = require('../metadata/stats');
const { collectLocalTargets } = require('../attachments/resolve');
const { extractNoteMetadata } = require('../metadata/frontmatter');
const { NoraFolderExportModal } = require('./folder-export-modal');
const {
  plain, prepareModal, modalHeader, section, textInput, toggle, pill, button, footer, appearanceSection
} = require('./components');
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
    const settings = this.plugin.settings;
    const meta = extractNoteMetadata(this.app, this.file, settings, this.plugin.getUiLang());
    const pick = (key, fallback) => this.overrides[key] || settings[key] || fallback;

    this.state = {
      ...meta,
      theme: pick('theme', 'light'),
      palette: pick('palette', 'default'),
      coverStyle: pick('coverStyle', 'aurora'),
      direction: pick('direction', 'auto'),
      fontFamily: pick('fontFamily', 'Vazirmatn'),
      fontSize: String(pick('fontSize', 16)),
      width: pick('width', '850'),
      readingMode: pick('readingMode', 'paginated'),
      readerLanguage: pick('readerLanguage', 'auto'),
      exportFolder: this.overrides.exportFolder !== undefined ? this.overrides.exportFolder : (settings.exportFolder || ''),
      embedAttachments: settings.embedAttachments,
      openAfterExport: settings.openAfterExport,
      saveMetadataToFrontmatter: settings.saveMetadataToFrontmatter
    };

    // Ctrl/Cmd+Enter saves, like other Obsidian dialogs.
    this.scope.register(['Mod'], 'Enter', () => {
      void this.run('vault');
      return false;
    });
    this.renderForm();
  }

  async run(mode) {
    if (this.busy) return;
    this.busy = true;
    for (const btn of this.actionButtons) btn.disabled = true;
    try {
      // Keep the form (and what was typed) open if the export failed.
      if (await this.plugin.exportNote(this.file, this.state, { mode }) !== false) this.close();
    } finally {
      this.busy = false;
      for (const btn of this.actionButtons) btn.disabled = false;
    }
  }

  renderForm() {
    const { contentEl } = this;
    const lang = this.plugin.getUiLang();
    const t = I18N[lang];
    const state = this.state;
    const scroll = contentEl.scrollTop;

    prepareModal(this, 'nora-export-modal', t.dir);

    modalHeader(contentEl, {
      logo: t.logoChar,
      title: t.modalTitle,
      subtitle: t.modalNoteLabel(this.file.path),
      actions: [
        {
          label: plain(t.btnBatchHeader),
          iconName: 'folder',
          title: t.btnBatchHeaderTitle,
          onClick: () => {
            const parentFolder = this.file ? this.file.parent : this.app.vault.getRoot();
            this.close();
            new NoraFolderExportModal(this.app, this.plugin, parentFolder).open();
          }
        },
        {
          label: lang === 'fa' ? 'English' : 'فارسی',
          iconName: 'languages',
          title: t.langSwitchTitle,
          onClick: async () => {
            await this.plugin.toggleUiLanguage();
            this.renderForm();
          }
        }
      ]
    });

    const visible = stripHiddenSyntax(this.cachedMd);
    const stats = calcStats(stripFrontmatter(visible));
    const pills = contentEl.createDiv({ cls: 'nora-pills' });
    pill(pills, 'file-text', t.statWords(fmtNum(stats.words, lang)));
    pill(pills, 'clock', t.statMinutes(fmtNum(stats.minutes, lang)));
    pill(pills, 'paperclip', t.statAttach(fmtNum(collectLocalTargets(visible).length, lang)));

    const cover = section(contentEl, t.sectionCover, 'book-open').createDiv({ cls: 'nora-grid' });
    textInput(cover, t.fieldTitle, state, 'title', { placeholder: t.phTitle, wide: true });
    textInput(cover, t.fieldSubtitle, state, 'subtitle', { placeholder: t.phSubtitle, wide: true });
    textInput(cover, t.fieldAuthor, state, 'author', { placeholder: t.phAuthor });
    textInput(cover, t.fieldCategory, state, 'category', { placeholder: t.phCategory });
    textInput(cover, t.fieldDocType, state, 'docType', { placeholder: t.phDocType });
    textInput(cover, t.fieldYear, state, 'year', { placeholder: t.phYear });
    textInput(cover, t.fieldDescription, state, 'description', { placeholder: t.phDescription, wide: true, multiline: true });

    appearanceSection(contentEl, { t, lang, state, settings: this.plugin.settings });

    const output = section(contentEl, t.sectionOutput, 'download');
    const outputGrid = output.createDiv({ cls: 'nora-grid' });
    textInput(outputGrid, t.fieldFileName, state, 'fileName', { placeholder: t.phFileName });
    textInput(outputGrid, t.fieldExportFolder, state, 'exportFolder', { placeholder: t.phExportFolder });
    const toggles = output.createDiv({ cls: 'nora-toggles' });
    toggle(toggles, { label: t.toggleEmbed, checked: state.embedAttachments, onChange: v => { state.embedAttachments = v; } });
    toggle(toggles, { label: t.toggleOpen, checked: state.openAfterExport, onChange: v => { state.openAfterExport = v; } });
    toggle(toggles, { label: t.toggleSaveFrontmatter, checked: state.saveMetadataToFrontmatter, onChange: v => { state.saveMetadataToFrontmatter = v; } });

    const bar = footer(contentEl);
    button(bar.start, {
      label: plain(t.btnPreview),
      iconName: 'eye',
      onClick: async () => {
        await this.plugin.activatePreviewView(this.file, state);
        this.close();
      }
    });
    this.actionButtons = [];
    // Obsidian mobile cannot save browser downloads, so only offer it on desktop.
    if (!(Platform && Platform.isMobile)) {
      this.actionButtons.push(button(bar.end, { label: plain(t.btnDownload), iconName: 'download', onClick: () => void this.run('download') }));
    }
    this.actionButtons.push(button(bar.end, { label: plain(t.btnSaveVault), iconName: 'save', cls: 'primary', onClick: () => void this.run('vault') }));

    contentEl.scrollTop = scroll;
  }

  onClose() {
    this.contentEl.empty();
  }
}

module.exports = { NoraExportModal };
