'use strict';

const { Plugin, Notice, TFile, TFolder, normalizePath, requestUrl } = require('obsidian');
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
    await this.loadSettings();
    const currentVersion = this.manifest.version;
    const previousVersion = this.settings.lastSeenVersion;
    const isUpgrade = previousVersion !== currentVersion;
    if (isUpgrade) {
      new Notice(I18N[this.getUiLang()].changelogUpdated, 7000);
      window.setTimeout(() => new NoraChangelogModal(this.app, this.getUiLang()).open(), 500);
    }
    if (previousVersion !== currentVersion) {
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
            this.exportNote(file, { ...meta, ...this.settings }, { mode: 'vault' });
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
      let content = '';
      if (await this.app.vault.adapter.exists(path)) {
        content = await this.app.vault.adapter.read(path);
      } else {
        const response = await requestUrl({ url, method: 'GET' });
        if (response.status < 200 || response.status >= 300 || !response.text) {
          throw new Error(`Guide request failed (HTTP ${response.status})`);
        }
        content = response.text;
        await this.app.vault.adapter.write(path, content);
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

  onunload() {
    this.app.workspace.detachLeavesOfType(VIEW_TYPE_NORA_PREVIEW);
    this.app.workspace.detachLeavesOfType(VIEW_TYPE_NORA_GUIDE);
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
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

  async saveMetadataToNoteFrontmatter(file, options) {
    if (!file || !this.app.fileManager || typeof this.app.fileManager.processFrontMatter !== 'function') return;
    try {
      await this.app.fileManager.processFrontMatter(file, fm => {
        const setOrKeep = (key, val) => {
          const v = String(val || '').trim();
          if (v) fm[key] = v;
        };
        setOrKeep('title', options.title);
        const fName = safeFileName(options.fileName || '');
        if (fName && fName !== safeFileName(file.basename)) {
          fm.exportName = fName;
        }
        setOrKeep('docType', options.docType);
        const authors = parseMultiList(options.author);
        if (authors.length === 1) fm.author = authors[0];
        else if (authors.length > 1) fm.author = authors;
        setOrKeep('subtitle', options.subtitle);
        const categories = parseMultiList(options.category);
        if (categories.length === 1) fm.category = categories[0];
        else if (categories.length > 1) fm.category = categories;
        setOrKeep('year', options.year);
        setOrKeep('description', options.description);
      });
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
        return;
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
    } catch (err) {
      console.error('[Nora HTML Exporter] Export error:', err);
      new Notice(t.noticeError(err.message || err));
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
      let cleanMarkdown = stripFrontmatter(markdown);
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

    const combinedMarkdown = combinedParts.join('\n\n---\n\n');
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
