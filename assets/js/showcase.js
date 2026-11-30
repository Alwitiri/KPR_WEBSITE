/* Scroll-driven showcase: each 100vh of scroll brings the next category.
   Background colour, product disc, copy and price all interpolate with scroll. */
(function () {
  const K = window.KPR, U = window.KPRUI;
  // Chapters come from Admin > Website Content (KPR.content.showcase).
  const CH = (K.content.showcase || []).filter((c) => c && c.word);
  const thumb = (url) => url.includes('images.unsplash.com') ? url.replace(/w=\d+/, 'w=160').replace(/h=\d+/, 'h=160') : url;

  const root = document.getElementById('showcase');
  if (!root) return;
  if (!CH.length) { root.remove(); return; }
  document.documentElement.classList.add('has-showcase');
  const n = CH.length; root.style.setProperty('--n', n);
  const safe = (h) => /^#[0-9a-f]{6}$/i.test(h) ? h : '#141416';
  const pad = (x) => String(x).padStart(2, '0');
  const priceOf = (c) => { const p = K.product(c.pid); return p ? { now: K.priceOf(p), was: p.sale && p.sale < p.price ? p.price : 0, stock: p.stock } : { now: 0, was: 0, stock: 0 }; };

  root.innerHTML = `${CH.map((_, i) => `<div class="sc-snap" style="top:${i * 100}vh"></div>`).join('')}
  <div class="sc-stage" id="scStage">
    <div class="sc-grain"></div>
    <div class="sc-ghost">${CH.map((c) => `<span>${K.esc(c.word)}</span>`).join('')}</div>
    <div class="sc-items">${CH.map((c, i) => `<div class="sc-item"><div class="sc-disc"><img src="${K.IMG(c.img)}" alt="${K.esc(c.word)} at KPR Pitshop N Sportz" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}></div>
      <svg class="sc-ring" viewBox="0 0 400 400" aria-hidden="true"><defs><path id="ring${i}" d="M200,200 m-186,0 a186,186 0 1,1 372,0 a186,186 0 1,1 -372,0"/></defs><text><textPath href="#ring${i}">KPR Pitshop N Sportz • ${K.esc(c.word)} • Ride Smart • Ride KPR • Ooty •</textPath></text></svg>
      <span class="sc-tag">${K.esc(c.tag)}</span></div>`).join('')}</div>
    <div class="sc-copies">${CH.map((c, i) => { const p = priceOf(c); return `<div class="sc-copy">
      <span class="num">${pad(i + 1)} — ${K.esc(c.word)}</span>
      <h2>${K.esc(c.l1)}<em>${K.esc(c.l2)}</em></h2>
      <p>${K.esc(c.text)}</p>
      <div class="sc-mprice">from ${K.inr(p.now)}${p.was ? `<s>${K.inr(p.was)}</s>` : ''}</div>
      <div class="row"><a class="sc-btn white" href="shop.html?cat=${c.cat}">Shop ${K.esc(c.word)} ${U.I.arrow}</a><a class="sc-btn line" href="product.html?id=${c.pid}">View product</a></div></div>`; }).join('')}</div>
    <div class="sc-sides">${CH.map((c) => { const p = priceOf(c); return `<div class="sc-side"><small>Starting at</small><div class="pr">${K.inr(p.now)}</div>${p.was ? `<s>${K.inr(p.was)}</s>` : ''}
      <div class="sc-sw">${(c.sw || []).filter((x) => /^#[0-9a-f]{3,6}$/i.test(x)).map((s) => `<i style="background:${s}"></i>`).join('')}</div>
      <button class="cart" data-add="${c.pid}" aria-label="Add to cart" ${p.stock > 0 ? '' : 'disabled'}>${U.I.cart}</button></div>`; }).join('')}</div>
    <div class="sc-bottom"><div class="wrap">
      <div class="sc-nav"><button class="sc-arrow" id="scPrev" aria-label="Previous category">${U.I.left}</button><button class="sc-arrow" id="scNext" aria-label="Next category">${U.I.right}</button>
        <span class="sc-count"><b id="scNum">01</b> / ${pad(n)}</span><span class="sc-bar"><i id="scBar"></i></span></div>
      <div class="sc-hint"><span></span>Scroll</div>
      <a class="sc-next" id="scNextCard" href="#"><span><small id="scNextLbl">Up next</small><b id="scNextName"></b></span><img id="scNextImg" alt=""></a>
    </div></div>
  </div>`;

  const $$ = (s) => [...root.querySelectorAll(s)];
  const items = $$('.sc-item'), copies = $$('.sc-copy'), sides = $$('.sc-side'), ghosts = $$('.sc-ghost span'), rings = $$('.sc-ring');
  const stage = document.getElementById('scStage');
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const cols = CH.map((c) => hex(safe(c.bg)));
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const mobile = () => innerWidth <= 900;
  let cur = -1, ticking = false;

  const goTo = (i) => { i = (i + n) % n; scrollTo({ top: root.offsetTop + i * innerHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  document.getElementById('scPrev').onclick = () => goTo(Math.round(progress()) - 1);
  document.getElementById('scNext').onclick = () => goTo(Math.round(progress()) + 1);
  document.getElementById('scNextCard').onclick = (e) => { e.preventDefault(); const r = Math.round(progress()); r >= n - 1 ? scrollTo({ top: root.offsetTop + root.offsetHeight - innerHeight / 2, behavior: 'smooth' }) : goTo(r + 1); };

  function progress() { return clamp(-root.getBoundingClientRect().top / innerHeight, 0, n - 1); }

  function frame() {
    ticking = false;
    const f = progress(), m = mobile();
    const a = Math.floor(f), b = Math.min(n - 1, a + 1), t = f - a;
    const ease = t * t * (3 - 2 * t);
    const c = cols[a].map((v, k) => Math.round(v + (cols[b][k] - v) * ease));
    stage.style.setProperty('--sc-bg', `rgb(${c})`);

    CH.forEach((_, i) => {
      const d = i - f, ad = Math.abs(d);
      const show = clamp(1 - ad * 1.35);
      items[i].style.opacity = show;
      items[i].style.transform = `translate(-50%,-50%) translateY(${d * (m ? 38 : 60)}vh) scale(${1 - Math.min(ad, 1) * 0.3}) rotate(${d * -14}deg)`;
      rings[i].style.transform = `rotate(${f * 80}deg)`;
      copies[i].style.opacity = clamp(1 - ad * 2.2);
      copies[i].style.transform = `translateY(${d * 90}px)`;
      copies[i].style.pointerEvents = sides[i].style.pointerEvents = ad < 0.4 ? 'auto' : 'none';
      copies[i].style.visibility = sides[i].style.visibility = ad < 0.55 ? 'visible' : 'hidden';
      sides[i].style.opacity = clamp(1 - ad * 2.4);
      sides[i].style.transform = `translateY(${d * 70}px)`;
      ghosts[i].style.opacity = clamp(1 - ad * 1.6);
      ghosts[i].style.transform = `translateX(${d * -30}vw)`;
    });
    document.getElementById('scBar').style.width = (f / (n - 1)) * 100 + '%';
    const r = Math.round(f);
    if (r !== cur) {
      cur = r;
      document.getElementById('scNum').textContent = pad(r + 1);
      const nx = CH[r + 1];
      document.getElementById('scNextLbl').textContent = nx ? 'Up next' : 'Keep scrolling';
      document.getElementById('scNextName').textContent = nx ? nx.word : 'Explore the shop';
      document.getElementById('scNextImg').src = nx ? thumb(K.IMG(nx.img)) : K.IMG('store.jpg');
    }
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  addEventListener('keydown', (e) => {
    const f = progress(); if (f <= 0 && root.getBoundingClientRect().top > 0) return; if (root.getBoundingClientRect().bottom < innerHeight) return;
    if (e.target.closest('input,textarea,select')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(Math.round(f) + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(Math.round(f) - 1); }
  });
  frame();

  /* Pinned horizontal category scroller */
  const hs = document.getElementById('hscroll');
  if (hs) {
    const track = hs.querySelector('.hs-track');
    const size = () => { const extra = Math.max(0, track.scrollWidth - innerWidth + 48); hs.style.height = `calc(100vh + ${extra}px)`; hs.dataset.extra = extra; };
    const move = () => { const extra = +hs.dataset.extra || 0, top = -hs.getBoundingClientRect().top; track.style.transform = `translateX(${-clamp(top, 0, extra)}px)`; };
    const both = () => { size(); move(); };
    both();
    addEventListener('DOMContentLoaded', both);
    addEventListener('load', both);
    addEventListener('resize', both);
    addEventListener('scroll', move, { passive: true });
  }
})();
