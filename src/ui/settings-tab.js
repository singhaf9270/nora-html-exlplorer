'use strict';

const { PluginSettingTab, Setting } = require('obsidian');
const { listVaultCssSnippets } = require('../utils/custom-css');
const { BUILTIN_THEMES, themeInfo, themeLook, snippetPath } = require('../utils/themes');
const { NoraChangelogModal } = require('./changelog-modal');
const { NoraSnippetBrowserModal } = require('./snippet-browser-modal');
const { noraSupportLogo } = require('./support-logo');
const { plain, button, themeThumb, activeThemeName } = require('./components');
const { I18N } = require('../i18n/index');

class NoraSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  async save(refreshPreviews) {
    await this.plugin.saveSettings();
    if (refreshPreviews) this.plugin.refreshOpenPreviews();
  }

  // Typing should not rebuild the live preview on every key press.
  refreshPreviewsSoon() {
    clearTimeout(this.previewTimer);
    this.previewTimer = setTimeout(() => this.plugin.refreshOpenPreviews(), 600);
  }

  heading(text) {
    new Setting(this.containerEl).setName(text).setHeading();
  }

  dropdown(name, key, options, { desc, preview = false, parse = v => v } = {}) {
    const setting = new Setting(this.containerEl).setName(name);
    if (desc) setting.setDesc(desc);
    setting.addDropdown(dd => {
      for (const [value, label] of options) dd.addOption(value, plain(label) || label);
      dd.setValue(String(this.plugin.settings[key] ?? ''))
        .onChange(async val => {
          this.plugin.settings[key] = parse(val);
          await this.save(preview);
        });
    });
  }

  text(name, key, desc, placeholder) {
    new Setting(this.containerEl)
      .setName(name)
      .setDesc(desc)
      .addText(input => input
        .setPlaceholder(placeholder)
        .setValue(this.plugin.settings[key] || '')
        .onChange(async val => {
          this.plugin.settings[key] = val.trim();
          await this.save(false);
        }));
  }

  toggle(name, key, desc) {
    new Setting(this.containerEl)
      .setName(name)
      .setDesc(desc)
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings[key])
        .onChange(async val => {
          this.plugin.settings[key] = val;
          await this.save(false);
        }));
  }

  display() {
    const { containerEl } = this;
    const lang = this.plugin.getUiLang();
    const t = I18N[lang];
    const settings = this.plugin.settings;
    this.lang = lang;
    this.t = t;

    containerEl.empty();
    containerEl.addClass('nora-settings', 'nora-ui');
    containerEl.toggleClass('nora-rtl', t.dir === 'rtl');
    containerEl.toggleClass('nora-ltr', t.dir === 'ltr');
    containerEl.setAttribute('dir', t.dir);

    this.renderHero(containerEl);

    this.heading(t.secLanguage);
    new Setting(containerEl)
      .setName(t.setUiLangName)
      .setDesc(t.setUiLangDesc)
      .addDropdown(dd => dd
        .addOption('fa', 'فارسی (Persian)')
        .addOption('en', 'English')
        .addOption('auto', t.setUiLangAuto)
        .setValue(settings.uiLanguage)
        .onChange(async val => {
          settings.uiLanguage = val;
          await this.save(true);
          this.display();
        }));
    this.dropdown(t.setReaderLangName, 'readerLanguage', t.readerLangs, { desc: t.setReaderLangDesc, preview: true });

    this.heading(t.secThemes);
    this.themeCard = containerEl.createDiv({ cls: 'nora-theme-hero' });
    this.renderThemeCard();
    this.renderCssSettings();

    this.heading(t.secAppearance);
    this.dropdown(t.setThemeName, 'theme', [['light', t.optLight], ['dark', t.optDark]]);
    this.dropdown(t.setPaletteName, 'palette', t.palettes);
    this.dropdown(t.setCoverName, 'coverStyle', t.covers);
    this.dropdown(t.setReadingModeName, 'readingMode', t.readingModes, { preview: true });
    this.dropdown(t.setFontFamilyName, 'fontFamily', t.fontFamilies, { preview: true });
    this.dropdown(t.fieldFontSize, 'fontSize', t.fontSizes, { preview: true, parse: Number });
    this.dropdown(t.fieldWidth, 'width', t.widths, { preview: true });
    this.dropdown(t.setDirName, 'direction', t.directions);
    this.text(t.setDocTypeName, 'docType', t.setDocTypeDesc, t.phDocType);

    this.heading(t.secOutput);
    this.text(t.setFolderName, 'exportFolder', t.setFolderDesc, t.setFolderPh);
    this.toggle(t.setEmbedName, 'embedAttachments', t.setEmbedDesc);
    this.toggle(t.setOpenName, 'openAfterExport', t.setOpenDesc);
    this.toggle(t.setSaveFrontmatterName, 'saveMetadataToFrontmatter', t.setSaveFrontmatterDesc);
    this.dropdown(t.setChapterHeadingName, 'chapterHeadingLevel', [1, 2, 3, 4, 5, 6].map(n => [String(n), `H${n}`]), { desc: t.setChapterHeadingDesc });

    this.addGuidesSection(containerEl);
    this.addSupportSection(containerEl, lang === 'fa');
  }

  renderHero(container) {
    const t = this.t;
    const hero = container.createDiv({ cls: 'nora-settings-hero' });
    hero.createDiv({ cls: 'nora-logo', text: t.logoChar, attr: { 'aria-hidden': 'true' } });
    const titles = hero.createDiv({ cls: 'nora-head-titles' });
    const name = titles.createDiv({ cls: 'nora-settings-name' });
    name.createSpan({ text: 'Nora HTML Exporter' });
    name.createSpan({ cls: 'nora-badge', text: `v${this.plugin.manifest.version}`, attr: { dir: 'ltr' } });
    titles.createEl('p', { text: t.settingsTagline });
    const actions = hero.createDiv({ cls: 'nora-head-actions' });
    button(actions, { label: t.userGuide, iconName: 'book-open', cls: 'is-chip', onClick: () => void this.plugin.openPluginGuide(this.lang) });
    button(actions, { label: t.changelogButton, iconName: 'sparkles', cls: 'is-chip', onClick: () => new NoraChangelogModal(this.app, this.lang, this.plugin).open() });
  }

  async useTheme(path) {
    this.plugin.settings.customCssPath = path;
    await this.save(true);
    if (!this.themeCard) return;
    this.renderThemeCard();
    await this.populateSnippets();
  }

  openGallery(file) {
    new NoraSnippetBrowserModal(this.app, this.plugin, path => this.useTheme(path), file).open();
  }

  renderThemeCard() {
    const t = this.t;
    const card = this.themeCard;
    const settings = this.plugin.settings;
    card.empty();
    const activeFile = settings.customCssPath ? settings.customCssPath.split('/').pop() : '';
    const active = BUILTIN_THEMES.find(theme => theme.file === activeFile);

    const head = card.createDiv({ cls: 'nora-theme-hero-head' });
    themeThumb(head, themeLook(active ? active.css : '').light);
    const titles = head.createDiv({ cls: 'nora-theme-hero-text' });
    titles.createDiv({ cls: 'nora-theme-hero-title', text: t.setRemoteSnippetsName });
    titles.createDiv({ cls: 'nora-theme-hero-desc', text: t.setRemoteSnippetsDesc });
    const name = activeThemeName(settings, this.lang, t);
    titles.createDiv({ cls: 'nora-theme-hero-current', text: name ? t.themeCardActive(name) : t.themeCardNone });
    button(head, { label: t.setRemoteSnippetsBrowse, iconName: 'palette', cls: 'primary', onClick: () => this.openGallery() });

    const strip = card.createDiv({ cls: 'nora-theme-strip' });
    for (const theme of BUILTIN_THEMES) {
      const info = themeInfo(theme.file, this.lang);
      const isActive = settings.customCssPath === snippetPath(this.app, theme.file);
      const item = strip.createEl('button', {
        cls: `nora-theme-mini${isActive ? ' is-active' : ''}`,
        attr: { type: 'button', 'aria-label': info.name, 'aria-pressed': String(isActive) }
      });
      themeThumb(item, themeLook(theme.css).light);
      item.createSpan({ text: info.name });
      item.addEventListener('click', () => this.openGallery(theme.file));
    }
  }

  async populateSnippets() {
    const dd = this.cssDropdown;
    if (!dd) return;
    const current = this.plugin.settings.customCssPath || '';
    const snippets = await listVaultCssSnippets(this.app);
    dd.selectEl.empty();
    dd.addOption('', this.t.setCustomCssNone);
    for (const item of snippets) dd.addOption(item.path, item.label);
    if (current && !snippets.some(item => item.path === current)) dd.addOption(current, `⚠️ ${current}`);
    dd.setValue(current);
  }

  renderCssSettings() {
    const t = this.t;
    const settings = this.plugin.settings;
    new Setting(this.containerEl)
      .setName(t.setCustomCssFileName)
      .setDesc(t.setCustomCssFileDesc)
      .addDropdown(dd => {
        this.cssDropdown = dd;
        const current = settings.customCssPath || '';
        dd.addOption('', t.setCustomCssNone);
        if (current) dd.addOption(current, current);
        dd.setValue(current);
        dd.onChange(async val => {
          settings.customCssPath = val;
          await this.save(true);
          this.renderThemeCard();
        });
      })
      .addExtraButton(btn => btn
        .setIcon('refresh-cw')
        .setTooltip(t.setCustomCssRefresh)
        .onClick(() => { void this.populateSnippets(); }));
    void this.populateSnippets();

    new Setting(this.containerEl)
      .setName(t.setCustomCssName)
      .setDesc(t.setCustomCssDesc)
      .setClass('nora-css-setting')
      .addTextArea(area => {
        area
          .setPlaceholder(t.setCustomCssPh)
          .setValue(settings.customCss || '')
          .onChange(async val => {
            settings.customCss = val;
            await this.save(false);
            this.refreshPreviewsSoon();
          });
        area.inputEl.rows = 7;
        area.inputEl.dir = 'ltr';
        area.inputEl.spellcheck = false;
      });
  }

  addGuidesSection(container) {
    const t = this.t;
    const root = container.createDiv({ cls: 'nora-guides' });
    root.createEl('h3', { cls: 'nora-guides-heading', text: t.guideHeading });
    root.createEl('p', { cls: 'nora-guides-desc', text: t.guideIntro });
    const actions = root.createDiv({ cls: 'nora-guide-actions' });
    const guides = [
      { label: t.guideFa, lang: 'fa' },
      { label: t.guideEn, lang: 'en' }
    ];
    for (const guide of guides) {
      button(actions, {
        label: guide.label,
        iconName: 'book-open',
        cls: guide.lang === this.lang ? 'primary' : '',
        onClick: () => { void this.plugin.openPluginGuide(guide.lang); }
      });
    }
  }

  addSupportSection(container, fa) {
    const t = I18N[fa ? 'fa' : 'en'];
    const root = container.createDiv({ cls: 'nora-support' });
    root.setAttribute('dir', fa ? 'rtl' : 'ltr');
    root.createEl('h3', { cls: 'nora-support-heading', text: t.supportHeading });
    root.createEl('p', { cls: 'nora-support-intro', text: t.supportIntro });

    const grid = root.createDiv({ cls: 'nora-channel-grid' });
    const channels = [
      ['bale', fa ? 'بله' : 'Bale', 'https://ble.ir/obsidiantut'],
      ['telegram', fa ? 'تلگرام' : 'Telegram', 'https://t.me/obsidiantut'],
      ['youtube', fa ? 'یوتیوب' : 'YouTube', 'https://youtube.com/@obsidiantut']
    ];
    for (const [type, name, url] of channels) {
      const card = grid.createEl('a', { cls: 'nora-channel' });
      card.href = url;
      card.setAttribute('target', '_blank');
      card.setAttribute('rel', 'noopener noreferrer');
      card.setAttribute('aria-label', (fa ? 'عضویت در کانال ' : 'Join our ') + name);
      const logoSpan = card.createSpan({ cls: 'nora-channel-logo' });
      noraSupportLogo(logoSpan, type);
      card.createSpan({ cls: 'nora-channel-name', text: name });
      card.createSpan({ cls: 'nora-channel-handle', text: '@obsidiantut' });
      card.createSpan({ cls: 'nora-channel-join', text: t.supportJoin });
    }

    const donation = root.createDiv({ cls: 'nora-donation' });
    const donationIcon = donation.createDiv({ cls: 'nora-donation-icon' });
    noraSupportLogo(donationIcon, 'heart');
    const copy = donation.createDiv({ cls: 'nora-donation-copy' });
    copy.createEl('h4', { cls: 'nora-donation-title', text: t.supportDonationTitle });
    copy.createEl('p', { cls: 'nora-donation-desc', text: t.supportDonationDesc });
    const link = donation.createEl('a', { cls: 'nora-donation-button', text: t.supportDonate });
    link.href = this.plugin.manifest.fundingUrl || 'https://reymit.ir/singhaf9270';
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
  }
}

module.exports = { NoraSettingTab };
