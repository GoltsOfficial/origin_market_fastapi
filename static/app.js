/* Origin Market frontend */
const API = "";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const state = {
  token: localStorage.getItem("token") || "",
  user: null,
  cart: JSON.parse(localStorage.getItem("cart") || "[]"),
  categories: [],
  products: [],
  currentProduct: null,
};

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(state.cart));
  updateCartBadge();
}

function updateCartBadge() {
  const n = state.cart.reduce((s, i) => s + i.qty, 0);
  const badge = $("#cart-count");
  if (badge) {
    badge.textContent = n;
    badge.dataset.zero = n ? "0" : "1";
  }
}

function toast(msg, type = "") {
  const box = $("#toasts");
  if (!box) return;
  const el = document.createElement("div");
  el.className = "toast " + type;
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

async function api(path, opts = {}) {
  const headers = { "Content-Type": "application/json", ...(opts.headers || {}) };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  const res = await fetch(API + path, { ...opts, headers });
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const j = await res.json();
      detail = j.detail || JSON.stringify(j);
    } catch {}
    throw new Error(typeof detail === "string" ? detail : JSON.stringify(detail));
  }
  if (res.status === 204) return null;
  return res.json();
}

function showPage(name) {
  $$(".page").forEach((p) => p.classList.remove("active"));
  const page = $(`#page-${name}`);
  if (page) page.classList.add("active");
  if (name === "home") loadHome();
  if (name === "cart") renderCart();
  if (name === "orders") loadOrders();
  if (name === "admin") loadAdmin();
}

function formatPrice(kop) {
  return (kop / 100).toLocaleString("ru-RU", { minimumFractionDigits: 0 }) + " ₽";
}

async function loadHome() {
  try {
    state.categories = await api("/categories");
    renderCategories();
    const grid = $("#products-grid");
    if (grid) grid.style.display = "none";
    const cats = $("#categories-grid");
    if (cats) cats.style.display = "";
    $("#catalog-title").textContent = "Каталог";
    $("#catalog-sub").textContent = "Выберите категорию или ищите товар";
  } catch (e) {
    toast(e.message, "error");
  }
}

function renderCategories() {
  const nav = $("#nav-categories");
  const grid = $("#categories-grid");
  if (nav) {
    nav.innerHTML = state.categories
      .map((c) => `<button class="cat-chip" data-slug="${c.slug}">${c.name}</button>`)
      .join("");
    nav.querySelectorAll(".cat-chip").forEach((btn) => {
      btn.onclick = () => loadCategory(btn.dataset.slug, btn.textContent);
    });
  }
  if (grid) {
    grid.innerHTML = state.categories
      .map(
        (c) =>
          `<div class="cat-card" data-slug="${c.slug}"><div class="cat-card-icon">📦</div><div class="cat-card-name">${c.name}</div></div>`
      )
      .join("");
    grid.querySelectorAll(".cat-card").forEach((card) => {
      card.onclick = () =>
        loadCategory(card.dataset.slug, card.querySelector(".cat-card-name").textContent);
    });
  }
}

async function loadCategory(slug, title) {
  try {
    state.products = await api(`/categories/${slug}/products`);
    $("#catalog-title").textContent = title || slug;
    $("#catalog-sub").textContent = `${state.products.length} товаров`;
    $("#categories-grid").style.display = "none";
    const grid = $("#products-grid");
    grid.style.display = "";
    renderProducts(grid, state.products);
  } catch (e) {
    toast(e.message, "error");
  }
}

