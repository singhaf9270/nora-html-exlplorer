'use strict';

const { normalizePath } = require('obsidian');
const { request, fetchFirstText } = require('./net');

const REPO = 'singhaf9270/nora-html-exlplorer';
const BRANCH = 'main';
const API_LIST_URL = `https://api.github.com/repos/${REPO}/contents/Snippets?ref=${BRANCH}`;
// Plain file hosts have no API rate limit. jsDelivr is the second route when GitHub is blocked.
const MIRRORS = [
  `https://raw.githubusercontent.com/${REPO}/${BRANCH}/Snippets/`,
  `https://cdn.jsdelivr.net/gh/${REPO}@${BRANCH}/Snippets/`
];

// Shipped inside main.js, so the gallery still works offline or when GitHub refuses requests.
// When adding a theme, also add its file name to Snippets/index.json.
const BUILTIN_THEMES = [
  {
    file: 'Nora - Classic Book & Sepia.css',
    css: require('../../Snippets/Nora - Classic Book & Sepia.css'),
    fa: ['کتاب کلاسیک', 'کاغذ گرم و حس کتاب چاپی، مناسب متن‌های بلند'],
    en: ['Classic Book & Sepia', 'Warm paper and a printed-book feel for long reads']
  },
  {
    file: 'Nora - Cyber Neon.css',
    css: require('../../Snippets/Nora - Cyber Neon.css'),
    fa: ['نئون سایبری', 'جلد تیره با درخشش بنفش و فیروزه‌ای، برای یادداشت‌های فنی'],
    en: ['Cyber Neon', 'Dark cover with a violet and cyan glow, good for tech notes']
  },
  {
    file: 'Nora - Editorial Minimal.css',
    css: require('../../Snippets/Nora - Editorial Minimal.css'),
    fa: ['مینیمال مجله‌ای', 'چیدمان ساده و مجله‌ای با رنگ‌های پیش‌فرض نورا'],
    en: ['Editorial Minimal', 'A clean magazine layout in Nora’s default colors']
  },
  {
    file: 'Nora - Matcha Calm.css',
    css: require('../../Snippets/Nora - Matcha Calm.css'),
    fa: ['ماچای آرام', 'سبزهای ملایم و گوشه‌های نرم، آرام برای چشم'],
    en: ['Matcha Calm', 'Soft greens and rounded corners, easy on the eyes']
  },
  {
    file: 'Nora - Persian Turquoise & Gold.css',
    css: require('../../Snippets/Nora - Persian Turquoise & Gold.css'),
    fa: ['فیروزه و طلا', 'تیترهای فیروزه‌ای و قاب طلایی با حال‌وهوای ایرانی'],
    en: ['Persian Turquoise & Gold', 'Turquoise headings and a gold frame with a Persian mood']
  },
  {
    file: 'Nora - Vibrant Joy.css',
    css: require('../../Snippets/Nora - Vibrant Joy.css'),
    fa: ['شادیِ رنگارنگ', 'رنگ‌های زنده و پرانرژی برای متن‌های سرحال'],
    en: ['Vibrant Joy', 'Bright, energetic colors for lively writing']
  },
  {
    file: 'Nora - Warm Sunset & Peach.css',
    css: require('../../Snippets/Nora - Warm Sunset & Peach.css'),
    fa: ['غروب هلویی', 'گرادیان گرم هلو و نارنجی، دلنشین برای خاطره و داستان'],
    en: ['Warm Sunset & Peach', 'Warm peach gradients for journals and stories']
  }
];

const DEFAULT_LOOK = {
  light: { bg: '#f3f5fb', paper: '#ffffff', ink: '#22253a', muted: '#636b84', accent: '#5849c7', accent2: '#15948f' },
  dark: { bg: '#12141f', paper: '#1a1d2b', ink: '#e8eaf6', muted: '#a3a9c3', accent: '#a99cff', accent2: '#4fd1c7' }
};

// Only plain "Nora….css" names are ever written to disk (no folders, no "..").
function isThemeFile(name) {
  return /^nora[^/\\]*\.css$/i.test(String(name || '')) && !String(name).includes('..');
}

function themeInfo(file, lang) {
  const builtin = BUILTIN_THEMES.find(t => t.file === file);
  const fallback = String(file || '').replace(/^.*\//, '').replace(/^Nora\s*-\s*/i, '').replace(/\.css$/i, '');
  const [name, desc] = builtin ? builtin[lang === 'en' ? 'en' : 'fa'] : [fallback, ''];
  return { name, desc };
}

function snippetPath(app, file) {
  return normalizePath(`${app.vault.configDir}/snippets/${file}`);
}

// Returns [{ file, url }] from GitHub. Throws with `reason` = 'ratelimit' | 'offline'.
async function listRemoteThemes() {
  let reason = 'offline';
  try {
    const res = await request(API_LIST_URL, { headers: { Accept: 'application/vnd.github+json' } });
    const entries = JSON.parse(res.text);
    if (Array.isArray(entries)) {
      return entries
        .filter(e => e && e.type === 'file' && isThemeFile(e.name))
        .map(e => ({ file: e.name, url: e.download_url }));
    }
  } catch (err) {
    if (err.status === 403 || err.status === 429) reason = 'ratelimit';
  }
  try {
    const index = JSON.parse(await fetchFirstText(MIRRORS.map(base => base + 'index.json')));
    return (index.themes || [])
      .filter(isThemeFile)
      .map(file => ({ file, url: MIRRORS[0] + encodeURIComponent(file) }));
  } catch (err) {
    const error = new Error('themes unavailable');
    error.reason = reason;
    throw error;
  }
}

function fetchRemoteCss(file, url) {
  const urls = [url, ...MIRRORS.map(base => base + encodeURIComponent(file))].filter(Boolean);
  return fetchFirstText([...new Set(urls)]);
}

function ruleBody(css, selector) {
  const match = css.match(new RegExp(`(?:^|[{}])\\s*${selector}\\s*\\{([^{}]*)\\}`));
  return match ? match[1] : '';
}

function declaration(body, property) {
  const match = body.match(new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`, 'i'));
  return match ? match[1].replace(/!important/i, '').trim() : '';
}

// Reads just enough of a theme to draw an honest thumbnail of it.
function themeLook(cssText) {
  const css = String(cssText || '').replace(/\/\*[\s\S]*?\*\//g, '');
  const read = (rootSelector, coverSelector, fallback) => {
    const root = ruleBody(css, rootSelector);
    const look = {};
    for (const key of Object.keys(fallback)) look[key] = declaration(root, `--${key}`) || fallback[key];
    const cover = ruleBody(css, coverSelector);
    look.cover = declaration(cover, 'background') || `linear-gradient(160deg, ${look.paper}, ${look.bg})`;
    return look;
  };
  const light = read('body\\[data-palette\\]', '\\.cover\\[data-cover\\]', DEFAULT_LOOK.light);
  const dark = read('body\\.night\\[data-palette\\]', 'body\\.night \\.cover\\[data-cover\\]', DEFAULT_LOOK.dark);
  const heading = declaration(ruleBody(css, '\\.cover\\[data-cover\\] h1'), 'color');
  light.title = heading || light.ink;
  dark.title = heading || dark.ink;
  if (!declaration(ruleBody(css, 'body\\.night \\.cover\\[data-cover\\]'), 'background') && heading) {
    dark.cover = light.cover;
  }
  return { light, dark };
}

module.exports = { BUILTIN_THEMES, isThemeFile, themeInfo, snippetPath, listRemoteThemes, fetchRemoteCss, themeLook };
