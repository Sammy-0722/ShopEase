// ── Router ────────────────────────────────────────────────
let _currentPage = 'home';
let _currentParam = null;

function navigate(page, param = null) {
  _currentPage = page;
  _currentParam = param;

  window.scrollTo({ top: 0, behavior: 'smooth' });
  closeCart();

  switch (page) {
    case 'home':     renderHome(); break;
    case 'products': renderProducts(); break;
    case 'product':  renderProduct(param); break;
    case 'login':    renderLogin(); break;
    case 'register': renderRegister(); break;
    case 'cart':     openCart(); break;
    case 'checkout': renderCheckout(); break;
    case 'orders':   renderOrders(); break;
    case 'success':  renderSuccess(param); break;
    default:         renderHome();
  }
}

// ── Init ──────────────────────────────────────────────────
async function init() {
  Auth.updateNav();
  await Cart.load();
  navigate('home');
}

window.addEventListener('DOMContentLoaded', init);