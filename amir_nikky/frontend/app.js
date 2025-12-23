const API_BASE = "";

let products = [];
let cart = [];
let lastCalculation = null;
let currentPage = "home";

// ========== Routing ==========
function showPage(pageName) {
  document.querySelectorAll(".page").forEach((page) => {
    page.classList.remove("active");
  });
  const targetPage = document.getElementById(`page-${pageName}`);
  if (targetPage) {
    targetPage.classList.add("active");
    currentPage = pageName;
  }
}

function setupNavigation() {
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const page = btn.getAttribute("data-page");
      showPage(page);
      // Update active nav button
      document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  // Set initial active nav button
  document.querySelector('.nav-btn[data-page="home"]').classList.add("active");
}

// ========== Formatting ==========
function formatCurrency(amount) {
  return amount.toLocaleString("fa-IR") + " دلار";
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ========== Products Page ==========
async function fetchProducts() {
  const res = await fetch(`${API_BASE}/api/products`);
  const data = await res.json();
  products = data.products || [];
  renderProducts();
}

function renderProducts(seriesFilter = "all") {
  const container = document.getElementById("product-list");
  if (!container) return;
  
  container.innerHTML = "";

  const filtered =
    seriesFilter === "all"
      ? products
      : products.filter((p) => String(p.series) === String(seriesFilter));

  filtered.forEach((p) => {
    const card = document.createElement("div");
    card.className = "product-card";

    card.innerHTML = `
      <div class="product-top-row">
        <div class="product-badge badge-series-${p.series}">
          سری ${p.series}
        </div>
      </div>
      <div class="product-image-wrapper">
        <img
          src="/pictures/${p.image}"
          alt="${p.name}"
          class="product-image"
        />
      </div>
      <h3 class="product-title">${p.name}</h3>
      <p class="product-meta">${p.storage} • ${p.color}</p>
      <div class="product-footer">
        <div class="price">
          ${formatCurrency(p.price)}
        </div>
        <button class="btn-primary btn-icon">
          +
        </button>
      </div>
    `;

    card.querySelector(".btn-primary").addEventListener("click", (e) => {
      e.stopPropagation();
      addToCart(p.id);
    });

    container.appendChild(card);
  });
}

function setupFilters() {
  const chips = document.querySelectorAll(".chip");
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("chip-active"));
      chip.classList.add("chip-active");
      const series = chip.getAttribute("data-series");
      renderProducts(series);
    });
  });
}

// ========== Cart Management ==========
function addToCart(productId) {
  const existing = cart.find((item) => item.productId === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ productId, quantity: 1 });
  }
  updateCartUI();
  updateCheckoutButton();
}

function updateQuantity(productId, delta) {
  const item = cart.find((i) => i.productId === productId);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) {
    cart = cart.filter((i) => i.productId !== productId);
  }
  updateCartUI();
  updateCheckoutButton();
}

function removeFromCart(productId) {
  cart = cart.filter((i) => i.productId !== productId);
  updateCartUI();
  updateCheckoutButton();
}

