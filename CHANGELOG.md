# Changelog

## 1.3.6

### Fixes
- Community Plugins manifest description no longer includes the product name, so the community listing review passes.

## 1.3.5

### Theme gallery
- Redesigned gallery: the preview is now the real exported reader, with cover/page, light/dark, RTL/LTR, and desktop/mobile views.
- Theme cards show each theme's real colors, plus installed, active, and update badges.
- The built-in themes are bundled with the plugin, so the gallery works offline and when GitHub rate-limits requests (previously the list stayed empty).
- GitHub is still checked for new or updated themes, with a plain-file fallback (`Snippets/index.json`).
- Installed theme files are never overwritten without confirmation.

### Interface
- Reorganized settings tab with sections and a theme picker card.
- Redesigned export and folder-export windows: visual palette and cover pickers, switches, drag-to-reorder, and a sticky action bar.
- The exported reader uses styled dialogs and messages instead of browser pop-ups.

### Fixes
- Re-exporting a note no longer shows its old text because of saved highlights (highlights are now anchored to the text; existing ones are converted).
- Printing in book mode now includes the whole text.
- `%%comments%%`, HTML comments, and block IDs are no longer exported.
- Nested lists, `~~~` code fences, table alignment, `<br>` in tables, and emphasis around `*`/`_` render correctly.
- Footnotes no longer collide between notes in folder exports.
- Links to other notes no longer embed those notes in the export; `#heading` links work inside the book.
- Raw SVG from notes can no longer run scripts.
- Quick export keeps the note's `docType`; exporting only writes properties you actually changed.
- First install no longer shows an "updated" popup; the guide refreshes after updates; guide table-of-contents links work.
- The rebuilt `main.js` in the repository matches the source again.
- Restored the Community Plugins manifest description so the community listing review passes.

## 1.3.4

### Maintenance and compatibility
- Fixed the Community Plugins manifest validation error by removing the redundant product name from the plugin description.
- Removed an unsupported text-justification declaration from the Editorial Minimal reader theme while preserving justified paragraph alignment.
- Added GitHub artifact attestations for the release assets so their build provenance can be verified.
- Updated the release workflow permissions required to generate provenance attestations.
- Kept the configured project support link unchanged.

## 1.3.3

This release combines the improvements introduced during the 1.3.2 and 1.3.3 development cycle.

### Reader and export experience
- Export a single Obsidian note as a standalone HTML book with a customizable cover and reading appearance.
- Export an entire folder and its optional subfolders as one merged HTML book, with each note becoming a chapter.
- Choose the heading level used to identify chapters in merged folder exports.
- Embed local Vault images and supported attachments so exported books can be read offline.
- Preview notes inside Obsidian before exporting and use saved defaults for quick export.
- Customize the reader with light and dark themes, color palettes, cover styles, text direction, font size, and page width.
- Use the reader's table of contents, search, bookmarks, highlights, annotations, footnotes, and print/PDF support.
- Keep the plugin interface and exported reader in Persian or English, with RTL/LTR layout support.

### New in the 1.3.3 reader
- Added a floating, e-book-style control bar to distraction-free reading mode.
- Added quick access to the table of contents and typography/reader settings while staying in focus mode.
- Added a direct control to leave focus mode and return to the regular reading layout.
- Controls appear when the reader is tapped or clicked and fade away after a short period to keep the page uncluttered.
- Reworked the remote theme gallery with a clearer theme list and a larger preview area.
- Added a more realistic sample-book preview in Persian and English, including headings, paragraphs, quotations, and lists.
- Improved the theme gallery's responsive layout for smaller screens.

### Engineering and maintenance
- Reorganized the plugin into focused source modules for attachments, Markdown rendering, metadata, reader generation, interface components, translations, and shared utilities.
- Added automated lint and build checks through GitHub Actions.
- Added a GitHub Actions release workflow to build and publish plugin release assets.
- Improved the release workflow to support the repository's numeric version tags and to handle manual release runs more reliably.

### Compatibility
- Minimum supported Obsidian version: 1.4.0.
- Supports Obsidian desktop and mobile.


## Nora HTML Exporter 1.3.7

### 🎨 CSS compatibility and cleanup
- Removed CSS mask declarations and replaced the mobile footer's `display: contents` layout with a flexible layout.
- Replaced the gallery status spacing declarations with the standard `gap` property.
- Removed all `!important` declarations from the six bundled reader themes and increased selector specificity to preserve their intended appearance.
- Synchronized the plugin version across `package.json` and `manifest.json`.

### تغییرات نسخه ۱.۳.۷
- رفع هشدارهای سازگاری CSS در رابط افزونه.
- جایگزینی چیدمان ناسازگار نوار پایینی در موبایل و اصلاح فاصله‌گذاری گالری.
- حذف تمام `!important`ها از شش قالب نورا با حفظ اولویت و ظاهر استایل‌ها.
- هماهنگ‌سازی شماره نسخه در فایل‌های پروژه.
