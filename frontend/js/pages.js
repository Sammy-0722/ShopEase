// ── Utilities ─────────────────────────────────────────────
function stars(rating) {
  const full = Math.floor(rating), half = rating % 1 >= 0.5;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - (half ? 1 : 0));
}

function badgeClass(badge) {
  if (!badge) return '';
  if (badge === 'New') return 'badge-new';
  if (badge === 'Bestseller') return 'badge-bestseller';
  return '';
}

function showToast(msg, type = '') {
  const c = document.getElementById('toastContainer');
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span>${msg}</span>`;
  c.appendChild(t);
  setTimeout(() => { t.classList.add('hiding'); setTimeout(() => t.remove(), 300); }, 3000);
}

function loader() { return `<div class="loader"><div class="spinner"></div></div>`; }

// ── Home Page ─────────────────────────────────────────────
async function renderHome() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <section class="hero">
      <div class="hero-inner">
        <span class="hero-eyebrow">New arrivals every week</span>
        <h1>Products you'll <em>actually</em> love</h1>
        <p>Curated essentials for work, home, and everywhere in between. Free shipping on orders over $50.</p>
        <div class="hero-actions">
          <button class="btn btn-primary btn-lg" onclick="navigate('products')">Shop Now</button>
          <button class="btn btn-outline btn-lg" style="border-color:rgba(255,255,255,.3);color:#fff" onclick="navigate('products')">View All Products</button>
        </div>
        <div class="hero-stats">
          <div class="stat"><div class="stat-num">8+</div><div class="stat-label">Products</div></div>
          <div class="stat"><div class="stat-num">$0</div><div class="stat-label">Shipping over $50</div></div>
          <div class="stat"><div class="stat-num">4.6★</div><div class="stat-label">Avg. Rating</div></div>
        </div>
      </div>
    </section>
    <div class="page">
      <div class="page-header"><h1>Featured Products</h1><p>Handpicked for quality and value</p></div>
      <div id="featuredGrid" class="products-grid">${loader()}</div>
    </div>
  `;

  try {
    const products = await API.getProducts({ sort: 'rating' });
    const featured = products.slice(0, 4);
    document.getElementById('featuredGrid').innerHTML = featured.map(renderProductCard).join('');
  } catch { document.getElementById('featuredGrid').innerHTML = '<p>Failed to load products.</p>'; }
}

function renderProductCard(p) {
  return `
    <div class="product-card" onclick="navigate('product', '${p._id}')">
      <div class="product-img">
        <img src="${p.image}" alt="${p.name}" loading="lazy"/>
        ${p.badge ? `<span class="product-badge ${badgeClass(p.badge)}">${p.badge}</span>` : ''}
      </div>
      <div class="product-info">
        <div class="product-category">${p.category}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-rating">
          <span class="stars">${stars(p.rating)}</span>
          <span class="rating-count">(${p.reviews})</span>
        </div>
        <div class="product-price">
          <span class="price-current">$${p.price.toFixed(2)}</span>
          ${p.originalPrice ? `<span class="price-original">$${p.originalPrice.toFixed(2)}</span>` : ''}
        </div>
      </div>
      <div class="product-actions">
        <button class="btn btn-primary" onclick="event.stopPropagation(); Cart.add('${p._id}')">Add to Cart</button>
        <button class="btn btn-outline" onclick="event.stopPropagation(); navigate('product','${p._id}')">Details</button>
      </div>
    </div>
  `;
}

// ── Products Page ─────────────────────────────────────────
let _filters = { search: '', category: 'All', sort: 'rating' };

