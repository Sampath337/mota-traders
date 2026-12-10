(async function () {
  const loginScreen = document.getElementById("login-screen");
  const app = document.getElementById("admin-app");
  const loginError = document.getElementById("login-error");
  const adminError = document.getElementById("admin-error");
  let token = sessionStorage.getItem("mota-admin-token") || "";

  const api = async (path, options = {}) => {
    const headers = new Headers(options.headers || {});
    if (token) headers.set("Authorization", "Bearer " + token);
    const response = await fetch(path, { ...options, headers });
    if (!response.ok) {
      let message = "Request failed";
      try { message = (await response.json()).detail || message; } catch (_) {}
      throw new Error(message);
    }
    return response.status === 204 ? null : response.json();
  };

  function showApp(show) {
    loginScreen.hidden = show;
    app.hidden = !show;
  }

  document.getElementById("login-btn").addEventListener("click", async () => {
    loginError.hidden = true;
    try {
      const result = await api("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: document.getElementById("username").value,
          password: document.getElementById("password").value,
        }),
      });
      token = result.token;
      sessionStorage.setItem("mota-admin-token", token);
      showApp(true);
      await loadProducts();
    } catch (error) {
      loginError.textContent = error.message;
      loginError.hidden = false;
    }
  });

  document.getElementById("logout-btn").addEventListener("click", () => {
    token = "";
    sessionStorage.removeItem("mota-admin-token");
    showApp(false);
  });

  async function uploadPhoto(file) {
    if (!file) return "";
    const form = new FormData();
    form.append("file", file);
    const headers = { Authorization: "Bearer " + token };
    const response = await fetch("/api/admin/upload", { method: "POST", headers, body: form });
    if (!response.ok) throw new Error("Photo upload failed");
    return (await response.json()).url;
  }

  document.getElementById("add-form").addEventListener("submit", async (event) => {
    event.preventEvent?.();
    event.preventDefault();
    adminError.hidden = true;
    try {
      const form = event.currentTarget;
      const photo = form.elements.photo.files[0];
      let image = form.elements.image.value.trim();
      if (photo) image = await uploadPhoto(photo);
      await api("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: form.elements.category.value,
          en: form.elements.en.value,
          te: form.elements.te.value,
          image,
          weight: form.elements.weight.value,
          price: form.elements.price.value,
          stock: Number(form.elements.stock.value),
          active: form.elements.active.value === "1",
        }),
      });
      form.reset();
      await loadProducts();
    } catch (error) {
      adminError.textContent = error.message;
      adminError.hidden = false;
    }
  });

  async function saveRow(row) {
    const fields = row.querySelectorAll("[data-field]");
    const data = {};
    fields.forEach((field) => {
      data[field.dataset.field] = field.value;
    });
    data.stock = Number(data.stock);
    data.active = data.active === "1";
    await api("/api/admin/products/" + row.dataset.id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  }

  async function loadProducts() {
    const inventory = document.getElementById("inventory");
    inventory.replaceChildren();
    const products = await api("/api/admin/products");
    products.forEach((product) => {
      const row = document.createElement("div");
      row.className = "inventory-row";
      row.dataset.id = product.id;
      const photo = document.createElement("img");
      photo.className = "inventory-photo";
      photo.alt = product.en;
      if (product.image) photo.src = product.image.startsWith("http") ? product.image : "/" + product.image;
      else photo.alt = "No photo";

      row.innerHTML = `
        <select data-field="category"><option value="cattle">Cattle</option><option value="fish">Fish</option><option value="hens">Hens</option></select>
        <input data-field="en" value="${escapeHtml(product.en)}" aria-label="English name">
        <input data-field="te" value="${escapeHtml(product.te)}" aria-label="Telugu name">
        <input data-field="weight" value="${escapeHtml(product.weight)}" aria-label="Weight">
        <input data-field="price" value="${escapeHtml(product.price)}" aria-label="Price">
        <input data-field="stock" type="number" min="0" value="${product.stock}" aria-label="Stock">
        <select data-field="active"><option value="1">Visible</option><option value="0">Hidden</option></select>
        <input data-field="image" value="${escapeHtml(product.image)}" aria-label="Image URL">
      `;
      row.insertBefore(photo, row.firstChild);
      row.querySelector('[data-field="category"]').value = product.category;
      row.querySelector('[data-field="active"]').value = product.active ? "1" : "0";

      const actions = document.createElement("div");
      actions.className = "row-actions";
      const save = document.createElement("button");
      save.textContent = "Save";
      save.type = "button";
      save.addEventListener("click", async () => {
        try { await saveRow(row); await loadProducts(); } catch (error) { adminError.textContent = error.message; adminError.hidden = false; }
      });
      const remove = document.createElement("button");
      remove.textContent = "Delete";
      remove.type = "button";
      remove.addEventListener("click", async () => {
        if (!confirm("Delete this product?")) return;
        await api("/api/admin/products/" + row.dataset.id, { method: "DELETE" });
        await loadProducts();
      });
      actions.append(save, remove);
      row.append(actions);
      inventory.append(row);
    });
  }

  function escapeHtml(value) {
    return String(value || "").replace(/[&<>"']/g, (character) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" })[character]);
  }

  if (token) {
    try { showApp(true); await loadProducts(); } catch (_) { token = ""; sessionStorage.removeItem("mota-admin-token"); showApp(false); }
  } else showApp(false);
})();
