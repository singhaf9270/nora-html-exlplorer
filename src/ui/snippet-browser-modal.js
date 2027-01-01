'use strict';

const { Modal, Notice, Platform } = require('obsidian');
const { I18N } = require('../i18n/index');
const { buildStandaloneHtml } = require('../reader/build-html');
const { BUILTIN_THEMES, themeInfo, snippetPath, listRemoteThemes, fetchRemoteCss, themeLook } = require('../utils/themes');
const { plain, prepareModal, modalHeader, icon, button, segmented, themeThumb } = require('./components');

/* =========================================================
   گالری قالب‌های آمادهٔ نورا
   Built-in themes show immediately; GitHub only refreshes them.
   ========================================================= */

const DEVICE_WIDTH = { desktop: 1080, mobile: 390 };
const sameCss = (a, b) => String(a).replace(/\r\n?/g, '\n').trim() === String(b).replace(/\r\n?/g, '\n').trim();

const SAMPLES = {
  fa: {
    title: 'هنرِ خواندنِ عمیق',
    docType: 'کتابخانهٔ نورا',
    subtitle: 'یادداشت‌هایی دربارهٔ تمرکز و لذت مطالعه',
    author: 'نورا',
    md: [
      '# قدرت یک صفحه در هر بار',
      'خواندن فقط عبور چشم از روی واژه‌ها نیست؛ **فرصتی برای مکث** و ساختن معنایی تازه است. با ==هایلایت==، [پیوند](https://obsidian.md) و `کد درون‌خطی` ظاهر متن را بسنجید.',
      '## آرام‌تر بخوانیم',
      '> گاهی یک جملهٔ خوب، دریچه‌ای تازه به جهان باز می‌کند.',
      '- خوانایی و تضاد رنگی مناسب\n- فاصله‌گذاری متعادل\n    - میان بندها و تیترها\n- [x] هماهنگ در روز و شب',
      '| ویژگی | مقدار |\n| --- | --- |\n| فونت | وزیرمتن |\n| حالت | روز و شب |',
      '```js\nconst page = 1; // نمونهٔ کد\n```',
      '---',
      'پاراگراف پایانی برای دیدن فاصله‌ها و رنگ پس‌زمینه.'
    ].join('\n\n')
  },
  en: {
    title: 'The Art of Deep Reading',
    docType: 'Nora Library',
    subtitle: 'Notes on focus and the joy of reading',
    author: 'Nora',
    md: [
      '# One page at a time',
      'Reading is more than moving your eyes across words; it is **a chance to pause** and build new meaning. Judge the look of ==highlights==, [links](https://obsidian.md) and `inline code`.',
      '## Read at a gentler pace',
      '> Sometimes a single good sentence opens a new window on the world.',
      '- Readable text and contrast\n- Balanced spacing\n    - between paragraphs and headings\n- [x] Works in light and dark',
      '| Feature | Value |\n| --- | --- |\n| Font | Vazirmatn |\n| Mode | Light and dark |',
      '```js\nconst page = 1; // sample code\n```',
      '---',
      'A closing paragraph to show spacing and the page background.'
    ].join('\n\n')
  }
};

class NoraSnippetBrowserModal extends Modal {
  constructor(app, plugin, onChange, initialFile) {
    super(app);
    this.plugin = plugin;
    this.onChange = onChange;
    this.items = BUILTIN_THEMES.map(t => ({ file: t.file, builtinCss: t.css, remoteCss: '', url: '' }));
    this.installed = new Map();
    this.selectedFile = initialFile || '';
    this.status = 'loading';
    this.alive = false;
    this.busy = false;
    this.confirmUpdate = '';
    this.previewKey = null;
  }

  onOpen() {
    const settings = this.plugin.settings;
    this.alive = true;
    this.lang = this.plugin.getUiLang();
    this.t = I18N[this.lang];
    this.view = {
      page: 'cover',
      theme: settings.theme === 'dark' ? 'dark' : 'light',
      direction: this.lang === 'en' ? 'ltr' : 'rtl',
      device: Platform && Platform.isMobile ? 'mobile' : 'desktop'
    };
    const activeFile = (settings.customCssPath || '').split('/').pop();
    const has = file => this.items.some(i => i.file === file);
    if (!has(this.selectedFile)) this.selectedFile = has(activeFile) ? activeFile : this.items[0].file;
    this.render();
    void this.loadInstalled().then(() => this.refreshRemote());
  }

