/**
 * Cart State, Calculations & Persistence
 * --------------------------------------
 * Keeps the shopping cart as a plain object keyed by product ID:
 *   { [productId]: quantity }
 *
 * Uses array methods (`find`, `reduce`, `filter`) and never references
 * products by array index.
 */

/**
 * Format a numeric value as Indian Rupees (INR).
 * Formatting happens strictly at display time.
 */
function formatINR(amount) {
  return Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR"
  });
}

/**
 * Look up a product strictly by its numeric ID.
 */
function getProductById(id) {
  const numericId = Number(id);
  return PRODUCTS.find((product) => product.id === numericId) || null;
}

/**
 * Safely load cart state from localStorage and discard any invalid/stale IDs.
 */
function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.cart);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }

    const sanitized = {};
    Object.keys(parsed).forEach((id) => {
      const product = getProductById(id);
      const qty = Math.floor(Number(parsed[id]));
      if (product && Number.isFinite(qty) && qty > 0) {
        sanitized[product.id] = qty;
      }
    });
    return sanitized;
  } catch (err) {
    console.warn("Could not read cart from localStorage:", err);
    return {};
  }
}

/**
 * Safely load saved promo code string from localStorage.
 */
function loadPromoCode() {
  try {
    const saved = (localStorage.getItem(STORAGE_KEYS.promo) || "").trim().toUpperCase();
    return PRICING_RULES.promoCodes[saved] ? saved : "";
  } catch (err) {
    return "";
  }
}

/**
 * Persist cart and promo state to localStorage.
 */
function persistState(cart, promoCode) {
  try {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    if (promoCode) {
      localStorage.setItem(STORAGE_KEYS.promo, promoCode);
    } else {
      localStorage.removeItem(STORAGE_KEYS.promo);
    }
  } catch (err) {
    console.warn("Could not save cart to localStorage:", err);
  }
}

/**
 * Convert cart map into enriched line items using `map` & `filter`.
 */
function getCartItems(cart) {
  return Object.keys(cart)
    .map((id) => {
      const product = getProductById(id);
      const qty = Number(cart[id]);
      if (!product || !Number.isFinite(qty) || qty <= 0) return null;
      return {
        id: product.id,
        product,
        qty,
        lineTotal: product.price * qty
      };
    })
    .filter(Boolean);
}

/**
 * Compute all cart totals cleanly using `reduce`.
 * Rule:
 *  - Subtotal  = sum of (product.price * quantity)
 *  - Discount  = 10% off subtotal when INTERN10 is applied & subtotal >= ₹1,000
 *  - Delivery  = ₹40 when 0 < taxableSubtotal < ₹150, otherwise ₹0 (FREE)
 *  - Total     = subtotal - discount + delivery
 */
function calculateTotals(cart, promoCode) {
  const items = getCartItems(cart);

  const itemCount = items.reduce((count, item) => count + item.qty, 0);
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);

  const promo = promoCode ? PRICING_RULES.promoCodes[promoCode.toUpperCase()] : null;
  const promoEligible = Boolean(promo && subtotal >= promo.minSubtotal);
  const discount = promoEligible ? Math.round(subtotal * promo.discountRate * 100) / 100 : 0;

  const afterDiscount = Math.max(0, subtotal - discount);
  const delivery =
    afterDiscount > 0 && afterDiscount < PRICING_RULES.freeDeliveryThreshold
      ? PRICING_RULES.deliveryFee
      : 0;

  const total = Math.round((afterDiscount + delivery) * 100) / 100;
  const amountForFreeDelivery =
    afterDiscount > 0 && afterDiscount < PRICING_RULES.freeDeliveryThreshold
      ? PRICING_RULES.freeDeliveryThreshold - afterDiscount
      : 0;

  const freeDeliveryProgress =
    afterDiscount === 0
      ? 0
      : Math.min(100, Math.round((afterDiscount / PRICING_RULES.freeDeliveryThreshold) * 100));

  return {
    items,
    itemCount,
    subtotal,
    promo: promoEligible ? promo : null,
    promoAppliedButIneligible: Boolean(promo && !promoEligible && subtotal > 0),
    promoShortfall: promo && !promoEligible ? promo.minSubtotal - subtotal : 0,
    discount,
    afterDiscount,
    delivery,
    total,
    amountForFreeDelivery,
    freeDeliveryProgress
  };
}
