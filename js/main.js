"use strict";

const select = (selector, root = document) => root.querySelector(selector);
const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
const cartKey = "mk-and-sons-cart-v1";
const maxQuantity = 999;
const number = STORE.whatsappNumber.trim();
const whatsapp = /^[1-9][0-9]{7,14}$/.test(number)
  ? `https://wa.me/${number}`
  : "";

// Keep shop text safe when inserting editable product data into HTML.
function escapeHtml(value) {
  const span = document.createElement("span");
  span.textContent = value;
  return span.innerHTML.replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function designLink(product) {
  return `product.html?id=${encodeURIComponent(product.id)}`;
}

function preview(product, className = "") {
  return `<img class="${className}" src="${escapeHtml(product.image)}"
    alt="${escapeHtml(product.alt)}" width="720" height="510">`;
}

function productCard(product) {
  return `<article class="card product-card">
    <a class="card-preview" href="${designLink(product)}" tabindex="-1">${preview(product)}
      <span class="format-tag">${escapeHtml(product.type)}</span></a>
    <div class="card-body">
      <h3><a href="${designLink(product)}">${escapeHtml(product.name)}</a></h3>
      <p class="card-formats">${escapeHtml(product.formats.join(" / "))} · Digital file</p>
      <div class="card-purchase">
        <strong class="price">${money.format(product.price)}</strong>
        <button class="button secondary" type="button" data-add-product="${escapeHtml(product.id)}"
          aria-label="Add ${escapeHtml(product.name)} to cart">Add to cart <span aria-hidden="true">+</span></button>
      </div>
      <p class="card-status" role="status"></p>
    </div>
  </article>`;
}

// Use the current catalogue to rebuild each order. This drops listings that
// have been removed and keeps prices current after catalogue edits.
function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(cartKey));
    if (!Array.isArray(saved)) return [];
    return saved
      .map(({ id, quantity }) => ({
        product: PRODUCTS.find((product) => String(product.id) === String(id)),
        quantity: Number(quantity),
      }))
      .filter(({ product, quantity }) =>
        product && Number.isInteger(quantity) && quantity > 0 && quantity <= maxQuantity);
  } catch {
    return [];
  }
}

let cart = readCart();

function updateCount() {
  select("#cart-count").textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
}

function saveCart() {
  updateCount();
  try {
    localStorage.setItem(cartKey, JSON.stringify(cart.map(({ product, quantity }) => ({
      id: product.id,
      quantity,
    }))));
    return true;
  } catch {
    return false;
  }
}

function orderTotal() {
  return cart.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);
}

function addToCart(product) {
  const item = cart.find((entry) => entry.product.id === product.id);
  if (item?.quantity === maxQuantity) return `Maximum quantity is ${maxQuantity}.`;
  if (item) item.quantity += 1;
  else cart.push({ product, quantity: 1 });
  return saveCart()
    ? `Added to cart. Quantity: ${item?.quantity ?? 1}.`
    : "Your browser could not save the cart. Enable local storage and try again.";
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add-product]");
  if (!button) return;
  const product = PRODUCTS.find((entry) => String(entry.id) === button.dataset.addProduct);
  if (product) select(".card-status", button.closest(".product-card")).textContent = addToCart(product);
});

// Site-wide menu and contact links.
const menuButton = select(".menu-toggle");
const menu = select("#site-nav");

function setMenu(open) {
  menu.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

menuButton.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.classList.contains("open")) {
    setMenu(false);
    menuButton.focus();
  }
});

if (whatsapp) select("[data-whatsapp]").href = whatsapp;
const contactActions = select("#contact-actions");
if (contactActions) {
  if (whatsapp) {
    contactActions.innerHTML = `<a class="button" href="${whatsapp}">Chat on WhatsApp</a>
      <a class="button secondary" href="tel:+${number}">Call +${number}</a>`;
  } else {
    select("#contact-note").textContent = "WhatsApp and phone details are pending.";
  }
}

const featured = select("#featured");
if (featured) featured.innerHTML = PRODUCTS.filter((product) => product.featured).map(productCard).join("");

// Shop search and filters work directly from products.js.
const filters = select("#filters");
if (filters) {
  const formats = [...new Set(PRODUCTS.flatMap((product) => product.formats))].sort();
  formats.forEach((format) => filters.elements.format.add(new Option(format, format)));
  const startingType = new URLSearchParams(location.search).get("type");
  if (startingType === "2D" || startingType === "3D") filters.elements.type.value = startingType;

  function filterProducts() {
    const { search, type, format, price } = Object.fromEntries(new FormData(filters));
    const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matches = PRODUCTS.filter((product) => {
      const searchable = [product.name, product.description, product.type, ...product.formats].join(" ").toLowerCase();
      return words.every((word) => searchable.includes(word))
        && (!type || product.type === type)
        && (!format || product.formats.includes(format))
        && (!price || (price === "under" ? product.price < 1000 : product.price >= 1000));
    });
    select("#results").textContent = `${matches.length} ${matches.length === 1 ? "design" : "designs"}`;
    select("#products").innerHTML = matches.length
      ? matches.map(productCard).join("")
      : "<p>No designs match these filters.</p>";
  }

  filters.addEventListener("input", filterProducts);
  filters.addEventListener("submit", (event) => event.preventDefault());
  filterProducts();
}

