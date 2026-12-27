'use strict';

const { Modal } = require('obsidian');
const { fa } = require('../i18n/fa');
const { I18N } = require('../i18n/index');

class NoraChangelogModal extends Modal {
  constructor(app, language) { super(app); this.language = language === 'en' ? 'en' : 'fa'; }
  onOpen() {
    const fa = this.language === 'fa', t = I18N[this.language], { contentEl } = this;
    contentEl.empty(); contentEl.addClass('nora-changelog-modal'); contentEl.setAttribute('dir', fa ? 'rtl' : 'ltr');
    contentEl.createEl('h2', { text: t.changelogTitle });
    contentEl.createEl('p', { text: t.changelogVersion, cls: 'nora-changelog-version' });
    const list = contentEl.createEl('ul');
    for (const item of t.changelogItems) list.createEl('li', { text: item });
    const close = contentEl.createEl('button', { text: fa ? 'بستن' : 'Close', cls: 'nora-changelog-close' });
    close.addEventListener('click', () => this.close());
  }
  onClose() { this.contentEl.empty(); }
}

module.exports = { NoraChangelogModal };