function renderProducts(container, products) {
  container.innerHTML = products
    .map((p) => {
      const disc =
        p.discount_percent > 0
          ? `<span class="discount-badge">-${p.discount_percent}%</span>`
          : "";
      const old =
        p.discount_percent > 0
          ? `<span class="price-old">${formatPrice(p.price)}</span>`
          : "";
      const stars =
        p.reviews_count > 0
          ? `<div class="product-rating"><span class="stars">${"★".repeat(Math.round(p.avg_rating))}${"☆".repeat(5 - Math.round(p.avg_rating))}</span><span class="rating-meta">${p.avg_rating} (${p.reviews_count})</span></div>`
          : `<div class="product-rating muted">Нет отзывов</div>`;
      const img = p.image_url
        ? `<img src="${p.image_url}" alt=""/>`
        : `<span class="placeholder">📦</span>`;
      return `<div class="product-card" data-id="${p.id}">
        <div class="product-img">${disc}${img}</div>
        <div class="product-body">
          <div class="product-name">${p.name}</div>
          ${stars}
          <div class="product-prices"><span class="price-final">${formatPrice(p.final_price)}</span>${old}</div>
          <div class="product-stock in-stock">В наличии: ${p.quantity}</div>
          <button class="btn btn-primary btn-add" data-add="${p.id}">В корзину</button>
        </div>
      </div>`;
    })
    .join("");
  container.querySelectorAll(".product-card").forEach((card) => {
    card.onclick = (e) => {
      if (e.target.closest("[data-add]")) return;
      openProduct(+card.dataset.id);
    };
  });
  container.querySelectorAll("[data-add]").forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      addToCart(+btn.dataset.add);
    };
  });
}

function addToCart(productId) {
  const p = state.products.find((x) => x.id === productId) || state.currentProduct;
  if (!p) return;
  const item = state.cart.find((x) => x.product_id === productId);
  if (item) item.qty += 1;
  else
    state.cart.push({
      product_id: productId,
      name: p.name,
      price: p.final_price,
      qty: 1,
    });
  saveCart();
  toast("Добавлено в корзину", "success");
}

async function openProduct(id) {
  try {
    const p = await api(`/products/${id}`);
    state.currentProduct = p;
    state.products = state.products.some((x) => x.id === id)
      ? state.products
      : [...state.products, p];
    showPage("product");
    const disc =
      p.discount_percent > 0
        ? `<span class="discount-badge">-${p.discount_percent}%</span>`
        : "";
    const old =
      p.discount_percent > 0
        ? `<span class="price-old">${formatPrice(p.price)}</span>`
        : "";
    const img = p.image_url
      ? `<img src="${p.image_url}" alt=""/>`
      : `<span class="placeholder">📦</span>`;
    $("#product-detail").innerHTML = `
      <div class="product-detail-grid">
        <div class="product-detail-img">${disc}${img}</div>
        <div class="product-detail-info">
          <h1>${p.name}</h1>
          <div class="product-prices big">
            <span class="price-final">${formatPrice(p.final_price)}</span>${old}
          </div>
          <p class="product-desc">${p.description || ""}</p>
          <p class="product-stock in-stock">В наличии: ${p.quantity}</p>
          <button class="btn btn-primary btn-lg" id="btn-detail-add">В корзину</button>
        </div>
      </div>`;
    $("#btn-detail-add").onclick = () => addToCart(p.id);
    const reviews = await api(`/products/${id}/reviews`);
    $("#reviews-list").innerHTML = reviews.length
      ? reviews
          .map(
            (r) =>
              `<div class="review-card"><div class="review-head"><strong>${r.username}</strong><span class="stars">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</span></div><p>${r.text || ""}</p></div>`
          )
          .join("")
      : "<p class='page-sub'>Пока нет отзывов</p>";
    const form = $("#form-review");
    const hint = $("#review-hint");
    if (state.token) {
      form.style.display = "";
      hint.textContent = "";
      form.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        try {
          await api(`/products/${id}/reviews`, {
            method: "POST",
            body: JSON.stringify({ rating: +fd.get("rating"), text: fd.get("text") }),
          });
          toast("Отзыв отправлен", "success");
          openProduct(id);
        } catch (err) {
          toast(err.message, "error");
        }
      };
    } else {
      form.style.display = "none";
      hint.textContent = "Войдите, чтобы оставить отзыв (после покупки)";
    }
  } catch (e) {
    toast(e.message, "error");
  }
}