  onClose() {
    this.alive = false;
    if (this.observer) this.observer.disconnect();
    this.contentEl.empty();
  }

  render() {
    const t = this.t;
    prepareModal(this, 'nora-gallery-modal', t.dir);
    const root = this.contentEl;
    modalHeader(root, { logo: t.logoChar, title: t.remoteSnippetsTitle, subtitle: t.remoteSnippetsIntro });

    const body = root.createDiv({ cls: 'nora-gallery' });
    const side = body.createDiv({ cls: 'nora-gallery-side' });
    this.statusEl = side.createDiv({ attr: { role: 'status' } });
    this.listEl = side.createDiv({ cls: 'nora-gallery-list', attr: { role: 'listbox', 'aria-label': t.remoteSnippetsTitle } });
    this.listEl.addEventListener('keydown', e => this.onListKey(e));

    const main = body.createDiv({ cls: 'nora-gallery-main' });
    const bar = main.createDiv({ cls: 'nora-gallery-toolbar' });
    const control = (key, label, options, iconOnly) => segmented(bar, {
      label,
      options,
      iconOnly,
      value: this.view[key],
      onChange: v => { this.view[key] = v; this.renderPreview(); }
    });
    control('page', t.remoteSnippetPreview, [['cover', t.previewCover, 'book-open'], ['page', t.previewPage, 'file-text']]);
    control('direction', t.fieldDirection, [['rtl', t.remoteSnippetRtl], ['ltr', t.remoteSnippetLtr]]);
    control('theme', t.fieldTheme, [['light', plain(t.optLight), 'sun'], ['dark', plain(t.optDark), 'moon']], true);
    control('device', t.previewDevice, [['desktop', t.previewDesktop, 'monitor'], ['mobile', t.previewMobile, 'smartphone']], true);

    this.stageEl = main.createDiv({ cls: 'nora-gallery-stage' });
    // Scripts only, no same-origin: the sample reader cannot touch Obsidian.
    this.frame = this.stageEl.createEl('iframe', { attr: { title: t.remoteSnippetPreview, sandbox: 'allow-scripts' } });
    this.detailEl = main.createDiv({ cls: 'nora-gallery-detail' });

    this.observer = new ResizeObserver(() => this.fitFrame());
    this.observer.observe(this.stageEl);
    this.renderStatus();
    this.renderList();
    this.renderDetail();
    this.renderPreview();
  }

  current() {
    return this.items.find(i => i.file === this.selectedFile) || this.items[0];
  }

  cssFor(item) {
    return (item && (item.remoteCss || item.builtinCss)) || '';
  }

  isActive(file) {
    return this.plugin.settings.customCssPath === snippetPath(this.app, file);
  }

  isOutdated(item) {
    return Boolean(item.remoteCss) && this.installed.has(item.file) && !sameCss(this.installed.get(item.file), item.remoteCss);
  }

  badgeFor(item) {
    const t = this.t;
    if (this.isActive(item.file)) return ['active', t.themeActive];
    if (this.isOutdated(item)) return ['update', t.themeUpdate];
    if (this.installed.has(item.file)) return ['installed', t.themeInstalled];
    return item.builtinCss ? null : ['new', t.themeNew];
  }

  async loadInstalled() {
    const adapter = this.app.vault.adapter;
    await Promise.all(this.items.map(async item => {
      try {
        const path = snippetPath(this.app, item.file);
        if (await adapter.exists(path)) this.installed.set(item.file, await adapter.read(path));
        else this.installed.delete(item.file);
      } catch (err) {
        console.warn('[Nora] Could not read installed theme:', item.file, err);
      }
    }));
    if (this.alive) {
      this.renderList();
      this.renderDetail();
    }
  }

  async refreshRemote() {
    this.status = 'loading';
    this.renderStatus();
    let remote;
    try {
      remote = await listRemoteThemes();
    } catch (err) {
      if (!this.alive) return;
      this.status = err.reason || 'offline';
      this.renderStatus();
      return;
    }
    if (!this.alive) return;
    for (const { file, url } of remote) {
      const item = this.items.find(i => i.file === file);
      if (item) item.url = url;
      else this.items.push({ file, builtinCss: '', remoteCss: '', url });
    }
    this.status = 'online';
    this.renderStatus();
    await this.loadInstalled();
    const wanted = this.items.filter(i => !i.builtinCss || this.installed.has(i.file) || i.file === this.selectedFile);
    await Promise.all(wanted.map(i => this.loadRemoteCss(i)));
  }

