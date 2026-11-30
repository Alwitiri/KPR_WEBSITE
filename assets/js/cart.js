/* Cart totals + coupons (shared by cart and checkout) */
(function () {
  const K = window.KPR;
  const FREE_SHIP = 2999, SHIP = 99;
  const getCoupon = () => { try { return sessionStorage.getItem('kpr_coupon') || ''; } catch (e) { return ''; } };
  const setCoupon = (c) => { try { c ? sessionStorage.setItem('kpr_coupon', c) : sessionStorage.removeItem('kpr_coupon'); } catch (e) {} };

  window.KPRCart = {
    lines() { return K.cart.map((l) => Object.assign({}, l, { p: K.product(l.id) })).filter((l) => l.p); },
    change(i, d) { const c = K.cart; const p = K.product(c[i].id); c[i].qty = Math.max(1, Math.min(p ? p.stock : 1, c[i].qty + d)); K.cart = c; },
    remove(i) { const c = K.cart; c.splice(i, 1); K.cart = c; },
    applyCoupon(code) {
      code = String(code || '').trim().toUpperCase();
      if (!code) { setCoupon(''); return { ok: true, msg: 'Coupon removed.' }; }
      const c = K.content.coupons.find((x) => x.code === code);
      if (!c || !c.active) return { ok: false, msg: 'That coupon code isn\'t valid.' };
      if (new Date(c.expires + 'T23:59:59') < new Date()) return { ok: false, msg: 'That coupon has expired.' };
      setCoupon(code); return { ok: true, msg: `Coupon ${code} applied.` };
    },
    totals(pickup) {
      const sub = this.lines().reduce((a, l) => a + K.priceOf(l.p) * l.qty, 0);
      const code = getCoupon(); const c = K.content.coupons.find((x) => x.code === code && x.active);
      const discount = c ? Math.min(sub, c.type === 'percent' ? Math.round((sub * c.value) / 100) : c.value) : 0;
      const ship = pickup || sub - discount >= FREE_SHIP || sub === 0 ? 0 : SHIP;
      return { sub, discount, coupon: c ? code : '', ship, total: sub - discount + ship };
    },
    clear() { K.cart = []; setCoupon(''); },
  };
})();
