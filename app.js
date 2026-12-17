(() => {
  const PRODUCT = {
    id: '62234',
    name: 'Twenty Seven Classic Sweatpants',
    price: 1075,
    images: {
      Black: { main: 'assets/sweatpants-black-main.jpg', gallery: ['assets/black-thumb-1.jpg','assets/black-thumb-2.jpg','assets/black-thumb-3.jpg'] },
      Grey: { main: 'assets/sweatpants-grey-main.jpg', gallery: ['assets/grey-thumb-1.jpg','assets/grey-thumb-2.jpg','assets/grey-thumb-3.jpg'] },
      Brown: { main: null, gallery: [] }
    }
  };
  const CART_KEY = 'twentyseven-cart';
  const ORDER_KEY = 'twentyseven-last-demo-order';
  const money = value => `${Number(value).toLocaleString('en-US')} EGP`;
  const getCart = () => {
    try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); }
    catch { return []; }
  };
  const saveCart = cart => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    renderCart();
    renderCheckoutSummary();
  };
  const cartTotal = cart => cart.reduce((sum, item) => sum + item.qty * PRODUCT.price, 0);
  const countItems = cart => cart.reduce((sum, item) => sum + item.qty, 0);
  const productImage = color => PRODUCT.images[color]?.main || 'assets/brown-placeholder.svg';
  let selectedColor = 'Black';
  let selectedSize = '';
  let toastTimer;
  const body = document.body;
  const toast = document.querySelector('.toast');

  const showToast = message => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
  };

  function updateCounts() {
    const count = countItems(getCart());
    document.querySelectorAll('.cart-count').forEach(el => el.textContent = count);
  }

  function renderCart() {
    const cart = getCart();
    const drawer = document.querySelector('.cart-drawer');
    const itemsEl = document.querySelector('.cart-items');
    if (!drawer || !itemsEl) { updateCounts(); return; }
    drawer.classList.toggle('empty', cart.length === 0);
    itemsEl.innerHTML = cart.map(item => `
      <article class="cart-line" data-line="${item.key}">
        <img src="${productImage(item.color)}" alt="${PRODUCT.name} - ${item.color}">
        <div><h3>${PRODUCT.name}</h3><p>${item.color} / Size ${item.size}</p><strong>${money(PRODUCT.price * item.qty)}</strong>
          <div class="quantity-control"><button type="button" data-qty="-1" data-key="${item.key}" aria-label="Decrease quantity">−</button><span>${item.qty}</span><button type="button" data-qty="1" data-key="${item.key}" aria-label="Increase quantity">+</button></div>
        </div><button class="remove-line" type="button" data-remove="${item.key}">REMOVE</button>
      </article>`).join('');
    document.querySelectorAll('.cart-subtotal').forEach(el => el.textContent = money(cartTotal(cart)));
    updateCounts();
  }

  function openCart() {
    body.classList.add('cart-open');
    document.querySelector('.cart-drawer')?.setAttribute('aria-hidden', 'false');
  }
  function closeCart() {
    body.classList.remove('cart-open');
    document.querySelector('.cart-drawer')?.setAttribute('aria-hidden', 'true');
  }

  function addToCart({ open = true } = {}) {
    if (!selectedSize) {
      showToast('Please select a size first.');
      document.querySelector('.size-block')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }
    const cart = getCart();
    const key = `${PRODUCT.id}-${selectedColor}-${selectedSize}`;
    const existing = cart.find(item => item.key === key);
    if (existing) existing.qty += 1;
    else cart.push({ key, productId: PRODUCT.id, name: PRODUCT.name, color: selectedColor, size: selectedSize, qty: 1, price: PRODUCT.price });
    saveCart(cart);
    showToast('Added to your cart.');
    if (open) openCart();
    return true;
  }

  document.querySelectorAll('[data-open-cart]').forEach(btn => btn.addEventListener('click', openCart));
  document.querySelectorAll('[data-close-cart]').forEach(el => el.addEventListener('click', closeCart));
  document.querySelector('.cart-items')?.addEventListener('click', event => {
    const qtyButton = event.target.closest('[data-qty]');
    const removeButton = event.target.closest('[data-remove]');
    const cart = getCart();
    if (qtyButton) {
      const item = cart.find(row => row.key === qtyButton.dataset.key);
      if (item) item.qty += Number(qtyButton.dataset.qty);
      saveCart(cart.filter(row => row.qty > 0));
    }
    if (removeButton) saveCart(cart.filter(row => row.key !== removeButton.dataset.remove));
  });

  const mainImage = document.querySelector('#main-product-image');
  function setColor(color) {
    selectedColor = color;
    document.querySelectorAll('.color-swatch').forEach(btn => {
      const active = btn.dataset.color === color;
      btn.classList.toggle('selected', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    const label = document.querySelector('#selected-color-label');
    if (label) label.textContent = color;
    const note = document.querySelector('#color-note');
    const data = PRODUCT.images[color];
    if (mainImage) {
      if (data.main) {
        mainImage.innerHTML = `<img src="${data.main}" alt="${PRODUCT.name} — ${color}">`;
        document.querySelectorAll('.thumb').forEach((thumb, index) => {
          thumb.hidden = false;
          thumb.dataset.image = data.gallery[index];
          thumb.querySelector('img').src = data.gallery[index];
          thumb.classList.toggle('active', index === 0);
        });
        if (note) note.textContent = `${color} color selected.`;
      } else {
        mainImage.innerHTML = `<div class="brown-unavailable"><span class="brown-sample"></span><strong>BROWN</strong><small>Product photos for this color have not been provided yet.</small></div>`;
        document.querySelectorAll('.thumb').forEach(thumb => { thumb.hidden = true; thumb.classList.remove('active'); });
        if (note) note.textContent = 'Brown selected — product photo pending.';
      }
    }
  }
  document.querySelectorAll('.color-swatch').forEach(btn => btn.addEventListener('click', () => setColor(btn.dataset.color)));
  document.querySelectorAll('.thumb').forEach(btn => btn.addEventListener('click', () => {
    if (!mainImage || !btn.dataset.image) return;
    mainImage.innerHTML = `<img src="${btn.dataset.image}" alt="${PRODUCT.name} — ${selectedColor}">`;
    document.querySelectorAll('.thumb').forEach(thumb => thumb.classList.toggle('active', thumb === btn));
  }));
  document.querySelectorAll('.size-options button').forEach(btn => btn.addEventListener('click', () => {
    selectedSize = btn.dataset.size;
    document.querySelectorAll('.size-options button').forEach(size => size.classList.toggle('selected', size === btn));
    const note = document.querySelector('.size-note');
    if (note) note.textContent = `Size ${selectedSize} selected.`;
  }));
  document.querySelector('.add-to-cart')?.addEventListener('click', () => addToCart());
  document.querySelector('.buy-now')?.addEventListener('click', () => {
    if (addToCart({ open: false })) window.location.href = 'checkout.html';
  });

  document.querySelector('.checkout-button')?.addEventListener('click', () => {
    if (!getCart().length) return;
    window.location.href = 'checkout.html';
  });

  function renderCheckoutSummary() {
    const summary = document.querySelector('.checkout-items');
    if (!summary) return;
    const cart = getCart();
    summary.innerHTML = cart.length ? cart.map(item => `
      <article class="checkout-line">
        <img src="${productImage(item.color)}" alt="${PRODUCT.name} ${item.color}">
        <div class="checkout-line-copy"><strong>${PRODUCT.name}</strong><span>${item.color} · Size ${item.size} · Qty ${item.qty}</span></div>
        <b>${money(PRODUCT.price * item.qty)}</b>
      </article>`).join('') : '<div class="checkout-empty"><p>Your cart is empty.</p><a class="button button-light" href="product.html">BACK TO PRODUCT ↗</a></div>';
    document.querySelectorAll('.checkout-amount, .purchase-total').forEach(el => el.textContent = money(cartTotal(cart)));
    const purchaseButton = document.querySelector('.purchase-button');
    if (purchaseButton) purchaseButton.disabled = cart.length === 0;
  }

  const checkoutForm = document.querySelector('#checkout-form');
  if (checkoutForm) {
    renderCheckoutSummary();
    checkoutForm.addEventListener('submit', event => {
      event.preventDefault();
      const cart = getCart();
      if (!cart.length) {
        showToast('Your cart is empty.');
        return;
      }
      if (!checkoutForm.reportValidity()) return;
      const formData = new FormData(checkoutForm);
      const order = {
        id: `27-${Date.now().toString().slice(-7)}`,
        items: cart,
        total: cartTotal(cart),
        customer: {
          name: String(formData.get('name') || '').trim(),
          phone: String(formData.get('phone') || '').trim(),
          email: String(formData.get('email') || '').trim(),
          city: String(formData.get('city') || '').trim(),
          address: String(formData.get('address') || '').trim(),
          notes: String(formData.get('notes') || '').trim()
        },
        createdAt: new Date().toISOString(),
        demo: true
      };
      localStorage.setItem(ORDER_KEY, JSON.stringify(order));
      localStorage.removeItem(CART_KEY);
      window.location.href = 'thank-you.html';
    });
  }

  const thankYouPanel = document.querySelector('[data-thank-you]');
  if (thankYouPanel) {
    let order = null;
    try { order = JSON.parse(localStorage.getItem(ORDER_KEY) || 'null'); } catch { order = null; }
    if (order) {
      const nameEl = document.querySelector('[data-customer-name]');
      const idEl = document.querySelector('[data-order-id]');
      const totalEl = document.querySelector('[data-order-total]');
      const itemsEl = document.querySelector('[data-order-items]');
      if (nameEl) nameEl.textContent = order.customer?.name || 'there';
      if (idEl) idEl.textContent = order.id;
      if (totalEl) totalEl.textContent = money(order.total);
      if (itemsEl) itemsEl.innerHTML = (order.items || []).map(item => `
        <article class="checkout-line">
          <img src="${productImage(item.color)}" alt="${PRODUCT.name} ${item.color}">
          <div class="checkout-line-copy"><strong>${PRODUCT.name}</strong><span>${item.color} · Size ${item.size} · Qty ${item.qty}</span></div>
          <b>${money(PRODUCT.price * item.qty)}</b>
        </article>`).join('');
    } else {
      const title = document.querySelector('[data-thank-title]');
      const message = document.querySelector('[data-thank-message]');
      if (title) title.textContent = 'NO ORDER FOUND';
      if (message) message.textContent = 'There is no completed demo order in this browser yet.';
      document.querySelector('.thank-you-order')?.setAttribute('hidden', '');
    }
  }

  function openSizeGuide() { body.classList.add('size-open'); document.querySelector('.size-modal')?.setAttribute('aria-hidden', 'false'); }
  function closeSizeGuide() { body.classList.remove('size-open'); document.querySelector('.size-modal')?.setAttribute('aria-hidden', 'true'); }
  document.querySelector('[data-size-guide]')?.addEventListener('click', openSizeGuide);
  document.querySelectorAll('[data-close-size]').forEach(el => el.addEventListener('click', closeSizeGuide));
  document.querySelector('.mobile-menu-toggle')?.addEventListener('click', () => {
    const nav = document.querySelector('.mobile-nav');
    const isOpen = nav?.classList.toggle('open');
    document.querySelector('.mobile-menu-toggle')?.setAttribute('aria-expanded', String(Boolean(isOpen)));
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { closeCart(); closeSizeGuide(); } });
  renderCart();
})();
