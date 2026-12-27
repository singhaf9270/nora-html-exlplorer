'use strict';

/* ===== SVG channel logos — exact artwork from HormuzHabit ===== */
const NORA_SVG_NS = 'http://www.w3.org/2000/svg';
function noraSupportLogo(parent, type) {
  const doc = parent.ownerDocument || document;
  const svg = doc.createElementNS(NORA_SVG_NS, 'svg');
  svg.setAttribute('viewBox', type === 'bale' ? '0 0 64 64' : '0 0 24 24');
  svg.setAttribute('width', '28'); svg.setAttribute('height', '28'); svg.setAttribute('aria-hidden', 'true');
  function shape(tag, attrs) {
    const node = doc.createElementNS(NORA_SVG_NS, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    svg.appendChild(node);
  }
  if (type === 'bale') {
    shape('circle', { cx: '32', cy: '32', r: '30', fill: '#22A06B' });
    shape('path', { d: 'M20 33 L28 41 L46 23', fill: 'none', stroke: '#fff', 'stroke-width': '6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  } else if (type === 'telegram') {
    shape('path', { fill: '#229ED9', d: 'M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z' });
  } else if (type === 'youtube') {
    shape('path', { fill: '#FF0000', d: 'M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8z' });
    shape('path', { fill: '#fff', d: 'M9.6 8.4v7.2l6.2-3.6z' });
  } else if (type === 'heart') {
    shape('path', { d: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linejoin': 'round' });
  }
  parent.appendChild(svg);
  return svg;
}

module.exports = { NORA_SVG_NS, noraSupportLogo };
