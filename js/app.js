/**
 * Kala Desk — Interactive Storefront Controller
 * ---------------------------------------------
 * Handles dynamic catalog rendering, category filtering, search, sorting,
 * event-delegated cart actions, promo codes, product quick-view modal,
 * native <dialog> checkout preview, and toast notifications.
 */

(function () {
  "use strict";

  // Application State
  let cart = loadCart();
  let promoCode = loadPromoCode();
  let activeCategory = "All";
  let searchQuery = "";
  let sortMode = "featured";
  let toastTimer = null;
  let lastTriggerEl = null;

  // Cached DOM References
  const el = {
    categoryFilters: document.getElementById("category-filters"),
    searchInput: document.getElementById("search-input"),
    sortSelect: document.getElementById("sort-select"),
    productGrid: document.getElementById("product-grid"),
    resultCount: document.getElementById("result-count"),
    emptySearch: document.getElementById("empty-search"),
    resetFiltersBtn: document.getElementById("reset-filters-btn"),

    headerCartBtn: document.getElementById("header-cart-btn"),
    headerCartCount: document.getElementById("header-cart-count"),
    headerCartTotal: document.getElementById("header-cart-total"),
    heroCartCount: document.getElementById("hero-cart-count"),

    mobileCartBar: document.getElementById("mobile-cart-bar"),
    mobileBarCount: document.getElementById("mobile-bar-count"),
    mobileBarTotal: document.getElementById("mobile-bar-total"),

    clearCartBtn: document.getElementById("clear-cart-btn"),
    emptyCart: document.getElementById("empty-cart"),
    cartTableWrap: document.getElementById("cart-table-wrap"),
    cartTbody: document.getElementById("cart-tbody"),

    deliveryProgressBox: document.getElementById("delivery-progress-box"),
    deliveryProgressText: document.getElementById("delivery-progress-text"),
    deliveryProgressbar: document.getElementById("delivery-progressbar"),
    deliveryProgressFill: document.getElementById("delivery-progress-fill"),

    promoForm: document.getElementById("promo-form"),
    promoInput: document.getElementById("promo-input"),
    promoFeedback: document.getElementById("promo-feedback"),
    activePromoChip: document.getElementById("active-promo-chip"),
    activePromoText: document.getElementById("active-promo-text"),
    removePromoBtn: document.getElementById("remove-promo-btn"),

    summaryItemCount: document.getElementById("summary-item-count"),
    summarySubtotal: document.getElementById("summary-subtotal"),
    summaryDiscountRow: document.getElementById("summary-discount-row"),
    summaryDiscount: document.getElementById("summary-discount"),
    summaryDelivery: document.getElementById("summary-delivery"),
    summaryTotal: document.getElementById("summary-total"),
    checkoutBtn: document.getElementById("checkout-btn"),

    productDialog: document.getElementById("product-dialog"),
    quickviewBody: document.getElementById("quickview-body"),

    checkoutDialog: document.getElementById("checkout-dialog"),
    checkoutReviewView: document.getElementById("checkout-review-view"),
    checkoutSuccessView: document.getElementById("checkout-success-view"),
    checkoutTbody: document.getElementById("checkout-tbody"),
    modalSubtotal: document.getElementById("modal-subtotal"),
    modalDiscountRow: document.getElementById("modal-discount-row"),
    modalPromoCode: document.getElementById("modal-promo-code"),
    modalDiscount: document.getElementById("modal-discount"),
    modalDelivery: document.getElementById("modal-delivery"),
    modalTotal: document.getElementById("modal-total"),
    demoCheckoutForm: document.getElementById("demo-checkout-form"),
    demoName: document.getElementById("demo-name"),
    demoCity: document.getElementById("demo-city"),
    receiptMessage: document.getElementById("receipt-message"),
    receiptOrderId: document.getElementById("receipt-order-id"),
    receiptItemCount: document.getElementById("receipt-item-count"),
    receiptTotal: document.getElementById("receipt-total"),
    continueShoppingBtn: document.getElementById("continue-shopping-btn"),

    toast: document.getElementById("toast")
  };

  /* -------------------- Cart Actions (Required API) -------------------- */

  function addToCart(id) {
    const product = getProductById(id);
    if (!product) return;

    cart[product.id] = (cart[product.id] || 0) + 1;
    save();
    bumpBadge();
    showToast(`Added ${product.name} to cart`);
  }

  function changeQuantity(id, delta) {
    const product = getProductById(id);
    if (!product) return;

    const nextQty = (cart[product.id] || 0) + delta;
    if (nextQty <= 0) {
      delete cart[product.id];
      showToast(`Removed ${product.name} from cart`);
    } else {
      cart[product.id] = nextQty;
    }
    save();
  }

  function removeItem(id) {
    const product = getProductById(id);
    if (!product || !cart[product.id]) return;

    delete cart[product.id];
    save();
    showToast(`Removed ${product.name}`);
  }

  function clearCart(silent = false) {
    cart = {};
    if (!silent) {
      showToast("Cart cleared");
    }
    save();
  }

  function save() {
    persistState(cart, promoCode);
    render();
  }

  /* -------------------- Helpers -------------------- */

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message) {
    if (!el.toast) return;
    el.toast.textContent = message;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
    }, 2400);
  }

  function bumpBadge() {
    el.headerCartCount.classList.remove("bump");
    // Trigger reflow so the animation replays on consecutive clicks
    void el.headerCartCount.offsetWidth;
    el.headerCartCount.classList.add("bump");
    setTimeout(() => el.headerCartCount.classList.remove("bump"), 250);
  }

  function getFilteredProducts() {
    const q = searchQuery.trim().toLowerCase();

    const filtered = PRODUCTS.filter((product) => {
      const matchesCat = activeCategory === "All" || product.category === activeCategory;
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.shortDesc.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });

    const sorted = filtered.slice();
    if (sortMode === "price-asc") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortMode === "price-desc") {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortMode === "name-asc") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    }
    return sorted;
  }

  /* -------------------- Rendering -------------------- */

  function renderCategoryPills() {
    const categories = ["All", ...new Set(PRODUCTS.map((p) => p.category))];
    el.categoryFilters.innerHTML = categories
      .map((cat) => {
        const isActive = cat === activeCategory;
        return `
          <button
            type="button"
            class="filter-pill ${isActive ? "active" : ""}"
            data-category="${escapeHTML(cat)}"
            aria-pressed="${isActive}"
          >
            ${escapeHTML(cat)}
          </button>
        `;
      })
      .join("");
  }

  function renderCatalogue() {
    const list = getFilteredProducts();
    el.resultCount.textContent = `Showing ${list.length} of ${PRODUCTS.length} items`;

    if (list.length === 0) {
      el.productGrid.innerHTML = "";
      el.emptySearch.hidden = false;
      return;
    }

    el.emptySearch.hidden = true;
    el.productGrid.innerHTML = list
      .map((product) => {
        const qtyInCart = cart[product.id] || 0;
        const badgeHtml = product.badge
          ? `<span class="product-badge">${escapeHTML(product.badge)}</span>`
          : "";
        const btnLabel = qtyInCart > 0 ? `Add More (${qtyInCart})` : "Add to Cart";

        return `
          <article class="product-card" data-product-id="${product.id}">
            <button
              type="button"
              class="product-media"
              data-action="quickview"
              data-product-id="${product.id}"
              aria-label="View details for ${escapeHTML(product.name)}"
            >
              <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.imageAlt)}" loading="lazy" />
              ${badgeHtml}
            </button>

            <div class="product-body">
              <span class="product-category">${escapeHTML(product.category)}</span>
              <h3 class="product-title">
                <button type="button" data-action="quickview" data-product-id="${product.id}">
                  ${escapeHTML(product.name)}
                </button>
              </h3>
              <p class="product-desc">${escapeHTML(product.shortDesc)}</p>
              <div class="product-footer">
                <span class="product-price">${formatINR(product.price)}</span>
                <button
                  type="button"
                  class="add-btn ${qtyInCart > 0 ? "in-cart" : ""}"
                  data-action="add"
                  data-product-id="${product.id}"
                >
                  ${btnLabel}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderCartAndTotals() {
    const t = calculateTotals(cart, promoCode);
    const hasItems = t.items.length > 0;

    // Header & Hero Badges
    el.headerCartCount.textContent = String(t.itemCount);
    el.headerCartTotal.textContent = formatINR(t.total);
    el.heroCartCount.textContent = String(t.itemCount);

    // Mobile Sticky Bar
    el.mobileCartBar.hidden = !hasItems;
    document.body.classList.toggle("has-cart-items", hasItems);
    el.mobileBarCount.textContent = `${t.itemCount} ${t.itemCount === 1 ? "item" : "items"}`;
    el.mobileBarTotal.textContent = formatINR(t.total);

    // Cart Table vs Empty State
    el.emptyCart.hidden = hasItems;
    el.cartTableWrap.hidden = !hasItems;
    el.clearCartBtn.hidden = !hasItems;
    el.checkoutBtn.disabled = !hasItems;

    if (hasItems) {
      el.cartTbody.innerHTML = t.items
        .map(
          ({ id, product, qty, lineTotal }) => `
            <tr data-product-id="${id}">
              <td data-label="Product">
                <div class="cart-item-cell">
                  <img
                    class="cart-thumb"
                    src="${escapeHTML(product.image)}"
                    alt="${escapeHTML(product.imageAlt)}"
                  />
                  <div>
                    <span class="cart-item-name">${escapeHTML(product.name)}</span>
                    <span class="cart-item-cat">${escapeHTML(product.category)}</span>
                  </div>
                </div>
              </td>
              <td data-label="Unit Price" class="num-col">${formatINR(product.price)}</td>
              <td data-label="Quantity" class="qty-col">
                <div class="qty-stepper" role="group" aria-label="Quantity for ${escapeHTML(product.name)}">
                  <button
                    type="button"
                    class="qty-btn"
                    data-action="dec"
                    data-product-id="${id}"
                    aria-label="Decrease quantity of ${escapeHTML(product.name)}"
                  >−</button>
                  <span class="qty-value">${qty}</span>
                  <button
                    type="button"
                    class="qty-btn"
                    data-action="inc"
                    data-product-id="${id}"
                    aria-label="Increase quantity of ${escapeHTML(product.name)}"
                  >+</button>
                </div>
              </td>
              <td data-label="Line Total" class="num-col line-total">${formatINR(lineTotal)}</td>
              <td data-label="Remove" class="action-col">
                <button
                  type="button"
                  class="remove-btn"
                  data-action="remove"
                  data-product-id="${id}"
                  aria-label="Remove ${escapeHTML(product.name)} from cart"
                  title="Remove item"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M3 6h18" />
                    <path d="M8 6V4h8v2" />
                    <path d="m19 6-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                  </svg>
                </button>
              </td>
            </tr>
          `
        )
        .join("");
    } else {
      el.cartTbody.innerHTML = "";
    }

    // Free Delivery Progress Bar
    el.deliveryProgressFill.style.width = `${t.freeDeliveryProgress}%`;
    el.deliveryProgressbar.setAttribute("aria-valuenow", String(t.freeDeliveryProgress));

    if (!hasItems) {
      el.deliveryProgressBox.classList.remove("unlocked");
      el.deliveryProgressText.innerHTML = `Add items worth <strong>${formatINR(PRICING_RULES.freeDeliveryThreshold)}</strong> for free delivery.`;
    } else if (t.delivery === 0) {
      el.deliveryProgressBox.classList.add("unlocked");
      el.deliveryProgressText.textContent = "Free delivery unlocked on your order!";
    } else {
      el.deliveryProgressBox.classList.remove("unlocked");
      el.deliveryProgressText.innerHTML = `Add <strong>${formatINR(t.amountForFreeDelivery)}</strong> more for free delivery.`;
    }

    // Promo State
    if (promoCode) {
      el.activePromoChip.hidden = false;
      if (t.promo) {
        el.activePromoText.textContent = `${promoCode} applied (10% off)`;
        el.promoFeedback.textContent = `Saved ${formatINR(t.discount)} with ${promoCode}.`;
        el.promoFeedback.className = "promo-feedback success";
      } else if (t.promoAppliedButIneligible) {
        el.activePromoText.textContent = `${promoCode} saved`;
        el.promoFeedback.textContent = `Add ${formatINR(t.promoShortfall)} more to unlock 10% off.`;
        el.promoFeedback.className = "promo-feedback info";
      } else {
        el.activePromoText.textContent = `${promoCode} saved`;
        el.promoFeedback.textContent = "Valid on orders of ₹1,000 or more.";
        el.promoFeedback.className = "promo-feedback info";
      }
    } else {
      el.activePromoChip.hidden = true;
      if (el.promoFeedback.className !== "promo-feedback error") {
        el.promoFeedback.textContent = "";
        el.promoFeedback.className = "promo-feedback";
      }
    }

    // Totals Breakdown
    el.summaryItemCount.textContent = String(t.itemCount);
    el.summarySubtotal.textContent = formatINR(t.subtotal);

    if (t.discount > 0) {
      el.summaryDiscountRow.hidden = false;
      el.summaryDiscount.textContent = `−${formatINR(t.discount)}`;
    } else {
      el.summaryDiscountRow.hidden = true;
    }

    if (hasItems && t.delivery === 0) {
      el.summaryDelivery.innerHTML = `<span class="delivery-free">FREE</span>`;
    } else {
      el.summaryDelivery.textContent = formatINR(t.delivery);
    }

    el.summaryTotal.textContent = formatINR(t.total);
  }

  function render() {
    renderCategoryPills();
    renderCatalogue();
    renderCartAndTotals();
  }

  /* -------------------- Modals (<dialog>) -------------------- */

  function openQuickView(id, triggerEl) {
    const product = getProductById(id);
    if (!product) return;

    lastTriggerEl = triggerEl || document.activeElement;
    const qtyInCart = cart[product.id] || 0;

    el.quickviewBody.innerHTML = `
      <div class="quickview-media">
        <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.imageAlt)}" />
      </div>
      <div class="quickview-info">
        <span class="product-category">${escapeHTML(product.category)}</span>
        <h2 id="quickview-title">${escapeHTML(product.name)}</h2>
        <p class="quickview-price">${formatINR(product.price)}</p>
        <p class="quickview-desc">${escapeHTML(product.shortDesc)}</p>
        <ul class="quickview-specs">
          ${product.specs.map((s) => `<li>${escapeHTML(s)}</li>`).join("")}
        </ul>
        <button
          type="button"
          class="btn btn-primary btn-block"
          data-action="quickview-add"
          data-product-id="${product.id}"
        >
          ${qtyInCart > 0 ? `Add Another (${qtyInCart} in cart)` : "Add to Cart"}
        </button>
      </div>
    `;

    el.productDialog.showModal();
  }

  function openCheckoutPreview(triggerEl) {
    const t = calculateTotals(cart, promoCode);
    if (t.items.length === 0) return;

    lastTriggerEl = triggerEl || document.activeElement;
    el.checkoutReviewView.hidden = false;
    el.checkoutSuccessView.hidden = true;

    el.checkoutTbody.innerHTML = t.items
      .map(
        ({ product, qty, lineTotal }) => `
          <tr>
            <td>${escapeHTML(product.name)}</td>
            <td class="num-col">${qty}</td>
            <td class="num-col">${formatINR(lineTotal)}</td>
          </tr>
        `
      )
      .join("");

    el.modalSubtotal.textContent = formatINR(t.subtotal);

    if (t.discount > 0 && t.promo) {
      el.modalDiscountRow.hidden = false;
      el.modalPromoCode.textContent = t.promo.code;
      el.modalDiscount.textContent = `−${formatINR(t.discount)}`;
    } else {
      el.modalDiscountRow.hidden = true;
    }

    el.modalDelivery.innerHTML =
      t.delivery === 0 ? `<span class="delivery-free">FREE</span>` : formatINR(t.delivery);
    el.modalTotal.textContent = formatINR(t.total);

    el.checkoutDialog.showModal();
  }

  function closeDialog(dialog) {
    if (dialog && dialog.open) {
      dialog.close();
    }
    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
      lastTriggerEl = null;
    }
  }

  /* -------------------- Event Binding -------------------- */

  function bindEvents() {
    // Scroll to cart from header button
    el.headerCartBtn.addEventListener("click", () => {
      document.getElementById("cart-section").scrollIntoView({ behavior: "smooth" });
    });

    // Category filter pills (delegated)
    el.categoryFilters.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-category]");
      if (!btn) return;
      activeCategory = btn.dataset.category;
      renderCategoryPills();
      renderCatalogue();
    });

    // Search & Sort
    el.searchInput.addEventListener("input", (event) => {
      searchQuery = event.target.value;
      renderCatalogue();
    });

    el.sortSelect.addEventListener("change", (event) => {
      sortMode = event.target.value;
      renderCatalogue();
    });

    el.resetFiltersBtn.addEventListener("click", () => {
      activeCategory = "All";
      searchQuery = "";
      sortMode = "featured";
      el.searchInput.value = "";
      el.sortSelect.value = "featured";
      renderCategoryPills();
      renderCatalogue();
    });

    // Product grid (delegated Add / Quick View)
    el.productGrid.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-action]");
      if (!btn) return;
      const productId = btn.dataset.productId;
      if (btn.dataset.action === "add") {
        addToCart(productId);
      } else if (btn.dataset.action === "quickview") {
        openQuickView(productId, btn);
      }
    });

    // Quick-view modal add button
    el.quickviewBody.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-action='quickview-add']");
      if (!btn) return;
      const productId = btn.dataset.productId;
      addToCart(productId);
      const nextQty = cart[Number(productId)] || 0;
      btn.textContent = `Add Another (${nextQty} in cart)`;
    });

    // Cart table actions (delegated − / + / remove)
    el.cartTbody.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-action]");
      if (!btn) return;
      const productId = btn.dataset.productId;
      const action = btn.dataset.action;

      if (action === "inc") {
        changeQuantity(productId, 1);
      } else if (action === "dec") {
        changeQuantity(productId, -1);
      } else if (action === "remove") {
        removeItem(productId);
      }
    });

    // Clear entire cart
    el.clearCartBtn.addEventListener("click", () => {
      clearCart(false);
    });

    // Promo Code apply / remove
    el.promoForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const entered = el.promoInput.value.trim().toUpperCase();
      if (!entered) {
        el.promoFeedback.textContent = "Enter a promo code (try INTERN10).";
        el.promoFeedback.className = "promo-feedback error";
        return;
      }

      if (!PRICING_RULES.promoCodes[entered]) {
        el.promoFeedback.textContent = `Unknown code "${entered}". Try INTERN10.`;
        el.promoFeedback.className = "promo-feedback error";
        return;
      }

      promoCode = entered;
      el.promoInput.value = "";
      save();
      showToast(`Promo code ${promoCode} applied`);
    });

    el.removePromoBtn.addEventListener("click", () => {
      promoCode = "";
      el.promoFeedback.textContent = "";
      el.promoFeedback.className = "promo-feedback";
      save();
      showToast("Promo code removed");
    });

    // Open Checkout Preview
    el.checkoutBtn.addEventListener("click", () => {
      openCheckoutPreview(el.checkoutBtn);
    });

    // Submit Demo Checkout Order
    el.demoCheckoutForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const t = calculateTotals(cart, promoCode);
      if (t.items.length === 0) return;

      const name = el.demoName.value.trim();
      const city = el.demoCity.value.trim();
      const refNum = Math.floor(1000 + Math.random() * 9000);
      const refId = `KD-${new Date().getFullYear()}-${refNum}`;

      el.receiptOrderId.textContent = refId;
      el.receiptItemCount.textContent = String(t.itemCount);
      el.receiptTotal.textContent = formatINR(t.total);

      if (name && city) {
        el.receiptMessage.textContent = `Mock order prepared for ${name} (${city}). This is a demo preview — no payment was charged.`;
      } else if (name) {
        el.receiptMessage.textContent = `Mock order prepared for ${name}. This is a demo preview — no payment was charged.`;
      } else {
        el.receiptMessage.textContent = "Thanks for testing the Kala Desk demo checkout. No payment was charged.";
      }

      el.checkoutReviewView.hidden = true;
      el.checkoutSuccessView.hidden = false;

      // Clear cart after mock confirmation
      promoCode = "";
      el.demoCheckoutForm.reset();
      clearCart(true);
    });

    el.continueShoppingBtn.addEventListener("click", () => {
      closeDialog(el.checkoutDialog);
      document.getElementById("catalogue").scrollIntoView({ behavior: "smooth" });
    });

    // Dialog close buttons & backdrop click
    document.querySelectorAll("[data-close-dialog]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dialog = document.getElementById(btn.dataset.closeDialog);
        closeDialog(dialog);
      });
    });

    [el.productDialog, el.checkoutDialog].forEach((dialog) => {
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) {
          closeDialog(dialog);
        }
      });
      dialog.addEventListener("cancel", () => {
        if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
          setTimeout(() => lastTriggerEl && lastTriggerEl.focus(), 0);
        }
      });
    });
  }

  // Initialize App
  bindEvents();
  render();
})();
