/**
 * CraveCart — Static Frontend Application Logic
 * Handles product catalog, category filtering, localStorage cart persistence,
 * subtotal/delivery/total calculation, demo checkout validation, and order confirmation.
 */

(() => {
  'use strict';

  const STORAGE_KEY = 'cravecart_items_v1';
  const DELIVERY_FEE = 49;
  const FREE_DELIVERY_THRESHOLD = 499;

  // Inline SVG fallback in case an external photo fails to load
  const FALLBACK_IMAGE =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">' +
        '<rect width="600" height="400" fill="#f3eadf"/>' +
        '<text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#5c3220" font-family="Georgia, serif" font-size="28">CraveCart Treat</text>' +
      '</svg>'
    );

  // Sample Food Catalog (15 items across 5 categories, priced in INR)
  const PRODUCTS = [
    // Pastries
    {
      id: 'pastry-croissant',
      name: 'Butter Croissant',
      category: 'Pastries',
      price: 149,
      description: 'Flaky, golden-baked French pastry laminated with cultured butter.',
      image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'pastry-brioche',
      name: 'Cinnamon Brioche Roll',
      category: 'Pastries',
      price: 169,
      description: 'Soft swirled brioche glazed with warm Ceylon cinnamon sugar.',
      image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'pastry-macarons',
      name: 'Assorted French Macarons',
      category: 'Pastries',
      price: 219,
      description: 'Crisp almond meringue shells filled with silky cocoa and berry ganache.',
      image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=800&q=80',
    },

    // Chocolates
    {
      id: 'choco-belgian-bar',
      name: 'Belgian Dark Chocolate Bar',
      category: 'Chocolates',
      price: 249,
      description: '70% single-origin dark couverture chocolate with a velvety snap.',
      image: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'choco-truffles',
      name: 'Hazelnut Praline Truffles',
      category: 'Chocolates',
      price: 329,
      description: 'Hand-rolled dark chocolate truffles dusted in roasted cocoa and hazelnut.',
      image: 'https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'choco-brownie',
      name: 'Fudge Walnut Brownie',
      category: 'Chocolates',
      price: 189,
      description: 'Dense, crackle-top dark chocolate brownie studded with toasted walnuts.',
      image: 'https://images.unsplash.com/photo-1606312619070-d48b4c652a52?auto=format&fit=crop&w=800&q=80',
    },

    // Cakes
    {
      id: 'cake-truffle',
      name: 'Signature Chocolate Truffle Cake',
      category: 'Cakes',
      price: 549,
      description: 'Three layers of moist cocoa sponge finished in rich dark ganache.',
      image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'cake-cheesecake',
      name: 'Berry Cream Cheesecake',
      category: 'Cakes',
      price: 279,
      description: 'Baked vanilla bean cheesecake topped with compote of seasonal berries.',
      image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'cake-red-velvet',
      name: 'Red Velvet Cream Slice',
      category: 'Cakes',
      price: 259,
      description: 'Velvety crimson cocoa sponge layered with whipped cream cheese frosting.',
      image: 'https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?auto=format&fit=crop&w=800&q=80',
    },

    // Snacks
    {
      id: 'snack-samosa',
      name: 'Crispy Spiced Samosa Duo',
      category: 'Snacks',
      price: 119,
      description: 'Golden flaky pastry triangles stuffed with spiced potato and green peas.',
      image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'snack-panini',
      name: 'Grilled Herb & Cheese Panini',
      category: 'Snacks',
      price: 219,
      description: 'Toasted artisan sourdough pressed with mozzarella, cheddar, and basil pesto.',
      image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'snack-cookies',
      name: 'Almond Choco-Chip Cookies',
      category: 'Snacks',
      price: 159,
      description: 'Crisp-edged, chewy cookies loaded with dark chocolate chunks and almonds.',
      image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=800&q=80',
    },

    // Beverages
    {
      id: 'bev-latte',
      name: 'Velvety Café Latte',
      category: 'Beverages',
      price: 179,
      description: 'Double-shot Arabica espresso poured under silky steamed microfoam.',
      image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'bev-cold-brew',
      name: 'Iced Caramel Cold Brew',
      category: 'Beverages',
      price: 199,
      description: '18-hour slow-steeped cold brew swirled with house-made salted caramel.',
      image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'bev-masala-chai',
      name: 'Spiced Masala Chai',
      category: 'Beverages',
      price: 129,
      description: 'Assam black tea simmered with crushed cardamom, ginger, and cinnamon.',
      image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80',
    },
  ];

  // Application State
  let activeCategory = 'All';
  let cart = loadCartFromStorage();
  let toastTimeoutId = null;

  // Cached DOM Elements
  const productGrid = document.getElementById('product-grid');
  const categoryFilters = document.getElementById('category-filters');
  const menuStatus = document.getElementById('menu-status');
  const cartCountBadge = document.getElementById('cart-count');

  const cartDrawer = document.getElementById('cart-drawer');
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const drawerTitle = document.getElementById('drawer-title');
  const cartToggleBtn = document.getElementById('cart-toggle-btn');
  const heroCartBtn = document.getElementById('hero-cart-btn');
  const closeDrawerBtn = document.getElementById('close-drawer-btn');
  const browseMenuBtn = document.getElementById('browse-menu-btn');

  const cartView = document.getElementById('cart-view');
  const checkoutView = document.getElementById('checkout-view');
  const confirmationView = document.getElementById('confirmation-view');

  const emptyCartState = document.getElementById('empty-cart-state');
  const cartFilledState = document.getElementById('cart-filled-state');
  const deliveryBanner = document.getElementById('delivery-banner');
  const cartItemsList = document.getElementById('cart-items-list');
  const cartSubtotalEl = document.getElementById('cart-subtotal');
  const cartDeliveryEl = document.getElementById('cart-delivery');
  const cartTotalEl = document.getElementById('cart-total');

  const proceedCheckoutBtn = document.getElementById('proceed-checkout-btn');
  const clearCartBtn = document.getElementById('clear-cart-btn');
  const backToCartBtn = document.getElementById('back-to-cart-btn');
  const checkoutForm = document.getElementById('checkout-form');
  const checkoutTotalAmount = document.getElementById('checkout-total-amount');

  const nameInput = document.getElementById('customer-name');
  const phoneInput = document.getElementById('customer-phone');
  const addressInput = document.getElementById('customer-address');
  const errorName = document.getElementById('error-name');
  const errorPhone = document.getElementById('error-phone');
  const errorAddress = document.getElementById('error-address');

  const confirmedOrderIdEl = document.getElementById('confirmed-order-id');
  const confirmationDetailsEl = document.getElementById('confirmation-details');
  const newOrderBtn = document.getElementById('new-order-btn');
  const toastEl = document.getElementById('toast');
  const currentYearEl = document.getElementById('current-year');

  /* ========================================================================
     Helpers
     ======================================================================== */

  function formatINR(amount) {
    return '₹' + Number(amount).toLocaleString('en-IN');
  }

  function loadCartFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      // Filter out any malformed entries or unknown product IDs
      return parsed.filter(
        (entry) =>
          entry &&
          typeof entry.id === 'string' &&
          Number.isInteger(entry.quantity) &&
          entry.quantity > 0 &&
          PRODUCTS.some((p) => p.id === entry.id)
      );
    } catch {
      return [];
    }
  }

  function saveCartToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota or privacy-mode errors gracefully
    }
  }

  function calculateTotals() {
    const subtotal = cart.reduce((sum, item) => {
      const product = PRODUCTS.find((p) => p.id === item.id);
      return sum + (product ? product.price * item.quantity : 0);
    }, 0);

    const deliveryFee =
      subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;

    return {
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      totalItems: cart.reduce((sum, item) => sum + item.quantity, 0),
    };
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimeoutId) {
      clearTimeout(toastTimeoutId);
    }
    toastTimeoutId = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  /* ========================================================================
     Menu Rendering & Category Filtering
     ======================================================================== */

  function renderProducts() {
    const filtered =
      activeCategory === 'All'
        ? PRODUCTS
        : PRODUCTS.filter((product) => product.category === activeCategory);

    menuStatus.textContent =
      activeCategory === 'All'
        ? `Showing all ${filtered.length} items`
        : `Showing ${filtered.length} ${activeCategory}`;

    productGrid.innerHTML = filtered
      .map(
        (product) => `
      <article class="product-card" data-product-id="${product.id}">
        <div class="product-media">
          <img
            src="${product.image}"
            alt="${escapeHTML(product.name)}"
            loading="lazy"
          />
          <span class="product-category-tag">${escapeHTML(product.category)}</span>
        </div>
        <div class="product-body">
          <h3 class="product-title">${escapeHTML(product.name)}</h3>
          <p class="product-desc">${escapeHTML(product.description)}</p>
          <div class="product-footer">
            <span class="product-price">${formatINR(product.price)}</span>
            <button
              type="button"
              class="add-to-cart-btn"
              data-action="add"
              data-id="${product.id}"
            >
              Add to Cart
            </button>
          </div>
        </div>
      </article>
    `
      )
      .join('');

    // Attach graceful image fallback handlers without inline JS attributes
    productGrid.querySelectorAll('img').forEach((img) => {
      img.addEventListener('error', () => {
        if (img.src !== FALLBACK_IMAGE) {
          img.src = FALLBACK_IMAGE;
        }
      });
    });
  }

  function handleCategoryClick(event) {
    const btn = event.target.closest('.filter-pill');
    if (!btn) return;

    activeCategory = btn.dataset.category || 'All';

    categoryFilters.querySelectorAll('.filter-pill').forEach((pill) => {
      const isSelected = pill === btn;
      pill.classList.toggle('active', isSelected);
      pill.setAttribute('aria-pressed', String(isSelected));
    });

    renderProducts();
  }

  /* ========================================================================
     Cart Operations & Rendering
     ======================================================================== */

  function addToCart(productId, triggerBtn) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    const existing = cart.find((item) => item.id === productId);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ id: productId, quantity: 1 });
    }

    saveCartToStorage();
    renderCart();
    showToast(`Added ${product.name} to cart`);

    if (triggerBtn) {
      triggerBtn.textContent = 'Added ✓';
      triggerBtn.classList.add('added');
      setTimeout(() => {
        triggerBtn.textContent = 'Add to Cart';
        triggerBtn.classList.remove('added');
      }, 900);
    }
  }

  function updateQuantity(productId, delta) {
    const index = cart.findIndex((item) => item.id === productId);
    if (index === -1) return;

    cart[index].quantity += delta;
    if (cart[index].quantity <= 0) {
      cart.splice(index, 1);
    }

    saveCartToStorage();
    renderCart();
  }

  function removeFromCart(productId) {
    cart = cart.filter((item) => item.id !== productId);
    saveCartToStorage();
    renderCart();
  }

  function clearCart() {
    cart = [];
    saveCartToStorage();
    renderCart();
    showToast('Cart cleared');
  }

  function renderCart() {
    const { subtotal, deliveryFee, total, totalItems } = calculateTotals();
    cartCountBadge.textContent = String(totalItems);

    if (cart.length === 0) {
      emptyCartState.hidden = false;
      cartFilledState.hidden = true;
      cartItemsList.innerHTML = '';
      return;
    }

    emptyCartState.hidden = true;
    cartFilledState.hidden = false;

    if (deliveryFee === 0) {
      deliveryBanner.className = 'delivery-banner free';
      deliveryBanner.textContent = 'You unlocked FREE delivery on this order!';
    } else {
      const remaining = FREE_DELIVERY_THRESHOLD - subtotal;
      deliveryBanner.className = 'delivery-banner';
      deliveryBanner.textContent = `Add ${formatINR(remaining)} more for free delivery`;
    }

    cartItemsList.innerHTML = cart
      .map((item) => {
        const product = PRODUCTS.find((p) => p.id === item.id);
        if (!product) return '';
        const lineTotal = product.price * item.quantity;

        return `
        <li class="cart-item" data-id="${product.id}">
          <img
            src="${product.image}"
            alt="${escapeHTML(product.name)}"
            class="cart-item-img"
          />
          <div class="cart-item-info">
            <h4>${escapeHTML(product.name)}</h4>
            <p class="cart-item-unit">${formatINR(product.price)} each</p>
            <div class="qty-controls" aria-label="Quantity for ${escapeHTML(product.name)}">
              <button type="button" class="qty-btn" data-action="decrease" data-id="${product.id}" aria-label="Decrease quantity">-</button>
              <span class="qty-value">${item.quantity}</span>
              <button type="button" class="qty-btn" data-action="increase" data-id="${product.id}" aria-label="Increase quantity">+</button>
            </div>
          </div>
          <div class="cart-item-right">
            <span class="cart-item-total">${formatINR(lineTotal)}</span>
            <button type="button" class="remove-item-btn" data-action="remove" data-id="${product.id}">Remove</button>
          </div>
        </li>
      `;
      })
      .join('');

    cartItemsList.querySelectorAll('img').forEach((img) => {
      img.addEventListener('error', () => {
        if (img.src !== FALLBACK_IMAGE) {
          img.src = FALLBACK_IMAGE;
        }
      });
    });

    cartSubtotalEl.textContent = formatINR(subtotal);
    cartDeliveryEl.textContent = deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee);
    cartTotalEl.textContent = formatINR(total);
    checkoutTotalAmount.textContent = formatINR(total);
  }

  /* ========================================================================
     Drawer Navigation (Cart -> Demo Checkout -> Confirmation)
     ======================================================================== */

  function switchDrawerView(viewName) {
    cartView.hidden = viewName !== 'cart';
    checkoutView.hidden = viewName !== 'checkout';
    confirmationView.hidden = viewName !== 'confirmation';

    if (viewName === 'cart') {
      drawerTitle.textContent = 'Your Cart';
    } else if (viewName === 'checkout') {
      drawerTitle.textContent = 'Demo Checkout';
    } else {
      drawerTitle.textContent = 'Order Confirmed';
    }
  }

  function openDrawer(initialView = 'cart') {
    switchDrawerView(initialView);
    drawerBackdrop.hidden = false;
    cartDrawer.hidden = false;
    cartToggleBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    closeDrawerBtn.focus();
  }

  function closeDrawer() {
    drawerBackdrop.hidden = true;
    cartDrawer.hidden = true;
    cartToggleBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  /* ========================================================================
     Demo Checkout Validation & Order Confirmation
     ======================================================================== */

  function setFieldError(inputEl, errorEl, message) {
    const group = inputEl.closest('.form-group');
    if (message) {
      group.classList.add('has-error');
      errorEl.textContent = message;
    } else {
      group.classList.remove('has-error');
      errorEl.textContent = '';
    }
  }

  function validateCheckoutForm() {
    let isValid = true;

    const nameVal = nameInput.value.trim();
    if (nameVal.length < 2) {
      setFieldError(nameInput, errorName, 'Please enter your full name (at least 2 characters).');
      isValid = false;
    } else {
      setFieldError(nameInput, errorName, '');
    }

    const phoneVal = phoneInput.value.trim().replace(/\s+/g, '');
    if (!/^[6-9]\d{9}$/.test(phoneVal)) {
      setFieldError(
        phoneInput,
        errorPhone,
        'Please enter a valid 10-digit Indian mobile number (starting with 6-9).'
      );
      isValid = false;
    } else {
      setFieldError(phoneInput, errorPhone, '');
    }

    const addressVal = addressInput.value.trim();
    if (addressVal.length < 10) {
      setFieldError(
        addressInput,
        errorAddress,
        'Please enter a complete delivery address (at least 10 characters).'
      );
      isValid = false;
    } else {
      setFieldError(addressInput, errorAddress, '');
    }

    return isValid;
  }

  function generateDemoOrderId() {
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    return `CC-${randomNum}`;
  }

  function handleCheckoutSubmit(event) {
    event.preventDefault();

    if (cart.length === 0) {
      showToast('Your cart is empty. Add items before checking out.');
      switchDrawerView('cart');
      return;
    }

    if (!validateCheckoutForm()) {
      return;
    }

    const { total } = calculateTotals();
    const orderId = generateDemoOrderId();
    const customerName = nameInput.value.trim();
    const customerPhone = phoneInput.value.trim();
    const customerAddress = addressInput.value.trim();

    const orderedItemsHtml = cart
      .map((item) => {
        const product = PRODUCTS.find((p) => p.id === item.id);
        if (!product) return '';
        return `
        <li>
          <span>${item.quantity} &times; ${escapeHTML(product.name)}</span>
          <strong>${formatINR(product.price * item.quantity)}</strong>
        </li>
      `;
      })
      .join('');

    confirmedOrderIdEl.textContent = orderId;
    confirmationDetailsEl.innerHTML = `
      <p><strong>Customer:</strong> ${escapeHTML(customerName)}</p>
      <p><strong>Phone:</strong> ${escapeHTML(customerPhone)}</p>
      <p><strong>Delivery Address:</strong> ${escapeHTML(customerAddress)}</p>
      <p><strong>Total (Demo):</strong> ${formatINR(total)}</p>
      <ul class="confirmation-items">${orderedItemsHtml}</ul>
    `;

    // Reset cart & form after confirmation
    cart = [];
    saveCartToStorage();
    renderCart();
    checkoutForm.reset();

    switchDrawerView('confirmation');
  }

  /* ========================================================================
     Event Listeners & Initialization
     ======================================================================== */

  categoryFilters.addEventListener('click', handleCategoryClick);

  productGrid.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-action="add"]');
    if (!btn) return;
    addToCart(btn.dataset.id, btn);
  });

  cartItemsList.addEventListener('click', (event) => {
    const actionBtn = event.target.closest('[data-action]');
    if (!actionBtn) return;

    const { action, id } = actionBtn.dataset;
    if (action === 'increase') {
      updateQuantity(id, 1);
    } else if (action === 'decrease') {
      updateQuantity(id, -1);
    } else if (action === 'remove') {
      removeFromCart(id);
    }
  });

  cartToggleBtn.addEventListener('click', () => openDrawer('cart'));
  heroCartBtn.addEventListener('click', () => openDrawer('cart'));
  closeDrawerBtn.addEventListener('click', closeDrawer);
  drawerBackdrop.addEventListener('click', closeDrawer);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !cartDrawer.hidden) {
      closeDrawer();
    }
  });

  browseMenuBtn.addEventListener('click', () => {
    closeDrawer();
    document.getElementById('menu').scrollIntoView({ behavior: 'smooth' });
  });

  clearCartBtn.addEventListener('click', clearCart);

  proceedCheckoutBtn.addEventListener('click', () => {
    if (cart.length === 0) {
      showToast('Please add at least one item to your cart first.');
      return;
    }
    const { total } = calculateTotals();
    checkoutTotalAmount.textContent = formatINR(total);
    switchDrawerView('checkout');
  });

  backToCartBtn.addEventListener('click', () => switchDrawerView('cart'));

  checkoutForm.addEventListener('submit', handleCheckoutSubmit);

  // Clear field-level validation error as the user types
  [
    [nameInput, errorName],
    [phoneInput, errorPhone],
    [addressInput, errorAddress],
  ].forEach(([inputEl, errorEl]) => {
    inputEl.addEventListener('input', () => setFieldError(inputEl, errorEl, ''));
  });

  newOrderBtn.addEventListener('click', () => {
    switchDrawerView('cart');
    closeDrawer();
  });

  // Initialize UI
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }
  renderProducts();
  renderCart();
})();
