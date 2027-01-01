'use strict';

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

module.exports = { buildReaderCss };
