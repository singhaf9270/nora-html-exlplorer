'use strict';

const { setIcon } = require('obsidian');
const { PALETTE_SWATCHES, COVER_PREVIEWS } = require('../constants');
const { themeInfo } = require('../utils/themes');
const { fmtNum } = require('../utils/language');

// Drops the leading emoji/symbol that some labels carry, so an icon can replace it.
const plain = text => String(text || '').replace(/^[^\p{L}\p{N}(]+/u, '');

// Resets a modal, sets its direction, and puts the × button on the free side.
function prepareModal(modal, cls, dir) {
  modal.modalEl.addClass('nora-modal', cls);
  modal.modalEl.toggleClass('nora-rtl', dir === 'rtl');
  modal.modalEl.toggleClass('nora-ltr', dir !== 'rtl');
  modal.contentEl.empty();
  modal.contentEl.addClass('nora-ui');
  modal.contentEl.setAttribute('dir', dir);
}

function icon(parent, name, cls = '') {
  const el = parent.createSpan({ cls: `nora-icon ${cls}`.trim(), attr: { 'aria-hidden': 'true' } });
  setIcon(el, name);
  return el;
}

function button(parent, { label, iconName, cls = '', title, onClick }) {
  const el = parent.createEl('button', { cls: `nora-btn ${cls}`.trim(), attr: { type: 'button' } });
  if (title) el.setAttribute('aria-label', title);
  if (iconName) icon(el, iconName);
  el.createSpan({ cls: 'nora-btn-label', text: label });
  if (onClick) el.addEventListener('click', onClick);
  return el;
}

function modalHeader(parent, { logo, title, subtitle, actions = [] }) {
  const header = parent.createDiv({ cls: 'nora-head' });
  header.createDiv({ cls: 'nora-logo', text: logo, attr: { 'aria-hidden': 'true' } });
  const titles = header.createDiv({ cls: 'nora-head-titles' });
  titles.createEl('h2', { text: title });
  if (subtitle) titles.createEl('p', { text: subtitle });
  if (actions.length) {
    const box = header.createDiv({ cls: 'nora-head-actions' });
    for (const action of actions) button(box, { ...action, cls: 'is-chip' });
  }
  return header;
}

function section(parent, title, iconName) {
  const card = parent.createDiv({ cls: 'nora-card' });
  const head = card.createDiv({ cls: 'nora-card-head' });
  icon(head, iconName);
  head.createEl('h3', { text: plain(title) });
  return card.createDiv({ cls: 'nora-card-body' });
}

function field(parent, label, wide) {
  const wrap = parent.createEl('label', { cls: wide ? 'nora-field is-wide' : 'nora-field' });
  wrap.createSpan({ cls: 'nora-label', text: label });
  return wrap;
}

// Like field(), for button groups (a <label> would forward clicks to the first button).
function group(parent, label, wide) {
  const wrap = parent.createDiv({ cls: wide ? 'nora-field is-wide' : 'nora-field' });
  wrap.createSpan({ cls: 'nora-label', text: label });
  return wrap;
}

function textInput(parent, label, state, key, { placeholder = '', wide = false, multiline = false, onInput } = {}) {
  const wrap = field(parent, label, wide);
  const input = multiline
    ? wrap.createEl('textarea', { attr: { rows: '3', placeholder } })
    : wrap.createEl('input', { type: 'text', attr: { placeholder } });
  input.value = state[key] || '';
  // Follow the text's own direction, but keep the placeholder aligned with the UI.
  const syncDir = () => (input.value ? input.setAttribute('dir', 'auto') : input.removeAttribute('dir'));
  syncDir();
  input.addEventListener('input', () => {
    state[key] = input.value;
    syncDir();
    if (onInput) onInput(input.value);
  });
  return input;
}

function selectInput(parent, label, state, key, options) {
  const wrap = field(parent, label);
  const select = wrap.createEl('select', { cls: 'dropdown' });
  for (const [value, text] of options) select.createEl('option', { value, text });
  select.value = String(state[key]);
  select.addEventListener('change', () => { state[key] = select.value; });
  return select;
}

function choices(parent, className, { options, value, onChange, label }, renderOption) {
  const box = parent.createDiv({ cls: className, attr: { role: 'radiogroup', 'aria-label': label || '' } });
  const buttons = options.map(option => {
    const el = box.createEl('button', { attr: { type: 'button', role: 'radio' } });
    renderOption(el, option);
    el.addEventListener('click', () => {
      set(option[0]);
      onChange(option[0]);
    });
    return [option[0], el];
  });
  const set = next => buttons.forEach(([v, el]) => {
    el.toggleClass('is-active', v === next);
    el.setAttribute('aria-checked', String(v === next));
  });
  set(value);
  return { el: box, set };
}

// options: [value, text, iconName?]; iconOnly hides the text but keeps it as a tooltip.
function segmented(parent, config) {
  return choices(parent, 'nora-segmented', config, (el, [, text, iconName]) => {
    if (iconName) icon(el, iconName);
    if (config.iconOnly) el.setAttribute('aria-label', text);
    else el.createSpan({ text });
  });
}

function toggle(parent, { label, desc, checked, onChange }) {
  const row = parent.createEl('label', { cls: 'nora-toggle' });
  const text = row.createSpan({ cls: 'nora-toggle-text' });
  text.createSpan({ text: label });
  if (desc) text.createSpan({ cls: 'nora-toggle-desc', text: desc });
  const input = row.createEl('input', { cls: 'nora-switch', type: 'checkbox', attr: { role: 'switch' } });
  input.checked = Boolean(checked);
  input.addEventListener('change', () => onChange(input.checked));
  return input;
}

function pill(parent, iconName, text) {
  const el = parent.createSpan({ cls: 'nora-pill' });
  icon(el, iconName);
  return el.createSpan({ text: plain(text) });
}

// A tiny drawing of a book cover in the theme's own colors.
function themeThumb(parent, look) {
  const thumb = parent.createSpan({ cls: 'nora-thumb', attr: { 'aria-hidden': 'true' } });
  thumb.style.background = look.cover;
  for (const [cls, color] of [['kicker', look.accent2], ['title', look.title], ['line', look.muted], ['line short', look.muted], ['dot', look.accent]]) {
    thumb.createSpan({ cls: `nora-thumb-${cls}` }).style.background = color;
  }
  return thumb;
}

function activeThemeName(settings, lang, t) {
  if (settings.customCssPath) return themeInfo(settings.customCssPath.split('/').pop(), lang).name;
  return (settings.customCss || '').trim() ? t.customCssLabel : '';
}

// Appearance card shared by the single-note and folder export windows.
function appearanceSection(parent, { t, lang, state, settings }) {
  const body = section(parent, t.sectionStyle, 'palette');
  const themeName = activeThemeName(settings, lang, t);
  if (themeName) {
    const note = body.createDiv({ cls: 'nora-note' });
    icon(note, 'brush');
    note.createSpan({ text: t.activeThemeNote(themeName) });
  }

  const row = body.createDiv({ cls: 'nora-row' });
  segmented(group(row, t.fieldTheme), {
    label: t.fieldTheme,
    options: [['light', plain(t.optLight), 'sun'], ['dark', plain(t.optDark), 'moon']],
    value: state.theme,
    onChange: v => { state.theme = v; }
  });
  segmented(group(row, t.fieldReadingMode), {
    label: t.fieldReadingMode,
    options: ['paginated', 'book', 'scroll', 'focus'].map((v, i) => [v, [t.reader.rmPaginated, t.reader.rmBook, t.reader.rmScroll, t.reader.rmFocus][i]]),
    value: state.readingMode,
    onChange: v => { state.readingMode = v; }
  });

  choices(group(body, t.fieldPalette, true), 'nora-swatches', { label: t.fieldPalette, options: t.palettes, value: state.palette, onChange: v => { state.palette = v; } }, (el, [value, text]) => {
    const [a, b] = PALETTE_SWATCHES[value] || PALETTE_SWATCHES.default;
    el.createSpan({ cls: 'nora-swatch-dot' }).style.background = `linear-gradient(135deg, ${a} 50%, ${b} 50%)`;
    el.createSpan({ text });
  });

  choices(group(body, t.fieldCoverStyle, true), 'nora-covers', { label: t.fieldCoverStyle, options: t.covers, value: state.coverStyle, onChange: v => { state.coverStyle = v; } }, (el, [value, text]) => {
    el.createSpan({ cls: 'nora-cover-preview' }).style.background = COVER_PREVIEWS[value] || COVER_PREVIEWS.aurora;
    el.createSpan({ text: plain(text) });
  });

  const grid = body.createDiv({ cls: 'nora-grid is-3' });
  selectInput(grid, t.fieldFontFamily, state, 'fontFamily', t.fontFamilies);
  selectInput(grid, t.fieldFontSize, state, 'fontSize', t.fontSizes);
  selectInput(grid, t.fieldWidth, state, 'width', t.widths);
  selectInput(grid, t.fieldDirection, state, 'direction', t.directions);
  selectInput(grid, t.fieldReaderLang, state, 'readerLanguage', t.readerLangs);
}

// Sticky action bar at the bottom of a modal.
function footer(parent) {
  const bar = parent.createDiv({ cls: 'nora-footer' });
  return { bar, start: bar.createDiv({ cls: 'nora-footer-group' }), end: bar.createDiv({ cls: 'nora-footer-group is-end' }) };
}

module.exports = {
  plain, prepareModal, icon, button, modalHeader, section, field, group, textInput, selectInput,
  segmented, toggle, pill, themeThumb, activeThemeName, appearanceSection, footer, fmtNum
};
