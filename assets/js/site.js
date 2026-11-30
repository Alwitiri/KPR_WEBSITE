/* KPR storefront: shared header/footer, product cards, cart, small UI helpers */
(function () {
  const K = window.KPR;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const I = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L20 8H6.2"/><circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 6-6 6 6 6"/></svg>',
    right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 6 6 6-6 6"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    helmet: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 19a12 12 0 0 1 24-2v5a2 2 0 0 1-2 2H11a7 7 0 0 1-7-5z"/><path d="M15 13h12M15 13l-2 6h15"/></svg>',
    wrench: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 4a7 7 0 0 0-6.6 9.4L4.5 22.3a2.5 2.5 0 0 0 3.5 3.5l8.9-8.9A7 7 0 0 0 26 10.5l-4 4-3.5-1-1-3.5 4-4A7 7 0 0 0 20 4z"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/></svg>',
    store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 9h16l-1.5-5h-13zM5 9v11h14V9M9 20v-6h6v6"/></svg>',
    users: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="11" r="4"/><circle cx="23" cy="12" r="3"/><path d="M4 26c1-4.5 4-7 8-7s7 2.5 8 7M21 19c3.5 0 6 2 7 6"/></svg>',
    tag: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 16V5h11l13 13-11 11z"/><circle cx="10" cy="11" r="2"/></svg>',
    calendar: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="6" width="24" height="22" rx="2"/><path d="M4 12h24M10 3v6M22 3v6"/></svg>',
    camera: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 10h6l2-3h8l2 3h6v16H4z"/><circle cx="16" cy="17" r="5"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/></svg>',
    yt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z" fill="currentColor"/></svg>',
    fb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9.5"/><path d="M13.5 21v-7h2.5l.4-3h-2.9V9.2c0-.9.3-1.5 1.5-1.5h1.5V5.1A19 19 0 0 0 14.3 5c-2.2 0-3.6 1.3-3.6 3.7V11H8.3v3h2.4v7"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.7-1.2 2.2 2.2 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3z"/></svg>',
  };

  const logo = '<a href="index.html" class="logo" aria-label="KPR Pitshop N Sportz home"><b>KPR<i><span></span><span></span><span></span><span></span><span></span><span></span></i></b><small>PITSHOP N SPORTZ</small></a>';

  const links = [['index.html', 'Home'], ['shop.html', 'Shop'], ['shop.html#categories', 'Categories'], ['about.html', 'About'], ['about.html#services', 'Services'], ['rider-club.html', 'Rider Club'], ['contact.html', 'Contact']];

  function header() {
    const page = location.pathname.split('/').pop() || 'index.html';
    const active = document.body.dataset.nav || page;
    const el = document.createElement('header');
    el.className = 'site-header' + (document.body.dataset.solid ? ' solid' : '');
    el.innerHTML = `<div class="wrap">${logo}
      <nav class="nav" id="nav">${links.map(([h, t]) => `<a href="${h}" class="${h === active || (t === 'Home' && active === 'index.html') ? 'active' : ''}">${t}</a>`).join('')}</nav>
      <div class="hdr-actions">
        <button class="icon-btn" id="searchBtn" aria-label="Search">${I.search}</button>
        <span class="hdr-sep"></span>
        <a class="icon-btn" href="account.html" aria-label="My account">${I.user}</a>
        <a class="icon-btn" href="cart.html" aria-label="Cart">${I.cart}<span class="cart-count" id="cartCount">0</span></a>
        <button class="icon-btn burger" id="burger" aria-label="Menu">${I.menu}</button>
      </div></div>
      <div class="search-bar" id="searchBar"><div class="wrap"><form action="shop.html"><input name="q" placeholder="Search helmets, gloves, exhausts…" aria-label="Search products"><button class="btn btn-solid" type="submit">Search</button></form></div></div>`;
    document.body.prepend(el);
    $('#searchBtn').onclick = () => { $('#searchBar').classList.toggle('open'); $('#searchBar input').focus(); el.classList.add('solid'); };
    $('#burger').onclick = () => $('#nav').classList.toggle('open');
    if (!document.body.dataset.solid) {
      // On the homepage the header stays transparent over the scroll showcase.
      const after = document.body.dataset.solidAfter;
      const limit = () => { const t = after && document.querySelector(after); return t ? t.offsetTop + t.offsetHeight - 80 : 40; };
      const onScroll = () => el.classList.toggle('solid', scrollY > limit() || $('#searchBar').classList.contains('open'));
      addEventListener('scroll', onScroll, { passive: true }); onScroll();
    }
  }

  function footer() {
    const s = K.store;
    const el = document.createElement('footer');
    el.className = 'site-footer';
    el.innerHTML = `<div class="wrap"><div class="foot-main">
      <div class="foot-about">${logo}<p>Premium motorcycle accessories, riding gear, spare parts and installation — from the heart of the Nilgiris.</p>
        <div class="socials"><a href="#" aria-label="Instagram">${I.ig}</a><a href="#" aria-label="YouTube">${I.yt}</a><a href="#" aria-label="Facebook">${I.fb}</a><a href="https://wa.me/${s.whatsapp}" aria-label="WhatsApp">${I.wa}</a></div></div>
      <div><h5>Shop</h5><ul>${K.categories.slice(0, 6).map((c) => `<li><a href="shop.html?cat=${c.id}">${c.name}</a></li>`).join('')}</ul></div>
      <div><h5>Company</h5><ul><li><a href="about.html">About KPR</a></li><li><a href="about.html#services">Services</a></li><li><a href="rider-club.html">Rider Club</a></li><li><a href="contact.html">Contact</a></li><li><a href="account.html">My Orders</a></li></ul></div>
      <div><h5>Visit Our Store</h5><ul><li>${s.address}</li><li><a href="tel:${s.phone.replace(/\s/g, '')}">${s.phone}</a></li><li><a href="mailto:${s.email}">${s.email}</a></li>${s.hours.map((h) => `<li style="color:var(--muted)">${h[0]}: ${h[1]}</li>`).join('')}</ul></div>
    </div>
    <div class="foot-bottom"><span>© ${new Date().getFullYear()} KPR Pitshop N Sportz. All rights reserved.</span>
      <nav><a href="#">Privacy Policy</a><a href="#">Terms &amp; Conditions</a><a href="#">Shipping Policy</a><a href="contact.html">Contact Us</a></nav>
      <span class="tagline">Ride Smart. Ride <b>KPR</b></span></div></div>`;
    document.body.append(el);
    const wa = document.createElement('a');
    wa.className = 'wa-float'; wa.href = `https://wa.me/${s.whatsapp}`; wa.target = '_blank'; wa.rel = 'noopener'; wa.setAttribute('aria-label', 'Chat on WhatsApp'); wa.innerHTML = I.wa;
    document.body.append(wa);
  }

  function card(p) {
    const st = K.stockState(p);
    const badge = st === 'out' ? '<span class="badge out">Out of stock</span>' : p.badge ? `<span class="badge ${p.badge === 'New' ? 'new' : 'sale'}">${K.esc(p.badge)}</span>` : p.sale ? '<span class="badge sale">Sale</span>' : '';
    const stockTxt = st === 'out' ? 'Out of stock' : st === 'low' ? `Only ${p.stock} left` : 'In stock';
    return `<article class="card reveal">
      <a href="product.html?id=${p.id}" class="p-img">${badge}<img src="${K.IMG(p.images[0])}" alt="${K.esc(p.name)}" loading="lazy">
        <span class="p-quick"><span>View details</span></span></a>
      <div class="p-body"><span class="p-brand">${K.esc(p.brand)}</span>
        <h3 class="p-name"><a href="product.html?id=${p.id}">${K.esc(p.name)}</a></h3>
        <span class="stock ${st}">${stockTxt}</span>
        <div class="p-foot"><span class="price">${K.inr(K.priceOf(p))}${p.sale && p.sale < p.price ? `<s>${K.inr(p.price)}</s>` : ''}</span>
        <button class="add-btn" data-add="${p.id}" ${st === 'out' ? 'disabled' : ''} aria-label="Add ${K.esc(p.name)} to cart">${I.cart}</button></div>
      </div></article>`;
  }

  function addToCart(id, qty = 1, variant = '') {
    const p = K.product(id); if (!p || p.stock <= 0) return;
    const cart = K.cart; const line = cart.find((l) => l.id === id && l.variant === variant);
    const current = line ? line.qty : 0;
    const next = Math.min(p.stock, current + qty);
    if (line) line.qty = next; else cart.push({ id, qty: next, variant });
    K.cart = cart;
    toast(next === current ? `Only ${p.stock} in stock — cart already has the maximum.` : `<span>Added <b>${K.esc(p.name)}</b> to cart</span><a href="cart.html">View cart</a>`);
  }

  let tt;
  function toast(html) {
    let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
    t.innerHTML = html; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 3200);
  }

  function updateCount() { const c = $('#cartCount'); if (c) c.textContent = K.cart.reduce((a, l) => a + l.qty, 0); }

  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 }) : null;
  function reveal(root = document) { $$('.reveal:not(.in)', root).forEach((el) => (io ? io.observe(el) : el.classList.add('in'))); }

  document.addEventListener('click', (e) => { const b = e.target.closest('[data-add]'); if (b) { e.preventDefault(); addToCart(b.dataset.add); } });
  document.addEventListener('kpr:cart', updateCount);
  document.addEventListener('DOMContentLoaded', () => { header(); footer(); updateCount(); reveal(); });

  window.KPRUI = { I, card, addToCart, toast, reveal, $, $$, updateCount };
})();
