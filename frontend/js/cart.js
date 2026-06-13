const Cart = {
  items: [],

  async load() {
    if (!Auth.isLoggedIn()) { this.items = []; this.updateCount(); return; }
    try {
      const data = await API.getCart();
      this.items = data.items || [];
      this.updateCount();
    } catch { this.items = []; }
  },

  updateCount() {
    const total = this.items.reduce((s, i) => s + i.quantity, 0);
    document.getElementById('cartCount').textContent = total;
  },

  async add(productId, quantity = 1) {
    if (!Auth.isLoggedIn()) { navigate('login'); showToast('Sign in to add items to cart'); return; }
    try {
      await API.addToCart(productId, quantity);
      await this.load();
      showToast('Added to cart!', 'success');
      openCart();
    } catch (e) { showToast(e.message, 'error'); }
  },

  async remove(productId) {
    try {
      await API.removeFromCart(productId);
      await this.load();
      renderCartDrawer();
    } catch (e) { showToast(e.message, 'error'); }
  },

  async updateQty(productId, qty) {
    if (qty < 1) { await this.remove(productId); return; }
    try {
      await API.addToCart(productId, qty);
      await this.load();
      renderCartDrawer();
    } catch (e) { showToast(e.message, 'error'); }
  },

  clear() { this.items = []; this.updateCount(); },

  getSubtotal() { return this.items.reduce((s, i) => s + (i.product?.price || 0) * i.quantity, 0); },
  getShipping() { return this.getSubtotal() > 50 ? 0 : 9.99; },
  getTax() { return this.getSubtotal() * 0.08; },
  getTotal() { return this.getSubtotal() + this.getShipping() + this.getTax(); }
};

function openCart() {
  if (!Auth.isLoggedIn()) { navigate('login'); return; }
  renderCartDrawer();
  document.getElementById('cartDrawer').classList.add('open');
  document.getElementById('drawerOverlay').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cartDrawer').classList.remove('open');
  document.getElementById('drawerOverlay').classList.remove('active');
  document.body.style.overflow = '';
}

function renderCartDrawer() {
  const body = document.getElementById('cartItems');
  const footer = document.getElementById('cartFooter');

  if (!Cart.items.length) {
    body.innerHTML = `
      <div class="cart-empty">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
        <p>Your cart is empty</p>
      </div>`;
    footer.innerHTML = `<button class="btn btn-primary btn-full" onclick="closeCart(); navigate('products')">Browse Products</button>`;
    return;
  }

  body.innerHTML = Cart.items.map(item => `
    <div class="cart-item">
      <img class="cart-item-img" src="${item.product?.image || ''}" alt="${item.product?.name || ''}"/>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.product?.name || ''}</div>
        <div class="cart-item-price">$${(item.product?.price || 0).toFixed(2)}</div>
        <div class="cart-item-actions">
          <div class="cart-item-qty">
            <button onclick="Cart.updateQty('${item.productId}', ${item.quantity - 1})">−</button>
            <span>${item.quantity}</span>
            <button onclick="Cart.updateQty('${item.productId}', ${item.quantity + 1})">+</button>
          </div>
          <button class="remove-item" onclick="Cart.remove('${item.productId}')">Remove</button>
        </div>
      </div>
    </div>
  `).join('');

  const subtotal = Cart.getSubtotal();
  const shipping = Cart.getShipping();
  const tax = Cart.getTax();
  const total = Cart.getTotal();

  footer.innerHTML = `
    <div class="cart-summary">
      <div class="cart-summary-row"><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
      <div class="cart-summary-row"><span>Shipping</span><span>${shipping === 0 ? 'Free' : '$' + shipping.toFixed(2)}</span></div>
      <div class="cart-summary-row"><span>Tax (8%)</span><span>$${tax.toFixed(2)}</span></div>
      <div class="cart-summary-row total"><span>Total</span><span>$${total.toFixed(2)}</span></div>
    </div>
    <button class="btn btn-primary btn-full" onclick="closeCart(); navigate('checkout')">Proceed to Checkout</button>
  `;
}