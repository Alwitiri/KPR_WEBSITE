/* KPR shared data layer.
 * Demo only: data lives in localStorage so the admin panel and the storefront
 * share state in one browser. In production these calls go to the
 * Secure Website API -> Spoaxio backend (products, inventory, CRM, orders).
 */
(function () {
  const IMG = (p) => /^https?:/.test(p) ? p : (window.KPR_BASE || '') + 'assets/img/' + p;
  // Product photography: Unsplash (free under the Unsplash License). Replace with KPR's own shots when available.
  const US = (id) => 'https://images.unsplash.com/photo-' + id + '?auto=format&fit=crop&w=900&h=900&q=80';

  const categories = [
    { id: 'helmets', name: 'Helmets', img: 'c-helmet.jpg', parent: null },
    { id: 'riding-gear', name: 'Riding Jackets', img: 'c-gear.jpg', parent: null },
    { id: 'gloves', name: 'Gloves', img: 'c-gloves.jpg', parent: null },
    { id: 'accessories', name: 'Bike Accessories', img: 'c-accessories.jpg', parent: null },
    { id: 'spare-parts', name: 'Spare Parts', img: 'c-parts.jpg', parent: null },
    { id: 'boots', name: 'Riding Boots', img: 'c-gear.jpg', parent: null },
    { id: 'maintenance', name: 'Maintenance', img: 'c-maintenance.jpg', parent: null },
  ];

  const P = (o) => Object.assign({ status: 'published', featured: false, badge: '', variants: {}, specs: {}, images: [] }, o);
  const products = [
    P({ id: 'ls2-ff353', sku: 'HLM-LS2-353', name: 'LS2 FF353 Helmet', brand: 'LS2', category: 'helmets', price: 10999, sale: 8499, stock: 14, featured: true, badge: 'New', images: [US('1571819507488-0e1dfe7cc22d'), US('1494030575520-dd03dd6aeb04'), US('1590506995460-d0d9892b54da')], variants: { Size: ['S', 'M', 'L', 'XL'], Colour: ['Black/Red', 'Matte Black'] }, specs: { Shell: 'HPTT Polycarbonate', Certification: 'ISI & DOT', Weight: '1450 g ± 50 g', Visor: 'Anti-scratch, Pinlock ready', Ventilation: 'Dynamic Flow-Through', Warranty: '1 Year' }, desc: 'A full-face helmet built for everyday riders who want race-bred aerodynamics, a quiet cabin and a quick-release visor at a sensible price.' }),
    P({ id: 're-gloves', sku: 'GLV-RE-001', name: 'Royal Enfield Gloves', brand: 'Royal Enfield', category: 'gloves', price: 1999, sale: 0, stock: 32, featured: true, images: [US('1642850470069-769d2dcc85f8'), US('1545284662-c3dda8bd045d')], variants: { Size: ['S', 'M', 'L', 'XL'] }, specs: { Material: 'Leather & textile', Protection: 'Hard knuckle', 'Touchscreen tip': 'Yes', Warranty: '6 Months' }, desc: 'Full-gauntlet riding gloves with hard knuckle protection, pre-curved fingers and a touchscreen-friendly tip.' }),
    P({ id: 'riding-jacket-pro', sku: 'JKT-KPR-PRO', name: 'Riding Jacket Pro', brand: 'Axor', category: 'riding-gear', price: 7499, sale: 0, stock: 6, featured: true, images: [US('1727515546577-f7d82a47b51d'), US('1551028719-00167b16eac5'), US('1688126645209-1a3dfea64c08')], variants: { Size: ['M', 'L', 'XL', 'XXL'], Colour: ['Stealth Black'] }, specs: { Shell: '600D Cordura', Armour: 'CE Level 2 shoulder & elbow', 'Back protector': 'Pocket included', Liner: 'Removable thermal', Waterproof: 'Yes' }, desc: 'All-season touring jacket with CE Level 2 armour, removable thermal liner and reflective panels for night rides.' }),
    P({ id: 'akrapovic-exhaust', sku: 'EXH-AKR-390', name: 'Akrapovic Exhaust', brand: 'Akrapovic', category: 'spare-parts', price: 45999, sale: 0, stock: 2, featured: true, images: [US('1786011625634-872c2772b79b'), US('1763244737839-220b4cd0259e')], variants: { Fitment: ['KTM Duke 390', 'KTM RC 390'] }, specs: { Material: 'Titanium / Carbon', Type: 'Slip-on', 'Weight saving': '~2.1 kg', Installation: 'Free at KPR store' }, desc: 'Slip-on titanium silencer with carbon end cap. Deeper note, lower weight. Installation included when fitted at our Ooty showroom.' }),
    P({ id: 'axor-apex', sku: 'HLM-AXR-APX', name: 'Axor Apex Venomous', brand: 'Axor', category: 'helmets', price: 6890, sale: 5990, stock: 9, badge: 'Sale', images: [US('1627530980937-b8721b91506a'), US('1611004061856-ccc3cbe944b2')], variants: { Size: ['M', 'L', 'XL'] }, specs: { Shell: 'Thermoplastic', Certification: 'ISI & DOT', Visor: 'Clear + smoke' }, desc: 'Sharp-looking sport helmet with dual-visor system and removable washable liner.' }),
    P({ id: 'alpine-sp8', sku: 'GLV-ALP-SP8', name: 'Alpinestars SP-8 v3', brand: 'Alpinestars', category: 'gloves', price: 8999, sale: 7999, stock: 4, images: [US('1792591965213-0df73aff658d'), US('1605669226801-86285dacf048')], variants: { Size: ['M', 'L', 'XL'] }, specs: { Material: 'Goatskin leather', Protection: 'Knuckle & palm sliders' }, desc: 'Sport-touring leather gloves with knuckle and palm sliders.' }),
    P({ id: 'phone-mount', sku: 'ACC-MNT-ALU', name: 'Alloy Phone Mount', brand: 'KPR', category: 'accessories', price: 1499, sale: 1199, stock: 40, images: [US('1770923898118-b4f25f7e18eb'), US('1570103365800-63a54fd42d04')], specs: { Material: 'CNC aluminium', Fit: 'Handlebar 22–32 mm' }, desc: 'Vibration-damped CNC aluminium phone mount with one-hand lock.' }),
    P({ id: 'tank-bag', sku: 'ACC-TNK-12L', name: 'Magnetic Tank Bag 12L', brand: 'KPR', category: 'accessories', price: 2799, sale: 0, stock: 0, images: [US('1792838701039-7974cde7297a'), US('1747174474508-4fa5e6a93d22')], specs: { Capacity: '12 L', Mount: 'Magnetic', 'Rain cover': 'Included' }, desc: 'Expandable magnetic tank bag with map pocket and rain cover.' }),
    P({ id: 'sprocket-kit', sku: 'SPR-DID-428', name: 'DID Chain & Sprocket Kit', brand: 'DID', category: 'spare-parts', price: 5499, sale: 0, stock: 11, images: [US('1769537754999-724044ec2e32'), US('1525207106105-b340f7384b30')], variants: { Fitment: ['Duke 200', 'Duke 250', 'Classic 350'] }, specs: { Chain: 'O-ring 520', Sprockets: 'Front + rear' }, desc: 'Long-life O-ring chain with matched front and rear sprockets.' }),
    P({ id: 'brake-pads', sku: 'SPR-BRK-EBC', name: 'EBC Sintered Brake Pads', brand: 'EBC', category: 'spare-parts', price: 1899, sale: 0, stock: 25, images: [US('1770400770192-05b8b1cdb8fb'), US('1784058792045-e3259b92553f')], specs: { Compound: 'Sintered HH', Position: 'Front' }, desc: 'Sintered HH brake pads for strong, consistent stopping in wet and dry.' }),
    P({ id: 'motul-7100', sku: 'MNT-MTL-7100', name: 'Motul 7100 10W50 (1L)', brand: 'Motul', category: 'maintenance', price: 1150, sale: 990, stock: 60, images: [US('1613214293055-5678e2f6d7de'), US('1590227763209-821c686b932f')], specs: { Type: '100% synthetic', Viscosity: '10W-50', Volume: '1 L' }, desc: 'Fully synthetic 4-stroke engine oil with ester technology.' }),
    P({ id: 'chain-kit', sku: 'MNT-CLN-KIT', name: 'Chain Clean & Lube Kit', brand: 'Motul', category: 'maintenance', price: 899, sale: 0, stock: 3, images: [US('1769028886710-3ecefa6d0acd'), US('1746014994978-4591e956d2d0')], specs: { Includes: 'Cleaner, lube, brush' }, desc: 'Everything you need to keep your drive chain clean and quiet.' }),
    P({ id: 'touring-boots', sku: 'BTS-AXR-TRV', name: 'Axor Touring Boots', brand: 'Axor', category: 'boots', price: 6499, sale: 0, stock: 7, images: [US('1725387023639-28e9a42a83b1'), US('1775900556949-4e66ba28abc2')], variants: { Size: ['7', '8', '9', '10', '11'] }, specs: { Upper: 'Microfibre', Waterproof: 'Yes', Protection: 'Ankle & shin' }, desc: 'Waterproof touring boots with ankle and shin protection.' }),
  ];

  const seedOrders = [
    { id: 'KPR1042', customer: 'Arjun Kumar', phone: '+91 98xxx xx210', date: '2026-11-29', items: [{ id: 'ls2-ff353', qty: 1, variant: 'M / Black/Red', price: 8499 }], total: 8499, status: 'New', pay: 'UPI', ship: 'Delivery' },
    { id: 'KPR1041', customer: 'Meera Nair', phone: '+91 94xxx xx118', date: '2026-11-29', items: [{ id: 're-gloves', qty: 2, variant: 'L', price: 1999 }], total: 3998, status: 'Confirmed', pay: 'Card', ship: 'Store pickup' },
    { id: 'KPR1040', customer: 'Rahul S', phone: '+91 90xxx xx775', date: '2026-11-28', items: [{ id: 'riding-jacket-pro', qty: 1, variant: 'XL', price: 7499 }], total: 7499, status: 'Processing', pay: 'UPI', ship: 'Delivery' },
    { id: 'KPR1039', customer: 'Fathima R', phone: '+91 99xxx xx402', date: '2026-11-27', items: [{ id: 'motul-7100', qty: 3, variant: '', price: 990 }], total: 2970, status: 'Shipped', pay: 'COD', ship: 'Delivery' },
    { id: 'KPR1038', customer: 'Vikram P', phone: '+91 97xxx xx051', date: '2026-11-26', items: [{ id: 'akrapovic-exhaust', qty: 1, variant: 'KTM Duke 390', price: 45999 }], total: 45999, status: 'Completed', pay: 'Card', ship: 'Store pickup' },
  ];

  const SC = (id) => 'https://images.unsplash.com/photo-' + id + '?auto=format&fit=crop&w=1000&h=1000&q=80';
  // Homepage scroll showcase chapters (editable in Admin > Website Content)
  const seedShowcase = [
    { word: 'Helmets', cat: 'helmets', pid: 'ls2-ff353', img: SC('1571819507488-0e1dfe7cc22d'), bg: '#8e1519', l1: 'Stand out', l2: 'without trying', text: 'ISI & DOT certified full-face, modular and adventure helmets — fitted by riders who know Nilgiris weather.', sw: ['#c8161d', '#111111', '#e9e9e9'], tag: 'New season' },
    { word: 'Jackets', cat: 'riding-gear', pid: 'riding-jacket-pro', img: SC('1727515546577-f7d82a47b51d'), bg: '#141416', l1: 'Armour that', l2: 'looks sharp', text: 'CE Level 2 armour, removable thermal liners and reflective panels for those foggy ghat-road mornings.', sw: ['#111111', '#3a3a3a', '#ff5a14'], tag: 'CE Level 2' },
    { word: 'Gloves', cat: 'gloves', pid: 'alpine-sp8', img: SC('1792591965213-0df73aff658d'), bg: '#6d4524', l1: 'Grip every', l2: 'hairpin', text: 'Hard-knuckle leather and textile gloves with palm sliders and touchscreen tips.', sw: ['#111111', '#f2f2f2', '#a0682f'], tag: 'Touchscreen tips' },
    { word: 'Exhausts', cat: 'spare-parts', pid: 'akrapovic-exhaust', img: SC('1786011625634-872c2772b79b'), bg: '#3e444c', l1: 'The sound', l2: 'of power', text: 'Titanium and carbon slip-ons from Akrapovič and more — installed free at our Ooty pitshop.', sw: ['#9aa0a8', '#1b1b1b', '#3b4fa0'], tag: 'Free fitting' },
    { word: 'Parts', cat: 'spare-parts', pid: 'sprocket-kit', img: SC('1525207106105-b340f7384b30'), bg: '#d9500f', l1: 'Built to', l2: 'go the distance', text: 'Genuine chains, sprockets, brakes and filters for KTM, Royal Enfield, Bajaj, TVS and Yamaha.', sw: ['#d4a017', '#111111', '#c0c0c0'], tag: 'Genuine OEM' },
    { word: 'Boots', cat: 'boots', pid: 'touring-boots', img: SC('1725387023639-28e9a42a83b1'), bg: '#34402c', l1: 'Every road,', l2: 'every season', text: 'Waterproof touring boots with ankle and shin protection that stay comfortable all day.', sw: ['#111111', '#4a3a2a', '#6b7a52'], tag: 'Waterproof' },
  ];

  const seedContent = {
    showcase: seedShowcase,
    coupons: [
      { code: 'RIDER10', type: 'percent', value: 10, expires: '2026-12-31', active: true, uses: 34 },
      { code: 'CLUB500', type: 'flat', value: 500, expires: '2027-01-15', active: true, uses: 12 },
    ],
    events: [
      { date: '2026-12-14', title: 'Nilgiris Sunrise Ride', place: 'Ooty → Avalanche Lake · 62 km', seats: 40 },
      { date: '2026-12-28', title: 'Year-End Service Camp', place: 'KPR Showroom, Ooty', seats: 60 },
      { date: '2027-01-18', title: 'Coonoor Coffee Run', place: 'Ooty → Coonoor · 48 km', seats: 30 },
    ],
  };

  const KEY = 'kpr_v2_';
  const load = (k, d) => { try { const v = localStorage.getItem(KEY + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) {} };

  const KPR = {
    IMG,
    get categories() { return load('categories', categories); },
    set categories(v) { save('categories', v); },
    get products() { return load('products', products); },
    set products(v) { save('products', v); },
    get orders() { return load('orders', seedOrders); },
    set orders(v) { save('orders', v); },
    // Fill in sections added after a browser saved older content.
    get content() { return Object.assign(JSON.parse(JSON.stringify(seedContent)), load('content', {})); },
    set content(v) { save('content', v); },
    get cart() { return load('cart', []); },
    set cart(v) { save('cart', v); document.dispatchEvent(new CustomEvent('kpr:cart')); },
    reset() { ['categories', 'products', 'orders', 'content'].forEach((k) => localStorage.removeItem(KEY + k)); },

    product(id) { return this.products.find((p) => p.id === id); },
    category(id) { return this.categories.find((c) => c.id === id); },
    priceOf(p) { return p.sale && p.sale < p.price ? p.sale : p.price; },
    inr(n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); },
    stockState(p) { return p.stock <= 0 ? 'out' : p.stock <= 5 ? 'low' : 'in'; },
    esc(s) { return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
    store: {
      name: 'KPR Pitshop N Sportz',
      address: 'Commercial Road, Ooty, The Nilgiris, Tamil Nadu 643001',
      phone: '+91 00000 00000',
      whatsapp: '910000000000',
      email: 'hello@kprpitshop.in',
      hours: [['Mon – Sat', '9:30 AM – 8:30 PM'], ['Sunday', '10:00 AM – 2:00 PM']],
    },
  };
  window.KPR = KPR;
})();
