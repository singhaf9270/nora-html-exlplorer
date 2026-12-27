'use strict';

const { Modal, Notice, TFile, TFolder, normalizePath } = require('obsidian');
const { fmtNum } = require('../utils/language');
const { safeFileName } = require('../utils/text');
const { I18N } = require('../i18n/index');

/* =========================================================
   پنجره خروجی دسته‌جمعی پوشه (Batch Folder Export Modal)
   ========================================================= */

class NoraFolderExportModal extends Modal {
  constructor(app, plugin, initialFolder = null) {
    super(app);
    this.plugin = plugin;
    this.initialFolder = initialFolder;
    const initPath = initialFolder ? initialFolder.path : '/';
    const initLabel = initPath === '/' ? 'Vault' : initPath.split('/').pop();
    this.userEditedTitle = false;
    this.userEditedFileName = false;
    this.noteItems = [];
    this.state = {
      folderPath: initPath,
      exportFolder: plugin.settings.exportFolder || 'Nora Exports',
      includeSubfolders: true,
      embedAttachments: plugin.settings.embedAttachments,
      openFolderAfter: true,
      title: initLabel || 'Nora Collection',
      fileName: safeFileName(initLabel || 'Nora-Collection') + '-Complete',
      docType: plugin.settings.docType || '',
      author: '',
      subtitle: '',
      category: '',
      year: '',
      description: '',
      theme: plugin.settings.theme,
      palette: plugin.settings.palette,
      coverStyle: plugin.settings.coverStyle,
      direction: plugin.settings.direction,
      fontFamily: plugin.settings.fontFamily || 'Vazirmatn',
      fontSize: String(plugin.settings.fontSize),
      width: plugin.settings.width,
      readingMode: plugin.settings.readingMode || 'paginated',
      readerLanguage: plugin.settings.readerLanguage
    };
  }

  getAllFolders() {
    const folders = [];
    const walk = dir => {
      folders.push(dir);
      for (const child of dir.children || []) {
        if (child instanceof TFolder) walk(child);
      }
    };
    const root = this.app.vault.getRoot();
    if (root instanceof TFolder) walk(root);
    return folders.sort((a, b) => a.path.localeCompare(b.path));
  }

  getMarkdownFilesInFolder(folderPath, includeSubfolders) {
    const folder = folderPath === '/' || !folderPath
      ? this.app.vault.getRoot()
      : this.app.vault.getAbstractFileByPath(folderPath);
    if (!(folder instanceof TFolder)) return [];

    const out = [];
    const walk = dir => {
      for (const child of dir.children || []) {
        if (child instanceof TFile && child.extension === 'md') {
          out.push(child);
        } else if (includeSubfolders && child instanceof TFolder) {
          // از پردازش خود پوشه خروجی جلوگیری کن
          const expFolder = normalizePath((this.plugin.settings.exportFolder || '').trim());
          if (expFolder && normalizePath(child.path) === expFolder) continue;
          walk(child);
        }
      }
    };
    walk(folder);
    return out.sort((a, b) => a.path.localeCompare(b.path, undefined, { numeric: true }));
  }

  syncNoteItems() {
    const files = this.getMarkdownFilesInFolder(this.state.folderPath, this.state.includeSubfolders);
    const prevMap = new Map(this.noteItems.map(item => [item.file.path, item.included]));
    this.noteItems = files.map(file => ({
      file,
      included: prevMap.has(file.path) ? prevMap.get(file.path) : true
    }));
  }

  getSelectedOrderedFiles() {
    return this.noteItems.filter(item => item.included).map(item => item.file);
  }

