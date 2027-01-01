'use strict';

const { Plugin, Notice, TFile, TFolder, normalizePath } = require('obsidian');
const { VIEW_TYPE_NORA_PREVIEW, VIEW_TYPE_NORA_GUIDE, DEFAULT_SETTINGS } = require('./constants');
const { resolveUiLang, fmtNum } = require('./utils/language');
const { safeFileName, parseMultiList, stripFrontmatter, normPath } = require('./utils/text');
const { resolveAttachmentsMap } = require('./attachments/resolve');
const { renderMermaidBlocksMap } = require('./markdown/mermaid');
const { renderMathBlocksMap } = require('./markdown/math');
const { resolveCustomCss } = require('./utils/custom-css');
const { buildStandaloneHtml } = require('./reader/build-html');
const { extractNoteMetadata } = require('./metadata/frontmatter');
const { NoraExportModal } = require('./ui/export-modal');
const { NoraFolderExportModal } = require('./ui/folder-export-modal');
const { NoraPreviewView } = require('./ui/preview-view');
const { NoraGuideView } = require('./ui/guide-view');
const { NoraChangelogModal } = require('./ui/changelog-modal');
const { NoraSettingTab } = require('./ui/settings-tab');
const { I18N } = require('./i18n/index');
const { fetchFirstText } = require('./utils/net');
const { stripHiddenSyntax, namespaceFootnotes, closeOpenFences } = require('./utils/preprocess');

/* =========================================================
   کلاس اصلی پلاگین
   ========================================================= */

class NoraHtmlExporterPlugin extends Plugin {
  getUiLang() {
    return resolveUiLang(this.settings ? this.settings.uiLanguage : 'fa');
  }

  async toggleUiLanguage() {
    const current = this.getUiLang();
    this.settings.uiLanguage = current === 'fa' ? 'en' : 'fa';
    await this.saveSettings();
    this.refreshOpenPreviews();
  }

  refreshOpenPreviews() {
    this.app.workspace.getLeavesOfType(VIEW_TYPE_NORA_PREVIEW).forEach(leaf => {
      if (leaf.view instanceof NoraPreviewView) {
        leaf.view.buildUi();
        leaf.view.refresh();
      }
    });
  }

  async onload() {
    const isFreshInstall = await this.loadSettings();
    const currentVersion = this.manifest.version;
    if (this.settings.lastSeenVersion !== currentVersion) {
      // A first install has nothing "updated" to announce.
      if (!isFreshInstall) {
        this.app.workspace.onLayoutReady(() => {
          new Notice(I18N[this.getUiLang()].changelogUpdated, 7000);
          new NoraChangelogModal(this.app, this.getUiLang(), this).open();
        });
      }
      this.settings.lastSeenVersion = currentVersion;
      await this.saveSettings();
    }
    const t = I18N[this.getUiLang()];

    this.registerView(
      VIEW_TYPE_NORA_PREVIEW,
      leaf => new NoraPreviewView(leaf, this)
    );

    this.registerView(
      VIEW_TYPE_NORA_GUIDE,
      leaf => new NoraGuideView(leaf, this)
    );

    this.addRibbonIcon('book-open', t.ribbonTooltip, () => {
      const file = this.app.workspace.getActiveFile();
      if (!file || file.extension !== 'md') {
        new Notice(I18N[this.getUiLang()].noticeOpenMdFirst);
        return;
      }
      new NoraExportModal(this.app, this, file).open();
    });

    this.addCommand({
      id: 'nora-export-modal',
      name: `${I18N.en.cmdExportModal} | ${I18N.fa.cmdExportModal}`,
      checkCallback: checking => {
        const file = this.app.workspace.getActiveFile();
        if (file && file.extension === 'md') {
          if (!checking) new NoraExportModal(this.app, this, file).open();
          return true;
        }
        return false;
      }
    });

    this.addCommand({
      id: 'nora-quick-export',
      name: `${I18N.en.cmdQuickExport} | ${I18N.fa.cmdQuickExport}`,
      checkCallback: checking => {
        const file = this.app.workspace.getActiveFile();
        if (file && file.extension === 'md') {
          if (!checking) {
            const uiLang = this.getUiLang();
            const meta = extractNoteMetadata(this.app, file, this.settings, uiLang);
            // The note's own properties win over the global defaults (e.g. docType).
            this.exportNote(file, { ...this.settings, ...meta }, { mode: 'vault' });
          }
          return true;
        }
        return false;
      }
    });

    this.addCommand({
      id: 'nora-open-live-preview',
      name: `${I18N.en.cmdLivePreview} | ${I18N.fa.cmdLivePreview}`,
      callback: () => {
        const file = this.app.workspace.getActiveFile();
        this.activatePreviewView(file && file.extension === 'md' ? file : null);
      }
    });

    this.addCommand({
      id: 'nora-batch-folder-export',
      name: `${I18N.en.cmdFolderExport} | ${I18N.fa.cmdFolderExport}`,
      callback: () => {
        const active = this.app.workspace.getActiveFile();
        const initialFolder = active && active.parent ? active.parent : this.app.vault.getRoot();
        new NoraFolderExportModal(this.app, this, initialFolder).open();
      }
    });

    this.registerEvent(
      this.app.workspace.on('file-menu', (menu, file) => {
        const curT = I18N[this.getUiLang()];
        if (file instanceof TFile && file.extension === 'md') {
          menu.addItem(item => {
            item
              .setTitle(curT.menuExport)
              .setIcon('book-open')
              .onClick(() => new NoraExportModal(this.app, this, file).open());
          });
          menu.addItem(item => {
            item
              .setTitle(curT.menuPreview)
              .setIcon('eye')
              .onClick(() => this.activatePreviewView(file));
          });
        } else if (file instanceof TFolder) {
          menu.addItem(item => {
            item
              .setTitle(curT.menuFolderExport)
              .setIcon('folder-output')
              .onClick(() => new NoraFolderExportModal(this.app, this, file).open());
          });
        }
      })
    );

    this.addSettingTab(new NoraSettingTab(this.app, this));
  }

