'use strict';

/* Markdown pre-processing shared by every scanner: code fences, hidden
   Obsidian syntax (%%comments%%, ^block-ids) and per-note footnote names. */

function fenceOpen(line) {
  const match = String(line).trim().match(/^(`{3,}|~{3,})(.*)$/);
  if (!match || (match[1][0] === '`' && match[2].includes('`'))) return null;
  return { char: match[1][0], len: match[1].length, info: match[2].trim() };
}

function isFenceClose(line, fence) {
  const t = String(line).trim();
  return t.length >= fence.len && t === fence.char.repeat(t.length);
}

const toLines = md => String(md || '').replace(/\r\n?/g, '\n').split('\n');

// Removes what Obsidian never shows in reading view. Code is left untouched.
function stripHiddenSyntax(md) {
  const out = [];
  let fence = null;
  let closer = ''; // '%%' or '-->' while inside a comment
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
    let kept = '';
    let changed = Boolean(closer);
    for (let i = 0; i < line.length;) {
      if (closer) {
        const end = line.indexOf(closer, i);
        if (end === -1) break;
        i = end + closer.length;
        closer = '';
      } else if (line[i] === '`') {
        const run = line.slice(i).match(/^`+/)[0];
        const end = line.indexOf(run, i + run.length);
        const stop = end === -1 ? i + run.length : end + run.length;
        kept += line.slice(i, stop);
        i = stop;
      } else if (line.startsWith('%%', i) || line.startsWith('<!--', i)) {
        closer = line[i] === '%' ? '%%' : '-->';
        i += closer === '%%' ? 2 : 4;
        changed = true;
      } else {
        const size = line[i] === '\\' ? 2 : 1;
        kept += line.slice(i, i + size);
        i += size;
      }
    }
    const withoutId = kept.replace(/(^|\s)\^[A-Za-z0-9-]+\s*$/, '');
    if (withoutId !== kept) changed = true;
    if (!changed) out.push(line);
    else if (withoutId.trim()) out.push(withoutId.replace(/\s+$/, ''));
  }
  return out.join('\n');
}

// Footnote names are per note; merged exports must not let [^1] collide.
function namespaceFootnotes(md, prefix) {
  let fence = null;
  return toLines(md).map(line => {
    if (fence) {
      if (isFenceClose(line, fence)) fence = null;
      return line;
    }
    fence = fenceOpen(line);
    if (fence) return line;
    return line.replace(/(`+)[\s\S]*?\1|\[\^([^\]\s]+)\]/g, (match, tick, key) => (key ? `[^${prefix}-${key}]` : match));
  }).join('\n');
}

// An unclosed code block would otherwise swallow every following note.
function closeOpenFences(md) {
  let fence = null;
  for (const line of toLines(md)) {
    if (!fence) fence = fenceOpen(line);
    else if (isFenceClose(line, fence)) fence = null;
  }
  return fence ? `${md}\n${fence.char.repeat(fence.len)}` : md;
}

module.exports = { fenceOpen, isFenceClose, stripHiddenSyntax, namespaceFootnotes, closeOpenFences };
