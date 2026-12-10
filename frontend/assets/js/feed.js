// Draws products and provides a quantity-based cart and delivery flow.
(function () {
  const t = (k) => window.MotaI18n.t(k);
  const cfg = window.MOTA_CONFIG;
  const grid = document.getElementById("product-grid");
  const search = document.getElementById("search");
  const empty = document.getElementById("no-results");
  const chips = [...document.querySelectorAll("[data-filter]")];
  const productDialog = document.getElementById("product-dialog");
  const productDetail = document.getElementById("product-detail");
  const cartDialog = document.getElementById("cart-dialog");
  const deliveryDialog = document.getElementById("delivery-dialog");
  const cartItems = document.getElementById("cart-items");
  const cartFooter = document.getElementById("cart-footer");
  const cartCount = document.getElementById("cart-count");
  let filter = "all";
  let cart = loadCart();
  let products = [];

  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  };
  const catKey = { cattle: "catCattle", fish: "catFish", hens: "catHens" };
  const productId = (p) => p.en;
  const langName = (p) => p[window.MotaI18n.lang] || p.en;

  function loadCart() {
    try { return JSON.parse(localStorage.getItem("mota-cart")) || {}; } catch (e) { return {}; }
  }
  function saveCart() {
    try { localStorage.setItem("mota-cart", JSON.stringify(cart)); } catch (e) { /* storage blocked */ }
  }

  function changeQuantity(id, amount) {
    const product = products.find((item) => productId(item) === id);
    const current = cart[id] || 0;
    const configuredStock = product?.stock;
    const stock = configuredStock === undefined || configuredStock === null ? 999 : Number(configuredStock);
    const effectiveStock = stock > 0 ? stock : 999;
    const next = amount > 0 ? Math.min(effectiveStock, current + 1) : Math.max(0, current - 1);
    cart[id] = next;
    if (cart[id] === 0) delete cart[id];
    saveCart();
    updateCartCount();
  }

  function quantityControl(id, quantity) {
    const control = make("div", "quantity-control");
    const minus = make("button", "quantity-btn", "−");
    minus.type = "button";
    minus.setAttribute("aria-label", t("decreaseQuantity"));
    const value = make("strong", "quantity-value", String(quantity || 0));
    const plus = make("button", "quantity-btn", "+");
    plus.type = "button";
    plus.setAttribute("aria-label", t("increaseQuantity"));

    minus.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      changeQuantity(id, -1);
      value.textContent = String(cart[id] || 0);
      renderCart();
    });
    plus.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      changeQuantity(id, 1);
      value.textContent = String(cart[id] || 0);
      renderCart();
    });
    control.append(minus, value, plus);
    return control;
  }

  function updateDetailQuantity(id, value) {
    const detail = productDetail.querySelector(`[data-product-id="${CSS.escape(id)}"]`);
    if (detail) detail.queryContent = value.textContent;
  }

  function openProduct(p) {
    productDetail.replaceChildren();
    const lang = window.MotaI18n.lang;
    const photo = make("div", "detail-photo");
    const placeholder = make("span", "", t("photoSoon"));
    photo.append(placeholder);
    if (p.image) {
      const img = make("img");
      img.alt = p[lang];
      img.onerror = () => img.remove();
      img.onload = () => placeholder.remove();
      img.src = p.image;
      photo.append(img);
    }
    const id = productId(p);
    const info = make("div", "detail-info");
    info.append(make("small", "", t(catKey[p.category])), make("h2", "", langName(p)));
    if (p.weight) info.append(make("p", "", t("weight") + ": " + p.weight));
    info.append(make("p", "detail-price", p.price ? "₹" + p.price : t("callPrice")));
    const quantityRow = make("div", "detail-quantity");
    quantityRow.append(make("span", "", t("quantity") + ":"), quantityControl(id, cart[id] || 0));
    info.append(quantityRow);
    productDetail.append(photo, info);
    productDialog.showModal();
  }

  function card(p) {
    const item = make("li", "product");
    const photo = make("button", "photo-box product-photo-button");
    photo.type = "button";
    photo.setAttribute("aria-label", t("viewProduct") + ": " + langName(p));
    const placeholder = make("span", "", t("photoSoon"));
    photo.append(placeholder);
    if (p.image) {
      const img = make("img");
      img.alt = langName(p);
      img.loading = "lazy";
      img.onload = () => placeholder.remove();
      img.onerror = () => img.remove();
      img.src = p.image;
      photo.append(img);
    }
    const body = make("div", "product-body");
    body.append(make("small", "", t(catKey[p.category])), make("h2", "", langName(p)));
    if (p.weight) body.append(make("p", "", t("weight") + ": " + p.weight));
    body.append(make("p", "price", p.price ? "₹" + p.price : t("callPrice")));

    const actions = make("div", "product-actions");
    const view = make("button", "btn", t("viewProduct"));
    view.type = "button";
    const quantity = make("div", "card-quantity");
    const id = productId(p);
    quantity.append(quantityControl(id, cart[id] || 0));
    actions.append(view, quantity);
    body.append(actions);
    view.addEventListener("click", () => openProduct(p));
    photo.addEventListener("click", () => openProduct(p));
    item.append(photo, body);
    return item;
  }

  function render() {
    const q = search.value.trim().toLowerCase();
    const list = products.filter((p) =>
      (filter === "all" || p.category === filter) &&
      (!q || (p.en + " " + (p.te || "") ).toLowerCase().includes(q)));
    grid.replaceChildren(...list.map(card));
    empty.hidden = list.length > 0;
    search.placeholder = t("searchHint");
  }

  function updateCartCount() {
    const count = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
    cartCount.textContent = String(count);
    cartCount.setAttribute("aria-label", String(count));
  }

  function renderCart() {
    cartItems.replaceChildren();
    const entries = Object.entries(cart);
    if (!entries.length) {
      cartItems.append(make("p", "empty-cart", t("emptyCart")));
      cartFooter.hidden = true;
      updateCartCount();
      return;
    }
    entries.forEach(([id, quantity]) => {
      const p = products.find((item) => productId(item) === id);
      if (!p) return;
      const row = make("div", "cart-row");
      row.append(make("div", "cart-name", langName(p)), make("div", "cart-qty", t("quantity") + ": " + quantity));
      const control = quantityControl(id, quantity);
      row.append(control);
      cartItems.append(row);
    });
    cartFooter.hidden = false;
  }

  chips.forEach((c) => c.addEventListener("click", () => {
    filter = c.dataset.filter;
    chips.forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
    render();
  }));
  search.addEventListener("input", render);
  document.addEventListener("languagechange:mota", () => { render(); renderCart(); });

  document.getElementById("product-back").addEventListener("click", () => productDialog.close());
  productDialog.addEventListener("click", (e) => { if (e.target === productDialog) productDialog.close(); });
  document.getElementById("cart-launcher").addEventListener("click", () => { renderCart(); cartDialog.showModal(); });
  document.getElementById("cart-close").addEventListener("click", () => cartDialog.close());
  cartDialog.addEventListener("click", (e) => { if (e.target === cartDialog) cartDialog.close(); });
  document.getElementById("delivery-btn").addEventListener("click", () => {
    cartDialog.close();
    deliveryDialog.showModal();
  });
  document.getElementById("delivery-close").addEventListener("click", () => deliveryDialog.close());
  deliveryDialog.addEventListener("click", (e) => { if (e.target === deliveryDialog) deliveryDialog.close(); });

  document.getElementById("delivery-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const name = form.elements.name.value.trim();
    const phone = form.elements.phone.value.trim().replace(/[^0-9]/g, "");
    const address = form.elements.address.value.trim();
    let valid = true;
    const nameError = document.getElementById("delivery-name-error");
    const phoneError = document.getElementById("delivery-phone-error");
    const addressError = document.getElementById("delivery-address-error");
    nameError.hidden = Boolean(name);
    phoneError.hidden = /^[0-9]{10}$/.test(phone);
    addressError.hidden = Boolean(address);
    valid = Boolean(name) && /^[0-9]{10}$/.test(phone) && Boolean(address);
    if (!valid) return;

    const lines = [t("feedOrderTitle"), ""];
    Object.entries(cart).forEach(([id, quantity]) => {
      const p = products.find((item) => productId(item) === id);
      if (p) lines.push(`${langName(p)} — ${t("quantity")}: ${quantity}`);
    });
    lines.push("", `${t("deliveryName")}: ${name}`, `${t("deliveryPhone")}: ${phone}`, `${t("deliveryAddress")}: ${address}`);
    window.open(`https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
  });

  async function loadProducts() {
    try {
      const response = await fetch("/api/products");
      if (!response.ok) throw new Error("Unable to load products");
      products = await response.json();
      window.MOTA_PRODUCTS = products;
    } catch (error) {
      products = window.MOTA_PRODUCTS || [];
    }
    render();
    renderCart();
    updateCartCount();
  }

  loadProducts();
})();
