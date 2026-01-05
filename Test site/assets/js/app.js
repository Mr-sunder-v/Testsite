
// Simple client-side helpers for Selenium-friendly behaviors
(function () {
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  // Toast helper
  function showToast(message) {
    let toast = $('#toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      toast.className = 'toast';
      toast.setAttribute('data-testid', 'toast');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
  }

  // Navbar active link
  const path = location.pathname.split('/').pop() || 'index.html';
  $$('nav a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path) a.classList.add('active');
  });

  // Session + cart state
  const state = {
    get user() { try { return JSON.parse(localStorage.getItem('user')) || null; } catch { return null; } },
    set user(u) { localStorage.setItem('user', JSON.stringify(u)); },
    clearUser() { localStorage.removeItem('user'); },
    get cart() { try { return JSON.parse(localStorage.getItem('cart')) || []; } catch { return []; } },
    set cart(c) { localStorage.setItem('cart', JSON.stringify(c)); },
    clearCart() { localStorage.removeItem('cart'); }
  };

  // Update nav user badge
  const navUser = $('#nav-user');
  if (navUser) {
    if (state.user) {
      navUser.innerHTML = `👤 <span class="badge" data-testid="nav-user-badge">${state.user.email}</span>`;
    } else {
      navUser.innerHTML = `<a href="login.html">Login</a>`;
    }
  }

  // Cart badge
  const cartBadge = $('#cart-badge');
  if (cartBadge) cartBadge.textContent = state.cart.length;

  // Modal (newsletter) example
  const modalBackdrop = $('#modal-backdrop');
  const openModalBtn = $('#open-modal');
  const closeModalBtn = $('#close-modal');
  if (openModalBtn && modalBackdrop) {
    openModalBtn.addEventListener('click', () => {
      modalBackdrop.classList.add('show');
    });
  }
  if (closeModalBtn && modalBackdrop) {
    closeModalBtn.addEventListener('click', () => {
      modalBackdrop.classList.remove('show');
    });
  }

  // Login page behavior
  const loginForm = $('#login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = $('#login-email').value.trim();
      const password = $('#login-password').value;
      const errorBox = $('#login-error');

      // Simple validation
      if (!email || !email.includes('@')) {
        errorBox.textContent = 'Please enter a valid email.';
        errorBox.setAttribute('data-testid', 'login-error');
        return;
      }
      if (password.length < 6) {
        errorBox.textContent = 'Password must be at least 6 characters.';
        return;
      }

      // Fake auth: accept any email/password meeting validation
      state.user = { email };
      showToast('Logged in successfully');
      location.href = 'dashboard.html';
    });
  }

  // Contact page behavior
  const contactForm = $('#contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#contact-name').value.trim();
      const email = $('#contact-email').value.trim();
      const message = $('#contact-message').value.trim();
      const error = $('#contact-error');
      const success = $('#contact-success');
      error.textContent = '';
      success.textContent = '';
      if (!name) { error.textContent = 'Name is required.'; return; }
      if (!email.includes('@')) { error.textContent = 'Valid email is required.'; return; }
      if (message.length < 10) { error.textContent = 'Message must be at least 10 characters.'; return; }
      success.textContent = 'Message sent successfully!';
      showToast('Contact form submitted');
      contactForm.reset();
    });
  }

  // Products page: search + sort + add to cart
  const productsTable = $('#products-table');
  if (productsTable) {
    const rows = Array.from(productsTable.querySelectorAll('tbody tr'));
    const search = $('#product-search');
    const sortByNameBtn = $('#sort-name');
    const sortByPriceBtn = $('#sort-price');
    const addButtons = $$('.add-to-cart');

    function filterRows(term) {
      rows.forEach(r => {
        const name = r.querySelector('[data-testid="product-name"]').textContent.toLowerCase();
        r.style.display = name.includes(term.toLowerCase()) ? '' : 'none';
      });
    }

    function sortRows(byPrice = false) {
      const tbody = productsTable.querySelector('tbody');
      const sorted = rows.slice().sort((a, b) => {
        if (byPrice) {
          const pa = parseFloat(a.querySelector('[data-testid="product-price"]').textContent.replace(/[^0-9.]/g, ''));
          const pb = parseFloat(b.querySelector('[data-testid="product-price"]').textContent.replace(/[^0-9.]/g, ''));
          return pa - pb;
        } else {
          const na = a.querySelector('[data-testid="product-name"]').textContent.toLowerCase();
          const nb = b.querySelector('[data-testid="product-name"]').textContent.toLowerCase();
          return na.localeCompare(nb);
        }
      });
      sorted.forEach(r => tbody.appendChild(r));
    }

    if (search) search.addEventListener('input', (e) => filterRows(e.target.value));
    if (sortByNameBtn) sortByNameBtn.addEventListener('click', () => sortRows(false));
    if (sortByPriceBtn) sortByPriceBtn.addEventListener('click', () => sortRows(true));

    addButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const row = btn.closest('tr');
        const name = row.querySelector('[data-testid="product-name"]').textContent;
        const price = row.querySelector('[data-testid="product-price"]').textContent;
        const item = { name, price };
        const cart = state.cart;
        cart.push(item);
        state.cart = cart;
        if (cartBadge) cartBadge.textContent = state.cart.length;
        showToast(`${name} added to cart`);
      });
    });
  }

  // Dashboard: protect route and show state
  const dashboard = $('#dashboard');
  if (dashboard) {
    if (!state.user) {
      showToast('Please login first');
      location.href = 'login.html';
      return;
    }
    $('#user-email').textContent = state.user.email;
    $('#cart-count').textContent = state.cart.length;

    const logoutBtn = $('#logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        state.clearUser();
        showToast('Logged out');
        location.href = 'index.html';
      });
    }
  }
})();
