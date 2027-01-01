'use strict';

const { Modal } = require('obsidian');
const { I18N } = require('../i18n/index');
const { prepareModal, modalHeader, section, button, footer } = require('./components');

class NoraChangelogModal extends Modal {
  constructor(app, language, plugin) {
    super(app);
    this.language = language === 'en' ? 'en' : 'fa';
    this.plugin = plugin;
  }

  onOpen() {
    const t = I18N[this.language];
    const version = (this.plugin && this.plugin.manifest.version) || '';
    prepareModal(this, 'nora-changelog-modal', t.dir);
    const root = this.contentEl;
    modalHeader(root, { logo: t.logoChar, title: t.changelogTitle, subtitle: t.changelogVersion(version) });
    for (const [title, iconName, items] of [[t.changelogNewTitle, 'sparkles', t.changelogNew], [t.changelogFixedTitle, 'check', t.changelogFixed]]) {
      const list = section(root, title, iconName).createEl('ul', { cls: 'nora-changelog-list' });
      for (const item of items) list.createEl('li', { text: item });
    }
    button(footer(root).end, { label: t.close, cls: 'primary', onClick: () => this.close() });
  }

  onClose() {
    this.contentEl.empty();
  }
}

module.exports = { NoraChangelogModal };