  async loadRemoteCss(item) {
    if (!item.url || item.remoteCss) return;
    try {
      item.remoteCss = await fetchRemoteCss(item.file, item.url);
    } catch (err) {
      console.warn('[Nora] Could not fetch theme:', item.file, err.message);
      return;
    }
    if (!this.alive) return;
    this.renderList();
    if (item.file === this.selectedFile) {
      this.renderDetail();
      this.renderPreview();
    }
  }

  renderStatus() {
    const t = this.t;
    const el = this.statusEl;
    if (!el) return;
    el.empty();
    el.className = `nora-gallery-status is-${this.status}`;
    const [iconName, text] = {
      loading: ['loader', t.themesChecking],
      online: ['check', t.themesOnline],
      ratelimit: ['info', t.themesRateLimited],
      offline: ['wifi-off', t.themesOffline]
    }[this.status];
    icon(el, iconName);
    el.createSpan({ text });
    if (this.status === 'ratelimit' || this.status === 'offline') {
      button(el, { label: t.retry, iconName: 'refresh-cw', cls: 'is-link', onClick: () => void this.refreshRemote() });
    }
  }

  renderList() {
    const list = this.listEl;
    if (!list) return;
    const hadFocus = list.contains(list.ownerDocument.activeElement);
    const { scrollTop, scrollLeft } = list;
    list.empty();
    for (const item of this.items) {
      const info = themeInfo(item.file, this.lang);
      const selected = item.file === this.selectedFile;
      const card = list.createEl('button', {
        cls: `nora-theme-card${selected ? ' is-selected' : ''}`,
        attr: { type: 'button', role: 'option', 'aria-selected': String(selected), tabindex: selected ? '0' : '-1' }
      });
      themeThumb(card, themeLook(this.cssFor(item)).light);
      const text = card.createSpan({ cls: 'nora-theme-card-text' });
      const heading = text.createSpan({ cls: 'nora-theme-card-title' });
      heading.createEl('strong', { text: info.name });
      const badge = this.badgeFor(item);
      if (badge) heading.createSpan({ cls: `nora-badge is-${badge[0]}`, text: badge[1] });
      if (info.desc) text.createSpan({ cls: 'nora-theme-card-desc', text: info.desc });
      card.addEventListener('click', () => this.select(item.file));
    }
    list.scrollTop = scrollTop;
    list.scrollLeft = scrollLeft;
    if (hadFocus) list.querySelector('.is-selected')?.focus();
  }

  select(file) {
    this.selectedFile = file;
    this.confirmUpdate = '';
    this.renderList();
    this.renderDetail();
    this.renderPreview();
    void this.loadRemoteCss(this.current());
  }