  async openPluginGuide(language) {
    const isFa = language === 'fa';
    const lang = isFa ? 'fa' : 'en';
    const fileName = isFa ? 'Nora-User-Guide-fa.md' : 'Nora-User-Guide-en.md';
    const pluginDir = this.manifest.dir || normalizePath(`${this.app.vault.configDir}/plugins/${this.manifest.id}`);
    const path = normalizePath(`${pluginDir}/${fileName}`);
    const url = isFa
      ? 'https://raw.githubusercontent.com/singhaf9270/nora-html-exlplorer/main/Nora-HTML-Exporter-Guide-FA.md'
      : 'https://raw.githubusercontent.com/singhaf9270/nora-html-exlplorer/main/Nora_HTML_Exporter_Complete_English_Guide.md';
    try {
      let content;
      try {
        content = await fetchFirstText([url, url.replace('https://raw.githubusercontent.com/singhaf9270/nora-html-exlplorer/main/', 'https://cdn.jsdelivr.net/gh/singhaf9270/nora-html-exlplorer@main/')]);
        await this.app.vault.adapter.write(path, content);
      } catch (err) {
        if (!(await this.app.vault.adapter.exists(path))) throw err;
        content = await this.app.vault.adapter.read(path);
      }
      const indexed = this.app.vault.getAbstractFileByPath(path);
      if (indexed instanceof TFile) {
        const leaf = this.app.workspace.getLeaf('tab');
        await leaf.openFile(indexed);
        return;
      }
      let leaf = this.app.workspace.getLeavesOfType(VIEW_TYPE_NORA_GUIDE)[0];
      if (!leaf) {
        leaf = this.app.workspace.getLeaf('tab');
        await leaf.setViewState({ type: VIEW_TYPE_NORA_GUIDE, active: true });
      }
      this.app.workspace.revealLeaf(leaf);
      if (leaf.view instanceof NoraGuideView) {
        await leaf.view.setGuideContent(lang, content, path);
      }
    } catch (error) {
      console.error('Nora: opening user guide failed', error);
      new Notice(I18N[lang].guideDownloadFailedNotice, 8000);
    }
  }

  // Returns true when there was no saved data yet (first install).
  async loadSettings() {
    const data = await this.loadData();
    this.settings = Object.assign({}, DEFAULT_SETTINGS, data);
    return !data;
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }

  async activatePreviewView(file = null, prefs = {}) {
    const { workspace } = this.app;
    let leaf = workspace.getLeavesOfType(VIEW_TYPE_NORA_PREVIEW)[0];
    if (!leaf) {
      leaf = workspace.getRightLeaf(false) || workspace.getLeaf('split');
      await leaf.setViewState({ type: VIEW_TYPE_NORA_PREVIEW, active: true });
    }
    workspace.revealLeaf(leaf);
    if (leaf.view instanceof NoraPreviewView) {
      leaf.view.setFileAndPrefs(file, prefs);
    }
  }

