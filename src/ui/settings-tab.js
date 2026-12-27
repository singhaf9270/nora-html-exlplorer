'use strict';

const { PluginSettingTab, Setting } = require('obsidian');
const { listVaultCssSnippets } = require('../utils/custom-css');
const { NoraChangelogModal } = require('./changelog-modal');
const { NoraSnippetBrowserModal } = require('./snippet-browser-modal');
const { noraSupportLogo } = require('./support-logo');
const { fa } = require('../i18n/fa');
const { I18N } = require('../i18n/index');

class NoraSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const { containerEl } = this;
    const uiLang = this.plugin.getUiLang();
    const t = I18N[uiLang];

    containerEl.empty();
    containerEl.addClass('nora-settings');
    containerEl.toggleClass('nora-rtl', t.dir === 'rtl');
    containerEl.toggleClass('nora-ltr', t.dir === 'ltr');

    containerEl.createEl('h2', { text: t.settingsHeading });

    new Setting(containerEl)
      .setName(t.setUiLangName)
      .setDesc(t.setUiLangDesc)
      .addDropdown(dd => dd
        .addOption('fa', 'فارسی (Persian)')
        .addOption('en', 'English')
        .addOption('auto', t.setUiLangAuto)
        .setValue(this.plugin.settings.uiLanguage)
        .onChange(async val => {
          this.plugin.settings.uiLanguage = val;
          await this.plugin.saveSettings();
          this.plugin.refreshOpenPreviews();
          this.display();
        }));

    new Setting(containerEl)
      .setName(t.setReaderLangName)
      .setDesc(t.setReaderLangDesc)
      .addDropdown(dd => {
        t.readerLangs.forEach(([v, label]) => dd.addOption(v, label));
        return dd.setValue(this.plugin.settings.readerLanguage)
          .onChange(async val => {
            this.plugin.settings.readerLanguage = val;
            await this.plugin.saveSettings();
            this.plugin.refreshOpenPreviews();
          });
      });

    new Setting(containerEl)
      .setName(t.setFolderName)
      .setDesc(t.setFolderDesc)
      .addText(text => text
        .setPlaceholder(t.setFolderPh)
        .setValue(this.plugin.settings.exportFolder)
        .onChange(async val => {
          this.plugin.settings.exportFolder = val.trim();
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName(t.setDocTypeName)
      .setDesc(t.setDocTypeDesc)
      .addText(text => text
        .setPlaceholder(t.phDocType)
        .setValue(this.plugin.settings.docType)
        .onChange(async val => {
          this.plugin.settings.docType = val.trim();
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName(t.setThemeName)
      .addDropdown(dd => dd
        .addOption('light', t.optLight)
        .addOption('dark', t.optDark)
        .setValue(this.plugin.settings.theme)
        .onChange(async val => {
          this.plugin.settings.theme = val;
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName(t.setPaletteName)
      .addDropdown(dd => {
        t.palettes.forEach(([v, label]) => dd.addOption(v, label));
        return dd.setValue(this.plugin.settings.palette)
          .onChange(async val => {
            this.plugin.settings.palette = val;
            await this.plugin.saveSettings();
          });
      });

    new Setting(containerEl)
      .setName(t.setCoverName)
      .addDropdown(dd => {
        t.covers.forEach(([v, label]) => dd.addOption(v, label));
        return dd.setValue(this.plugin.settings.coverStyle)
          .onChange(async val => {
            this.plugin.settings.coverStyle = val;
            await this.plugin.saveSettings();
          });
      });

    new Setting(containerEl)
      .setName(t.setDirName)
      .addDropdown(dd => {
        t.directions.forEach(([v, label]) => dd.addOption(v, label));
        return dd.setValue(this.plugin.settings.direction)
          .onChange(async val => {
            this.plugin.settings.direction = val;
            await this.plugin.saveSettings();
          });
      });

    new Setting(containerEl)
      .setName(t.setFontFamilyName)
      .addDropdown(dd => {
        t.fontFamilies.forEach(([v, label]) => dd.addOption(v, label));
        return dd.setValue(this.plugin.settings.fontFamily || 'Vazirmatn')
          .onChange(async val => {
            this.plugin.settings.fontFamily = val;
            await this.plugin.saveSettings();
            this.plugin.refreshOpenPreviews();
          });
      });

    new Setting(containerEl)
      .setName(t.setReadingModeName)
      .addDropdown(dd => {
        t.readingModes.forEach(([v, label]) => dd.addOption(v, label));
        return dd.setValue(this.plugin.settings.readingMode || 'paginated')
          .onChange(async val => {
            this.plugin.settings.readingMode = val;
            await this.plugin.saveSettings();
            this.plugin.refreshOpenPreviews();
          });
      });

    new Setting(containerEl)
      .setName(t.setEmbedName)
      .setDesc(t.setEmbedDesc)
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.embedAttachments)
        .onChange(async val => {
          this.plugin.settings.embedAttachments = val;
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName(t.setOpenName)
      .setDesc(t.setOpenDesc)
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.openAfterExport)
        .onChange(async val => {
          this.plugin.settings.openAfterExport = val;
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName(t.setSaveFrontmatterName)
      .setDesc(t.setSaveFrontmatterDesc)
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.saveMetadataToFrontmatter)
        .onChange(async val => {
          this.plugin.settings.saveMetadataToFrontmatter = val;
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName(t.setChapterHeadingName)
      .setDesc(t.setChapterHeadingDesc)
      .addDropdown(dd => {
        for (let level = 1; level <= 6; level++) {
          dd.addOption(String(level), `H${level}`);
        }
        return dd.setValue(String(this.plugin.settings.chapterHeadingLevel || '1'))
          .onChange(async val => {
            this.plugin.settings.chapterHeadingLevel = val;
            await this.plugin.saveSettings();
          });
      });

    const cssFileSetting = new Setting(containerEl)
      .setName(t.setCustomCssFileName)
      .setDesc(t.setCustomCssFileDesc);

    let cssDropdown = null;
    const populateSnippets = async () => {
      if (!cssDropdown) return;
      const selectEl = cssDropdown.selectEl;
      const currentVal = this.plugin.settings.customCssPath || '';
      const snippets = await listVaultCssSnippets(this.app);
      selectEl.empty();
      cssDropdown.addOption('', t.setCustomCssNone);
      let foundCurrent = !currentVal;
      for (const item of snippets) {
        cssDropdown.addOption(item.path, item.label);
        if (item.path === currentVal) foundCurrent = true;
      }
      if (currentVal && !foundCurrent) {
        cssDropdown.addOption(currentVal, `⚠️ ${currentVal}`);
      }
      cssDropdown.setValue(currentVal);
    };

    cssFileSetting
      .addDropdown(dd => {
        cssDropdown = dd;
        dd.addOption('', t.setCustomCssNone);
        const currentVal = this.plugin.settings.customCssPath || '';
        if (currentVal) dd.addOption(currentVal, currentVal);
        dd.setValue(currentVal);
        dd.onChange(async val => {
          this.plugin.settings.customCssPath = val;
          await this.plugin.saveSettings();
          this.plugin.refreshOpenPreviews();
        });
        return dd;
      })
      .addExtraButton(btn => btn
        .setIcon('refresh-cw')
        .setTooltip(t.setCustomCssRefresh)
        .onClick(() => { void populateSnippets(); }));

    void populateSnippets();

    new Setting(containerEl)
      .setName(t.setRemoteSnippetsName)
      .setDesc(t.setRemoteSnippetsDesc)
      .addButton(button => button.setButtonText(t.setRemoteSnippetsBrowse).setCta().onClick(() => new NoraSnippetBrowserModal(this.app, this.plugin, async path => {
        this.plugin.settings.customCssPath = path;
        await this.plugin.saveSettings();
        this.plugin.refreshOpenPreviews();
        this.display();
      }).open()));

    new Setting(containerEl)
      .setName(t.setCustomCssName)
      .setDesc(t.setCustomCssDesc)
      .addTextArea(text => {
        text
          .setPlaceholder(t.setCustomCssPh)
          .setValue(this.plugin.settings.customCss || '')
          .onChange(async val => {
            this.plugin.settings.customCss = val;
            await this.plugin.saveSettings();
            this.plugin.refreshOpenPreviews();
          });
        text.inputEl.rows = 6;
        text.inputEl.dir = 'ltr';
        text.inputEl.style.width = '100%';
        text.inputEl.style.minWidth = '240px';
        text.inputEl.style.fontFamily = 'var(--font-monospace, ui-monospace, SFMono-Regular, Consolas, monospace)';
        text.inputEl.style.fontSize = '12px';
        return text;
      });

    this.addGuidesSection(containerEl, uiLang === 'fa');
    this.addSupportSection(containerEl, uiLang === 'fa');
  }

  addGuidesSection(container, fa) {
    const t = I18N[fa ? 'fa' : 'en'];
    const root = container.createDiv({ cls: 'nora-guides' });
    root.setAttribute('dir', fa ? 'rtl' : 'ltr');
    root.createEl('h3', { cls: 'nora-guides-heading', text: t.guideHeading });
    root.createEl('p', { cls: 'nora-guides-desc', text: t.guideIntro });
    const actions = root.createDiv({ cls: 'nora-guide-actions' });
    const guides = [
      { label: t.guideFa, lang: 'fa', primary: fa },
      { label: t.guideEn, lang: 'en', primary: !fa }
    ];
    for (const guide of guides) {
      const btn = actions.createEl('button', {
        cls: guide.primary ? 'nora-guide-button primary' : 'nora-guide-button',
        text: guide.label
      });
      btn.type = 'button';
      btn.setAttribute('aria-label', guide.label);
      btn.addEventListener('click', () => { void this.plugin.openPluginGuide(guide.lang); });
    }
    const row = root.createDiv({ cls: 'nora-changelog-row' });
    row.createSpan({ cls: 'nora-changelog-label', text: t.changelogTitle });
    const button = row.createEl('button', { cls: 'nora-changelog-button', text: t.changelogButton });
    button.type = 'button';
    button.addEventListener('click', () => new NoraChangelogModal(this.app, this.plugin.getUiLang()).open());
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
    const button = donation.createEl('a', { cls: 'nora-donation-button', text: t.supportDonate });
    button.href = this.plugin.manifest.fundingUrl || 'https://reymit.ir/singhaf9270';
    button.setAttribute('target', '_blank');
    button.setAttribute('rel', 'noopener noreferrer');
  }
}

module.exports = { NoraSettingTab };