async function calculateTotals() {
  const discountCodeEl = document.getElementById("discount-code");
  const discountCode = discountCodeEl ? discountCodeEl.value.trim() : "";

  if (cart.length === 0) {
    lastCalculation = {
      subtotal: 0,
      tax: 0,
      duty: 0,
      priceWithExtras: 0,
      discount: 0,
      total: 0,
    };
    renderSummary();
    return;
  }

  const res = await fetch(`${API_BASE}/api/calculate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: cart,
      discountCode,
    }),
  });

  lastCalculation = await res.json();
  renderSummary();
}

function updateCartUI() {
  const cartEmpty = document.getElementById("cart-empty");
  const cartList = document.getElementById("cart-items");

  if (!cartList) return;

  if (cart.length === 0) {
    if (cartEmpty) cartEmpty.style.display = "flex";
    cartList.innerHTML = "";
  } else {
    if (cartEmpty) cartEmpty.style.display = "none";
    cartList.innerHTML = "";

    cart.forEach((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return;

      const lineTotal = product.price * item.quantity;

      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML = `
        <div class="cart-item-main">
          <div class="cart-item-title">${product.name}</div>
          <div class="cart-item-meta">
            ${product.storage} • ${product.color}
          </div>
        </div>
        <div class="cart-item-controls">
          <div class="cart-item-price">${formatCurrency(lineTotal)}</div>
          <div class="qty-control">
            <button class="qty-btn" data-action="dec">−</button>
            <span class="qty-value">${item.quantity}</span>
            <button class="qty-btn" data-action="inc">+</button>
          </div>
          <button class="remove-btn">حذف</button>
        </div>
      `;

      row
        .querySelector('.qty-btn[data-action="dec"]')
        .addEventListener("click", () => updateQuantity(item.productId, -1));
      row
        .querySelector('.qty-btn[data-action="inc"]')
        .addEventListener("click", () => updateQuantity(item.productId, 1));
      row
        .querySelector(".remove-btn")
        .addEventListener("click", () => removeFromCart(item.productId));

      cartList.appendChild(row);
    });
  }

  const count = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartCountEl = document.getElementById("header-cart-count");
  if (cartCountEl) {
    cartCountEl.textContent = `سبد خرید: ${count.toLocaleString("fa-IR")} محصول`;
  }

  calculateTotals();
}

function updateCheckoutButton() {
  const btn = document.getElementById("go-to-checkout-btn");
  if (btn) {
    btn.disabled = cart.length === 0;
  }
}

function renderSummary() {
  const data = lastCalculation || {
    subtotal: 0,
    tax: 0,
    duty: 0,
    priceWithExtras: 0,
    discount: 0,
    total: 0,
  };

  const updateEl = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };

  updateEl("sum-subtotal", formatCurrency(data.subtotal));
  updateEl("sum-tax", formatCurrency(data.tax));
  updateEl("sum-duty", formatCurrency(data.duty));
  updateEl("sum-with-extras", formatCurrency(data.priceWithExtras));
  updateEl(
    "sum-discount",
    data.discount > 0 ? "− " + formatCurrency(data.discount) : "۰ دلار"
  );
  updateEl("sum-total", formatCurrency(data.total));

  const headerTotalEl = document.getElementById("header-total");
  if (headerTotalEl) {
    headerTotalEl.textContent = "مجموع: " + formatCurrency(data.total);
  }
}

// ========== Checkout Page ==========
function setupCheckoutPage() {
  const goToCheckoutBtn = document.getElementById("go-to-checkout-btn");
  if (goToCheckoutBtn) {
    goToCheckoutBtn.addEventListener("click", () => {
      if (cart.length > 0) {
        showPage("checkout");
        updateCartUI();
      }
    });
  }

  const backBtn = document.getElementById("back-to-products-btn");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      showPage("products");
    });
  }

  const discountBtn = document.getElementById("apply-discount-btn");
  if (discountBtn) {
    discountBtn.addEventListener("click", () => {
      calculateTotals();
    });
  }

  const discountInput = document.getElementById("discount-code");
  if (discountInput) {
    discountInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        calculateTotals();
      }
    });
  }
}

async function submitOrder() {
  if (cart.length === 0) {
    alert("سبد خرید شما خالی است.");
    return;
  }

  const firstName = document.getElementById("first-name").value.trim();
  const lastName = document.getElementById("last-name").value.trim();
  const phone = document.getElementById("phone-number").value.trim();

  if (!firstName) {
    alert("لطفاً نام خود را وارد کنید.");
    document.getElementById("first-name").focus();
    return;
  }
  if (!lastName) {
    alert("لطفاً نام خانوادگی خود را وارد کنید.");
    document.getElementById("last-name").focus();
    return;
  }
  if (!phone) {
    alert("لطفاً شماره موبایل خود را وارد کنید.");
    document.getElementById("phone-number").focus();
    return;
  }

  const discountCode = document.getElementById("discount-code").value.trim();

  try {
    const res = await fetch(`${API_BASE}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName,
        lastName,
        phone,
        items: cart,
        discountCode,
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      alert(data.error || "ثبت سفارش با خطا مواجه شد.");
      return;
    }

    alert(
      `سفارش شما با موفقیت ثبت شد.\nکد سفارش: ${data.orderId}\nنام: ${data.firstName} ${data.lastName}\nشماره تماس: ${data.phone}`
    );

    // Clear cart and form
    cart = [];
    document.getElementById("first-name").value = "";
    document.getElementById("last-name").value = "";
    document.getElementById("phone-number").value = "";
    document.getElementById("discount-code").value = "";

    // Go back to products page
    showPage("products");
    updateCartUI();
  } catch (e) {
    alert("خطا در برقراری ارتباط با سرور.");
  }
}