  async ensureFolderExists(folderPath) {
    const clean = normalizePath(String(folderPath || '').trim());
    if (!clean || clean === '/') return;
    const segments = clean.split('/').filter(Boolean);
    let current = '';
    for (const seg of segments) {
      current = current ? `${current}/${seg}` : seg;
      const exists = await this.app.vault.adapter.exists(current);
      if (!exists) {
        try {
          await this.app.vault.createFolder(current);
        } catch (e) {
          // اگر هم‌زمان ایجاد شده باشد بی‌صدا ادامه بده
        }
      }
    }
  }

  // Saves only the cover fields the user actually changed, so exporting never
  // copies the file name, tags or defaults into the note's properties.
  async saveMetadataToNoteFrontmatter(file, options) {
    if (!file || !this.app.fileManager || typeof this.app.fileManager.processFrontMatter !== 'function') return;
    const base = extractNoteMetadata(this.app, file, this.settings, this.getUiLang());
    const changes = {};
    for (const key of ['title', 'docType', 'subtitle', 'year', 'description']) {
      const value = String(options[key] || '').trim();
      if (value && value !== String(base[key] || '').trim()) changes[key] = value;
    }
    for (const key of ['author', 'category']) {
      const value = parseMultiList(options[key]);
      if (value.length && value.join('\n') !== parseMultiList(base[key]).join('\n')) {
        changes[key] = value.length === 1 ? value[0] : value;
      }
    }
    const exportName = safeFileName(options.fileName || '');
    if (exportName && base.fileName && exportName !== base.fileName) changes.exportName = exportName;
    if (!Object.keys(changes).length) return;
    try {
      await this.app.fileManager.processFrontMatter(file, fm => Object.assign(fm, changes));
    } catch (err) {
      console.warn('[Nora] Failed to save metadata to frontmatter:', err);
    }
  }

  async exportNote(file, options, { mode = 'vault' } = {}) {
    const uiLang = this.getUiLang();
    const t = I18N[uiLang];
    try {
      const shouldSaveFm = options.saveMetadataToFrontmatter !== undefined
        ? options.saveMetadataToFrontmatter
        : this.settings.saveMetadataToFrontmatter;
      if (shouldSaveFm) {
        await this.saveMetadataToNoteFrontmatter(file, options);
      }
      const md = await this.app.vault.read(file);
      const embed = options.embedAttachments !== undefined ? options.embedAttachments : this.settings.embedAttachments;
      const attachmentsMap = await resolveAttachmentsMap(this.app, md, file, {
        forExport: true,
        embedAttachments: embed
      });

      const mermaidMap = await renderMermaidBlocksMap(md);
      const mathMap = await renderMathBlocksMap(md);
      const customStyle = await resolveCustomCss(this.app, this.settings);
      const html = buildStandaloneHtml(md, { ...options, uiLang, customCss: customStyle.css, customCssName: customStyle.name, forExport: true }, attachmentsMap, mermaidMap, mathMap);
      const outName = safeFileName(options.fileName || options.title || file.basename) + '.html';

      if (mode === 'download') {
        const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = outName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        new Notice(t.noticeDownloaded(outName));
        return true;
      }

      const folder = (options.exportFolder !== undefined ? options.exportFolder : (this.settings.exportFolder || '')).trim();
      let targetDir = folder ? normalizePath(folder) : (file.parent ? file.parent.path : '');
      if (targetDir && targetDir !== '/') {
        await this.ensureFolderExists(targetDir);
      }
      const targetPath = normalizePath(targetDir && targetDir !== '/' ? `${targetDir}/${outName}` : outName);
      await this.app.vault.adapter.write(targetPath, html);
      new Notice(t.noticeSaved(targetPath));

      const shouldOpen = options.openAfterExport !== undefined ? options.openAfterExport : this.settings.openAfterExport;
      if (shouldOpen) {
        this.openFileInSystemBrowser(targetPath);
      }
      return true;
    } catch (err) {
      console.error('[Nora HTML Exporter] Export error:', err);
      new Notice(t.noticeError(err.message || err));
      return false;
    }
  }

