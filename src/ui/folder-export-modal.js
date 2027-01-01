'use strict';

const { Modal, Notice, TFile, TFolder, normalizePath } = require('obsidian');
const { fmtNum } = require('../utils/language');
const { safeFileName } = require('../utils/text');
const {
  plain, prepareModal, modalHeader, section, field, textInput, toggle, pill, button, footer, icon, appearanceSection
} = require('./components');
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

  getDestBase() {
    const state = this.state;
    const base = (state.exportFolder || '').trim() || 'Nora Exports';
    const folderName = state.folderPath === '/' ? 'Vault-Root' : safeFileName(state.folderPath.split('/').pop());
    return normalizePath(`${base}/${folderName}`);
  }

  moveItem(from, to) {
    if (to < 0 || to >= this.noteItems.length || from === to) return;
    const [item] = this.noteItems.splice(from, 1);
    this.noteItems.splice(to, 0, item);
    this.renderOrderList();
  }

  refreshStats() {
    const t = this.t;
    const count = this.getSelectedOrderedFiles().length;
    this.countEl.textContent = plain(t.statFolderNotes(fmtNum(count, this.lang)));
    this.destEl.textContent = plain(t.statExportDest(this.getDestBase()));
    this.startLabel.textContent = t.btnBuildBook(fmtNum(count, this.lang));
    this.startBtn.disabled = count === 0 || Boolean(this.busy);
  }

  renderOrderList() {
    const t = this.t;
    const list = this.orderListEl;
    const scroll = list.scrollTop;
    list.empty();
    if (!this.noteItems.length) {
      list.createDiv({ cls: 'nora-order-empty', text: t.batchNoNotes });
      this.refreshStats();
      return;
    }
    const basePrefix = this.state.folderPath === '/' ? '' : this.state.folderPath + '/';
    this.noteItems.forEach((item, idx) => {
      const row = list.createDiv({ cls: 'nora-order-item' + (item.included ? '' : ' is-excluded'), attr: { draggable: 'true' } });
      icon(row, 'grip-vertical', 'nora-order-grip');
      const cb = row.createEl('input', { type: 'checkbox', cls: 'nora-order-cb', attr: { 'aria-label': item.file.basename } });
      cb.checked = item.included;
      cb.addEventListener('change', () => {
        item.included = cb.checked;
        row.toggleClass('is-excluded', !item.included);
        this.refreshStats();
      });

      row.createSpan({ cls: 'nora-order-idx', text: fmtNum(idx + 1, this.lang) });
      const nameWrap = row.createDiv({ cls: 'nora-order-name' });
      nameWrap.createSpan({ text: item.file.basename, attr: { dir: 'auto' } });
      const rel = basePrefix && item.file.path.startsWith(basePrefix) ? item.file.path.slice(basePrefix.length) : item.file.path;
      if (rel.includes('/')) nameWrap.createSpan({ cls: 'nora-order-sub', text: rel.slice(0, rel.lastIndexOf('/')) });

      const moves = row.createDiv({ cls: 'nora-order-moves' });
      const move = (iconName, label, to, disabled) => {
        const btn = moves.createEl('button', { cls: 'nora-order-move-btn', attr: { type: 'button', 'aria-label': label } });
        icon(btn, iconName);
        btn.disabled = disabled;
        btn.addEventListener('click', () => this.moveItem(idx, to));
      };
      move('arrow-up', t.btnMoveUp, idx - 1, idx === 0);
      move('arrow-down', t.btnMoveDown, idx + 1, idx === this.noteItems.length - 1);

      row.addEventListener('dragstart', event => {
        this.dragIndex = idx;
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', item.file.path);
        row.addClass('is-dragging');
      });
      row.addEventListener('dragend', () => {
        this.dragIndex = null;
        row.removeClass('is-dragging');
      });
      row.addEventListener('dragover', event => {
        if (this.dragIndex === null || this.dragIndex === undefined) return;
        event.preventDefault();
        row.addClass('is-drop-target');
      });
      row.addEventListener('dragleave', () => row.removeClass('is-drop-target'));
      row.addEventListener('drop', event => {
        if (this.dragIndex === null || this.dragIndex === undefined) return;
        event.preventDefault();
        this.moveItem(this.dragIndex, idx);
      });
    });
    list.scrollTop = scroll;
    this.refreshStats();
  }

  renderForm() {
    const { contentEl } = this;
    this.lang = this.plugin.getUiLang();
    const t = I18N[this.lang];
    this.t = t;
    const state = this.state;
    const scroll = contentEl.scrollTop;

    prepareModal(this, 'nora-folder-modal', t.dir);

    modalHeader(contentEl, {
      logo: t.logoChar,
      title: t.folderModalTitle,
      subtitle: t.folderModalDesc,
      actions: [{
        label: this.lang === 'fa' ? 'English' : 'فارسی',
        iconName: 'languages',
        title: t.langSwitchTitle,
        onClick: async () => {
          await this.plugin.toggleUiLanguage();
          this.renderForm();
        }
      }]
    });

    // انتخاب پوشه و یادداشت‌ها
    const source = section(contentEl, t.sectionNoteOrder, 'folder');
    const sourceGrid = source.createDiv({ cls: 'nora-grid' });
    const folderSel = field(sourceGrid, t.fieldSelectFolder).createEl('select', { cls: 'dropdown' });
    for (const folder of this.getAllFolders()) {
      folderSel.createEl('option', { value: folder.path, text: folder.path === '/' ? t.vaultRootLabel : folder.path });
    }
    folderSel.value = state.folderPath;
    this.folderSel = folderSel;
    textInput(sourceGrid, t.fieldExportFolder, state, 'exportFolder', { placeholder: t.phExportFolder, onInput: () => this.refreshStats() });
    toggle(source.createDiv({ cls: 'nora-toggles' }), {
      label: t.toggleSubfolders,
      checked: state.includeSubfolders,
      onChange: v => {
        state.includeSubfolders = v;
        this.syncNoteItems();
        this.renderOrderList();
      }
    });

    const orderBox = source.createDiv({ cls: 'nora-order-box' });
    const toolbar = orderBox.createDiv({ cls: 'nora-order-toolbar' });
    this.orderListEl = orderBox.createDiv({ cls: 'nora-order-list' });
    const pills = source.createDiv({ cls: 'nora-pills' });
    this.countEl = pill(pills, 'list', '');
    this.destEl = pill(pills, 'folder', '');

    const mtime = item => (item.file.stat ? item.file.stat.mtime : 0);
    const byName = (a, b) => a.file.basename.localeCompare(b.file.basename, undefined, { numeric: true });
    const sorters = [
      [t.sortAlphaAsc, byName],
      [t.sortAlphaDesc, (a, b) => byName(b, a)],
      [t.sortMtimeDesc, (a, b) => mtime(b) - mtime(a)],
      [t.sortMtimeAsc, (a, b) => mtime(a) - mtime(b)]
    ];
    for (const [label, comparator] of sorters) {
      const btn = toolbar.createEl('button', { cls: 'nora-order-sort-btn', text: label, attr: { type: 'button' } });
      btn.addEventListener('click', () => {
        this.noteItems.sort(comparator);
        this.renderOrderList();
      });
    }
    const toggleAll = toolbar.createEl('button', { cls: 'nora-order-sort-btn is-end', text: t.toggleSelectAll, attr: { type: 'button' } });
    toggleAll.addEventListener('click', () => {
      const allChecked = this.noteItems.every(x => x.included);
      for (const item of this.noteItems) item.included = !allChecked;
      this.renderOrderList();
    });

    // مشخصات جلد
    const cover = section(contentEl, t.sectionCover, 'book-open').createDiv({ cls: 'nora-grid' });
    const titleInput = textInput(cover, t.fieldTitle, state, 'title', { placeholder: t.phTitle, wide: true, onInput: () => { this.userEditedTitle = true; } });
    textInput(cover, t.fieldSubtitle, state, 'subtitle', { placeholder: t.phSubtitle, wide: true });
    textInput(cover, t.fieldAuthor, state, 'author', { placeholder: t.phAuthor });
    textInput(cover, t.fieldCategory, state, 'category', { placeholder: t.phCategory });
    textInput(cover, t.fieldDocType, state, 'docType', { placeholder: t.phDocType });
    textInput(cover, t.fieldYear, state, 'year', { placeholder: t.phYear });
    textInput(cover, t.fieldDescription, state, 'description', { placeholder: t.phDescription, wide: true, multiline: true });

    appearanceSection(contentEl, { t, lang: this.lang, state, settings: this.plugin.settings });

    const output = section(contentEl, t.sectionOutput, 'download');
    const outputGrid = output.createDiv({ cls: 'nora-grid' });
    const fileNameInput = textInput(outputGrid, t.fieldFileName, state, 'fileName', { placeholder: t.phFileName, wide: true, onInput: () => { this.userEditedFileName = true; } });
    const toggles = output.createDiv({ cls: 'nora-toggles' });
    toggle(toggles, { label: t.toggleEmbed, checked: state.embedAttachments, onChange: v => { state.embedAttachments = v; } });
    toggle(toggles, { label: t.toggleOpenFolder, checked: state.openFolderAfter, onChange: v => { state.openFolderAfter = v; } });

    // نوار پایین: پیشرفت و دکمهٔ ساخت
    const bar = footer(contentEl);
    const progressBox = bar.bar.createDiv({ cls: 'nora-progress-box' });
    bar.bar.prepend(progressBox);
    const progressText = progressBox.createDiv({ cls: 'nora-progress-text' });
    const progressFill = progressBox.createDiv({ cls: 'nora-progress-track' }).createDiv({ cls: 'nora-progress-fill' });
    this.startBtn = button(bar.end, { label: '', iconName: 'book-open', cls: 'primary', onClick: () => void this.start(progressBox, progressText, progressFill) });
    this.startLabel = this.startBtn.querySelector('.nora-btn-label');

    folderSel.addEventListener('change', () => {
      state.folderPath = folderSel.value;
      const label = state.folderPath === '/' ? 'Vault' : state.folderPath.split('/').pop();
      if (!this.userEditedTitle) {
        state.title = label || 'Nora Collection';
        titleInput.value = state.title;
      }
      if (!this.userEditedFileName) {
        state.fileName = safeFileName(label || 'Nora-Collection') + '-Complete';
        fileNameInput.value = state.fileName;
      }
      this.syncNoteItems();
      this.renderOrderList();
    });

    this.renderOrderList();
    contentEl.scrollTop = scroll;
  }

  async start(progressBox, progressText, progressFill) {
    const t = this.t;
    const state = this.state;
    const files = this.getSelectedOrderedFiles();
    if (!files.length) {
      new Notice(t.batchNoNotes);
      return;
    }
    this.busy = true;
    this.startBtn.disabled = true;
    this.folderSel.disabled = true;
    progressBox.addClass('active');

    try {
      await this.plugin.exportMergedFolder(files, state, {
        folderPath: state.folderPath,
        onProgress: (index, total, file) => {
          progressText.textContent = t.batchProgress(fmtNum(index, this.lang), fmtNum(total, this.lang), file.basename);
          progressFill.style.width = `${Math.round((index / total) * 100)}%`;
        }
      });
      this.close();
    } catch (err) {
      console.error('[Nora HTML Exporter] Merged folder export error:', err);
      new Notice(t.noticeError(err.message || err));
      this.startBtn.disabled = false;
      this.folderSel.disabled = false;
    } finally {
      this.busy = false;
    }
  }

  onClose() {
    this.contentEl.empty();
  }
}

module.exports = { NoraFolderExportModal };