function renderCart() {
  const list = $("#cart-items");
  const footer = $("#cart-footer");
  const empty = $("#cart-empty");
  if (!state.cart.length) {
    list.innerHTML = "";
    footer.style.display = "none";
    empty.style.display = "";
    return;
  }
  empty.style.display = "none";
  footer.style.display = "";
  let total = 0;
  list.innerHTML = state.cart
    .map((item, idx) => {
      total += item.price * item.qty;
      return `<div class="cart-item">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-meta">${formatPrice(item.price)} × ${item.qty}</div>
        </div>
        <div class="cart-item-qty">
          <button data-dec="${idx}">−</button>
          <span>${item.qty}</span>
          <button data-inc="${idx}">+</button>
        </div>
        <div class="cart-item-price">${formatPrice(item.price * item.qty)}</div>
        <button class="btn btn-sm btn-outline" data-rm="${idx}">✕</button>
      </div>`;
    })
    .join("");
  $("#cart-total").textContent = formatPrice(total);
  list.querySelectorAll("[data-inc]").forEach((b) => {
    b.onclick = () => {
      state.cart[+b.dataset.inc].qty++;
      saveCart();
      renderCart();
    };
  });
  list.querySelectorAll("[data-dec]").forEach((b) => {
    b.onclick = () => {
      const i = +b.dataset.dec;
      state.cart[i].qty--;
      if (state.cart[i].qty <= 0) state.cart.splice(i, 1);
      saveCart();
      renderCart();
    };
  });
  list.querySelectorAll("[data-rm]").forEach((b) => {
    b.onclick = () => {
      state.cart.splice(+b.dataset.rm, 1);
      saveCart();
      renderCart();
    };
  });
}

async function checkout() {
  if (!state.token) {
    toast("Войдите, чтобы оформить заказ", "error");
    showPage("login");
    return;
  }
  if (!state.cart.length) return;
  try {
    const body = {
      items: state.cart.map((i) => ({ product_id: i.product_id, qty: i.qty })),
      shipping_address: ($("#shipping-address") || {}).value || "",
    };
    const res = await api("/cart/pay", { method: "POST", body: JSON.stringify(body) });
    state.cart = [];
    saveCart();
    if (res.confirmation_url) {
      location.href = res.confirmation_url;
    } else {
      toast(res.message || "Заказ оформлен", "success");
      showPage("orders");
    }
  } catch (e) {
    toast(e.message, "error");
  }
}

async function loadOrders() {
  if (!state.token) {
    showPage("login");
    return;
  }
  try {
    const orders = await api("/cart/orders");
    const list = $("#orders-list");
    const empty = $("#orders-empty");
    if (!orders.length) {
      list.innerHTML = "";
      empty.style.display = "";
      return;
    }
    empty.style.display = "none";
    list.innerHTML = orders
      .map(
        (o) => `<div class="order-card">
        <div class="order-head">
          <span class="order-id">Заказ #${o.id}</span>
          <div class="order-badges">
            <span class="order-status ${o.status}">${o.status}</span>
            <span class="order-status delivery ${o.delivery_status}">${o.delivery_status}</span>
          </div>
        </div>
        <div class="order-items">${(o.items || []).map((i) => `${i.product_name} ×${i.quantity}`).join(", ")}</div>
        <div class="order-total">${formatPrice(o.total_amount)}</div>
        <div class="order-meta">${o.shipping_address || ""} ${o.tracking_number ? "· трек " + o.tracking_number : ""}</div>
      </div>`
      )
      .join("");
  } catch (e) {
    toast(e.message, "error");
  }
}

async function loadAdmin() {
  if (!state.user || state.user.role !== "admin") {
    toast("Нужны права admin", "error");
    return;
  }
  try {
    const cats = await api("/categories");
    const products = await api("/admin/products");
    const tbody = $("#tbl-cats tbody");
    tbody.innerHTML = cats
      .map(
        (c) =>
          `<tr><td>${c.name}</td><td>${c.slug}</td><td><button class="btn btn-sm btn-outline" data-del-cat="${c.id}">Удалить</button></td></tr>`
      )
      .join("");
    tbody.querySelectorAll("[data-del-cat]").forEach((b) => {
      b.onclick = async () => {
        await api(`/admin/categories/${b.dataset.delCat}`, { method: "DELETE" });
        loadAdmin();
      };
    });
    const sel = $("#admin-cat-select");
    sel.innerHTML = cats.map((c) => `<option value="${c.id}">${c.name}</option>`).join("");
    const pt = $("#tbl-products tbody");
    pt.innerHTML = products
      .map(
        (p) =>
          `<tr><td>${p.id}</td><td>${p.name}</td><td>${formatPrice(p.price)}</td><td>${p.discount_percent}%</td><td>${p.quantity}</td><td><button class="btn btn-sm btn-outline" data-del-p="${p.id}">Удалить</button></td></tr>`
      )
      .join("");
    pt.querySelectorAll("[data-del-p]").forEach((b) => {
      b.onclick = async () => {
        await api(`/admin/products/${b.dataset.delP}`, { method: "DELETE" });
        loadAdmin();
      };
    });
  } catch (e) {
    toast(e.message, "error");
  }
}