  onListKey(event) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = this.items.findIndex(i => i.file === this.selectedFile);
    const next = this.items[(index + step + this.items.length) % this.items.length];
    this.select(next.file);
    const card = this.listEl.querySelector('.is-selected');
    card?.focus();
    card?.scrollIntoView({ block: 'nearest' });
  }

  renderDetail() {
    const el = this.detailEl;
    if (!el) return;
    el.empty();
    const t = this.t;
    const item = this.current();
    const info = themeInfo(item.file, this.lang);
    const text = el.createDiv({ cls: 'nora-gallery-detail-text' });
    const title = text.createDiv({ cls: 'nora-theme-card-title' });
    title.createEl('strong', { text: info.name });
    const badge = this.badgeFor(item);
    if (badge) title.createSpan({ cls: `nora-badge is-${badge[0]}`, text: badge[1] });
    text.createDiv({ cls: 'nora-gallery-file', text: item.file, attr: { dir: 'ltr' } });

    const actions = el.createDiv({ cls: 'nora-gallery-actions' });
    const active = this.isActive(item.file);
    const installed = this.installed.has(item.file);
    if (this.isOutdated(item)) {
      button(actions, {
        label: this.confirmUpdate === item.file ? t.themeUpdateConfirm : t.themeUpdateAction,
        iconName: 'refresh-cw',
        cls: this.confirmUpdate === item.file ? 'is-warning' : '',
        onClick: () => void this.update(item)
      }).disabled = this.busy;
    }
    if (active) button(actions, { label: t.themeDeactivate, onClick: () => void this.apply(item, false) }).disabled = this.busy;
    const primary = button(actions, {
      label: this.busy ? t.remoteSnippetInstalling : active ? t.themeActiveNow : installed ? t.themeActivate : t.remoteSnippetDownload,
      iconName: active ? 'check' : installed ? 'sparkles' : 'download',
      cls: 'primary',
      onClick: () => void this.apply(item, true)
    });
    primary.disabled = active || this.busy || !this.cssFor(item);
  }

  async install(item) {
    await this.loadRemoteCss(item);
    const css = this.cssFor(item);
    if (!css) throw new Error(this.t.remoteSnippetsFailed);
    const adapter = this.app.vault.adapter;
    const path = snippetPath(this.app, item.file);
    const dir = path.slice(0, path.lastIndexOf('/'));
    if (!(await adapter.exists(dir))) await adapter.mkdir(dir);
    await adapter.write(path, css);
    this.installed.set(item.file, css);
  }

  async run(task) {
    if (this.busy) return;
    this.busy = true;
    this.renderDetail();
    try {
      await task();
    } catch (err) {
      console.warn('[Nora] Theme action failed:', err);
      new Notice(this.t.noticeError(err.message || err));
    } finally {
      this.busy = false;
      if (this.alive) {
        this.renderList();
        this.renderDetail();
      }
    }
  }

  apply(item, activate) {
    return this.run(async () => {
      if (!activate) {
        await this.onChange('');
        new Notice(this.t.themeDeactivated);
        return;
      }
      // An installed file is never overwritten here, so local edits survive.
      if (!this.installed.has(item.file)) await this.install(item);
      await this.onChange(snippetPath(this.app, item.file));
      new Notice(this.t.remoteSnippetDownloaded);
    });
  }

  update(item) {
    if (this.confirmUpdate !== item.file) {
      this.confirmUpdate = item.file;
      this.renderDetail();
      return Promise.resolve();
    }
    this.confirmUpdate = '';
    return this.run(async () => {
      await this.install(item);
      this.plugin.refreshOpenPreviews();
      new Notice(this.t.themeUpdated);
    });
  }

  renderPreview() {
    if (!this.frame) return;
    const item = this.current();
    const css = this.cssFor(item);
    const key = [item.file, this.view.page, this.view.theme, this.view.direction, css].join('\n');
    this.fitFrame();
    if (key === this.previewKey) return;
    this.previewKey = key;
    this.frame.srcdoc = css ? this.buildPreview(css) : '';
  }

  // The preview is the real exported reader, so what you see is what you get.
  buildPreview(css) {
    const { direction, theme, page } = this.view;
    const lang = direction === 'rtl' ? 'fa' : 'en';
    const sample = SAMPLES[lang];
    const { palette, coverStyle, fontFamily } = this.plugin.settings;
    const html = buildStandaloneHtml(sample.md, {
      title: sample.title, docType: sample.docType, subtitle: sample.subtitle, author: sample.author,
      theme, palette, coverStyle, fontFamily, direction,
      readerLanguage: lang, uiLang: lang, fontSize: 16, width: '850', readingMode: 'paginated',
      customCss: css, forExport: false, splitMarkedChaptersOnly: true
    }, new Map());
    if (page !== 'page') return html;
    const end = html.lastIndexOf('</body>');
    return `${html.slice(0, end)}<script>document.getElementById('startReadingBtn').click();</script>${html.slice(end)}`;
  }

  // Renders at a real screen width and scales down, so "desktop" looks like desktop.
  fitFrame() {
    if (!this.stageEl || !this.frame) return;
    const width = this.stageEl.clientWidth;
    const height = this.stageEl.clientHeight;
    if (!width || !height) return;
    const virtual = this.view.device === 'desktop' ? Math.max(DEVICE_WIDTH.desktop, width) : DEVICE_WIDTH.mobile;
    const scale = Math.min(1, width / virtual);
    Object.assign(this.frame.style, {
      width: `${virtual}px`,
      height: `${height / scale}px`,
      transform: `scale(${scale})`,
      left: `${Math.max(0, (width - virtual * scale) / 2)}px`
    });
  }
}

module.exports = { NoraSnippetBrowserModal };