async function renderProducts() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="page">
      <div class="page-header"><h1>All Products</h1><p>Find exactly what you're looking for</p></div>
      <div class="filters-bar">
        <input type="text" placeholder="Search products…" id="searchInput" value="${_filters.search}" oninput="debounceSearch(this.value)"/>
        <select id="categoryFilter" onchange="applyCategory(this.value)">
          <option value="All">All Categories</option>
        </select>
        <select id="sortFilter" onchange="applySort(this.value)">
          <option value="rating">Top Rated</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="newest">Newest</option>
        </select>
      </div>
      <div id="productsGrid" class="products-grid">${loader()}</div>
    </div>
  `;

  // Set saved filter values
  document.getElementById('categoryFilter').value = _filters.category;
  document.getElementById('sortFilter').value = _filters.sort;

  await loadCategories();
  await loadProducts();
}

async function loadCategories() {
  try {
    const cats = await API.getCategories();
    const sel = document.getElementById('categoryFilter');
    if (!sel) return;
    sel.innerHTML = cats.map(c => `<option value="${c}" ${c === _filters.category ? 'selected' : ''}>${c}</option>`).join('');
  } catch {}
}

async function loadProducts() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  grid.innerHTML = loader();
  try {
    const params = { sort: _filters.sort };
    if (_filters.category !== 'All') params.category = _filters.category;
    if (_filters.search) params.search = _filters.search;
    const products = await API.getProducts(params);
    grid.innerHTML = products.length
      ? products.map(renderProductCard).join('')
      : `<div class="empty-state"><h3>No products found</h3><p>Try a different search or filter.</p></div>`;
  } catch { grid.innerHTML = '<p>Failed to load products.</p>'; }
}

let _searchTimer;
function debounceSearch(val) {
  clearTimeout(_searchTimer);
  _filters.search = val;
  _searchTimer = setTimeout(loadProducts, 350);
}
function applyCategory(val) { _filters.category = val; loadProducts(); }
function applySort(val) { _filters.sort = val; loadProducts(); }

// ── Product Detail Page ───────────────────────────────────
async function renderProduct(id) {
  const app = document.getElementById('app');
  app.innerHTML = `<div class="product-detail">${loader()}</div>`;

  try {
    const p = await API.getProduct(id);
    let qty = 1;

    app.innerHTML = `
      <div class="product-detail">
        <a class="back-btn" href="#" onclick="history.back(); return false;">← Back</a>
        <div class="product-detail-grid">
          <div class="detail-img-wrap">
            <img src="${p.image}" alt="${p.name}"/>
          </div>
          <div class="detail-info">
            <div class="detail-category">${p.category}</div>
            <h1 class="detail-name">${p.name}</h1>
            <div class="detail-rating">
              <span class="stars" style="font-size:1rem">${stars(p.rating)}</span>
              <span style="font-size:.85rem;color:var(--text-2)">${p.rating} · ${p.reviews} reviews</span>
            </div>
            <div class="detail-price">
              <span class="price-current">$${p.price.toFixed(2)}</span>
              ${p.originalPrice ? `<span class="price-original">$${p.originalPrice.toFixed(2)}</span>` : ''}
            </div>
            <p class="detail-desc">${p.description}</p>
            <div class="detail-stock">
              ${p.stock > 10
                ? `<span class="stock-ok">✓ In stock (${p.stock} available)</span>`
                : p.stock > 0
                ? `<span class="stock-low">⚠ Only ${p.stock} left</span>`
                : `<span class="stock-out">✕ Out of stock</span>`}
            </div>
            ${p.stock > 0 ? `
            <div class="qty-row">
              <span style="font-size:.85rem;font-weight:600">Quantity:</span>
              <div class="qty-ctrl">
                <button id="qtyMinus" onclick="changeQty(-1, ${p.stock})">−</button>
                <span id="qtyVal">1</span>
                <button id="qtyPlus" onclick="changeQty(1, ${p.stock})">+</button>
              </div>
            </div>
            <div style="display:flex;gap:12px;flex-wrap:wrap">
              <button class="btn btn-primary btn-lg" style="flex:1" onclick="addDetailToCart('${p._id}')">Add to Cart</button>
              <button class="btn btn-outline btn-lg" onclick="openCart()">View Cart</button>
            </div>` : ''}
          </div>
        </div>
      </div>
    `;

    window._detailQty = 1;
  } catch { app.innerHTML = '<div class="page"><p>Product not found.</p></div>'; }
}

function changeQty(delta, max) {
  window._detailQty = Math.max(1, Math.min(max, (window._detailQty || 1) + delta));
  document.getElementById('qtyVal').textContent = window._detailQty;
}

async function addDetailToCart(id) {
  await Cart.add(id, window._detailQty || 1);
}

// ── Auth Pages ────────────────────────────────────────────
function renderLogin() {
  document.getElementById('app').innerHTML = `
    <div class="auth-page">
      <div class="auth-card">
        <h1>Welcome back</h1>
        <p>Sign in to your ShopEase account</p>
        <div class="form-group"><label>Email</label><input type="email" id="loginEmail" placeholder="you@example.com"/></div>
        <div class="form-group"><label>Password</label><input type="password" id="loginPass" placeholder="••••••••" onkeydown="if(event.key==='Enter')submitLogin()"/></div>
        <div id="loginError" class="form-error"></div>
        <button class="btn btn-primary btn-full" style="margin-top:8px" onclick="submitLogin()">Sign In</button>
        <div class="auth-footer">Don't have an account? <a href="#" onclick="navigate('register')">Sign up free</a></div>
      </div>
    </div>`;
}

async function submitLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const pass = document.getElementById('loginPass').value;
  const err = document.getElementById('loginError');
  err.textContent = '';
  if (!email || !pass) { err.textContent = 'Please fill in all fields.'; return; }
  try {
    const data = await API.login({ email, password: pass });
    Auth.setSession(data.token, data.user);
    await Cart.load();
    showToast(`Welcome back, ${data.user.name}!`, 'success');
    navigate('home');
  } catch (e) { err.textContent = e.message; }
}

function renderRegister() {
  document.getElementById('app').innerHTML = `
    <div class="auth-page">
      <div class="auth-card">
        <h1>Create account</h1>
        <p>Join ShopEase and start shopping</p>
        <div class="form-group"><label>Full Name</label><input type="text" id="regName" placeholder="Jane Smith"/></div>
        <div class="form-group"><label>Email</label><input type="email" id="regEmail" placeholder="you@example.com"/></div>
        <div class="form-group"><label>Password</label><input type="password" id="regPass" placeholder="Min. 6 characters" onkeydown="if(event.key==='Enter')submitRegister()"/></div>
        <div id="regError" class="form-error"></div>
        <button class="btn btn-primary btn-full" style="margin-top:8px" onclick="submitRegister()">Create Account</button>
        <div class="auth-footer">Already have an account? <a href="#" onclick="navigate('login')">Sign in</a></div>
      </div>
    </div>`;
}

async function submitRegister() {
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const pass = document.getElementById('regPass').value;
  const err = document.getElementById('regError');
  err.textContent = '';
  if (!name || !email || !pass) { err.textContent = 'Please fill in all fields.'; return; }
  if (pass.length < 6) { err.textContent = 'Password must be at least 6 characters.'; return; }
  try {
    const data = await API.register({ name, email, password: pass });
    Auth.setSession(data.token, data.user);
    await Cart.load();
    showToast(`Welcome, ${data.user.name}!`, 'success');
    navigate('home');
  } catch (e) { err.textContent = e.message; }
}

// ── Checkout Page ─────────────────────────────────────────
function renderCheckout() {
  if (!Auth.isLoggedIn()) { navigate('login'); return; }
  if (!Cart.items.length) { navigate('cart'); return; }

  const subtotal = Cart.getSubtotal();
  const shipping = Cart.getShipping();
  const tax = Cart.getTax();
  const total = Cart.getTotal();

  document.getElementById('app').innerHTML = `
    <div class="page">
      <div class="page-header"><h1>Checkout</h1></div>
      <div class="checkout-grid">
        <div>
          <div class="checkout-card" style="margin-bottom:20px">
            <h2>Shipping Address</h2>
            <div class="form-group"><label>Full Name</label><input type="text" id="shipName" placeholder="Jane Smith"/></div>
            <div class="form-group"><label>Address</label><input type="text" id="shipAddr" placeholder="123 Main Street"/></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
              <div class="form-group"><label>City</label><input type="text" id="shipCity" placeholder="New York"/></div>
              <div class="form-group"><label>ZIP Code</label><input type="text" id="shipZip" placeholder="10001"/></div>
            </div>
            <div class="form-group"><label>Country</label><input type="text" id="shipCountry" placeholder="United States"/></div>
          </div>
          <div class="checkout-card">
            <h2>Payment Method</h2>
            <div class="payment-options">
              <label class="payment-option"><input type="radio" name="payment" value="Credit Card" checked/><span class="payment-option-label">💳 Credit / Debit Card</span></label>
              <label class="payment-option"><input type="radio" name="payment" value="PayPal"/><span class="payment-option-label">🅿 PayPal</span></label>
              <label class="payment-option"><input type="radio" name="payment" value="Cash on Delivery"/><span class="payment-option-label">💵 Cash on Delivery</span></label>
            </div>
          </div>
        </div>
        <div>
          <div class="checkout-card">
            <h2>Order Summary</h2>
            <div class="order-summary-items">
              ${Cart.items.map(i => `
                <div class="order-summary-item">
                  <img class="order-summary-img" src="${i.product?.image || ''}" alt="${i.product?.name || ''}"/>
                  <div class="order-summary-info">
                    <div class="name">${i.product?.name || ''}</div>
                    <div class="qty">Qty: ${i.quantity}</div>
                    <div class="price">$${((i.product?.price || 0) * i.quantity).toFixed(2)}</div>
                  </div>
                </div>`).join('')}
            </div>
            <div class="cart-summary">
              <div class="cart-summary-row"><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
              <div class="cart-summary-row"><span>Shipping</span><span>${shipping === 0 ? 'Free' : '$' + shipping.toFixed(2)}</span></div>
              <div class="cart-summary-row"><span>Tax (8%)</span><span>$${tax.toFixed(2)}</span></div>
              <div class="cart-summary-row total"><span>Total</span><span>$${total.toFixed(2)}</span></div>
            </div>
            <div id="checkoutError" class="form-error" style="margin-bottom:10px"></div>
            <button class="btn btn-primary btn-full btn-lg" onclick="submitOrder()">Place Order →</button>
          </div>
        </div>
      </div>
    </div>`;
}

async function submitOrder() {
  const err = document.getElementById('checkoutError');
  err.textContent = '';
  const name = document.getElementById('shipName').value.trim();
  const addr = document.getElementById('shipAddr').value.trim();
  const city = document.getElementById('shipCity').value.trim();
  const zip = document.getElementById('shipZip').value.trim();
  const country = document.getElementById('shipCountry').value.trim();
  if (!name || !addr || !city || !zip || !country) { err.textContent = 'Please fill in all shipping fields.'; return; }

  const payment = document.querySelector('input[name="payment"]:checked')?.value;

  try {
    const order = await API.placeOrder({
      shippingAddress: { name, address: addr, city, zip, country },
      paymentMethod: payment
    });
    await Cart.load();
    navigate('success', order._id);
  } catch (e) { err.textContent = e.message; }
}

// ── Orders Page ───────────────────────────────────────────
async function renderOrders() {
  if (!Auth.isLoggedIn()) { navigate('login'); return; }
  const app = document.getElementById('app');
  app.innerHTML = `<div class="page"><div class="page-header"><h1>My Orders</h1></div><div id="ordersList">${loader()}</div></div>`;

  try {
    const orders = await API.getOrders();
    const list = document.getElementById('ordersList');
    if (!orders.length) {
      list.innerHTML = `<div class="empty-state"><h3>No orders yet</h3><p>Start shopping to see your orders here.</p><br/><button class="btn btn-primary" onclick="navigate('products')">Shop Now</button></div>`;
      return;
    }
    list.innerHTML = `<div class="orders-list">${orders.map(o => `
      <div class="order-card">
        <div class="order-card-header">
          <div>
            <div class="order-id">Order #${o._id.slice(0,8).toUpperCase()}</div>
            <div class="order-date">${new Date(o.createdAt).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' })}</div>
          </div>
          <span class="order-status status-confirmed">${o.status}</span>
        </div>
        <div class="order-card-body">
          <div class="order-items-preview">
            ${o.items.map(i => `<img class="order-item-thumb" src="${i.image}" alt="${i.name}" title="${i.name} × ${i.quantity}"/>`).join('')}
          </div>
          <div class="order-meta">
            <span>${o.items.length} item${o.items.length > 1 ? 's' : ''} · ${o.paymentMethod}</span>
            <span class="order-total">$${o.total.toFixed(2)}</span>
          </div>
        </div>
      </div>`).join('')}</div>`;
  } catch { document.getElementById('ordersList').innerHTML = '<p>Failed to load orders.</p>'; }
}

// ── Success Page ──────────────────────────────────────────
function renderSuccess(orderId) {
  document.getElementById('app').innerHTML = `
    <div class="success-page">
      <div class="success-icon">✓</div>
      <h1>Order Confirmed!</h1>
      <p>Thank you for your purchase. Your order <strong>#${orderId.slice(0,8).toUpperCase()}</strong> has been placed and is being processed.</p>
      <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
        <button class="btn btn-primary btn-lg" onclick="navigate('orders')">View My Orders</button>
        <button class="btn btn-outline btn-lg" onclick="navigate('products')">Continue Shopping</button>
      </div>
    </div>`;
}