/* KPR Website Admin — single-page app with hash routes.
 * Demo persistence via KPR (localStorage). In production each save calls the
 * Secure Website API, which writes to Spoaxio (products, inventory, CRM, orders).
 */
(function () {
  const K = window.KPR;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = K.esc, inr = K.inr;
  const store = (k, d) => { try { return JSON.parse(localStorage.getItem('kpr_v2_' + k)) ?? d; } catch (e) { return d; } };
  const put = (k, v) => { try { localStorage.setItem('kpr_v2_' + k, JSON.stringify(v)); } catch (e) { toast('Storage is full — use smaller images.'); } };
  const FLOW = ['New', 'Confirmed', 'Processing', 'Shipped', 'Completed'];
  const ic = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ICONS = {
    dashboard: ic('<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>'),
    products: ic('<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>'),
    categories: ic('<path d="M3 6h7l2 2h9v11H3z"/>'),
    orders: ic('<path d="M6 3h12l2 4v14H4V7z"/><path d="M4 7h16M9 11h6"/>'),
    customers: ic('<circle cx="9" cy="8" r="4"/><path d="M2 21c1-4 3.5-6 7-6s6 2 7 6M17 11a3 3 0 1 0 0-6M22 21c-.5-3-2-4.5-4-5"/>'),
    inventory: ic('<path d="M3 7h18v13H3zM3 7l2-4h14l2 4M9 11h6"/>'),
    offers: ic('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8" r="1.5"/>'),
    content: ic('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m3 16 5-5 4 4 3-3 6 6"/><circle cx="15.5" cy="8.5" r="1.5"/>'),
    club: ic('<circle cx="12" cy="12" r="9"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><circle cx="12" cy="12" r="3"/>'),
    reviews: ic('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'),
    reports: ic('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    settings: ic('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  };
  const NAV = [
    ['dashboard', 'Dashboard'], ['products', 'Products'], ['categories', 'Categories'], ['orders', 'Orders'], ['customers', 'Customers'], ['inventory', 'Inventory'],
    ['offers', 'Offers & Coupons'], ['content', 'Website Content'], ['club', 'Rider Club'], ['reviews', 'Reviews'], ['reports', 'Reports'], ['settings', 'Settings'],
  ];

  let tt;
  function toast(msg) { let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); } t.textContent = msg; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2600); }
  const pill = (s) => `<span class="pill ${String(s).toLowerCase().replace(/\s.*/, '')}">${esc(s)}</span>`;
  const stockPill = (p) => { const s = K.stockState(p); return `<span class="pill ${s}">${s === 'out' ? 'Out of stock' : s === 'low' ? 'Low · ' + p.stock : 'In stock · ' + p.stock}</span>`; };
  const ph = (title, sub, actions = '') => `<div class="ph"><div><h1>${title}</h1><p>${sub}</p></div><div class="actions">${actions}</div></div>`;
  const prodCell = (p) => `<div class="prod-cell"><img src="${K.IMG(p.images[0] || 'c-accessories.jpg')}" alt=""><div><b>${esc(p.name)}</b><small>${esc(p.sku)} · ${esc(p.brand)}</small></div></div>`;
  const itemName = (id) => { const p = K.product(id); return p ? p.name : id; };

  // ---------- drawer ----------
  function drawer(title, body, foot) { $('#dTitle').textContent = title; $('#dBody').innerHTML = body; $('#dFoot').innerHTML = foot || ''; $('#drawer').classList.add('open'); $('#drawerBg').classList.add('open'); }
  function closeDrawer() { $('#drawer').classList.remove('open'); $('#drawerBg').classList.remove('open'); }
  $('#dClose').onclick = closeDrawer; $('#drawerBg').onclick = closeDrawer;
  document.addEventListener('keydown', (e) => e.key === 'Escape' && closeDrawer());

  // ---------- views ----------
  const V = {};

  V.dashboard = () => {
    const orders = K.orders, prods = K.products, enq = store('enquiries', []);
    const live = orders.filter((o) => o.status !== 'Cancelled');
    const rev = live.reduce((a, o) => a + o.total, 0);
    const low = prods.filter((p) => p.stock <= 5);
    const pending = orders.filter((o) => o.status === 'New').length;
    return ph('Dashboard', 'Sales, orders and website overview', `<a class="btn" href="../index.html" target="_blank">View website</a><a class="btn primary" href="#products/new">+ Add product</a>`) +
      `<div class="kpis">
        <div class="kpi"><span>${ICONS.orders}Website orders</span><b>${orders.length}</b><small>${pending} awaiting confirmation</small></div>
        <div class="kpi"><span>${ICONS.reports}Website revenue</span><b>${inr(rev)}</b><small>Excludes cancelled orders</small></div>
        <div class="kpi"><span>${ICONS.products}Products</span><b>${prods.length}</b><small>${prods.filter((p) => p.status === 'published').length} published</small></div>
        <div class="kpi"><span>${ICONS.customers}New enquiries</span><b>${enq.filter((e) => e.status === 'Open').length}</b><small>From contact form</small></div>
      </div>
      <div class="cols">
        <div class="card"><div class="card-h"><h3>Recent website orders</h3><a class="link" href="#orders">View all →</a></div>
          <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th class="num">Total</th><th>Status</th></tr></thead><tbody>
          ${orders.slice(0, 6).map((o) => `<tr style="cursor:pointer" data-order="${o.id}"><td><b>#${o.id}</b></td><td>${esc(o.customer)}</td><td>${o.date}</td><td class="num">${inr(o.total)}</td><td>${pill(o.status)}</td></tr>`).join('')}
          </tbody></table></div></div>
        <div class="card"><div class="card-h"><h3>Low-stock alerts</h3><a class="link" href="#inventory">Inventory →</a></div><div class="card-b">
          ${low.length ? low.map((p) => `<div class="list-row">${prodCell(p)}${stockPill(p)}</div>`).join('') : '<p class="empty">All products are well stocked.</p>'}
        </div></div>
      </div>
      <div class="cols-2">
        <div class="card"><div class="card-h"><h3>Order pipeline</h3></div><div class="card-b">
          ${FLOW.concat('Cancelled').map((s) => { const n = orders.filter((o) => o.status === s).length; return `<div class="list-row"><span>${pill(s)}</span><b>${n}</b></div>`; }).join('')}
        </div></div>
        <div class="card"><div class="card-h"><h3>Quick actions</h3></div><div class="card-b" style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <a class="btn" href="#products/new">${ICONS.products} Add product</a><a class="btn" href="#inventory">${ICONS.inventory} Update stock</a>
          <a class="btn" href="#offers">${ICONS.offers} Create coupon</a><a class="btn" href="#content">${ICONS.content} Edit showcase</a>
          <a class="btn" href="#club">${ICONS.club} Publish event</a><a class="btn" href="#reports">${ICONS.reports} View reports</a>
        </div></div>
      </div>`;
  };

  V.products = (arg) => {
    if (arg) return productEditor(arg);
    const cats = K.categories;
    return ph('Products', 'Product listing and specifications', `<a class="btn primary" href="#products/new">+ Add product</a>`) +
      `<div class="card"><div class="toolbar">
        <input class="input" id="pq" placeholder="Search name, SKU or brand">
        <select class="select" id="pc"><option value="">All categories</option>${cats.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select>
        <div class="seg" id="ps"><button class="on" data-v="">All</button><button data-v="published">Published</button><button data-v="draft">Drafts</button></div>
      </div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Product</th><th>Category</th><th class="num">Price</th><th>Stock</th><th>Status</th><th>Featured</th><th></th></tr></thead><tbody id="ptb"></tbody></table></div></div>`;
  };
  V.products.after = (arg) => {
    if (arg) return productEditorAfter(arg);
    let status = '';
    const draw = () => {
      const q = $('#pq').value.toLowerCase(), c = $('#pc').value;
      const list = K.products.filter((p) => (!q || (p.name + p.sku + p.brand).toLowerCase().includes(q)) && (!c || p.category === c) && (!status || p.status === status));
      $('#ptb').innerHTML = list.map((p) => `<tr><td>${prodCell(p)}</td><td>${esc((K.category(p.category) || {}).name || '—')}</td>
        <td class="num">${inr(K.priceOf(p))}${p.sale && p.sale < p.price ? `<br><small style="color:var(--dim);text-decoration:line-through">${inr(p.price)}</small>` : ''}</td>
        <td>${stockPill(p)}</td><td>${pill(p.status === 'published' ? 'Published' : 'Draft')}</td>
        <td><label class="switch"><input type="checkbox" data-feat="${p.id}" ${p.featured ? 'checked' : ''}><span></span></label></td>
        <td style="white-space:nowrap"><a class="btn sm" href="#products/${p.id}">Edit</a> <button class="btn sm danger" data-delp="${p.id}">Delete</button></td></tr>`).join('') || `<tr><td colspan="7" class="empty">No products found.</td></tr>`;
    };
    $('#pq').oninput = draw; $('#pc').onchange = draw;
    $('#ps').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; status = b.dataset.v; $$('#ps button').forEach((x) => x.classList.toggle('on', x === b)); draw(); };
    $('#ptb').onchange = (e) => { const id = e.target.dataset.feat; if (!id) return; const ps = K.products; ps.find((p) => p.id === id).featured = e.target.checked; K.products = ps; toast(e.target.checked ? 'Shown in Featured Products on the homepage.' : 'Removed from Featured Products.'); };
    $('#ptb').onclick = (e) => { const id = e.target.dataset.delp; if (!id) return; const p = K.product(id); if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return; K.products = K.products.filter((x) => x.id !== id); toast('Product deleted.'); draw(); };
    draw();
  };

  function productEditor(id) {
    const isNew = id === 'new';
    const p = isNew ? { id: '', sku: '', name: '', brand: '', category: K.categories[0].id, price: '', sale: '', stock: 0, desc: '', images: [], specs: {}, variants: {}, featured: false, status: 'draft' } : K.product(id);
    if (!p) return `<div class="empty">Product not found. <a class="link" href="#products">Back to products</a></div>`;
    const varStr = Object.entries(p.variants || {}).map(([k, v]) => `${k}: ${v.join(', ')}`).join('\n');
    return ph(isNew ? 'Add product' : 'Edit product', isNew ? 'Fill in the details below. Required fields are marked *.' : esc(p.name), `<a class="btn" href="#products">Cancel</a><button class="btn" id="saveDraft">Save as draft</button><button class="btn primary" id="publish">Publish</button>`) +
      `<form class="editor" id="pform" novalidate><div>
        <div class="card"><div class="card-h"><h3>Basic details</h3></div><div class="card-b fgrid">
          <div class="field full"><label for="f-name">Product name *</label><input class="input" id="f-name" required value="${esc(p.name)}" placeholder="e.g. LS2 FF353 Helmet"></div>
          <div class="field"><label for="f-sku">SKU / product code *</label><input class="input" id="f-sku" required value="${esc(p.sku)}" placeholder="Matches Spoaxio product code"><span class="hint">Used to sync price and stock with Spoaxio.</span></div>
          <div class="field"><label for="f-brand">Brand</label><input class="input" id="f-brand" value="${esc(p.brand)}" list="brands"><datalist id="brands">${[...new Set(K.products.map((x) => x.brand))].map((b) => `<option>${esc(b)}</option>`).join('')}</datalist></div>
          <div class="field full"><label for="f-desc">Description</label><textarea class="textarea" id="f-desc" rows="4">${esc(p.desc)}</textarea></div>
        </div></div>
        <div class="card"><div class="card-h"><h3>Product images</h3><span class="hint" style="font-size:12px;color:var(--dim)">First image is the main photo</span></div><div class="card-b">
          <label class="drop" for="f-file">Click to upload images (JPG/PNG/WebP)<input type="file" id="f-file" accept="image/*" multiple hidden></label>
          <div style="display:flex;gap:8px;margin-top:10px"><input class="input" id="f-url" placeholder="…or paste an image URL"><button type="button" class="btn" id="addUrl">Add</button></div>
          <div class="imgs" id="imgs"></div>
        </div></div>
        <div class="card"><div class="card-h"><h3>Specifications</h3><button type="button" class="btn sm" id="addSpec">+ Add row</button></div><div class="card-b" id="specs"></div></div>
        <div class="card"><div class="card-h"><h3>Variants</h3></div><div class="card-b"><div class="field"><label for="f-var">One option per line, e.g. <code>Size: S, M, L, XL</code></label><textarea class="textarea" id="f-var" rows="3" placeholder="Size: S, M, L&#10;Colour: Black, Red">${esc(varStr)}</textarea></div></div></div>
      </div><div>
        <div class="card"><div class="card-h"><h3>Status</h3></div><div class="card-b">
          <div class="row-switch"><div><b>Published</b><small>Visible on the website</small></div><label class="switch"><input type="checkbox" id="f-pub" ${p.status === 'published' ? 'checked' : ''}><span></span></label></div>
          <div class="row-switch"><div><b>Featured product</b><small>Show on homepage</small></div><label class="switch"><input type="checkbox" id="f-feat" ${p.featured ? 'checked' : ''}><span></span></label></div>
        </div></div>
        <div class="card"><div class="card-h"><h3>Organisation</h3></div><div class="card-b"><div class="field"><label for="f-cat">Category *</label><select class="select" id="f-cat">${K.categories.map((c) => `<option value="${c.id}" ${c.id === p.category ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div></div></div>
        <div class="card"><div class="card-h"><h3>Pricing &amp; stock</h3></div><div class="card-b" style="display:flex;flex-direction:column;gap:14px">
          <div class="field"><label for="f-price">Regular price (₹) *</label><input class="input" id="f-price" type="number" min="1" required value="${p.price}"></div>
          <div class="field"><label for="f-sale">Discount price (₹)</label><input class="input" id="f-sale" type="number" min="0" value="${p.sale || ''}"><span class="hint" id="offHint"></span></div>
          <div class="field"><label for="f-stock">Available stock</label><input class="input" id="f-stock" type="number" min="0" value="${p.stock}"><span class="hint">Live value comes from Spoaxio inventory.</span></div>
        </div></div>
      </div></form>`;
  }
  function productEditorAfter(id) {
    const isNew = id === 'new';
    const orig = isNew ? null : K.product(id);
    if (!isNew && !orig) return;
    let images = orig ? [...orig.images] : [];
    const specs = orig ? Object.entries(orig.specs || {}) : [['', '']];
    const drawImgs = () => { $('#imgs').innerHTML = images.map((im, i) => `<div><img src="${K.IMG(im)}" alt=""><button type="button" data-rmimg="${i}" aria-label="Remove image">×</button></div>`).join(''); };
    const specRow = (k = '', v = '') => `<div class="kv"><input class="input" placeholder="Label (e.g. Weight)" value="${esc(k)}"><input class="input" placeholder="Value" value="${esc(v)}"><button type="button" class="btn sm danger" data-rmspec>×</button></div>`;
    $('#specs').innerHTML = (specs.length ? specs : [['', '']]).map(([k, v]) => specRow(k, v)).join('');
    $('#addSpec').onclick = () => $('#specs').insertAdjacentHTML('beforeend', specRow());
    $('#specs').onclick = (e) => e.target.matches('[data-rmspec]') && e.target.parentElement.remove();
    $('#imgs').onclick = (e) => { const i = e.target.dataset.rmimg; if (i != null) { images.splice(+i, 1); drawImgs(); } };
    $('#addUrl').onclick = () => { const u = $('#f-url').value.trim(); if (/^https?:\/\//.test(u)) { images.push(u); $('#f-url').value = ''; drawImgs(); } else toast('Enter a full image URL starting with https://'); };
    $('#f-file').onchange = (e) => [...e.target.files].forEach((f) => {
      // Demo: downscale and keep as data URL. Production: upload to storage/CDN via the Website API.
      const r = new FileReader(); r.onload = () => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'), s = Math.min(1, 800 / Math.max(img.width, img.height)); c.width = img.width * s; c.height = img.height * s; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); images.push(c.toDataURL('image/jpeg', 0.8)); drawImgs(); }; img.src = r.result; }; r.readAsDataURL(f);
    });
    const hint = () => { const pr = +$('#f-price').value, s = +$('#f-sale').value; $('#offHint').textContent = s && pr && s < pr ? `${Math.round((1 - s / pr) * 100)}% off shown to customers` : s >= pr && s ? 'Discount price must be lower than regular price' : ''; };
    $('#f-price').oninput = hint; $('#f-sale').oninput = hint; hint(); drawImgs();

    const save = (publish) => {
      const f = $('#pform');
      const name = $('#f-name').value.trim(), sku = $('#f-sku').value.trim(), price = +$('#f-price').value, sale = +$('#f-sale').value || 0;
      if (!name || !sku || !price) { const bad = !name ? '#f-name' : !sku ? '#f-sku' : '#f-price'; $(bad).focus(); $(bad).style.borderColor = 'var(--red)'; return toast('Please fill in the required fields.'); }
      if (sale && sale >= price) { $('#f-sale').focus(); return toast('Discount price must be lower than the regular price.'); }
      const ps = K.products;
      if (ps.some((x) => x.sku.toLowerCase() === sku.toLowerCase() && x.id !== (orig && orig.id))) { $('#f-sku').focus(); return toast('Another product already uses this SKU.'); }
      const variants = {}; $('#f-var').value.split('\n').forEach((l) => { const [k, v] = l.split(':'); if (k && v) variants[k.trim()] = v.split(',').map((s) => s.trim()).filter(Boolean); });
      const specsObj = {}; $$('#specs .kv').forEach((r) => { const [k, v] = $$('input', r).map((i) => i.value.trim()); if (k) specsObj[k] = v; });
      const slug = (orig && orig.id) || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString(36).slice(-4);
      const data = Object.assign(orig || {}, { id: slug, name, sku, brand: $('#f-brand').value.trim(), desc: $('#f-desc').value.trim(), category: $('#f-cat').value, price, sale, stock: Math.max(0, +$('#f-stock').value || 0), images, specs: specsObj, variants, featured: $('#f-feat').checked, status: publish ? 'published' : 'draft', badge: (orig && orig.badge) || (isNew ? 'New' : '') });
      if (isNew) ps.unshift(data); else ps[ps.findIndex((x) => x.id === orig.id)] = data;
      K.products = ps; toast(publish ? 'Product published.' : 'Saved as draft.'); location.hash = '#products';
      void f;
    };
    $('#saveDraft').onclick = () => save(false);
    $('#publish').onclick = () => save(true);
    $('#f-pub').onchange = (e) => toast(e.target.checked ? 'Will be published when you click Publish.' : 'Click "Save as draft" to hide it from the website.');
  }

  V.categories = () => ph('Categories', 'Manage product categories and subcategories', `<button class="btn primary" id="addCat">+ Add category</button>`) +
    `<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Category</th><th>Parent</th><th class="num">Products</th><th></th></tr></thead><tbody id="ctb"></tbody></table></div></div>`;
  V.categories.after = () => {
    const draw = () => { const cs = K.categories; $('#ctb').innerHTML = cs.map((c) => `<tr><td><div class="prod-cell"><img src="${K.IMG(c.img)}" alt=""><b>${esc(c.name)}</b></div></td><td>${esc(c.parent ? (K.category(c.parent) || {}).name : '—')}</td><td class="num">${K.products.filter((p) => p.category === c.id).length}</td><td style="text-align:right;white-space:nowrap"><button class="btn sm" data-edc="${c.id}">Edit</button> <button class="btn sm danger" data-dlc="${c.id}">Delete</button></td></tr>`).join(''); };
    const form = (c) => {
      drawer(c ? 'Edit category' : 'Add category', `<div style="display:flex;flex-direction:column;gap:14px">
        <div class="field"><label>Name *</label><input class="input" id="cn" value="${esc(c ? c.name : '')}"></div>
        <div class="field"><label>Parent category</label><select class="select" id="cp"><option value="">None (top level)</option>${K.categories.filter((x) => !c || x.id !== c.id).map((x) => `<option value="${x.id}" ${c && c.parent === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select><span class="hint">Choose a parent to make this a subcategory.</span></div></div>`,
        `<button class="btn" id="cx">Cancel</button><button class="btn primary" id="cs">Save</button>`);
      $('#cx').onclick = closeDrawer;
      $('#cs').onclick = () => { const name = $('#cn').value.trim(); if (!name) return $('#cn').focus(); const cs = K.categories;
        if (c) Object.assign(cs.find((x) => x.id === c.id), { name, parent: $('#cp').value || null });
        else cs.push({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, img: 'c-accessories.jpg', parent: $('#cp').value || null });
        K.categories = cs; closeDrawer(); draw(); toast('Category saved.'); };
    };
    $('#addCat').onclick = () => form();
    $('#ctb').onclick = (e) => { const ed = e.target.dataset.edc, dl = e.target.dataset.dlc;
      if (ed) form(K.category(ed));
      if (dl) { const n = K.products.filter((p) => p.category === dl).length; if (n) return toast(`Move its ${n} product(s) to another category first.`); if (confirm('Delete this category?')) { K.categories = K.categories.filter((c) => c.id !== dl); draw(); } } };
    draw();
  };

  V.orders = () => ph('Orders', 'Online orders and fulfilment', '') +
    `<div class="card"><div class="toolbar"><input class="input" id="oq" placeholder="Search order # or customer"><div class="seg" id="os">${['All', ...FLOW, 'Cancelled'].map((s, i) => `<button class="${i ? '' : 'on'}" data-v="${i ? s : ''}">${s}</button>`).join('')}</div></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Items</th><th>Fulfilment</th><th>Payment</th><th class="num">Total</th><th>Status</th></tr></thead><tbody id="otb"></tbody></table></div></div>`;
  V.orders.after = () => {
    let st = '';
    const draw = () => { const q = $('#oq').value.toLowerCase();
      const list = K.orders.filter((o) => (!st || o.status === st) && (!q || (o.id + o.customer).toLowerCase().includes(q)));
      $('#otb').innerHTML = list.map((o) => `<tr style="cursor:pointer" data-order="${o.id}"><td><b>#${o.id}</b></td><td>${o.date}</td><td>${esc(o.customer)}</td><td>${o.items.reduce((a, i) => a + i.qty, 0)}</td><td>${esc(o.ship)}</td><td>${esc(o.pay)}</td><td class="num">${inr(o.total)}</td><td>${pill(o.status)}</td></tr>`).join('') || `<tr><td colspan="8" class="empty">No orders.</td></tr>`; };
    $('#oq').oninput = draw;
    $('#os').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; st = b.dataset.v; $$('#os button').forEach((x) => x.classList.toggle('on', x === b)); draw(); };
    draw();
  };

  function openOrder(id) {
    const o = K.orders.find((x) => x.id === id); if (!o) return;
    const step = FLOW.indexOf(o.status), next = FLOW[step + 1];
    const label = { Confirmed: 'Confirm order', Processing: 'Start processing', Shipped: o.ship === 'Store pickup' ? 'Mark ready for pickup' : 'Mark as shipped', Completed: 'Mark completed' }[next];
    drawer(`Order #${o.id}`, `
      ${o.status === 'Cancelled' ? '<div class="alert warn">This order was cancelled. Reserved stock has been released.</div>' : `<div class="flow">${FLOW.map((s, i) => `<div class="${i <= step ? 'done' : ''}">${s === 'Shipped' && o.ship === 'Store pickup' ? 'Ready' : s}</div>`).join('')}</div>`}
      ${o.status === 'New' ? '<div class="alert info" style="margin-top:14px">Verify payment and stock before confirming.</div>' : ''}
      <h4 style="margin:18px 0 8px">Items</h4>
      ${o.items.map((i) => `<div class="list-row"><span>${esc(itemName(i.id))} × ${i.qty}<br><small style="color:var(--muted)">${esc(i.variant || '')}</small></span><b>${inr(i.price * i.qty)}</b></div>`).join('')}
      <div class="list-row"><b>Total</b><b>${inr(o.total)}</b></div>
      <h4 style="margin:18px 0 8px">Customer</h4>
      <div class="list-row"><span>Name</span><b>${esc(o.customer)}</b></div>
      <div class="list-row"><span>Phone</span><span>${esc(o.phone || '—')}</span></div>
      <div class="list-row"><span>Fulfilment</span><span>${esc(o.ship)}</span></div>
      ${o.address ? `<div class="list-row"><span>Address</span><span style="text-align:right">${esc(o.address)}</span></div>` : ''}
      <div class="list-row"><span>Payment</span><span>${esc(o.pay)}</span></div>`,
      `${o.status !== 'Cancelled' && o.status !== 'Completed' ? '<button class="btn danger" id="oc">Cancel order</button>' : ''}${next && o.status !== 'Cancelled' ? `<button class="btn primary" id="on">${label} →</button>` : ''}`);
    const set = (s) => { const os = K.orders, x = os.find((y) => y.id === id);
      if (s === 'Cancelled') { const ps = K.products; x.items.forEach((i) => { const p = ps.find((q) => q.id === i.id); if (p) p.stock += i.qty; }); K.products = ps; }
      x.status = s; K.orders = os; toast(`Order #${id} → ${s}`); openOrder(id); route(true); };
    if ($('#on')) $('#on').onclick = () => set(next);
    if ($('#oc')) $('#oc').onclick = () => confirm('Cancel this order and release its stock?') && set('Cancelled');
  }
  document.addEventListener('click', (e) => { const r = e.target.closest('[data-order]'); if (r) openOrder(r.dataset.order); });

  V.customers = () => {
    const map = {};
    K.orders.forEach((o) => { const k = o.phone || o.customer; map[k] = map[k] || { name: o.customer, phone: o.phone, orders: 0, spent: 0, last: o.date }; map[k].orders++; if (o.status !== 'Cancelled') map[k].spent += o.total; if (o.date > map[k].last) map[k].last = o.date; });
    const cs = Object.values(map).sort((a, b) => b.spent - a.spent), enq = store('enquiries', []);
    return ph('Customers', 'Customer profiles and enquiries — synced with Spoaxio CRM', '') +
      `<div class="cols"><div class="card"><div class="card-h"><h3>Customers (${cs.length})</h3></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Customer</th><th>Phone</th><th class="num">Orders</th><th class="num">Total spent</th><th>Last order</th></tr></thead><tbody>
        ${cs.map((c) => `<tr><td><b>${esc(c.name)}</b></td><td>${esc(c.phone || '—')}</td><td class="num">${c.orders}</td><td class="num">${inr(c.spent)}</td><td>${c.last}</td></tr>`).join('')}</tbody></table></div></div>
      <div class="card"><div class="card-h"><h3>Enquiries</h3></div><div class="card-b" id="enq">
        ${enq.length ? enq.map((e, i) => `<div class="list-row" style="align-items:flex-start"><div><b>${esc(e.name)}</b> <small style="color:var(--muted)">${esc(e.phone)} · ${e.date}</small><br><small style="color:var(--orange)">${esc(e.topic)}</small><p style="font-size:13px;margin-top:4px">${esc(e.msg)}</p></div>${e.status === 'Open' ? `<button class="btn sm" data-close="${i}">Mark done</button>` : pill('Completed')}</div>`).join('') : '<p class="empty">No enquiries yet. They arrive from the website contact form.</p>'}
      </div></div></div>`;
  };
  V.customers.after = () => { const el = $('#enq'); if (el) el.onclick = (e) => { const i = e.target.dataset.close; if (i == null) return; const l = store('enquiries', []); l[i].status = 'Done'; put('enquiries', l); route(true); }; };

  V.inventory = () => ph('Inventory', 'Stock and availability', `<button class="btn primary" id="saveInv">Save stock changes</button>`) +
    `<div class="alert info">Stock is owned by Spoaxio inventory. Changes here are sent to Spoaxio; POS sales update this list automatically after sync.</div>
    <div class="card"><div class="toolbar"><div class="seg" id="is"><button class="on" data-v="">All</button><button data-v="low">Low stock</button><button data-v="out">Out of stock</button></div></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Product</th><th>Status</th><th class="num">Reserved (open orders)</th><th class="num">On hand</th></tr></thead><tbody id="itb"></tbody></table></div></div>`;
  V.inventory.after = () => {
    let f = '';
    const reserved = (id) => K.orders.filter((o) => ['New', 'Confirmed', 'Processing'].includes(o.status)).reduce((a, o) => a + o.items.filter((i) => i.id === id).reduce((b, i) => b + i.qty, 0), 0);
    const draw = () => { $('#itb').innerHTML = K.products.filter((p) => !f || K.stockState(p) === f).sort((a, b) => a.stock - b.stock).map((p) => `<tr><td>${prodCell(p)}</td><td>${stockPill(p)}</td><td class="num">${reserved(p.id)}</td><td class="num"><input class="input qty-input" type="number" min="0" value="${p.stock}" data-stock="${p.id}" aria-label="Stock for ${esc(p.name)}"></td></tr>`).join('') || '<tr><td colspan="4" class="empty">Nothing here.</td></tr>'; };
    $('#is').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; f = b.dataset.v; $$('#is button').forEach((x) => x.classList.toggle('on', x === b)); draw(); };
    $('#saveInv').onclick = () => { const ps = K.products; $$('[data-stock]').forEach((i) => { ps.find((p) => p.id === i.dataset.stock).stock = Math.max(0, +i.value || 0); }); K.products = ps; toast('Stock updated.'); draw(); };
    draw();
  };

  V.offers = () => ph('Offers & Coupons', 'Discounts and promotional campaigns', `<button class="btn primary" id="addCp">+ New coupon</button>`) +
    `<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Code</th><th>Discount</th><th>Expires</th><th class="num">Uses</th><th>Status</th><th>Active</th><th></th></tr></thead><tbody id="cptb"></tbody></table></div></div>
    <div class="card" style="margin-top:16px"><div class="card-h"><h3>Product sale prices</h3><a class="link" href="#products">Edit in Products →</a></div><div class="card-b">${K.products.filter((p) => p.sale && p.sale < p.price).map((p) => `<div class="list-row">${prodCell(p)}<span><s style="color:var(--dim)">${inr(p.price)}</s> <b>${inr(p.sale)}</b></span></div>`).join('') || '<p class="empty">No products on sale.</p>'}</div></div>`;
  V.offers.after = () => {
    const today = new Date().toISOString().slice(0, 10);
    const draw = () => { $('#cptb').innerHTML = K.content.coupons.map((c, i) => `<tr><td><b style="font-family:ui-monospace,monospace">${esc(c.code)}</b></td><td>${c.type === 'percent' ? c.value + '% off' : inr(c.value) + ' off'}</td><td>${c.expires}</td><td class="num">${c.uses || 0}</td><td>${c.expires < today ? pill('Expired') : c.active ? pill('Active') : pill('Draft')}</td><td><label class="switch"><input type="checkbox" data-act="${i}" ${c.active ? 'checked' : ''}><span></span></label></td><td><button class="btn sm danger" data-dcp="${i}">Delete</button></td></tr>`).join('') || '<tr><td colspan="7" class="empty">No coupons yet.</td></tr>'; };
    const upd = (fn) => { const ct = K.content; fn(ct.coupons); K.content = ct; draw(); };
    $('#cptb').onchange = (e) => { const i = e.target.dataset.act; if (i != null) upd((c) => c[i].active = e.target.checked); };
    $('#cptb').onclick = (e) => { const i = e.target.dataset.dcp; if (i != null && confirm('Delete this coupon?')) upd((c) => c.splice(i, 1)); };
    $('#addCp').onclick = () => {
      drawer('New coupon', `<div style="display:flex;flex-direction:column;gap:14px">
        <div class="field"><label>Coupon code *</label><input class="input" id="cc" placeholder="e.g. MONSOON15" style="text-transform:uppercase"></div>
        <div class="fgrid"><div class="field"><label>Type</label><select class="select" id="ct"><option value="percent">Percentage</option><option value="flat">Flat amount (₹)</option></select></div>
        <div class="field"><label>Value *</label><input class="input" id="cv" type="number" min="1"></div></div>
        <div class="field"><label>Expiry date *</label><input class="input" id="ce" type="date" min="${today}"></div></div>`,
        `<button class="btn" id="cx">Cancel</button><button class="btn primary" id="cs">Create coupon</button>`);
      $('#cx').onclick = closeDrawer;
      $('#cs').onclick = () => { const code = $('#cc').value.trim().toUpperCase(), v = +$('#cv').value, ex = $('#ce').value;
        if (!/^[A-Z0-9]{3,20}$/.test(code)) return toast('Code: 3–20 letters or numbers.');
        if (!v || ($('#ct').value === 'percent' && v > 90)) return toast('Enter a valid discount value.');
        if (!ex) return toast('Choose an expiry date.');
        if (K.content.coupons.some((c) => c.code === code)) return toast('That code already exists.');
        upd((c) => c.unshift({ code, type: $('#ct').value, value: v, expires: ex, active: true, uses: 0 })); closeDrawer(); toast('Coupon created.'); };
    };
    draw();
  };

  /* Website Content: homepage scroll showcase chapters + featured products */
  const SC_MAX = 10;
  const isHex = (h) => /^#[0-9a-f]{6}$/i.test(h || '');
  let scDraft = null, scDirty = false;
  function downscale(file, max, cb) {
    // Demo: keep as data URL. Production: upload to storage/CDN via the Website API.
    const r = new FileReader();
    r.onload = () => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'), k = Math.min(1, max / Math.max(img.width, img.height)); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); cb(c.toDataURL('image/jpeg', 0.82)); }; img.src = r.result; };
    r.readAsDataURL(file);
  }
  const scBlank = () => ({ word: 'New', cat: K.categories[0].id, pid: (K.products[0] || {}).id || '', img: '', bg: '#ff5a14', l1: 'Your headline', l2: 'goes here', text: '', sw: ['#111111', '#ffffff', '#ff5a14'], tag: '' });
  function scPreview(c) {
    return `<div class="sc-pv" style="background:${isHex(c.bg) ? c.bg : '#141416'}"><span class="sc-pv-word">${esc(c.word || '')}</span>
      ${c.img ? `<img src="${esc(K.IMG(c.img))}" alt="">` : '<i class="sc-pv-empty">No image</i>'}
      <div class="sc-pv-copy"><b>${esc(c.l1 || '')}</b><em>${esc(c.l2 || '')}</em></div>
      ${c.tag ? `<span class="sc-pv-tag">${esc(c.tag)}</span>` : ''}</div>`;
  }
  function scChapter(c, i, n, open) {
    const p = K.product(c.pid);
    const uploaded = c.img && c.img.startsWith('data:');
    return `<details class="sc-ch" data-ch="${i}" ${open ? 'open' : ''}>
      <summary><span class="sc-dot" style="background:${isHex(c.bg) ? c.bg : '#ccc'}"></span><b>${String(i + 1).padStart(2, '0')} · ${esc(c.word || 'Untitled')}</b><small>${esc(c.l1 || '')} ${esc(c.l2 || '')}</small>
        <span class="sc-tools"><button type="button" class="btn sm" data-mv="-1" ${i ? '' : 'disabled'} aria-label="Move up">↑</button><button type="button" class="btn sm" data-mv="1" ${i < n - 1 ? '' : 'disabled'} aria-label="Move down">↓</button><button type="button" class="btn sm danger" data-rmch>Remove</button></span></summary>
      <div class="sc-body">
        <div><div class="sc-pvwrap">${scPreview(c)}</div><span class="hint" style="display:block;margin-top:8px;font-size:12px;color:var(--dim)">Live preview (approximate)</span></div>
        <div class="fgrid">
          <div class="field"><label>Category word *</label><input class="input" data-k="word" maxlength="12" value="${esc(c.word)}"><span class="hint">Big outline word, e.g. HELMETS. Keep it short.</span></div>
          <div class="field"><label>Background colour *</label><div style="display:flex;gap:8px"><input type="color" class="color" data-k="bg" value="${isHex(c.bg) ? c.bg : '#141416'}" aria-label="Pick background colour"><input class="input" data-k="bg" value="${esc(c.bg)}" maxlength="7" aria-label="Background colour hex"></div><span class="hint">Use a darker shade so white text stays readable.</span></div>
          <div class="field"><label>Headline line 1</label><input class="input" data-k="l1" maxlength="30" value="${esc(c.l1)}"></div>
          <div class="field"><label>Headline line 2 (italic)</label><input class="input" data-k="l2" maxlength="30" value="${esc(c.l2)}"></div>
          <div class="field full"><label>Description</label><textarea class="textarea" data-k="text" rows="2" maxlength="160">${esc(c.text)}</textarea></div>
          <div class="field"><label>"Shop" button opens</label><select class="select" data-k="cat">${K.categories.map((x) => `<option value="${x.id}" ${x.id === c.cat ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
          <div class="field"><label>Product (price &amp; add to cart)</label><select class="select" data-k="pid">${p ? '' : '<option value="" selected>— Pick a product —</option>'}${K.products.map((x) => `<option value="${x.id}" ${x.id === c.pid ? 'selected' : ''}>${esc(x.name)} — ${inr(K.priceOf(x))}</option>`).join('')}</select></div>
          <div class="field full"><label>Image *</label><div style="display:flex;gap:8px"><input class="input" data-k="img" placeholder="Paste an image URL…" value="${uploaded ? '' : esc(c.img)}"><label class="btn" style="cursor:pointer">Upload<input type="file" accept="image/*" data-upload hidden></label></div><span class="hint">${uploaded ? 'Using an uploaded image. ' : ''}Square photos work best: the image is shown in a circle.</span></div>
          <div class="field"><label>Badge text</label><input class="input" data-k="tag" maxlength="20" value="${esc(c.tag)}" placeholder="e.g. Free fitting"></div>
          <div class="field"><label>Colour swatches</label><div style="display:flex;gap:8px">${[0, 1, 2].map((j) => `<input type="color" class="color" data-sw="${j}" value="${isHex((c.sw || [])[j]) ? c.sw[j] : '#111111'}" aria-label="Swatch ${j + 1}">`).join('')}</div></div>
        </div>
      </div></details>`;
  }

  V.content = () => {
    scDraft = JSON.parse(JSON.stringify(K.content.showcase || [])); scDirty = false;
    return ph('Website Content', 'Homepage scroll showcase and featured products', `<a class="btn" href="../index.html" target="_blank">Preview homepage ↗</a><button class="btn primary" id="saveSc">Save showcase</button>`) +
      `<div class="card"><div class="card-h"><div><h3>Homepage scroll showcase</h3><span style="font-size:12.5px;color:var(--muted)">Each chapter is one scroll step on the homepage, shown in this order.</span></div><div style="display:flex;gap:10px;align-items:center"><span id="scState" style="font-size:12.5px;color:var(--muted)"></span><button class="btn sm" id="addCh">+ Add chapter</button></div></div>
        <div class="card-b" id="chapters"></div></div>
      <div class="card" style="margin-top:16px"><div class="card-h"><h3>Featured products (homepage)</h3><span style="font-size:12.5px;color:var(--muted)">First 4 published are shown</span></div><div class="card-b" id="featList">
        ${K.products.map((p) => `<div class="row-switch">${prodCell(p)}<label class="switch"><input type="checkbox" data-feat="${p.id}" ${p.featured ? 'checked' : ''}><span></span></label></div>`).join('')}</div></div>`;
  };
  V.content.after = () => {
    const list = $('#chapters');
    const openSet = () => new Set($$('.sc-ch[open]', list).map((d) => +d.dataset.ch));
    const dirty = (v) => { scDirty = v; const s = $('#scState'); s.textContent = v ? '● Unsaved changes' : ''; s.style.color = v ? 'var(--orange)' : ''; };
    const draw = (open = new Set([0])) => {
      list.innerHTML = scDraft.length ? scDraft.map((c, i) => scChapter(c, i, scDraft.length, open.has(i))).join('') : '<p class="empty">No chapters — the showcase is hidden on the homepage. Add one to show it.</p>';
      $('#addCh').disabled = scDraft.length >= SC_MAX;
    };
    const refresh = (d, i) => { // update preview + summary of one chapter without re-rendering its inputs
      const c = scDraft[i];
      $('.sc-pvwrap', d).innerHTML = scPreview(c);
      $('summary .sc-dot', d).style.background = isHex(c.bg) ? c.bg : '#ccc';
      $('summary b', d).textContent = `${String(i + 1).padStart(2, '0')} · ${c.word || 'Untitled'}`;
      $('summary small', d).textContent = `${c.l1 || ''} ${c.l2 || ''}`;
    };
    list.addEventListener('input', (e) => {
      const d = e.target.closest('.sc-ch'); if (!d) return; const i = +d.dataset.ch, c = scDraft[i];
      const k = e.target.dataset.k, sw = e.target.dataset.sw;
      if (k) {
        c[k] = e.target.value;
        if (k === 'bg') $$('[data-k="bg"]', d).forEach((x) => { if (x !== e.target && (x.type !== 'color' || isHex(c.bg))) x.value = c.bg; });
      }
      if (sw != null) { c.sw = c.sw || []; c.sw[+sw] = e.target.value; }
      if (k || sw != null) { refresh(d, i); dirty(true); }
    });
    list.addEventListener('change', (e) => {
      const d = e.target.closest('.sc-ch'); if (!d) return; const i = +d.dataset.ch;
      if (e.target.matches('select[data-k]')) { scDraft[i][e.target.dataset.k] = e.target.value; dirty(true); return; }
      if (!e.target.matches('[data-upload]')) return;
      const f = e.target.files[0]; if (!f) return;
      downscale(f, 1000, (url) => { scDraft[i].img = url; $('[data-k="img"]', d).value = ''; refresh(d, i); dirty(true); toast('Image added — remember to save.'); });
    });
    list.addEventListener('click', (e) => {
      const d = e.target.closest('.sc-ch'); if (!d) return; const i = +d.dataset.ch;
      const mv = e.target.closest('[data-mv]'), rm = e.target.closest('[data-rmch]');
      if (!mv && !rm) return;
      e.preventDefault();
      const open = openSet();
      if (mv) { const j = i + +mv.dataset.mv; [scDraft[i], scDraft[j]] = [scDraft[j], scDraft[i]]; draw(new Set([...open].map((x) => (x === i ? j : x === j ? i : x)))); dirty(true); }
      if (rm) { if (!confirm(`Remove the "${scDraft[i].word || 'Untitled'}" chapter?`)) return; scDraft.splice(i, 1); draw(new Set([...open].filter((x) => x !== i).map((x) => (x > i ? x - 1 : x)))); dirty(true); }
    });
    $('#addCh').onclick = () => { if (scDraft.length >= SC_MAX) return toast(`Up to ${SC_MAX} chapters.`); scDraft.push(scBlank()); draw(new Set([scDraft.length - 1])); dirty(true); list.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    $('#saveSc').onclick = () => {
      const bad = scDraft.findIndex((c) => !String(c.word || '').trim() || !isHex(c.bg) || !c.img || !K.product(c.pid));
      if (bad > -1) {
        const c = scDraft[bad];
        const why = !String(c.word || '').trim() ? 'needs a category word' : !isHex(c.bg) ? 'needs a valid colour like #8e1519' : !c.img ? 'needs an image' : 'needs a product';
        draw(new Set([bad])); $$('.sc-ch', list)[bad].scrollIntoView({ behavior: 'smooth', block: 'center' });
        return toast(`Chapter ${bad + 1} ${why}.`);
      }
      scDraft.forEach((c) => ['word', 'l1', 'l2', 'text', 'tag', 'img'].forEach((k) => (c[k] = String(c[k] || '').trim())));
      const ct = K.content; ct.showcase = scDraft; K.content = ct;
      dirty(false); toast('Showcase saved — live on the homepage.');
    };
    $('#featList').onchange = (e) => { const id = e.target.dataset.feat; if (!id) return; const ps = K.products; ps.find((p) => p.id === id).featured = e.target.checked; K.products = ps; toast('Featured products updated.'); };
    draw();
  };
  addEventListener('beforeunload', (e) => { if (scDirty && location.hash.startsWith('#content')) { e.preventDefault(); e.returnValue = ''; } });

  V.club = () => {
    const evs = K.content.events, mem = store('members', []);
    return ph('Rider Club', 'Membership and community content', `<button class="btn primary" id="addEv">+ Publish event</button>`) +
      `<div class="cols"><div class="card"><div class="card-h"><h3>Events &amp; rides</h3></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Date</th><th>Event</th><th>Route / place</th><th class="num">Spots</th><th></th></tr></thead><tbody>
        ${evs.map((e, i) => `<tr><td>${e.date}</td><td><b>${esc(e.title)}</b></td><td>${esc(e.place)}</td><td class="num">${e.seats}</td><td><button class="btn sm danger" data-dev="${i}">Remove</button></td></tr>`).join('') || '<tr><td colspan="5" class="empty">No events.</td></tr>'}</tbody></table></div></div>
      <div class="card"><div class="card-h"><h3>New members</h3></div><div class="card-b">${mem.map((m) => `<div class="list-row"><span><b>${esc(m.name)}</b><br><small style="color:var(--muted)">${m.date}</small></span>${pill(m.tier === 'Rider' ? 'Active' : m.tier)}</div>`).join('') || '<p class="empty">Sign-ups from the Rider Club page appear here.</p>'}</div></div></div>`;
  };
  V.club.after = () => {
    $('.content').onclick = (e) => { const i = e.target.dataset.dev; if (i == null || !confirm('Remove this event?')) return; const ct = K.content; ct.events.splice(+i, 1); K.content = ct; route(true); };
    $('#addEv').onclick = () => {
      drawer('Publish event', `<div style="display:flex;flex-direction:column;gap:14px"><div class="field"><label>Title *</label><input class="input" id="et"></div><div class="field"><label>Route / place</label><input class="input" id="ep" placeholder="Ooty → Coonoor · 48 km"></div><div class="fgrid"><div class="field"><label>Date *</label><input class="input" id="ed" type="date"></div><div class="field"><label>Spots</label><input class="input" id="es" type="number" value="30"></div></div></div>`,
        `<button class="btn" id="cx">Cancel</button><button class="btn primary" id="cs">Publish</button>`);
      $('#cx').onclick = closeDrawer;
      $('#cs').onclick = () => { if (!$('#et').value.trim() || !$('#ed').value) return toast('Title and date are required.'); const ct = K.content; ct.events.push({ title: $('#et').value.trim(), place: $('#ep').value.trim(), date: $('#ed').value, seats: +$('#es').value || 0 }); ct.events.sort((a, b) => a.date.localeCompare(b.date)); K.content = ct; closeDrawer(); route(true); toast('Event published on the Rider Club page.'); };
    };
  };

  const seedReviews = [
    { product: 'ls2-ff353', name: 'Arjun K', rating: 5, text: 'Very quiet at speed, fits perfectly. Staff helped me pick the right size.', status: 'Pending' },
    { product: 'riding-jacket-pro', name: 'Meera N', rating: 4, text: 'Warm enough for early Ooty mornings. Sleeves run slightly long.', status: 'Approved' },
    { product: 're-gloves', name: 'Rahul S', rating: 5, text: 'Good grip and comfortable for long rides.', status: 'Pending' },
  ];
  V.reviews = () => { const rv = store('reviews', seedReviews);
    return ph('Reviews', 'Customer reviews and moderation', '') + `<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Product</th><th>Customer</th><th>Rating</th><th>Review</th><th>Status</th><th></th></tr></thead><tbody id="rtb">
      ${rv.map((r, i) => `<tr><td>${esc(itemName(r.product))}</td><td>${esc(r.name)}</td><td class="stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</td><td style="max-width:360px">${esc(r.text)}</td><td>${pill(r.status)}</td><td style="white-space:nowrap">${r.status !== 'Approved' ? `<button class="btn sm" data-rv="${i}" data-s="Approved">Approve</button>` : ''} ${r.status !== 'Rejected' ? `<button class="btn sm danger" data-rv="${i}" data-s="Rejected">Reject</button>` : ''}</td></tr>`).join('')}</tbody></table></div></div>`; };
  V.reviews.after = () => { $('#rtb').onclick = (e) => { const i = e.target.dataset.rv; if (i == null) return; const rv = store('reviews', seedReviews); rv[i].status = e.target.dataset.s; put('reviews', rv); route(true); toast('Review ' + e.target.dataset.s.toLowerCase() + '.'); }; };

  V.reports = () => {
    const orders = K.orders.filter((o) => o.status !== 'Cancelled');
    // Illustrative monthly trend (demo data) + real current-month total from website orders.
    const months = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'], demo = [42000, 51000, 47500, 63000, 71500], cur = orders.reduce((a, o) => a + o.total, 0);
    const vals = [...demo, cur], max = Math.max(...vals);
    const byProd = {}; orders.forEach((o) => o.items.forEach((i) => { byProd[i.id] = (byProd[i.id] || 0) + i.qty * i.price; }));
    const top = Object.entries(byProd).sort((a, b) => b[1] - a[1]).slice(0, 5), topMax = top.length ? top[0][1] : 1;
    const byCat = {}; orders.forEach((o) => o.items.forEach((i) => { const p = K.product(i.id); const c = p ? (K.category(p.category) || {}).name : 'Other'; byCat[c] = (byCat[c] || 0) + i.qty * i.price; }));
    return ph('Reports', 'Website sales and performance', `<button class="btn" id="csv">Export orders (CSV)</button>`) +
      `<div class="kpis"><div class="kpi"><span>Revenue (this month)</span><b>${inr(cur)}</b></div><div class="kpi"><span>Orders</span><b>${orders.length}</b></div><div class="kpi"><span>Avg. order value</span><b>${inr(orders.length ? Math.round(cur / orders.length) : 0)}</b></div><div class="kpi"><span>Store pickup share</span><b>${orders.length ? Math.round(orders.filter((o) => o.ship === 'Store pickup').length / orders.length * 100) : 0}%</b></div></div>
      <div class="cols"><div class="card"><div class="card-h"><h3>Monthly website revenue</h3><div class="legend"><span><i style="background:#ffd3bf"></i>Illustrative</span><span><i></i>This month</span></div></div><div class="card-b">
        <div class="bars">${vals.map((v, i) => `<div><em>${Math.round(v / 1000)}k</em><i class="${i < vals.length - 1 ? 'dim' : ''}" style="height:${Math.max(2, v / max * 150)}px"></i><span>${months[i]}</span></div>`).join('')}</div></div></div>
      <div class="card"><div class="card-h"><h3>Sales by category</h3></div><div class="card-b">${Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div class="list-row"><span>${esc(c)}</span><b>${inr(v)}</b></div>`).join('') || '<p class="empty">No sales yet.</p>'}</div></div></div>
      <div class="card"><div class="card-h"><h3>Top products</h3></div><div class="card-b">${top.map(([id, v]) => `<div style="margin-bottom:14px"><div style="display:flex;justify-content:space-between"><span>${esc(itemName(id))}</span><b>${inr(v)}</b></div><div class="meter"><i style="width:${v / topMax * 100}%"></i></div></div>`).join('') || '<p class="empty">No sales yet.</p>'}</div></div>`;
  };
  V.reports.after = () => { $('#csv').onclick = () => {
    const rows = [['Order', 'Date', 'Customer', 'Phone', 'Status', 'Fulfilment', 'Payment', 'Total']].concat(K.orders.map((o) => [o.id, o.date, o.customer, o.phone || '', o.status, o.ship, o.pay, o.total]));
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'kpr-orders.csv'; a.click(); }; };

  V.settings = () => ph('Settings', 'Website, payments and integrations', '') +
    `<div class="cols-2"><div class="card"><div class="card-h"><h3>Store details</h3></div><div class="card-b" style="display:flex;flex-direction:column;gap:14px">
      <div class="field"><label>Store name</label><input class="input" value="${esc(K.store.name)}" disabled></div>
      <div class="field"><label>Address</label><input class="input" value="${esc(K.store.address)}" disabled></div>
      <div class="fgrid"><div class="field"><label>Phone</label><input class="input" value="${esc(K.store.phone)}" disabled></div><div class="field"><label>WhatsApp</label><input class="input" value="+${esc(K.store.whatsapp)}" disabled></div></div>
      <span class="hint" style="font-size:12px;color:var(--dim)">Store details are set in <code>assets/js/data.js</code> → <code>KPR.store</code>.</span></div></div>
    <div class="card"><div class="card-h"><h3>Payments &amp; delivery</h3></div><div class="card-b">
      <div class="row-switch"><div><b>UPI</b><small>Via payment gateway (Razorpay / Cashfree)</small></div><label class="switch"><input type="checkbox" checked><span></span></label></div>
      <div class="row-switch"><div><b>Cards</b><small>Credit and debit cards</small></div><label class="switch"><input type="checkbox" checked><span></span></label></div>
      <div class="row-switch"><div><b>Cash on delivery</b><small>Also used for pay-at-store pickups</small></div><label class="switch"><input type="checkbox" checked><span></span></label></div>
      <div class="row-switch"><div><b>Free shipping threshold</b><small>Orders above ₹2,999</small></div><span>₹99 below</span></div></div></div></div>
    <div class="card" style="margin-top:16px"><div class="card-h"><h3>Spoaxio integration</h3>${pill('Active')}</div><div class="card-b">
      <div class="tbl-wrap" style="margin-bottom:16px"><table class="tbl"><thead><tr><th>Website action</th><th>Handled by Spoaxio</th></tr></thead><tbody>
        ${[['Customer enquiry', 'CRM'], ['Online order', 'Sales / order management'], ['Product stock', 'Inventory'], ['Product price', 'Product database'], ['Customer details', 'CRM'], ['Website sale', 'Sales reports'], ['Store purchase', 'POS']].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table></div>
      <div class="arch">KPR Website (frontend)
        │
        ▼
Secure Website API  ── auth, rate limits, stock reservation
        │
        ▼
Spoaxio Backend
   ├── Product database
   ├── Inventory  ◄── atomic reserve on checkout (no oversell)
   ├── CRM
   └── Online orders
        │  sync queue
        ▼
Existing offline POS  (keeps working without internet)</div>
    </div></div>
    <div class="card" style="margin-top:16px"><div class="card-h"><h3>Demo data</h3></div><div class="card-b" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><span style="color:var(--muted)">This prototype stores changes in your browser. Reset to restore sample products, orders and content.</span><button class="btn danger" id="reset">Reset demo data</button></div></div>`;
  V.settings.after = () => { $('#reset').onclick = () => { if (!confirm('Reset all demo products, orders and content?')) return; K.reset(); ['enquiries', 'members', 'reviews'].forEach((k) => localStorage.removeItem('kpr_v2_' + k)); toast('Demo data reset.'); route(true); }; };

  // ---------- router ----------
  function nav(active) {
    const newOrders = K.orders.filter((o) => o.status === 'New').length;
    $('#sideNav').innerHTML = NAV.map(([k, t]) => `<a href="#${k}" class="${k === active ? 'active' : ''}">${ICONS[k]}${t}${k === 'orders' && newOrders ? `<span class="n">${newOrders}</span>` : ''}</a>`).join('');
  }
  function route(keepScroll) {
    const [view, arg] = (location.hash.slice(1) || 'dashboard').split('/');
    const fn = V[view] || V.dashboard;
    nav(V[view] ? view : 'dashboard');
    const y = scrollY;
    $('#view').innerHTML = fn(arg);
    if (fn.after) fn.after(arg);
    document.title = (NAV.find((n) => n[0] === view) || ['', 'Dashboard'])[1] + ' · KPR Admin';
    if (keepScroll === true) scrollTo(0, y); else scrollTo(0, 0);
    $('#side').classList.remove('open');
  }
  addEventListener('hashchange', (e) => {
    if (scDirty && e.oldURL.includes('#content') && !location.hash.startsWith('#content')) {
      if (!confirm('You have unsaved showcase changes. Leave without saving?')) { history.replaceState(null, '', e.oldURL); return; }
      scDirty = false;
    }
    closeDrawer(); route();
  });
  $('#burger').onclick = () => $('#side').classList.toggle('open');
  $('#gsearch').onkeydown = (e) => { if (e.key !== 'Enter') return; const q = e.target.value.trim(); const o = K.orders.find((x) => x.id.toLowerCase() === q.replace('#', '').toLowerCase()); if (o) { location.hash = '#orders'; setTimeout(() => openOrder(o.id), 50); } else { location.hash = '#products'; setTimeout(() => { const i = $('#pq'); if (i) { i.value = q; i.dispatchEvent(new Event('input')); } }, 50); } };
  route();
})();