  onOpen() {
    this.syncNoteItems();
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

    const header = contentEl.createDiv({ cls: 'nora-modal-header' });
    header.createDiv({ cls: 'nora-modal-logo', text: t.logoChar });
    const titleWrap = header.createDiv({ cls: 'nora-modal-title-wrap' });
    titleWrap.createEl('h2', { text: t.folderModalTitle });
    titleWrap.createEl('p', { text: t.folderModalDesc });

    const headerActions = header.createDiv({ cls: 'nora-header-actions' });
    const langBtn = headerActions.createEl('button', {
      cls: 'nora-lang-switch',
      text: t.langSwitchLabel,
      attr: { title: t.langSwitchTitle, type: 'button' }
    });
    langBtn.addEventListener('click', async () => {
      await this.plugin.toggleUiLanguage();
      this.renderForm();
    });

    // انتخاب پوشه و محل ذخیره
    const folderGrid = contentEl.createDiv({ cls: 'nora-grid' });
    const folderWrap = folderGrid.createDiv({ cls: 'nora-field' });
    folderWrap.createEl('label', { text: t.fieldSelectFolder });
    const folderSel = folderWrap.createEl('select');
    this.getAllFolders().forEach(f => {
      const label = f.path === '/' ? t.vaultRootLabel : f.path;
      const opt = folderSel.createEl('option', { value: f.path, text: label });
      if (f.path === state.folderPath) opt.selected = true;
    });

    const destWrap = folderGrid.createDiv({ cls: 'nora-field' });
    destWrap.createEl('label', { text: t.fieldExportFolder });
    const destInput = destWrap.createEl('input', { type: 'text', attr: { placeholder: t.phExportFolder } });
    destInput.value = state.exportFolder || '';

    const folderOptsRow = contentEl.createDiv({ cls: 'nora-toggle-row' });
    const subLabel = folderOptsRow.createEl('label');
    const subCb = subLabel.createEl('input', { type: 'checkbox' });
    subCb.checked = state.includeSubfolders;
    subLabel.appendText(t.toggleSubfolders);

    // آمار زنده فایل‌ها و مسیر خروجی
    const statsBar = contentEl.createDiv({ cls: 'nora-stats-bar' });
    const countPill = statsBar.createSpan({ cls: 'nora-stat-pill' });
    const destPill = statsBar.createSpan({ cls: 'nora-stat-pill' });

    // بخش ترتیب و انتخاب یادداشت‌ها
    contentEl.createDiv({ cls: 'nora-section-title', text: t.sectionNoteOrder });
    const orderBox = contentEl.createDiv({ cls: 'nora-order-box' });
    const orderToolbar = orderBox.createDiv({ cls: 'nora-order-toolbar' });
    const orderListEl = orderBox.createDiv({ cls: 'nora-order-list' });

    // بخش مشخصات جلد و معرفی اثر
    contentEl.createDiv({ cls: 'nora-section-title', text: t.sectionCover });
    const metaGrid = contentEl.createDiv({ cls: 'nora-grid' });

    const addInput = (parent, label, key, placeholder = '', wide = false, multiline = false, onChangeCb = null) => {
      const wrap = parent.createDiv({ cls: 'nora-field' + (wide ? ' wide' : '') });
      wrap.createEl('label', { text: label });
      const el = multiline
        ? wrap.createEl('textarea', { attr: { placeholder, rows: '3' } })
        : wrap.createEl('input', { type: 'text', attr: { placeholder } });
      el.value = state[key] || '';
      el.addEventListener('input', () => {
        state[key] = el.value;
        if (onChangeCb) onChangeCb(el.value);
      });
      return el;
    };

    const titleInput = addInput(metaGrid, t.fieldTitle, 'title', t.phTitle, false, false, () => { this.userEditedTitle = true; });
    const fileNameInput = addInput(metaGrid, t.fieldFileName, 'fileName', t.phFileName, false, false, () => { this.userEditedFileName = true; });
    addInput(metaGrid, t.fieldDocType, 'docType', t.phDocType);
    addInput(metaGrid, t.fieldAuthor, 'author', t.phAuthor);
    addInput(metaGrid, t.fieldSubtitle, 'subtitle', t.phSubtitle);
    addInput(metaGrid, t.fieldCategory, 'category', t.phCategory);
    addInput(metaGrid, t.fieldYear, 'year', t.phYear);
    addInput(metaGrid, t.fieldDescription, 'description', t.phDescription, true, true);

    // تنظیمات ظاهر
    contentEl.createDiv({ cls: 'nora-section-title', text: t.sectionStyle });
    const styleGrid = contentEl.createDiv({ cls: 'nora-grid-3' });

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

    addSelect(styleGrid, t.fieldTheme, 'theme', [['light', t.optLight], ['dark', t.optDark]]);
    addSelect(styleGrid, t.fieldPalette, 'palette', t.palettes);
    addSelect(styleGrid, t.fieldCoverStyle, 'coverStyle', t.covers);
    addSelect(styleGrid, t.fieldDirection, 'direction', t.directions);
    addSelect(styleGrid, t.fieldFontFamily, 'fontFamily', t.fontFamilies);
    addSelect(styleGrid, t.fieldFontSize, 'fontSize', t.fontSizes);
    addSelect(styleGrid, t.fieldWidth, 'width', t.widths);
    addSelect(styleGrid, t.fieldReadingMode, 'readingMode', t.readingModes);
    addSelect(styleGrid, t.fieldReaderLang, 'readerLanguage', t.readerLangs);

    const extraRow = contentEl.createDiv({ cls: 'nora-toggle-row' });
    const embedLabel = extraRow.createEl('label');
    const embedCb = embedLabel.createEl('input', { type: 'checkbox' });
    embedCb.checked = state.embedAttachments;
    embedCb.addEventListener('change', () => { state.embedAttachments = embedCb.checked; });
    embedLabel.appendText(t.toggleEmbed);

    const openDirLabel = extraRow.createEl('label');
    const openDirCb = openDirLabel.createEl('input', { type: 'checkbox' });
    openDirCb.checked = state.openFolderAfter;
    openDirCb.addEventListener('change', () => { state.openFolderAfter = openDirCb.checked; });
    openDirLabel.appendText(t.toggleOpenFolder);

    // نوار پیشرفت
    const progressBox = contentEl.createDiv({ cls: 'nora-progress-box' });
    const progressText = progressBox.createDiv({ cls: 'nora-progress-text' });
    const progressTrack = progressBox.createDiv({ cls: 'nora-progress-track' });
    const progressFill = progressTrack.createDiv({ cls: 'nora-progress-fill' });

    // دکمه‌ها
    const actions = contentEl.createDiv({ cls: 'nora-actions' });
    const rightGroup = actions.createDiv({ cls: 'nora-actions-group nora-actions-full' });
    const startBtn = rightGroup.createEl('button', { cls: 'nora-btn primary', text: t.btnStartBatch });

    const getDestBase = () => {
      const baseExport = (state.exportFolder || '').trim() || 'Nora Exports';
      const folderName = state.folderPath === '/' ? 'Vault-Root' : safeFileName(state.folderPath.split('/').pop());
      return normalizePath(`${baseExport}/${folderName}`);
    };

    const refreshStats = () => {
      const selectedCount = this.getSelectedOrderedFiles().length;
      countPill.textContent = t.statFolderNotes(fmtNum(selectedCount, uiLang));
      destPill.textContent = t.statExportDest(getDestBase());
      startBtn.disabled = selectedCount === 0;
    };

    const renderOrderList = () => {
      orderListEl.empty();
      if (!this.noteItems.length) {
        orderListEl.createDiv({ cls: 'nora-order-empty', text: t.batchNoNotes });
        refreshStats();
        return;
      }
      const basePrefix = state.folderPath === '/' ? '' : state.folderPath + '/';
      this.noteItems.forEach((item, idx) => {
        const row = orderListEl.createDiv({ cls: 'nora-order-item' + (item.included ? '' : ' is-excluded') });
        const cb = row.createEl('input', { type: 'checkbox', cls: 'nora-order-cb' });
        cb.checked = item.included;
        cb.addEventListener('change', () => {
          item.included = cb.checked;
          row.toggleClass('is-excluded', !item.included);
          refreshStats();
        });

        row.createSpan({ cls: 'nora-order-idx', text: fmtNum(idx + 1, uiLang) });
        const nameWrap = row.createDiv({ cls: 'nora-order-name' });
        nameWrap.createSpan({ text: item.file.basename });
        const rel = basePrefix && item.file.path.startsWith(basePrefix)
          ? item.file.path.slice(basePrefix.length)
          : item.file.path;
        if (rel.includes('/')) {
          nameWrap.createSpan({ cls: 'nora-order-sub', text: rel.slice(0, rel.lastIndexOf('/')) });
        }

        const moveBtns = row.createDiv({ cls: 'nora-order-moves' });
        const upBtn = moveBtns.createEl('button', {
          cls: 'nora-order-move-btn',
          text: '↑',
          attr: { type: 'button', title: t.btnMoveUp }
        });
        upBtn.disabled = idx === 0;
        upBtn.addEventListener('click', () => {
          if (idx <= 0) return;
          const tmp = this.noteItems[idx - 1];
          this.noteItems[idx - 1] = this.noteItems[idx];
          this.noteItems[idx] = tmp;
          renderOrderList();
        });

        const downBtn = moveBtns.createEl('button', {
          cls: 'nora-order-move-btn',
          text: '↓',
          attr: { type: 'button', title: t.btnMoveDown }
        });
        downBtn.disabled = idx === this.noteItems.length - 1;
        downBtn.addEventListener('click', () => {
          if (idx >= this.noteItems.length - 1) return;
          const tmp = this.noteItems[idx + 1];
          this.noteItems[idx + 1] = this.noteItems[idx];
          this.noteItems[idx] = tmp;
          renderOrderList();
        });
      });
      refreshStats();
    };

    const addSortBtn = (label, comparator) => {
      const btn = orderToolbar.createEl('button', { cls: 'nora-order-sort-btn', text: label, attr: { type: 'button' } });
      btn.addEventListener('click', () => {
        this.noteItems.sort(comparator);
        renderOrderList();
      });
    };
    addSortBtn(t.sortAlphaAsc, (a, b) => a.file.basename.localeCompare(b.file.basename, undefined, { numeric: true }));
    addSortBtn(t.sortAlphaDesc, (a, b) => b.file.basename.localeCompare(a.file.basename, undefined, { numeric: true }));
    addSortBtn(t.sortMtimeDesc, (a, b) => (b.file.stat ? b.file.stat.mtime : 0) - (a.file.stat ? a.file.stat.mtime : 0));
    addSortBtn(t.sortMtimeAsc, (a, b) => (a.file.stat ? a.file.stat.mtime : 0) - (b.file.stat ? b.file.stat.mtime : 0));

    const toggleAllBtn = orderToolbar.createEl('button', { cls: 'nora-order-sort-btn', text: t.toggleSelectAll, attr: { type: 'button' } });
    toggleAllBtn.addEventListener('click', () => {
      const allChecked = this.noteItems.every(x => x.included);
      this.noteItems.forEach(x => { x.included = !allChecked; });
      renderOrderList();
    });

    destInput.addEventListener('input', () => {
      state.exportFolder = destInput.value;
      refreshStats();
    });
    folderSel.addEventListener('change', () => {
      state.folderPath = folderSel.value;
      const newLabel = state.folderPath === '/' ? 'Vault' : state.folderPath.split('/').pop();
      if (!this.userEditedTitle) {
        state.title = newLabel || 'Nora Collection';
        titleInput.value = state.title;
      }
      if (!this.userEditedFileName) {
        state.fileName = safeFileName(newLabel || 'Nora-Collection') + '-Complete';
        fileNameInput.value = state.fileName;
      }
      this.syncNoteItems();
      renderOrderList();
    });
    subCb.addEventListener('change', () => {
      state.includeSubfolders = subCb.checked;
      this.syncNoteItems();
      renderOrderList();
    });

    renderOrderList();

    startBtn.addEventListener('click', async () => {
      const files = this.getSelectedOrderedFiles();
      if (!files.length) {
        new Notice(t.batchNoNotes);
        return;
      }

      startBtn.disabled = true;
      folderSel.disabled = true;
      progressBox.addClass('active');

      try {
        await this.plugin.exportMergedFolder(files, state, {
          folderPath: state.folderPath,
          onProgress: (index, total, file) => {
            progressText.textContent = t.batchProgress(fmtNum(index, uiLang), fmtNum(total, uiLang), file.basename);
            progressFill.style.width = `${Math.round((index / total) * 100)}%`;
          }
        });
        this.close();
      } catch (err) {
        console.error('[Nora HTML Exporter] Merged folder export error:', err);
        new Notice(t.noticeError(err.message || err));
        startBtn.disabled = false;
        folderSel.disabled = false;
      }
    });
  }

  onClose() {
    this.contentEl.empty();
  }
}

module.exports = { NoraFolderExportModal };
