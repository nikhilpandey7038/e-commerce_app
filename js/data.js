/**
 * Product Catalogue Data & Pricing Rules
 * --------------------------------------
 * Prices are stored strictly as plain numbers (INR) and formatted only at
 * display time using `Intl` / `toLocaleString('en-IN', { style: 'currency', currency: 'INR' })`.
 * Product IDs are intentionally non-sequential (101–112) so every lookup uses
 * `products.find(p => p.id === Number(id))` rather than array indices.
 */

const PRODUCTS = [
  {
    id: 101,
    name: "Walnut Pen Tray",
    price: 799,
    category: "Desk & Study",
    badge: "Bestseller",
    image: "assets/images/walnut-pen-tray.svg",
    imageAlt: "Handcrafted solid walnut wood rectangular desk pen tray holding two brass pens",
    shortDesc: "Oiled solid walnut catchall carved with soft bevels for daily pens and clips.",
    specs: ["Solid Indian walnut wood", "21 × 7 × 2 cm", "Natural matte beeswax finish"]
  },
  {
    id: 102,
    name: "Linen Hardcover Notebook",
    price: 649,
    category: "Stationery",
    badge: "Popular",
    image: "assets/images/linen-notebook.svg",
    imageAlt: "Closed oatmeal linen hardcover notebook with a terracotta ribbon bookmark",
    shortDesc: "Lay-flat A5 thread-sewn notebook with 192 dot-grid pages of 100 GSM paper.",
    specs: ["A5 size (14.8 × 21 cm)", "192 acid-free dot-grid pages", "Woven linen cover & ribbon"]
  },
  {
    id: 103,
    name: "Brass Gel Pen Set",
    price: 599,
    category: "Stationery",
    badge: null,
    image: "assets/images/brass-pen-set.svg",
    imageAlt: "Set of three brushed brass and matte black gel pens arranged side by side",
    shortDesc: "Pack of 3 balanced 0.5 mm black gel pens with refillable stainless tips.",
    specs: ["Set of 3 pens", "0.5 mm smooth pigment black ink", "Standard refill compatible"]
  },
  {
    id: 104,
    name: "Architect Desk Lamp",
    price: 1499,
    category: "Lighting",
    badge: "Featured",
    image: "assets/images/architect-lamp.svg",
    imageAlt: "Matte charcoal and warm brass foldable architect desk lamp emitting soft warm light",
    shortDesc: "Spring-balanced metal arm lamp with a warm 3000K LED bulb included.",
    specs: ["Powder-coated steel & brass joints", "360° swivel shade", "1.8 m braided fabric cord"]
  },
  {
    id: 105,
    name: "Ceramic Studio Mug",
    price: 499,
    category: "Home & Carry",
    badge: "New",
    image: "assets/images/ceramic-mug.svg",
    imageAlt: "Handmade speckled matte stoneware ceramic coffee mug with terracotta base",
    shortDesc: "Wheel-thrown 300 ml stoneware mug with an unglazed terracotta foot ring.",
    specs: ["300 ml capacity", "Microwave & dishwasher safe", "Lead-free speckled glaze"]
  },
  {
    id: 106,
    name: "Cork & Felt Desk Mat",
    price: 1299,
    category: "Desk & Study",
    badge: null,
    image: "assets/images/desk-mat.svg",
    imageAlt: "Half-rolled charcoal wool felt and natural cork desk mat tied with a leather strap",
    shortDesc: "Reversible wool-felt top and grippy natural cork base that frames your workspace.",
    specs: ["80 × 35 cm wide format", "3 mm thick dual-layer build", "Stain-resistant surface"]
  },
  {
    id: 107,
    name: "Waxed Canvas Tote",
    price: 1899,
    category: "Home & Carry",
    badge: "Bestseller",
    image: "assets/images/canvas-tote.jpg",
    imageAlt: "Structured olive green waxed canvas utility tote bag with tan leather straps",
    shortDesc: "Weather-resistant carryall sized for a 15-inch laptop, bottle, and notebook.",
    specs: ["14 oz water-resistant canvas", "Padded 15\" laptop sleeve", "Vegetable-tanned straps"]
  },
  {
    id: 108,
    name: "Weekly Desk Planner",
    price: 249,
    category: "Stationery",
    badge: null,
    image: "assets/images/weekly-planner.jpg",
    imageAlt: "Open spiral-bound minimalist weekly desk planner beside a wooden pencil",
    shortDesc: "Undated 52-week horizontal tear-off pad for calm, focused sprint planning.",
    specs: ["52 undated sheets", "120 GSM recycled matte paper", "Hard cardboard backing"]
  },
  {
    id: 109,
    name: "Smoked Glass Candle",
    price: 699,
    category: "Lighting",
    badge: null,
    image: "assets/images/taper-candle.jpg",
    imageAlt: "Sculpted smoked amber glass candle holder with a slender ivory beeswax taper candle",
    shortDesc: "Hand-blown amber glass holder paired with one dripless beeswax taper.",
    specs: ["Mouth-blown borosilicate glass", "8-hour burn time taper", "Reusable minimalist holder"]
  },
  {
    id: 110,
    name: "Aluminium Laptop Stand",
    price: 899,
    category: "Desk & Study",
    badge: "Featured",
    image: "assets/images/laptop-stand.jpg",
    imageAlt: "Brushed silver anodised aluminium laptop stand with curved ventilation cutout",
    shortDesc: "Elevates 11\" to 16\" laptops by 15 cm for ergonomic posture and cool airflow.",
    specs: ["Anodised CNC aluminium", "Silicone anti-slip pads", "Supports up to 8 kg"]
  },
  {
    id: 111,
    name: "Recycled Sticky Note Cube",
    price: 129,
    category: "Stationery",
    badge: "Budget Pick",
    image: "assets/images/sticky-note-cube.jpg",
    imageAlt: "Thick cube of layered kraft and muted terracotta recycled sticky notes",
    shortDesc: "400-sheet tri-tone memo block made from post-consumer paper with low-residue glue.",
    specs: ["400 sheets (7.6 × 7.6 cm)", "3 muted earth tones", "Strong repositionable strip"]
  },
  {
    id: 112,
    name: "USB-C Reading Bar",
    price: 999,
    category: "Lighting",
    badge: "New",
    image: "assets/images/reading-bar.jpg",
    imageAlt: "Slim matte black aluminium USB-C LED reading light bar on a magnetic walnut base",
    shortDesc: "Cordless touch-dimming task bar that snaps onto its magnetic walnut desk base.",
    specs: ["3 warmth levels (2700K–5000K)", "Up to 18 hrs battery per charge", "USB-C cable included"]
  }
];

/**
 * Pricing & Promo Configuration
 * -----------------------------
 * - Delivery fee is ₹40 when 0 < subtotal < ₹150, and FREE (₹0) at ₹150 or above.
 * - Optional promo code "INTERN10" applies a 10% discount on orders with subtotal >= ₹1,000.
 */
const PRICING_RULES = {
  freeDeliveryThreshold: 150,
  deliveryFee: 40,
  promoCodes: {
    INTERN10: {
      code: "INTERN10",
      label: "10% off orders ₹1,000+",
      discountRate: 0.10,
      minSubtotal: 1000
    }
  }
};

const STORAGE_KEYS = {
  cart: "kala_desk_cart_v1",
  promo: "kala_desk_promo_v1"
};