async function refreshUser() {
  if (!state.token) {
    state.user = null;
    $("#user-label").textContent = "Войти";
    return;
  }
  try {
    state.user = await api("/auth/me");
    $("#user-label").textContent = state.user.username;
  } catch {
    state.token = "";
    localStorage.removeItem("token");
    state.user = null;
    $("#user-label").textContent = "Войти";
  }
}

function bindForms() {
  $("#form-login")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const tok = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({ username: fd.get("username"), password: fd.get("password") }),
      });
      state.token = tok.access_token;
      localStorage.setItem("token", state.token);
      await refreshUser();
      toast("Вход выполнен", "success");
      showPage("home");
    } catch (err) {
      toast(err.message, "error");
    }
  });
  $("#form-register")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          email: fd.get("email"),
          username: fd.get("username"),
          password: fd.get("password"),
        }),
      });
      toast("Аккаунт создан, войдите", "success");
      showPage("login");
    } catch (err) {
      toast(err.message, "error");
    }
  });
  $("#form-forgot")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const r = await api("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email: fd.get("email") }),
      });
      toast(r.message || "Отправлено", "success");
    } catch (err) {
      toast(err.message, "error");
    }
  });
  $("#form-reset")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({
          token: fd.get("token"),
          new_password: fd.get("new_password"),
          password_confirm: fd.get("password_confirm"),
        }),
      });
      toast("Пароль изменён", "success");
      showPage("login");
    } catch (err) {
      toast(err.message, "error");
    }
  });
  $("#form-add-cat")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api("/admin/categories", {
        method: "POST",
        body: JSON.stringify({ name: fd.get("name") }),
      });
      e.target.reset();
      loadAdmin();
    } catch (err) {
      toast(err.message, "error");
    }
  });
  $("#form-add-product")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const category_id = fd.get("category_id");
    try {
      await api(`/admin/products?category_id=${category_id}`, {
        method: "POST",
        body: JSON.stringify({
          name: fd.get("name"),
          price: +fd.get("price"),
          discount_percent: +fd.get("discount_percent") || 0,
          quantity: +fd.get("quantity"),
        }),
      });
      e.target.reset();
      loadAdmin();
    } catch (err) {
      toast(err.message, "error");
    }
  });
  $("#btn-pay")?.addEventListener("click", checkout);
  $("#btn-logout")?.addEventListener("click", () => {
    state.token = "";
    state.user = null;
    localStorage.removeItem("token");
    $("#user-label").textContent = "Войти";
    toast("Вы вышли");
    showPage("home");
  });
  $("#btn-search")?.addEventListener("click", async () => {
    const q = $("#search-input").value.trim();
    if (!q) return loadHome();
    try {
      state.products = await api(`/products?q=${encodeURIComponent(q)}`);
      $("#categories-grid").style.display = "none";
      const grid = $("#products-grid");
      grid.style.display = "";
      $("#catalog-title").textContent = `Поиск: ${q}`;
      $("#catalog-sub").textContent = `${state.products.length} товаров`;
      renderProducts(grid, state.products);
    } catch (e) {
      toast(e.message, "error");
    }
  });
}

document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-page]");
  if (a) {
    e.preventDefault();
    const page = a.dataset.page;
    if (page === "login" && state.user) {
      if (state.user.role === "admin") showPage("admin");
      else showPage("orders");
      return;
    }
    showPage(page);
  }
});

(async function init() {
  updateCartBadge();
  bindForms();
  await refreshUser();
  const hash = location.hash || "";
  if (hash.startsWith("#reset")) {
    const params = new URLSearchParams(hash.split("?")[1] || "");
    const token = params.get("token");
    if (token) {
      $("#reset-token").value = token;
      showPage("reset");
      return;
    }
  }
  await loadHome();
})();