  async exportMergedFolder(files, state, { folderPath = '/', onProgress = null } = {}) {
    if (!Array.isArray(files) || files.length === 0) {
      throw new Error('No Markdown files were selected.');
    }

    const uiLang = this.getUiLang();
    const t = I18N[uiLang];
    const combinedParts = [];
    const attachmentsMap = new Map();

    for (let index = 0; index < files.length; index++) {
      const file = files[index];
      if (typeof onProgress === 'function') onProgress(index + 1, files.length, file);

      const markdown = await this.app.vault.read(file);
      const visible = stripHiddenSyntax(stripFrontmatter(markdown));
      let cleanMarkdown = closeOpenFences(namespaceFootnotes(visible, `n${index + 1}`));
      const sectionTitle = file.basename || file.name;

      const noteAttachments = await resolveAttachmentsMap(this.app, markdown, file, {
        forExport: true,
        embedAttachments: state.embedAttachments
      });
      for (const [key, value] of noteAttachments.entries()) {
        const fullKey = normPath(value.relPath);
        attachmentsMap.set(fullKey, value);
        if (attachmentsMap.has(key) && attachmentsMap.get(key).relPath !== value.relPath) {
          const escKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          cleanMarkdown = cleanMarkdown.replace(new RegExp(`(!?\\[\\[)(${escKey})([|#\\]])`, 'gi'), `$1${value.relPath}$3`);
          cleanMarkdown = cleanMarkdown.replace(new RegExp(`(\\]\\()(${escKey})([)#\\s])`, 'gi'), `$1${value.relPath}$3`);
        } else {
          attachmentsMap.set(key, value);
        }
      }

      combinedParts.push(`:::NORA_CHAPTER_START::${sectionTitle}:::\n\n${cleanMarkdown}`);
    }

    const combinedMarkdown = combinedParts.join('\n\n');
    const folderLabel = folderPath === '/' ? 'Vault' : folderPath.split('/').pop();
    const mermaidMap = await renderMermaidBlocksMap(combinedMarkdown);
    const mathMap = await renderMathBlocksMap(combinedMarkdown);
    const customStyle = await resolveCustomCss(this.app, this.settings);
    const finalTitle = (state.title || '').trim() || folderLabel || 'Nora Collection';
    const finalDocType = (state.docType || '').trim() || (uiLang === 'fa' ? 'مجموعه یادداشت‌ها' : 'Note Collection');
    const finalDescription = (state.description || '').trim() || (uiLang === 'fa'
      ? `مجموعه‌ای شامل ${fmtNum(files.length, 'fa')} یادداشت از پوشه ${folderPath}`
      : `A collection of ${files.length} notes from ${folderPath}`);
    const finalFileName = safeFileName((state.fileName || '').trim() || (folderLabel || 'Nora-Collection') + '-Complete');

    const html = buildStandaloneHtml(combinedMarkdown, {
      customCss: customStyle.css,
      customCssName: customStyle.name,
      title: finalTitle,
      fileName: finalFileName,
      docType: finalDocType,
      author: (state.author || '').trim(),
      subtitle: (state.subtitle || '').trim(),
      category: (state.category || '').trim(),
      year: (state.year || '').trim(),
      description: finalDescription,
      theme: state.theme,
      palette: state.palette,
      coverStyle: state.coverStyle,
      direction: state.direction,
      fontFamily: state.fontFamily || this.settings.fontFamily || 'Vazirmatn',
      fontSize: state.fontSize,
      width: state.width,
      readingMode: state.readingMode || this.settings.readingMode || 'paginated',
      readerLanguage: state.readerLanguage,
      chapterHeadingLevel: this.settings.chapterHeadingLevel || '1',
      splitMarkedChaptersOnly: true,
      uiLang,
      forExport: true
    }, attachmentsMap, mermaidMap, mathMap);

    const baseExport = (state.exportFolder !== undefined ? state.exportFolder : (this.settings.exportFolder || 'Nora Exports')).trim() || 'Nora Exports';
    const folderName = folderPath === '/' ? 'Vault-Root' : safeFileName(folderLabel);
    const targetDir = normalizePath(`${baseExport}/${folderName}`);
    await this.ensureFolderExists(targetDir);

    const outName = finalFileName + '.html';
    const targetPath = normalizePath(`${targetDir}/${outName}`);
    await this.app.vault.adapter.write(targetPath, html);

    new Notice(t.mergedExportDone(outName, fmtNum(files.length, uiLang), targetPath), 7000);
    if (state.openFolderAfter) this.openFileInSystemBrowser(targetPath);
    return targetPath;
  }

  openFileInSystemBrowser(vaultRelativePath) {
    try {
      const adapter = this.app.vault.adapter;
      if (typeof adapter.getBasePath === 'function') {
        const pathMod = window.require('path');
        const electron = window.require('electron');
        const fullPath = pathMod.join(adapter.getBasePath(), vaultRelativePath);
        if (electron && electron.shell && typeof electron.shell.openPath === 'function') {
          electron.shell.openPath(fullPath);
        }
      }
    } catch (e) {
      // Silently ignore on mobile or non-Electron environments
    }
  }
}

module.exports = NoraHtmlExporterPlugin;
