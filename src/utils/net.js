'use strict';

const { requestUrl } = require('obsidian');

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('timeout')), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

// requestUrl with a timeout and a `status` on the thrown error, so callers can tell
// "rate limited" apart from "offline".
async function request(url, { headers, timeout = 8000 } = {}) {
  const res = await withTimeout(requestUrl({ url, method: 'GET', headers, throw: false }), timeout);
  if (res.status < 200 || res.status >= 300) {
    const err = new Error(`HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res;
}

// Try each URL in order and return the first non-empty body.
async function fetchFirstText(urls, options) {
  let lastError = new Error('empty response');
  for (const url of urls) {
    try {
      const text = String((await request(url, options)).text || '');
      if (text.trim()) return text;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

module.exports = { request, fetchFirstText };
