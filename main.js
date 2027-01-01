"use strict";
var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};

// src/constants.js
var require_constants = __commonJS({
  "src/constants.js"(exports2, module2) {
    "use strict";
    var VIEW_TYPE_NORA_PREVIEW = "nora-html-live-preview";
    var VIEW_TYPE_NORA_GUIDE = "nora-user-guide-view";
    var DEFAULT_SETTINGS = {
      uiLanguage: "fa",
      // 'fa' | 'en' | 'auto'
      readerLanguage: "auto",
      // 'auto' | 'fa' | 'en'
      theme: "light",
      palette: "default",
      coverStyle: "aurora",
      direction: "auto",
      fontFamily: "Vazirmatn",
      fontSize: 16,
      width: "850",
      readingMode: "paginated",
      docType: "",
      exportFolder: "Nora Exports",
      embedAttachments: true,
      openAfterExport: true,
      saveMetadataToFrontmatter: true,
      chapterHeadingLevel: "1",
      customCssPath: "",
      customCss: "",
      lastSeenVersion: "",
      guideDownloaded: false
    };
    var PALETTE_SWATCHES = {
      default: ["#5849c7", "#15948f"],
      ocean: ["#156fa3", "#129a95"],
      forest: ["#227a56", "#a47f2f"],
      sunset: ["#c2513d", "#c78328"],
      royal: ["#393c97", "#be8534"],
      plum: ["#8a3fa8", "#c9507f"],
      mono: ["#454f5e", "#8a7248"]
    };
    var COVER_PREVIEWS = {
      aurora: "radial-gradient(circle at 18% 20%,rgba(55,190,193,.45),transparent 55%),radial-gradient(circle at 82% 80%,rgba(128,112,240,.5),transparent 60%),#fbfaff",
      ocean: "radial-gradient(ellipse at 85% 15%,rgba(14,165,233,.45),transparent 55%),linear-gradient(160deg,#f0f9ff,#cfeef5)",
      botanical: "radial-gradient(circle at 88% 16%,rgba(130,195,65,.5),transparent 55%),linear-gradient(150deg,#f4fbf4,#d8efdf)",
      classic: "linear-gradient(180deg,#fdfaf3,#efe2c8)",
      minimal: "linear-gradient(180deg,#5849c7 0 14%,#ffffff 14%)"
    };
    module2.exports = { VIEW_TYPE_NORA_PREVIEW, VIEW_TYPE_NORA_GUIDE, DEFAULT_SETTINGS, PALETTE_SWATCHES, COVER_PREVIEWS };
  }
});

// src/utils/text.js
var require_text = __commonJS({
  "src/utils/text.js"(exports2, module2) {
    "use strict";
    var cleanTitle = (s) => String(s || "").replace(/\.(md|markdown|txt|html?)$/i, "").replace(/[\r\n]+/g, " ").trim();
    var safeFileName = (s) => cleanTitle(s).replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, " ").trim() || "Nora-Document";
    var esc = (s) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    function parseMultiList(raw) {
      const seen = /* @__PURE__ */ new Set();
      const out = [];
      String(raw || "").split(/[;؛،,|]+/).map((x) => x.trim()).filter(Boolean).forEach((item) => {
        if (!seen.has(item)) {
          seen.add(item);
          out.push(item);
        }
      });
      return out;
    }
    function stripFrontmatter(md) {
      const str = String(md || "").replace(/^\uFEFF/, "");
      return str.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, "");
    }
    function safeUrl(url) {
      const u = String(url || "").trim().replace(/^<|>$/g, "").trim();
      if (!u) return "";
      if (/^(javascript|vbscript|file):/i.test(u)) return "";
      if (/^data:/i.test(u)) {
        if (/^data:(image|audio|video|application\/pdf|application\/octet-stream|text\/plain)/i.test(u)) return u;
        return "";
      }
      if (/^(https?:\/\/|app:\/\/|capacitor:\/\/|mailto:|#|\/|\.\.?\/)/i.test(u)) return u;
      if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(u)) return u;
      return "";
    }
    function normPath(p) {
      let s = String(p || "").trim().replace(/^<|>$/g, "").trim();
      s = s.split("#")[0].split("?")[0];
      try {
        s = decodeURIComponent(s);
      } catch (e) {
      }
      return s.replace(/\\/g, "/").replace(/^\.\//, "").replace(/^\/+/, "").trim().toLowerCase();
    }
    function decodeSafeName(rawTarget, fallback = "Attachment") {
      const clean = String(rawTarget || "").trim().replace(/^<|>$/g, "").split("#")[0].split("?")[0];
      let dec = clean;
      try {
        dec = decodeURIComponent(clean);
      } catch (e) {
      }
      const segs = dec.replace(/\\/g, "/").split("/");
      return segs[segs.length - 1] || dec || fallback;
    }
    function decodeURIComponentSafe(s) {
      try {
        return decodeURIComponent(s);
      } catch (e) {
        return s;
      }
    }
    module2.exports = { cleanTitle, safeFileName, esc, parseMultiList, stripFrontmatter, safeUrl, normPath, decodeSafeName, decodeURIComponentSafe };
  }
});

// src/i18n/fa.js
var require_fa = __commonJS({
  "src/i18n/fa.js"(exports2, module2) {
    "use strict";
    var { Modal, moment } = require("obsidian");
    var fa = {
      dir: "rtl",
      logoChar: "ن",
      langSwitchLabel: "🌐 EN",
      langSwitchTitle: "Switch to English",
      ribbonTooltip: "خروجی HTML با نورا",
      cmdExportModal: "خروجی HTML از یادداشت فعلی (با پنجره تنظیمات)",
      cmdQuickExport: "خروجی سریع HTML با تنظیمات پیش‌فرض",
      cmdLivePreview: "باز کردن پیش‌نمایش زنده خوانشگر نورا",
      cmdFolderExport: "خروجی دسته‌جمعی HTML از یک پوشه",
      menuExport: "خروجی HTML با نورا",
      menuPreview: "پیش‌نمایش زنده در نورا",
      menuFolderExport: "خروجی دسته‌جمعی HTML از این پوشه (نورا)",
      btnBatchHeader: "📁 کل پوشه",
      btnBatchHeaderTitle: "خروجی دسته‌جمعی کل پوشه",
      folderModalTitle: "خروجی دسته‌جمعی پوشه با نورا",
      folderModalDesc: "همه یادداشت‌های Markdown پوشه انتخاب‌شده در یک فایل HTML واحد و یکپارچه قرار می‌گیرند.",
      sectionNoteOrder: "📑 ترتیب و انتخاب یادداشت‌ها",
      noteOrderHint: "ترتیب فصل‌ها را با دکمه‌های بالا/پایین یا مرتب‌سازی سریع تنظیم کنید.",
      sortAlphaAsc: "آ → ی",
      sortAlphaDesc: "ی → آ",
      sortMtimeDesc: "جدیدترین",
      sortMtimeAsc: "قدیمی‌ترین",
      toggleSelectAll: "انتخاب همه",
      btnMoveUp: "انتقال به بالا",
      btnMoveDown: "انتقال به پایین",
      fieldSelectFolder: "انتخاب پوشه از Vault",
      vaultRootLabel: "ریشه Vault (/)",
      toggleSubfolders: "شامل زیرپوشه‌ها هم باشد",
      togglePreserveTree: "حفظ ساختار زیرپوشه‌ها در خروجی",
      toggleOpenFolder: "باز کردن پوشه خروجی پس از اتمام",
      statFolderNotes: (n) => `📚 ${n} یادداشت Markdown پیدا شد`,
      statExportDest: (p) => `📁 مسیر ذخیره: ${p}`,
      btnStartBatch: "📖 ساخت یک فایل HTML یکپارچه از کل پوشه",
      mergedExportDone: (name, count, path) => `فایل HTML یکپارچه شامل ${count} یادداشت ساخته شد: ${path}`,
      batchProgress: (cur, tot, name) => `در حال تبدیل ${cur} از ${tot}: ${name}`,
      batchDone: (ok, tot, dir) => `خروجی دسته‌جمعی کامل شد: ${ok} از ${tot} فایل در «${dir}» ذخیره شد.`,
      batchNoNotes: "هیچ یادداشت Markdown در پوشه انتخاب‌شده پیدا نشد.",
      noticeOpenMdFirst: "ابتدا یک یادداشت Markdown را باز کنید.",
      noticeDownloaded: (name) => `فایل «${name}» دانلود شد.`,
      noticeSaved: (path) => `فایل HTML با موفقیت ساخته شد:
${path}`,
      noticeError: (err) => `خطا در ساخت فایل HTML: ${err}`,
      // Modal
      modalTitle: "خروجی خوانشگر HTML نورا",
      modalNoteLabel: (path) => `یادداشت انتخاب‌شده: ${path}`,
      sectionCover: "✦ مشخصات جلد و معرفی اثر",
      sectionStyle: "🎨 ظاهر خوانشگر، زبان خروجی و جلد",
      fieldTitle: "عنوان اثر",
      phTitle: "عنوان روی جلد",
      fieldFileName: "نام فایل خروجی (بدون .html)",
      phFileName: "نام فایل هنگام ذخیره",
      fieldExportFolder: "محل ذخیره خروجی (مسیر در Vault)",
      phExportFolder: "خالی = کنار همین یادداشت (مثلاً Nora Exports)",
      fieldDocType: "نوع اثر / برچسب جلد",
      phDocType: "پیش‌فرض: معرفی اثر (مقاله، کتاب، جزوه...)",
      fieldAuthor: "نویسنده / نویسندگان (جداسازی با ؛)",
      phAuthor: "مثلاً سعید قبادی",
      fieldSubtitle: "زیرعنوان یا توضیح کوتاه",
      phSubtitle: "زیرعنوان اختیاری",
      fieldCategory: "موضوع / موضوعات (جداسازی با ؛)",
      phCategory: "مثلاً تاریخ؛ آموزش",
      fieldYear: "سال انتشار / تاریخ",
      phYear: "مثلاً ۱۴۰۵",
      fieldDescription: "معرفی کوتاه روی جلد (اختیاری)",
      phDescription: "چند خط دربارهٔ محتوای این نوشته...",
      fieldTheme: "حالت رنگ",
      fieldPalette: "پالت رنگی",
      fieldCoverStyle: "طرح جلد",
      fieldDirection: "جهت متن",
      fieldFontFamily: "فونت متن",
      fieldFontSize: "اندازه قلم",
      fieldWidth: "عرض صفحه",
      fieldReadingMode: "حالت مطالعه",
      fieldReaderLang: "زبان رابط خوانشگر HTML",
      optLight: "☀️ روز",
      optDark: "🌙 شب",
      palettes: [
        ["default", "یاسی و فیروزه‌ای"],
        ["ocean", "اقیانوسی"],
        ["forest", "جنگلی و زمردی"],
        ["sunset", "غروب گرم"],
        ["royal", "لاجوردی و طلایی"],
        ["plum", "آلویی"],
        ["mono", "کاغذی / خنثی"]
      ],
      covers: [
        ["aurora", "جلد شفق"],
        ["ocean", "جلد اقیانوس"],
        ["botanical", "جلد گیاهی"],
        ["classic", "جلد کلاسیک"],
        ["minimal", "جلد مینیمال"]
      ],
      directions: [
        ["auto", "خودکار"],
        ["rtl", "راست‌چین (RTL)"],
        ["ltr", "چپ‌چین (LTR)"]
      ],
      fontFamilies: [
        ["Vazirmatn", "وزیرمتن (Vazirmatn — فارسی و انگلیسی)"],
        ["Inter", "Inter"],
        ["Tahoma", "Tahoma"],
        ["Georgia", "Georgia"],
        ["system-ui", "فونت سیستم (System UI)"]
      ],
      fontSizes: [
        ["15", "کوچک (15px)"],
        ["16", "معمولی (16px)"],
        ["18", "بزرگ (18px)"],
        ["20", "خیلی بزرگ (20px)"]
      ],
      widths: [
        ["850", "معمولی (850px)"],
        ["100%", "تمام عرض"],
        ["680", "باریک و متمرکز"]
      ],
      readingModes: [
        ["paginated", "فصل‌به‌فصل (صفحه‌بندی)"],
        ["book", "کتابخوان (صفحه‌به‌صفحه با سوایپ)"],
        ["scroll", "تمام اسکرول (پیوسته)"],
        ["focus", "مطالعهٔ خالص (بدون نوار و ابزار)"]
      ],
      readerLangs: [
        ["auto", "تشخیص خودکار از متن"],
        ["fa", "فارسی (FA)"],
        ["en", "انگلیسی (EN)"]
      ],
      toggleEmbed: "تعبیه خودکار عکس‌ها و پیوست‌های Vault داخل HTML (کاملاً آفلاین)",
      toggleOpen: "باز کردن در مرورگر پس از ساخت",
      toggleSaveFrontmatter: "ذخیره مشخصات جلد در Frontmatter یادداشت",
      statWords: (n) => `📄 ${n} واژه`,
      statMinutes: (n) => `⏱ حدود ${n} دقیقه مطالعه`,
      statAttach: (n) => `📎 ${n} پیوست محلی شناسایی شد`,
      btnPreview: "◉ پیش‌نمایش زنده",
      btnDownload: "↓ دانلود مستقیم",
      btnSaveVault: "✦ ذخیره در Vault و ساخت HTML",
      // Preview View
      viewDisplayText: "پیش‌نمایش نورا",
      viewBrandDefault: "پیش‌نمایش خوانشگر نورا",
      viewBrandNote: (name) => `نورا: ${name}`,
      viewExportBtn: "↓ خروجی HTML",
      viewEmptyText: "یک یادداشت Markdown باز کنید تا پیش‌نمایش خوانشگر نورا اینجا نمایش داده شود.",
      // Settings
      settingsHeading: "تنظیمات پلاگین نورا (Nora HTML Exporter)",
      setUiLangName: "زبان رابط کاربری پلاگین",
      setUiLangDesc: "زبان منوها، پنجره خروجی و تنظیمات پلاگین در ابسیدین.",
      setUiLangAuto: "خودکار (بر اساس زبان ابسیدین)",
      setReaderLangName: "زبان پیش‌فرض خوانشگر خروجی HTML",
      setReaderLangDesc: "در حالت «تشخیص خودکار»، زبان دکمه‌ها و برچسب‌های فایل HTML بر اساس زبان متن یادداشت انتخاب می‌شود.",
      setFolderName: "پوشه ذخیره خروجی در Vault",
      setFolderDesc: "نام پوشه‌ای که فایل‌های HTML در آن ذخیره می‌شوند. اگر خالی بماند، کنار همان یادداشت ذخیره می‌شود.",
      setFolderPh: "مثلاً Nora Exports",
      setDocTypeName: "برچسب پیش‌فرض روی جلد (اختیاری)",
      setDocTypeDesc: "اگر خالی بماند، بر اساس زبان خروجی «معرفی اثر» یا «Overview» قرار می‌گیرد.",
      setThemeName: "حالت رنگ پیش‌فرض",
      setPaletteName: "پالت رنگی پیش‌فرض",
      setCoverName: "طرح جلد پیش‌فرض",
      setDirName: "جهت متن پیش‌فرض",
      setFontFamilyName: "فونت پیش‌فرض خوانشگر",
      setReadingModeName: "حالت مطالعه پیش‌فرض",
      setEmbedName: "تعبیه خودکار پیوست‌ها (Base64)",
      setEmbedDesc: "تصاویر، صوت، ویدیو و PDFهای داخل Vault به صورت خودکار داخل فایل HTML قرار می‌گیرند تا فایل کاملاً مستقل و آفلاین باشد.",
      setOpenName: "باز کردن خودکار در مرورگر پس از ذخیره",
      setOpenDesc: "در نسخه دسکتاپ، بلافاصله بعد از ساخت HTML آن را در مرورگر پیش‌فرض سیستم باز می‌کند.",
      setSaveFrontmatterName: "ذخیره خودکار مشخصات جلد در Frontmatter یادداشت",
      setSaveFrontmatterDesc: "هنگام خروجی گرفتن، مشخصات جلد (عنوان، نویسنده، زیرعنوان، موضوع، سال، نوع اثر و توضیحات) را در Properties یادداشت ذخیره می‌کند تا در خروجی‌های بعدی خودکار پر شوند.",
      setChapterHeadingName: "سطح هدینگ شروع فصل در خروجی یکپارچه",
      setChapterHeadingDesc: "عنوان هر فایل به‌عنوان شروع یک فصل درج می‌شود. سطح هدینگ را برای فصل‌ها انتخاب کنید (H1 تا H6).",
      setCustomCssFileName: "انتخاب اسنیپت CSS از Vault (اختیاری)",
      setCustomCssFileDesc: "فقط فایل‌های CSS موجود در پوشه snippets ابسیدین (یا Vault) که نامشان با nora شروع می‌شود نمایش داده می‌شوند (مثل nora-sepia.css).",
      setCustomCssNone: "بدون فایل CSS (غیرفعال)",
      setCustomCssRefresh: "به‌روزرسانی لیست اسنیپت‌ها",
      setRemoteSnippetsName: "قالب‌های آمادهٔ نورا در GitHub",
      setRemoteSnippetsDesc: "قالب‌های CSS مخزن نورا را آنلاین ببینید، پیش‌نمایش بگیرید و در پوشه Snippets ابسیدین دانلود کنید.",
      setRemoteSnippetsBrowse: "مشاهده و دانلود قالب‌ها",
      remoteSnippetsTitle: "قالب‌های آمادهٔ نورا",
      remoteSnippetsLoading: "در حال دریافت فهرست قالب‌ها…",
      remoteSnippetsFailed: "دریافت قالب‌ها ناموفق بود. اتصال اینترنت را بررسی و دوباره تلاش کنید.",
      remoteSnippetPreview: "پیش‌نمایش",
      remoteSnippetDownload: "دانلود و فعال‌سازی",
      remoteSnippetDownloaded: "قالب دانلود و برای خوانشگر فعال شد.",
      remoteSnippetPreviewHint: "این پیش‌نمایش نمونه‌ای از ظاهر متن با قالب انتخاب‌شده است.",
      remoteSnippetRtl: "راست‌چین",
      remoteSnippetLtr: "چپ‌چین",
      remoteSnippetInstalling: "در حال نصب…",
      setCustomCssName: "کد CSS سفارشی (Custom CSS)",
      setCustomCssDesc: "کدهای CSS دلخواه شما که در انتهای استایل خوانشگر HTML تزریق می‌شوند (با اولویت بالاتر از استایل پیش‌فرض و فایل CSS).",
      setCustomCssPh: ".article h1 { color: #c2513d; }\n.article p { text-align: justify; }",
      supportHeading: "همراه ما باشید",
      supportIntro: "آموزش‌ها، تازه‌ها و نکته‌های کاربردی ابسیدین را در کانال‌های ما دنبال کنید.",
      supportJoin: "عضویت در کانال",
      supportDonationTitle: "با همراهی شما، ادامه می‌دهیم",
      supportDonationDesc: "اگر این افزونه برایتان مفید بوده، می‌توانید از ادامهٔ توسعهٔ آن حمایت کنید.",
      supportDonate: "حمایت مالی",
      guideHeading: "راهنمای استفاده از نورا",
      guideIntro: "برای آشنایی با امکانات و روش کار پلاگین، راهنمای زبان دلخواهتان را باز کنید.",
      guideFa: "راهنمای فارسی",
      guideEn: "English Guide",
      guideDownloadedNotice: "راهنمای فارسی نورا در پوشه «Nora Guides» ذخیره شد.",
      guideDownloadFailedNotice: "دانلود خودکار راهنما انجام نشد. می‌توانید از بخش راهنما در تنظیمات دوباره آن را دریافت کنید.",
      changelogTitle: "تغییرات نورا",
      changelogButton: "تغییرات",
      changelogUpdated: "نورا به‌روزرسانی شد؛ تغییرات این نسخه را مرور کنید.",
      remoteSnippetsIntro: "قالبی را انتخاب کنید؛ پیش‌نمایش همان خوانشگر واقعی خروجی است.",
      previewCover: "جلد",
      previewPage: "متن",
      previewDevice: "اندازهٔ صفحه",
      previewDesktop: "دسکتاپ",
      previewMobile: "موبایل",
      themesChecking: "در حال بررسی تازه‌ترین نسخه‌ها در GitHub…",
      themesOnline: "با GitHub هماهنگ است",
      themesRateLimited: "GitHub موقتاً درخواست‌ها را محدود کرده؛ قالب‌های داخلی نمایش داده می‌شوند.",
      themesOffline: "GitHub در دسترس نیست؛ قالب‌های داخلی نمایش داده می‌شوند.",
      retry: "تلاش دوباره",
      themeActive: "فعال",
      themeInstalled: "نصب‌شده",
      themeUpdate: "نسخهٔ تازه",
      themeNew: "جدید",
      themeActivate: "فعال‌سازی",
      themeActiveNow: "قالب فعال است",
      themeDeactivate: "غیرفعال کردن",
      themeDeactivated: "قالب غیرفعال شد.",
      themeUpdateAction: "دریافت نسخهٔ تازه",
      themeUpdateConfirm: "فایل نصب‌شده جایگزین شود؟ (تغییرات دستی پاک می‌شود)",
      themeUpdated: "قالب به‌روزرسانی شد.",
      customCssLabel: "CSS سفارشی",
      activeThemeNote: (name) => `رنگ‌ها و ظاهر را قالب «${name}» تعیین می‌کند؛ پالت زیر هنگام غیرفعال بودن قالب اعمال می‌شود.`,
      themeCardActive: (name) => `قالب فعال: ${name}`,
      themeCardNone: "هنوز قالبی فعال نیست",
      secLanguage: "زبان",
      secThemes: "قالب‌ها و CSS",
      secAppearance: "ظاهر پیش‌فرض خوانشگر",
      secOutput: "خروجی و ذخیره‌سازی",
      settingsTagline: "یادداشت‌هایتان را به کتاب‌خوان‌های زیبا و مستقل HTML تبدیل کنید.",
      userGuide: "راهنما",
      sectionOutput: "خروجی",
      btnBuildBook: (n) => `ساخت کتاب از ${n} یادداشت`,
      close: "بستن",
      changelogVersion: (v) => `نسخهٔ ${v}`,
      changelogNewTitle: "تازه‌ها",
      changelogNew: [
        "گالری قالب‌ها بازطراحی شد: پیش‌نمایش با خوانشگر واقعی، حالت روز و شب، جلد و متن، دسکتاپ و موبایل.",
        "قالب‌های آماده داخل افزونه هم هستند و بدون اینترنت یا هنگام محدودیت GitHub کار می‌کنند.",
        "ظاهر تازهٔ تنظیمات و پنجره‌های خروجی، با انتخاب تصویری پالت و جلد و دکمه‌های همیشه در دسترس.",
        "پنجره‌های زیبا برای یادداشت و هایلایت در خوانشگر خروجی."
      ],
      changelogFixedTitle: "رفع اشکال",
      changelogFixed: [
        "خروجی دوباره دیگر متن قدیمی را به‌خاطر هایلایت‌ها نشان نمی‌دهد.",
        "چاپ و PDF در حالت کتابخوان همهٔ متن را چاپ می‌کند.",
        "توضیحات ⁦%%…%%⁩ و شناسه‌های بلوک (⁦^id⁩) دیگر در خروجی دیده نمی‌شوند.",
        "فهرست‌های تو‌در‌تو، پاورقی‌های خروجی پوشه و پیوندهای داخلی درست شدند.",
        "خروجی سریع نوع اثر یادداشت را حفظ می‌کند و مشخصات اضافه در Properties نوشته نمی‌شود."
      ],
      // Exported Reader UI
      reader: {
        defaultDocType: "معرفی اثر",
        defaultTitle: "مطالعه",
        brand: "📖 نورا | خوانشگر",
        coverJumpTitle: "بازگشت به جلد و معرفی",
        searchPlaceholder: "جست‌وجو در متن… (Enter)",
        smallerTitle: "کوچک‌تر",
        biggerTitle: "بزرگ‌تر",
        paletteAria: "قالب رنگی",
        fontTitle: "فونت متن",
        fontDefault: "فونت پیش‌فرض",
        coverTitle: "طرح جلد",
        themeTitle: "تغییر روز/شب",
        tocBtn: "☷ فهرست",
        tocHeading: "فهرست مطالب",
        tocCloseAria: "بستن فهرست",
        tocTitleInline: "در این نوشته می‌خوانید",
        tocCoverSuffix: "(جلد)",
        hlColorTitle: "رنگ هایلایت",
        hlColors: [["yellow", "زرد"], ["green", "سبز"], ["blue", "آبی"], ["pink", "صورتی"], ["purple", "بنفش"]],
        hlBtn: "🖍 هایلایت",
        commentBtn: "💬 یادداشت",
        markBtn: "🔖 نشانک",
        markRemoveBtn: "🔖 حذف نشانک",
        printBtn: "چاپ / PDF",
        lightboxOpen: "باز کردن تصویر اصلی ↗",
        lightboxClose: "بستن",
        startReading: "شروع مطالعه",
        noBookmarks: "🔖 هنوز نشانکی ثبت نشده است",
        bookmarksLabel: "🔖 نشانک‌ها:",
        clearAllMarks: "حذف همه",
        clearAllConfirm: "همهٔ نشانک‌ها حذف شوند؟",
        delMarkTitle: "حذف این نشانک",
        prev: "قبلی",
        next: "بعدی",
        coverPage: "صفحهٔ معرفی",
        prevSection: "بخش قبلی",
        nextSection: "بخش بعدی",
        sectionOf: (a, b) => `بخش ${a} از ${b}`,
        footerBrand: "نورا · نسخه مطالعه",
        authorSingle: "نویسنده:",
        authorMulti: "نویسندگان:",
        categorySingle: "موضوع:",
        categoryMulti: "موضوعات:",
        yearLabel: "انتشار:",
        minRead: (n) => `⏱ حدود ${n} دقیقه مطالعه`,
        wordCount: (n) => `📄 ${n} واژه`,
        zeroWords: "📄 ۰ واژه",
        bytes: (n) => `${n} بایت`,
        kb: (n) => `${n} کیلوبایت`,
        mb: (n) => `${n} مگابایت`,
        emptyText: "هنوز متنی برای نمایش وجود ندارد.",
        fallbackAttachment: "فایل پیوست",
        imgUnavailable: (name) => `🖼 تصویر <code>${name}</code> در دسترس نیست`,
        imgRemoteFail: "🖼 بارگذاری تصویر اینترنتی ناموفق بود — ",
        imgRemoteOpen: "باز کردن لینک تصویر ↗",
        imgLocalFail: (name) => `🖼 تصویر «${name}» در دسترس نیست.`,
        btnDownload: "↓ دانلود",
        btnOpenDownload: "↓ دریافت / باز کردن",
        btnGetFile: "↓ دریافت فایل",
        pdfPreviewSummary: "👁 مشاهدهٔ پیش‌نمایش PDF در صفحه",
        pdfNotFound: " · (فایل در Vault پیدا نشد)",
        dialogCancel: "انصراف",
        dialogSave: "ذخیره",
        dialogDelete: "حذف",
        dialogClose: "بستن",
        noteDialogTitle: "یادداشت شما",
        alertBookmarkSection: "برای ثبت نشانک، ابتدا وارد یکی از بخش‌ها شوید.",
        alertAnnotateSection: "برای هایلایت یا یادداشت، وارد یکی از بخش‌ها شوید.",
        alertSelectText: "ابتدا بخشی از متن را انتخاب کن.",
        alertSameSection: "متن انتخاب‌شده باید از همین بخش باشد.",
        alertInvalidSelection: "این بخش قبلاً هایلایت شده یا متن معتبری انتخاب نشده است.",
        promptNote: "یادداشتت درباره این بخش",
        titleNoteMark: "برای دیدن یا حذف یادداشت کلیک کن",
        titleHlMark: "برای حذف هایلایت کلیک کن",
        alertNotePrefix: "یادداشت: ",
        confirmDeleteNote: "این یادداشت حذف شود؟",
        confirmDeleteHl: "این هایلایت حذف شود؟",
        searchFound: (cur, tot, sec) => `نتیجه ${cur} از ${tot} — در بخش ${sec} پیدا شد`,
        searchNotFound: "موردی پیدا نشد",
        settingsBtn: "تنظیمات",
        settingsTitle: "تنظیمات نمایش و مطالعه",
        settingsClose: "بستن تنظیمات",
        setAppearance: "حالت نمایش",
        setDay: "☀️ روز",
        setNight: "🌙 شب",
        setFontSize: "اندازه قلم",
        setLineHeight: "فاصله خطوط",
        lhCompact: "فشرده",
        lhNormal: "معمولی",
        lhRelaxed: "راحت",
        setWidth: "عرض صفحه",
        wNarrow: "باریک",
        wNormal: "معمولی",
        wWide: "تمام عرض",
        setReadingMode: "حالت مطالعه",
        rmPaginated: "فصل‌به‌فصل",
        rmBook: "کتابخوان",
        rmScroll: "تمام اسکرول",
        rmFocus: "مطالعهٔ خالص",
        setFontFamily: "قلم متن",
        setPalette: "پالت رنگی",
        setCoverStyle: "طرح جلد",
        setHlColor: "رنگ هایلایت پیش‌فرض",
        resetSettings: "بازنشانی پیش‌فرض",
        printBtnFull: "🖨 چاپ / ذخیره PDF",
        footnotesHeading: "پاورقی‌های این بخش",
        footnoteLabel: "پاورقی",
        footnoteGoTo: "رفتن به پاورقی ↓",
        footnoteBack: "بازگشت به متن",
        footnoteClose: "بستن پاورقی",
        sectionFallback: (n) => `بخش ${n}`,
        copyCode: "کپی",
        copiedCode: "کپی شد ✓"
      }
    };
    module2.exports = { fa };
  }
});

// src/i18n/en.js
var require_en = __commonJS({
  "src/i18n/en.js"(exports2, module2) {
    "use strict";
    var { Plugin, Modal, moment } = require("obsidian");
    var en = {
      dir: "ltr",
      logoChar: "N",
      langSwitchLabel: "🌐 فارسی",
      langSwitchTitle: "تغییر زبان به فارسی",
      ribbonTooltip: "Export HTML with Nora",
      cmdExportModal: "Export current note to HTML (with options)",
      cmdQuickExport: "Quick export current note to HTML",
      cmdLivePreview: "Open Nora live HTML preview",
      cmdFolderExport: "Batch export a folder to HTML",
      menuExport: "Export to HTML (Nora)",
      menuPreview: "Live preview in Nora",
      menuFolderExport: "Batch export folder to HTML (Nora)",
      btnBatchHeader: "📁 Folder",
      btnBatchHeaderTitle: "Batch export entire folder",
      folderModalTitle: "Nora Batch Folder Exporter",
      folderModalDesc: "Combine all Markdown notes in the selected folder into one Nora HTML Reader file.",
      sectionNoteOrder: "📑 Note Order & Selection",
      noteOrderHint: "Sort notes automatically, reorder manually with ↑/↓, or uncheck notes to exclude.",
      sortAlphaAsc: "A → Z",
      sortAlphaDesc: "Z → A",
      sortMtimeDesc: "Newest",
      sortMtimeAsc: "Oldest",
      toggleSelectAll: "Select all",
      btnMoveUp: "Move up",
      btnMoveDown: "Move down",
      fieldSelectFolder: "Select Vault Folder",
      vaultRootLabel: "Vault Root (/)",
      toggleSubfolders: "Include subfolders",
      togglePreserveTree: "Preserve subfolder structure in output",
      toggleOpenFolder: "Open output folder when finished",
      statFolderNotes: (n) => `📚 ${n} Markdown note(s) found`,
      statExportDest: (p) => `📁 Output path: ${p}`,
      btnStartBatch: "📖 Export Entire Folder as One HTML",
      mergedExportDone: (name, count, path) => `Merged HTML with ${count} notes created: ${path}`,
      batchProgress: (cur, tot, name) => `Exporting ${cur} of ${tot}: ${name}`,
      batchDone: (ok, tot, dir) => `Batch export finished: ${ok} of ${tot} file(s) saved to "${dir}".`,
      batchNoNotes: "No Markdown notes found in the selected folder.",
      noticeOpenMdFirst: "Please open a Markdown note first.",
      noticeDownloaded: (name) => `Downloaded "${name}".`,
      noticeSaved: (path) => `HTML exported successfully:
${path}`,
      noticeError: (err) => `Error exporting HTML: ${err}`,
      // Modal
      modalTitle: "Nora HTML Reader Exporter",
      modalNoteLabel: (path) => `Selected note: ${path}`,
      sectionCover: "✦ Cover & Metadata",
      sectionStyle: "🎨 Reader Appearance, Language & Cover",
      fieldTitle: "Title",
      phTitle: "Cover title",
      fieldFileName: "Output filename (without .html)",
      phFileName: "Filename when saved",
      fieldExportFolder: "Export Destination Folder (in Vault)",
      phExportFolder: "Empty = next to note (e.g. Nora Exports)",
      fieldDocType: "Document type / Cover badge",
      phDocType: "Default: Overview (Article, Book, Guide...)",
      fieldAuthor: "Author(s) (separate with ; or ,)",
      phAuthor: "e.g. Jane Doe; John Smith",
      fieldSubtitle: "Subtitle or tagline",
      phSubtitle: "Optional subtitle",
      fieldCategory: "Category / Tags (separate with ; or ,)",
      phCategory: "e.g. History; Research",
      fieldYear: "Year / Date",
      phYear: "e.g. 2026",
      fieldDescription: "Short description on cover (optional)",
      phDescription: "A brief introduction to this document...",
      fieldTheme: "Color Mode",
      fieldPalette: "Color Palette",
      fieldCoverStyle: "Cover Style",
      fieldDirection: "Text Direction",
      fieldFontFamily: "Font Family",
      fieldFontSize: "Font Size",
      fieldWidth: "Page Width",
      fieldReadingMode: "Reading Mode",
      fieldReaderLang: "Exported HTML UI Language",
      optLight: "☀️ Light",
      optDark: "🌙 Dark",
      palettes: [
        ["default", "Lilac & Teal"],
        ["ocean", "Ocean"],
        ["forest", "Forest Emerald"],
        ["sunset", "Warm Sunset"],
        ["royal", "Royal Indigo & Gold"],
        ["plum", "Plum"],
        ["mono", "Paper / Neutral"]
      ],
      covers: [
        ["aurora", "Aurora Cover"],
        ["ocean", "Ocean Cover"],
        ["botanical", "Botanical Cover"],
        ["classic", "Classic Cover"],
        ["minimal", "Minimal Cover"]
      ],
      directions: [
        ["auto", "Auto"],
        ["ltr", "Left-to-Right (LTR)"],
        ["rtl", "Right-to-Left (RTL)"]
      ],
      fontFamilies: [
        ["Vazirmatn", "Vazirmatn (Persian & English)"],
        ["Inter", "Inter"],
        ["Tahoma", "Tahoma"],
        ["Georgia", "Georgia"],
        ["system-ui", "System UI"]
      ],
      fontSizes: [
        ["15", "Small (15px)"],
        ["16", "Normal (16px)"],
        ["18", "Large (18px)"],
        ["20", "Extra Large (20px)"]
      ],
      widths: [
        ["850", "Normal (850px)"],
        ["100%", "Full Width"],
        ["680", "Narrow & Focused"]
      ],
      readingModes: [
        ["paginated", "Paginated (By Section)"],
        ["book", "Book Reader (Page by Page / Swipe)"],
        ["scroll", "Full Scroll (Continuous)"],
        ["focus", "Distraction-free reading"]
      ],
      readerLangs: [
        ["auto", "Auto-detect from note"],
        ["en", "English (EN)"],
        ["fa", "Persian (FA)"]
      ],
      toggleEmbed: "Embed Vault images & attachments as Base64 (fully offline)",
      toggleOpen: "Open in browser after export",
      toggleSaveFrontmatter: "Save cover metadata to note frontmatter",
      statWords: (n) => `📄 ${n} words`,
      statMinutes: (n) => `⏱ ~${n} min read`,
      statAttach: (n) => `📎 ${n} local attachment(s) found`,
      btnPreview: "◉ Live Preview",
      btnDownload: "↓ Direct Download",
      btnSaveVault: "✦ Save to Vault & Export HTML",
      // Preview View
      viewDisplayText: "Nora Preview",
      viewBrandDefault: "Nora Reader Preview",
      viewBrandNote: (name) => `Nora: ${name}`,
      viewExportBtn: "↓ Export HTML",
      viewEmptyText: "Open a Markdown note to see the live Nora Reader preview here.",
      // Settings
      settingsHeading: "Nora HTML Exporter Settings",
      setUiLangName: "Plugin Interface Language",
      setUiLangDesc: "Language for plugin dialogs, preview toolbar, and settings inside Obsidian.",
      setUiLangAuto: "Auto (follow Obsidian language)",
      setReaderLangName: "Default Exported HTML UI Language",
      setReaderLangDesc: "When set to Auto, the exported HTML reader controls and cover labels automatically match the note content language (Persian or English).",
      setFolderName: "Export Folder in Vault",
      setFolderDesc: "Folder where exported HTML files will be saved. Leave blank to save next to the source note.",
      setFolderPh: "e.g. Nora Exports",
      setDocTypeName: "Default Cover Badge (optional)",
      setDocTypeDesc: 'Leave empty to automatically use "Overview" (EN) or "معرفی اثر" (FA).',
      setThemeName: "Default Color Mode",
      setPaletteName: "Default Color Palette",
      setCoverName: "Default Cover Style",
      setDirName: "Default Text Direction",
      setFontFamilyName: "Default Reader Font",
      setReadingModeName: "Default Reading Mode",
      setEmbedName: "Auto-embed Vault Attachments (Base64)",
      setEmbedDesc: "Embed images, audio, video, and PDFs directly inside the HTML file so it works completely offline.",
      setOpenName: "Open in Browser After Saving",
      setOpenDesc: "On desktop, automatically opens the generated HTML file in your default web browser.",
      setSaveFrontmatterName: "Auto-save cover metadata to note frontmatter",
      setSaveFrontmatterDesc: "When exporting, writes entered cover metadata (title, author, subtitle, category, year, docType, description) to the note YAML frontmatter so it is pre-filled next time.",
      setChapterHeadingName: "Chapter heading level for merged export",
      setChapterHeadingDesc: "Each file title starts a new chapter. Choose the heading level (H1–H6).",
      setCustomCssFileName: "Select CSS Snippet from Vault (optional)",
      setCustomCssFileDesc: 'Lists only .css files in Obsidian snippets (or your Vault) whose filename starts with "nora" (e.g., nora-sepia.css).',
      setCustomCssNone: "None (Disabled)",
      setCustomCssRefresh: "Refresh snippets list",
      setRemoteSnippetsName: "Nora themes on GitHub",
      setRemoteSnippetsDesc: "Browse Nora CSS themes online, preview them, and download them into your Obsidian snippets folder.",
      setRemoteSnippetsBrowse: "Browse and download themes",
      remoteSnippetsTitle: "Nora themes",
      remoteSnippetsLoading: "Loading themes…",
      remoteSnippetsFailed: "Could not load themes. Check your internet connection and try again.",
      remoteSnippetPreview: "Preview",
      remoteSnippetDownload: "Download & activate",
      remoteSnippetDownloaded: "Theme downloaded and activated for the reader.",
      remoteSnippetPreviewHint: "This is a sample preview of the selected theme.",
      remoteSnippetRtl: "RTL",
      remoteSnippetLtr: "LTR",
      remoteSnippetInstalling: "Installing…",
      setCustomCssName: "Custom CSS",
      setCustomCssDesc: "Inline CSS rules injected at the end of the exported HTML reader stylesheet (overrides default styles and custom CSS file).",
      setCustomCssPh: ".article h1 { color: #c2513d; }\n.article p { text-align: justify; }",
      supportHeading: "Stay Connected",
      supportIntro: "Follow our channels for Obsidian tutorials, updates, and practical tips.",
      supportJoin: "Join channel",
      supportDonationTitle: "Your support keeps us going",
      supportDonationDesc: "If this plugin is useful, you can support its continued development.",
      supportDonate: "Support us",
      guideHeading: "Nora User Guides",
      guideIntro: "Open the guide in your preferred language to learn how to use Nora.",
      guideFa: "راهنمای فارسی",
      guideEn: "English Guide",
      guideDownloadedNotice: "The Nora user guide was saved in the “Nora Guides” folder.",
      guideDownloadFailedNotice: "The guide could not be downloaded automatically. You can try again from Settings.",
      changelogTitle: "Nora Changelog",
      changelogButton: "Changelog",
      changelogUpdated: "Nora has been updated. Review what is new in this version.",
      remoteSnippetsIntro: "Pick a theme. The preview is the real exported reader.",
      previewCover: "Cover",
      previewPage: "Page",
      previewDevice: "Screen size",
      previewDesktop: "Desktop",
      previewMobile: "Mobile",
      themesChecking: "Checking GitHub for the latest versions…",
      themesOnline: "Up to date with GitHub",
      themesRateLimited: "GitHub is limiting requests right now; showing the built-in themes.",
      themesOffline: "GitHub is unreachable; showing the built-in themes.",
      retry: "Try again",
      themeActive: "Active",
      themeInstalled: "Installed",
      themeUpdate: "Update",
      themeNew: "New",
      themeActivate: "Activate",
      themeActiveNow: "Theme is active",
      themeDeactivate: "Deactivate",
      themeDeactivated: "Theme deactivated.",
      themeUpdateAction: "Get the new version",
      themeUpdateConfirm: "Replace the installed file? (manual edits are lost)",
      themeUpdated: "Theme updated.",
      customCssLabel: "Custom CSS",
      activeThemeNote: (name) => `The “${name}” theme sets colors and style; the palette below applies when no theme is active.`,
      themeCardActive: (name) => `Active theme: ${name}`,
      themeCardNone: "No theme is active yet",
      secLanguage: "Language",
      secThemes: "Themes and CSS",
      secAppearance: "Default reader appearance",
      secOutput: "Export and saving",
      settingsTagline: "Turn your notes into beautiful, self-contained HTML readers.",
      userGuide: "Guide",
      sectionOutput: "Output",
      btnBuildBook: (n) => `Build a book from ${n} notes`,
      close: "Close",
      changelogVersion: (v) => `Version ${v}`,
      changelogNewTitle: "New",
      changelogNew: [
        "Redesigned theme gallery: live preview in the real reader, light and dark, cover and page, desktop and mobile.",
        "Ready-made themes are bundled, so they work offline or when GitHub limits requests.",
        "Refreshed settings and export windows with visual palette and cover pickers and always-visible actions.",
        "Styled note and highlight dialogs in the exported reader."
      ],
      changelogFixedTitle: "Fixes",
      changelogFixed: [
        "Re-exporting no longer shows old text because of saved highlights.",
        "Print and PDF in book mode now include the whole text.",
        "%%comments%% and block IDs (^id) no longer appear in exports.",
        "Nested lists, folder-export footnotes and internal links work.",
        "Quick export keeps the note’s document type and no longer adds extra properties."
      ],
      // Exported Reader UI
      reader: {
        defaultDocType: "Overview",
        defaultTitle: "Reading",
        brand: "📖 Nora | Reader",
        coverJumpTitle: "Back to cover",
        searchPlaceholder: "Search in text… (Enter)",
        smallerTitle: "Decrease font size",
        biggerTitle: "Increase font size",
        paletteAria: "Color palette",
        fontTitle: "Font family",
        fontDefault: "Default Font",
        coverTitle: "Cover style",
        themeTitle: "Toggle light/dark mode",
        tocBtn: "☷ Contents",
        tocHeading: "Table of Contents",
        tocCloseAria: "Close contents",
        tocTitleInline: "In this document",
        tocCoverSuffix: "(Cover)",
        hlColorTitle: "Highlight color",
        hlColors: [["yellow", "Yellow"], ["green", "Green"], ["blue", "Blue"], ["pink", "Pink"], ["purple", "Purple"]],
        hlBtn: "🖍 Highlight",
        commentBtn: "💬 Note",
        markBtn: "🔖 Bookmark",
        markRemoveBtn: "🔖 Remove Bookmark",
        printBtn: "Print / PDF",
        lightboxOpen: "Open original image ↗",
        lightboxClose: "Close",
        startReading: "Start Reading",
        noBookmarks: "🔖 No bookmarks yet",
        bookmarksLabel: "🔖 Bookmarks:",
        clearAllMarks: "Clear all",
        clearAllConfirm: "Remove all bookmarks?",
        delMarkTitle: "Remove bookmark",
        prev: "Previous",
        next: "Next",
        coverPage: "Cover Page",
        prevSection: "Previous Section",
        nextSection: "Next Section",
        sectionOf: (a, b) => `Section ${a} of ${b}`,
        footerBrand: "Nora · Reader Edition",
        authorSingle: "Author:",
        authorMulti: "Authors:",
        categorySingle: "Topic:",
        categoryMulti: "Topics:",
        yearLabel: "Published:",
        minRead: (n) => `⏱ ~${n} min read`,
        wordCount: (n) => `📄 ${n} words`,
        zeroWords: "📄 0 words",
        bytes: (n) => `${n} B`,
        kb: (n) => `${n} KB`,
        mb: (n) => `${n} MB`,
        emptyText: "No content to display yet.",
        fallbackAttachment: "Attachment",
        imgUnavailable: (name) => `🖼 Image <code>${name}</code> is unavailable`,
        imgRemoteFail: "🖼 Failed to load remote image — ",
        imgRemoteOpen: "Open image link ↗",
        imgLocalFail: (name) => `🖼 Image "${name}" is unavailable.`,
        btnDownload: "↓ Download",
        btnOpenDownload: "↓ Open / Download",
        btnGetFile: "↓ Download File",
        pdfPreviewSummary: "👁 Preview PDF inline",
        pdfNotFound: " · (File not found in Vault)",
        dialogCancel: "Cancel",
        dialogSave: "Save",
        dialogDelete: "Delete",
        dialogClose: "Close",
        noteDialogTitle: "Your note",
        alertBookmarkSection: "Please navigate into a section first to add a bookmark.",
        alertAnnotateSection: "Please navigate into a section first to highlight or add a note.",
        alertSelectText: "Please select some text first.",
        alertSameSection: "Selected text must be within the current section.",
        alertInvalidSelection: "This selection is already highlighted or invalid.",
        promptNote: "Note for this selection",
        titleNoteMark: "Click to view or remove note",
        titleHlMark: "Click to remove highlight",
        alertNotePrefix: "Note: ",
        confirmDeleteNote: "Remove this note?",
        confirmDeleteHl: "Remove this highlight?",
        searchFound: (cur, tot, sec) => `Match ${cur} of ${tot} — found in section ${sec}`,
        searchNotFound: "No matches found",
        settingsBtn: "Settings",
        settingsTitle: "Reading & Display Settings",
        settingsClose: "Close settings",
        setAppearance: "Appearance",
        setDay: "☀️ Light",
        setNight: "🌙 Dark",
        setFontSize: "Font Size",
        setLineHeight: "Line Spacing",
        lhCompact: "Compact",
        lhNormal: "Normal",
        lhRelaxed: "Relaxed",
        setWidth: "Page Width",
        wNarrow: "Narrow",
        wNormal: "Normal",
        wWide: "Full",
        setReadingMode: "Reading Mode",
        rmPaginated: "Paginated",
        rmBook: "Book",
        rmScroll: "Full Scroll",
        rmFocus: "Focus reading",
        setFontFamily: "Font Family",
        setPalette: "Color Palette",
        setCoverStyle: "Cover Style",
        setHlColor: "Default Highlight Color",
        resetSettings: "Reset Defaults",
        printBtnFull: "🖨 Print / Save PDF",
        footnotesHeading: "Footnotes",
        footnoteLabel: "Footnote",
        footnoteGoTo: "Jump to footnote ↓",
        footnoteBack: "Back to text",
        footnoteClose: "Close footnote",
        sectionFallback: (n) => `Section ${n}`,
        copyCode: "Copy",
        copiedCode: "Copied ✓"
      }
    };
    module2.exports = { en };
  }
});

// src/i18n/index.js
var require_i18n = __commonJS({
  "src/i18n/index.js"(exports2, module2) {
    "use strict";
    var I18N = { fa: require_fa().fa, en: require_en().en };
    module2.exports = { I18N };
  }
});

// src/utils/language.js
var require_language = __commonJS({
  "src/utils/language.js"(exports2, module2) {
    "use strict";
    var { moment } = require("obsidian");
    var { stripFrontmatter } = require_text();
    var { fa } = require_fa();
    var { I18N } = require_i18n();
    function resolveUiLang(settingVal) {
      if (settingVal === "fa" || settingVal === "en") return settingVal;
      try {
        const obsLang = moment && typeof moment.locale === "function" && moment.locale() || typeof document !== "undefined" && document.documentElement && document.documentElement.lang || "";
        if (/^fa/i.test(obsLang)) return "fa";
        if (obsLang) return "en";
      } catch (e) {
      }
      return "fa";
    }
    function detectContentLanguage(md) {
      const plain = stripFrontmatter(md).replace(/```[\s\S]*?```/g, " ").replace(/https?:\/\/\S+/gi, " ");
      const faMatches = plain.match(/[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]/g) || [];
      const enMatches = plain.match(/[A-Za-z]/g) || [];
      if (faMatches.length === 0 && enMatches.length === 0) return "fa";
      return faMatches.length >= enMatches.length * 0.35 ? "fa" : "en";
    }
    function resolveReaderLang(settingVal, md, fallbackUiLang = "fa") {
      if (settingVal === "fa" || settingVal === "en") return settingVal;
      return detectContentLanguage(md) || fallbackUiLang;
    }
    function fmtNum(n, lang) {
      return Number(n || 0).toLocaleString(lang === "fa" ? "fa-IR" : "en-US");
    }
    function formatBytes(bytes, lang) {
      const b = Number(bytes || 0);
      const r = I18N[lang].reader;
      if (!b) return "";
      if (b < 1024) return r.bytes(fmtNum(b, lang));
      if (b < 1024 * 1024) {
        const val2 = (b / 1024).toFixed(1);
        return r.kb(lang === "fa" ? val2.replace(".", "٫") : val2);
      }
      const val = (b / (1024 * 1024)).toFixed(1);
      return r.mb(lang === "fa" ? val.replace(".", "٫") : val);
    }
    module2.exports = { resolveUiLang, detectContentLanguage, resolveReaderLang, fmtNum, formatBytes };
  }
});

// src/attachments/media-types.js
var require_media_types = __commonJS({
  "src/attachments/media-types.js"(exports2, module2) {
    "use strict";
    var MIME_MAP = {
      png: "image/png",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      gif: "image/gif",
      webp: "image/webp",
      svg: "image/svg+xml",
      bmp: "image/bmp",
      avif: "image/avif",
      ico: "image/x-icon",
      tif: "image/tiff",
      tiff: "image/tiff",
      heic: "image/heic",
      mp3: "audio/mpeg",
      wav: "audio/wav",
      ogg: "audio/ogg",
      m4a: "audio/mp4",
      aac: "audio/aac",
      flac: "audio/flac",
      opus: "audio/opus",
      weba: "audio/webm",
      mp4: "video/mp4",
      webm: "video/webm",
      mov: "video/quicktime",
      ogv: "video/ogg",
      m4v: "video/x-m4v",
      mkv: "video/x-matroska",
      pdf: "application/pdf",
      txt: "text/plain",
      md: "text/markdown",
      json: "application/json",
      zip: "application/zip",
      docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    };
    var IMG_EXTS = /* @__PURE__ */ new Set(["png", "jpg", "jpeg", "gif", "webp", "svg", "bmp", "avif", "ico", "tif", "tiff", "heic"]);
    var AUDIO_EXTS = /* @__PURE__ */ new Set(["mp3", "wav", "ogg", "m4a", "aac", "flac", "opus", "weba"]);
    var VIDEO_EXTS = /* @__PURE__ */ new Set(["mp4", "webm", "mov", "ogv", "m4v", "mkv"]);
    module2.exports = { MIME_MAP, IMG_EXTS, AUDIO_EXTS, VIDEO_EXTS };
  }
});

// src/utils/hash.js
var require_hash = __commonJS({
  "src/utils/hash.js"(exports2, module2) {
    "use strict";
    function arrayBufferToBase64(buffer) {
      const bytes = new Uint8Array(buffer);
      const chunkSize = 32768;
      let binary = "";
      for (let i = 0; i < bytes.length; i += chunkSize) {
        const sub = bytes.subarray(i, i + chunkSize);
        binary += String.fromCharCode.apply(null, sub);
      }
      return btoa(binary);
    }
    function shortHash(str) {
      let h = 5381;
      for (let i = 0; i < str.length; i++) h = (h << 5) + h ^ str.charCodeAt(i);
      return (h >>> 0).toString(36);
    }
    module2.exports = { arrayBufferToBase64, shortHash };
  }
});

// src/utils/preprocess.js
var require_preprocess = __commonJS({
  "src/utils/preprocess.js"(exports2, module2) {
    "use strict";
    function fenceOpen(line) {
      const match = String(line).trim().match(/^(`{3,}|~{3,})(.*)$/);
      if (!match || match[1][0] === "`" && match[2].includes("`")) return null;
      return { char: match[1][0], len: match[1].length, info: match[2].trim() };
    }
    function isFenceClose(line, fence) {
      const t = String(line).trim();
      return t.length >= fence.len && t === fence.char.repeat(t.length);
    }
    var toLines = (md) => String(md || "").replace(/\r\n?/g, "\n").split("\n");
    function stripHiddenSyntax(md) {
      const out = [];
      let fence = null;
      let closer = "";
      for (const line of toLines(md)) {
        if (fence) {
          out.push(line);
          if (isFenceClose(line, fence)) fence = null;
          continue;
        }
        if (!closer) {
          fence = fenceOpen(line);
          if (fence) {
            out.push(line);
            continue;
          }
        }
        let kept = "";
        let changed = Boolean(closer);
        for (let i = 0; i < line.length; ) {
          if (closer) {
            const end = line.indexOf(closer, i);
            if (end === -1) break;
            i = end + closer.length;
            closer = "";
          } else if (line[i] === "`") {
            const run = line.slice(i).match(/^`+/)[0];
            const end = line.indexOf(run, i + run.length);
            const stop = end === -1 ? i + run.length : end + run.length;
            kept += line.slice(i, stop);
            i = stop;
          } else if (line.startsWith("%%", i) || line.startsWith("<!--", i)) {
            closer = line[i] === "%" ? "%%" : "-->";
            i += closer === "%%" ? 2 : 4;
            changed = true;
          } else {
            const size = line[i] === "\\" ? 2 : 1;
            kept += line.slice(i, i + size);
            i += size;
          }
        }
        const withoutId = kept.replace(/(^|\s)\^[A-Za-z0-9-]+\s*$/, "");
        if (withoutId !== kept) changed = true;
        if (!changed) out.push(line);
        else if (withoutId.trim()) out.push(withoutId.replace(/\s+$/, ""));
      }
      return out.join("\n");
    }
    function namespaceFootnotes(md, prefix) {
      let fence = null;
      return toLines(md).map((line) => {
        if (fence) {
          if (isFenceClose(line, fence)) fence = null;
          return line;
        }
        fence = fenceOpen(line);
        if (fence) return line;
        return line.replace(/(`+)[\s\S]*?\1|\[\^([^\]\s]+)\]/g, (match, tick, key) => key ? `[^${prefix}-${key}]` : match);
      }).join("\n");
    }
    function closeOpenFences(md) {
      let fence = null;
      for (const line of toLines(md)) {
        if (!fence) fence = fenceOpen(line);
        else if (isFenceClose(line, fence)) fence = null;
      }
      return fence ? `${md}
${fence.char.repeat(fence.len)}` : md;
    }
    module2.exports = { fenceOpen, isFenceClose, stripHiddenSyntax, namespaceFootnotes, closeOpenFences };
  }
});

// src/attachments/resolve.js
var require_resolve = __commonJS({
  "src/attachments/resolve.js"(exports2, module2) {
    "use strict";
    var { TFile, normalizePath } = require("obsidian");
    var { MIME_MAP } = require_media_types();
    var { normPath, decodeURIComponentSafe } = require_text();
    var { arrayBufferToBase64 } = require_hash();
    var { stripHiddenSyntax } = require_preprocess();
    var NOTE_EXTENSIONS = /* @__PURE__ */ new Set(["md", "canvas"]);
    function collectLocalTargets(md, { embedsOnly = false } = {}) {
      const targets = /* @__PURE__ */ new Set();
      const cleanMd = stripHiddenSyntax(md).replace(/(`{3,}|~{3,})[\s\S]*?\1/g, "").replace(/`[^`\n]*`/g, "");
      const add = (raw) => {
        const t = String(raw || "").trim().replace(/^<|>$/g, "").trim();
        if (!t || /^(https?:\/\/|data:|mailto:|#)/i.test(t)) return;
        targets.add(t);
      };
      let m;
      const wikiRe = /!\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g;
      while (m = wikiRe.exec(cleanMd)) add(m[1]);
      const mdImgRe = /!\[[^\]]*\]\((?:<([^>]+)>|([^)\r\n]+?)(?:\s+"[^"]*")?)\)/g;
      while (m = mdImgRe.exec(cleanMd)) add(m[1] || m[2]);
      if (!embedsOnly) {
        const mdLinkRe = /(?<!!)\[[^\]]+\]\((?:<([^>]+)>|([^)\r\n]+?)(?:\s+"[^"]*")?)\)/g;
        while (m = mdLinkRe.exec(cleanMd)) add(m[1] || m[2]);
      }
      return [...targets];
    }
    function resolveVaultFile(app, rawTarget, sourcePath) {
      const cleanTarget = decodeURIComponentSafe(String(rawTarget || "").trim().replace(/^<|>$/g, "").split("#")[0].split("?")[0]);
      if (!cleanTarget) return null;
      let tfile = app.metadataCache.getFirstLinkpathDest(cleanTarget, sourcePath || "");
      if (tfile instanceof TFile) return tfile;
      const normalized = normalizePath(cleanTarget.replace(/^\.\//, ""));
      const direct = app.vault.getAbstractFileByPath(normalized);
      if (direct instanceof TFile) return direct;
      if (sourcePath) {
        const sourceDir = sourcePath.includes("/") ? sourcePath.slice(0, sourcePath.lastIndexOf("/")) : "";
        if (sourceDir) {
          const relDirect = app.vault.getAbstractFileByPath(normalizePath(`${sourceDir}/${cleanTarget}`));
          if (relDirect instanceof TFile) return relDirect;
        }
      }
      const baseName = normalized.split("/").pop();
      if (baseName && baseName !== cleanTarget) {
        const byBase = app.metadataCache.getFirstLinkpathDest(baseName, sourcePath || "");
        if (byBase instanceof TFile) return byBase;
      }
      return null;
    }
    async function resolveAttachmentsMap(app, md, sourceFile, { forExport = true, embedAttachments = true } = {}) {
      const map = /* @__PURE__ */ new Map();
      const targets = collectLocalTargets(md);
      const embedded = new Set(collectLocalTargets(md, { embedsOnly: true }));
      const sourcePath = sourceFile ? sourceFile.path : "";
      for (const rawTarget of targets) {
        const tfile = resolveVaultFile(app, rawTarget, sourcePath);
        if (!tfile) continue;
        const ext = (tfile.extension || "").toLowerCase();
        if (NOTE_EXTENSIONS.has(ext) && !embedded.has(rawTarget)) continue;
        const mime = MIME_MAP[ext] || "application/octet-stream";
        const entry = {
          name: tfile.name,
          relPath: tfile.path,
          size: tfile.stat ? tfile.stat.size : 0,
          type: mime,
          resourceUrl: app.vault.getResourcePath(tfile),
          dataUrl: ""
        };
        if (forExport && embedAttachments) {
          try {
            const bin = await app.vault.readBinary(tfile);
            const b64 = arrayBufferToBase64(bin);
            entry.dataUrl = `data:${mime};base64,${b64}`;
          } catch (err) {
            console.warn("[Nora] Failed to embed attachment:", tfile.path, err);
          }
        }
        map.set(normPath(rawTarget), entry);
      }
      return map;
    }
    module2.exports = { collectLocalTargets, resolveVaultFile, resolveAttachmentsMap };
  }
});

// src/markdown/mermaid.js
var require_mermaid = __commonJS({
  "src/markdown/mermaid.js"(exports2, module2) {
    "use strict";
    var { loadMermaid } = require("obsidian");
    var { stripFrontmatter } = require_text();
    var { fenceOpen, isFenceClose } = require_preprocess();
    async function renderMermaidBlocksMap(md) {
      const map = /* @__PURE__ */ new Map();
      const lines = stripFrontmatter(md).replace(/\r/g, "").split("\n");
      const codes = /* @__PURE__ */ new Set();
      let i = 0;
      while (i < lines.length) {
        const fence = fenceOpen(lines[i]);
        if (fence) {
          const code = [];
          i++;
          while (i < lines.length && !isFenceClose(lines[i], fence)) code.push(lines[i++]);
          if (i < lines.length) i++;
          if (/^mermaid(?:\s|$|\{)/i.test(fence.info)) {
            const raw = code.join("\n").trim();
            if (raw) codes.add(raw);
          }
          continue;
        }
        i++;
      }
      if (!codes.size || typeof loadMermaid !== "function") return map;
      try {
        const mermaid = await loadMermaid();
        if (!mermaid || typeof mermaid.render !== "function") return map;
        const previous = mermaid.mermaidAPI && typeof mermaid.mermaidAPI.getSiteConfig === "function" ? mermaid.mermaidAPI.getSiteConfig() : null;
        const renderWithTheme = async (raw, theme, id) => {
          try {
            if (typeof mermaid.initialize === "function") {
              mermaid.initialize({ startOnLoad: false, theme, securityLevel: "loose" });
            }
            const res = await mermaid.render(id, raw);
            return typeof res === "string" ? res : res && res.svg ? res.svg : "";
          } catch (err) {
            console.warn("[Nora] Mermaid render failed:", err);
            const stray = document.getElementById("d" + id) || document.getElementById(id);
            if (stray) stray.remove();
            return "";
          }
        };
        let idx = 0;
        const stamp = Date.now();
        for (const raw of codes) {
          const n = idx++;
          const light = await renderWithTheme(raw, "default", `nora-mmd-l-${stamp}-${n}`);
          const dark = await renderWithTheme(raw, "dark", `nora-mmd-d-${stamp}-${n}`);
          if (light || dark) {
            map.set(raw, { light: light || dark, dark: dark || light });
          }
        }
        if (typeof mermaid.initialize === "function") {
          const obsDark = document.body && document.body.classList.contains("theme-dark");
          mermaid.initialize(previous || { startOnLoad: false, theme: obsDark ? "dark" : "default" });
        }
      } catch (err) {
        console.warn("[Nora] Could not load Obsidian Mermaid:", err);
      }
      return map;
    }
    module2.exports = { renderMermaidBlocksMap };
  }
});

// src/markdown/math.js
var require_math = __commonJS({
  "src/markdown/math.js"(exports2, module2) {
    "use strict";
    var { loadMathJax, renderMath, finishRenderMath } = require("obsidian");
    var { stripFrontmatter } = require_text();
    var { fenceOpen, isFenceClose } = require_preprocess();
    var INLINE_DISPLAY_MATH_RE = /(?<!\\)\$\$([^\n$]+?)(?<!\\)\$\$/g;
    var INLINE_MATH_RE = /(?<!\\)\$(?!\s)((?:\\.|[^$\\\n])+?)(?<!\s)(?<!\\)\$(?!\d)/g;
    function collectMathExpressions(md) {
      const lines = stripFrontmatter(md).replace(/\r/g, "").split("\n");
      const seen = /* @__PURE__ */ new Set();
      const items = [];
      const pushItem = (tex, display) => {
        const clean = String(tex || "").trim();
        if (!clean) return;
        const key = (display ? "D::" : "I::") + clean;
        if (seen.has(key)) return;
        seen.add(key);
        items.push({ tex: clean, display, key });
      };
      let i = 0;
      while (i < lines.length) {
        const t = lines[i].trim();
        const fence = fenceOpen(t);
        if (fence) {
          i++;
          while (i < lines.length && !isFenceClose(lines[i], fence)) i++;
          if (i < lines.length) i++;
          continue;
        }
        if (/^\$\$/.test(t)) {
          const single = t.match(/^\$\$(.+)\$\$$/);
          if (single) {
            pushItem(single[1], true);
            i++;
            continue;
          }
          const buf = [];
          const firstRest = t.slice(2).trim();
          if (firstRest) buf.push(firstRest);
          i++;
          while (i < lines.length) {
            const cur = lines[i].trim();
            if (cur === "$$") {
              i++;
              break;
            }
            if (/\$\$$/.test(cur)) {
              const before = cur.slice(0, -2).trim();
              if (before) buf.push(before);
              i++;
              break;
            }
            buf.push(lines[i]);
            i++;
          }
          pushItem(buf.join("\n"), true);
          continue;
        }
        const noCode = lines[i].replace(/`[^`]+`/g, " ");
        let m;
        INLINE_DISPLAY_MATH_RE.lastIndex = 0;
        while (m = INLINE_DISPLAY_MATH_RE.exec(noCode)) pushItem(m[1], true);
        const noDouble = noCode.replace(INLINE_DISPLAY_MATH_RE, " ");
        INLINE_MATH_RE.lastIndex = 0;
        while (m = INLINE_MATH_RE.exec(noDouble)) pushItem(m[1], false);
        i++;
      }
      return items;
    }
    async function renderMathBlocksMap(md) {
      const map = /* @__PURE__ */ new Map();
      const items = collectMathExpressions(md);
      if (!items.length) return map;
      try {
        if (typeof loadMathJax === "function") {
          await loadMathJax();
        }
      } catch (err) {
        console.warn("[Nora] Could not load Obsidian MathJax:", err);
      }
      const mjx = window.MathJax;
      const renderOne = async (tex, display) => {
        if (mjx && typeof mjx.tex2svg === "function") {
          try {
            const node = mjx.tex2svg(tex, { display });
            const svg = node && node.querySelector ? node.querySelector("svg") : null;
            if (svg) return svg.outerHTML;
          } catch (e) {
          }
        }
        if (mjx && typeof mjx.tex2mml === "function") {
          try {
            const mml = mjx.tex2mml(tex, { display });
            if (mml && /<math[\s>]/i.test(mml)) return mml;
          } catch (e) {
          }
        }
        if (typeof renderMath === "function") {
          try {
            const el = renderMath(tex, display);
            if (typeof finishRenderMath === "function") {
              await finishRenderMath();
            }
            if (el) {
              const svg = el.querySelector("svg");
              if (svg) return svg.outerHTML;
              const mml = el.querySelector("mjx-assistive-mml math, math");
              if (mml) {
                if (display && !mml.getAttribute("display")) {
                  mml.setAttribute("display", "block");
                }
                return mml.outerHTML;
              }
            }
          } catch (e) {
            console.warn("[Nora] renderMath failed:", e);
          }
        }
        return "";
      };
      for (const item of items) {
        const rendered = await renderOne(item.tex, item.display);
        if (rendered) map.set(item.key, rendered);
      }
      return map;
    }
    module2.exports = { INLINE_DISPLAY_MATH_RE, INLINE_MATH_RE, collectMathExpressions, renderMathBlocksMap };
  }
});

// src/utils/custom-css.js
var require_custom_css = __commonJS({
  "src/utils/custom-css.js"(exports2, module2) {
    "use strict";
    var { TFile, TFolder, normalizePath } = require("obsidian");
    async function listVaultCssSnippets(app) {
      const seen = /* @__PURE__ */ new Set();
      const items = [];
      const configDir = app.vault && app.vault.configDir || ".obsidian";
      const snippetsDir = normalizePath(`${configDir}/snippets`);
      const isNoraCss = (name) => Boolean(name) && !name.startsWith(".") && /^nora/i.test(name);
      try {
        if (await app.vault.adapter.exists(snippetsDir)) {
          const listed = await app.vault.adapter.list(snippetsDir);
          const files = listed && Array.isArray(listed.files) ? listed.files : [];
          for (const fPath of files) {
            if (/\.css$/i.test(fPath)) {
              const norm = normalizePath(fPath);
              const name = norm.split("/").pop() || "";
              if (!isNoraCss(name)) continue;
              if (!seen.has(norm)) {
                seen.add(norm);
                items.push({ path: norm, label: `🎨 ${name}` });
              }
            }
          }
        }
      } catch (err) {
        console.warn("[Nora] Failed to list snippets folder:", err);
      }
      for (const candidateDir of ["Snippets", "snippets"]) {
        try {
          const folder = app.vault.getAbstractFileByPath(candidateDir);
          if (folder instanceof TFolder) {
            for (const child of folder.children || []) {
              if (child instanceof TFile && child.extension && child.extension.toLowerCase() === "css") {
                const norm = normalizePath(child.path);
                const name = child.name || "";
                if (!isNoraCss(name)) continue;
                if (!seen.has(norm)) {
                  seen.add(norm);
                  items.push({ path: norm, label: `📄 ${norm}` });
                }
              }
            }
          }
        } catch (err) {
        }
      }
      return items.sort((a, b) => a.label.localeCompare(b.label));
    }
    async function resolveCustomCss(app, settings) {
      const parts = [];
      let name = "";
      const rawPath = String(settings && settings.customCssPath || "").trim();
      if (rawPath) {
        const cleanPath = normalizePath(rawPath);
        try {
          if (await app.vault.adapter.exists(cleanPath)) {
            const fileCss = await app.vault.adapter.read(cleanPath);
            if (fileCss && fileCss.trim()) {
              parts.push(fileCss.trim());
              const base = (cleanPath.split("/").pop() || "").replace(/\.css$/i, "").trim();
              if (base) name = base;
            }
          }
        } catch (err) {
          console.warn("[Nora] Failed to read custom CSS file:", cleanPath, err);
        }
      }
      const inlineCss = String(settings && settings.customCss || "").trim();
      if (inlineCss) parts.push(inlineCss);
      if (!parts.length) return { css: "", name: "" };
      return {
        css: "\n/* ===== Custom User CSS ===== */\n" + parts.join("\n\n").replace(/<\/style/gi, "<\\/style"),
        name
      };
    }
    module2.exports = { listVaultCssSnippets, resolveCustomCss };
  }
});

// src/metadata/stats.js
var require_stats = __commonJS({
  "src/metadata/stats.js"(exports2, module2) {
    "use strict";
    var { fmtNum } = require_language();
    var { esc, parseMultiList } = require_text();
    var { I18N } = require_i18n();
    function calcStats(md) {
      const plain = String(md || "").replace(/```[\s\S]*?```/g, " ").replace(/`[^`]*`/g, " ").replace(/\[\s*!\[[^\]]*\]\([^\r\n]+?\)\s*\]\([^\r\n]+?\)/g, " ").replace(/!\[\[[^\]]*\]\]/g, " ").replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/https?:\/\/\S+/gi, " ").replace(/[#>*_`|[\]()!-]+/g, " ").trim();
      const words = plain ? (plain.match(/\S+/g) || []).length : 0;
      const minutes = words ? Math.max(1, Math.ceil(words / 220)) : 0;
      return { words, minutes };
    }
    function buildMetaChipsHtml(meta, stats, lang) {
      const r = I18N[lang].reader;
      const chips = [];
      const authors = parseMultiList(meta.author);
      const categories = parseMultiList(meta.category);
      if (authors.length === 1) {
        chips.push(`<span class="meta-chip"><b>${esc(r.authorSingle)}</b> ${esc(authors[0])}</span>`);
      } else if (authors.length > 1) {
        chips.push(`<span class="meta-chip meta-group"><b>${esc(r.authorMulti)}</b> ${authors.map((a) => `<span class="meta-tag">${esc(a)}</span>`).join("")}</span>`);
      }
      if (categories.length === 1) {
        chips.push(`<span class="meta-chip"><b>${esc(r.categorySingle)}</b> ${esc(categories[0])}</span>`);
      } else if (categories.length > 1) {
        chips.push(`<span class="meta-chip meta-group"><b>${esc(r.categoryMulti)}</b> ${categories.map((c) => `<span class="meta-tag">${esc(c)}</span>`).join("")}</span>`);
      }
      if (meta.year) {
        chips.push(`<span class="meta-chip"><b>${esc(r.yearLabel)}</b> ${esc(meta.year)}</span>`);
      }
      if (stats.words > 0) {
        chips.push(`<span class="meta-chip stat">${esc(r.minRead(fmtNum(stats.minutes, lang)))}</span>`);
        chips.push(`<span class="meta-chip stat">${esc(r.wordCount(fmtNum(stats.words, lang)))}</span>`);
      } else {
        chips.push(`<span class="meta-chip stat">${esc(r.zeroWords)}</span>`);
      }
      return chips.join("");
    }
    module2.exports = { calcStats, buildMetaChipsHtml };
  }
});

// src/attachments/detect.js
var require_detect = __commonJS({
  "src/attachments/detect.js"(exports2, module2) {
    "use strict";
    var { IMG_EXTS, AUDIO_EXTS, VIDEO_EXTS } = require_media_types();
    var { normPath, decodeSafeName } = require_text();
    var { I18N } = require_i18n();
    function getFileExt(target, mime = "") {
      const raw = String(target || "").trim().replace(/^<|>$/g, "").trim();
      const clean = normPath(raw);
      const m = clean.match(/\.([a-z0-9]{1,8})$/i);
      if (m) return m[1].toLowerCase();
      const qm = raw.match(/[?&](?:format|fm|ext|type)=([a-z0-9]{2,6})(?:&|#|$)/i);
      if (qm) return qm[1].toLowerCase();
      if (mime) {
        if (mime.startsWith("image/")) return mime.split("/")[1].split("+")[0].toLowerCase();
        if (mime.startsWith("audio/")) return "mp3";
        if (mime.startsWith("video/")) return "mp4";
        if (mime === "application/pdf") return "pdf";
      }
      return "";
    }
    function detectMediaKind(target, isStandardMdImg, attached) {
      const ext = getFileExt(target, attached ? attached.type : "");
      if (attached && attached.type) {
        if (attached.type.startsWith("image/")) return "image";
        if (attached.type.startsWith("audio/")) return "audio";
        if (attached.type.startsWith("video/")) return "video";
        if (attached.type === "application/pdf") return "pdf";
      }
      if (/^data:image\//i.test(target)) return "image";
      if (/^data:audio\//i.test(target)) return "audio";
      if (/^data:video\//i.test(target)) return "video";
      if (/^data:application\/pdf/i.test(target)) return "pdf";
      if (IMG_EXTS.has(ext)) return "image";
      if (AUDIO_EXTS.has(ext)) return "audio";
      if (VIDEO_EXTS.has(ext)) return "video";
      if (ext === "pdf") return "pdf";
      if (/^https?:\/\//i.test(target) && (/substackcdn\.com\/image\//i.test(target) || /images\.unsplash\.com\//i.test(target) || /lh3\.googleusercontent\.com\//i.test(target))) {
        return "image";
      }
      if (ext) return "file";
      if (isStandardMdImg && /^https?:\/\//i.test(target)) return "image";
      return "file";
    }
    function parseSizeHint(str) {
      const s = String(str || "").trim();
      const m = s.match(/^(\d{2,4})(?:x(\d{2,4}))?$/i);
      if (!m) return null;
      return { w: parseInt(m[1], 10), h: m[2] ? parseInt(m[2], 10) : null };
    }
    function parseEmbedParts(rawCaption, rawTarget, lang) {
      const parts = String(rawCaption || "").split("|").map((x) => x.trim()).filter(Boolean);
      let size = null;
      if (parts.length) {
        const lastSize = parseSizeHint(parts[parts.length - 1]);
        if (lastSize) {
          size = lastSize;
          parts.pop();
        }
      }
      const caption = parts.join(" — ");
      const fallbackName = decodeSafeName(rawTarget, I18N[lang].reader.fallbackAttachment);
      return { caption, size, fallbackName };
    }
    module2.exports = { getFileExt, detectMediaKind, parseSizeHint, parseEmbedParts };
  }
});

// src/markdown/patterns.js
var require_patterns = __commonJS({
  "src/markdown/patterns.js"(exports2, module2) {
    "use strict";
    var URL_BODY = '(?:<([^>]+)>|((?:[^()\\r\\n]|\\([^()\\r\\n]*\\))+?)(?:\\s+"([^"]*)")?)';
    var LINKED_IMG_STANDALONE_RE = new RegExp("^\\[\\s*!\\[([^\\]]*)\\]\\(" + URL_BODY + "\\)\\s*\\]\\(" + URL_BODY + "\\)$");
    var LINKED_WIKI_STANDALONE_RE = new RegExp("^\\[\\s*!\\[\\[([^\\]|]+)(?:\\|([^\\]]*))?\\]\\]\\s*\\]\\(" + URL_BODY + "\\)$");
    var MD_IMG_STANDALONE_RE = new RegExp("^!\\[([^\\]]*)\\]\\(" + URL_BODY + "\\)$");
    var LINKED_IMG_INLINE_RE = new RegExp("\\[\\s*!\\[([^\\]]*)\\]\\(" + URL_BODY + "\\)\\s*\\]\\(" + URL_BODY + "\\)", "g");
    var LINKED_WIKI_INLINE_RE = new RegExp("\\[\\s*!\\[\\[([^\\]|]+)(?:\\|([^\\]]*))?\\]\\]\\s*\\]\\(" + URL_BODY + "\\)", "g");
    var MD_IMG_INLINE_RE = new RegExp("!\\[([^\\]]*)\\]\\(" + URL_BODY + "\\)", "g");
    var MD_LINK_INLINE_RE = new RegExp("\\[([^\\]]+)\\]\\(" + URL_BODY + "\\)", "g");
    module2.exports = { URL_BODY, LINKED_IMG_STANDALONE_RE, LINKED_WIKI_STANDALONE_RE, MD_IMG_STANDALONE_RE, LINKED_IMG_INLINE_RE, LINKED_WIKI_INLINE_RE, MD_IMG_INLINE_RE, MD_LINK_INLINE_RE };
  }
});

// src/markdown/embeds.js
var require_embeds = __commonJS({
  "src/markdown/embeds.js"(exports2, module2) {
    "use strict";
    var { formatBytes } = require_language();
    var { esc, safeUrl, normPath, decodeURIComponentSafe } = require_text();
    var { getFileExt, detectMediaKind, parseEmbedParts } = require_detect();
    var { LINKED_IMG_STANDALONE_RE, LINKED_WIKI_STANDALONE_RE, MD_IMG_STANDALONE_RE } = require_patterns();
    var { I18N } = require_i18n();
    function buildUrlForOutput(rawTarget, attached, forExport) {
      const hashPart = String(rawTarget || "").includes("#") ? "#" + String(rawTarget).split("#").slice(1).join("#") : "";
      if (attached) {
        const baseSrc = forExport ? attached.dataUrl || "" : attached.resourceUrl || "";
        if (baseSrc) {
          return baseSrc + (baseSrc.startsWith("data:") ? "" : hashPart);
        }
      }
      const safe = safeUrl(rawTarget);
      if (!safe) return "";
      if (/^(https?:\/\/|app:\/\/|capacitor:\/\/|data:|mailto:|#)/i.test(safe)) return safe;
      const [pathOnly, ...rest] = safe.split("#");
      const encodedPath = pathOnly.split("/").map((seg) => encodeURIComponent(decodeURIComponentSafe(seg))).join("/");
      return encodedPath + (rest.length ? "#" + rest.join("#") : "");
    }
    function renderEmbedHtml(rawTarget, rawCaption, opts = {}) {
      const { block = false, isStandardMdImg = false, forExport = false, linkUrl = "", attachmentsMap = null, lang = "fa" } = opts;
      const r = I18N[lang].reader;
      const attached = attachmentsMap ? attachmentsMap.get(normPath(rawTarget)) || null : null;
      const url = buildUrlForOutput(rawTarget, attached, forExport);
      const kind = detectMediaKind(rawTarget, isStandardMdImg, attached);
      const { caption, size, fallbackName } = parseEmbedParts(rawCaption, rawTarget, lang);
      const label = caption || fallbackName;
      const ext = (getFileExt(rawTarget, attached ? attached.type : "") || "FILE").toUpperCase();
      const isRemote = /^https?:\/\//i.test(rawTarget);
      const isEmbeddedData = Boolean(attached && (forExport ? attached.dataUrl : attached.resourceUrl));
      const sizeText = attached && attached.size ? formatBytes(attached.size, lang) : "";
      const dimStyle = size ? ` style="width:${size.w}px;max-width:100%;${size.h ? `height:${size.h}px;object-fit:contain;` : ""}"` : "";
      const refAttr = isRemote ? ' referrerpolicy="no-referrer"' : "";
      const downloadAttr = isEmbeddedData ? ` download="${esc(attached.name)}"` : isRemote ? ' target="_blank" rel="noopener noreferrer"' : " download";
      if (kind === "image") {
        if (!url) {
          return `<span class="md-img-missing">${r.imgUnavailable(esc(fallbackName))}</span>`;
        }
        const cleanLink = linkUrl ? safeUrl(linkUrl) : "";
        const linkIsImage = cleanLink && detectMediaKind(cleanLink, false, null) === "image";
        const fullSrcAttr = linkIsImage ? ` data-full-src="${esc(cleanLink)}"` : "";
        const zoomClass = !cleanLink || linkIsImage ? ' class="md-zoomable"' : "";
        const imgTag = `<img${zoomClass} src="${esc(url)}" alt="${esc(label)}" loading="lazy"${refAttr}${dimStyle}${fullSrcAttr} data-fallback-name="${esc(fallbackName)}"${isRemote ? ` data-remote-url="${esc(url)}"` : ""}>`;
        const wrapped = cleanLink && !linkIsImage ? `<a class="md-img-link" href="${esc(cleanLink)}" target="_blank" rel="noopener noreferrer">${imgTag}</a>` : imgTag;
        if (block) {
          return `<figure class="md-figure">${wrapped}${caption ? `<figcaption>${esc(caption)}</figcaption>` : ""}</figure>`;
        }
        return wrapped;
      }
      if (!block) {
        if (kind === "audio" && url) {
          return `<span class="md-inline-file">🎵 ${esc(label)} <audio controls preload="metadata" src="${esc(url)}" style="height:28px;max-width:200px;vertical-align:middle"></audio></span>`;
        }
        const hrefAttr = url ? ` href="${esc(url)}"${downloadAttr}` : "";
        const icon = kind === "pdf" ? "📕" : kind === "video" ? "🎬" : kind === "audio" ? "🎵" : "📎";
        return `<a class="md-inline-file"${hrefAttr}>${icon} ${esc(label)} <small>${esc(ext)}</small></a>`;
      }
      if (kind === "audio") {
        return `<div class="md-embed-card">
      <div class="md-embed-row">
        <div class="md-file-icon">${esc(ext)}</div>
        <div class="md-file-info">
          <span class="md-file-name">🎵 ${esc(label)}</span>
          <span class="md-file-sub">${esc(fallbackName)}${sizeText ? " · " + esc(sizeText) : ""}</span>
        </div>
        <div class="md-file-actions">
          ${url ? `<a class="md-file-btn" href="${esc(url)}"${downloadAttr}>${esc(r.btnDownload)}</a>` : ""}
        </div>
      </div>
      ${url ? `<div class="md-audio-wrap"><audio controls preload="metadata" src="${esc(url)}"></audio></div>` : ""}
    </div>`;
      }
      if (kind === "video") {
        return `<div class="md-embed-card">
      <div class="md-embed-row">
        <div class="md-file-icon">${esc(ext)}</div>
        <div class="md-file-info">
          <span class="md-file-name">🎬 ${esc(label)}</span>
          <span class="md-file-sub">${esc(fallbackName)}${sizeText ? " · " + esc(sizeText) : ""}</span>
        </div>
        <div class="md-file-actions">
          ${url ? `<a class="md-file-btn" href="${esc(url)}"${downloadAttr}>${esc(r.btnDownload)}</a>` : ""}
        </div>
      </div>
      ${url ? `<div class="md-video-wrap"><video controls playsinline preload="metadata" src="${esc(url)}"${dimStyle}></video></div>` : ""}
    </div>`;
      }
      if (kind === "pdf") {
        return `<div class="md-embed-card">
      <div class="md-embed-row">
        <div class="md-file-icon">PDF</div>
        <div class="md-file-info">
          <span class="md-file-name">📕 ${esc(label)}</span>
          <span class="md-file-sub">${esc(fallbackName)}${sizeText ? " · " + esc(sizeText) : ""}${!isRemote && !isEmbeddedData ? esc(r.pdfNotFound) : ""}</span>
        </div>
        <div class="md-file-actions">
          ${url ? `<a class="md-file-btn" href="${esc(url)}"${downloadAttr}>${esc(r.btnOpenDownload)}</a>` : ""}
        </div>
      </div>
      ${url ? `<details class="md-pdf-details"><summary>${esc(r.pdfPreviewSummary)}</summary><iframe class="md-pdf-frame" ${forExport ? `data-pdf-src="${esc(url)}"` : `src="${esc(url)}"`} title="${esc(label)}"></iframe></details>` : ""}
    </div>`;
      }
      return `<div class="md-embed-card">
    <div class="md-embed-row">
      <div class="md-file-icon">${esc(ext.slice(0, 5))}</div>
      <div class="md-file-info">
        <span class="md-file-name">📎 ${esc(label)}</span>
        <span class="md-file-sub">${esc(fallbackName)}${sizeText ? " · " + esc(sizeText) : ""}</span>
      </div>
      <div class="md-file-actions">
        ${url ? `<a class="md-file-btn" href="${esc(url)}"${downloadAttr}>${esc(r.btnGetFile)}</a>` : ""}
      </div>
    </div>
  </div>`;
    }
    function matchStandaloneEmbedLine(trimmedLine) {
      let m = trimmedLine.match(LINKED_IMG_STANDALONE_RE);
      if (m) {
        return { target: (m[2] || m[3] || "").trim(), caption: (m[1] || m[4] || "").trim(), linkUrl: (m[5] || m[6] || "").trim(), isStandardMdImg: true };
      }
      m = trimmedLine.match(LINKED_WIKI_STANDALONE_RE);
      if (m) {
        return { target: m[1].trim(), caption: (m[2] || "").trim(), linkUrl: (m[3] || m[4] || "").trim(), isStandardMdImg: false };
      }
      m = trimmedLine.match(/^!\[\[([^\]|]+)(?:\|([^\]]*))?\]\]$/);
      if (m) return { target: m[1].trim(), caption: (m[2] || "").trim(), linkUrl: "", isStandardMdImg: false };
      m = trimmedLine.match(MD_IMG_STANDALONE_RE);
      if (m) {
        return { target: (m[2] || m[3] || "").trim(), caption: (m[1] || m[4] || "").trim(), linkUrl: "", isStandardMdImg: true };
      }
      m = trimmedLine.match(/^<?(https?:\/\/[^\s<>]+)>?$/i);
      if (m) {
        const url = m[1].trim();
        const kind = detectMediaKind(url, false, null);
        if (kind === "image" || kind === "audio" || kind === "video" || kind === "pdf") {
          return { target: url, caption: "", linkUrl: "", isStandardMdImg: false };
        }
      }
      return null;
    }
    function trimBareUrlTrailing(rawUrl) {
      let u = rawUrl, trail = "";
      while (u.length) {
        const last = u[u.length - 1];
        if (/[.,،؛;!?»"'›]/.test(last)) {
          trail = last + trail;
          u = u.slice(0, -1);
          continue;
        }
        if (last === ")") {
          const opens = (u.match(/\(/g) || []).length, closes = (u.match(/\)/g) || []).length;
          if (closes > opens) {
            trail = last + trail;
            u = u.slice(0, -1);
            continue;
          }
        }
        if (last === "]") {
          const opens = (u.match(/\[/g) || []).length, closes = (u.match(/\]/g) || []).length;
          if (closes > opens) {
            trail = last + trail;
            u = u.slice(0, -1);
            continue;
          }
        }
        break;
      }
      return { url: u, trail };
    }
    module2.exports = { buildUrlForOutput, renderEmbedHtml, matchStandaloneEmbedLine, trimBareUrlTrailing };
  }
});

// src/markdown/footnotes.js
var require_footnotes = __commonJS({
  "src/markdown/footnotes.js"(exports2, module2) {
    "use strict";
    var { fmtNum } = require_language();
    var { esc } = require_text();
    var { I18N } = require_i18n();
    var { fenceOpen, isFenceClose } = require_preprocess();
    function extractFootnoteDefinitions(bodyMd) {
      const lines = String(bodyMd || "").replace(/\r/g, "").split("\n");
      const defs = /* @__PURE__ */ new Map();
      const kept = [];
      let fence = null;
      let i = 0;
      while (i < lines.length) {
        const line = lines[i];
        if (fence || fenceOpen(line)) {
          if (!fence) fence = fenceOpen(line);
          else if (isFenceClose(line, fence)) fence = null;
          kept.push(line);
          i++;
          continue;
        }
        const m = line.match(/^\[\^([^\]]+)\]:\s*(.*)$/);
        if (m) {
          const key = m[1].trim();
          const buf = [m[2].trim()];
          i++;
          while (i < lines.length) {
            const next = lines[i];
            if (/^(?: {2,}|\t)/.test(next)) {
              buf.push(next.replace(/^(?: {2,4}|\t)/, ""));
              i++;
            } else if (!next.trim() && i + 1 < lines.length && /^(?: {2,}|\t)/.test(lines[i + 1])) {
              buf.push("");
              i++;
            } else {
              break;
            }
          }
          defs.set(key, buf.join("\n").trim());
          continue;
        }
        kept.push(line);
        i++;
      }
      return { cleanLines: kept, fnDefs: defs };
    }
    function registerFootnote(fnState, key, rawContent, lang) {
      let item = null;
      if (key && fnState.byKey.has(key)) {
        item = fnState.byKey.get(key);
      } else {
        const num = fnState.list.length + 1;
        item = { num, key: key || null, rawContent: String(rawContent || "").trim(), refIds: [], html: "" };
        fnState.list.push(item);
        if (key) fnState.byKey.set(key, item);
      }
      const refUid = `${item.num}-${item.refIds.length + 1}`;
      item.refIds.push(refUid);
      const label = fmtNum(item.num, lang);
      const aria = `${I18N[lang].reader.footnoteLabel} ${label}`;
      return `<sup class="fn-ref" id="fnref-${refUid}"><a href="#fn-${item.num}" class="fn-link" data-fn-num="${item.num}" data-fn-ref="fnref-${refUid}" role="button" aria-label="${esc(aria)}">${esc(label)}</a></sup>`;
    }
    module2.exports = { extractFootnoteDefinitions, registerFootnote };
  }
});

// src/markdown/inline.js
var require_inline = __commonJS({
  "src/markdown/inline.js"(exports2, module2) {
    "use strict";
    var { esc, safeUrl, normPath, decodeURIComponentSafe } = require_text();
    var { detectMediaKind } = require_detect();
    var { INLINE_DISPLAY_MATH_RE, INLINE_MATH_RE } = require_math();
    var { LINKED_IMG_INLINE_RE, LINKED_WIKI_INLINE_RE, MD_IMG_INLINE_RE, MD_LINK_INLINE_RE } = require_patterns();
    var { buildUrlForOutput, renderEmbedHtml, trimBareUrlTrailing } = require_embeds();
    var { registerFootnote } = require_footnotes();
    function renderInline(s, opts = {}) {
      const { forExport = false, attachmentsMap = null, lang = "fa", fnState = null, fnDefs = null, inFootnote = false, mathMap = null } = opts;
      const slots = [];
      const stash = (html) => {
        const key = `\0SLOT${slots.length}\0`;
        slots.push(html);
        return key;
      };
      let out = String(s || "");
      out = out.replace(/`([^`]+)`/g, (_, c) => stash(`<code>${esc(c)}</code>`));
      out = out.replace(INLINE_DISPLAY_MATH_RE, (_, tex) => {
        const clean = tex.trim();
        const rendered = mathMap ? mathMap.get("D::" + clean) || "" : "";
        return stash(rendered ? `<span class="nora-math-inline nora-math-display-inline">${rendered}</span>` : `<code class="nora-math-fallback">$$${esc(clean)}$$</code>`);
      });
      out = out.replace(INLINE_MATH_RE, (_, tex) => {
        const clean = tex.trim();
        const rendered = mathMap ? mathMap.get("I::" + clean) || "" : "";
        return stash(rendered ? `<span class="nora-math-inline">${rendered}</span>` : `<code class="nora-math-fallback">$${esc(clean)}$</code>`);
      });
      out = out.replace(LINKED_IMG_INLINE_RE, (_, alt, i1, i2, iTitle, l1, l2) => {
        const target = (i1 || i2 || "").trim();
        const cap = (alt || iTitle || "").trim();
        const linkUrl = (l1 || l2 || "").trim();
        return stash(renderEmbedHtml(target, cap, { block: false, isStandardMdImg: true, forExport, linkUrl, attachmentsMap, lang }));
      });
      out = out.replace(LINKED_WIKI_INLINE_RE, (_, target, cap, l1, l2) => {
        const linkUrl = (l1 || l2 || "").trim();
        return stash(renderEmbedHtml(target.trim(), (cap || "").trim(), { block: false, isStandardMdImg: false, forExport, linkUrl, attachmentsMap, lang }));
      });
      out = out.replace(/!\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g, (_, target, cap) => {
        return stash(renderEmbedHtml(target.trim(), (cap || "").trim(), { block: false, isStandardMdImg: false, forExport, attachmentsMap, lang }));
      });
      if (fnState && !inFootnote) {
        out = out.replace(/\^\[((?:[^\[\]]|\[[^\]]*\])+)\]/g, (_, content) => {
          return stash(registerFootnote(fnState, null, content, lang));
        });
      }
      if (fnState && fnDefs && !inFootnote) {
        out = out.replace(/\[\^([^\]]+)\]/g, (full, rawKey) => {
          const key = rawKey.trim();
          if (!fnDefs.has(key)) return full;
          return stash(registerFootnote(fnState, key, fnDefs.get(key), lang));
        });
      }
      out = out.replace(/(?<!!)\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, target, alias) => {
        const heading = target.trim().startsWith("#") ? target.trim().slice(1) : "";
        const display = (alias || target.split("#")[0] || heading || target).trim();
        if (heading) return stash(`<a href="#${esc(encodeURIComponent(heading))}">${esc(display)}</a>`);
        return stash(`<span class="md-wikilink">${esc(display)}</span>`);
      });
      out = out.replace(MD_IMG_INLINE_RE, (_, alt, u1, u2, title) => {
        const target = (u1 || u2 || "").trim();
        const cap = (alt || title || "").trim();
        return stash(renderEmbedHtml(target, cap, { block: false, isStandardMdImg: true, forExport, attachmentsMap, lang }));
      });
      out = out.replace(MD_LINK_INLINE_RE, (_, label, u1, u2) => {
        const rawTarget = (u1 || u2 || "").trim();
        if (!/^[a-z][a-z0-9+.-]*:/i.test(rawTarget) && /\.md$/i.test(decodeURIComponentSafe(rawTarget.split("#")[0]))) {
          return stash(`<span class="md-wikilink">${esc(label)}</span>`);
        }
        const attached = attachmentsMap ? attachmentsMap.get(normPath(rawTarget)) || null : null;
        const clean = buildUrlForOutput(rawTarget, attached, forExport);
        if (!clean) return esc(label);
        const isExt = /^https?:\/\//i.test(clean);
        const attrs = attached ? ` download="${esc(attached.name)}"` : isExt ? ' target="_blank" rel="noopener noreferrer"' : "";
        return stash(`<a href="${esc(clean)}"${attrs}>${esc(label)}</a>`);
      });
      out = out.replace(/<(https?:\/\/[^\s<>]+)>/gi, (_, rawUrl) => {
        const kind = detectMediaKind(rawUrl, false, null);
        if (kind === "image" || kind === "audio" || kind === "video" || kind === "pdf") {
          return stash(renderEmbedHtml(rawUrl, "", { block: false, isStandardMdImg: false, forExport, attachmentsMap, lang }));
        }
        return stash(`<a href="${esc(rawUrl)}" target="_blank" rel="noopener noreferrer">${esc(rawUrl)}</a>`);
      });
      out = out.replace(/https?:\/\/[^\s<>\u0000]+/gi, (match) => {
        const { url, trail } = trimBareUrlTrailing(match);
        const clean = safeUrl(url);
        if (!clean) return match;
        const kind = detectMediaKind(clean, false, null);
        if (kind === "image" || kind === "audio" || kind === "video" || kind === "pdf") {
          return stash(renderEmbedHtml(clean, "", { block: false, isStandardMdImg: false, forExport, attachmentsMap, lang })) + trail;
        }
        return stash(`<a href="${esc(clean)}" target="_blank" rel="noopener noreferrer">${esc(clean)}</a>`) + trail;
      });
      out = out.replace(/\\([\\*_~=$#[\]<>|{}()+\-.!%^])/g, (_, ch) => stash(esc(ch)));
      out = esc(out);
      out = out.replace(/&lt;(\/?)(br|u|sub|sup|kbd|mark|small)\s*\/?&gt;/gi, (_, close, tag) => `<${close}${tag.toLowerCase()}>`);
      out = out.replace(/\*\*\*(?=\S)(.+?)(?<=\S)\*\*\*/g, "<strong><em>$1</em></strong>");
      out = out.replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, "<strong>$1</strong>");
      out = out.replace(/(?<![\p{L}\p{N}_])__(?=\S)(.+?)(?<=\S)__(?![\p{L}\p{N}_])/gu, "<strong>$1</strong>");
      out = out.replace(/(?<!\*)\*(?=[^\s*])([^*]*?[^\s*])\*(?!\*)/g, "<em>$1</em>");
      out = out.replace(/(?<![\p{L}\p{N}_])_(?=[^\s_])([^_]*?[^\s_])_(?![\p{L}\p{N}_])/gu, "<em>$1</em>");
      out = out.replace(/~~(?=\S)(.+?)(?<=\S)~~/g, "<del>$1</del>");
      out = out.replace(/==(?=\S)(.+?)(?<=\S)==/g, '<mark class="hl-yellow">$1</mark>');
      let guard = 0;
      while (/\u0000SLOT\d+\u0000/.test(out) && guard++ < 10) {
        out = out.replace(/\u0000SLOT(\d+)\u0000/g, (_, idx) => slots[+idx]);
      }
      return out;
    }
    module2.exports = { renderInline };
  }
});

// src/markdown/render.js
var require_render = __commonJS({
  "src/markdown/render.js"(exports2, module2) {
    "use strict";
    var { fmtNum } = require_language();
    var { esc, stripFrontmatter } = require_text();
    var { renderEmbedHtml, matchStandaloneEmbedLine } = require_embeds();
    var { extractFootnoteDefinitions } = require_footnotes();
    var { renderInline } = require_inline();
    var { fenceOpen, isFenceClose } = require_preprocess();
    var { I18N } = require_i18n();
    var CODE_LANG_NAMES = {
      js: "JavaScript",
      javascript: "JavaScript",
      mjs: "JavaScript",
      cjs: "JavaScript",
      ts: "TypeScript",
      typescript: "TypeScript",
      jsx: "JSX",
      tsx: "TSX",
      py: "Python",
      python: "Python",
      html: "HTML",
      htm: "HTML",
      xml: "XML",
      css: "CSS",
      scss: "SCSS",
      sass: "Sass",
      less: "Less",
      json: "JSON",
      yaml: "YAML",
      yml: "YAML",
      toml: "TOML",
      sh: "Bash",
      bash: "Bash",
      zsh: "Zsh",
      shell: "Shell",
      powershell: "PowerShell",
      ps1: "PowerShell",
      sql: "SQL",
      md: "Markdown",
      markdown: "Markdown",
      c: "C",
      cpp: "C++",
      "c++": "C++",
      cs: "C#",
      csharp: "C#",
      java: "Java",
      kt: "Kotlin",
      kotlin: "Kotlin",
      swift: "Swift",
      go: "Go",
      rust: "Rust",
      rs: "Rust",
      php: "PHP",
      rb: "Ruby",
      ruby: "Ruby",
      dart: "Dart",
      r: "R",
      tex: "LaTeX",
      latex: "LaTeX",
      diff: "Diff",
      ini: "INI",
      dockerfile: "Dockerfile"
    };
    function formatCodeLangLabel(rawLang) {
      const token = String(rawLang || "").trim().split(/[\s{]/)[0].toLowerCase();
      if (!token) return "CODE";
      return CODE_LANG_NAMES[token] || token.toUpperCase();
    }
    var SVG_BLOCKED_TAGS = /* @__PURE__ */ new Set(["script", "iframe", "object", "embed", "meta", "link", "base", "form", "frame", "frameset"]);
    function sanitizeInlineSvg(raw) {
      if (typeof DOMParser === "undefined") return esc(raw);
      const doc = new DOMParser().parseFromString(String(raw || ""), "text/html");
      for (const el of [...doc.body.querySelectorAll("*")]) {
        if (SVG_BLOCKED_TAGS.has(el.localName.toLowerCase())) {
          el.remove();
          continue;
        }
        for (const attr of [...el.attributes]) {
          const value = attr.value.replace(/[\u0000-\u0020]+/g, "").toLowerCase();
          if (/^on/i.test(attr.name) || attr.name === "srcdoc" || /javascript:|vbscript:|data:text\/html/.test(value)) {
            el.removeAttribute(attr.name);
          }
        }
      }
      return doc.body.innerHTML;
    }
    var LIST_ITEM_RE = /^([ \t]*)([-*+]|\d+\.)[ \t]+(.*)$/;
    var indentOf = (line) => line.match(/^[ \t]*/)[0].replace(/\t/g, "    ").length;
    var startsBlock = (text) => /^(`{3,}|~{3,}|>|#{1,6}\s|\$\$|<svg\b)/i.test(text);
    function readList(lines, start) {
      const items = [];
      let i = start;
      while (i < lines.length) {
        const line = lines[i];
        const match = line.match(LIST_ITEM_RE);
        if (match) {
          items.push({ indent: indentOf(line), ordered: /\d/.test(match[2]), number: parseInt(match[2], 10), text: [match[3]] });
          i++;
          continue;
        }
        if (!line.trim()) {
          const next = lines[i + 1];
          if (next !== void 0 && (LIST_ITEM_RE.test(next) || next.trim() && indentOf(next) > items[0].indent + 1)) {
            i++;
            continue;
          }
          break;
        }
        const last = items[items.length - 1];
        if (indentOf(line) > last.indent + 1 && !startsBlock(line.trim())) {
          last.text.push(line.trim());
          i++;
          continue;
        }
        break;
      }
      return { items, next: i };
    }
    function renderList(items, inlineOpts, dirAttr) {
      const inline = (parts) => parts.map((part) => renderInline(part, inlineOpts)).join("<br>");
      const stack = [];
      let html = "";
      const top = () => stack[stack.length - 1];
      const open = (item) => {
        const tag = item.ordered ? "ol" : "ul";
        const start = item.ordered && item.number !== 1 ? ` start="${item.number}"` : "";
        html += `<${tag}${start}${dirAttr}>`;
        stack.push({ indent: item.indent, ordered: item.ordered, tag });
      };
      const close = () => {
        html += `</li></${stack.pop().tag}>`;
      };
      for (const item of items) {
        if (!stack.length || item.indent >= top().indent + 2) {
          open(item);
        } else {
          while (stack.length > 1 && item.indent < top().indent) close();
          if (top().ordered !== item.ordered) {
            close();
            open(item);
          } else {
            html += "</li>";
          }
        }
        const [first, ...rest] = item.text;
        const task = first.match(/^\[([ xX])\]\s*(.*)$/);
        if (task) {
          const checked = task[1].toLowerCase() === "x";
          html += `<li class="nora-task-item${checked ? " is-checked" : ""}"${dirAttr}><label class="nora-task-label"><input type="checkbox" class="nora-task-cb"${checked ? " checked" : ""}><span class="nora-task-text">${inline([task[2], ...rest])}</span></label>`;
        } else {
          html += `<li${dirAttr}>${inline(item.text)}`;
        }
      }
      while (stack.length) close();
      return html;
    }
    function tableAlignments(separator) {
      return separator.trim().replace(/^\||\|$/g, "").split("|").map((cell) => {
        const c = cell.trim();
        const align = c.startsWith(":") && c.endsWith(":") ? "center" : c.endsWith(":") ? "right" : c.startsWith(":") ? "left" : "";
        return align ? ` style="text-align:${align}"` : "";
      });
    }
    var CALLOUT_META = {
      note: { cls: "note", icon: "📝" },
      abstract: { cls: "abstract", icon: "📋" },
      summary: { cls: "abstract", icon: "📋" },
      tldr: { cls: "abstract", icon: "📋" },
      info: { cls: "info", icon: "ℹ️" },
      todo: { cls: "todo", icon: "☑️" },
      tip: { cls: "tip", icon: "🔥" },
      hint: { cls: "tip", icon: "🔥" },
      important: { cls: "tip", icon: "🔥" },
      success: { cls: "success", icon: "✅" },
      check: { cls: "success", icon: "✅" },
      done: { cls: "success", icon: "✅" },
      question: { cls: "question", icon: "❓" },
      help: { cls: "question", icon: "❓" },
      faq: { cls: "question", icon: "❓" },
      warning: { cls: "warning", icon: "⚠️" },
      caution: { cls: "warning", icon: "⚠️" },
      attention: { cls: "warning", icon: "⚠️" },
      failure: { cls: "danger", icon: "❌" },
      fail: { cls: "danger", icon: "❌" },
      missing: { cls: "danger", icon: "❌" },
      danger: { cls: "danger", icon: "⚡" },
      error: { cls: "danger", icon: "⚡" },
      bug: { cls: "danger", icon: "🐞" },
      example: { cls: "example", icon: "🧪" },
      quote: { cls: "quote", icon: "❝" },
      cite: { cls: "quote", icon: "❝" }
    };
    function renderMarkdown(md, opts = {}) {
      const { forExport = false, attachmentsMap = null, lang = "fa", mermaidMap = null, mathMap = null, autoDir = false, ctx: parentCtx = null } = opts;
      const dirAttr = autoDir ? ' dir="auto"' : "";
      const r = I18N[lang].reader;
      const isNested = Boolean(parentCtx);
      let lines;
      let ctx = parentCtx;
      if (isNested) {
        lines = String(md).split("\n");
      } else {
        const extracted = extractFootnoteDefinitions(stripFrontmatter(md));
        lines = extracted.cleanLines;
        ctx = { fnState: { list: [], byKey: /* @__PURE__ */ new Map() }, fnDefs: extracted.fnDefs, nextId: 0 };
      }
      const { fnState, fnDefs } = ctx;
      const inlineOpts = { forExport, attachmentsMap, lang, fnState, fnDefs, inFootnote: false, mathMap };
      const nested = (source) => source.trim() ? renderMarkdown(source, { ...opts, ctx }).html : "";
      let html = "", i = 0;
      const headings = [];
      const isHr = (s) => /^(---+|\*\*\*+|___+)$/.test(s);
      const isTable = (n) => n + 1 < lines.length && lines[n].includes("|") && /^\s*\|?[\s:|-]+\|?\s*$/.test(lines[n + 1]) && lines[n + 1].includes("-");
      while (i < lines.length) {
        let l = lines[i], t = l.trim();
        if (!t) {
          i++;
          continue;
        }
        const fence = fenceOpen(t);
        if (fence) {
          const langCode = fence.info, code = [];
          i++;
          while (i < lines.length && !isFenceClose(lines[i], fence)) code.push(lines[i++]);
          if (i < lines.length) i++;
          if (/^mermaid(?:\s|$|\{)/i.test(langCode)) {
            const rawMmd = code.join("\n").trim();
            const svgs = mermaidMap ? mermaidMap.get(rawMmd) : null;
            html += `<div class="nora-mermaid-wrap">${svgs ? `<div class="nora-mermaid-svg nora-mermaid-light">${svgs.light}</div><div class="nora-mermaid-svg nora-mermaid-dark">${svgs.dark}</div>` : `<pre class="nora-mermaid-fallback"><code class="language-mermaid">${esc(rawMmd)}</code></pre>`}</div>`;
          } else if (/^svg(?:\s|$|\{)/i.test(langCode) && /<svg\b[\s\S]*<\/svg>/i.test(code.join("\n"))) {
            const rawSvg = sanitizeInlineSvg(code.join("\n").trim());
            html += `<div class="nora-svg-wrap">${rawSvg}</div>`;
          } else {
            const langLabel = formatCodeLangLabel(langCode);
            const langClass = langCode ? ` class="language-${esc(langCode.split(/[\s{]/)[0])}"` : "";
            html += `<div class="nora-code-block"><div class="nora-code-head"><span class="nora-code-lang"><span class="nora-code-dots" aria-hidden="true"><i></i><i></i><i></i></span>${esc(langLabel)}</span><button type="button" class="nora-code-copy" aria-label="${esc(r.copyCode)}">${esc(r.copyCode)}</button></div><pre><code${langClass}>${esc(code.join("\n"))}</code></pre></div>`;
          }
          continue;
        }
        if (/^\$\$/.test(t)) {
          let tex = "";
          const single = t.match(/^\$\$(.+)\$\$$/);
          if (single) {
            tex = single[1].trim();
            i++;
          } else {
            const buf = [];
            const firstRest = t.slice(2).trim();
            if (firstRest) buf.push(firstRest);
            i++;
            while (i < lines.length) {
              const cur = lines[i].trim();
              if (cur === "$$") {
                i++;
                break;
              }
              if (/\$\$$/.test(cur)) {
                const before = cur.slice(0, -2).trim();
                if (before) buf.push(before);
                i++;
                break;
              }
              buf.push(lines[i]);
              i++;
            }
            tex = buf.join("\n").trim();
          }
          const renderedMath = mathMap ? mathMap.get("D::" + tex) || "" : "";
          html += `<div class="nora-math-block">${renderedMath ? `<div class="nora-math-inner">${renderedMath}</div>` : `<pre class="nora-math-fallback"><code>$$
${esc(tex)}
$$</code></pre>`}</div>`;
          continue;
        }
        if (/^<svg\b/i.test(t)) {
          const svgLines = [lines[i]];
          let closed = /<\/svg>/i.test(lines[i]);
          i++;
          while (!closed && i < lines.length) {
            svgLines.push(lines[i]);
            if (/<\/svg>/i.test(lines[i])) closed = true;
            i++;
          }
          const rawSvg = sanitizeInlineSvg(svgLines.join("\n").trim());
          html += `<div class="nora-svg-wrap">${rawSvg}</div>`;
          continue;
        }
        const chMatch = t.match(/^:::NORA_CHAPTER_START::(.+?):::$/);
        if (chMatch) {
          const chTitle = chMatch[1].trim();
          const id = "chapter-" + ctx.nextId++;
          headings.push({ level: 0, text: chTitle, id, isChapter: true });
          html += `<div class="nora-chapter-banner" id="${id}" data-nora-chapter="true"${dirAttr}><span class="nora-chapter-icon" aria-hidden="true">📝</span><span class="nora-chapter-name">${esc(chTitle)}</span></div>`;
          i++;
          continue;
        }
        if (/^#{1,6}\s/.test(t)) {
          let m = t.match(/^(#{1,6})\s+(.*)$/), level = m[1].length, text = m[2].replace(/\s+#+\s*$/, "");
          const isNoraChapter = text.startsWith("NORA_CHAPTER_START::");
          if (isNoraChapter) text = text.slice("NORA_CHAPTER_START::".length).trim();
          const id = "section-" + ctx.nextId++;
          text = text.replace(/\*\*(.*?)\*\*/g, "$1").replace(/__(.*?)__/g, "$1");
          headings.push({ level, text, id, isChapter: isNoraChapter });
          html += `<h${level} id="${id}"${isNoraChapter ? ' data-nora-chapter="true"' : ""}${dirAttr}>${renderInline(text, inlineOpts)}</h${level}>`;
          i++;
          continue;
        }
        if (isHr(t)) {
          html += "<hr>";
          i++;
          continue;
        }
        const standalone = matchStandaloneEmbedLine(t);
        if (standalone) {
          html += renderEmbedHtml(standalone.target, standalone.caption, {
            block: true,
            isStandardMdImg: standalone.isStandardMdImg,
            linkUrl: standalone.linkUrl || "",
            forExport,
            attachmentsMap,
            lang
          });
          i++;
          continue;
        }
        if (/^>\s?/.test(t)) {
          let q = [];
          while (i < lines.length && /^\s*>/.test(lines[i])) q.push(lines[i++].replace(/^\s*>\s?/, ""));
          const calloutMatch = q[0] && q[0].trim().match(/^\[!([a-zA-Z0-9_-]+)\]([+-])?(?:\s+(.*))?$/);
          if (calloutMatch) {
            const rawType = calloutMatch[1].toLowerCase();
            const fold = calloutMatch[2] || "";
            const customTitle = (calloutMatch[3] || "").trim();
            const meta = CALLOUT_META[rawType] || { cls: "note", icon: "ℹ️" };
            const titleText = customTitle || rawType.charAt(0).toUpperCase() + rawType.slice(1);
            const bodyRaw = q.slice(1).join("\n").trim();
            const bodyHtml = nested(bodyRaw);
            if (fold === "+" || fold === "-") {
              html += `<details class="nora-callout nora-callout-${meta.cls}"${fold === "+" ? " open" : ""}${dirAttr}><summary class="nora-callout-title"><span class="nora-callout-icon" aria-hidden="true">${meta.icon}</span><span class="nora-callout-label">${renderInline(titleText, inlineOpts)}</span><span class="nora-callout-chevron" aria-hidden="true"></span></summary>${bodyHtml ? `<div class="nora-callout-body">${bodyHtml}</div>` : ""}</details>`;
            } else {
              html += `<div class="nora-callout nora-callout-${meta.cls}"${dirAttr}><div class="nora-callout-title"><span class="nora-callout-icon" aria-hidden="true">${meta.icon}</span><span class="nora-callout-label">${renderInline(titleText, inlineOpts)}</span></div>${bodyHtml ? `<div class="nora-callout-body">${bodyHtml}</div>` : ""}</div>`;
            }
          } else {
            html += `<blockquote${dirAttr}>${nested(q.join("\n"))}</blockquote>`;
          }
          continue;
        }
        if (isTable(i)) {
          const align = tableAlignments(lines[i + 1]);
          const rows = [];
          while (i < lines.length && lines[i].includes("|")) {
            const rawLine = lines[i].trim();
            const cells = rawLine.replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((x) => x.replace(/\\\|/g, "|").trim());
            if (!/^\|?[\s:|-]+\|?$/.test(rawLine)) rows.push(cells);
            i++;
          }
          if (rows.length) {
            const cell = (tag, value, j) => `<${tag}${align[j] || ""}${dirAttr}>${renderInline(value, inlineOpts)}</${tag}>`;
            html += "<table><thead><tr>" + rows[0].map((x, j) => cell("th", x, j)).join("") + "</tr></thead><tbody>" + rows.slice(1).map((row) => "<tr>" + rows[0].map((_, j) => cell("td", row[j] || "", j)).join("") + "</tr>").join("") + "</tbody></table>";
          }
          continue;
        }
        if (LIST_ITEM_RE.test(l)) {
          const list = readList(lines, i);
          i = list.next;
          html += renderList(list.items, inlineOpts, dirAttr);
          continue;
        }
        let para = [t];
        i++;
        while (i < lines.length && lines[i].trim() && !/^(`{3,}|~{3,})|^\$\$|^<svg\b|^:::NORA_CHAPTER_START::|^#{1,6}\s|^>\s?|^([-*+]|\d+\.)\s+/i.test(lines[i].trim()) && !isHr(lines[i].trim()) && !matchStandaloneEmbedLine(lines[i].trim()) && !isTable(i)) {
          para.push(lines[i].trim());
          i++;
        }
        html += `<p${dirAttr}>${para.map((line) => renderInline(line, inlineOpts)).join("<br>")}</p>`;
      }
      if (isNested) return { html, footnotes: [] };
      if (headings.length > 0) {
        const hasChapters = headings.some((h) => h.isChapter);
        let toc = `<nav class="toc"><div class="toc-title">${esc(r.tocTitleInline)}</div>`;
        if (hasChapters) {
          let groupOpen = false;
          headings.forEach((h) => {
            if (h.isChapter) {
              if (groupOpen) toc += "</div></div>";
              toc += `<div class="toc-group"><a class="toc-file-link" href="#${h.id}">📝 ${esc(h.text)}</a><div class="toc-group-children">`;
              groupOpen = true;
            } else if (h.level <= 3) {
              if (!groupOpen) {
                toc += '<div class="toc-group"><div class="toc-group-children">';
                groupOpen = true;
              }
              toc += `<a class="level${h.level}" href="#${h.id}">${renderInline(h.text, { ...inlineOpts, inFootnote: true })}</a>`;
            }
          });
          if (groupOpen) toc += "</div></div>";
        } else {
          headings.forEach((h) => {
            if (h.level <= 3) {
              toc += `<a class="level${h.level}" href="#${h.id}">${renderInline(h.text, { ...inlineOpts, inFootnote: true })}</a>`;
            }
          });
        }
        toc += "</nav>";
        html = toc + html;
      }
      const footnotes = fnState.list.map((item) => ({
        num: item.num,
        label: fmtNum(item.num, lang),
        firstRefId: "fnref-" + (item.refIds[0] || item.num + "-1"),
        html: item.rawContent.split(/\n{2,}/).map((block) => block.split("\n").map((ln) => renderInline(ln, { forExport, attachmentsMap, lang, inFootnote: true, mathMap })).join("<br>")).join("<br>")
      }));
      return {
        html: html || `<div class="empty"><div class="big">📖</div>${esc(r.emptyText)}</div>`,
        footnotes
      };
    }
    module2.exports = { CODE_LANG_NAMES, formatCodeLangLabel, sanitizeInlineSvg, CALLOUT_META, renderMarkdown };
  }
});

// src/reader/css.js
var require_css = __commonJS({
  "src/reader/css.js"(exports2, module2) {
    "use strict";
    function buildReaderCss({ size, maxW, fontFamily, drawerOffTransform, settingsOffTransform }) {
      const css = `
:root{
  --reader-font:${size}px;
  --reader-lh:2.05;
  --reader-maxw:${maxW};
  --reader-family:${fontFamily};
}
body,
body[data-palette="default"]{
  --bg:#f3f5fb;--paper:#ffffff;--ink:#22253a;--muted:#636b84;--line:#e6e8f2;
  --accent:#5849c7;--accent2:#15948f;
  --chip-bg:rgba(255,255,255,.88);--chip-border:rgba(88,73,199,.22);
  --stat-bg:rgba(21,148,143,.09);--stat-border:rgba(21,148,143,.25);--stat-ink:#126e6a;
  --quote-bg:#f4f2ff;--code-bg:#f1effa;--code-ink:#9a4383;
}
body[data-palette="ocean"]{
  --bg:#eef5fa;--paper:#ffffff;--ink:#182a3a;--muted:#566e84;--line:#dae7f2;
  --accent:#156fa3;--accent2:#129a95;
  --chip-border:rgba(21,111,163,.24);
  --stat-bg:rgba(18,154,149,.1);--stat-border:rgba(18,154,149,.26);--stat-ink:#0f6f6b;
  --quote-bg:#eef7fd;--code-bg:#ebf4fb;--code-ink:#0e5f8c;
}
body[data-palette="forest"]{
  --bg:#f1f7f2;--paper:#ffffff;--ink:#1c2d23;--muted:#5a6f62;--line:#dbe9df;
  --accent:#227a56;--accent2:#a47f2f;
  --chip-border:rgba(34,122,86,.24);
  --stat-bg:rgba(34,122,86,.09);--stat-border:rgba(34,122,86,.26);--stat-ink:#1b6346;
  --quote-bg:#eff8f3;--code-bg:#ecf5ef;--code-ink:#1e6a4a;
}
body[data-palette="sunset"]{
  --bg:#fbf4ef;--paper:#fffdfb;--ink:#30221d;--muted:#7b6359;--line:#efe0d6;
  --accent:#c2513d;--accent2:#c78328;
  --chip-border:rgba(194,81,61,.24);
  --stat-bg:rgba(199,131,40,.1);--stat-border:rgba(199,131,40,.28);--stat-ink:#915b14;
  --quote-bg:#fdf2ec;--code-bg:#faeee8;--code-ink:#a8412f;
}
body[data-palette="royal"]{
  --bg:#f2f4fa;--paper:#ffffff;--ink:#1e2340;--muted:#5d6585;--line:#dfe4f2;
  --accent:#393c97;--accent2:#be8534;
  --chip-border:rgba(57,60,151,.24);
  --stat-bg:rgba(190,133,52,.1);--stat-border:rgba(190,133,52,.28);--stat-ink:#8a5d1c;
  --quote-bg:#f2f3fc;--code-bg:#eff0fa;--code-ink:#323587;
}
body[data-palette="plum"]{
  --bg:#f9f3fa;--paper:#ffffff;--ink:#2d1f33;--muted:#735e7c;--line:#ece0f0;
  --accent:#8a3fa8;--accent2:#c9507f;
  --chip-border:rgba(138,63,168,.24);
  --stat-bg:rgba(201,80,127,.09);--stat-border:rgba(201,80,127,.26);--stat-ink:#9b355d;
  --quote-bg:#f8f0fb;--code-bg:#f5ebf9;--code-ink:#7a3496;
}
body[data-palette="mono"]{
  --bg:#f5f3ee;--paper:#fcfbf8;--ink:#262522;--muted:#6d6a62;--line:#e6e2d8;
  --accent:#454f5e;--accent2:#8a7248;
  --chip-border:rgba(69,79,94,.22);
  --stat-bg:rgba(138,114,72,.1);--stat-border:rgba(138,114,72,.26);--stat-ink:#695532;
  --quote-bg:#f5f2eb;--code-bg:#f1eee6;--code-ink:#4e4a41;
}
body.night,
body.night[data-palette="default"]{
  --bg:#0f1220;--paper:#181c2e;--ink:#eaecf8;--muted:#a6aec8;--line:#2c324d;
  --accent:#b5abff;--accent2:#5ed9cf;
  --chip-bg:rgba(255,255,255,.07);--chip-border:rgba(181,171,255,.26);
  --stat-bg:rgba(94,217,207,.13);--stat-border:rgba(94,217,207,.30);--stat-ink:#8eeae2;
  --quote-bg:#21253d;--code-bg:#252942;--code-ink:#f2b6e1;
}
body.night[data-palette="ocean"]{
  --bg:#0b1520;--paper:#122030;--ink:#e6f1fb;--muted:#96b0c8;--line:#233a52;
  --accent:#6ec6ff;--accent2:#52dfd4;
  --chip-border:rgba(110,198,255,.28);
  --stat-bg:rgba(82,223,212,.13);--stat-border:rgba(82,223,212,.30);--stat-ink:#89ece4;
  --quote-bg:#182b40;--code-bg:#1b3047;--code-ink:#9cd8ff;
}
body.night[data-palette="forest"]{
  --bg:#0d1712;--paper:#15221b;--ink:#e8f3ec;--muted:#9cb6a6;--line:#273e32;
  --accent:#6ce0a8;--accent2:#e6c26e;
  --chip-border:rgba(108,224,168,.28);
  --stat-bg:rgba(108,224,168,.13);--stat-border:rgba(108,224,168,.30);--stat-ink:#93ecc0;
  --quote-bg:#1b2e24;--code-bg:#1f3328;--code-ink:#9be8c2;
}
body.night[data-palette="sunset"]{
  --bg:#19110f;--paper:#241916;--ink:#f7ece7;--muted:#c6aaa0;--line:#402e29;
  --accent:#ff9b87;--accent2:#f5c16c;
  --chip-border:rgba(255,155,135,.28);
  --stat-bg:rgba(245,193,108,.13);--stat-border:rgba(245,193,108,.30);--stat-ink:#fad391;
  --quote-bg:#2f211d;--code-bg:#352520;--code-ink:#ffb8a8;
}
body.night[data-palette="royal"]{
  --bg:#0e1022;--paper:#161932;--ink:#edeffb;--muted:#a5acce;--line:#2c3159;
  --accent:#98a8ff;--accent2:#e8be74;
  --chip-border:rgba(152,168,255,.28);
  --stat-bg:rgba(232,190,116,.13);--stat-border:rgba(232,190,116,.30);--stat-ink:#f2d193;
  --quote-bg:#1e2242;--code-bg:#23284c;--code-ink:#b9c4ff;
}
body.night[data-palette="plum"]{
  --bg:#16101c;--paper:#221829;--ink:#f4eaf9;--muted:#bca5c9;--line:#3d2d4a;
  --accent:#da9eff;--accent2:#f68fb7;
  --chip-border:rgba(218,158,255,.28);
  --stat-bg:rgba(246,143,183,.13);--stat-border:rgba(246,143,183,.30);--stat-ink:#fab3ce;
  --quote-bg:#2d2037;--code-bg:#33243f;--code-ink:#e8bfff;
}
body.night[data-palette="mono"]{
  --bg:#121315;--paper:#1b1c20;--ink:#eaebef;--muted:#a0a4b0;--line:#30333c;
  --accent:#cfd5e2;--accent2:#dcbf89;
  --chip-border:rgba(207,213,226,.24);
  --stat-bg:rgba(220,191,137,.13);--stat-border:rgba(220,191,137,.30);--stat-ink:#ead3a6;
  --quote-bg:#23252b;--code-bg:#282a31;--code-ink:#dce0ea;
}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;padding:16px;background:var(--bg);color:var(--ink);font-family:var(--reader-family);transition:background .22s ease,color .22s ease}
button,input,select{font-family:inherit}
.progress{height:3px;position:fixed;z-index:35;top:0;left:0;width:100%;background:transparent}
.progress span{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--accent),var(--accent2));transition:width .15s}

/* ===== نوار بالای مینیمال و شیشه‌ای ===== */
.readerbar{
  position:sticky;top:10px;z-index:25;width:100%;max-width:var(--reader-maxw);margin:0 auto 14px;padding:8px 12px;
  background:var(--paper);background:color-mix(in srgb,var(--paper) 88%,transparent);
  backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);
  border:1px solid var(--line);border-radius:16px;
  display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;
  container-type:inline-size;container-name:readerbar;
  box-shadow:0 8px 26px rgba(15,20,45,.07);
  transition:max-width .22s ease;
}
body.night .readerbar{box-shadow:0 10px 30px rgba(0,0,0,.35)}
.bar-start,.bar-end{display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0;max-width:100%}
.bar-center{flex:1 1 160px;display:flex;justify-content:center;min-width:130px;max-width:260px}
.brand{
  font-weight:900;color:var(--accent);font-size:13.5px;cursor:pointer;
  background:none;border:0;padding:5px 6px;border-radius:9px;white-space:nowrap;
  max-width:100%;overflow:hidden;text-overflow:ellipsis;
  transition:background .15s;
}
.brand:hover{background:var(--quote-bg)}
.search-wrap{position:relative;width:100%}
.search-wrap input{
  width:100%;font-size:12px;border:1px solid var(--line);
  background:color-mix(in srgb,var(--bg) 72%,var(--paper));color:var(--ink);
  border-radius:999px;padding:6.5px 12px;outline:none;transition:border-color .15s,background .15s;
}
.search-wrap input:focus{border-color:var(--accent);background:var(--paper)}
.bar-btn{
  display:inline-flex;align-items:center;justify-content:center;gap:5px;
  flex:0 1 auto;min-width:fit-content;max-width:100%;
  font-size:12px;font-weight:600;border:1px solid var(--line);
  background:var(--paper);color:var(--ink);border-radius:10px;padding:6.5px 10px;
  cursor:pointer;white-space:nowrap;transition:border-color .15s,background .15s,color .15s;
}
.bar-btn:hover{border-color:var(--accent);color:var(--accent)}
.bar-btn.is-active{background:var(--stat-bg);border-color:var(--accent2);color:var(--accent2);font-weight:700}
.bar-btn.icon-only{padding:6.5px 9px}
.bar-btn.settings-trigger{
  background:color-mix(in srgb,var(--accent) 10%,var(--paper));
  border-color:color-mix(in srgb,var(--accent) 26%,var(--line));
  color:var(--accent);font-weight:700;
}
.bar-btn.settings-trigger:hover{background:color-mix(in srgb,var(--accent) 16%,var(--paper))}
.hl-indicator{width:9px;height:9px;border-radius:50%;display:inline-block;flex:none;border:1px solid rgba(0,0,0,.18)}

.search-status{display:block;max-width:var(--reader-maxw);margin:0 auto 10px;font-size:12px;color:var(--muted);padding:0 6px}
.search-status:empty{display:none}

/* ===== پنل کشویی تنظیمات (Settings Drawer) ===== */
.settings-shade{position:fixed;inset:0;background:rgba(10,14,30,.46);z-index:44;opacity:0;visibility:hidden;transition:.2s;backdrop-filter:blur(3px)}
.settings-shade.open{opacity:1;visibility:visible}
.settings-drawer{
  position:fixed;z-index:45;top:0;inset-inline-end:0;height:100dvh;width:min(360px,92vw);
  background:var(--paper);color:var(--ink);border-inline-start:1px solid var(--line);
  box-shadow:0 0 40px rgba(10,14,30,.24);
  transform:translateX(${settingsOffTransform});transition:transform .26s cubic-bezier(.22,1,.36,1);
  display:flex;flex-direction:column;
}
.settings-drawer.open{transform:translateX(0)}
.settings-head{
  display:flex;justify-content:space-between;align-items:center;
  padding:16px 18px;border-bottom:1px solid var(--line);
}
.settings-head strong{font-size:14.5px;font-weight:800;color:var(--ink);display:flex;align-items:center;gap:7px}
.settings-close{
  border:1px solid var(--line);background:var(--bg);color:var(--ink);
  border-radius:9px;font-size:20px;width:32px;height:32px;display:grid;place-items:center;cursor:pointer;line-height:1;
}
.settings-close:hover{border-color:var(--accent);color:var(--accent)}
.settings-body{flex:1;overflow:auto;padding:16px 18px;display:flex;flex-direction:column;gap:16px}
.set-group{display:flex;flex-direction:column;gap:8px}
.set-label{font-size:12px;font-weight:700;color:var(--muted);display:flex;justify-content:space-between;align-items:center}
.set-val{font-size:11.5px;font-weight:700;color:var(--accent);font-family:ui-monospace,SFMono-Regular,Consolas,monospace}

.seg-control{
  display:flex;flex-wrap:wrap;gap:4px;
  padding:4px;border-radius:11px;background:var(--bg);border:1px solid var(--line);
}
.seg-btn{
  flex:1 1 auto;min-width:fit-content;display:inline-flex;align-items:center;justify-content:center;gap:4px;
  border:0;background:transparent;color:var(--muted);font-size:12px;font-weight:700;white-space:nowrap;
  padding:7px 10px;border-radius:8px;cursor:pointer;transition:background .15s,color .15s,box-shadow .15s;
}
.seg-btn:hover{color:var(--ink)}
.seg-btn.active{background:var(--paper);color:var(--accent);box-shadow:0 2px 8px rgba(15,20,45,.08)}
body.night .seg-btn.active{box-shadow:0 2px 8px rgba(0,0,0,.32)}

.font-stepper{
  display:flex;align-items:center;gap:8px;padding:4px;border-radius:11px;
  background:var(--bg);border:1px solid var(--line);
}
.font-stepper button{
  flex:1;border:0;background:var(--paper);color:var(--ink);font-size:13px;font-weight:800;
  padding:7px 10px;border-radius:8px;cursor:pointer;transition:color .15s,background .15s;
}
.font-stepper button:hover{color:var(--accent)}
.font-stepper span{min-width:52px;text-align:center;font-size:12.5px;font-weight:800;color:var(--accent)}

.set-select{
  width:100%;padding:8px 11px;border-radius:10px;border:1px solid var(--line);
  background:var(--bg);color:var(--ink);font-size:12.5px;font-weight:600;outline:none;cursor:pointer;
}
.set-select:focus{border-color:var(--accent)}

.swatch-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
.swatch-btn{
  display:flex;align-items:center;gap:8px;padding:7px 9px;border-radius:10px;
  border:1px solid var(--line);background:var(--bg);color:var(--ink);
  font-size:11.5px;font-weight:600;cursor:pointer;text-align:start;transition:border-color .15s,background .15s;
}
.swatch-btn:hover{border-color:var(--accent)}
.swatch-btn.active{border-color:var(--accent);background:var(--quote-bg);color:var(--accent);font-weight:700}
.swatch-dot{width:18px;height:18px;border-radius:50%;flex:0 0 18px;box-shadow:0 2px 6px rgba(0,0,0,.15)}
.swatch-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

.pill-grid{display:flex;flex-wrap:wrap;gap:6px}
.pill-btn{
  padding:6px 11px;border-radius:999px;border:1px solid var(--line);
  background:var(--bg);color:var(--ink);font-size:11.5px;font-weight:600;cursor:pointer;
  transition:border-color .15s,background .15s,color .15s;
}
.pill-btn:hover{border-color:var(--accent)}
.pill-btn.active{background:var(--accent);border-color:var(--accent);color:#fff;font-weight:700}
body.night .pill-btn.active{color:#121524}

.hl-dots{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:4px 2px}
.hl-dot{
  width:28px;height:28px;border-radius:50%;border:2px solid transparent;
  background:var(--dot);cursor:pointer;transition:transform .15s,box-shadow .15s;
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.12);
}
.hl-dot:hover{transform:scale(1.1)}
.hl-dot.active{border-color:var(--ink);transform:scale(1.12);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 25%,transparent)}

.settings-foot{
  padding:14px 18px;border-top:1px solid var(--line);
  display:flex;gap:8px;flex-wrap:wrap;
}
.settings-foot button{
  flex:1 1 120px;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;
  padding:9px 12px;border-radius:10px;font-size:12px;font-weight:700;cursor:pointer;
  border:1px solid var(--line);background:var(--bg);color:var(--ink);transition:border-color .15s,color .15s;
}
.settings-foot button:hover{border-color:var(--accent);color:var(--accent)}
.settings-foot button.primary-action{
  background:linear-gradient(135deg,var(--accent),var(--accent2));border:0;color:#fff;
}
body.night .settings-foot button.primary-action{color:#121524}

/* ===== کتاب و صفحات ===== */
.book{
  max-width:var(--reader-maxw);margin:0 auto;background:var(--paper);
  border:1px solid var(--line);border-radius:20px;box-shadow:0 14px 45px rgba(25,35,75,.10);
  overflow:hidden;min-height:74vh;transition:max-width .22s ease;
}
body.night .book{box-shadow:0 18px 50px rgba(0,0,0,.42)}
.cover{
  display:none;min-height:min(82svh,720px);padding:clamp(36px,8vw,92px) clamp(22px,6vw,70px);
  justify-content:center;align-items:center;text-align:center;position:relative;isolation:isolate;overflow:hidden;
  background:radial-gradient(circle at 16% 18%,rgba(37,182,174,.22),transparent 38%),radial-gradient(circle at 84% 82%,rgba(103,89,214,.22),transparent 42%),linear-gradient(145deg,var(--paper),var(--bg));
  break-after:page;
}
.cover.active{display:flex}
.cover:before,.cover:after{content:"";position:absolute;z-index:-1;pointer-events:none;border:1.5px solid color-mix(in srgb,var(--accent) 26%,transparent);border-radius:50%;width:clamp(200px,38vw,460px);height:clamp(200px,38vw,460px)}
.cover:before{top:-20%;right:-13%}
.cover:after{bottom:-28%;left:-15%;width:clamp(240px,45vw,540px);height:clamp(240px,45vw,540px);border-color:color-mix(in srgb,var(--accent2) 28%,transparent)}
body.night .cover[data-cover="aurora"]{background:radial-gradient(circle at 18% 20%,rgba(55,190,193,.26),transparent 40%),radial-gradient(circle at 82% 78%,rgba(128,112,240,.30),transparent 44%),linear-gradient(150deg,#181c30,#232042 55%,#152936)}
.cover[data-cover="ocean"]{background:radial-gradient(ellipse at 85% 15%,rgba(14,165,233,.28),transparent 46%),radial-gradient(ellipse at 12% 88%,rgba(20,184,166,.26),transparent 48%),linear-gradient(160deg,#f0f9ff 0%,#dff2fb 52%,#e4f7f5 100%)}
.cover[data-cover="ocean"]:before{border-color:rgba(14,165,233,.34)}
.cover[data-cover="ocean"]:after{border-color:rgba(20,184,166,.34)}
body.night .cover[data-cover="ocean"]{background:radial-gradient(ellipse at 85% 15%,rgba(56,189,248,.28),transparent 46%),radial-gradient(ellipse at 12% 88%,rgba(45,212,191,.24),transparent 48%),linear-gradient(160deg,#0c1e30 0%,#12314a 55%,#0e333a 100%)}
.cover[data-cover="botanical"]{background:radial-gradient(circle at 88% 16%,rgba(130,195,65,.28),transparent 42%),radial-gradient(circle at 14% 84%,rgba(34,139,94,.24),transparent 46%),linear-gradient(150deg,#f4fbf4 0%,#e5f4ea 52%,#eef6e6 100%)}
.cover[data-cover="botanical"]:before{border-radius:64% 36% 70% 30% / 45% 60% 40% 55%;border-color:rgba(46,139,87,.32)}
.cover[data-cover="botanical"]:after{border-radius:38% 62% 42% 58% / 58% 42% 58% 42%;border-color:rgba(130,195,65,.36)}
body.night .cover[data-cover="botanical"]{background:radial-gradient(circle at 88% 16%,rgba(130,195,65,.22),transparent 42%),radial-gradient(circle at 14% 84%,rgba(52,211,153,.20),transparent 46%),linear-gradient(150deg,#112018 0%,#183226 55%,#1c2e21 100%)}
.cover[data-cover="classic"]{background:radial-gradient(circle at 50% 0%,rgba(224,173,112,.22),transparent 52%),linear-gradient(180deg,#fdfaf3,#f6efe2);box-shadow:inset 0 0 0 12px rgba(255,255,255,.55),inset 0 0 0 14px rgba(186,142,82,.32)}
.cover[data-cover="classic"]:before,.cover[data-cover="classic"]:after{display:none}
body.night .cover[data-cover="classic"]{background:radial-gradient(circle at 50% 0%,rgba(224,173,112,.16),transparent 55%),linear-gradient(180deg,#1f1b17,#171412);box-shadow:inset 0 0 0 12px rgba(255,255,255,.03),inset 0 0 0 14px rgba(224,173,112,.28)}
.cover[data-cover="minimal"]{background:var(--paper);border-top:7px solid var(--accent)}
.cover[data-cover="minimal"]:before,.cover[data-cover="minimal"]:after{display:none}
body.night .cover[data-cover="minimal"]{background:var(--paper);border-top:7px solid var(--accent)}
.cover-inner{max-width:780px;width:100%;text-align:center;display:flex;flex-direction:column;align-items:center}
.cover-kicker{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--accent2);font-weight:800;padding:6px 16px;border-radius:999px;background:var(--stat-bg);border:1px solid var(--stat-border);margin-bottom:22px}
.cover h1{font-size:clamp(30px,5.6vw,58px);line-height:1.45;color:var(--accent);font-weight:900;letter-spacing:-.02em;margin:0;max-width:100%;overflow-wrap:anywhere}
.cover-subtitle{font-size:clamp(15px,2vw,21px);line-height:1.85;color:var(--muted);margin-top:16px;max-width:640px;font-weight:500}
.cover-divider{width:76px;height:3px;border-radius:999px;margin:24px auto 0;background:linear-gradient(90deg,var(--accent),var(--accent2));opacity:.75}
.cover-meta{display:flex;justify-content:center;align-items:center;gap:10px 12px;flex-wrap:wrap;margin-top:24px;max-width:720px}
.cover-meta .meta-chip{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center;padding:8px 15px;border-radius:999px;font-size:13px;line-height:1.5;color:var(--ink);background:var(--chip-bg);border:1px solid var(--chip-border);box-shadow:0 2px 10px rgba(25,35,75,.05)}
.cover-meta .meta-chip.meta-group{border-radius:16px;padding:7px 13px;gap:6px}
.cover-meta .meta-chip b{font-weight:700;color:var(--accent)}
.cover-meta .meta-tag{display:inline-flex;align-items:center;padding:2px 10px;border-radius:999px;font-size:12.5px;line-height:1.55;background:color-mix(in srgb,var(--accent) 11%,transparent);border:1px solid color-mix(in srgb,var(--accent) 24%,transparent);color:var(--ink)}
.cover-meta .meta-chip.stat{background:var(--stat-bg);border-color:var(--stat-border);color:var(--stat-ink)}
.cover-description{max-width:620px;margin:26px auto 0;padding-top:20px;border-top:1px dashed var(--line);line-height:2.1;color:var(--muted);font-size:14.5px;white-space:pre-line}
.start-reading-btn{margin-top:32px;border:0;border-radius:999px;padding:12px 28px;font:inherit;font-size:14px;font-weight:800;color:#fff;cursor:pointer;background:linear-gradient(135deg,var(--accent),var(--accent2));box-shadow:0 8px 22px color-mix(in srgb,var(--accent) 34%,transparent);transition:transform .16s ease,box-shadow .16s ease}
body.night .start-reading-btn{color:#121524}
.start-reading-btn:hover{transform:translateY(-2px)}
.chapter-page{display:none;min-height:68vh;padding:clamp(22px,5vw,60px);position:relative}
.chapter-page.active{display:block}
body.scroll-mode .cover{display:flex}
body.scroll-mode .chapter-page{display:block;min-height:0;border-top:0;padding-top:0;padding-bottom:0}
body.scroll-mode .chapter-page:first-child{padding-top:clamp(22px,5vw,60px)}
body.scroll-mode .chapter-page:last-child{padding-bottom:clamp(22px,5vw,60px)}
body.scroll-mode .chapter-footer{display:none!important}
body.scroll-mode .article{padding-bottom:0}
body.scroll-mode .navrow{display:none}
/* Focus reader: متن بدون اجزای رابط کاربری، مناسب دسکتاپ و موبایل */
body.focus-mode{padding:0;background:var(--paper)}
body.focus-mode .progress,body.focus-mode .readerbar,body.focus-mode .cover,body.focus-mode .bookmarks,body.focus-mode .navrow,body.focus-mode .chapter-footer,body.focus-mode #searchStatus,body.focus-mode .fn-popover{display:none!important}
body.focus-mode .book{max-width:100%;min-height:0;margin:0;border:0;border-radius:0;box-shadow:none;background:transparent;overflow:visible}
body.focus-mode .chapter-page,body.focus-mode .chapter-page.active{display:block;height:auto;min-height:0;max-height:none;overflow:visible;padding:0;border:0}
body.focus-mode .book-viewport{height:auto;overflow:visible}
body.focus-mode .book-viewport>.article{height:auto;column-width:auto;column-gap:0;column-fill:auto;transform:none!important;transition:none;padding:36px 24px 64px;margin:0 auto;max-width:780px}
body.focus-mode .article{font-size:var(--reader-font);line-height:var(--reader-lh);color:var(--ink)}
body.focus-mode .article h1,body.focus-mode .article h2,body.focus-mode .article h3,body.focus-mode .article h4{border:0;padding-inline:0;color:var(--ink)}
body.focus-mode .article blockquote{border:0;border-inline-start:2px solid var(--line);border-radius:0;background:transparent;padding-inline:1em}
body.focus-mode .article pre,body.focus-mode .article table,body.focus-mode .article .nora-callout,body.focus-mode .article .md-embed-card,body.focus-mode .article .nora-mermaid-wrap{box-shadow:none;border-radius:0}
@media(max-width:600px){body.focus-mode .book-viewport>.article{padding:28px 20px 52px;max-width:100%;font-size:clamp(16px,4.4vw,var(--reader-font));line-height:1.95}body.focus-mode .article h1{font-size:1.65em}body.focus-mode .article h2{font-size:1.35em;margin-top:1.7em}body.focus-mode .article img,body.focus-mode .article video{max-width:100%;height:auto}}
.focus-controls{
  position:fixed;z-index:42;inset-inline-start:50%;bottom:max(18px,env(safe-area-inset-bottom));
  transform:translate(-50%,18px);display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;
  max-width:calc(100vw - 24px);padding:7px;border:1px solid color-mix(in srgb,var(--line) 75%,transparent);
  border-radius:999px;background:color-mix(in srgb,var(--paper) 86%,transparent);
  box-shadow:0 10px 34px rgba(0,0,0,.16);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);
  opacity:0;visibility:hidden;pointer-events:none;transition:opacity .2s,transform .2s,visibility .2s;
}
.focus-controls.visible{opacity:1;visibility:visible;pointer-events:auto;transform:translate(-50%,0)}
.focus-controls button{
  display:inline-flex;align-items:center;justify-content:center;flex:0 1 auto;
  min-width:44px;min-height:42px;padding:7px 13px;border:0;border-radius:999px;
  background:transparent;color:var(--ink);font:700 14px/1 var(--reader-family);cursor:pointer;
}
.focus-controls button:hover,.focus-controls button:focus-visible{background:var(--quote-bg);color:var(--accent);outline:none}
.focus-controls #focusSettingsBtn{background:var(--accent);color:#fff;min-width:52px;font-size:16px}
.focus-controls #focusSettingsBtn:hover{filter:brightness(1.08)}
body.night .focus-controls{box-shadow:0 10px 34px rgba(0,0,0,.42)}
body:not(.focus-mode) .focus-controls{display:none!important}
body.focus-mode .toc-drawer,body.focus-mode .settings-drawer{z-index:48}
body.focus-mode .toc-shade,body.focus-mode .settings-shade{z-index:47}
@media(max-width:600px){
  .focus-controls{bottom:max(12px,env(safe-area-inset-bottom));gap:5px;padding:6px}
  .focus-controls button{min-width:46px;min-height:44px}
}
.book-viewport{display:block}
body.book-mode .book{min-height:0}
body.book-mode .chapter-page{
  height:calc(100svh - 160px);min-height:420px;max-height:calc(100svh - 130px);
  padding:22px 26px 46px;overflow:hidden;
}
body.book-mode .book-viewport{
  width:100%;height:100%;overflow:hidden;position:relative;touch-action:pan-y;
}
body.book-mode .book-viewport>.article{
  height:100%;padding:0;margin:0;
  column-width:var(--book-col-w,100%);column-gap:var(--book-col-gap,32px);column-fill:auto;
  transition:transform .28s cubic-bezier(.22,1,.36,1);will-change:transform;
}
body.book-mode .article img,
body.book-mode .article .md-figure img{max-height:calc(100svh - 290px);width:auto;object-fit:contain}
body.book-mode .article pre,
body.book-mode .article table,
body.book-mode .article .nora-callout,
body.book-mode .article .md-figure,
body.book-mode .article .nora-mermaid-wrap,
body.book-mode .article .nora-math-block,
body.book-mode .article .nora-code-block{break-inside:avoid}
body.book-mode .chapter-footer{bottom:12px;inset-inline:26px}
.article{font-size:var(--reader-font);line-height:var(--reader-lh);overflow-wrap:anywhere;padding:0 0 56px}
.article h1,.article h2,.article h3,.article h4,.article h5,.article h6{line-height:1.55;scroll-margin-top:90px}
.article h1{font-size:2em;color:var(--accent);border-bottom:3px solid var(--line);padding-bottom:16px}
.article h2{font-size:1.5em;color:var(--accent2);margin:2em 0 .7em;padding-inline-start:13px;border-inline-start:5px solid var(--accent2)}
.article h3{font-size:1.22em;color:#c06b35;margin:1.6em 0 .55em}
body.night .article h3{color:#f2b688}
.article h4{font-size:1.08em;color:var(--accent);margin:1.4em 0 .5em}
.article h5{font-size:1.02em;color:var(--accent2);font-weight:700;margin:1.25em 0 .45em}
.article h6{font-size:.96em;color:var(--muted);font-weight:700;margin:1.15em 0 .4em}
.article p{margin:.85em 0}
.article strong{color:var(--accent);font-weight:800}
.article h1 strong,.article h2 strong,.article h3 strong,.article h4 strong,.article h5 strong,.article h6 strong{color:inherit;font-weight:inherit}
.article em{color:#b36b35}
body.night .article em{color:#ebb485}
.article a{color:var(--accent2);text-decoration:none;border-bottom:1px dashed currentColor}
.md-wikilink{color:var(--accent);font-weight:600;border-bottom:1px dotted color-mix(in srgb,var(--accent) 45%,transparent)}
.article blockquote{margin:1.4em 0;padding:14px 18px;background:var(--quote-bg);border-inline-start:4px solid var(--accent);border-radius:12px}
.article ul,.article ol{padding-inline-start:2em;margin:.8em 0}
.article li{padding:.18em 0}
.article li::marker{color:var(--accent)}
.article hr{border:0;height:1px;background:linear-gradient(90deg,transparent,var(--accent),transparent);margin:2.3em 0}
.article code{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;background:var(--code-bg);color:var(--code-ink);padding:.15em .45em;border-radius:6px;font-size:.88em;direction:ltr;unicode-bidi:plaintext}
.nora-code-block{
  margin:1.35em 0;border-radius:14px;overflow:hidden;direction:ltr;text-align:left;
  border:1px solid var(--line);
  background:color-mix(in srgb,var(--bg) 55%,var(--paper));
  box-shadow:0 4px 16px rgba(15,20,45,.05);
  break-inside:avoid;
}
body.night .nora-code-block{
  background:#151828;border-color:rgba(255,255,255,.09);
  box-shadow:0 8px 24px rgba(0,0,0,.28);
}
.nora-code-head{
  display:flex;align-items:center;justify-content:space-between;gap:10px;
  padding:8px 14px;
  background:color-mix(in srgb,var(--accent) 7%,var(--paper));
  border-bottom:1px solid var(--line);
}
body.night .nora-code-head{
  background:rgba(255,255,255,.04);border-bottom-color:rgba(255,255,255,.08);
}
.nora-code-lang{
  display:inline-flex;align-items:center;gap:8px;
  font-family:ui-monospace,SFMono-Regular,Consolas,monospace;
  font-size:11.5px;font-weight:800;letter-spacing:.04em;color:var(--accent);
}
.nora-code-dots{display:inline-flex;align-items:center;gap:5px}
.nora-code-dots i{width:8px;height:8px;border-radius:50%;display:block;opacity:.75}
.nora-code-dots i:nth-child(1){background:#ff5f56}
.nora-code-dots i:nth-child(2){background:#ffbd2e}
.nora-code-dots i:nth-child(3){background:#27c93f}
.nora-code-copy{
  border:1px solid var(--line);background:var(--paper);color:var(--ink);
  border-radius:8px;padding:4px 10px;font-size:11.5px;font-weight:700;
  cursor:pointer;transition:border-color .15s,color .15s,background .15s;
}
.nora-code-copy:hover{border-color:var(--accent);color:var(--accent)}
.nora-code-copy.copied{
  background:var(--stat-bg);border-color:var(--accent2);color:var(--accent2);
}
body.night .nora-code-copy{
  background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.14);color:#e2e6f5;
}
body.night .nora-code-copy:hover{border-color:var(--accent);color:var(--accent)}
.article pre{
  direction:ltr;text-align:left;margin:0;padding:16px 18px;
  background:color-mix(in srgb,var(--bg) 55%,var(--paper));
  color:var(--ink);border-radius:13px;overflow:auto;
  line-height:1.72;font-size:.9em;border:1px solid var(--line);
}
body.night .article pre{
  background:#151828;color:#e6eaf8;border-color:rgba(255,255,255,.08);
}
.nora-code-block pre{
  border:0;border-radius:0;background:transparent;
}
.article pre code{background:none;color:inherit;padding:0;font-size:1em}
.article table{border-collapse:separate;border-spacing:0;width:100%;margin:1.3em 0;border:1px solid var(--line);border-radius:12px;overflow:hidden;font-size:.9em}
.article th{background:var(--quote-bg);color:var(--accent)}
.article td,.article th{padding:10px 12px;border-bottom:1px solid var(--line);text-align:start}
.article tr:last-child td{border-bottom:0}
.article tr:nth-child(even) td{background:color-mix(in srgb,var(--accent) 4%,var(--paper))}
.article img{max-width:100%;height:auto;border-radius:12px;display:inline-block;vertical-align:middle}
.article img.md-zoomable{cursor:zoom-in;transition:transform .16s ease}
.article img.md-zoomable:hover{transform:scale(1.008)}
.article input{accent-color:var(--accent)}
.article li.nora-task-item{list-style:none;margin-inline-start:-1.4em}
.article .nora-task-label{display:inline-flex;align-items:baseline;gap:8px;cursor:pointer;user-select:none}
.article .nora-task-cb{width:1.05em;height:1.05em;flex:0 0 auto;margin:0;cursor:pointer;transform:translateY(2px);accent-color:var(--accent)}
.article .nora-task-text{transition:opacity .16s ease}
.article li.nora-task-item.is-checked .nora-task-text{text-decoration:line-through;opacity:.62}
.md-figure{margin:1.45em auto;text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px}
.md-figure img,.md-figure video{max-width:100%;height:auto;border-radius:14px;border:1px solid var(--line);box-shadow:0 8px 24px rgba(15,20,45,.10)}
.md-figure figcaption{font-size:.84em;color:var(--muted);line-height:1.6;max-width:90%}
.md-img-missing{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;padding:11px 16px;border-radius:12px;background:var(--quote-bg);border:1.5px dashed var(--line);color:var(--muted);font-size:.85em}
.md-embed-card{margin:1.3em 0;border:1px solid var(--line);border-radius:14px;background:var(--quote-bg);overflow:hidden}
.md-embed-row{display:flex;align-items:center;gap:12px;padding:12px 15px;flex-wrap:wrap}
.md-file-icon{width:42px;height:42px;flex:0 0 42px;border-radius:11px;display:grid;place-items:center;font-weight:800;font-size:11px;letter-spacing:.03em;background:var(--paper);color:var(--accent);border:1px solid var(--chip-border);font-family:ui-monospace,SFMono-Regular,Consolas,monospace}
.md-file-info{display:flex;flex-direction:column;min-width:0;flex:1;gap:2px}
.md-file-name{font-weight:700;font-size:.92em;color:var(--ink);overflow-wrap:anywhere;line-height:1.5}
.md-file-sub{font-size:.76em;color:var(--muted);line-height:1.4;direction:ltr;text-align:start}
.md-file-actions{display:flex;gap:7px;flex-wrap:wrap;align-items:center}
.md-file-btn{display:inline-flex;align-items:center;gap:5px;padding:6px 12px;border-radius:9px;font-size:.8em;font-weight:700;background:var(--paper);color:var(--accent)!important;border:1px solid var(--chip-border)!important;text-decoration:none;cursor:pointer;line-height:1.5}
.md-file-btn:hover{border-color:var(--accent)!important}
.md-audio-wrap{padding:0 15px 13px}
.md-audio-wrap audio{width:100%;height:40px;display:block}
.md-video-wrap{padding:0 15px 14px;text-align:center}
.md-video-wrap video{max-width:100%;border-radius:10px;background:#000}
.md-pdf-details{border-top:1px solid var(--line)}
.md-pdf-details summary{padding:9px 15px;font-size:.82em;font-weight:700;color:var(--accent2);cursor:pointer;user-select:none;list-style:none;display:flex;align-items:center;gap:6px}
.md-pdf-details summary::-webkit-details-marker{display:none}
.md-pdf-frame{width:100%;height:540px;border:0;display:block;background:#fff}
.md-inline-file{display:inline-flex;align-items:center;gap:6px;vertical-align:middle;padding:2px 10px;margin:0 2px;border-radius:999px;font-size:.84em;font-weight:700;background:var(--quote-bg);border:1px solid var(--chip-border)!important;color:var(--accent)!important;text-decoration:none}
.md-inline-file small{font-weight:600;opacity:.75;font-family:monospace;font-size:.85em}
.lightbox{position:fixed;inset:0;z-index:60;background:rgba(8,11,24,.86);display:none;align-items:center;justify-content:center;padding:24px;backdrop-filter:blur(6px);cursor:zoom-out}
.lightbox.open{display:flex}
.lightbox img{max-width:94vw;max-height:88vh;border-radius:12px;box-shadow:0 20px 60px rgba(0,0,0,.5)}
.lightbox-close{position:fixed;top:16px;left:16px;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.45);color:#fff;font-size:24px;line-height:1;cursor:pointer;display:grid;place-items:center}
.lightbox-open{position:fixed;top:18px;right:18px;padding:7px 13px;border-radius:999px;border:1px solid rgba(255,255,255,.28);background:rgba(0,0,0,.5);color:#fff;font-size:12px;font-weight:700;text-decoration:none}
.lightbox-open:hover{background:rgba(255,255,255,.16)}
.md-img-link{display:inline-block;border:0!important;line-height:0}
.toc{display:none}
.toc-shade{position:fixed;inset:0;background:rgba(10,14,30,.5);z-index:39;opacity:0;visibility:hidden;transition:.2s;backdrop-filter:blur(3px)}
.toc-drawer{position:fixed;z-index:40;top:0;inset-inline-start:0;height:100dvh;width:min(340px,88vw);background:var(--paper);color:var(--ink);border-inline-end:1px solid var(--line);box-shadow:0 0 35px rgba(10,14,30,.22);transform:translateX(${drawerOffTransform});transition:transform .25s ease;padding:18px;overflow:auto}
.toc-drawer.open{transform:translateX(0)}
.toc-shade.open{opacity:1;visibility:visible}
.toc-head{display:flex;justify-content:space-between;align-items:center;padding-bottom:14px;border-bottom:1px solid var(--line);margin-bottom:12px}
.toc-head button{border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:8px;font-size:20px;width:34px;height:34px;cursor:pointer}
.toc-items a{display:block;padding:9px 11px;margin:3px 0;border-radius:9px;color:var(--ink);text-decoration:none;font-size:13px;line-height:1.7}
.toc-items a:hover,.toc-items a.current{background:var(--quote-bg);color:var(--accent);font-weight:700}
.toc-items a.toc-cover-link{border-bottom:1px dashed var(--line);margin-bottom:8px;padding-bottom:10px;color:var(--accent2);font-weight:700}
.toc-items a.level3{padding-inline-start:24px;font-size:12px}
.article mark{display:inline;line-height:inherit;vertical-align:baseline;border-radius:4px;padding:.05em .18em;cursor:pointer;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.article mark.hl-yellow{background:#ffec99;color:#3d3418}
.article mark.hl-green{background:#c5f0c4;color:#1e4720}
.article mark.hl-blue{background:#c7e6ff;color:#143a5c}
.article mark.hl-pink{background:#ffd2e5;color:#632543}
.article mark.hl-purple{background:#e3d4ff;color:#41266b}
.article mark.note{background:#c5efe7;color:#124542;border-bottom:2px solid #168d89}
body.night .article mark.hl-yellow{background:rgba(250,214,72,.28);color:#fff6cc}
body.night .article mark.hl-green{background:rgba(92,214,141,.26);color:#d7ffea}
body.night .article mark.hl-blue{background:rgba(96,178,245,.28);color:#daf0ff}
body.night .article mark.hl-pink{background:rgba(244,128,176,.28);color:#ffe0ee}
body.night .article mark.hl-purple{background:rgba(181,142,248,.28);color:#efe4ff}
body.night .article mark.note{background:rgba(56,192,182,.26);color:#d8fffb;border-bottom:2px solid #5ed9cf}
.chapter-footer{position:absolute;bottom:18px;inset-inline:clamp(22px,5vw,60px);display:flex;justify-content:space-between;align-items:center;color:var(--muted);font-size:11.5px;border-top:1px solid var(--line);padding-top:10px}
.bookmarks{max-width:var(--reader-maxw);margin:12px auto;padding:10px 14px;background:var(--paper);border:1px solid var(--line);border-radius:13px;font-size:12.5px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;color:var(--muted);transition:max-width .22s ease}
.bm-chip{display:inline-flex;align-items:center;gap:6px;padding:4px 10px 4px 6px;border-radius:999px;background:var(--stat-bg);border:1px solid var(--stat-border)}
.bm-chip a{color:var(--stat-ink);text-decoration:none;font-weight:600}
.bm-chip a:hover{text-decoration:underline}
.bm-del{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;border:0;background:transparent;color:var(--muted);font-size:14px;line-height:1;cursor:pointer;padding:0;transition:background .15s,color .15s}
.bm-del:hover{background:rgba(220,60,60,.16);color:#d93838}
body.night .bm-del:hover{background:rgba(255,107,107,.22);color:#ff8f8f}
.bm-clear{margin-inline-start:auto;border:1px solid var(--line);background:transparent;color:var(--muted);border-radius:8px;padding:4px 9px;font:inherit;font-size:11.5px;cursor:pointer}
.bm-clear:hover{border-color:#d93838;color:#d93838}
.navrow{max-width:var(--reader-maxw);margin:12px auto 24px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;transition:max-width .22s ease}
.navrow button{display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;flex:0 1 auto;border:1px solid var(--line);background:var(--paper);color:var(--ink);border-radius:11px;padding:10px 16px;cursor:pointer;font-weight:700;font-size:13px;transition:border-color .15s,color .15s}
.navrow button:hover:not(:disabled){border-color:var(--accent);color:var(--accent)}
.navrow button:disabled{opacity:.38;cursor:not-allowed}
.page-indicator{font-size:12.5px;color:var(--muted);font-weight:700}

/* ===== پاورقی‌ها (Obsidian Footnotes + Popover تعاملی) ===== */
.fn-ref{font-size:.72em;line-height:0;vertical-align:super;margin-inline:2px}
.fn-link{
  display:inline-flex;align-items:center;justify-content:center;
  min-width:19px;height:19px;padding:0 5px;border-radius:999px;
  background:color-mix(in srgb,var(--accent) 13%,var(--paper));
  border:1px solid color-mix(in srgb,var(--accent) 30%,transparent)!important;
  color:var(--accent)!important;font-weight:800;font-size:.95em;
  text-decoration:none;cursor:pointer;transition:transform .14s,background .14s,color .14s;
}
.fn-link:hover,.fn-link.is-open{background:var(--accent);color:#fff!important;transform:translateY(-1px)}
body.night .fn-link:hover,body.night .fn-link.is-open{color:#121524!important}

.chapter-footnotes{
  margin-top:2.4em;padding-top:18px;border-top:1.5px dashed var(--line);
  font-size:.86em;line-height:1.85;color:var(--muted);
}
.chapter-footnotes-title{
  font-size:.92em;font-weight:800;color:var(--accent);margin-bottom:10px;
  display:flex;align-items:center;gap:6px;
}
.chapter-footnotes ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.chapter-footnotes li{
  display:flex;align-items:flex-start;gap:9px;padding:8px 12px;border-radius:11px;
  background:color-mix(in srgb,var(--accent) 4%,var(--paper));
  border:1px solid color-mix(in srgb,var(--line) 85%,transparent);
  scroll-margin-top:95px;transition:border-color .2s,background .2s;
}
.chapter-footnotes li.fn-flash{
  border-color:var(--accent);
  background:var(--quote-bg);
}
.fn-num{
  flex:0 0 auto;min-width:22px;height:22px;padding:0 6px;border-radius:999px;
  display:inline-flex;align-items:center;justify-content:center;
  background:var(--quote-bg);color:var(--accent);font-weight:800;font-size:.85em;
  margin-top:2px;
}
.fn-body{flex:1;min-width:0;color:var(--ink)}
.fn-back{
  margin-inline-start:6px;font-size:.88em;font-weight:700;
  color:var(--accent2)!important;border:0!important;text-decoration:none;opacity:.85;
}
.fn-back:hover{opacity:1}

.fn-popover{
  position:fixed;z-index:55;width:min(360px,calc(100vw - 24px));
  background:var(--paper);color:var(--ink);
  border:1px solid var(--chip-border);border-radius:15px;
  box-shadow:0 16px 46px rgba(10,16,40,.22);
  padding:13px 15px;display:none;flex-direction:column;gap:8px;
  backdrop-filter:blur(16px);
}
body.night .fn-popover{box-shadow:0 18px 50px rgba(0,0,0,.5)}
.fn-popover.open{display:flex;animation:fnPopIn .16s ease}
@keyframes fnPopIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
.fn-pop-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:7px;border-bottom:1px solid var(--line)}
.fn-pop-badge{font-size:12px;font-weight:800;color:var(--accent);display:inline-flex;align-items:center;gap:5px}
.fn-pop-close{
  border:1px solid var(--line);background:var(--bg);color:var(--ink);
  width:26px;height:26px;border-radius:8px;font-size:16px;line-height:1;
  display:grid;place-items:center;cursor:pointer;
}
.fn-pop-close:hover{border-color:var(--accent);color:var(--accent)}
.fn-pop-body{font-size:13.5px;line-height:1.9;color:var(--ink);max-height:42vh;overflow:auto;overflow-wrap:anywhere}
.fn-pop-body a{color:var(--accent2);text-decoration:none;border-bottom:1px dashed currentColor}
.fn-pop-foot{display:flex;justify-content:flex-end;padding-top:4px}
.fn-pop-jump{
  border:0;background:transparent;color:var(--accent2);font-size:11.5px;font-weight:700;
  cursor:pointer;padding:2px 4px;
}
.fn-pop-jump:hover{text-decoration:underline}
@media(max-width:600px){
  .fn-popover{left:12px!important;right:12px!important;top:auto!important;bottom:14px!important;width:auto}
}

/* ===== نمودارهای Mermaid (روز و شب — آفلاین + زوم و جابه‌جایی) ===== */
.nora-mermaid-wrap{
  margin:1.5em auto;padding:16px;border-radius:14px;
  border:1px solid var(--line);background:var(--paper);
  overflow-x:auto;text-align:center;direction:ltr;
  break-inside:avoid;position:relative;cursor:zoom-in;
  transition:border-color .16s ease,box-shadow .16s ease;
}
.nora-mermaid-wrap:hover{
  border-color:color-mix(in srgb,var(--accent) 45%,var(--line));
  box-shadow:0 6px 20px rgba(15,20,45,.07);
}
body.night .nora-mermaid-wrap{background:#1c2035}
.nora-mermaid-svg{display:block;width:100%;text-align:center}
.nora-mermaid-svg svg{width:100%;max-width:100%;height:auto;display:block;margin:0 auto}
.nora-mermaid-dark{display:none}
body.night .nora-mermaid-light{display:none}
body.night .nora-mermaid-dark{display:block}
.mmd-lightbox{
  position:fixed;inset:0;z-index:62;background:rgba(8,11,24,.88);
  display:none;flex-direction:column;backdrop-filter:blur(6px);
}
.mmd-lightbox.open{display:flex}
.mmd-lb-bar{
  position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:64;
  max-width:calc(100vw - 24px);display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;
  padding:6px 10px;border-radius:24px;
  background:rgba(18,22,38,.86);border:1px solid rgba(255,255,255,.18);
  box-shadow:0 8px 28px rgba(0,0,0,.38);direction:ltr;
}
.mmd-lb-bar button{
  border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);
  color:#fff;border-radius:999px;min-width:34px;height:32px;padding:0 10px;
  font-size:13px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;
  transition:background .14s;
}
.mmd-lb-bar button:hover{background:rgba(255,255,255,.22)}
.mmd-lb-pct{color:#fff;font-size:12px;font-weight:700;min-width:46px;text-align:center;font-family:ui-monospace,SFMono-Regular,Consolas,monospace}
.mmd-lb-stage{
  flex:1;width:100%;height:100%;overflow:hidden;
  display:flex;align-items:center;justify-content:center;
  cursor:grab;touch-action:none;user-select:none;
}
.mmd-lb-stage.dragging{cursor:grabbing}
.mmd-lb-canvas{
  background:var(--paper);padding:24px 28px;border-radius:16px;
  box-shadow:0 20px 60px rgba(0,0,0,.45);
  display:flex;align-items:center;justify-content:center;
  direction:ltr;color:var(--ink);
}
body.night .mmd-lb-canvas{background:#1c2035}
.mmd-lb-canvas svg{display:block;pointer-events:none}
.mmd-lb-canvas math{font-size:inherit;color:var(--ink);pointer-events:none}

/* ===== فرمول‌های ریاضی LaTeX (برداری و آفلاین) ===== */
.nora-math-block{
  margin:1.4em auto;padding:18px 20px;border-radius:14px;
  border:1px solid var(--line);background:color-mix(in srgb,var(--accent) 3%,var(--paper));
  overflow-x:auto;text-align:center;direction:ltr;unicode-bidi:isolate;
  break-inside:avoid;cursor:zoom-in;
  transition:border-color .16s ease,box-shadow .16s ease;
}
.nora-math-block:hover{
  border-color:color-mix(in srgb,var(--accent) 45%,var(--line));
  box-shadow:0 6px 20px rgba(15,20,45,.07);
}
body.night .nora-math-block{background:#1c2035}
.nora-math-inner{display:inline-block;max-width:100%;font-size:1.18em;line-height:1.8;color:var(--ink)}
.nora-math-inner svg{max-width:100%;height:auto;display:block;margin:0 auto}
.nora-math-inner math{font-family:'Cambria Math','STIX Two Math','Latin Modern Math','Times New Roman',serif}
.nora-math-inner mtable{border-spacing:0.35em 0.5em}
.nora-math-inline{
  display:inline-block;direction:ltr;unicode-bidi:isolate;
  vertical-align:middle;margin-inline:2px;color:var(--ink);
}
.nora-math-inline svg{height:1.15em;width:auto;vertical-align:-0.18em}
.nora-math-inline math{font-family:'Cambria Math','STIX Two Math','Latin Modern Math','Times New Roman',serif;font-size:1.05em}

/* ===== نمودارها و تصاویر برداری SVG (خام و کدبلاک) ===== */
.nora-svg-wrap{
  margin:1.5em auto;padding:16px;border-radius:14px;
  border:1px solid var(--line);background:var(--paper);
  overflow-x:auto;text-align:center;direction:ltr;
  break-inside:avoid;cursor:zoom-in;
  transition:border-color .16s ease,box-shadow .16s ease;
}
.nora-svg-wrap:hover{
  border-color:color-mix(in srgb,var(--accent) 45%,var(--line));
  box-shadow:0 6px 20px rgba(15,20,45,.07);
}
body.night .nora-svg-wrap{background:#1c2035}
.nora-svg-wrap svg{max-width:100%;height:auto;display:block;margin:0 auto}

/* ===== جهت خودکار پاراگراف‌ها ===== */
body.auto-dir .article p,
body.auto-dir .article li,
body.auto-dir .article h1,
body.auto-dir .article h2,
body.auto-dir .article h3,
body.auto-dir .article h4,
body.auto-dir .article h5,
body.auto-dir .article h6,
body.auto-dir .article blockquote,
body.auto-dir .article td,
body.auto-dir .article th{unicode-bidi:plaintext;text-align:start}
body.auto-dir .article ul,
body.auto-dir .article ol{padding-inline:2em}

/* ===== بنر شروع فصل (فایل در خروجی پوشه) ===== */
.nora-chapter-banner{
  display:flex;align-items:center;justify-content:center;gap:10px;text-align:center;
  margin:0 auto 28px;padding:16px 22px;border-radius:16px;
  background:linear-gradient(135deg,color-mix(in srgb,var(--accent) 10%,var(--paper)),color-mix(in srgb,var(--accent2) 10%,var(--paper)));
  border:1.5px solid color-mix(in srgb,var(--accent) 26%,var(--line));
  color:var(--accent);font-size:1.45em;font-weight:900;line-height:1.5;scroll-margin-top:90px;
}
.nora-chapter-icon{font-size:1.05em}

/* ===== سلسله‌مراتب والد و فرزندی فهرست مطالب ===== */
.toc-items a.level1{
  font-weight:800;font-size:13.2px;color:var(--ink);
  margin-top:6px;
}
.toc-items a.level2{
  margin-inline-start:10px;padding-inline-start:14px;
  border-inline-start:2px solid var(--line);
  border-start-start-radius:0;border-end-start-radius:0;
  font-size:12.5px;color:var(--muted);padding-block:6px;
}
.toc-items a.level3{
  margin-inline-start:22px;padding-inline-start:14px;
  border-inline-start:1.5px dashed var(--line);
  border-start-start-radius:0;border-end-start-radius:0;
  font-size:11.8px;color:var(--muted);padding-block:5px;
}
.toc-items a.level2:hover,.toc-items a.level2.current,
.toc-items a.level3:hover,.toc-items a.level3.current{
  border-inline-start-color:var(--accent);color:var(--accent);
}

/* ===== گروه‌بندی فهرست مطالب در خروجی پوشه ===== */
.toc-group{
  border:1px solid var(--line);border-radius:13px;padding:7px;margin:10px 0;
  background:color-mix(in srgb,var(--bg) 48%,var(--paper));
  transition:border-color .18s ease,box-shadow .18s ease;
}
.toc-group.is-active-group{
  border-color:color-mix(in srgb,var(--accent) 45%,var(--line));
  box-shadow:0 4px 14px color-mix(in srgb,var(--accent) 10%,transparent);
}
.toc-items a.toc-file-link{
  display:flex;align-items:center;gap:6px;
  font-weight:800;font-size:13.2px;color:var(--accent);
  background:color-mix(in srgb,var(--accent) 9%,var(--paper));
  border:1px solid color-mix(in srgb,var(--accent) 18%,transparent);
  border-radius:9px;padding:8px 10px;margin:0;
}
.toc-items a.toc-file-link.current{
  background:var(--accent);color:#fff;border-color:var(--accent);
}
body.night .toc-items a.toc-file-link.current{color:#121524}
.toc-group-children{
  margin-top:6px;margin-inline-start:13px;padding-inline-start:10px;
  border-inline-start:2px solid color-mix(in srgb,var(--accent) 24%,var(--line));
  display:flex;flex-direction:column;gap:2px;
}
.toc-group-children:empty{display:none}
.toc-group-children a{
  position:relative;margin:0;padding:6px 10px;
  border-inline-start:0;border-radius:8px;font-size:12.4px;color:var(--muted);
}
.toc-group-children a.level1{font-weight:700;color:var(--ink);font-size:12.8px;margin-top:2px}
.toc-group-children a.level2{padding-inline-start:18px;font-size:12.2px}
.toc-group-children a.level3{padding-inline-start:28px;font-size:11.6px;opacity:.9}
.toc-group-children a::before{
  content:"";position:absolute;inset-inline-start:-10px;top:50%;
  width:8px;height:1.5px;background:color-mix(in srgb,var(--accent) 28%,var(--line));
}
.toc-group-children a.current::before,.toc-group-children a:hover::before{
  background:var(--accent);
}

/* ===== کالوت‌های ابسیدین (Callouts) ===== */
.nora-callout{
  --co-color:var(--accent);
  margin:1.35em 0;border-radius:13px;
  border:1px solid color-mix(in srgb,var(--co-color) 28%,var(--line));
  border-inline-start:4px solid var(--co-color);
  background:color-mix(in srgb,var(--co-color) 7%,var(--paper));
  overflow:hidden;break-inside:avoid;
}
.nora-callout-info,.nora-callout-todo{--co-color:#2563eb}
.nora-callout-tip,.nora-callout-abstract{--co-color:#0d9488}
.nora-callout-success{--co-color:#16a34a}
.nora-callout-warning,.nora-callout-question{--co-color:#d97706}
.nora-callout-danger{--co-color:#dc2626}
.nora-callout-example{--co-color:#7c3aed}
.nora-callout-quote{--co-color:#64748b}
body.night .nora-callout-info,body.night .nora-callout-todo{--co-color:#60a5fa}
body.night .nora-callout-tip,body.night .nora-callout-abstract{--co-color:#2dd4bf}
body.night .nora-callout-success{--co-color:#4ade80}
body.night .nora-callout-warning,body.night .nora-callout-question{--co-color:#fbbf24}
body.night .nora-callout-danger{--co-color:#f87171}
body.night .nora-callout-example{--co-color:#c084fc}
body.night .nora-callout-quote{--co-color:#94a3b8}
.nora-callout-title{
  display:flex;align-items:center;gap:8px;padding:11px 15px;
  font-weight:800;font-size:.96em;color:var(--co-color);list-style:none;
}
details.nora-callout>summary.nora-callout-title{cursor:pointer;user-select:none}
details.nora-callout>summary.nora-callout-title::-webkit-details-marker{display:none}
.nora-callout-chevron{
  margin-inline-start:auto;width:8px;height:8px;
  border-inline-end:2px solid currentColor;border-bottom:2px solid currentColor;
  transform:rotate(45deg);transition:transform .18s ease;opacity:.75;
}
details.nora-callout[open]>summary .nora-callout-chevron{transform:rotate(225deg)}
.nora-callout-body{padding:2px 15px 12px}
.nora-callout-body>:first-child{margin-top:0}
.nora-callout-body>:last-child{margin-bottom:0}
@media print{
  .mmd-lightbox{display:none!important}
  .nora-mermaid-light{display:block!important}
  .nora-mermaid-dark{display:none!important}
}

@container readerbar (max-width: 720px){
  .bar-start{order:1;flex:1 1 100%;min-width:0;justify-content:space-between}
  .bar-end{order:2;display:flex;flex-wrap:wrap;align-items:stretch;gap:6px;flex:1 1 100%;width:100%;min-width:0}
  .bar-center{order:3;flex:1 1 100%;width:100%;max-width:none;min-width:0}
  .bar-end .bar-btn{flex:1 1 44px;min-width:40px;min-height:40px;padding:7px 8px;gap:4px}
  .bar-end .bar-btn.icon-only{padding:7px 6px}
  .btn-label-hide{display:none}
}
@media(max-width:720px){
  .readerbar{gap:8px;padding:9px 10px}
}
@media(max-width:600px){
  body{padding:8px}
  .readerbar{top:4px;border-radius:13px}
  .book{border-radius:14px}
  .chapter-page{padding:22px 17px;min-height:70vh}
  body.book-mode .chapter-page{height:calc(100svh - 195px);min-height:360px;max-height:calc(100svh - 170px);padding:16px 16px 40px}
  body.book-mode .chapter-footer{inset-inline:16px;bottom:10px}
  .article h1{font-size:1.65em}
  .article h2{font-size:1.35em}
  .cover{min-height:80svh;padding:30px 18px}
  .cover h1{font-size:clamp(28px,8.5vw,42px)}
  .navrow{gap:8px}
  .navrow .page-indicator{flex:1 0 100%;order:-1;text-align:center;padding-bottom:2px}
  .navrow button{flex:1 1 130px;min-height:42px;padding:9px 12px;font-size:12.5px}
  .settings-foot button{flex:1 1 100%;min-height:40px}
  .nora-dialog-actions button{flex:1 1 120px}
}
.article blockquote>:first-child{margin-top:0}
.article blockquote>:last-child{margin-bottom:0}
.article li>ul,.article li>ol{margin-block:.35em 0}
.nora-search-flash{animation:nora-flash 1.8s ease}
@keyframes nora-flash{0%,60%{box-shadow:0 0 0 4px rgba(255,196,0,.45)}100%{box-shadow:0 0 0 4px transparent}}
::highlight(nora-search){background:#ffd54f;color:#1c1c1c}
.nora-dialog{position:fixed;inset:0;z-index:2000;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(12,14,26,.45);backdrop-filter:blur(3px)}
.nora-dialog-box{width:min(420px,100%);background:var(--paper);color:var(--ink);border:1px solid var(--line);border-radius:18px;box-shadow:0 24px 70px rgba(0,0,0,.28);padding:20px 22px;animation:nora-pop .16s ease-out}
@keyframes nora-pop{from{opacity:0;transform:translateY(8px) scale(.98)}}
.nora-dialog-title{font-weight:800;font-size:1.02rem;margin-bottom:10px}
.nora-dialog-message{margin:0 0 14px;white-space:pre-wrap;background:var(--quote-bg);border-inline-start:3px solid var(--accent);border-radius:10px;padding:10px 12px;line-height:1.8}
.nora-dialog-input{width:100%;box-sizing:border-box;font:inherit;color:inherit;background:transparent;border:1px solid var(--line);border-radius:12px;padding:10px 12px;resize:vertical;margin-bottom:14px}
.nora-dialog-input:focus{outline:2px solid var(--accent);outline-offset:1px;border-color:transparent}
.nora-dialog-actions{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}
.nora-dialog-actions button{display:inline-flex;align-items:center;justify-content:center;flex:0 1 auto;white-space:nowrap;font:inherit;font-size:.9rem;font-weight:700;cursor:pointer;border-radius:10px;border:1px solid var(--line);background:transparent;color:var(--ink);padding:7px 18px}
.nora-dialog-actions button.primary{background:var(--accent);border-color:var(--accent);color:#fff}
.nora-dialog-actions button.primary.danger{background:#d9485f;border-color:#d9485f}
.nora-toast{position:fixed;left:50%;bottom:86px;transform:translate(-50%,12px);z-index:2100;max-width:min(420px,calc(100% - 32px));background:var(--ink);color:var(--paper);border-radius:999px;padding:9px 18px;font-size:.88rem;box-shadow:0 10px 30px rgba(0,0,0,.25);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;text-align:center}
.nora-toast.show{opacity:1;transform:translate(-50%,0)}
@media (prefers-reduced-motion:reduce){.nora-dialog-box,.nora-search-flash{animation:none}.nora-toast{transition:none}}
@media print{
  body{padding:0;background:#fff;color:#111}
  .readerbar,.progress,.bookmarks,.navrow,#searchStatus,.toc-drawer,.toc-shade,.settings-drawer,.settings-shade,.start-reading-btn,.lightbox,.md-pdf-details,.fn-popover,.fn-back,.nora-code-copy{display:none!important}
  .book{box-shadow:none;border:0;max-width:none;border-radius:0}
  .cover,.cover.active{display:flex!important;min-height:94vh;break-after:page}
  .chapter-page,.chapter-page.active{display:block!important;min-height:0;break-after:page;padding:15mm}
  .chapter-footer{position:static;margin-top:28px}
  .article{padding:0}
  .article a{color:#111}
  .nora-dialog,.nora-toast{display:none!important}
  /* Book mode lays text out in clipped columns; print the whole text instead. */
  body.book-mode .chapter-page{height:auto!important;max-height:none!important;overflow:visible!important}
  body.book-mode .book-viewport{height:auto!important;overflow:visible!important}
  body.book-mode .book-viewport>.article{height:auto!important;column-width:auto!important;column-count:auto!important;transform:none!important}
}
`;
      return css;
    }
    module2.exports = { buildReaderCss };
  }
});

// src/reader/script.js
var require_script = __commonJS({
  "src/reader/script.js"(exports2, module2) {
    "use strict";
    var { shortHash } = require_hash();
    function buildReaderScript({ readerStrings, footnotes, bookUid, noteUid, meta, dark, initPalette, initCover, size, initWidth, initReadingMode, content, splitMarkedChaptersOnly, hasCustomCss, customCssText, options, fallbackPalette }) {
      return `(()=>{
  const S=${JSON.stringify(readerStrings)};
  const FN_LIST=${JSON.stringify(footnotes)};
  const FN_MAP=new Map(FN_LIST.map(f=>[String(f.num),f]));
  const HL_HEX={yellow:'#ffe066',green:'#8ce99a',blue:'#74c0fc',pink:'#faa2c1',purple:'#d0bfff'};
  const bookId=${JSON.stringify(bookUid)};
  const noteId=${JSON.stringify(noteUid)};
  // Copies state saved by older exports (keyed by content) to the stable key.
  function adoptKey(key,oldKey){try{if(localStorage.getItem(key)===null){const v=localStorage.getItem(oldKey);if(v!==null) localStorage.setItem(key,v)}}catch(e){}}
  const docLabel=${JSON.stringify(meta.docType)};
  const defaultPrefs={
    night:${dark ? "true" : "false"},
    palette:${JSON.stringify(initPalette)},
    cover:${JSON.stringify(initCover)},
    font:'default',
    size:${size},
    lh:'2.05',
    width:${JSON.stringify(initWidth)},
    readingMode:${JSON.stringify(initReadingMode)},
    hlColor:'yellow'
  };
  const sourceEl=document.querySelector('#chapters');
  const coverEl=document.querySelector('#coverSection');
  const raw=${JSON.stringify(content)};
  const splitMarkedChaptersOnly=${JSON.stringify(splitMarkedChaptersOnly)};
  const nf=n=>Number(n||0).toLocaleString(S.locale);
  const isRtl=getComputedStyle(document.documentElement).direction!=='ltr';
  const prev=document.querySelector('#prev'), next=document.querySelector('#next');
  const startBtn=document.querySelector('#startReadingBtn');
  startBtn.textContent=isRtl?(S.startReading+' ←'):(S.startReading+' →');

  /* ===== پنجره‌ها و پیام‌های خوانشگر (جایگزین alert و confirm و prompt) ===== */
  const toastEl=document.createElement('div');
  toastEl.className='nora-toast';
  toastEl.setAttribute('role','status');
  toastEl.setAttribute('aria-live','polite');
  document.body.append(toastEl);
  let toastTimer=null;
  function toast(text){
    toastEl.textContent=text;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>toastEl.classList.remove('show'),2600);
  }
  let openDialog=null;
  function closeDialog(result){
    if(!openDialog) return;
    const d=openDialog;openDialog=null;
    d.el.remove();
    if(d.focus&&d.focus.focus) d.focus.focus({preventScroll:true});
    d.resolve(result);
  }
  // Resolves to null (cancelled), true, or the typed text when opts.input is set.
  function askDialog(opts){
    closeDialog(null);
    return new Promise(resolve=>{
      const el=document.createElement('div');el.className='nora-dialog';
      const box=document.createElement('div');box.className='nora-dialog-box';
      box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',opts.title);
      const title=document.createElement('div');title.className='nora-dialog-title';title.textContent=opts.title;box.append(title);
      if(opts.message){const p=document.createElement('p');p.className='nora-dialog-message';p.dir='auto';p.textContent=opts.message;box.append(p)}
      let input=null;
      if(opts.input){input=document.createElement('textarea');input.className='nora-dialog-input';input.rows=4;box.append(input)}
      const row=document.createElement('div');row.className='nora-dialog-actions';
      const add=(label,cls,ok)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.addEventListener('click',()=>closeDialog(ok?(input?input.value.trim():true):null));row.append(b);return b};
      add(opts.cancel||S.dialogCancel,'',false);
      const okBtn=add(opts.ok,'primary'+(opts.danger?' danger':''),true);
      box.append(row);el.append(box);
      el.addEventListener('click',e=>{e.stopPropagation();if(e.target===el) closeDialog(null)});
      el.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();okBtn.click()}});
      openDialog={el,resolve,focus:document.activeElement};
      document.body.append(el);
      (input||okBtn).focus({preventScroll:true});
    });
  }

  const temp=document.createElement('div');
  temp.innerHTML=raw;
  const tocSource=temp.querySelector('.toc');
  const tocItems=document.querySelector('#tocItems');
  const coverTocLink=document.createElement('a');
  coverTocLink.href='#cover';
  coverTocLink.className='toc-cover-link';
  coverTocLink.textContent='📖 '+docLabel+' '+S.tocCoverSuffix;
  tocItems.append(coverTocLink);
  if(tocSource){
    [...tocSource.children].forEach(child=>{
      if(child.classList&&child.classList.contains('toc-title')) return;
      tocItems.append(child.cloneNode(true));
    });
    tocSource.remove();
  }
  let pages=[],chunk=null;
  for(const node of [...temp.childNodes]){
    if(node.nodeType===1&&(splitMarkedChaptersOnly ? node.hasAttribute('data-nora-chapter') : /^H[12]$/.test(node.tagName))){
      if(chunk&&chunk.childNodes.length) pages.push(chunk);
      chunk=document.createElement('div');
      chunk.className='article';
    }
    if(!chunk){chunk=document.createElement('div');chunk.className='article'}
    chunk.append(node);
  }
  if(chunk&&chunk.childNodes.length) pages.push(chunk);
  if(!pages.length){const d=document.createElement('div');d.className='article';d.innerHTML=raw;pages=[d]}
  pages.forEach((p,i)=>{
    const fnNums=[];
    const fnSeen=new Set();
    p.querySelectorAll('a.fn-link[data-fn-num]').forEach(a=>{
      const n=String(a.dataset.fnNum);
      if(!fnSeen.has(n)&&FN_MAP.has(n)){fnSeen.add(n);fnNums.push(n)}
    });
    if(fnNums.length){
      const fnAside=document.createElement('aside');
      fnAside.className='chapter-footnotes';
      fnAside.innerHTML='<div class="chapter-footnotes-title">✦ '+S.footnotesHeading+'</div><ol>'+
        fnNums.map(n=>{
          const item=FN_MAP.get(n);
          return '<li id="fn-'+item.num+'"><span class="fn-num">'+item.label+'</span><div class="fn-body">'+item.html+' <a class="fn-back" href="#'+item.firstRefId+'" title="'+S.footnoteBack+'">↩</a></div></li>';
        }).join('')+
      '</ol>';
      p.append(fnAside);
    }
    const section=document.createElement('section');
    section.className='chapter-page';
    section.dataset.index=i;
    const viewport=document.createElement('div');
    viewport.className='book-viewport';
    viewport.append(p);
    section.append(viewport);
    const foot=document.createElement('div');
    foot.className='chapter-footer';
    foot.innerHTML='<span>'+S.footerBrand+'</span><span>'+S.sectionWord+' '+nf(i+1)+' '+S.ofWord+' '+nf(pages.length)+'</span>';
    section.append(foot);
    sourceEl.append(section);
  });

  /* ===== پاپ‌آور تعاملی پاورقی‌ها ===== */
  const fnPop=document.querySelector('#fnPopover');
  const fnPopBadge=document.querySelector('#fnPopBadge');
  const fnPopBody=document.querySelector('#fnPopBody');
  const fnPopJump=document.querySelector('#fnPopJump');
  let activeFnLink=null, activeFnNum=null;
  const closeFnPop=()=>{
    fnPop.classList.remove('open');
    fnPop.setAttribute('aria-hidden','true');
    if(activeFnLink){activeFnLink.classList.remove('is-open');activeFnLink=null}
    activeFnNum=null;
  };
  document.querySelector('#fnPopClose').onclick=closeFnPop;
  fnPopJump.onclick=()=>{
    const num=activeFnNum;
    closeFnPop();
    if(!num) return;
    const el=all[current]&&all[current].querySelector('#fn-'+CSS.escape(String(num)));
    if(el){
      el.scrollIntoView({behavior:'smooth',block:'center'});
      el.classList.add('fn-flash');
      setTimeout(()=>el.classList.remove('fn-flash'),1600);
    }
  };
  sourceEl.addEventListener('click',e=>{
    const back=e.target.closest('a.fn-back');
    if(back){
      e.preventDefault();
      const targetId=(back.getAttribute('href')||'').slice(1);
      const refEl=targetId&&all[current]&&all[current].querySelector('#'+CSS.escape(targetId));
      if(refEl) refEl.scrollIntoView({behavior:'smooth',block:'center'});
      return;
    }
    const link=e.target.closest('a.fn-link[data-fn-num]');
    if(!link) return;
    e.preventDefault();
    e.stopPropagation();
    const num=String(link.dataset.fnNum);
    if(activeFnLink===link&&fnPop.classList.contains('open')){closeFnPop();return}
    const item=FN_MAP.get(num);
    if(!item) return;
    if(activeFnLink) activeFnLink.classList.remove('is-open');
    activeFnLink=link;activeFnNum=num;
    link.classList.add('is-open');
    fnPopBadge.textContent='✦ '+S.footnoteLabel+' '+item.label;
    fnPopBody.innerHTML=item.html;
    fnPop.classList.add('open');
    fnPop.setAttribute('aria-hidden','false');
    if(window.innerWidth>600){
      const rect=link.getBoundingClientRect();
      const pw=fnPop.offsetWidth||340, ph=fnPop.offsetHeight||150;
      let left=rect.left+(rect.width/2)-(pw/2);
      left=Math.max(12,Math.min(window.innerWidth-pw-12,left));
      let top=rect.bottom+10;
      if(top+ph>window.innerHeight-12) top=Math.max(12,rect.top-ph-10);
      fnPop.style.left=left+'px';
      fnPop.style.top=top+'px';
    }
  });
  document.addEventListener('click',e=>{
    if(fnPop.classList.contains('open')&&!fnPop.contains(e.target)&&!e.target.closest('a.fn-link')) closeFnPop();
  });

  sourceEl.querySelectorAll('img[data-fallback-name]').forEach(img=>{
    img.onerror=function(){
      const span=document.createElement('span');
      span.className='md-img-missing';
      const remote=this.dataset.remoteUrl||'';
      if(remote){
        span.textContent=S.imgRemoteFail;
        const a=document.createElement('a');
        a.href=remote;a.target='_blank';a.rel='noopener noreferrer';
        a.textContent=S.imgRemoteOpen;
        span.append(a);
      }else{
        span.textContent=S.imgLocalFailPre+(this.dataset.fallbackName||'')+S.imgLocalFailPost;
      }
      this.replaceWith(span);
    };
  });

  function dataUrlToBlobUrl(dataUrl){
    try{
      const parts=dataUrl.split(','), mime=(parts[0].match(/:(.*?);/)||[])[1]||'application/pdf';
      const bin=atob(parts[1]), bytes=new Uint8Array(bin.length);
      for(let i=0;i<bin.length;i++) bytes[i]=bin.charCodeAt(i);
      return URL.createObjectURL(new Blob([bytes],{type:mime}));
    }catch(e){return dataUrl}
  }
  sourceEl.querySelectorAll('details.md-pdf-details').forEach(det=>{
    det.addEventListener('toggle',()=>{
      if(!det.open) return;
      const frame=det.querySelector('iframe[data-pdf-src]');
      if(frame&&!frame.src){
        const rawSrc=frame.dataset.pdfSrc||'';
        frame.src=rawSrc.startsWith('data:')?dataUrlToBlobUrl(rawSrc):rawSrc;
      }
    });
  });

  const lightbox=document.querySelector('#lightbox'), lbImg=document.querySelector('#lightboxImg'), lbOpen=document.querySelector('#lightboxOpen');
  const closeLb=()=>{lightbox.classList.remove('open');lightbox.setAttribute('aria-hidden','true')};
  lightbox.onclick=e=>{if(e.target===lbOpen)return;closeLb()};
  document.querySelector('#lightboxClose').onclick=closeLb;
  sourceEl.addEventListener('click',e=>{
    const img=e.target.closest('img.md-zoomable');
    if(!img) return;
    const full=img.dataset.fullSrc||img.src;
    lbImg.src=full;lbImg.alt=img.alt||'';
    if(full.startsWith('http://')||full.startsWith('https://')){lbOpen.href=full;lbOpen.style.display='inline-block'}
    else{lbOpen.style.display='none'}
    lightbox.classList.add('open');lightbox.setAttribute('aria-hidden','false');
  });

  /* ===== لایت‌باکس زوم برداری واقعی برای Mermaid و فرمول‌های LaTeX ===== */
  const mmdLb=document.querySelector('#mmdLightbox');
  const mmdStage=document.querySelector('#mmdLbStage');
  const mmdCanvas=document.querySelector('#mmdLbCanvas');
  const mmdPct=document.querySelector('#mmdZoomPct');
  let mmdScale=1, mmdTx=0, mmdTy=0, mmdDrag=false, mmdMoved=false, mmdStartX=0, mmdStartY=0;
  let mmdMode='svg', mmdBaseW=600, mmdBaseH=400, mmdBaseFont=26;
  const applyMmdTransform=()=>{
    mmdCanvas.style.transform='translate('+Math.round(mmdTx)+'px,'+Math.round(mmdTy)+'px)';
    if(mmdMode==='svg'){
      const svg=mmdCanvas.querySelector('svg');
      if(svg){
        svg.style.width=Math.round(mmdBaseW*mmdScale)+'px';
        svg.style.height=Math.round(mmdBaseH*mmdScale)+'px';
        svg.style.maxWidth='none';
        svg.style.maxHeight='none';
      }
    }else if(mmdMode==='math'){
      mmdCanvas.style.fontSize=(mmdBaseFont*mmdScale).toFixed(1)+'px';
    }
    mmdPct.textContent=Math.round(mmdScale*100)+'%';
  };
  const resetMmdView=()=>{mmdScale=1;mmdTx=0;mmdTy=0;applyMmdTransform()};
  const closeMmdLb=()=>{
    mmdLb.classList.remove('open');
    mmdLb.setAttribute('aria-hidden','true');
    mmdCanvas.innerHTML='';
    mmdCanvas.style.fontSize='';
  };
  const setMmdScale=next=>{mmdScale=Math.max(0.4,Math.min(5,next));applyMmdTransform()};
  document.querySelector('#mmdZoomIn').onclick=()=>setMmdScale(mmdScale+0.25);
  document.querySelector('#mmdZoomOut').onclick=()=>setMmdScale(mmdScale-0.25);
  document.querySelector('#mmdZoomReset').onclick=resetMmdView;
  document.querySelector('#mmdLbClose').onclick=closeMmdLb;
  mmdStage.addEventListener('wheel',e=>{
    e.preventDefault();
    setMmdScale(mmdScale+(e.deltaY<0?0.18:-0.18));
  },{passive:false});
  mmdStage.addEventListener('pointerdown',e=>{
    if(e.button!==0) return;
    mmdDrag=true;mmdMoved=false;mmdStartX=e.clientX-mmdTx;mmdStartY=e.clientY-mmdTy;
    mmdStage.classList.add('dragging');
    try{mmdStage.setPointerCapture(e.pointerId)}catch(err){}
  });
  mmdStage.addEventListener('pointermove',e=>{
    if(!mmdDrag) return;
    const nx=e.clientX-mmdStartX, ny=e.clientY-mmdStartY;
    if(Math.abs(nx-mmdTx)>3||Math.abs(ny-mmdTy)>3) mmdMoved=true;
    mmdTx=nx;mmdTy=ny;applyMmdTransform();
  });
  const endMmdDrag=e=>{
    if(!mmdDrag) return;
    mmdDrag=false;mmdStage.classList.remove('dragging');
    try{mmdStage.releasePointerCapture(e.pointerId)}catch(err){}
  };
  mmdStage.addEventListener('pointerup',endMmdDrag);
  mmdStage.addEventListener('pointercancel',endMmdDrag);
  mmdStage.addEventListener('click',e=>{
    if(e.target===mmdStage&&!mmdMoved) closeMmdLb();
  });
  function openVectorLightbox(node){
    mmdCanvas.innerHTML='';
    mmdCanvas.style.fontSize='';
    const clone=node.cloneNode(true);
    if(clone.tagName&&clone.tagName.toLowerCase()==='svg'){
      mmdMode='svg';
      clone.removeAttribute('style');
      mmdCanvas.append(clone);
      mmdLb.classList.add('open');
      mmdLb.setAttribute('aria-hidden','false');
      const vb=(clone.getAttribute('viewBox')||'').trim().split(/[s,]+/).map(Number);
      let natW=vb.length===4&&vb[2]>0?vb[2]:(parseFloat(clone.getAttribute('width'))||node.getBoundingClientRect().width||600);
      let natH=vb.length===4&&vb[3]>0?vb[3]:(parseFloat(clone.getAttribute('height'))||node.getBoundingClientRect().height||400);
      const maxW=window.innerWidth*0.84, maxH=window.innerHeight*0.74;
      const fit=Math.min(1, maxW/natW, maxH/natH);
      mmdBaseW=Math.max(120, natW*fit);
      mmdBaseH=Math.max(60, natH*fit);
    }else{
      mmdMode='math';
      mmdBaseFont=28;
      mmdCanvas.append(clone);
      mmdLb.classList.add('open');
      mmdLb.setAttribute('aria-hidden','false');
    }
    resetMmdView();
  }
  sourceEl.addEventListener('click',e=>{
    const copyBtn=e.target.closest('.nora-code-copy');
    if(copyBtn){
      e.preventDefault();
      const block=copyBtn.closest('.nora-code-block');
      const codeEl=block&&block.querySelector('pre code');
      const text=codeEl?codeEl.textContent:'';
      if(!text) return;
      const done=()=>{
        copyBtn.textContent=S.copiedCode;
        copyBtn.classList.add('copied');
        clearTimeout(copyBtn._t);
        copyBtn._t=setTimeout(()=>{copyBtn.textContent=S.copyCode;copyBtn.classList.remove('copied')},1800);
      };
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(text).then(done).catch(()=>{
          const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';
          document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done()}catch(err){}ta.remove();
        });
      }else{
        const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';
        document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done()}catch(err){}ta.remove();
      }
      return;
    }
    const svgBox=e.target.closest('.nora-svg-wrap');
    if(svgBox){
      const target=svgBox.querySelector('svg');
      if(target) openVectorLightbox(target);
      return;
    }
    const mathBox=e.target.closest('.nora-math-block');
    if(mathBox){
      const target=mathBox.querySelector('svg')||mathBox.querySelector('math');
      if(target) openVectorLightbox(target);
      return;
    }
    const wrap=e.target.closest('.nora-mermaid-wrap');
    if(!wrap) return;
    const isNight=document.body.classList.contains('night');
    const svg=wrap.querySelector(isNight?'.nora-mermaid-dark svg':'.nora-mermaid-light svg')||wrap.querySelector('svg');
    if(!svg) return;
    openVectorLightbox(svg);
  });

  const all=[...sourceEl.querySelectorAll('.chapter-page')];
  const indicator=document.querySelector('#pageIndicator');
  const progress=document.querySelector('.progress span');
  const markBtn=document.querySelector('#markBtn');
  const posKey='nora-pos-v2-'+bookId;
  const prefsKey='nora-prefs-v3-'+bookId+${JSON.stringify(hasCustomCss ? "-" + shortHash(customCssText) : "")};
  const tasksKey='nora-tasks-'+noteId;
  adoptKey(tasksKey,'nora-tasks-'+bookId);
  let current=-1, subPage=0, totalSubPages=1, bookStep=0;
  const BOOK_GAP=32;
  const marksKey='nora-marks-'+noteId;
  adoptKey(marksKey,'nora-marks-'+bookId);
  let marks=[];
  try{marks=JSON.parse(localStorage.getItem(marksKey)||'[]')}catch(e){}

  /* ===== چک‌باکس‌های تعاملی با ذخیره وضعیت ===== */
  let savedTasks={};
  try{savedTasks=JSON.parse(localStorage.getItem(tasksKey)||'{}')||{}}catch(e){}
  // Keyed by the task's text, so editing the note cannot move states to other tasks.
  function initTaskCheckboxes(){
    const seen=new Map(), legacy=Object.keys(savedTasks).every(k=>/^\\d+$/.test(k)), converted={};
    sourceEl.querySelectorAll('input.nora-task-cb').forEach((cb,idx)=>{
      const text=(cb.closest('label')||cb.parentElement).textContent.trim().slice(0,120);
      const n=seen.get(text)||0;seen.set(text,n+1);
      const key=text+'#'+n, original=cb.defaultChecked, saved=savedTasks[key];
      cb.dataset.taskKey=key;
      if(legacy&&savedTasks[idx]!==undefined){cb.checked=!!savedTasks[idx];converted[key]=[cb.checked,original]}
      else if(Array.isArray(saved)&&saved[1]===original) cb.checked=!!saved[0];
      const li=cb.closest('li.nora-task-item');
      if(li) li.classList.toggle('is-checked',cb.checked);
    });
    if(legacy&&Object.keys(converted).length){savedTasks=converted;try{localStorage.setItem(tasksKey,JSON.stringify(savedTasks))}catch(e){}}
  }
  initTaskCheckboxes();
  sourceEl.addEventListener('change',e=>{
    const cb=e.target.closest('input.nora-task-cb');
    if(!cb) return;
    const li=cb.closest('li.nora-task-item');
    if(li) li.classList.toggle('is-checked',cb.checked);
    if(cb.dataset.taskKey){
      savedTasks[cb.dataset.taskKey]=[cb.checked,cb.defaultChecked];
      try{localStorage.setItem(tasksKey,JSON.stringify(savedTasks))}catch(err){}
    }
  });

  function updateMarkBtn(){
    const isBookmarked=current>=0&&marks.some(m=>m.page===current);
    markBtn.classList.toggle('is-active',isBookmarked);
    const label=isBookmarked?S.markRemoveBtn:S.markBtn;
    const labelEl=document.querySelector('#markBtnLabel');
    if(labelEl) labelEl.textContent=label.replace(/^🔖s*/, '');
    markBtn.title=label;
    markBtn.setAttribute('aria-label',label);
  }
  function isBookMode(){return document.body.classList.contains('book-mode')}
  function isFocusMode(){return document.body.classList.contains('focus-mode')}
  function updateBookNavUi(){
    if(current===-1){
      indicator.textContent=docLabel+' '+S.tocCoverSuffix;
      prev.disabled=true;prev.textContent=isRtl?('→ '+S.coverPage):('← '+S.coverPage);
      next.disabled=all.length===0;next.textContent=isRtl?(S.startReading+' ←'):(S.startReading+' →');
      return;
    }
    const secStr=S.sectionWord+' '+nf(current+1)+' '+S.ofWord+' '+nf(all.length);
    if(isBookMode()){
      const pgStr=S.pageWord+' '+nf(subPage+1)+' '+S.ofWord+' '+nf(totalSubPages);
      indicator.textContent=all.length>1?(secStr+' · '+pgStr):pgStr;
      prev.disabled=false;
      const isFirst=current===0&&subPage===0;
      prev.textContent=isFirst?(isRtl?('→ '+S.coverPage):('← '+S.coverPage)):(isRtl?('→ '+S.pageWord+' '+S.prevSection.split(' ')[1]||S.prevSection):('← '+S.prevSection));
      if(!isFirst) prev.textContent=isRtl?('→ '+S.pageWord+' '+nf(Math.max(1,subPage))):('← '+S.pageWord+' '+nf(Math.max(1,subPage)));
      if(!isFirst&&subPage===0) prev.textContent=isRtl?('→ '+S.prevSection):('← '+S.prevSection);
      next.disabled=current===all.length-1&&subPage>=totalSubPages-1;
      if(subPage<totalSubPages-1) next.textContent=isRtl?(S.pageWord+' '+nf(subPage+2)+' ←'):(S.pageWord+' '+nf(subPage+2)+' →');
      else next.textContent=isRtl?(S.nextSection+' ←'):(S.nextSection+' →');
      const footRight=all[current]&&all[current].querySelector('.chapter-footer span:last-child');
      if(footRight) footRight.textContent=all.length>1?(secStr+' · '+pgStr):pgStr;
    }else{
      indicator.textContent=secStr;
      prev.disabled=false;
      prev.textContent=current===0?(isRtl?('→ '+S.coverPage):('← '+S.coverPage)):(isRtl?('→ '+S.prevSection):('← '+S.prevSection));
      next.disabled=current===all.length-1;
      next.textContent=isRtl?(S.nextSection+' ←'):(S.nextSection+' →');
      const footRight=all[current]&&all[current].querySelector('.chapter-footer span:last-child');
      if(footRight) footRight.textContent=secStr;
    }
  }
  function layoutBookPage(targetSub){
    if(!isBookMode()||current<0||!all[current]){
      all.forEach(p=>{const a=p.querySelector('.article');if(a){a.style.transform='';a.style.removeProperty('--book-col-w')}});
      totalSubPages=1;subPage=0;
      updateBookNavUi();setProgress();
      return;
    }
    const sec=all[current];
    const vp=sec.querySelector('.book-viewport');
    const art=sec.querySelector('.article');
    if(!vp||!art) return;
    const colW=Math.max(180,vp.clientWidth);
    bookStep=colW+BOOK_GAP;
    art.style.transition='none';
    art.style.transform='translateX(0px)';
    art.style.setProperty('--book-col-w',colW+'px');
    art.style.setProperty('--book-col-gap',BOOK_GAP+'px');
    void art.offsetWidth;
    const sw=art.scrollWidth;
    totalSubPages=Math.max(1,Math.round((sw+BOOK_GAP)/bookStep));
    if(targetSub==='last') subPage=totalSubPages-1;
    else if(typeof targetSub==='number') subPage=Math.max(0,Math.min(totalSubPages-1,targetSub));
    else subPage=Math.max(0,Math.min(totalSubPages-1,subPage));
    const offset=subPage*bookStep;
    art.style.transform='translateX('+(isRtl?offset:-offset)+'px)';
    requestAnimationFrame(()=>{art.style.transition=''});
    updateBookNavUi();
    setProgress();
  }
  function setSubPage(nextSub){
    if(!isBookMode()||current<0||!all[current]) return;
    const art=all[current].querySelector('.article');
    if(!art) return;
    subPage=Math.max(0,Math.min(totalSubPages-1,nextSub));
    const offset=subPage*bookStep;
    art.style.transform='translateX('+(isRtl?offset:-offset)+'px)';
    updateBookNavUi();
    setProgress();
  }
  function goNextPage(){
    if(current===-1){show(0,true,0);return}
    if(isBookMode()){
      if(subPage<totalSubPages-1){setSubPage(subPage+1);return}
      if(current<all.length-1){show(current+1,false,0);return}
      return;
    }
    if(current<all.length-1) show(current+1,true);
  }
  function goPrevPage(){
    if(current===-1) return;
    if(isBookMode()){
      if(subPage>0){setSubPage(subPage-1);return}
      if(current>0){show(current-1,false,'last');return}
      show(-1,true,0);
      return;
    }
    show(current-1,true);
  }
  function jumpToElementInBook(el){
    if(!isBookMode()||!el||current<0||!all[current]) return;
    const vp=all[current].querySelector('.book-viewport');
    if(!vp||!bookStep) return;
    const vpRect=vp.getBoundingClientRect();
    const elRect=el.getBoundingClientRect();
    const currentOffset=subPage*bookStep;
    const dist=isRtl?(vpRect.right-elRect.right+currentOffset):(elRect.left-vpRect.left+currentOffset);
    const targetPage=Math.max(0,Math.min(totalSubPages-1,Math.floor((dist+8)/bookStep)));
    setSubPage(targetPage);
  }
  function setProgress(){
    if(document.body.classList.contains('scroll-mode')||isFocusMode()){
      const docH=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
      progress.style.width=Math.max(0,Math.min(100,(window.scrollY/docH)*100))+'%';
      return;
    }
    if(current<0){progress.style.width='0%';return}
    if(isBookMode()){
      const within=(subPage+1)/Math.max(1,totalSubPages);
      progress.style.width=Math.max(0,Math.min(100,((current+within)/all.length)*100))+'%';
      return;
    }
    const page=all[current];
    if(!page) return;
    const top=page.offsetTop,height=page.offsetHeight||1;
    const within=Math.max(0,Math.min(1,(window.scrollY+window.innerHeight-top)/(height+window.innerHeight)));
    progress.style.width=((current+within)/all.length*100)+'%';
  }
  function syncActiveToc(){
    const links=[...tocItems.querySelectorAll('a[href^="#"]')];
    let targetHref='#cover';
    if(current>=0&&all[current]){
      const anchor=all[current].querySelector('[data-nora-chapter][id], h1[id], h2[id], h3[id]');
      if(anchor) targetHref='#'+anchor.id;
    }
    links.forEach(a=>a.classList.toggle('current',a.getAttribute('href')===targetHref));
    tocItems.querySelectorAll('.toc-group').forEach(g=>{
      g.classList.toggle('is-active-group',Boolean(g.querySelector('a.current')));
    });
  }
  function show(n, shouldScroll=true, targetSub=0){
    closeFnPop();
    current=Math.max(-1,Math.min(all.length-1,n));
    coverEl.classList.toggle('active',current===-1);
    all.forEach((p,i)=>p.classList.toggle('active',i===current));
    updateMarkBtn();
    syncActiveToc();
    try{localStorage.setItem(posKey,String(current))}catch(e){}
    if(isBookMode()){
      layoutBookPage(targetSub);
      if(shouldScroll) window.scrollTo({top:0,behavior:'auto'});
      return;
    }
    updateBookNavUi();
    if(shouldScroll){
      if(document.body.classList.contains('scroll-mode')){
        const targetEl=current===-1?coverEl:all[current];
        if(targetEl) targetEl.scrollIntoView({behavior:'smooth',block:'start'});
      }else{
        window.scrollTo({top:0,behavior:'smooth'});
      }
    }
    setProgress();
  }
  window.addEventListener('scroll',setProgress,{passive:true});
  let bookResizeTimer=null;
  window.addEventListener('resize',()=>{
    if(!isBookMode()) return;
    clearTimeout(bookResizeTimer);
    bookResizeTimer=setTimeout(()=>layoutBookPage(subPage),120);
  });

  /* ===== سوایپ لمسی چپ و راست در گوشی ===== */
  const bookContainer=document.querySelector('.book');
  let touchSx=0, touchSy=0, touchTime=0, touchIgnore=false;
  bookContainer.addEventListener('touchstart',e=>{
    if(e.touches.length!==1) return;
    if(document.body.classList.contains('scroll-mode')) return;
    touchIgnore=Boolean(e.target.closest('pre,table,.nora-mermaid-wrap,.nora-math-block,.nora-svg-wrap,input,button,a,audio,video'));
    touchSx=e.touches[0].clientX;
    touchSy=e.touches[0].clientY;
    touchTime=Date.now();
  },{passive:true});
  bookContainer.addEventListener('touchend',e=>{
    if(touchIgnore||!touchTime||document.body.classList.contains('scroll-mode')) return;
    const sel=window.getSelection();
    if(sel&&!sel.isCollapsed) return;
    const dt=Date.now()-touchTime;
    touchTime=0;
    if(dt>700||!e.changedTouches||!e.changedTouches.length) return;
    const dx=e.changedTouches[0].clientX-touchSx;
    const dy=e.changedTouches[0].clientY-touchSy;
    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.25){
      if(isRtl){ if(dx>0) goNextPage(); else goPrevPage(); }
      else{ if(dx<0) goNextPage(); else goPrevPage(); }
    }
  },{passive:true});

  let savedPos=-1;
  try{const rawPos=localStorage.getItem(posKey);if(rawPos!==null){const parsed=parseInt(rawPos,10);if(!Number.isNaN(parsed)) savedPos=parsed}}catch(e){}
  show(savedPos,false,0);
  startBtn.onclick=()=>show(0,true,0);
  document.querySelector('#coverJumpBtn').onclick=()=>show(-1,true,0);
  prev.onclick=()=>goPrevPage();
  next.onclick=()=>goNextPage();

  /* ===== کشوی فهرست و کشوی تنظیمات ===== */
  const tocDrawer=document.querySelector('#tocDrawer'), tocShade=document.querySelector('#tocShade');
  const setDrawer=document.querySelector('#settingsDrawer'), setShade=document.querySelector('#settingsShade');
  const toggleToc=open=>{
    if(open) toggleSettings(false);
    tocDrawer.classList.toggle('open',open);
    tocShade.classList.toggle('open',open);
  };
  const toggleSettings=open=>{
    if(open) toggleToc(false);
    setDrawer.classList.toggle('open',open);
    setShade.classList.toggle('open',open);
  };
  document.querySelector('#tocBtn').onclick=()=>toggleToc(!tocDrawer.classList.contains('open'));
  document.querySelector('#tocClose').onclick=()=>toggleToc(false);
  tocShade.onclick=()=>toggleToc(false);
  document.querySelector('#settingsBtn').onclick=()=>toggleSettings(!setDrawer.classList.contains('open'));
  document.querySelector('#settingsClose').onclick=()=>toggleSettings(false);
  setShade.onclick=()=>toggleSettings(false);

  const focusControls=document.querySelector('#focusControls');
  let focusControlsTimer=null;
  const hideFocusControls=()=>{
    if(!focusControls) return;
    focusControls.classList.remove('visible');
    clearTimeout(focusControlsTimer);
  };
  const showFocusControls=()=>{
    if(!focusControls||!isFocusMode()) return;
    focusControls.classList.add('visible');
    clearTimeout(focusControlsTimer);
    focusControlsTimer=setTimeout(()=>{
      if(!setDrawer.classList.contains('open')&&!tocDrawer.classList.contains('open')) hideFocusControls();
    },3600);
  };
  document.querySelector('#focusSettingsBtn').onclick=()=>{showFocusControls();toggleSettings(true)};
  document.querySelector('#focusTocBtn').onclick=()=>{showFocusControls();toggleToc(true)};
  document.querySelector('#focusExitBtn').onclick=()=>{
    prefs.readingMode=prefs.previousReadingMode&&prefs.previousReadingMode!=='focus'?prefs.previousReadingMode:'scroll';
    applyPrefs();
    hideFocusControls();
  };
  document.addEventListener('click',e=>{
    if(!isFocusMode()||e.target.closest('.focus-controls,.settings-drawer,.toc-drawer,.settings-shade,.toc-shade,.nora-dialog,.nora-toast,mark,a,button,input,textarea,select,video,audio,pre,table')) return;
    if(focusControls.classList.contains('visible')) hideFocusControls();
    else showFocusControls();
  });
  document.querySelector('#settingsClose').addEventListener('click',()=>{if(isFocusMode())showFocusControls()});
  document.querySelector('#tocClose').addEventListener('click',()=>{if(isFocusMode())showFocusControls()});

  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(openDialog){closeDialog(null);return}
      if(mmdLb.classList.contains('open')){closeMmdLb();return}
      if(lightbox.classList.contains('open')){closeLb();return}
      if(fnPop.classList.contains('open')){closeFnPop();return}
      if(setDrawer.classList.contains('open')){toggleSettings(false);return}
      if(tocDrawer.classList.contains('open')){toggleToc(false);return}
      if(isFocusMode()){prefs.readingMode=prefs.previousReadingMode||'scroll';applyPrefs()}
      return;
    }
    if(openDialog||e.target.matches('input,textarea,select')) return;
    if(e.key==='ArrowLeft'){ if(isRtl) goNextPage(); else goPrevPage(); }
    if(e.key==='ArrowRight'){ if(isRtl) goPrevPage(); else goNextPage(); }
  });

  /* ===== مدیریت تنظیمات مدرن خوانشگر ===== */
  const isPreview=${options.forExport === false ? "true" : "false"};
  let prefs={...defaultPrefs};
  if(!isPreview){
    try{const savedPrefs=JSON.parse(localStorage.getItem(prefsKey)||'null');if(savedPrefs&&typeof savedPrefs==='object') prefs={...prefs,...savedPrefs}}catch(e){}
  }

  const customStyleEl=document.querySelector('#nora-custom-style');
  const fallbackPalette=${JSON.stringify(fallbackPalette)};
  const fontSel=document.querySelector('#readerFont');
  const fontSizeVal=document.querySelector('#fontSizeVal');
  const fontSizeReadout=document.querySelector('#fontSizeReadout');
  const hlIndicator=document.querySelector('#hlIndicator');
  const themeBtn=document.querySelector('#themeBtn');

  function applyPrefs(){
    document.body.classList.toggle('night',!!prefs.night);
    const useCustom=Boolean(customStyleEl)&&(prefs.palette==='custom');
    if(customStyleEl) customStyleEl.disabled=!useCustom;
    if(!customStyleEl&&prefs.palette==='custom') prefs.palette=fallbackPalette;
    document.body.dataset.palette=useCustom?'custom':(prefs.palette||'default');
    coverEl.dataset.cover=prefs.cover||'aurora';
    const fz=prefs.size||16;
    document.documentElement.style.setProperty('--reader-font',fz+'px');
    document.documentElement.style.setProperty('--reader-lh',prefs.lh||'2.05');
    const wVal=prefs.width||'850';
    document.documentElement.style.setProperty('--reader-maxw',wVal==='100%'?'100%':wVal+'px');
    if(!prefs.font||prefs.font==='default') document.documentElement.style.removeProperty('--reader-family');
    else document.documentElement.style.setProperty('--reader-family',prefs.font+',Tahoma,sans-serif');

    fontSel.value=prefs.font||'default';
    fontSizeVal.textContent=fz+'px';
    fontSizeReadout.textContent=fz+'px';
    themeBtn.textContent=prefs.night?'☀️':'🌙';
    hlIndicator.style.background=HL_HEX[prefs.hlColor||'yellow']||'#ffe066';

    document.querySelectorAll('[data-theme-val]').forEach(b=>b.classList.toggle('active',(b.dataset.themeVal==='dark')===!!prefs.night));
    document.querySelectorAll('[data-lh-val]').forEach(b=>b.classList.toggle('active',b.dataset.lhVal===String(prefs.lh||'2.05')));
    document.querySelectorAll('[data-width-val]').forEach(b=>b.classList.toggle('active',b.dataset.widthVal===String(wVal)));
    const rmVal=['scroll','focus','book'].includes(prefs.readingMode)?prefs.readingMode:'paginated';
    document.body.classList.toggle('scroll-mode',rmVal==='scroll'||rmVal==='focus');
    document.body.classList.toggle('book-mode',rmVal==='book');
    document.body.classList.toggle('focus-mode',rmVal==='focus');
    document.querySelectorAll('[data-rm-val]').forEach(b=>b.classList.toggle('active',b.dataset.rmVal===rmVal));
    requestAnimationFrame(()=>layoutBookPage(subPage));
    document.querySelectorAll('[data-palette-val]').forEach(b=>b.classList.toggle('active',b.dataset.paletteVal===(prefs.palette||'default')));
    document.querySelectorAll('[data-cover-val]').forEach(b=>b.classList.toggle('active',b.dataset.coverVal===(prefs.cover||'aurora')));
    document.querySelectorAll('[data-hl-val]').forEach(b=>b.classList.toggle('active',b.dataset.hlVal===(prefs.hlColor||'yellow')));

    if(!isPreview){try{localStorage.setItem(prefsKey,JSON.stringify(prefs))}catch(e){}}
  }
  applyPrefs();
  if(isFocusMode()) showFocusControls();

  document.querySelector('#smaller').onclick=()=>{prefs.size=Math.max(12,(prefs.size||16)-1);applyPrefs()};
  document.querySelector('#bigger').onclick=()=>{prefs.size=Math.min(28,(prefs.size||16)+1);applyPrefs()};
  themeBtn.onclick=()=>{prefs.night=!prefs.night;applyPrefs()};
  fontSel.onchange=e=>{prefs.font=e.target.value;applyPrefs()};
  document.querySelectorAll('[data-theme-val]').forEach(b=>b.onclick=()=>{prefs.night=b.dataset.themeVal==='dark';applyPrefs()});
  document.querySelectorAll('[data-lh-val]').forEach(b=>b.onclick=()=>{prefs.lh=b.dataset.lhVal;applyPrefs()});
  document.querySelectorAll('[data-width-val]').forEach(b=>b.onclick=()=>{prefs.width=b.dataset.widthVal;applyPrefs()});
  document.querySelectorAll('[data-rm-val]').forEach(b=>b.onclick=()=>{
    const nextMode=b.dataset.rmVal;
    if(nextMode==='focus'&&prefs.readingMode!=='focus') prefs.previousReadingMode=prefs.readingMode||'scroll';
    prefs.readingMode=nextMode;applyPrefs();
  });
  document.querySelectorAll('[data-palette-val]').forEach(b=>b.onclick=()=>{prefs.palette=b.dataset.paletteVal;applyPrefs()});
  document.querySelectorAll('[data-cover-val]').forEach(b=>b.onclick=()=>{prefs.cover=b.dataset.coverVal;if(prefs.palette==='custom')prefs.palette=fallbackPalette;applyPrefs()});
  document.querySelectorAll('[data-hl-val]').forEach(b=>b.onclick=()=>{prefs.hlColor=b.dataset.hlVal;applyPrefs()});
  document.querySelector('#resetSettingsBtn').onclick=()=>{prefs={...defaultPrefs};applyPrefs()};
  document.querySelector('#printBtn').onclick=()=>{toggleSettings(false);setTimeout(()=>window.print(),180)};
  let nightBeforePrint=false;
  window.addEventListener('beforeprint',()=>{nightBeforePrint=document.body.classList.contains('night');document.body.classList.remove('night')});
  window.addEventListener('afterprint',()=>{if(nightBeforePrint) document.body.classList.add('night')});

  tocItems.onclick=e=>{
    const a=e.target.closest('a[href^="#"]');
    if(!a) return;
    e.preventDefault();
    const href=a.getAttribute('href');
    tocItems.querySelectorAll('a').forEach(x=>x.classList.toggle('current',x===a));
    if(href==='#cover'){show(-1,true);toggleToc(false);return}
    const id=href.slice(1);
    const target=all.map((p,i)=>({p,i,el:p.querySelector('#'+CSS.escape(id))})).find(x=>x.el);
    if(target){
      show(target.i,false,0);
      setTimeout(()=>{
        if(isBookMode()) jumpToElementInBook(target.el);
        else target.el.scrollIntoView({behavior:'smooth',block:'start'});
      },60);
      toggleToc(false);
    }
  };

  const marksBox=document.querySelector('#marks');
  function saveMarks(){try{localStorage.setItem(marksKey,JSON.stringify(marks))}catch(e){}}
  function renderMarks(){
    marksBox.textContent='';
    if(!marks.length){marksBox.textContent=S.noBookmarks;updateMarkBtn();return}
    const titleSpan=document.createElement('span');titleSpan.textContent=S.bookmarksLabel;marksBox.append(titleSpan);
    marks.forEach((m,i)=>{
      const chip=document.createElement('span');chip.className='bm-chip';
      const a=document.createElement('a');a.href='#';a.dataset.page=String(m.page);a.dataset.idx=String(i);a.textContent=nf(i+1)+'. '+m.label;
      const del=document.createElement('button');del.type='button';del.className='bm-del';del.dataset.delIndex=String(i);del.title=S.delMarkTitle;del.textContent='×';
      chip.append(a,del);marksBox.append(chip);
    });
    if(marks.length>1){const clearBtn=document.createElement('button');clearBtn.type='button';clearBtn.className='bm-clear';clearBtn.id='clearAllMarks';clearBtn.textContent=S.clearAllMarks;marksBox.append(clearBtn)}
    updateMarkBtn();
  }
  renderMarks();
  marksBox.onclick=e=>{
    const del=e.target.closest('button[data-del-index]');
    if(del){e.preventDefault();e.stopPropagation();const idx=+del.dataset.delIndex;if(idx>=0&&idx<marks.length){marks.splice(idx,1);saveMarks();renderMarks()}return}
    if(e.target.id==='clearAllMarks'){askDialog({title:S.clearAllConfirm,ok:S.dialogDelete,danger:true}).then(ok=>{if(ok){marks=[];saveMarks();renderMarks()}});return}
    const a=e.target.closest('a[data-page]');
    if(a){
      e.preventDefault();
      // Follow the heading if chapters moved since the bookmark was made.
      const mark=marks[+a.dataset.idx];
      const found=mark?all.findIndex(p=>pageLabel(p)===mark.label):-1;
      show(found>=0?found:+a.dataset.page,true);
    }
  };
  function pageLabel(p){
    const h=p.querySelector('h1,h2,h3')||p.querySelector('p');
    return (h?h.textContent:'').trim().slice(0,40);
  }
  markBtn.onclick=()=>{
    if(current<0){toast(S.alertBookmarkSection);return}
    const existingIdx=marks.findIndex(m=>m.page===current);
    if(existingIdx>=0){marks.splice(existingIdx,1);saveMarks();renderMarks();return}
    const label=pageLabel(all[current])||(S.sectionWord+' '+nf(current+1));
    marks.push({page:current,label});saveMarks();renderMarks();
  };

  const annotationKey='nora-annotations-v2-'+noteId;
  const legacyAnnotationKey='nora-annotations-'+bookId;
  let annotations=[];
  const articleOf=i=>all[i]&&all[i].querySelector('.article');
  function textOffset(root,node,offset){
    const r=root.ownerDocument.createRange();r.selectNodeContents(root);r.setEnd(node,offset);
    return r.toString().length;
  }
  function textSlices(root,start,end){
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    const slices=[];let n,pos=0;
    while(pos<end&&(n=walker.nextNode())){
      const len=n.nodeValue.length, from=Math.max(0,start-pos), to=Math.min(len,end-pos);
      pos+=len;
      if(to<=from||(n.parentElement&&n.parentElement.closest('mark,svg,math'))||!n.nodeValue.slice(from,to).trim()) continue;
      slices.push({node:n,start:from,end:to});
    }
    return slices;
  }
  function wrapSlices(slices,rec){
    for(const {node,start,end} of slices){
      if(end<node.nodeValue.length) node.splitText(end);
      const target=start>0?node.splitText(start):node;
      const mark=document.createElement('mark');
      mark.dataset.hid=rec.hid;
      if(typeof rec.note==='string'){mark.className='note';mark.dataset.comment=rec.note;mark.title=S.titleNoteMark}
      else{mark.className='hl-'+rec.color;mark.dataset.highlight=rec.color;mark.title=S.titleHlMark}
      target.parentNode.insertBefore(mark,target);mark.appendChild(target);
    }
  }
  // Finds where a saved passage is now, even if the note was edited since.
  function locate(rec){
    const nearest=(full,needle,shift)=>{
      let best=-1;
      for(let at=full.indexOf(needle);at>=0;at=full.indexOf(needle,at+1)){
        if(best<0||Math.abs(at+shift-rec.start)<Math.abs(best-rec.start)) best=at+shift;
      }
      return best;
    };
    const order=[rec.page].concat(all.map((_,i)=>i).filter(i=>i!==rec.page));
    for(const i of order){
      const art=articleOf(i);if(!art) continue;
      const at=nearest(art.textContent,rec.prefix+rec.text,rec.prefix.length);
      if(at>=0) return {art,start:at};
    }
    const art=articleOf(rec.page);
    const at=art&&rec.text.length>3?nearest(art.textContent,rec.text,0):-1;
    return at>=0?{art,start:at}:null;
  }
  function applyAnnotation(rec){
    const hit=rec&&rec.text?locate(rec):null;
    if(hit) wrapSlices(textSlices(hit.art,hit.start,hit.start+rec.text.length),rec);
  }
  function saveAnnotations(){
    try{localStorage.setItem(annotationKey,JSON.stringify(annotations));return true}catch(e){return false}
  }
  // Older exports saved whole chapters as HTML (which could bring back old text). Convert once.
  function migrateAnnotations(saved){
    const out=[];
    saved.forEach((html,page)=>{
      if(typeof html!=='string') return;
      const box=new DOMParser().parseFromString(html,'text/html').body;
      const found=new Map();
      box.querySelectorAll('mark[data-hid]').forEach(m=>{
        const start=textOffset(box,m,0), end=start+m.textContent.length, rec=found.get(m.dataset.hid);
        if(rec){rec.start=Math.min(rec.start,start);rec.end=Math.max(rec.end,end)}
        else found.set(m.dataset.hid,{hid:m.dataset.hid,page,start,end,color:m.dataset.highlight||'yellow',note:m.classList.contains('note')?(m.dataset.comment||''):null});
      });
      found.forEach(rec=>{rec.text=box.textContent.slice(rec.start,rec.end);rec.prefix=box.textContent.slice(Math.max(0,rec.start-32),rec.start);out.push(rec)});
    });
    return out;
  }
  try{
    const stored=JSON.parse(localStorage.getItem(annotationKey)||'null');
    if(Array.isArray(stored)) annotations=stored;
    else{
      const legacy=JSON.parse(localStorage.getItem(legacyAnnotationKey)||'null');
      if(Array.isArray(legacy)){
        annotations=migrateAnnotations(legacy);
        if(saveAnnotations()) localStorage.removeItem(legacyAnnotationKey);
      }
    }
    annotations.forEach(applyAnnotation);
  }catch(e){}

  // On phones, tapping a toolbar button can clear the selection just before the click.
  let lastRange=null, clearedAt=0;
  document.addEventListener('selectionchange',()=>{
    const s=window.getSelection();
    if(s&&!s.isCollapsed&&s.rangeCount&&sourceEl.contains(s.getRangeAt(0).commonAncestorContainer)){lastRange=s.getRangeAt(0).cloneRange();clearedAt=0}
    else if(lastRange&&!clearedAt) clearedAt=Date.now();
  });
  function selectionRange(){
    const s=window.getSelection();
    if(s&&!s.isCollapsed&&s.rangeCount) return s.getRangeAt(0);
    return lastRange&&Date.now()-clearedAt<1500?lastRange:null;
  }
  async function annotate(withNote){
    if(current<0){toast(S.alertAnnotateSection);return}
    const range=selectionRange();
    if(!range){toast(S.alertSelectText);return}
    const page=current, article=articleOf(page);
    if(!article.contains(range.commonAncestorContainer)){toast(S.alertSameSection);return}
    const start=textOffset(article,range.startContainer,range.startOffset);
    const end=textOffset(article,range.endContainer,range.endOffset);
    if(!textSlices(article,start,end).length){toast(S.alertInvalidSelection);return}
    let note=null;
    if(withNote){
      note=await askDialog({title:S.promptNote,input:true,ok:S.dialogSave});
      if(note===null) return;
    }
    const full=article.textContent;
    const rec={hid:'h-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6),page,start,end,text:full.slice(start,end),prefix:full.slice(Math.max(0,start-32),start),color:prefs.hlColor||'yellow',note};
    annotations.push(rec);
    wrapSlices(textSlices(article,start,end),rec);
    const sel=window.getSelection();if(sel) sel.removeAllRanges();
    lastRange=null;
    saveAnnotations();
  }
  function removeAnnotation(mark){
    const hid=mark.dataset.hid, parents=new Set();
    sourceEl.querySelectorAll('mark[data-hid="'+CSS.escape(hid)+'"]').forEach(m=>{
      const parent=m.parentNode;parents.add(parent);
      while(m.firstChild) parent.insertBefore(m.firstChild,m);
      parent.removeChild(m);
    });
    parents.forEach(p=>p.normalize());
    annotations=annotations.filter(a=>a.hid!==hid);
    saveAnnotations();
  }
  for(const [id,withNote] of [['#highlightBtn',false],['#commentBtn',true]]){
    const btn=document.querySelector(id);
    btn.addEventListener('mousedown',e=>e.preventDefault());
    btn.onclick=()=>annotate(withNote);
  }
  sourceEl.addEventListener('click',async e=>{
    const m=e.target.closest('mark[data-hid]');
    if(!m||!sourceEl.contains(m)) return;
    if(m.classList.contains('note')){
      if(await askDialog({title:S.noteDialogTitle,message:m.dataset.comment||'',ok:S.dialogDelete,cancel:S.dialogClose,danger:true})) removeAnnotation(m);
    }else if(await askDialog({title:S.confirmDeleteHl,ok:S.dialogDelete,danger:true})) removeAnnotation(m);
  });

  /* ===== پیوندهای داخلی (#عنوان) ===== */
  const slug=v=>String(v||'').normalize('NFKC').toLocaleLowerCase().replace(/[\\u064B-\\u065F\\u0670]/g,'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\\u200c\\u200f\\u202a-\\u202e]/g,'').replace(/[^\\p{L}\\p{N}]+/gu,'-').replace(/^-+|-+$/g,'');
  function scrollToHit(target){
    if(isBookMode()) jumpToElementInBook(target);
    else window.scrollTo({top:window.scrollY+target.getBoundingClientRect().top-window.innerHeight/4,behavior:'smooth'});
  }
  sourceEl.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(!a||a.classList.contains('fn-link')||a.classList.contains('fn-back')) return;
    let fragment=a.getAttribute('href').slice(1);
    try{fragment=decodeURIComponent(fragment)}catch(err){}
    const wanted=slug(fragment);
    if(!wanted) return;
    for(let i=0;i<all.length;i++){
      const el=[...all[i].querySelectorAll('h1,h2,h3,h4,h5,h6,.nora-chapter-banner')].find(h=>h.id===fragment||slug(h.textContent)===wanted);
      if(el){e.preventDefault();show(i,false,0);setTimeout(()=>scrollToHit(el),60);return}
    }
  });
  const search=document.querySelector('#find'),status=document.querySelector('#searchStatus');
  let lastQuery='',matchPages=[],matchCursor=-1;
  search.onkeydown=e=>{
    if(e.key!=='Enter') return;
    const q=search.value.trim().toLocaleLowerCase();
    if(!q){status.textContent='';return}
    if(q!==lastQuery){lastQuery=q;matchPages=all.map((p,i)=>articleOf(i).textContent.toLocaleLowerCase().includes(q)?i:-1).filter(i=>i>=0);matchCursor=-1}
    if(matchPages.length){matchCursor=(matchCursor+1)%matchPages.length;const targetPage=matchPages[matchCursor];show(targetPage,true);revealMatch(articleOf(targetPage),q);status.textContent=(S.searchMatchWord+' '+nf(matchCursor+1)+' '+S.ofWord+' '+nf(matchPages.length)+' '+S.searchFoundIn+' '+nf(targetPage+1)+' '+S.searchFoundEnd).trim()}
    else{status.textContent=S.searchNotFound}
  };
  function revealMatch(article,q){
    const walker=document.createTreeWalker(article,NodeFilter.SHOW_TEXT);
    let n;
    while((n=walker.nextNode())){
      const at=n.nodeValue.toLocaleLowerCase().indexOf(q);
      if(at<0) continue;
      const range=document.createRange();range.setStart(n,at);range.setEnd(n,Math.min(n.nodeValue.length,at+q.length));
      if(window.CSS&&CSS.highlights&&window.Highlight) CSS.highlights.set('nora-search',new Highlight(range));
      const el=n.parentElement;
      el.classList.add('nora-search-flash');setTimeout(()=>el.classList.remove('nora-search-flash'),1800);
      setTimeout(()=>scrollToHit(range),80);
      return;
    }
  }
})();
`;
    }
    module2.exports = { buildReaderScript };
  }
});

// src/reader/build-html.js
var require_build_html = __commonJS({
  "src/reader/build-html.js"(exports2, module2) {
    "use strict";
    var { PALETTE_SWATCHES } = require_constants();
    var { resolveReaderLang } = require_language();
    var { cleanTitle, esc, stripFrontmatter } = require_text();
    var { stripHiddenSyntax } = require_preprocess();
    var { shortHash } = require_hash();
    var { calcStats, buildMetaChipsHtml } = require_stats();
    var { renderMarkdown } = require_render();
    var { I18N } = require_i18n();
    var { buildReaderCss } = require_css();
    var { buildReaderScript } = require_script();
    function buildStandaloneHtml(mdText, options, attachmentsMap, mermaidMap = null, mathMap = null) {
      const lang = resolveReaderLang(options.readerLanguage, mdText, options.uiLang || "fa");
      const t = I18N[lang];
      const r = t.reader;
      const dark = options.theme === "dark";
      const customCssText = options.customCss ? String(options.customCss).replace(/<\/style/gi, "<\\/style") : "";
      const hasCustomCss = Boolean(customCssText.trim());
      const customThemeLabel = String(options.customCssName || "").trim() || (lang === "fa" ? "استایل سفارشی" : "Custom CSS");
      const fallbackPalette = options.palette || "default";
      const initPalette = hasCustomCss ? "custom" : fallbackPalette;
      const initCover = options.coverStyle || "aurora";
      const autoDir = options.direction === "auto";
      const dir = autoDir ? t.dir : options.direction || t.dir;
      const initFont = options.fontFamily || "Vazirmatn";
      const size = parseInt(options.fontSize, 10) || 16;
      const initWidth = options.width || "850";
      const initReadingMode = ["scroll", "book", "focus"].includes(options.readingMode) ? options.readingMode : "paginated";
      const splitMarkedChaptersOnly = options.splitMarkedChaptersOnly === true;
      const maxW = initWidth === "100%" ? "100%" : initWidth + "px";
      const bodyMd = stripHiddenSyntax(stripFrontmatter(mdText));
      const rendered = renderMarkdown(bodyMd, { forExport: options.forExport !== false, attachmentsMap, lang, mermaidMap, mathMap, autoDir });
      const content = rendered.html;
      const footnotes = rendered.footnotes;
      const title = cleanTitle(options.title) || (bodyMd.match(/^#\s+(.+)$/m) || [])[1] || r.defaultTitle;
      const meta = {
        docType: (options.docType || "").trim() || r.defaultDocType,
        author: (options.author || "").trim(),
        subtitle: (options.subtitle || "").trim(),
        category: (options.category || "").trim(),
        year: (options.year || "").trim(),
        description: (options.description || "").trim()
      };
      const stats = calcStats(bodyMd);
      const safeTitle = esc(title);
      const safeDocType = esc(meta.docType);
      const metaHtml = buildMetaChipsHtml(meta, stats, lang);
      const bookUid = shortHash(title + "::" + stripFrontmatter(mdText).slice(0, 500));
      const noteUid = shortHash(title + "::" + (options.fileName || ""));
      const customChipHtml = hasCustomCss ? `<button type="button" class="swatch-btn" data-palette-val="custom" title="${esc(customThemeLabel)}"><span class="swatch-dot" style="background:linear-gradient(135deg,#ff5c8a,#ffd166,#00b8a9)"></span><span class="swatch-label">✨ ${esc(customThemeLabel)}</span></button>` : "";
      const paletteChipsHtml = customChipHtml + t.palettes.map(([v, label]) => {
        const [c1, c2] = PALETTE_SWATCHES[v] || ["#5849c7", "#15948f"];
        return `<button type="button" class="swatch-btn" data-palette-val="${esc(v)}" title="${esc(label)}"><span class="swatch-dot" style="background:linear-gradient(135deg,${c1},${c2})"></span><span class="swatch-label">${esc(label)}</span></button>`;
      }).join("");
      const coverChipsHtml = t.covers.map(
        ([v, label]) => `<button type="button" class="pill-btn" data-cover-val="${esc(v)}">${esc(label)}</button>`
      ).join("");
      const hlSwatches = {
        yellow: "#ffe066",
        green: "#8ce99a",
        blue: "#74c0fc",
        pink: "#faa2c1",
        purple: "#d0bfff"
      };
      const hlDotsHtml = r.hlColors.map(
        ([v, label]) => `<button type="button" class="hl-dot" data-hl-val="${esc(v)}" title="${esc(label)}" aria-label="${esc(label)}" style="--dot:${hlSwatches[v] || "#ffe066"}"></button>`
      ).join("");
      const readerStrings = {
        locale: lang === "fa" ? "fa-IR" : "en-US",
        startReading: r.startReading,
        tocCoverSuffix: r.tocCoverSuffix,
        footerBrand: r.footerBrand,
        sectionWord: lang === "fa" ? "بخش" : "Section",
        pageWord: lang === "fa" ? "صفحه" : "Page",
        ofWord: lang === "fa" ? "از" : "of",
        imgRemoteFail: r.imgRemoteFail,
        imgRemoteOpen: r.imgRemoteOpen,
        imgLocalFailPre: lang === "fa" ? "🖼 تصویر «" : '🖼 Image "',
        imgLocalFailPost: lang === "fa" ? "» در دسترس نیست." : '" is unavailable.',
        markBtn: r.markBtn,
        markRemoveBtn: r.markRemoveBtn,
        coverPage: r.coverPage,
        prevSection: r.prevSection,
        nextSection: r.nextSection,
        noBookmarks: r.noBookmarks,
        bookmarksLabel: r.bookmarksLabel,
        clearAllMarks: r.clearAllMarks,
        clearAllConfirm: r.clearAllConfirm,
        delMarkTitle: r.delMarkTitle,
        dialogCancel: r.dialogCancel,
        dialogSave: r.dialogSave,
        dialogDelete: r.dialogDelete,
        dialogClose: r.dialogClose,
        noteDialogTitle: r.noteDialogTitle,
        alertBookmarkSection: r.alertBookmarkSection,
        alertAnnotateSection: r.alertAnnotateSection,
        alertSelectText: r.alertSelectText,
        alertSameSection: r.alertSameSection,
        alertInvalidSelection: r.alertInvalidSelection,
        promptNote: r.promptNote,
        titleNoteMark: r.titleNoteMark,
        titleHlMark: r.titleHlMark,
        alertNotePrefix: r.alertNotePrefix,
        confirmDeleteNote: r.confirmDeleteNote,
        confirmDeleteHl: r.confirmDeleteHl,
        searchNotFound: r.searchNotFound,
        searchMatchWord: lang === "fa" ? "نتیجه" : "Match",
        searchFoundIn: lang === "fa" ? "— در بخش" : "— found in section",
        searchFoundEnd: lang === "fa" ? "پیدا شد" : "",
        footnotesHeading: r.footnotesHeading,
        footnoteLabel: r.footnoteLabel,
        footnoteGoTo: r.footnoteGoTo,
        footnoteBack: r.footnoteBack,
        footnoteClose: r.footnoteClose,
        copyCode: r.copyCode,
        copiedCode: r.copiedCode
      };
      const fontFamily = initFont === "Vazirmatn" ? "'Vazirmatn','Inter','Segoe UI',Tahoma,system-ui,-apple-system,sans-serif" : `'${initFont}','Vazirmatn','Segoe UI',Tahoma,system-ui,-apple-system,sans-serif`;
      const drawerOffTransform = dir === "ltr" ? "-105%" : "105%";
      const settingsOffTransform = dir === "ltr" ? "105%" : "-105%";
      const css = buildReaderCss({ size, maxW, fontFamily, drawerOffTransform, settingsOffTransform });
      const scriptClose = "</script>";
      return `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="${dark ? "#0f1220" : "#f3f5fb"}">
<title>${safeTitle}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Vazirmatn:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
<style>${css}</style>${hasCustomCss ? `<style id="nora-custom-style">${customCssText}</style>` : ""}
</head>
<body class="${[dark ? "night" : "", initReadingMode === "scroll" ? "scroll-mode" : "", initReadingMode === "book" ? "book-mode" : "", initReadingMode === "focus" ? "focus-mode" : "", autoDir ? "auto-dir" : ""].filter(Boolean).join(" ")}" data-palette="${esc(initPalette)}">
<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100"><span></span></div>

<nav class="readerbar">
  <div class="bar-start">
    <button type="button" class="bar-btn icon-only" id="tocBtn" title="${esc(r.tocHeading)}">☷</button>
    <button type="button" class="brand" id="coverJumpBtn" title="${esc(r.coverJumpTitle)}">${esc(r.brand)}</button>
  </div>
  <div class="bar-center">
    <div class="search-wrap">
      <input id="find" type="search" placeholder="${esc(r.searchPlaceholder)}">
    </div>
  </div>
  <div class="bar-end">
    <button type="button" class="bar-btn" id="highlightBtn" title="${esc(r.hlBtn)}"><span class="hl-indicator" id="hlIndicator"></span><span class="btn-label-hide">${esc(r.hlBtn.replace(/^🖍\s*/, ""))}</span></button>
    <button type="button" class="bar-btn" id="commentBtn" title="${esc(r.commentBtn)}">💬<span class="btn-label-hide"> ${esc(r.commentBtn.replace(/^💬\s*/, ""))}</span></button>
    <button type="button" class="bar-btn" id="markBtn" title="${esc(r.markBtn)}"><span aria-hidden="true">🔖</span><span class="btn-label-hide" id="markBtnLabel">${esc(r.markBtn.replace(/^🔖\s*/, ""))}</span></button>
    <button type="button" class="bar-btn icon-only" id="themeBtn" title="${esc(r.themeTitle)}">🌓</button>
    <button type="button" class="bar-btn settings-trigger" id="settingsBtn" title="${esc(r.settingsTitle)}">⚙️ <span class="btn-label-hide">${esc(r.settingsBtn)}</span></button>
  </div>
</nav>

<div id="tocShade" class="toc-shade"></div>
<aside id="tocDrawer" class="toc-drawer" aria-label="${esc(r.tocHeading)}">
  <div class="toc-head"><strong>${esc(r.tocHeading)}</strong><button id="tocClose" aria-label="${esc(r.tocCloseAria)}">×</button></div>
  <div id="tocItems" class="toc-items"></div>
</aside>

<div id="settingsShade" class="settings-shade"></div>
<aside id="settingsDrawer" class="settings-drawer" lang="${lang}" dir="${dir}" aria-label="${esc(r.settingsTitle)}">
  <div class="settings-head">
    <strong>⚙️ ${esc(r.settingsTitle)}</strong>
    <button type="button" class="settings-close" id="settingsClose" aria-label="${esc(r.settingsClose)}">×</button>
  </div>
  <div class="settings-body" lang="${lang}" dir="${dir}">
    <div class="set-group">
      <div class="set-label"><span>${esc(r.setAppearance)}</span></div>
      <div class="seg-control">
        <button type="button" class="seg-btn" data-theme-val="light">${esc(r.setDay)}</button>
        <button type="button" class="seg-btn" data-theme-val="dark">${esc(r.setNight)}</button>
      </div>
    </div>

    <div class="set-group">
      <div class="set-label"><span>${esc(r.setFontSize)}</span><span class="set-val" id="fontSizeVal">${size}px</span></div>
      <div class="font-stepper">
        <button type="button" id="smaller" title="${esc(r.smallerTitle)}">A−</button>
        <span id="fontSizeReadout">${size}px</span>
        <button type="button" id="bigger" title="${esc(r.biggerTitle)}">A+</button>
      </div>
    </div>

    <div class="set-group">
      <div class="set-label"><span>${esc(r.setLineHeight)}</span></div>
      <div class="seg-control">
        <button type="button" class="seg-btn" data-lh-val="1.75">${esc(r.lhCompact)}</button>
        <button type="button" class="seg-btn" data-lh-val="2.05">${esc(r.lhNormal)}</button>
        <button type="button" class="seg-btn" data-lh-val="2.35">${esc(r.lhRelaxed)}</button>
      </div>
    </div>

    <div class="set-group">
      <div class="set-label"><span>${esc(r.setWidth)}</span></div>
      <div class="seg-control">
        <button type="button" class="seg-btn" data-width-val="680">${esc(r.wNarrow)}</button>
        <button type="button" class="seg-btn" data-width-val="850">${esc(r.wNormal)}</button>
        <button type="button" class="seg-btn" data-width-val="100%">${esc(r.wWide)}</button>
      </div>
    </div>

    <div class="set-group">
      <div class="set-label"><span>${esc(r.setReadingMode)}</span></div>
      <div class="seg-control">
        <button type="button" class="seg-btn" data-rm-val="paginated">${esc(r.rmPaginated)}</button>
        <button type="button" class="seg-btn" data-rm-val="book">${esc(r.rmBook)}</button>
        <button type="button" class="seg-btn" data-rm-val="scroll">${esc(r.rmScroll)}</button>
        <button type="button" class="seg-btn" data-rm-val="focus">${esc(r.rmFocus)}</button>
      </div>
    </div>

    <div class="set-group">
      <div class="set-label"><span>${esc(r.setFontFamily)}</span></div>
      <select id="readerFont" class="set-select" title="${esc(r.fontTitle)}">
        <option value="default">${esc(r.fontDefault)}</option>
        <option value="Vazirmatn">Vazirmatn</option>
        <option value="Inter">Inter</option>
        <option value="Tahoma">Tahoma</option>
        <option value="system-ui">System UI</option>
        <option value="Georgia">Georgia</option>
        <option value="serif">Serif</option>
      </select>
    </div>

    <div class="set-group">
      <div class="set-label"><span>${esc(r.setPalette)}</span></div>
      <div class="swatch-grid" id="paletteGrid">${paletteChipsHtml}</div>
    </div>

    <div class="set-group">
      <div class="set-label"><span>${esc(r.setCoverStyle)}</span></div>
      <div class="pill-grid" id="coverGrid">${coverChipsHtml}</div>
    </div>

    <div class="set-group">
      <div class="set-label"><span>${esc(r.setHlColor)}</span></div>
      <div class="hl-dots" id="hlDots">${hlDotsHtml}</div>
    </div>
  </div>
  <div class="settings-foot">
    <button type="button" id="resetSettingsBtn">↺ ${esc(r.resetSettings)}</button>
    <button type="button" class="primary-action" id="printBtn">${esc(r.printBtnFull)}</button>
  </div>
</aside>

<div class="focus-controls" id="focusControls" aria-label="Reader controls">
  <button type="button" id="focusTocBtn" title="${esc(r.tocHeading)}" aria-label="${esc(r.tocHeading)}">☷</button>
  <button type="button" id="focusSettingsBtn" title="${esc(r.settingsTitle)}" aria-label="${esc(r.settingsTitle)}">Aa</button>
  <button type="button" id="focusExitBtn" title="${esc(r.rmScroll)}" aria-label="${esc(r.rmScroll)}">↗</button>
</div>

<div id="fnPopover" class="fn-popover" role="dialog" aria-hidden="true">
  <div class="fn-pop-head">
    <span class="fn-pop-badge" id="fnPopBadge"></span>
    <button type="button" class="fn-pop-close" id="fnPopClose" aria-label="${esc(r.footnoteClose)}">×</button>
  </div>
  <div class="fn-pop-body" id="fnPopBody"></div>
  <div class="fn-pop-foot">
    <button type="button" class="fn-pop-jump" id="fnPopJump">${esc(r.footnoteGoTo)}</button>
  </div>
</div>

<div id="lightbox" class="lightbox" aria-hidden="true">
  <button type="button" class="lightbox-close" id="lightboxClose" aria-label="${esc(r.lightboxClose)}">×</button>
  <a id="lightboxOpen" class="lightbox-open" href="#" target="_blank" rel="noopener noreferrer" style="display:none">${esc(r.lightboxOpen)}</a>
  <img id="lightboxImg" alt="" referrerpolicy="no-referrer">
</div>

<div id="mmdLightbox" class="mmd-lightbox" aria-hidden="true">
  <div class="mmd-lb-bar">
    <button type="button" id="mmdZoomOut" title="Zoom out">−</button>
    <span class="mmd-lb-pct" id="mmdZoomPct">100%</span>
    <button type="button" id="mmdZoomIn" title="Zoom in">+</button>
    <button type="button" id="mmdZoomReset" title="Reset">100%</button>
    <button type="button" id="mmdLbClose" aria-label="${esc(r.lightboxClose)}">×</button>
  </div>
  <div id="mmdLbStage" class="mmd-lb-stage">
    <div id="mmdLbCanvas" class="mmd-lb-canvas"></div>
  </div>
</div>

<span id="searchStatus" aria-live="polite" class="search-status"></span>

<div class="book">
  <section class="cover active" id="coverSection" data-cover="${esc(initCover)}" aria-label="${safeDocType}">
    <div class="cover-inner">
      <div class="cover-kicker">${safeDocType}</div>
      <h1>${safeTitle}</h1>
      ${meta.subtitle ? `<div class="cover-subtitle">${esc(meta.subtitle)}</div>` : ""}
      <div class="cover-divider"></div>
      <div class="cover-meta">${metaHtml}</div>
      ${meta.description ? `<p class="cover-description">${esc(meta.description)}</p>` : ""}
      <button type="button" class="start-reading-btn" id="startReadingBtn">${esc(r.startReading)}</button>
    </div>
  </section>
  <div id="chapters"></div>
</div>
<div class="bookmarks" id="marks">${esc(r.noBookmarks)}</div>
<div class="navrow">
  <button id="prev">${esc(r.prev)}</button>
  <span class="page-indicator" id="pageIndicator">${safeDocType}</span>
  <button id="next">${esc(r.next)}</button>
</div>
<script>
${buildReaderScript({ readerStrings, footnotes, bookUid, noteUid, meta, dark, initPalette, initCover, size, initWidth, initReadingMode, content, splitMarkedChaptersOnly, hasCustomCss, customCssText, options, fallbackPalette })}${scriptClose}
</body>
</html>`;
    }
    module2.exports = { buildStandaloneHtml };
  }
});

// src/metadata/frontmatter.js
var require_frontmatter = __commonJS({
  "src/metadata/frontmatter.js"(exports2, module2) {
    "use strict";
    var { safeFileName } = require_text();
    function formatFrontmatterValue(val, sep = "؛ ") {
      if (val === void 0 || val === null) return "";
      if (Array.isArray(val)) {
        return val.map((v) => String(v || "").replace(/^#/, "").trim()).filter(Boolean).join(sep);
      }
      return String(val).replace(/^#/, "").trim();
    }
    function extractNoteMetadata(app, file, settings, lang = "fa") {
      const cache = app.metadataCache.getFileCache(file);
      const fm = cache && cache.frontmatter || {};
      const sep = lang === "fa" ? "؛ " : "; ";
      return {
        title: formatFrontmatterValue(fm.title || fm["عنوان"], sep) || file.basename,
        fileName: safeFileName(formatFrontmatterValue(fm.exportName, sep) || file.basename),
        docType: formatFrontmatterValue(fm.docType || fm.type || fm["نوع"], sep) || settings.docType || "",
        author: formatFrontmatterValue(fm.author || fm.authors || fm["نویسنده"] || fm["نویسندگان"], sep),
        subtitle: formatFrontmatterValue(fm.subtitle || fm["زیرعنوان"], sep),
        category: formatFrontmatterValue(fm.category || fm.categories || fm.tags || fm["موضوع"] || fm["موضوعات"], sep),
        year: formatFrontmatterValue(fm.year || fm.date || fm["سال"] || fm["تاریخ"], sep),
        description: formatFrontmatterValue(fm.description || fm.summary || fm["توضیحات"] || fm["معرفی"], sep)
      };
    }
    module2.exports = { formatFrontmatterValue, extractNoteMetadata };
  }
});

// src/utils/net.js
var require_net = __commonJS({
  "src/utils/net.js"(exports2, module2) {
    "use strict";
    var { requestUrl } = require("obsidian");
    function withTimeout(promise, ms) {
      let timer;
      const timeout = new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("timeout")), ms);
      });
      return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
    }
    async function request(url, { headers, timeout = 8e3 } = {}) {
      const res = await withTimeout(requestUrl({ url, method: "GET", headers, throw: false }), timeout);
      if (res.status < 200 || res.status >= 300) {
        const err = new Error(`HTTP ${res.status}`);
        err.status = res.status;
        throw err;
      }
      return res;
    }
    async function fetchFirstText(urls, options) {
      let lastError = new Error("empty response");
      for (const url of urls) {
        try {
          const text = String((await request(url, options)).text || "");
          if (text.trim()) return text;
        } catch (err) {
          lastError = err;
        }
      }
      throw lastError;
    }
    module2.exports = { request, fetchFirstText };
  }
});

// Snippets/Nora - Classic Book & Sepia.css
var require_Nora_Classic_Book_Sepia = __commonJS({
  "Snippets/Nora - Classic Book & Sepia.css"(exports2, module2) {
    module2.exports = "/* === Nora Snippet 2: Classic Book & Sepia === */\nbody[data-palette] {\n  --bg: #efe7d6;\n  --paper: #fbf7ee;\n  --ink: #2c241b;\n  --muted: #756554;\n  --line: #dfd3be;\n  --accent: #8c4a27;\n  --accent2: #5c6b43;\n  --quote-bg: #f3ead8;\n  --code-bg: #efe5d1;\n  --code-ink: #7a3b1e;\n  background: #efe7d6 !important;\n}\nbody.night[data-palette] {\n  --bg: #1c1814;\n  --paper: #26201a;\n  --ink: #ebe1d3;\n  --muted: #a99b88;\n  --line: #3d3328;\n  --accent: #d99b66;\n  --accent2: #9db874;\n  --quote-bg: #2f2720;\n  background: #1c1814 !important;\n}\n.book {\n  border-radius: 10px;\n  border: 1px solid var(--line);\n  box-shadow: 0 18px 45px rgba(60, 42, 20, 0.14);\n}\n.cover[data-cover] {\n  background: linear-gradient(180deg, #fcf9f2, #f2e8d4) !important;\n  box-shadow: inset 0 0 0 14px var(--paper), inset 0 0 0 16px rgba(140,74,39,.32);\n}\nbody.night .cover[data-cover] {\n  background: linear-gradient(180deg, #28211b, #1e1914) !important;\n  box-shadow: inset 0 0 0 14px var(--paper), inset 0 0 0 16px rgba(217,155,102,.28);\n}\n.article p { text-align: justify; }\n.article h1 { text-align: center; border-bottom: 1px double var(--accent); padding-bottom: 14px; }\n.article h2 { border-inline-start: 3px solid var(--accent); color: var(--accent) !important; }\n.article blockquote { font-style: italic; border-inline-start: 4px double var(--accent); }\n.start-reading-btn { background: var(--accent) !important; border-radius: 8px; }";
  }
});

// Snippets/Nora - Cyber Neon.css
var require_Nora_Cyber_Neon = __commonJS({
  "Snippets/Nora - Cyber Neon.css"(exports2, module2) {
    module2.exports = "/* === Nora Snippet 3: Cyber Neon === */\nbody[data-palette] {\n  --bg: #eef2ff;\n  --paper: #ffffff;\n  --ink: #12132a;\n  --muted: #5a5f85;\n  --line: #dbe1ff;\n  --accent: #7c3aed;\n  --accent2: #06b6d4;\n  --quote-bg: #f3f0ff;\n  --code-bg: #12132a;\n  --code-ink: #22d3ee;\n  background: radial-gradient(circle at 10% 10%, rgba(124,58,237,.16), transparent 36%),\n              radial-gradient(circle at 90% 90%, rgba(6,182,212,.18), transparent 38%), #eef2ff !important;\n}\nbody.night[data-palette] {\n  --bg: #070815;\n  --paper: #0f1126;\n  --ink: #eef2ff;\n  --muted: #8b94c7;\n  --line: #232754;\n  --accent: #f43f5e;\n  --accent2: #22d3ee;\n  --quote-bg: #151836;\n  background: radial-gradient(circle at 15% 15%, rgba(244,63,94,.18), transparent 40%),\n              radial-gradient(circle at 85% 85%, rgba(34,211,238,.16), transparent 42%), #070815 !important;\n}\n.book {\n  border-radius: 20px;\n  border: 1.5px solid color-mix(in srgb, var(--accent2) 45%, var(--line));\n  box-shadow: 0 0 36px color-mix(in srgb, var(--accent) 18%, transparent);\n}\n.cover[data-cover] {\n  background: linear-gradient(135deg, #10122a, #1d1542 55%, #0c263b) !important;\n  color: #fff;\n}\n.cover[data-cover] h1 { color: #22d3ee !important; text-shadow: 0 0 24px rgba(34,211,238,.4); }\n.cover[data-cover] .cover-subtitle, .cover[data-cover] .cover-description { color: #c7d2fe !important; }\n.article h1 { color: var(--accent) !important; border-bottom: 2px solid var(--accent2); }\n.article h2 { color: var(--accent2) !important; border-inline-start: 4px solid var(--accent); }\n.article pre { border: 1px solid rgba(34,211,238,.35); box-shadow: 0 0 18px rgba(34,211,238,.12); }\n.start-reading-btn { background: linear-gradient(90deg, #7c3aed, #06b6d4) !important; box-shadow: 0 0 22px rgba(6,182,212,.45); }";
  }
});

// Snippets/Nora - Editorial Minimal.css
var require_Nora_Editorial_Minimal = __commonJS({
  "Snippets/Nora - Editorial Minimal.css"(exports2, module2) {
    module2.exports = '/* =========================================================\n   Nora Reader — Editorial Minimal Snippet (Light & Dark)\n   ========================================================= */\n\n/* ۱. قاب کتاب با سایهٔ نرم و ظریف */\n.book {\n  border-radius: 24px;\n  box-shadow: 0 20px 60px rgba(15, 23, 42, 0.08);\n}\nbody.night .book {\n  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.48);\n}\n\n/* ۲. تایپوگرافی تمیز و هم‌ترازی پاراگراف‌ها */\n.article p {\n  text-align: justify;\n  margin: 1.05em 0;\n}\n\n/* ۳. تیترها با طراحی مجله‌ای و مینیمال */\n.article h1 {\n  border-bottom: 0;\n  padding-bottom: 14px;\n  position: relative;\n}\n.article h1::after {\n  content: "";\n  position: absolute;\n  bottom: 0;\n  inset-inline-start: 0;\n  width: 72px;\n  height: 4px;\n  border-radius: 999px;\n  background: linear-gradient(90deg, var(--accent), var(--accent2));\n}\n\n.article h2 {\n  border-inline-start-width: 4px;\n  border-radius: 4px;\n  padding-block: 4px;\n  padding-inline: 14px;\n  background: linear-gradient(\n    to inline-end,\n    color-mix(in srgb, var(--accent2) 9%, transparent),\n    transparent 75%\n  );\n}\n\n/* ۴. نقل‌قول‌های شیک و خوانا */\n.article blockquote {\n  border-radius: 16px;\n  padding: 18px 22px;\n  border: 1px solid color-mix(in srgb, var(--accent) 18%, var(--line));\n  border-inline-start: 4px solid var(--accent);\n  box-shadow: 0 6px 20px rgba(15, 23, 42, 0.04);\n}\nbody.night .article blockquote {\n  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);\n}\n\n/* ۵. جداول مدرن با افکت هاور */\n.article table {\n  border-radius: 14px;\n  box-shadow: 0 4px 18px rgba(15, 23, 42, 0.04);\n}\n.article tbody tr {\n  transition: background 0.15s ease;\n}\n.article tbody tr:hover td {\n  background: color-mix(in srgb, var(--accent) 8%, var(--paper));\n}\n\n/* ۶. تصاویر و نمودارهای Mermaid با قاب برجسته */\n.md-figure img,\n.nora-mermaid-wrap {\n  border-radius: 18px;\n  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);\n  transition: transform 0.2s ease, box-shadow 0.2s ease;\n}\n.md-figure img:hover,\n.nora-mermaid-wrap:hover {\n  transform: translateY(-2px);\n  box-shadow: 0 14px 36px rgba(15, 23, 42, 0.12);\n}\n\n/* ۷. خط جداکنندهٔ ظریف‌تر */\n.article hr {\n  height: 2px;\n  opacity: 0.45;\n  margin: 2.8em auto;\n  max-width: 60%;\n}\n\n/* ۸. دکمه‌های ناوبری پایین صفحه به شکل کپسولی */\n.navrow button {\n  border-radius: 999px;\n  padding: 10px 20px;\n  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.05);\n}\n';
  }
});

// Snippets/Nora - Matcha Calm.css
var require_Nora_Matcha_Calm = __commonJS({
  "Snippets/Nora - Matcha Calm.css"(exports2, module2) {
    module2.exports = "/* === Nora Snippet 4: Matcha Calm === */\nbody[data-palette] {\n  --bg: #edf5ee;\n  --paper: #fcfffc;\n  --ink: #1d2e22;\n  --muted: #587260;\n  --line: #d4e6d7;\n  --accent: #2f855a;\n  --accent2: #84a93c;\n  --quote-bg: #eef7ee;\n  --code-bg: #e8f3e9;\n  --code-ink: #276749;\n  background: radial-gradient(circle at 85% 15%, rgba(132,169,60,.22), transparent 40%),\n              radial-gradient(circle at 12% 85%, rgba(47,133,90,.16), transparent 42%), #edf5ee !important;\n}\nbody.night[data-palette] {\n  --bg: #0e1912;\n  --paper: #16241b;\n  --ink: #e8f5ec;\n  --muted: #98b5a1;\n  --line: #284031;\n  --accent: #68d391;\n  --accent2: #b7e36b;\n  --quote-bg: #1c2f23;\n  background: #0e1912 !important;\n}\n.cover[data-cover] {\n  background: radial-gradient(circle at 85% 18%, rgba(132,169,60,.28), transparent 45%),\n              linear-gradient(155deg, #fcfffc, #e6f3e8) !important;\n}\nbody.night .cover[data-cover] {\n  background: radial-gradient(circle at 85% 18%, rgba(104,211,145,.20), transparent 45%),\n              linear-gradient(155deg, #132219, #1d3326) !important;\n}\n.book { border-radius: 26px; box-shadow: 0 18px 46px rgba(47,133,90,.10); }\n.article h2 {\n  border-inline-start: 5px solid var(--accent2);\n  background: color-mix(in srgb, var(--accent2) 12%, transparent);\n  padding: 6px 14px;\n  border-radius: 12px;\n}\n.article blockquote { border-radius: 18px; border-inline-start: 5px solid var(--accent); }\n.start-reading-btn { background: linear-gradient(135deg, #2f855a, #84a93c) !important; }";
  }
});

// Snippets/Nora - Persian Turquoise & Gold.css
var require_Nora_Persian_Turquoise_Gold = __commonJS({
  "Snippets/Nora - Persian Turquoise & Gold.css"(exports2, module2) {
    module2.exports = "/* === Nora Snippet 1: Persian Turquoise & Gold === */\nbody[data-palette] {\n  --bg: #fdf8ee;\n  --paper: #fffdf9;\n  --ink: #1a2a36;\n  --muted: #5a6d7a;\n  --line: #e6dec8;\n  --accent: #0ca9aa;\n  --accent2: #1e3a8a;\n  --quote-bg: #eef9f9;\n  --code-bg: #f4efe2;\n  --code-ink: #9a6b16;\n  background: radial-gradient(circle at 12% 10%, rgba(12,169,170,.16), transparent 40%),\n              radial-gradient(circle at 88% 88%, rgba(212,160,23,.18), transparent 42%), #fdf8ee !important;\n}\nbody.night[data-palette] {\n  --bg: #0c1720;\n  --paper: #122330;\n  --ink: #eef7f7;\n  --muted: #93b3bd;\n  --line: #213c4e;\n  --accent: #2dd4bf;\n  --accent2: #eab308;\n  --quote-bg: #172e3e;\n  background: radial-gradient(circle at 15% 15%, rgba(45,212,191,.14), transparent 42%), #0c1720 !important;\n}\n.cover[data-cover] {\n  background: radial-gradient(circle at 50% 0%, rgba(12,169,170,.24), transparent 55%),\n              linear-gradient(160deg, #fffdf9, #f7efd8) !important;\n  box-shadow: inset 0 0 0 10px rgba(255,255,255,.6), inset 0 0 0 12px rgba(212,160,23,.45);\n}\nbody.night .cover[data-cover] {\n  background: radial-gradient(circle at 50% 0%, rgba(45,212,191,.22), transparent 55%),\n              linear-gradient(160deg, #10202c, #182b3a) !important;\n  box-shadow: inset 0 0 0 10px rgba(255,255,255,.03), inset 0 0 0 12px rgba(234,179,8,.35);\n}\n.book { border-top: 6px solid #0ca9aa; border-radius: 20px; }\n.article h1 { color: #1e3a8a !important; border-bottom: 2px solid #d4a017; }\nbody.night .article h1 { color: #eab308 !important; }\n.article h2 { color: #0b8a8b !important; border-inline-start: 5px solid #d4a017; background: rgba(12,169,170,.08); padding: 6px 14px; border-radius: 8px; }\nbody.night .article h2 { color: #2dd4bf !important; }\n.article blockquote { border-inline-start: 5px solid #0ca9aa; border: 1px solid rgba(212,160,23,.35); }\n.start-reading-btn { background: linear-gradient(135deg, #0ca9aa, #1e3a8a) !important; }";
  }
});

// Snippets/Nora - Vibrant Joy.css
var require_Nora_Vibrant_Joy = __commonJS({
  "Snippets/Nora - Vibrant Joy.css"(exports2, module2) {
    module2.exports = '/* =========================================================\n   Nora Reader — Vibrant Joy (نسخه اصلاح‌شده با تغییر محسوس)\n   ========================================================= */\n\n/* ۱. بازنویسی قطعی پالت رنگی در حالت روز */\nbody[data-palette] {\n  --bg: #fff4ec;\n  --paper: #ffffff;\n  --ink: #241e38;\n  --muted: #6c6288;\n  --line: #f3dff0;\n  --accent: #ff477e;      /* صورتی مرجانی پررنگ */\n  --accent2: #00b4a6;     /* فیروزه‌ای زنده */\n  --quote-bg: #fff0f5;\n  --code-bg: #f4eeff;\n  --code-ink: #7c3aed;\n  --stat-bg: rgba(0, 180, 166, 0.14);\n  --stat-border: rgba(0, 180, 166, 0.35);\n  --stat-ink: #007f75;\n  background-color: #fff4ec !important;\n  background-image:\n    radial-gradient(circle at 8% 10%, rgba(255, 209, 102, 0.42), transparent 36%),\n    radial-gradient(circle at 92% 14%, rgba(0, 180, 166, 0.28), transparent 38%),\n    radial-gradient(circle at 85% 90%, rgba(255, 71, 126, 0.26), transparent 40%) !important;\n  background-attachment: fixed;\n}\n\n/* ۲. بازنویسی قطعی پالت رنگی در حالت شب */\nbody.night[data-palette] {\n  --bg: #130f26;\n  --paper: #1e1838;\n  --ink: #f8f5ff;\n  --muted: #bcb2de;\n  --line: #362c60;\n  --accent: #ff7096;\n  --accent2: #3ee6d6;\n  --quote-bg: #2a204a;\n  --code-bg: #2c2252;\n  --code-ink: #ffd166;\n  background-color: #130f26 !important;\n  background-image:\n    radial-gradient(circle at 12% 14%, rgba(255, 112, 150, 0.22), transparent 40%),\n    radial-gradient(circle at 88% 84%, rgba(62, 230, 214, 0.20), transparent 42%) !important;\n}\n\n/* ۳. تغییر کامل جلد (Cover) به حالت شاد و رنگارنگ */\n.cover[data-cover] {\n  background:\n    radial-gradient(circle at 15% 20%, rgba(255, 209, 102, 0.45), transparent 42%),\n    radial-gradient(circle at 85% 78%, rgba(255, 71, 126, 0.30), transparent 45%),\n    radial-gradient(circle at 80% 18%, rgba(0, 180, 166, 0.28), transparent 40%),\n    linear-gradient(145deg, #ffffff, #fff5f8) !important;\n}\nbody.night .cover[data-cover] {\n  background:\n    radial-gradient(circle at 15% 20%, rgba(255, 112, 150, 0.28), transparent 45%),\n    radial-gradient(circle at 85% 78%, rgba(62, 230, 214, 0.24), transparent 48%),\n    linear-gradient(150deg, #1b1535, #291c4a 55%, #162e3d) !important;\n}\n\n/* ۴. نوار رنگین‌کمانی بالای صفحه کتاب */\n.book {\n  border-radius: 26px;\n  border: 2px solid color-mix(in srgb, var(--accent) 28%, var(--line));\n  box-shadow: 0 22px 60px rgba(255, 71, 126, 0.14);\n}\n.book::before {\n  content: "";\n  display: block;\n  height: 7px;\n  width: 100%;\n  background: linear-gradient(90deg, #ff477e, #ff9f43, #ffd166, #00b4a6, #7c3aed);\n}\n\n/* ۵. تیترهای گرادیانتی و پرانرژی */\n.article h1 {\n  border-bottom: 0;\n  background: linear-gradient(120deg, #ff477e, #ff8c42, #7c3aed);\n  -webkit-background-clip: text;\n  background-clip: text;\n  color: transparent !important;\n  padding-bottom: 14px;\n  position: relative;\n}\n.article h1::after {\n  content: "";\n  position: absolute;\n  bottom: 0;\n  inset-inline-start: 0;\n  width: 110px;\n  height: 5px;\n  border-radius: 999px;\n  background: linear-gradient(90deg, #ff477e, #ffd166, #00b4a6);\n}\n\n.article h2 {\n  color: #009688 !important;\n  border-inline-start: 6px solid #00b4a6;\n  border-radius: 12px;\n  padding: 8px 16px;\n  background: linear-gradient(90deg, rgba(0, 180, 166, 0.16), rgba(255, 209, 102, 0.12));\n}\nbody.night .article h2 {\n  color: #4ef0e0 !important;\n  background: linear-gradient(90deg, rgba(62, 230, 214, 0.16), rgba(124, 58, 237, 0.14));\n}\n\n/* ۶. نقل‌قول‌ها و جداول با رنگ‌های زنده */\n.article blockquote {\n  border-radius: 18px;\n  padding: 16px 20px;\n  background: linear-gradient(135deg, rgba(255, 71, 126, 0.12), rgba(255, 209, 102, 0.16)) !important;\n  border: 1.5px solid rgba(255, 71, 126, 0.28);\n  border-inline-start: 6px solid #ff477e;\n}\n\n.article th {\n  background: linear-gradient(90deg, rgba(255, 71, 126, 0.18), rgba(0, 180, 166, 0.18)) !important;\n  color: var(--ink) !important;\n  font-weight: 800;\n}\n\n.start-reading-btn {\n  background: linear-gradient(135deg, #ff477e, #ff9f43, #00b4a6) !important;\n  box-shadow: 0 10px 28px rgba(255, 71, 126, 0.36);\n}';
  }
});

// Snippets/Nora - Warm Sunset & Peach.css
var require_Nora_Warm_Sunset_Peach = __commonJS({
  "Snippets/Nora - Warm Sunset & Peach.css"(exports2, module2) {
    module2.exports = "/* === Nora Snippet 5: Warm Sunset & Peach === */\nbody[data-palette] {\n  --bg: #fff2eb;\n  --paper: #fffdfb;\n  --ink: #331f1a;\n  --muted: #846258;\n  --line: #f4dcd0;\n  --accent: #e85d3f;\n  --accent2: #f59e0b;\n  --quote-bg: #fff1e6;\n  --code-bg: #fceae0;\n  --code-ink: #c2410c;\n  background: linear-gradient(135deg, #fff2eb 0%, #ffe6d5 50%, #fff4db 100%) !important;\n  background-attachment: fixed;\n}\nbody.night[data-palette] {\n  --bg: #1b100e;\n  --paper: #271815;\n  --ink: #fceee9;\n  --muted: #c9a69b;\n  --line: #472e28;\n  --accent: #ff8566;\n  --accent2: #fbbf24;\n  --quote-bg: #33201c;\n  background: radial-gradient(circle at 80% 20%, rgba(255,133,102,.18), transparent 45%), #1b100e !important;\n}\n.cover[data-cover] {\n  background: radial-gradient(circle at 20% 20%, rgba(245,158,11,.32), transparent 45%),\n              radial-gradient(circle at 85% 80%, rgba(232,93,63,.28), transparent 48%),\n              linear-gradient(150deg, #fffdfb, #ffe9dc) !important;\n}\nbody.night .cover[data-cover] {\n  background: radial-gradient(circle at 20% 20%, rgba(251,191,36,.20), transparent 45%),\n              radial-gradient(circle at 85% 80%, rgba(255,133,102,.22), transparent 48%),\n              linear-gradient(150deg, #271815, #381e19) !important;\n}\n.book { border-radius: 24px; border: 1.5px solid color-mix(in srgb, var(--accent) 24%, var(--line)); }\n.article h1 { color: var(--accent) !important; border-bottom: 3px dashed color-mix(in srgb, var(--accent2) 55%, transparent); }\n.article h2 { color: var(--accent) !important; border-inline-start: 5px solid var(--accent2); }\n.article blockquote { border-inline-start: 5px solid var(--accent2); border-radius: 16px; }\n.start-reading-btn { background: linear-gradient(135deg, #e85d3f, #f59e0b) !important; }";
  }
});

// src/utils/themes.js
var require_themes = __commonJS({
  "src/utils/themes.js"(exports2, module2) {
    "use strict";
    var { normalizePath } = require("obsidian");
    var { request, fetchFirstText } = require_net();
    var REPO = "singhaf9270/nora-html-exlplorer";
    var BRANCH = "main";
    var API_LIST_URL = `https://api.github.com/repos/${REPO}/contents/Snippets?ref=${BRANCH}`;
    var MIRRORS = [
      `https://raw.githubusercontent.com/${REPO}/${BRANCH}/Snippets/`,
      `https://cdn.jsdelivr.net/gh/${REPO}@${BRANCH}/Snippets/`
    ];
    var BUILTIN_THEMES = [
      {
        file: "Nora - Classic Book & Sepia.css",
        css: require_Nora_Classic_Book_Sepia(),
        fa: ["کتاب کلاسیک", "کاغذ گرم و حس کتاب چاپی، مناسب متن‌های بلند"],
        en: ["Classic Book & Sepia", "Warm paper and a printed-book feel for long reads"]
      },
      {
        file: "Nora - Cyber Neon.css",
        css: require_Nora_Cyber_Neon(),
        fa: ["نئون سایبری", "جلد تیره با درخشش بنفش و فیروزه‌ای، برای یادداشت‌های فنی"],
        en: ["Cyber Neon", "Dark cover with a violet and cyan glow, good for tech notes"]
      },
      {
        file: "Nora - Editorial Minimal.css",
        css: require_Nora_Editorial_Minimal(),
        fa: ["مینیمال مجله‌ای", "چیدمان ساده و مجله‌ای با رنگ‌های پیش‌فرض نورا"],
        en: ["Editorial Minimal", "A clean magazine layout in Nora’s default colors"]
      },
      {
        file: "Nora - Matcha Calm.css",
        css: require_Nora_Matcha_Calm(),
        fa: ["ماچای آرام", "سبزهای ملایم و گوشه‌های نرم، آرام برای چشم"],
        en: ["Matcha Calm", "Soft greens and rounded corners, easy on the eyes"]
      },
      {
        file: "Nora - Persian Turquoise & Gold.css",
        css: require_Nora_Persian_Turquoise_Gold(),
        fa: ["فیروزه و طلا", "تیترهای فیروزه‌ای و قاب طلایی با حال‌وهوای ایرانی"],
        en: ["Persian Turquoise & Gold", "Turquoise headings and a gold frame with a Persian mood"]
      },
      {
        file: "Nora - Vibrant Joy.css",
        css: require_Nora_Vibrant_Joy(),
        fa: ["شادیِ رنگارنگ", "رنگ‌های زنده و پرانرژی برای متن‌های سرحال"],
        en: ["Vibrant Joy", "Bright, energetic colors for lively writing"]
      },
      {
        file: "Nora - Warm Sunset & Peach.css",
        css: require_Nora_Warm_Sunset_Peach(),
        fa: ["غروب هلویی", "گرادیان گرم هلو و نارنجی، دلنشین برای خاطره و داستان"],
        en: ["Warm Sunset & Peach", "Warm peach gradients for journals and stories"]
      }
    ];
    var DEFAULT_LOOK = {
      light: { bg: "#f3f5fb", paper: "#ffffff", ink: "#22253a", muted: "#636b84", accent: "#5849c7", accent2: "#15948f" },
      dark: { bg: "#12141f", paper: "#1a1d2b", ink: "#e8eaf6", muted: "#a3a9c3", accent: "#a99cff", accent2: "#4fd1c7" }
    };
    function isThemeFile(name) {
      return /^nora[^/\\]*\.css$/i.test(String(name || "")) && !String(name).includes("..");
    }
    function themeInfo(file, lang) {
      const builtin = BUILTIN_THEMES.find((t) => t.file === file);
      const fallback = String(file || "").replace(/^.*\//, "").replace(/^Nora\s*-\s*/i, "").replace(/\.css$/i, "");
      const [name, desc] = builtin ? builtin[lang === "en" ? "en" : "fa"] : [fallback, ""];
      return { name, desc };
    }
    function snippetPath(app, file) {
      return normalizePath(`${app.vault.configDir}/snippets/${file}`);
    }
    async function listRemoteThemes() {
      let reason = "offline";
      try {
        const res = await request(API_LIST_URL, { headers: { Accept: "application/vnd.github+json" } });
        const entries = JSON.parse(res.text);
        if (Array.isArray(entries)) {
          return entries.filter((e) => e && e.type === "file" && isThemeFile(e.name)).map((e) => ({ file: e.name, url: e.download_url }));
        }
      } catch (err) {
        if (err.status === 403 || err.status === 429) reason = "ratelimit";
      }
      try {
        const index = JSON.parse(await fetchFirstText(MIRRORS.map((base) => base + "index.json")));
        return (index.themes || []).filter(isThemeFile).map((file) => ({ file, url: MIRRORS[0] + encodeURIComponent(file) }));
      } catch (err) {
        const error = new Error("themes unavailable");
        error.reason = reason;
        throw error;
      }
    }
    function fetchRemoteCss(file, url) {
      const urls = [url, ...MIRRORS.map((base) => base + encodeURIComponent(file))].filter(Boolean);
      return fetchFirstText([...new Set(urls)]);
    }
    function ruleBody(css, selector) {
      const match = css.match(new RegExp(`(?:^|[{}])\\s*${selector}\\s*\\{([^{}]*)\\}`));
      return match ? match[1] : "";
    }
    function declaration(body, property) {
      const match = body.match(new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`, "i"));
      return match ? match[1].replace(/!important/i, "").trim() : "";
    }
    function themeLook(cssText) {
      const css = String(cssText || "").replace(/\/\*[\s\S]*?\*\//g, "");
      const read = (rootSelector, coverSelector, fallback) => {
        const root = ruleBody(css, rootSelector);
        const look = {};
        for (const key of Object.keys(fallback)) look[key] = declaration(root, `--${key}`) || fallback[key];
        const cover = ruleBody(css, coverSelector);
        look.cover = declaration(cover, "background") || `linear-gradient(160deg, ${look.paper}, ${look.bg})`;
        return look;
      };
      const light = read("body\\[data-palette\\]", "\\.cover\\[data-cover\\]", DEFAULT_LOOK.light);
      const dark = read("body\\.night\\[data-palette\\]", "body\\.night \\.cover\\[data-cover\\]", DEFAULT_LOOK.dark);
      const heading = declaration(ruleBody(css, "\\.cover\\[data-cover\\] h1"), "color");
      light.title = heading || light.ink;
      dark.title = heading || dark.ink;
      if (!declaration(ruleBody(css, "body\\.night \\.cover\\[data-cover\\]"), "background") && heading) {
        dark.cover = light.cover;
      }
      return { light, dark };
    }
    module2.exports = { BUILTIN_THEMES, isThemeFile, themeInfo, snippetPath, listRemoteThemes, fetchRemoteCss, themeLook };
  }
});

// src/ui/components.js
var require_components = __commonJS({
  "src/ui/components.js"(exports2, module2) {
    "use strict";
    var { setIcon } = require("obsidian");
    var { PALETTE_SWATCHES, COVER_PREVIEWS } = require_constants();
    var { themeInfo } = require_themes();
    var { fmtNum } = require_language();
    var plain = (text) => String(text || "").replace(/^[^\p{L}\p{N}(]+/u, "");
    function prepareModal(modal, cls, dir) {
      modal.modalEl.addClass("nora-modal", cls);
      modal.modalEl.toggleClass("nora-rtl", dir === "rtl");
      modal.modalEl.toggleClass("nora-ltr", dir !== "rtl");
      modal.contentEl.empty();
      modal.contentEl.addClass("nora-ui");
      modal.contentEl.setAttribute("dir", dir);
    }
    function icon(parent, name, cls = "") {
      const el = parent.createSpan({ cls: `nora-icon ${cls}`.trim(), attr: { "aria-hidden": "true" } });
      setIcon(el, name);
      return el;
    }
    function button(parent, { label, iconName, cls = "", title, onClick }) {
      const el = parent.createEl("button", { cls: `nora-btn ${cls}`.trim(), attr: { type: "button" } });
      if (title) el.setAttribute("aria-label", title);
      if (iconName) icon(el, iconName);
      el.createSpan({ cls: "nora-btn-label", text: label });
      if (onClick) el.addEventListener("click", onClick);
      return el;
    }
    function modalHeader(parent, { logo, title, subtitle, actions = [] }) {
      const header = parent.createDiv({ cls: "nora-head" });
      header.createDiv({ cls: "nora-logo", text: logo, attr: { "aria-hidden": "true" } });
      const titles = header.createDiv({ cls: "nora-head-titles" });
      titles.createEl("h2", { text: title });
      if (subtitle) titles.createEl("p", { text: subtitle });
      if (actions.length) {
        const box = header.createDiv({ cls: "nora-head-actions" });
        for (const action of actions) button(box, { ...action, cls: "is-chip" });
      }
      return header;
    }
    function section(parent, title, iconName) {
      const card = parent.createDiv({ cls: "nora-card" });
      const head = card.createDiv({ cls: "nora-card-head" });
      icon(head, iconName);
      head.createEl("h3", { text: plain(title) });
      return card.createDiv({ cls: "nora-card-body" });
    }
    function field(parent, label, wide) {
      const wrap = parent.createEl("label", { cls: wide ? "nora-field is-wide" : "nora-field" });
      wrap.createSpan({ cls: "nora-label", text: label });
      return wrap;
    }
    function group(parent, label, wide) {
      const wrap = parent.createDiv({ cls: wide ? "nora-field is-wide" : "nora-field" });
      wrap.createSpan({ cls: "nora-label", text: label });
      return wrap;
    }
    function textInput(parent, label, state, key, { placeholder = "", wide = false, multiline = false, onInput } = {}) {
      const wrap = field(parent, label, wide);
      const input = multiline ? wrap.createEl("textarea", { attr: { rows: "3", placeholder } }) : wrap.createEl("input", { type: "text", attr: { placeholder } });
      input.value = state[key] || "";
      const syncDir = () => input.value ? input.setAttribute("dir", "auto") : input.removeAttribute("dir");
      syncDir();
      input.addEventListener("input", () => {
        state[key] = input.value;
        syncDir();
        if (onInput) onInput(input.value);
      });
      return input;
    }
    function selectInput(parent, label, state, key, options) {
      const wrap = field(parent, label);
      const select = wrap.createEl("select", { cls: "dropdown" });
      for (const [value, text] of options) select.createEl("option", { value, text });
      select.value = String(state[key]);
      select.addEventListener("change", () => {
        state[key] = select.value;
      });
      return select;
    }
    function choices(parent, className, { options, value, onChange, label }, renderOption) {
      const box = parent.createDiv({ cls: className, attr: { role: "radiogroup", "aria-label": label || "" } });
      const buttons = options.map((option) => {
        const el = box.createEl("button", { attr: { type: "button", role: "radio" } });
        renderOption(el, option);
        el.addEventListener("click", () => {
          set(option[0]);
          onChange(option[0]);
        });
        return [option[0], el];
      });
      const set = (next) => buttons.forEach(([v, el]) => {
        el.toggleClass("is-active", v === next);
        el.setAttribute("aria-checked", String(v === next));
      });
      set(value);
      return { el: box, set };
    }
    function segmented(parent, config) {
      return choices(parent, "nora-segmented", config, (el, [, text, iconName]) => {
        if (iconName) icon(el, iconName);
        if (config.iconOnly) el.setAttribute("aria-label", text);
        else el.createSpan({ text });
      });
    }
    function toggle(parent, { label, desc, checked, onChange }) {
      const row = parent.createEl("label", { cls: "nora-toggle" });
      const text = row.createSpan({ cls: "nora-toggle-text" });
      text.createSpan({ text: label });
      if (desc) text.createSpan({ cls: "nora-toggle-desc", text: desc });
      const input = row.createEl("input", { cls: "nora-switch", type: "checkbox", attr: { role: "switch" } });
      input.checked = Boolean(checked);
      input.addEventListener("change", () => onChange(input.checked));
      return input;
    }
    function pill(parent, iconName, text) {
      const el = parent.createSpan({ cls: "nora-pill" });
      icon(el, iconName);
      return el.createSpan({ text: plain(text) });
    }
    function themeThumb(parent, look) {
      const thumb = parent.createSpan({ cls: "nora-thumb", attr: { "aria-hidden": "true" } });
      thumb.style.background = look.cover;
      for (const [cls, color] of [["kicker", look.accent2], ["title", look.title], ["line", look.muted], ["line short", look.muted], ["dot", look.accent]]) {
        thumb.createSpan({ cls: `nora-thumb-${cls}` }).style.background = color;
      }
      return thumb;
    }
    function activeThemeName(settings, lang, t) {
      if (settings.customCssPath) return themeInfo(settings.customCssPath.split("/").pop(), lang).name;
      return (settings.customCss || "").trim() ? t.customCssLabel : "";
    }
    function appearanceSection(parent, { t, lang, state, settings }) {
      const body = section(parent, t.sectionStyle, "palette");
      const themeName = activeThemeName(settings, lang, t);
      if (themeName) {
        const note = body.createDiv({ cls: "nora-note" });
        icon(note, "brush");
        note.createSpan({ text: t.activeThemeNote(themeName) });
      }
      const row = body.createDiv({ cls: "nora-row" });
      segmented(group(row, t.fieldTheme), {
        label: t.fieldTheme,
        options: [["light", plain(t.optLight), "sun"], ["dark", plain(t.optDark), "moon"]],
        value: state.theme,
        onChange: (v) => {
          state.theme = v;
        }
      });
      segmented(group(row, t.fieldReadingMode), {
        label: t.fieldReadingMode,
        options: ["paginated", "book", "scroll", "focus"].map((v, i) => [v, [t.reader.rmPaginated, t.reader.rmBook, t.reader.rmScroll, t.reader.rmFocus][i]]),
        value: state.readingMode,
        onChange: (v) => {
          state.readingMode = v;
        }
      });
      choices(group(body, t.fieldPalette, true), "nora-swatches", { label: t.fieldPalette, options: t.palettes, value: state.palette, onChange: (v) => {
        state.palette = v;
      } }, (el, [value, text]) => {
        const [a, b] = PALETTE_SWATCHES[value] || PALETTE_SWATCHES.default;
        el.createSpan({ cls: "nora-swatch-dot" }).style.background = `linear-gradient(135deg, ${a} 50%, ${b} 50%)`;
        el.createSpan({ text });
      });
      choices(group(body, t.fieldCoverStyle, true), "nora-covers", { label: t.fieldCoverStyle, options: t.covers, value: state.coverStyle, onChange: (v) => {
        state.coverStyle = v;
      } }, (el, [value, text]) => {
        el.createSpan({ cls: "nora-cover-preview" }).style.background = COVER_PREVIEWS[value] || COVER_PREVIEWS.aurora;
        el.createSpan({ text: plain(text) });
      });
      const grid = body.createDiv({ cls: "nora-grid is-3" });
      selectInput(grid, t.fieldFontFamily, state, "fontFamily", t.fontFamilies);
      selectInput(grid, t.fieldFontSize, state, "fontSize", t.fontSizes);
      selectInput(grid, t.fieldWidth, state, "width", t.widths);
      selectInput(grid, t.fieldDirection, state, "direction", t.directions);
      selectInput(grid, t.fieldReaderLang, state, "readerLanguage", t.readerLangs);
    }
    function footer(parent) {
      const bar = parent.createDiv({ cls: "nora-footer" });
      return { bar, start: bar.createDiv({ cls: "nora-footer-group" }), end: bar.createDiv({ cls: "nora-footer-group is-end" }) };
    }
    module2.exports = {
      plain,
      prepareModal,
      icon,
      button,
      modalHeader,
      section,
      field,
      group,
      textInput,
      selectInput,
      segmented,
      toggle,
      pill,
      themeThumb,
      activeThemeName,
      appearanceSection,
      footer,
      fmtNum
    };
  }
});

// src/ui/folder-export-modal.js
var require_folder_export_modal = __commonJS({
  "src/ui/folder-export-modal.js"(exports2, module2) {
    "use strict";
    var { Modal, Notice, TFile, TFolder, normalizePath } = require("obsidian");
    var { fmtNum } = require_language();
    var { safeFileName } = require_text();
    var {
      plain,
      prepareModal,
      modalHeader,
      section,
      field,
      textInput,
      toggle,
      pill,
      button,
      footer,
      icon,
      appearanceSection
    } = require_components();
    var { I18N } = require_i18n();
    var NoraFolderExportModal = class extends Modal {
      constructor(app, plugin, initialFolder = null) {
        super(app);
        this.plugin = plugin;
        this.initialFolder = initialFolder;
        const initPath = initialFolder ? initialFolder.path : "/";
        const initLabel = initPath === "/" ? "Vault" : initPath.split("/").pop();
        this.userEditedTitle = false;
        this.userEditedFileName = false;
        this.noteItems = [];
        this.state = {
          folderPath: initPath,
          exportFolder: plugin.settings.exportFolder || "Nora Exports",
          includeSubfolders: true,
          embedAttachments: plugin.settings.embedAttachments,
          openFolderAfter: true,
          title: initLabel || "Nora Collection",
          fileName: safeFileName(initLabel || "Nora-Collection") + "-Complete",
          docType: plugin.settings.docType || "",
          author: "",
          subtitle: "",
          category: "",
          year: "",
          description: "",
          theme: plugin.settings.theme,
          palette: plugin.settings.palette,
          coverStyle: plugin.settings.coverStyle,
          direction: plugin.settings.direction,
          fontFamily: plugin.settings.fontFamily || "Vazirmatn",
          fontSize: String(plugin.settings.fontSize),
          width: plugin.settings.width,
          readingMode: plugin.settings.readingMode || "paginated",
          readerLanguage: plugin.settings.readerLanguage
        };
      }
      getAllFolders() {
        const folders = [];
        const walk = (dir) => {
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
        const folder = folderPath === "/" || !folderPath ? this.app.vault.getRoot() : this.app.vault.getAbstractFileByPath(folderPath);
        if (!(folder instanceof TFolder)) return [];
        const out = [];
        const walk = (dir) => {
          for (const child of dir.children || []) {
            if (child instanceof TFile && child.extension === "md") {
              out.push(child);
            } else if (includeSubfolders && child instanceof TFolder) {
              const expFolder = normalizePath((this.plugin.settings.exportFolder || "").trim());
              if (expFolder && normalizePath(child.path) === expFolder) continue;
              walk(child);
            }
          }
        };
        walk(folder);
        return out.sort((a, b) => a.path.localeCompare(b.path, void 0, { numeric: true }));
      }
      syncNoteItems() {
        const files = this.getMarkdownFilesInFolder(this.state.folderPath, this.state.includeSubfolders);
        const prevMap = new Map(this.noteItems.map((item) => [item.file.path, item.included]));
        this.noteItems = files.map((file) => ({
          file,
          included: prevMap.has(file.path) ? prevMap.get(file.path) : true
        }));
      }
      getSelectedOrderedFiles() {
        return this.noteItems.filter((item) => item.included).map((item) => item.file);
      }
      onOpen() {
        this.syncNoteItems();
        this.renderForm();
      }
      getDestBase() {
        const state = this.state;
        const base = (state.exportFolder || "").trim() || "Nora Exports";
        const folderName = state.folderPath === "/" ? "Vault-Root" : safeFileName(state.folderPath.split("/").pop());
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
          list.createDiv({ cls: "nora-order-empty", text: t.batchNoNotes });
          this.refreshStats();
          return;
        }
        const basePrefix = this.state.folderPath === "/" ? "" : this.state.folderPath + "/";
        this.noteItems.forEach((item, idx) => {
          const row = list.createDiv({ cls: "nora-order-item" + (item.included ? "" : " is-excluded"), attr: { draggable: "true" } });
          icon(row, "grip-vertical", "nora-order-grip");
          const cb = row.createEl("input", { type: "checkbox", cls: "nora-order-cb", attr: { "aria-label": item.file.basename } });
          cb.checked = item.included;
          cb.addEventListener("change", () => {
            item.included = cb.checked;
            row.toggleClass("is-excluded", !item.included);
            this.refreshStats();
          });
          row.createSpan({ cls: "nora-order-idx", text: fmtNum(idx + 1, this.lang) });
          const nameWrap = row.createDiv({ cls: "nora-order-name" });
          nameWrap.createSpan({ text: item.file.basename, attr: { dir: "auto" } });
          const rel = basePrefix && item.file.path.startsWith(basePrefix) ? item.file.path.slice(basePrefix.length) : item.file.path;
          if (rel.includes("/")) nameWrap.createSpan({ cls: "nora-order-sub", text: rel.slice(0, rel.lastIndexOf("/")) });
          const moves = row.createDiv({ cls: "nora-order-moves" });
          const move = (iconName, label, to, disabled) => {
            const btn = moves.createEl("button", { cls: "nora-order-move-btn", attr: { type: "button", "aria-label": label } });
            icon(btn, iconName);
            btn.disabled = disabled;
            btn.addEventListener("click", () => this.moveItem(idx, to));
          };
          move("arrow-up", t.btnMoveUp, idx - 1, idx === 0);
          move("arrow-down", t.btnMoveDown, idx + 1, idx === this.noteItems.length - 1);
          row.addEventListener("dragstart", (event) => {
            this.dragIndex = idx;
            event.dataTransfer.effectAllowed = "move";
            event.dataTransfer.setData("text/plain", item.file.path);
            row.addClass("is-dragging");
          });
          row.addEventListener("dragend", () => {
            this.dragIndex = null;
            row.removeClass("is-dragging");
          });
          row.addEventListener("dragover", (event) => {
            if (this.dragIndex === null || this.dragIndex === void 0) return;
            event.preventDefault();
            row.addClass("is-drop-target");
          });
          row.addEventListener("dragleave", () => row.removeClass("is-drop-target"));
          row.addEventListener("drop", (event) => {
            if (this.dragIndex === null || this.dragIndex === void 0) return;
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
        prepareModal(this, "nora-folder-modal", t.dir);
        modalHeader(contentEl, {
          logo: t.logoChar,
          title: t.folderModalTitle,
          subtitle: t.folderModalDesc,
          actions: [{
            label: this.lang === "fa" ? "English" : "فارسی",
            iconName: "languages",
            title: t.langSwitchTitle,
            onClick: async () => {
              await this.plugin.toggleUiLanguage();
              this.renderForm();
            }
          }]
        });
        const source = section(contentEl, t.sectionNoteOrder, "folder");
        const sourceGrid = source.createDiv({ cls: "nora-grid" });
        const folderSel = field(sourceGrid, t.fieldSelectFolder).createEl("select", { cls: "dropdown" });
        for (const folder of this.getAllFolders()) {
          folderSel.createEl("option", { value: folder.path, text: folder.path === "/" ? t.vaultRootLabel : folder.path });
        }
        folderSel.value = state.folderPath;
        this.folderSel = folderSel;
        textInput(sourceGrid, t.fieldExportFolder, state, "exportFolder", { placeholder: t.phExportFolder, onInput: () => this.refreshStats() });
        toggle(source.createDiv({ cls: "nora-toggles" }), {
          label: t.toggleSubfolders,
          checked: state.includeSubfolders,
          onChange: (v) => {
            state.includeSubfolders = v;
            this.syncNoteItems();
            this.renderOrderList();
          }
        });
        const orderBox = source.createDiv({ cls: "nora-order-box" });
        const toolbar = orderBox.createDiv({ cls: "nora-order-toolbar" });
        this.orderListEl = orderBox.createDiv({ cls: "nora-order-list" });
        const pills = source.createDiv({ cls: "nora-pills" });
        this.countEl = pill(pills, "list", "");
        this.destEl = pill(pills, "folder", "");
        const mtime = (item) => item.file.stat ? item.file.stat.mtime : 0;
        const byName = (a, b) => a.file.basename.localeCompare(b.file.basename, void 0, { numeric: true });
        const sorters = [
          [t.sortAlphaAsc, byName],
          [t.sortAlphaDesc, (a, b) => byName(b, a)],
          [t.sortMtimeDesc, (a, b) => mtime(b) - mtime(a)],
          [t.sortMtimeAsc, (a, b) => mtime(a) - mtime(b)]
        ];
        for (const [label, comparator] of sorters) {
          const btn = toolbar.createEl("button", { cls: "nora-order-sort-btn", text: label, attr: { type: "button" } });
          btn.addEventListener("click", () => {
            this.noteItems.sort(comparator);
            this.renderOrderList();
          });
        }
        const toggleAll = toolbar.createEl("button", { cls: "nora-order-sort-btn is-end", text: t.toggleSelectAll, attr: { type: "button" } });
        toggleAll.addEventListener("click", () => {
          const allChecked = this.noteItems.every((x) => x.included);
          for (const item of this.noteItems) item.included = !allChecked;
          this.renderOrderList();
        });
        const cover = section(contentEl, t.sectionCover, "book-open").createDiv({ cls: "nora-grid" });
        const titleInput = textInput(cover, t.fieldTitle, state, "title", { placeholder: t.phTitle, wide: true, onInput: () => {
          this.userEditedTitle = true;
        } });
        textInput(cover, t.fieldSubtitle, state, "subtitle", { placeholder: t.phSubtitle, wide: true });
        textInput(cover, t.fieldAuthor, state, "author", { placeholder: t.phAuthor });
        textInput(cover, t.fieldCategory, state, "category", { placeholder: t.phCategory });
        textInput(cover, t.fieldDocType, state, "docType", { placeholder: t.phDocType });
        textInput(cover, t.fieldYear, state, "year", { placeholder: t.phYear });
        textInput(cover, t.fieldDescription, state, "description", { placeholder: t.phDescription, wide: true, multiline: true });
        appearanceSection(contentEl, { t, lang: this.lang, state, settings: this.plugin.settings });
        const output = section(contentEl, t.sectionOutput, "download");
        const outputGrid = output.createDiv({ cls: "nora-grid" });
        const fileNameInput = textInput(outputGrid, t.fieldFileName, state, "fileName", { placeholder: t.phFileName, wide: true, onInput: () => {
          this.userEditedFileName = true;
        } });
        const toggles = output.createDiv({ cls: "nora-toggles" });
        toggle(toggles, { label: t.toggleEmbed, checked: state.embedAttachments, onChange: (v) => {
          state.embedAttachments = v;
        } });
        toggle(toggles, { label: t.toggleOpenFolder, checked: state.openFolderAfter, onChange: (v) => {
          state.openFolderAfter = v;
        } });
        const bar = footer(contentEl);
        const progressBox = bar.bar.createDiv({ cls: "nora-progress-box" });
        bar.bar.prepend(progressBox);
        const progressText = progressBox.createDiv({ cls: "nora-progress-text" });
        const progressFill = progressBox.createDiv({ cls: "nora-progress-track" }).createDiv({ cls: "nora-progress-fill" });
        this.startBtn = button(bar.end, { label: "", iconName: "book-open", cls: "primary", onClick: () => void this.start(progressBox, progressText, progressFill) });
        this.startLabel = this.startBtn.querySelector(".nora-btn-label");
        folderSel.addEventListener("change", () => {
          state.folderPath = folderSel.value;
          const label = state.folderPath === "/" ? "Vault" : state.folderPath.split("/").pop();
          if (!this.userEditedTitle) {
            state.title = label || "Nora Collection";
            titleInput.value = state.title;
          }
          if (!this.userEditedFileName) {
            state.fileName = safeFileName(label || "Nora-Collection") + "-Complete";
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
        progressBox.addClass("active");
        try {
          await this.plugin.exportMergedFolder(files, state, {
            folderPath: state.folderPath,
            onProgress: (index, total, file) => {
              progressText.textContent = t.batchProgress(fmtNum(index, this.lang), fmtNum(total, this.lang), file.basename);
              progressFill.style.width = `${Math.round(index / total * 100)}%`;
            }
          });
          this.close();
        } catch (err) {
          console.error("[Nora HTML Exporter] Merged folder export error:", err);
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
    };
    module2.exports = { NoraFolderExportModal };
  }
});

// src/ui/export-modal.js
var require_export_modal = __commonJS({
  "src/ui/export-modal.js"(exports2, module2) {
    "use strict";
    var { Modal, Platform } = require("obsidian");
    var { fmtNum } = require_language();
    var { stripFrontmatter } = require_text();
    var { stripHiddenSyntax } = require_preprocess();
    var { calcStats } = require_stats();
    var { collectLocalTargets } = require_resolve();
    var { extractNoteMetadata } = require_frontmatter();
    var { NoraFolderExportModal } = require_folder_export_modal();
    var {
      plain,
      prepareModal,
      modalHeader,
      section,
      textInput,
      toggle,
      pill,
      button,
      footer,
      appearanceSection
    } = require_components();
    var { I18N } = require_i18n();
    var NoraExportModal = class extends Modal {
      constructor(app, plugin, file, overrides = {}) {
        super(app);
        this.plugin = plugin;
        this.file = file;
        this.overrides = overrides;
        this.state = null;
        this.cachedMd = "";
      }
      async onOpen() {
        this.cachedMd = await this.app.vault.read(this.file);
        const settings = this.plugin.settings;
        const meta = extractNoteMetadata(this.app, this.file, settings, this.plugin.getUiLang());
        const pick = (key, fallback) => this.overrides[key] || settings[key] || fallback;
        this.state = {
          ...meta,
          theme: pick("theme", "light"),
          palette: pick("palette", "default"),
          coverStyle: pick("coverStyle", "aurora"),
          direction: pick("direction", "auto"),
          fontFamily: pick("fontFamily", "Vazirmatn"),
          fontSize: String(pick("fontSize", 16)),
          width: pick("width", "850"),
          readingMode: pick("readingMode", "paginated"),
          readerLanguage: pick("readerLanguage", "auto"),
          exportFolder: this.overrides.exportFolder !== void 0 ? this.overrides.exportFolder : settings.exportFolder || "",
          embedAttachments: settings.embedAttachments,
          openAfterExport: settings.openAfterExport,
          saveMetadataToFrontmatter: settings.saveMetadataToFrontmatter
        };
        this.scope.register(["Mod"], "Enter", () => {
          void this.run("vault");
          return false;
        });
        this.renderForm();
      }
      async run(mode) {
        if (this.busy) return;
        this.busy = true;
        for (const btn of this.actionButtons) btn.disabled = true;
        try {
          if (await this.plugin.exportNote(this.file, this.state, { mode }) !== false) this.close();
        } finally {
          this.busy = false;
          for (const btn of this.actionButtons) btn.disabled = false;
        }
      }
      renderForm() {
        const { contentEl } = this;
        const lang = this.plugin.getUiLang();
        const t = I18N[lang];
        const state = this.state;
        const scroll = contentEl.scrollTop;
        prepareModal(this, "nora-export-modal", t.dir);
        modalHeader(contentEl, {
          logo: t.logoChar,
          title: t.modalTitle,
          subtitle: t.modalNoteLabel(this.file.path),
          actions: [
            {
              label: plain(t.btnBatchHeader),
              iconName: "folder",
              title: t.btnBatchHeaderTitle,
              onClick: () => {
                const parentFolder = this.file ? this.file.parent : this.app.vault.getRoot();
                this.close();
                new NoraFolderExportModal(this.app, this.plugin, parentFolder).open();
              }
            },
            {
              label: lang === "fa" ? "English" : "فارسی",
              iconName: "languages",
              title: t.langSwitchTitle,
              onClick: async () => {
                await this.plugin.toggleUiLanguage();
                this.renderForm();
              }
            }
          ]
        });
        const visible = stripHiddenSyntax(this.cachedMd);
        const stats = calcStats(stripFrontmatter(visible));
        const pills = contentEl.createDiv({ cls: "nora-pills" });
        pill(pills, "file-text", t.statWords(fmtNum(stats.words, lang)));
        pill(pills, "clock", t.statMinutes(fmtNum(stats.minutes, lang)));
        pill(pills, "paperclip", t.statAttach(fmtNum(collectLocalTargets(visible).length, lang)));
        const cover = section(contentEl, t.sectionCover, "book-open").createDiv({ cls: "nora-grid" });
        textInput(cover, t.fieldTitle, state, "title", { placeholder: t.phTitle, wide: true });
        textInput(cover, t.fieldSubtitle, state, "subtitle", { placeholder: t.phSubtitle, wide: true });
        textInput(cover, t.fieldAuthor, state, "author", { placeholder: t.phAuthor });
        textInput(cover, t.fieldCategory, state, "category", { placeholder: t.phCategory });
        textInput(cover, t.fieldDocType, state, "docType", { placeholder: t.phDocType });
        textInput(cover, t.fieldYear, state, "year", { placeholder: t.phYear });
        textInput(cover, t.fieldDescription, state, "description", { placeholder: t.phDescription, wide: true, multiline: true });
        appearanceSection(contentEl, { t, lang, state, settings: this.plugin.settings });
        const output = section(contentEl, t.sectionOutput, "download");
        const outputGrid = output.createDiv({ cls: "nora-grid" });
        textInput(outputGrid, t.fieldFileName, state, "fileName", { placeholder: t.phFileName });
        textInput(outputGrid, t.fieldExportFolder, state, "exportFolder", { placeholder: t.phExportFolder });
        const toggles = output.createDiv({ cls: "nora-toggles" });
        toggle(toggles, { label: t.toggleEmbed, checked: state.embedAttachments, onChange: (v) => {
          state.embedAttachments = v;
        } });
        toggle(toggles, { label: t.toggleOpen, checked: state.openAfterExport, onChange: (v) => {
          state.openAfterExport = v;
        } });
        toggle(toggles, { label: t.toggleSaveFrontmatter, checked: state.saveMetadataToFrontmatter, onChange: (v) => {
          state.saveMetadataToFrontmatter = v;
        } });
        const bar = footer(contentEl);
        button(bar.start, {
          label: plain(t.btnPreview),
          iconName: "eye",
          onClick: async () => {
            await this.plugin.activatePreviewView(this.file, state);
            this.close();
          }
        });
        this.actionButtons = [];
        if (!(Platform && Platform.isMobile)) {
          this.actionButtons.push(button(bar.end, { label: plain(t.btnDownload), iconName: "download", onClick: () => void this.run("download") }));
        }
        this.actionButtons.push(button(bar.end, { label: plain(t.btnSaveVault), iconName: "save", cls: "primary", onClick: () => void this.run("vault") }));
        contentEl.scrollTop = scroll;
      }
      onClose() {
        this.contentEl.empty();
      }
    };
    module2.exports = { NoraExportModal };
  }
});

// src/ui/preview-view.js
var require_preview_view = __commonJS({
  "src/ui/preview-view.js"(exports2, module2) {
    "use strict";
    var { ItemView, Notice } = require("obsidian");
    var { icon, plain } = require_components();
    var { VIEW_TYPE_NORA_PREVIEW } = require_constants();
    var { resolveReaderLang } = require_language();
    var { resolveAttachmentsMap } = require_resolve();
    var { renderMermaidBlocksMap } = require_mermaid();
    var { renderMathBlocksMap } = require_math();
    var { resolveCustomCss } = require_custom_css();
    var { buildStandaloneHtml } = require_build_html();
    var { extractNoteMetadata } = require_frontmatter();
    var { NoraExportModal } = require_export_modal();
    var { I18N } = require_i18n();
    var NoraPreviewView = class extends ItemView {
      constructor(leaf, plugin) {
        super(leaf);
        this.plugin = plugin;
        this.currentFile = null;
        this.viewPrefs = {
          theme: plugin.settings.theme,
          palette: plugin.settings.palette,
          coverStyle: plugin.settings.coverStyle,
          direction: plugin.settings.direction,
          readerLanguage: plugin.settings.readerLanguage
        };
        this.debounceTimer = null;
      }
      getViewType() {
        return VIEW_TYPE_NORA_PREVIEW;
      }
      getDisplayText() {
        return I18N[this.plugin.getUiLang()].viewDisplayText;
      }
      getIcon() {
        return "book-open";
      }
      async onOpen() {
        this.buildUi();
        this.registerEvent(this.app.workspace.on("active-leaf-change", () => {
          const active = this.app.workspace.getActiveFile();
          if (active && active.extension === "md" && active !== this.currentFile) {
            this.currentFile = active;
            this.scheduleRefresh();
          }
        }));
        this.registerEvent(this.app.vault.on("modify", (file) => {
          if (this.currentFile && file.path === this.currentFile.path) {
            this.scheduleRefresh();
          }
        }));
        const initial = this.currentFile || this.app.workspace.getActiveFile();
        if (initial && initial.extension === "md") {
          this.currentFile = initial;
        }
        await this.refresh();
      }
      buildUi() {
        const uiLang = this.plugin.getUiLang();
        const t = I18N[uiLang];
        const container = this.containerEl.children[1];
        container.empty();
        container.addClass("nora-preview-root", "nora-ui");
        container.toggleClass("nora-rtl", t.dir === "rtl");
        container.toggleClass("nora-ltr", t.dir === "ltr");
        const toolbar = container.createDiv({ cls: "nora-preview-toolbar" });
        const brand = toolbar.createDiv({ cls: "nora-preview-brand" });
        brand.createDiv({ cls: "nora-preview-dot", text: t.logoChar });
        this.titleSpan = brand.createSpan({ text: t.viewBrandDefault });
        const controls = toolbar.createDiv({ cls: "nora-preview-controls" });
        const langBtn = controls.createEl("button", {
          cls: "nora-btn is-icon",
          attr: { "aria-label": t.langSwitchTitle, type: "button" }
        });
        icon(langBtn, "languages");
        langBtn.onclick = async () => {
          await this.plugin.toggleUiLanguage();
        };
        this.themeSel = controls.createEl("select", { attr: { title: t.fieldTheme } });
        [["light", t.optLight], ["dark", t.optDark]].forEach(([v, label]) => {
          const o = this.themeSel.createEl("option", { value: v, text: plain(label) });
          if (v === this.viewPrefs.theme) o.selected = true;
        });
        this.themeSel.onchange = () => {
          this.viewPrefs.theme = this.themeSel.value;
          this.refresh();
        };
        this.paletteSel = controls.createEl("select", { attr: { title: t.fieldPalette } });
        t.palettes.forEach(([v, label]) => {
          const o = this.paletteSel.createEl("option", { value: v, text: label });
          if (v === this.viewPrefs.palette) o.selected = true;
        });
        this.paletteSel.onchange = () => {
          this.viewPrefs.palette = this.paletteSel.value;
          this.refresh();
        };
        this.coverSel = controls.createEl("select", { attr: { title: t.fieldCoverStyle } });
        t.covers.forEach(([v, label]) => {
          const o = this.coverSel.createEl("option", { value: v, text: label });
          if (v === this.viewPrefs.coverStyle) o.selected = true;
        });
        this.coverSel.onchange = () => {
          this.viewPrefs.coverStyle = this.coverSel.value;
          this.refresh();
        };
        const exportBtn = controls.createEl("button", { cls: "nora-btn primary", attr: { type: "button" } });
        icon(exportBtn, "download");
        exportBtn.createSpan({ text: plain(t.viewExportBtn) });
        exportBtn.onclick = () => {
          const targetFile = this.currentFile || this.app.workspace.getActiveFile();
          if (!targetFile) {
            new Notice(I18N[this.plugin.getUiLang()].noticeOpenMdFirst);
            return;
          }
          new NoraExportModal(this.app, this.plugin, targetFile, this.viewPrefs).open();
        };
        this.iframe = container.createEl("iframe", { cls: "nora-preview-iframe" });
        this.emptyState = container.createDiv({ cls: "nora-preview-empty" });
        this.emptyState.createDiv({ cls: "big", text: "📖" });
        this.emptyState.createDiv({ text: t.viewEmptyText });
      }
      setFileAndPrefs(file, prefs = {}) {
        if (file) this.currentFile = file;
        if (prefs.theme) {
          this.viewPrefs.theme = prefs.theme;
          if (this.themeSel) this.themeSel.value = prefs.theme;
        }
        if (prefs.palette) {
          this.viewPrefs.palette = prefs.palette;
          if (this.paletteSel) this.paletteSel.value = prefs.palette;
        }
        if (prefs.coverStyle) {
          this.viewPrefs.coverStyle = prefs.coverStyle;
          if (this.coverSel) this.coverSel.value = prefs.coverStyle;
        }
        if (prefs.direction) this.viewPrefs.direction = prefs.direction;
        if (prefs.readingMode) this.viewPrefs.readingMode = prefs.readingMode;
        if (prefs.readerLanguage) this.viewPrefs.readerLanguage = prefs.readerLanguage;
        this.scheduleRefresh();
      }
      scheduleRefresh() {
        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(() => this.refresh(), 300);
      }
      async refresh() {
        if (!this.iframe) return;
        const uiLang = this.plugin.getUiLang();
        const t = I18N[uiLang];
        if (!this.currentFile || this.currentFile.extension !== "md") {
          this.iframe.style.display = "none";
          this.emptyState.style.display = "flex";
          return;
        }
        this.iframe.style.display = "block";
        this.emptyState.style.display = "none";
        this.titleSpan.textContent = t.viewBrandNote(this.currentFile.basename);
        const md = await this.app.vault.read(this.currentFile);
        const effectiveReaderLang = resolveReaderLang(this.viewPrefs.readerLanguage, md, uiLang);
        const meta = extractNoteMetadata(this.app, this.currentFile, this.plugin.settings, effectiveReaderLang);
        const attachmentsMap = await resolveAttachmentsMap(this.app, md, this.currentFile, {
          forExport: false,
          embedAttachments: false
        });
        const mermaidMap = await renderMermaidBlocksMap(md);
        const mathMap = await renderMathBlocksMap(md);
        const customStyle = await resolveCustomCss(this.app, this.plugin.settings);
        const html = buildStandaloneHtml(md, {
          ...meta,
          ...this.viewPrefs,
          uiLang,
          fontFamily: this.viewPrefs.fontFamily || this.plugin.settings.fontFamily || "Vazirmatn",
          fontSize: this.plugin.settings.fontSize,
          width: this.plugin.settings.width,
          readingMode: this.viewPrefs.readingMode || this.plugin.settings.readingMode || "paginated",
          customCss: customStyle.css,
          customCssName: customStyle.name,
          forExport: false
        }, attachmentsMap, mermaidMap, mathMap);
        const sameNote = this.shownPath === this.currentFile.path;
        const scrollY = sameNote && this.iframe.contentWindow ? this.iframe.contentWindow.scrollY : 0;
        this.iframe.onload = () => {
          if (scrollY) setTimeout(() => this.iframe.contentWindow && this.iframe.contentWindow.scrollTo(0, scrollY), 50);
        };
        this.shownPath = this.currentFile.path;
        this.iframe.srcdoc = html;
      }
      async onClose() {
        clearTimeout(this.debounceTimer);
      }
    };
    module2.exports = { NoraPreviewView };
  }
});

// src/ui/guide-view.js
var require_guide_view = __commonJS({
  "src/ui/guide-view.js"(exports2, module2) {
    "use strict";
    var { ItemView, MarkdownRenderer } = require("obsidian");
    var { VIEW_TYPE_NORA_GUIDE } = require_constants();
    var { renderMarkdown } = require_render();
    var { I18N } = require_i18n();
    var slugify = (value) => String(value || "").normalize("NFKC").toLocaleLowerCase().replace(/[\u064B-\u065F\u0670]/g, "").replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[\u200c\u200f\u202a-\u202e]/g, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
    var NoraGuideView = class extends ItemView {
      constructor(leaf, plugin) {
        super(leaf);
        this.plugin = plugin;
        this.language = "fa";
        this.markdown = "";
        this.filePath = "";
      }
      getViewType() {
        return VIEW_TYPE_NORA_GUIDE;
      }
      getDisplayText() {
        const t = I18N[this.language === "en" ? "en" : "fa"];
        return this.language === "en" ? t.guideEn : t.guideFa;
      }
      getIcon() {
        return "book-open";
      }
      async setGuideContent(language, markdown, filePath = "") {
        this.language = language === "en" ? "en" : "fa";
        this.markdown = markdown || "";
        this.filePath = filePath || "";
        if (this.leaf && typeof this.leaf.updateHeader === "function") {
          this.leaf.updateHeader();
        }
        await this.renderGuide();
      }
      async onOpen() {
        await this.renderGuide();
      }
      async renderGuide() {
        const container = this.containerEl.children[1];
        if (!container) return;
        const fa = this.language === "fa";
        container.empty();
        container.addClass("markdown-preview-view", "markdown-rendered", "is-readable-line-width");
        container.setAttribute("dir", fa ? "rtl" : "ltr");
        container.style.padding = "24px 32px";
        container.style.overflowY = "auto";
        const sizer = container.createDiv({ cls: "markdown-preview-sizer markdown-preview-section" });
        sizer.style.maxWidth = "820px";
        sizer.style.margin = "0 auto";
        sizer.style.lineHeight = "1.9";
        if (!this.markdown) return;
        if (MarkdownRenderer && typeof MarkdownRenderer.render === "function") {
          await MarkdownRenderer.render(this.app, this.markdown, sizer, this.filePath, this);
        } else {
          sizer.innerHTML = renderMarkdown(this.markdown, { forExport: false, lang: this.language }).html;
        }
        this.setupGuideToc(sizer);
      }
      setupGuideToc(root) {
        const headings = [...root.querySelectorAll("h1,h2,h3,h4,h5,h6")];
        const bySlug = /* @__PURE__ */ new Map();
        for (const heading of headings) {
          const base = slugify(heading.textContent);
          let slug = base;
          for (let n = 1; bySlug.has(slug); n++) slug = `${base}-${n}`;
          bySlug.set(slug, heading);
          heading.style.scrollMarginTop = "20px";
        }
        root.addEventListener("click", (event) => {
          const link = event.target.closest('a[href^="#"]');
          if (!link) return;
          let fragment = link.getAttribute("href").slice(1);
          try {
            fragment = decodeURIComponent(fragment);
          } catch (err) {
          }
          const target = [...root.querySelectorAll("[id]")].find((el) => el.id === fragment) || bySlug.get(slugify(fragment));
          if (!target) return;
          event.preventDefault();
          event.stopPropagation();
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }
      async onClose() {
        const container = this.containerEl.children[1];
        if (container) container.empty();
      }
    };
    module2.exports = { NoraGuideView };
  }
});

// src/ui/changelog-modal.js
var require_changelog_modal = __commonJS({
  "src/ui/changelog-modal.js"(exports2, module2) {
    "use strict";
    var { Modal } = require("obsidian");
    var { I18N } = require_i18n();
    var { prepareModal, modalHeader, section, button, footer } = require_components();
    var NoraChangelogModal = class extends Modal {
      constructor(app, language, plugin) {
        super(app);
        this.language = language === "en" ? "en" : "fa";
        this.plugin = plugin;
      }
      onOpen() {
        const t = I18N[this.language];
        const version = this.plugin && this.plugin.manifest.version || "";
        prepareModal(this, "nora-changelog-modal", t.dir);
        const root = this.contentEl;
        modalHeader(root, { logo: t.logoChar, title: t.changelogTitle, subtitle: t.changelogVersion(version) });
        for (const [title, iconName, items] of [[t.changelogNewTitle, "sparkles", t.changelogNew], [t.changelogFixedTitle, "check", t.changelogFixed]]) {
          const list = section(root, title, iconName).createEl("ul", { cls: "nora-changelog-list" });
          for (const item of items) list.createEl("li", { text: item });
        }
        button(footer(root).end, { label: t.close, cls: "primary", onClick: () => this.close() });
      }
      onClose() {
        this.contentEl.empty();
      }
    };
    module2.exports = { NoraChangelogModal };
  }
});

// src/ui/snippet-browser-modal.js
var require_snippet_browser_modal = __commonJS({
  "src/ui/snippet-browser-modal.js"(exports2, module2) {
    "use strict";
    var { Modal, Notice, Platform } = require("obsidian");
    var { I18N } = require_i18n();
    var { buildStandaloneHtml } = require_build_html();
    var { BUILTIN_THEMES, themeInfo, snippetPath, listRemoteThemes, fetchRemoteCss, themeLook } = require_themes();
    var { plain, prepareModal, modalHeader, icon, button, segmented, themeThumb } = require_components();
    var DEVICE_WIDTH = { desktop: 1080, mobile: 390 };
    var sameCss = (a, b) => String(a).replace(/\r\n?/g, "\n").trim() === String(b).replace(/\r\n?/g, "\n").trim();
    var SAMPLES = {
      fa: {
        title: "هنرِ خواندنِ عمیق",
        docType: "کتابخانهٔ نورا",
        subtitle: "یادداشت‌هایی دربارهٔ تمرکز و لذت مطالعه",
        author: "نورا",
        md: [
          "# قدرت یک صفحه در هر بار",
          "خواندن فقط عبور چشم از روی واژه‌ها نیست؛ **فرصتی برای مکث** و ساختن معنایی تازه است. با ==هایلایت==، [پیوند](https://obsidian.md) و `کد درون‌خطی` ظاهر متن را بسنجید.",
          "## آرام‌تر بخوانیم",
          "> گاهی یک جملهٔ خوب، دریچه‌ای تازه به جهان باز می‌کند.",
          "- خوانایی و تضاد رنگی مناسب\n- فاصله‌گذاری متعادل\n    - میان بندها و تیترها\n- [x] هماهنگ در روز و شب",
          "| ویژگی | مقدار |\n| --- | --- |\n| فونت | وزیرمتن |\n| حالت | روز و شب |",
          "```js\nconst page = 1; // نمونهٔ کد\n```",
          "---",
          "پاراگراف پایانی برای دیدن فاصله‌ها و رنگ پس‌زمینه."
        ].join("\n\n")
      },
      en: {
        title: "The Art of Deep Reading",
        docType: "Nora Library",
        subtitle: "Notes on focus and the joy of reading",
        author: "Nora",
        md: [
          "# One page at a time",
          "Reading is more than moving your eyes across words; it is **a chance to pause** and build new meaning. Judge the look of ==highlights==, [links](https://obsidian.md) and `inline code`.",
          "## Read at a gentler pace",
          "> Sometimes a single good sentence opens a new window on the world.",
          "- Readable text and contrast\n- Balanced spacing\n    - between paragraphs and headings\n- [x] Works in light and dark",
          "| Feature | Value |\n| --- | --- |\n| Font | Vazirmatn |\n| Mode | Light and dark |",
          "```js\nconst page = 1; // sample code\n```",
          "---",
          "A closing paragraph to show spacing and the page background."
        ].join("\n\n")
      }
    };
    var NoraSnippetBrowserModal = class extends Modal {
      constructor(app, plugin, onChange, initialFile) {
        super(app);
        this.plugin = plugin;
        this.onChange = onChange;
        this.items = BUILTIN_THEMES.map((t) => ({ file: t.file, builtinCss: t.css, remoteCss: "", url: "" }));
        this.installed = /* @__PURE__ */ new Map();
        this.selectedFile = initialFile || "";
        this.status = "loading";
        this.alive = false;
        this.busy = false;
        this.confirmUpdate = "";
        this.previewKey = null;
      }
      onOpen() {
        const settings = this.plugin.settings;
        this.alive = true;
        this.lang = this.plugin.getUiLang();
        this.t = I18N[this.lang];
        this.view = {
          page: "cover",
          theme: settings.theme === "dark" ? "dark" : "light",
          direction: this.lang === "en" ? "ltr" : "rtl",
          device: Platform && Platform.isMobile ? "mobile" : "desktop"
        };
        const activeFile = (settings.customCssPath || "").split("/").pop();
        const has = (file) => this.items.some((i) => i.file === file);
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
        prepareModal(this, "nora-gallery-modal", t.dir);
        const root = this.contentEl;
        modalHeader(root, { logo: t.logoChar, title: t.remoteSnippetsTitle, subtitle: t.remoteSnippetsIntro });
        const body = root.createDiv({ cls: "nora-gallery" });
        const side = body.createDiv({ cls: "nora-gallery-side" });
        this.statusEl = side.createDiv({ attr: { role: "status" } });
        this.listEl = side.createDiv({ cls: "nora-gallery-list", attr: { role: "listbox", "aria-label": t.remoteSnippetsTitle } });
        this.listEl.addEventListener("keydown", (e) => this.onListKey(e));
        const main = body.createDiv({ cls: "nora-gallery-main" });
        const bar = main.createDiv({ cls: "nora-gallery-toolbar" });
        const control = (key, label, options, iconOnly) => segmented(bar, {
          label,
          options,
          iconOnly,
          value: this.view[key],
          onChange: (v) => {
            this.view[key] = v;
            this.renderPreview();
          }
        });
        control("page", t.remoteSnippetPreview, [["cover", t.previewCover, "book-open"], ["page", t.previewPage, "file-text"]]);
        control("direction", t.fieldDirection, [["rtl", t.remoteSnippetRtl], ["ltr", t.remoteSnippetLtr]]);
        control("theme", t.fieldTheme, [["light", plain(t.optLight), "sun"], ["dark", plain(t.optDark), "moon"]], true);
        control("device", t.previewDevice, [["desktop", t.previewDesktop, "monitor"], ["mobile", t.previewMobile, "smartphone"]], true);
        this.stageEl = main.createDiv({ cls: "nora-gallery-stage" });
        this.frame = this.stageEl.createEl("iframe", { attr: { title: t.remoteSnippetPreview, sandbox: "allow-scripts" } });
        this.detailEl = main.createDiv({ cls: "nora-gallery-detail" });
        this.observer = new ResizeObserver(() => this.fitFrame());
        this.observer.observe(this.stageEl);
        this.renderStatus();
        this.renderList();
        this.renderDetail();
        this.renderPreview();
      }
      current() {
        return this.items.find((i) => i.file === this.selectedFile) || this.items[0];
      }
      cssFor(item) {
        return item && (item.remoteCss || item.builtinCss) || "";
      }
      isActive(file) {
        return this.plugin.settings.customCssPath === snippetPath(this.app, file);
      }
      isOutdated(item) {
        return Boolean(item.remoteCss) && this.installed.has(item.file) && !sameCss(this.installed.get(item.file), item.remoteCss);
      }
      badgeFor(item) {
        const t = this.t;
        if (this.isActive(item.file)) return ["active", t.themeActive];
        if (this.isOutdated(item)) return ["update", t.themeUpdate];
        if (this.installed.has(item.file)) return ["installed", t.themeInstalled];
        return item.builtinCss ? null : ["new", t.themeNew];
      }
      async loadInstalled() {
        const adapter = this.app.vault.adapter;
        await Promise.all(this.items.map(async (item) => {
          try {
            const path = snippetPath(this.app, item.file);
            if (await adapter.exists(path)) this.installed.set(item.file, await adapter.read(path));
            else this.installed.delete(item.file);
          } catch (err) {
            console.warn("[Nora] Could not read installed theme:", item.file, err);
          }
        }));
        if (this.alive) {
          this.renderList();
          this.renderDetail();
        }
      }
      async refreshRemote() {
        this.status = "loading";
        this.renderStatus();
        let remote;
        try {
          remote = await listRemoteThemes();
        } catch (err) {
          if (!this.alive) return;
          this.status = err.reason || "offline";
          this.renderStatus();
          return;
        }
        if (!this.alive) return;
        for (const { file, url } of remote) {
          const item = this.items.find((i) => i.file === file);
          if (item) item.url = url;
          else this.items.push({ file, builtinCss: "", remoteCss: "", url });
        }
        this.status = "online";
        this.renderStatus();
        await this.loadInstalled();
        const wanted = this.items.filter((i) => !i.builtinCss || this.installed.has(i.file) || i.file === this.selectedFile);
        await Promise.all(wanted.map((i) => this.loadRemoteCss(i)));
      }
      async loadRemoteCss(item) {
        if (!item.url || item.remoteCss) return;
        try {
          item.remoteCss = await fetchRemoteCss(item.file, item.url);
        } catch (err) {
          console.warn("[Nora] Could not fetch theme:", item.file, err.message);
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
          loading: ["loader", t.themesChecking],
          online: ["check", t.themesOnline],
          ratelimit: ["info", t.themesRateLimited],
          offline: ["wifi-off", t.themesOffline]
        }[this.status];
        icon(el, iconName);
        el.createSpan({ text });
        if (this.status === "ratelimit" || this.status === "offline") {
          button(el, { label: t.retry, iconName: "refresh-cw", cls: "is-link", onClick: () => void this.refreshRemote() });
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
          const card = list.createEl("button", {
            cls: `nora-theme-card${selected ? " is-selected" : ""}`,
            attr: { type: "button", role: "option", "aria-selected": String(selected), tabindex: selected ? "0" : "-1" }
          });
          themeThumb(card, themeLook(this.cssFor(item)).light);
          const text = card.createSpan({ cls: "nora-theme-card-text" });
          const heading = text.createSpan({ cls: "nora-theme-card-title" });
          heading.createEl("strong", { text: info.name });
          const badge = this.badgeFor(item);
          if (badge) heading.createSpan({ cls: `nora-badge is-${badge[0]}`, text: badge[1] });
          if (info.desc) text.createSpan({ cls: "nora-theme-card-desc", text: info.desc });
          card.addEventListener("click", () => this.select(item.file));
        }
        list.scrollTop = scrollTop;
        list.scrollLeft = scrollLeft;
        if (hadFocus) list.querySelector(".is-selected")?.focus();
      }
      select(file) {
        this.selectedFile = file;
        this.confirmUpdate = "";
        this.renderList();
        this.renderDetail();
        this.renderPreview();
        void this.loadRemoteCss(this.current());
      }
      onListKey(event) {
        const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        const index = this.items.findIndex((i) => i.file === this.selectedFile);
        const next = this.items[(index + step + this.items.length) % this.items.length];
        this.select(next.file);
        const card = this.listEl.querySelector(".is-selected");
        card?.focus();
        card?.scrollIntoView({ block: "nearest" });
      }
      renderDetail() {
        const el = this.detailEl;
        if (!el) return;
        el.empty();
        const t = this.t;
        const item = this.current();
        const info = themeInfo(item.file, this.lang);
        const text = el.createDiv({ cls: "nora-gallery-detail-text" });
        const title = text.createDiv({ cls: "nora-theme-card-title" });
        title.createEl("strong", { text: info.name });
        const badge = this.badgeFor(item);
        if (badge) title.createSpan({ cls: `nora-badge is-${badge[0]}`, text: badge[1] });
        text.createDiv({ cls: "nora-gallery-file", text: item.file, attr: { dir: "ltr" } });
        const actions = el.createDiv({ cls: "nora-gallery-actions" });
        const active = this.isActive(item.file);
        const installed = this.installed.has(item.file);
        if (this.isOutdated(item)) {
          button(actions, {
            label: this.confirmUpdate === item.file ? t.themeUpdateConfirm : t.themeUpdateAction,
            iconName: "refresh-cw",
            cls: this.confirmUpdate === item.file ? "is-warning" : "",
            onClick: () => void this.update(item)
          }).disabled = this.busy;
        }
        if (active) button(actions, { label: t.themeDeactivate, onClick: () => void this.apply(item, false) }).disabled = this.busy;
        const primary = button(actions, {
          label: this.busy ? t.remoteSnippetInstalling : active ? t.themeActiveNow : installed ? t.themeActivate : t.remoteSnippetDownload,
          iconName: active ? "check" : installed ? "sparkles" : "download",
          cls: "primary",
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
        const dir = path.slice(0, path.lastIndexOf("/"));
        if (!await adapter.exists(dir)) await adapter.mkdir(dir);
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
          console.warn("[Nora] Theme action failed:", err);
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
            await this.onChange("");
            new Notice(this.t.themeDeactivated);
            return;
          }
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
        this.confirmUpdate = "";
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
        const key = [item.file, this.view.page, this.view.theme, this.view.direction, css].join("\n");
        this.fitFrame();
        if (key === this.previewKey) return;
        this.previewKey = key;
        this.frame.srcdoc = css ? this.buildPreview(css) : "";
      }
      // The preview is the real exported reader, so what you see is what you get.
      buildPreview(css) {
        const { direction, theme, page } = this.view;
        const lang = direction === "rtl" ? "fa" : "en";
        const sample = SAMPLES[lang];
        const { palette, coverStyle, fontFamily } = this.plugin.settings;
        const html = buildStandaloneHtml(sample.md, {
          title: sample.title,
          docType: sample.docType,
          subtitle: sample.subtitle,
          author: sample.author,
          theme,
          palette,
          coverStyle,
          fontFamily,
          direction,
          readerLanguage: lang,
          uiLang: lang,
          fontSize: 16,
          width: "850",
          readingMode: "paginated",
          customCss: css,
          forExport: false,
          splitMarkedChaptersOnly: true
        }, /* @__PURE__ */ new Map());
        if (page !== "page") return html;
        const end = html.lastIndexOf("</body>");
        return `${html.slice(0, end)}<script>document.getElementById('startReadingBtn').click();</script>${html.slice(end)}`;
      }
      // Renders at a real screen width and scales down, so "desktop" looks like desktop.
      fitFrame() {
        if (!this.stageEl || !this.frame) return;
        const width = this.stageEl.clientWidth;
        const height = this.stageEl.clientHeight;
        if (!width || !height) return;
        const virtual = this.view.device === "desktop" ? Math.max(DEVICE_WIDTH.desktop, width) : DEVICE_WIDTH.mobile;
        const scale = Math.min(1, width / virtual);
        Object.assign(this.frame.style, {
          width: `${virtual}px`,
          height: `${height / scale}px`,
          transform: `scale(${scale})`,
          left: `${Math.max(0, (width - virtual * scale) / 2)}px`
        });
      }
    };
    module2.exports = { NoraSnippetBrowserModal };
  }
});

// src/ui/support-logo.js
var require_support_logo = __commonJS({
  "src/ui/support-logo.js"(exports2, module2) {
    "use strict";
    var NORA_SVG_NS = "http://www.w3.org/2000/svg";
    function noraSupportLogo(parent, type) {
      const doc = parent.ownerDocument || document;
      const svg = doc.createElementNS(NORA_SVG_NS, "svg");
      svg.setAttribute("viewBox", type === "bale" ? "0 0 64 64" : "0 0 24 24");
      svg.setAttribute("width", "28");
      svg.setAttribute("height", "28");
      svg.setAttribute("aria-hidden", "true");
      function shape(tag, attrs) {
        const node = doc.createElementNS(NORA_SVG_NS, tag);
        for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
        svg.appendChild(node);
      }
      if (type === "bale") {
        shape("circle", { cx: "32", cy: "32", r: "30", fill: "#22A06B" });
        shape("path", { d: "M20 33 L28 41 L46 23", fill: "none", stroke: "#fff", "stroke-width": "6", "stroke-linecap": "round", "stroke-linejoin": "round" });
      } else if (type === "telegram") {
        shape("path", { fill: "#229ED9", d: "M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" });
      } else if (type === "youtube") {
        shape("path", { fill: "#FF0000", d: "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8z" });
        shape("path", { fill: "#fff", d: "M9.6 8.4v7.2l6.2-3.6z" });
      } else if (type === "heart") {
        shape("path", { d: "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linejoin": "round" });
      }
      parent.appendChild(svg);
      return svg;
    }
    module2.exports = { NORA_SVG_NS, noraSupportLogo };
  }
});

// src/ui/settings-tab.js
var require_settings_tab = __commonJS({
  "src/ui/settings-tab.js"(exports2, module2) {
    "use strict";
    var { PluginSettingTab, Setting } = require("obsidian");
    var { listVaultCssSnippets } = require_custom_css();
    var { BUILTIN_THEMES, themeInfo, themeLook, snippetPath } = require_themes();
    var { NoraChangelogModal } = require_changelog_modal();
    var { NoraSnippetBrowserModal } = require_snippet_browser_modal();
    var { noraSupportLogo } = require_support_logo();
    var { plain, button, themeThumb, activeThemeName } = require_components();
    var { I18N } = require_i18n();
    var NoraSettingTab = class extends PluginSettingTab {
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
      dropdown(name, key, options, { desc, preview = false, parse = (v) => v } = {}) {
        const setting = new Setting(this.containerEl).setName(name);
        if (desc) setting.setDesc(desc);
        setting.addDropdown((dd) => {
          for (const [value, label] of options) dd.addOption(value, plain(label) || label);
          dd.setValue(String(this.plugin.settings[key] ?? "")).onChange(async (val) => {
            this.plugin.settings[key] = parse(val);
            await this.save(preview);
          });
        });
      }
      text(name, key, desc, placeholder) {
        new Setting(this.containerEl).setName(name).setDesc(desc).addText((input) => input.setPlaceholder(placeholder).setValue(this.plugin.settings[key] || "").onChange(async (val) => {
          this.plugin.settings[key] = val.trim();
          await this.save(false);
        }));
      }
      toggle(name, key, desc) {
        new Setting(this.containerEl).setName(name).setDesc(desc).addToggle((toggle) => toggle.setValue(this.plugin.settings[key]).onChange(async (val) => {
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
        containerEl.addClass("nora-settings", "nora-ui");
        containerEl.toggleClass("nora-rtl", t.dir === "rtl");
        containerEl.toggleClass("nora-ltr", t.dir === "ltr");
        containerEl.setAttribute("dir", t.dir);
        this.renderHero(containerEl);
        this.heading(t.secLanguage);
        new Setting(containerEl).setName(t.setUiLangName).setDesc(t.setUiLangDesc).addDropdown((dd) => dd.addOption("fa", "فارسی (Persian)").addOption("en", "English").addOption("auto", t.setUiLangAuto).setValue(settings.uiLanguage).onChange(async (val) => {
          settings.uiLanguage = val;
          await this.save(true);
          this.display();
        }));
        this.dropdown(t.setReaderLangName, "readerLanguage", t.readerLangs, { desc: t.setReaderLangDesc, preview: true });
        this.heading(t.secThemes);
        this.themeCard = containerEl.createDiv({ cls: "nora-theme-hero" });
        this.renderThemeCard();
        this.renderCssSettings();
        this.heading(t.secAppearance);
        this.dropdown(t.setThemeName, "theme", [["light", t.optLight], ["dark", t.optDark]]);
        this.dropdown(t.setPaletteName, "palette", t.palettes);
        this.dropdown(t.setCoverName, "coverStyle", t.covers);
        this.dropdown(t.setReadingModeName, "readingMode", t.readingModes, { preview: true });
        this.dropdown(t.setFontFamilyName, "fontFamily", t.fontFamilies, { preview: true });
        this.dropdown(t.fieldFontSize, "fontSize", t.fontSizes, { preview: true, parse: Number });
        this.dropdown(t.fieldWidth, "width", t.widths, { preview: true });
        this.dropdown(t.setDirName, "direction", t.directions);
        this.text(t.setDocTypeName, "docType", t.setDocTypeDesc, t.phDocType);
        this.heading(t.secOutput);
        this.text(t.setFolderName, "exportFolder", t.setFolderDesc, t.setFolderPh);
        this.toggle(t.setEmbedName, "embedAttachments", t.setEmbedDesc);
        this.toggle(t.setOpenName, "openAfterExport", t.setOpenDesc);
        this.toggle(t.setSaveFrontmatterName, "saveMetadataToFrontmatter", t.setSaveFrontmatterDesc);
        this.dropdown(t.setChapterHeadingName, "chapterHeadingLevel", [1, 2, 3, 4, 5, 6].map((n) => [String(n), `H${n}`]), { desc: t.setChapterHeadingDesc });
        this.addGuidesSection(containerEl);
        this.addSupportSection(containerEl, lang === "fa");
      }
      renderHero(container) {
        const t = this.t;
        const hero = container.createDiv({ cls: "nora-settings-hero" });
        hero.createDiv({ cls: "nora-logo", text: t.logoChar, attr: { "aria-hidden": "true" } });
        const titles = hero.createDiv({ cls: "nora-head-titles" });
        const name = titles.createDiv({ cls: "nora-settings-name" });
        name.createSpan({ text: "Nora HTML Exporter" });
        name.createSpan({ cls: "nora-badge", text: `v${this.plugin.manifest.version}`, attr: { dir: "ltr" } });
        titles.createEl("p", { text: t.settingsTagline });
        const actions = hero.createDiv({ cls: "nora-head-actions" });
        button(actions, { label: t.userGuide, iconName: "book-open", cls: "is-chip", onClick: () => void this.plugin.openPluginGuide(this.lang) });
        button(actions, { label: t.changelogButton, iconName: "sparkles", cls: "is-chip", onClick: () => new NoraChangelogModal(this.app, this.lang, this.plugin).open() });
      }
      async useTheme(path) {
        this.plugin.settings.customCssPath = path;
        await this.save(true);
        if (!this.themeCard) return;
        this.renderThemeCard();
        await this.populateSnippets();
      }
      openGallery(file) {
        new NoraSnippetBrowserModal(this.app, this.plugin, (path) => this.useTheme(path), file).open();
      }
      renderThemeCard() {
        const t = this.t;
        const card = this.themeCard;
        const settings = this.plugin.settings;
        card.empty();
        const activeFile = settings.customCssPath ? settings.customCssPath.split("/").pop() : "";
        const active = BUILTIN_THEMES.find((theme) => theme.file === activeFile);
        const head = card.createDiv({ cls: "nora-theme-hero-head" });
        themeThumb(head, themeLook(active ? active.css : "").light);
        const titles = head.createDiv({ cls: "nora-theme-hero-text" });
        titles.createDiv({ cls: "nora-theme-hero-title", text: t.setRemoteSnippetsName });
        titles.createDiv({ cls: "nora-theme-hero-desc", text: t.setRemoteSnippetsDesc });
        const name = activeThemeName(settings, this.lang, t);
        titles.createDiv({ cls: "nora-theme-hero-current", text: name ? t.themeCardActive(name) : t.themeCardNone });
        button(head, { label: t.setRemoteSnippetsBrowse, iconName: "palette", cls: "primary", onClick: () => this.openGallery() });
        const strip = card.createDiv({ cls: "nora-theme-strip" });
        for (const theme of BUILTIN_THEMES) {
          const info = themeInfo(theme.file, this.lang);
          const isActive = settings.customCssPath === snippetPath(this.app, theme.file);
          const item = strip.createEl("button", {
            cls: `nora-theme-mini${isActive ? " is-active" : ""}`,
            attr: { type: "button", "aria-label": info.name, "aria-pressed": String(isActive) }
          });
          themeThumb(item, themeLook(theme.css).light);
          item.createSpan({ text: info.name });
          item.addEventListener("click", () => this.openGallery(theme.file));
        }
      }
      async populateSnippets() {
        const dd = this.cssDropdown;
        if (!dd) return;
        const current = this.plugin.settings.customCssPath || "";
        const snippets = await listVaultCssSnippets(this.app);
        dd.selectEl.empty();
        dd.addOption("", this.t.setCustomCssNone);
        for (const item of snippets) dd.addOption(item.path, item.label);
        if (current && !snippets.some((item) => item.path === current)) dd.addOption(current, `⚠️ ${current}`);
        dd.setValue(current);
      }
      renderCssSettings() {
        const t = this.t;
        const settings = this.plugin.settings;
        new Setting(this.containerEl).setName(t.setCustomCssFileName).setDesc(t.setCustomCssFileDesc).addDropdown((dd) => {
          this.cssDropdown = dd;
          const current = settings.customCssPath || "";
          dd.addOption("", t.setCustomCssNone);
          if (current) dd.addOption(current, current);
          dd.setValue(current);
          dd.onChange(async (val) => {
            settings.customCssPath = val;
            await this.save(true);
            this.renderThemeCard();
          });
        }).addExtraButton((btn) => btn.setIcon("refresh-cw").setTooltip(t.setCustomCssRefresh).onClick(() => {
          void this.populateSnippets();
        }));
        void this.populateSnippets();
        new Setting(this.containerEl).setName(t.setCustomCssName).setDesc(t.setCustomCssDesc).setClass("nora-css-setting").addTextArea((area) => {
          area.setPlaceholder(t.setCustomCssPh).setValue(settings.customCss || "").onChange(async (val) => {
            settings.customCss = val;
            await this.save(false);
            this.refreshPreviewsSoon();
          });
          area.inputEl.rows = 7;
          area.inputEl.dir = "ltr";
          area.inputEl.spellcheck = false;
        });
      }
      addGuidesSection(container) {
        const t = this.t;
        const root = container.createDiv({ cls: "nora-guides" });
        root.createEl("h3", { cls: "nora-guides-heading", text: t.guideHeading });
        root.createEl("p", { cls: "nora-guides-desc", text: t.guideIntro });
        const actions = root.createDiv({ cls: "nora-guide-actions" });
        const guides = [
          { label: t.guideFa, lang: "fa" },
          { label: t.guideEn, lang: "en" }
        ];
        for (const guide of guides) {
          button(actions, {
            label: guide.label,
            iconName: "book-open",
            cls: guide.lang === this.lang ? "primary" : "",
            onClick: () => {
              void this.plugin.openPluginGuide(guide.lang);
            }
          });
        }
      }
      addSupportSection(container, fa) {
        const t = I18N[fa ? "fa" : "en"];
        const root = container.createDiv({ cls: "nora-support" });
        root.setAttribute("dir", fa ? "rtl" : "ltr");
        root.createEl("h3", { cls: "nora-support-heading", text: t.supportHeading });
        root.createEl("p", { cls: "nora-support-intro", text: t.supportIntro });
        const grid = root.createDiv({ cls: "nora-channel-grid" });
        const channels = [
          ["bale", fa ? "بله" : "Bale", "https://ble.ir/obsidiantut"],
          ["telegram", fa ? "تلگرام" : "Telegram", "https://t.me/obsidiantut"],
          ["youtube", fa ? "یوتیوب" : "YouTube", "https://youtube.com/@obsidiantut"]
        ];
        for (const [type, name, url] of channels) {
          const card = grid.createEl("a", { cls: "nora-channel" });
          card.href = url;
          card.setAttribute("target", "_blank");
          card.setAttribute("rel", "noopener noreferrer");
          card.setAttribute("aria-label", (fa ? "عضویت در کانال " : "Join our ") + name);
          const logoSpan = card.createSpan({ cls: "nora-channel-logo" });
          noraSupportLogo(logoSpan, type);
          card.createSpan({ cls: "nora-channel-name", text: name });
          card.createSpan({ cls: "nora-channel-handle", text: "@obsidiantut" });
          card.createSpan({ cls: "nora-channel-join", text: t.supportJoin });
        }
        const donation = root.createDiv({ cls: "nora-donation" });
        const donationIcon = donation.createDiv({ cls: "nora-donation-icon" });
        noraSupportLogo(donationIcon, "heart");
        const copy = donation.createDiv({ cls: "nora-donation-copy" });
        copy.createEl("h4", { cls: "nora-donation-title", text: t.supportDonationTitle });
        copy.createEl("p", { cls: "nora-donation-desc", text: t.supportDonationDesc });
        const link = donation.createEl("a", { cls: "nora-donation-button", text: t.supportDonate });
        link.href = this.plugin.manifest.fundingUrl || "https://reymit.ir/singhaf9270";
        link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener noreferrer");
      }
    };
    module2.exports = { NoraSettingTab };
  }
});

// src/plugin.js
var require_plugin = __commonJS({
  "src/plugin.js"(exports2, module2) {
    "use strict";
    var { Plugin, Notice, TFile, TFolder, normalizePath } = require("obsidian");
    var { VIEW_TYPE_NORA_PREVIEW, VIEW_TYPE_NORA_GUIDE, DEFAULT_SETTINGS } = require_constants();
    var { resolveUiLang, fmtNum } = require_language();
    var { safeFileName, parseMultiList, stripFrontmatter, normPath } = require_text();
    var { resolveAttachmentsMap } = require_resolve();
    var { renderMermaidBlocksMap } = require_mermaid();
    var { renderMathBlocksMap } = require_math();
    var { resolveCustomCss } = require_custom_css();
    var { buildStandaloneHtml } = require_build_html();
    var { extractNoteMetadata } = require_frontmatter();
    var { NoraExportModal } = require_export_modal();
    var { NoraFolderExportModal } = require_folder_export_modal();
    var { NoraPreviewView } = require_preview_view();
    var { NoraGuideView } = require_guide_view();
    var { NoraChangelogModal } = require_changelog_modal();
    var { NoraSettingTab } = require_settings_tab();
    var { I18N } = require_i18n();
    var { fetchFirstText } = require_net();
    var { stripHiddenSyntax, namespaceFootnotes, closeOpenFences } = require_preprocess();
    var NoraHtmlExporterPlugin = class extends Plugin {
      getUiLang() {
        return resolveUiLang(this.settings ? this.settings.uiLanguage : "fa");
      }
      async toggleUiLanguage() {
        const current = this.getUiLang();
        this.settings.uiLanguage = current === "fa" ? "en" : "fa";
        await this.saveSettings();
        this.refreshOpenPreviews();
      }
      refreshOpenPreviews() {
        this.app.workspace.getLeavesOfType(VIEW_TYPE_NORA_PREVIEW).forEach((leaf) => {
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
          if (!isFreshInstall) {
            this.app.workspace.onLayoutReady(() => {
              new Notice(I18N[this.getUiLang()].changelogUpdated, 7e3);
              new NoraChangelogModal(this.app, this.getUiLang(), this).open();
            });
          }
          this.settings.lastSeenVersion = currentVersion;
          await this.saveSettings();
        }
        const t = I18N[this.getUiLang()];
        this.registerView(
          VIEW_TYPE_NORA_PREVIEW,
          (leaf) => new NoraPreviewView(leaf, this)
        );
        this.registerView(
          VIEW_TYPE_NORA_GUIDE,
          (leaf) => new NoraGuideView(leaf, this)
        );
        this.addRibbonIcon("book-open", t.ribbonTooltip, () => {
          const file = this.app.workspace.getActiveFile();
          if (!file || file.extension !== "md") {
            new Notice(I18N[this.getUiLang()].noticeOpenMdFirst);
            return;
          }
          new NoraExportModal(this.app, this, file).open();
        });
        this.addCommand({
          id: "nora-export-modal",
          name: `${I18N.en.cmdExportModal} | ${I18N.fa.cmdExportModal}`,
          checkCallback: (checking) => {
            const file = this.app.workspace.getActiveFile();
            if (file && file.extension === "md") {
              if (!checking) new NoraExportModal(this.app, this, file).open();
              return true;
            }
            return false;
          }
        });
        this.addCommand({
          id: "nora-quick-export",
          name: `${I18N.en.cmdQuickExport} | ${I18N.fa.cmdQuickExport}`,
          checkCallback: (checking) => {
            const file = this.app.workspace.getActiveFile();
            if (file && file.extension === "md") {
              if (!checking) {
                const uiLang = this.getUiLang();
                const meta = extractNoteMetadata(this.app, file, this.settings, uiLang);
                this.exportNote(file, { ...this.settings, ...meta }, { mode: "vault" });
              }
              return true;
            }
            return false;
          }
        });
        this.addCommand({
          id: "nora-open-live-preview",
          name: `${I18N.en.cmdLivePreview} | ${I18N.fa.cmdLivePreview}`,
          callback: () => {
            const file = this.app.workspace.getActiveFile();
            this.activatePreviewView(file && file.extension === "md" ? file : null);
          }
        });
        this.addCommand({
          id: "nora-batch-folder-export",
          name: `${I18N.en.cmdFolderExport} | ${I18N.fa.cmdFolderExport}`,
          callback: () => {
            const active = this.app.workspace.getActiveFile();
            const initialFolder = active && active.parent ? active.parent : this.app.vault.getRoot();
            new NoraFolderExportModal(this.app, this, initialFolder).open();
          }
        });
        this.registerEvent(
          this.app.workspace.on("file-menu", (menu, file) => {
            const curT = I18N[this.getUiLang()];
            if (file instanceof TFile && file.extension === "md") {
              menu.addItem((item) => {
                item.setTitle(curT.menuExport).setIcon("book-open").onClick(() => new NoraExportModal(this.app, this, file).open());
              });
              menu.addItem((item) => {
                item.setTitle(curT.menuPreview).setIcon("eye").onClick(() => this.activatePreviewView(file));
              });
            } else if (file instanceof TFolder) {
              menu.addItem((item) => {
                item.setTitle(curT.menuFolderExport).setIcon("folder-output").onClick(() => new NoraFolderExportModal(this.app, this, file).open());
              });
            }
          })
        );
        this.addSettingTab(new NoraSettingTab(this.app, this));
      }
      async openPluginGuide(language) {
        const isFa = language === "fa";
        const lang = isFa ? "fa" : "en";
        const fileName = isFa ? "Nora-User-Guide-fa.md" : "Nora-User-Guide-en.md";
        const pluginDir = this.manifest.dir || normalizePath(`${this.app.vault.configDir}/plugins/${this.manifest.id}`);
        const path = normalizePath(`${pluginDir}/${fileName}`);
        const url = isFa ? "https://raw.githubusercontent.com/singhaf9270/nora-html-exlplorer/main/Nora-HTML-Exporter-Guide-FA.md" : "https://raw.githubusercontent.com/singhaf9270/nora-html-exlplorer/main/Nora_HTML_Exporter_Complete_English_Guide.md";
        try {
          let content;
          try {
            content = await fetchFirstText([url, url.replace("https://raw.githubusercontent.com/singhaf9270/nora-html-exlplorer/main/", "https://cdn.jsdelivr.net/gh/singhaf9270/nora-html-exlplorer@main/")]);
            await this.app.vault.adapter.write(path, content);
          } catch (err) {
            if (!await this.app.vault.adapter.exists(path)) throw err;
            content = await this.app.vault.adapter.read(path);
          }
          const indexed = this.app.vault.getAbstractFileByPath(path);
          if (indexed instanceof TFile) {
            const leaf2 = this.app.workspace.getLeaf("tab");
            await leaf2.openFile(indexed);
            return;
          }
          let leaf = this.app.workspace.getLeavesOfType(VIEW_TYPE_NORA_GUIDE)[0];
          if (!leaf) {
            leaf = this.app.workspace.getLeaf("tab");
            await leaf.setViewState({ type: VIEW_TYPE_NORA_GUIDE, active: true });
          }
          this.app.workspace.revealLeaf(leaf);
          if (leaf.view instanceof NoraGuideView) {
            await leaf.view.setGuideContent(lang, content, path);
          }
        } catch (error) {
          console.error("Nora: opening user guide failed", error);
          new Notice(I18N[lang].guideDownloadFailedNotice, 8e3);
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
          leaf = workspace.getRightLeaf(false) || workspace.getLeaf("split");
          await leaf.setViewState({ type: VIEW_TYPE_NORA_PREVIEW, active: true });
        }
        workspace.revealLeaf(leaf);
        if (leaf.view instanceof NoraPreviewView) {
          leaf.view.setFileAndPrefs(file, prefs);
        }
      }
      async ensureFolderExists(folderPath) {
        const clean = normalizePath(String(folderPath || "").trim());
        if (!clean || clean === "/") return;
        const segments = clean.split("/").filter(Boolean);
        let current = "";
        for (const seg of segments) {
          current = current ? `${current}/${seg}` : seg;
          const exists = await this.app.vault.adapter.exists(current);
          if (!exists) {
            try {
              await this.app.vault.createFolder(current);
            } catch (e) {
            }
          }
        }
      }
      // Saves only the cover fields the user actually changed, so exporting never
      // copies the file name, tags or defaults into the note's properties.
      async saveMetadataToNoteFrontmatter(file, options) {
        if (!file || !this.app.fileManager || typeof this.app.fileManager.processFrontMatter !== "function") return;
        const base = extractNoteMetadata(this.app, file, this.settings, this.getUiLang());
        const changes = {};
        for (const key of ["title", "docType", "subtitle", "year", "description"]) {
          const value = String(options[key] || "").trim();
          if (value && value !== String(base[key] || "").trim()) changes[key] = value;
        }
        for (const key of ["author", "category"]) {
          const value = parseMultiList(options[key]);
          if (value.length && value.join("\n") !== parseMultiList(base[key]).join("\n")) {
            changes[key] = value.length === 1 ? value[0] : value;
          }
        }
        const exportName = safeFileName(options.fileName || "");
        if (exportName && base.fileName && exportName !== base.fileName) changes.exportName = exportName;
        if (!Object.keys(changes).length) return;
        try {
          await this.app.fileManager.processFrontMatter(file, (fm) => Object.assign(fm, changes));
        } catch (err) {
          console.warn("[Nora] Failed to save metadata to frontmatter:", err);
        }
      }
      async exportNote(file, options, { mode = "vault" } = {}) {
        const uiLang = this.getUiLang();
        const t = I18N[uiLang];
        try {
          const shouldSaveFm = options.saveMetadataToFrontmatter !== void 0 ? options.saveMetadataToFrontmatter : this.settings.saveMetadataToFrontmatter;
          if (shouldSaveFm) {
            await this.saveMetadataToNoteFrontmatter(file, options);
          }
          const md = await this.app.vault.read(file);
          const embed = options.embedAttachments !== void 0 ? options.embedAttachments : this.settings.embedAttachments;
          const attachmentsMap = await resolveAttachmentsMap(this.app, md, file, {
            forExport: true,
            embedAttachments: embed
          });
          const mermaidMap = await renderMermaidBlocksMap(md);
          const mathMap = await renderMathBlocksMap(md);
          const customStyle = await resolveCustomCss(this.app, this.settings);
          const html = buildStandaloneHtml(md, { ...options, uiLang, customCss: customStyle.css, customCssName: customStyle.name, forExport: true }, attachmentsMap, mermaidMap, mathMap);
          const outName = safeFileName(options.fileName || options.title || file.basename) + ".html";
          if (mode === "download") {
            const blob = new Blob([html], { type: "text/html;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = outName;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1500);
            new Notice(t.noticeDownloaded(outName));
            return true;
          }
          const folder = (options.exportFolder !== void 0 ? options.exportFolder : this.settings.exportFolder || "").trim();
          let targetDir = folder ? normalizePath(folder) : file.parent ? file.parent.path : "";
          if (targetDir && targetDir !== "/") {
            await this.ensureFolderExists(targetDir);
          }
          const targetPath = normalizePath(targetDir && targetDir !== "/" ? `${targetDir}/${outName}` : outName);
          await this.app.vault.adapter.write(targetPath, html);
          new Notice(t.noticeSaved(targetPath));
          const shouldOpen = options.openAfterExport !== void 0 ? options.openAfterExport : this.settings.openAfterExport;
          if (shouldOpen) {
            this.openFileInSystemBrowser(targetPath);
          }
          return true;
        } catch (err) {
          console.error("[Nora HTML Exporter] Export error:", err);
          new Notice(t.noticeError(err.message || err));
          return false;
        }
      }
      async exportMergedFolder(files, state, { folderPath = "/", onProgress = null } = {}) {
        if (!Array.isArray(files) || files.length === 0) {
          throw new Error("No Markdown files were selected.");
        }
        const uiLang = this.getUiLang();
        const t = I18N[uiLang];
        const combinedParts = [];
        const attachmentsMap = /* @__PURE__ */ new Map();
        for (let index = 0; index < files.length; index++) {
          const file = files[index];
          if (typeof onProgress === "function") onProgress(index + 1, files.length, file);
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
              const escKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
              cleanMarkdown = cleanMarkdown.replace(new RegExp(`(!?\\[\\[)(${escKey})([|#\\]])`, "gi"), `$1${value.relPath}$3`);
              cleanMarkdown = cleanMarkdown.replace(new RegExp(`(\\]\\()(${escKey})([)#\\s])`, "gi"), `$1${value.relPath}$3`);
            } else {
              attachmentsMap.set(key, value);
            }
          }
          combinedParts.push(`:::NORA_CHAPTER_START::${sectionTitle}:::

${cleanMarkdown}`);
        }
        const combinedMarkdown = combinedParts.join("\n\n");
        const folderLabel = folderPath === "/" ? "Vault" : folderPath.split("/").pop();
        const mermaidMap = await renderMermaidBlocksMap(combinedMarkdown);
        const mathMap = await renderMathBlocksMap(combinedMarkdown);
        const customStyle = await resolveCustomCss(this.app, this.settings);
        const finalTitle = (state.title || "").trim() || folderLabel || "Nora Collection";
        const finalDocType = (state.docType || "").trim() || (uiLang === "fa" ? "مجموعه یادداشت‌ها" : "Note Collection");
        const finalDescription = (state.description || "").trim() || (uiLang === "fa" ? `مجموعه‌ای شامل ${fmtNum(files.length, "fa")} یادداشت از پوشه ${folderPath}` : `A collection of ${files.length} notes from ${folderPath}`);
        const finalFileName = safeFileName((state.fileName || "").trim() || (folderLabel || "Nora-Collection") + "-Complete");
        const html = buildStandaloneHtml(combinedMarkdown, {
          customCss: customStyle.css,
          customCssName: customStyle.name,
          title: finalTitle,
          fileName: finalFileName,
          docType: finalDocType,
          author: (state.author || "").trim(),
          subtitle: (state.subtitle || "").trim(),
          category: (state.category || "").trim(),
          year: (state.year || "").trim(),
          description: finalDescription,
          theme: state.theme,
          palette: state.palette,
          coverStyle: state.coverStyle,
          direction: state.direction,
          fontFamily: state.fontFamily || this.settings.fontFamily || "Vazirmatn",
          fontSize: state.fontSize,
          width: state.width,
          readingMode: state.readingMode || this.settings.readingMode || "paginated",
          readerLanguage: state.readerLanguage,
          chapterHeadingLevel: this.settings.chapterHeadingLevel || "1",
          splitMarkedChaptersOnly: true,
          uiLang,
          forExport: true
        }, attachmentsMap, mermaidMap, mathMap);
        const baseExport = (state.exportFolder !== void 0 ? state.exportFolder : this.settings.exportFolder || "Nora Exports").trim() || "Nora Exports";
        const folderName = folderPath === "/" ? "Vault-Root" : safeFileName(folderLabel);
        const targetDir = normalizePath(`${baseExport}/${folderName}`);
        await this.ensureFolderExists(targetDir);
        const outName = finalFileName + ".html";
        const targetPath = normalizePath(`${targetDir}/${outName}`);
        await this.app.vault.adapter.write(targetPath, html);
        new Notice(t.mergedExportDone(outName, fmtNum(files.length, uiLang), targetPath), 7e3);
        if (state.openFolderAfter) this.openFileInSystemBrowser(targetPath);
        return targetPath;
      }
      openFileInSystemBrowser(vaultRelativePath) {
        try {
          const adapter = this.app.vault.adapter;
          if (typeof adapter.getBasePath === "function") {
            const pathMod = window.require("path");
            const electron = window.require("electron");
            const fullPath = pathMod.join(adapter.getBasePath(), vaultRelativePath);
            if (electron && electron.shell && typeof electron.shell.openPath === "function") {
              electron.shell.openPath(fullPath);
            }
          }
        } catch (e) {
        }
      }
    };
    module2.exports = NoraHtmlExporterPlugin;
  }
});

// src/main.js
module.exports = require_plugin();