const productContainer = select("#product");
if (productContainer) {
  const id = new URLSearchParams(location.search).get("id");
  const product = PRODUCTS.find((entry) => String(entry.id) === id);
  if (!product) {
    productContainer.innerHTML = '<h1>Design unavailable</h1><a class="button" href="shop.html">Browse designs</a>';
  } else {
    document.title = `${product.name} | MK & Sons`;
    select('meta[name="description"]').content = product.description;
    select('meta[property="og:title"]').content = document.title;
    select('meta[property="og:description"]').content = product.description;
    productContainer.innerHTML = `<a class="text-link" href="shop.html">← Back to designs</a>
      <div class="design-grid">
        ${preview(product, "design-image")}
        <div class="design-panel">
          <p class="eyebrow">${escapeHtml(product.type)} CNC design · Digital file</p>
          <h1>${escapeHtml(product.name)}</h1>
          <p class="lede">${escapeHtml(product.description)}</p>
          <strong class="price">${money.format(product.price)}</strong>
          <dl class="design-specs">
            <dt>Dimensions</dt><dd>${escapeHtml(product.dimensions)}</dd>
            <dt>File formats</dt><dd>${escapeHtml(product.formats.join(", "))}</dd>
            <dt>Uses</dt><dd>${escapeHtml(product.uses)}</dd>
          </dl>
          <div class="actions"><button class="button" id="add-to-cart">Add to cart</button>
            <a class="button secondary" href="cart.html">View cart</a></div>
          <p id="add-status" class="muted" role="status"></p>
        </div>
      </div>`;

    select("#add-to-cart").addEventListener("click", () => {
      select("#add-status").textContent = addToCart(product);
    });
  }
}

const cartContainer = select("#cart");

function renderCart() {
  if (!cartContainer) return;
  if (!cart.length) {
    cartContainer.innerHTML = '<p>Your cart is empty.</p><div class="actions"><a class="button" href="shop.html">Browse designs</a></div>';
    return;
  }

  const rows = cart.map(({ product, quantity }, index) => `<li class="cart-row">
    <div class="cart-product">${preview(product)}<div>
      <a href="${designLink(product)}">${escapeHtml(product.name)}</a>
      <p class="muted">${money.format(product.price)} each</p>
    </div></div>
    <div class="cart-controls">
      <form data-row="${index}">
        <div class="cart-controls">
          <label>Quantity<input type="number" name="quantity" min="1" max="${maxQuantity}" value="${quantity}" required
            aria-label="Quantity for ${escapeHtml(product.name)}"></label>
          <button class="button secondary" type="submit">Update</button>
        </div>
      </form>
      <button class="button secondary" type="button" data-remove="${index}" aria-label="Remove ${escapeHtml(product.name)}">Remove</button>
      <strong class="price">${money.format(product.price * quantity)}</strong>
    </div></li>`);

  cartContainer.innerHTML = `<ul class="cart-items">${rows.join("")}</ul>
    <div class="cart-total"><h2>Total ${money.format(orderTotal())}</h2>
      <div class="actions"><a class="button" href="checkout.html">Go to checkout</a>
      <a class="button secondary" href="shop.html">Continue shopping</a></div></div>`;
}

if (cartContainer) {
  cartContainer.addEventListener("submit", (event) => {
    event.preventDefault();
    const index = Number(event.target.dataset.row);
    cart[index].quantity = event.target.elements.quantity.valueAsNumber;
    const saved = saveCart();
    renderCart();
    select(`[data-row="${index}"] input`).focus();
    select("#cart-status").textContent = saved ? "Quantity updated." : "Cart changes could not be saved.";
  });

  cartContainer.addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove]");
    if (!button) return;
    const index = Number(button.dataset.remove);
    cart.splice(index, 1);
    const saved = saveCart();
    renderCart();
    const nextFocus = select(`[data-remove="${Math.min(index, cart.length - 1)}"]`) ?? select(".button", cartContainer);
    nextFocus.focus();
    select("#cart-status").textContent = saved ? "Item removed." : "Cart changes could not be saved.";
  });
}

// Checkout opens a draft message. The customer sends it from WhatsApp.
const order = select("#order");

function renderCheckout() {
  if (!order) return;
  select("#checkout").hidden = !cart.length;
  select("#checkout-empty").hidden = Boolean(cart.length);
  select("#order-summary").innerHTML = `<h2>Order summary</h2><ul class="order-list">
    ${cart.map(({ product, quantity }) => `<li><span>${escapeHtml(product.name)} × ${quantity}</span>
      <strong>${money.format(product.price * quantity)}</strong></li>`).join("")}</ul>
    <p class="summary-total"><strong>Total</strong><strong>${money.format(orderTotal())}</strong></p>`;
}

if (order) {
  select("#upi-id").textContent = STORE.upiId || "Pending";
  if (STORE.upiQrImage && STORE.upiId) {
    select("#upi-qr").src = STORE.upiQrImage;
    select("#upi-qr").alt = "Scan to pay MK & Sons by UPI";
  }
  select("#upi-note").textContent = STORE.upiId
    ? "Pay the exact order total and share your UPI reference in WhatsApp."
    : "UPI payment details are pending.";
  if (!whatsapp) select("#checkout-status").textContent = "The store’s WhatsApp number is pending.";

  order.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!cart.length || !whatsapp) return;

    const customer = Object.fromEntries(new FormData(order));
    const items = cart.map(({ product, quantity }) =>
      `• ${product.name} × ${quantity} — ${money.format(product.price * quantity)}`);
    const message = [
      "Hello MK & Sons, I’d like to place this order:",
      ...items,
      `Total: ${money.format(orderTotal())}`,
      "",
      `Name: ${customer.name.trim()}`,
      `Phone: ${customer.phone.trim()}`,
      `Address: ${customer.address.trim()}`,
    ].join("\n");

    window.location.href = `${whatsapp}?text=${encodeURIComponent(message)}`;
  });
}

// Keep open tabs up to date when a different tab changes the order.
window.addEventListener("storage", (event) => {
  if (event.key !== cartKey && event.key !== null) return;
  cart = readCart();
  updateCount();
  renderCart();
  renderCheckout();
});

updateCount();
renderCart();
renderCheckout();
