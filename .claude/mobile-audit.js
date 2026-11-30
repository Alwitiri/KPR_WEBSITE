// Mobile audit snippet (dev tool, run in the browser console): reports layout problems at the current viewport width.
(() => {
  const W = Math.min(innerWidth, screen.width), out = { page: location.pathname + location.search + location.hash, width: W, pageWidth: document.documentElement.scrollWidth };
  out.viewportMeta = !!document.querySelector('meta[name=viewport][content*="width=device-width"]');
  out.pageScrollsSideways = document.documentElement.scrollWidth > W + 1 || innerWidth > W + 1;
  const visible = (el) => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity !== 0; };
  const clipped = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o !== 'visible') return true; } return false; };
  const desc = (el) => (el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '')).slice(0, 60);
  out.spillsOffScreen = [...document.body.querySelectorAll('*')].filter((el) => { if (!visible(el) || clipped(el)) return false; const r = el.getBoundingClientRect(); return r.right > W + 2 || r.left < -2; }).slice(0, 8).map((el) => desc(el) + ' [' + Math.round(el.getBoundingClientRect().left) + '→' + Math.round(el.getBoundingClientRect().right) + ']');
  out.smallTapTargets = [...document.querySelectorAll('a,button,input:not([type=hidden]),select,textarea,summary')].filter((el) => { if (!visible(el)) return false; const r = el.getBoundingClientRect(); const t = el.closest('label') ? el.closest('label').getBoundingClientRect() : r; return Math.max(r.height, t.height) < 32 || Math.max(r.width, t.width) < 32; }).slice(0, 10).map((el) => { const r = el.getBoundingClientRect(); return desc(el) + ' "' + (el.textContent || el.value || el.getAttribute('aria-label') || '').trim().slice(0, 20) + '" ' + Math.round(r.width) + 'x' + Math.round(r.height); });
  out.tinyText = [...new Set([...document.body.querySelectorAll('*')].filter((el) => visible(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(el).fontSize) < 11.5).map((el) => desc(el) + ' ' + getComputedStyle(el).fontSize))].slice(0, 8);
  out.inputsUnder16px = [...document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=color]):not([type=file]),select,textarea')].filter((el) => visible(el) && parseFloat(getComputedStyle(el).fontSize) < 16).length;
  return out;
})()
