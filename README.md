# Kala Desk — Mini E-Commerce App

A responsive, vanilla HTML/CSS/JavaScript mini e-commerce storefront built for **InternCircle FullStack Web Development — Project 05**.

> **Submission Note:**
> - **Option chosen:** **Mini E-Commerce App** (with dynamic JS product catalog, persistent shopping cart, and `<dialog>` checkout preview).
> - **How totals are calculated:**
>   1. All product prices are stored as plain numbers (INR) in `js/data.js` and formatted strictly at display time via `toLocaleString('en-IN', { style: 'currency', currency: 'INR' })`.
>   2. The cart is stored as an object keyed by numeric **product ID** (not array index) in `localStorage`. Lookups always use `PRODUCTS.find(p => p.id === Number(id))`.
>   3. **Subtotal** is computed with `reduce()` as the sum of `product.price * quantity` across all items in the cart.
>   4. **Optional promo discount:** Entering `INTERN10` applies **10% off** the subtotal when the subtotal is **₹1,000 or more**.
>   5. **Delivery fee:** Orders under **₹150** (after any discount) incur a flat **₹40.00** delivery fee; orders of **₹150 or more** qualify for **FREE delivery (₹0.00)**, and an empty cart shows **₹0.00**.
>   6. **Grand Total** = `Subtotal - Discount + Delivery`.
> - **Demo Checkout:** The checkout preview uses a native HTML `<dialog>` element and is clearly marked as a demonstration — no payment is taken and no card/UPI details are collected.

## Features

- **12 curated studio & desk products** rendered dynamically from `PRODUCTS` in `js/data.js`
- **Category filtering, live search, and sorting** (Featured, Price Low→High, Price High→Low, Name A–Z)
- **Product quick-view `<dialog>`** with specifications and instant add-to-cart
- **Interactive cart table** with quantity `−` / `+` buttons, line totals, individual item removal, clear cart, and a friendly empty-cart state
- **Free delivery progress bar** tracking progress toward the ₹150 free delivery threshold
- **Optional promo code support** (`INTERN10` for 10% off ₹1,000+)
- **Persistent state** via `localStorage` so the cart and promo code survive page reloads
- **Native `<dialog>` Checkout Preview** with itemized order summary, demo-only notice, optional name/city fields (zero payment fields), and mock confirmation receipt
- **Responsive layout** tailored for desktop, tablet, and mobile screens

## Project Structure

```
Project 5/
├── index.html          # Semantic layout, catalog, cart table & <dialog> modals
├── css/
│   └── styles.css      # Editorial theme, responsive grid & mobile cart table
├── js/
│   ├── data.js         # Product array (12 items, numeric INR prices) & pricing rules
│   ├── cart.js         # Cart state helpers, reduce() total calculations & localStorage
│   └── app.js          # Dynamic rendering, event delegation, filters, dialogs & toasts
├── assets/
│   └── images/         # Studio product photography
└── README.md
```

## Running Locally

Open `index.html` using **VS Code Live Server** (or any static server, e.g. `npx serve .` or `python -m http.server 8000`). No build step or external backend is required.

## Deploying Live

This project is pure static HTML, CSS, and JavaScript, so it can be deployed directly to **GitHub Pages**, **Netlify**, or **Vercel** with zero configuration.
