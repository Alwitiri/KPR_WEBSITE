# KPR Pitshop N Sportz — Website & Admin (front-end prototype)

Static HTML/CSS/JS with no build step. Serve the folder with any web server, for example:

```
python -m http.server 8090
```

Then open http://localhost:8090 (storefront) and http://localhost:8090/admin/ (admin).

## Pages
| Storefront | Admin (`admin/`, hash routes) |
|---|---|
| `index.html` home: scroll showcase (each scroll step = next category, colour changes per product; chapters editable in Admin → Website Content), marquee, pinned horizontal category scroller, featured, brands, Rider Club, store | Dashboard |
| `shop.html` all products + filters/sort (`?cat=`, `?brand=`, `?q=`) | Products (list + add/edit editor) |
| `product.html?id=` details, variants, specs | Categories / subcategories |
| `cart.html`, `checkout.html` (coupon, delivery or pickup, payment) | Orders (New → Confirmed → Processing → Shipped/Ready → Completed, cancel) |
| `account.html` OTP sign-in, orders and tracking, profile, addresses | Customers & enquiries, Inventory, Offers & Coupons |
| `about.html` (+ `#services`), `contact.html`, `rider-club.html` | Website Content (showcase chapters, featured), Rider Club, Reviews, Reports, Settings |

## Data
`assets/js/data.js` holds the sample catalogue, orders, showcase chapters, coupons, events and store details (`KPR.store`: **the address, phone and WhatsApp number are placeholders**).
Changes are saved in `localStorage`, so the admin and the storefront share state in the same browser. That's for demo only.
For production, replace the `KPR` getters and setters with calls to the Secure Website API → Spoaxio (products, inventory, CRM, orders). Checkout must reserve stock atomically there.

## Images
- Product photos come from Unsplash (free under the Unsplash License) and load from `images.unsplash.com`. They are representative stock photos, **not the exact branded products**. Replace them with KPR's own product photography (in the admin, Products → Edit → images).
- The hero, community, store and category images in `assets/img/` are cut from the design mockup and are low resolution. Replace them with real high-res photos.