// ========== Home Page: Track Orders ==========
function setupHomePage() {
  const trackBtn = document.getElementById("track-order-btn");
  const trackInput = document.getElementById("track-phone-input");

  if (trackBtn) {
    trackBtn.addEventListener("click", searchOrders);
  }

  if (trackInput) {
    trackInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        searchOrders();
      }
    });
  }
}

async function searchOrders() {
  const phoneInput = document.getElementById("track-phone-input");
  const phone = phoneInput.value.trim();
  const resultsDiv = document.getElementById("track-results");

  if (!phone) {
    alert("لطفاً شماره موبایل خود را وارد کنید.");
    phoneInput.focus();
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/api/orders/search`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    });

    const data = await res.json();
    if (!res.ok) {
      alert(data.error || "خطا در جستجو.");
      return;
    }

    renderOrderResults(data.orders || []);
  } catch (e) {
    alert("خطا در برقراری ارتباط با سرور.");
  }
}

function renderOrderResults(orders) {
  const resultsDiv = document.getElementById("track-results");
  if (!resultsDiv) return;

  if (orders.length === 0) {
    resultsDiv.innerHTML = `
      <div class="no-orders">
        <p>هیچ سفارشی با این شماره موبایل یافت نشد.</p>
      </div>
    `;
    return;
  }

  resultsDiv.innerHTML = `
    <div class="orders-list">
      <h3>سفارش‌های شما (${orders.length})</h3>
      ${orders
        .map(
          (order) => `
        <div class="order-card">
          <div class="order-header">
            <div class="order-id">کد سفارش: ${order.id}</div>
            <div class="order-date">${formatDate(order.createdAt)}</div>
          </div>
          <div class="order-info">
            <div class="order-customer">
              <strong>${order.firstName} ${order.lastName}</strong>
              <span>${order.phone}</span>
            </div>
          </div>
          <div class="order-items">
            <h4>محصولات:</h4>
            <ul>
              ${order.items
                .map(
                  (item) =>
                    `<li>${item.name} × ${item.quantity} - ${formatCurrency(
                      item.lineTotal
                    )}</li>`
                )
                .join("")}
            </ul>
          </div>
          <div class="order-summary">
            <div class="order-summary-row">
              <span>قیمت محصولات:</span>
              <span>${formatCurrency(order.subtotal)}</span>
            </div>
            <div class="order-summary-row">
              <span>مالیات (۱۰٪):</span>
              <span>${formatCurrency(order.tax)}</span>
            </div>
            <div class="order-summary-row">
              <span>عوارض (۳٪):</span>
              <span>${formatCurrency(order.duty)}</span>
            </div>
            ${order.discount > 0 ? `
            <div class="order-summary-row order-discount">
              <span>تخفیف:</span>
              <span>− ${formatCurrency(order.discount)}</span>
            </div>
            ` : ""}
            <div class="order-summary-row order-total">
              <span>مبلغ نهایی:</span>
              <span>${formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>
      `
        )
        .join("")}
    </div>
  `;
}

// ========== Initialize ==========
window.addEventListener("DOMContentLoaded", () => {
  setupNavigation();
  setupFilters();
  setupCheckoutPage();
  setupHomePage();

  const submitBtn = document.getElementById("submit-order-btn");
  if (submitBtn) {
    submitBtn.addEventListener("click", submitOrder);
  }

  fetchProducts();
  showPage("home");
});
