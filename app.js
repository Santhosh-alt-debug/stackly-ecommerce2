/* ================================================================
   STACKLY — app.js
   - Navbar links scroll to sections on the home page
   - Login, Signup, Dashboards, and 404 are separate pages
   - All other buttons trigger the 404 page
   ================================================================ */

(function () {
  'use strict';

  /* ── SEPARATE PAGE REGISTRY ────────────────────────────── */
  const SEP = {
    login:        'pg-login',
    signup:       'pg-signup',
    'user-dash':  'pg-user-dash',
    'admin-dash': 'pg-admin-dash',
    notfound:     'pg-notfound',
  };

  const HIDE_HOME   = new Set(['login', 'signup', 'user-dash', 'admin-dash', 'notfound']);
  const HIDE_FOOTER = new Set(['user-dash', 'admin-dash', 'notfound']);

  /* Auth role state */
  const role = { login: 'user', signup: 'user' };

  /* ── HELPERS ────────────────────────────────────────────── */
  const $  = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  /* ── SPLASH ─────────────────────────────────────────────── */
  function splash(cb) {
    const el  = $('#splash');
    const bar = $('#sp-fill');

    bar.style.animation = 'none';
    void bar.offsetWidth; /* force reflow to restart animation */
    bar.style.animation = 'spLoad 2s cubic-bezier(.4,0,.2,1) forwards';

    el.classList.remove('out');
    $('#app').classList.remove('on');

    setTimeout(() => {
      el.classList.add('out');
      $('#app').classList.add('on');
      cb && cb();
    }, 2150);
  }

  /* ── SHOW SEPARATE PAGE ─────────────────────────────────── */
  function showSep(key) {
    $$('.page').forEach(p => p.classList.remove('active'));

    const pageId = SEP[key] || SEP['notfound'];
    const el = document.getElementById(pageId);
    if (el) el.classList.add('active');

    const home   = $('#site-home');
    const footer = $('#main-footer');
    if (home)   home.style.display   = HIDE_HOME.has(key)   ? 'none' : 'block';
    if (footer) footer.style.display = HIDE_FOOTER.has(key) ? 'none' : '';

    window.scrollTo({ top: 0, behavior: 'instant' });
    closeMob();
  }

  /* ── SHOW HOME SECTION ──────────────────────────────────── */
  function showHome(sectionId) {
    $$('.page').forEach(p => p.classList.remove('active'));

    const home   = $('#site-home');
    const footer = $('#main-footer');
    if (home)   home.style.display   = 'block';
    if (footer) footer.style.display = '';

    if (sectionId) {
      requestAnimationFrame(() => {
        const target = document.getElementById(sectionId);
        if (target) {
          const top = target.getBoundingClientRect().top + window.scrollY - 76;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    closeMob();
  }

  /* ── MAIN ROUTER ────────────────────────────────────────── */
  /*
    key values:
      'home'           → show home, scroll to top
      '#sec-xxx'       → show home, smooth scroll to section
      'login'          → separate login page
      'signup'         → separate signup page
      'user-dash'      → separate user dashboard
      'admin-dash'     → separate admin dashboard
      'notfound'       → separate 404 page
  */
  function go(key, push) {
    if (push !== false) {
      history.pushState({ key }, '', '#' + key.replace('#', ''));
    }

    if (key === 'home' || key === '') {
      showHome(null);
      hilite('home');
    } else if (key.startsWith('#')) {
      showHome(key.slice(1));   /* strip leading # to get element id */
      hilite(key);
    } else if (SEP[key]) {
      showSep(key);
      hilite(key);
    } else {
      showSep('notfound');
    }
  }

  function goTo404() { go('notfound'); }

  /* ── NAV HIGHLIGHT ──────────────────────────────────────── */
  function hilite(key) {
    $$('.nav-a').forEach(a => a.classList.toggle('on', a.dataset.nav === key));
  }

  /* ── LOGO CLICK → splash then home ─────────────────────── */
  function logoClick() {
    splash(() => go('home'));
  }

  /* ── MOBILE MENU ────────────────────────────────────────── */
  function toggleMob() {
    $('#burger').classList.toggle('open');
    $('#mob-menu').classList.toggle('open');
  }
  function closeMob() {
    $('#burger').classList.remove('open');
    $('#mob-menu').classList.remove('open');
  }

  /* ── NAV SCROLL SHADOW ──────────────────────────────────── */
  function initScrollShadow() {
    const nav = $('.nav');
    if (!nav) return;
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });
  }

  /* ── SCROLL SPY — highlights active nav link ────────────── */
  function initScrollSpy() {
    const sections = [
      { id: 'sec-categories', key: '#sec-categories' },
      { id: 'sec-products',   key: '#sec-products'   },
      { id: 'sec-deals',      key: '#sec-deals'      },
      { id: 'sec-features',   key: '#sec-features'   },
      { id: 'sec-about',      key: '#sec-about'      },
      { id: 'sec-blog',       key: '#sec-blog'       },
      { id: 'sec-contact',    key: '#sec-contact'    },
    ];
    window.addEventListener('scroll', () => {
      if ($('.page.active')) return; /* a separate page is visible */
      let current = 'home';
      sections.forEach(({ id, key }) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.45) {
          current = key;
        }
      });
      hilite(current);
    }, { passive: true });
  }

  /* ── AUTH ROLE SELECTION ────────────────────────────────── */
  function setRole(form, r) {
    role[form] = r;

    ['user', 'admin'].forEach(v => {
      const tab = document.getElementById(`${form}-tab-${v}`);
      if (tab) tab.classList.toggle('on', v === r);
    });

    const btn = document.getElementById(`${form}-btn`);
    if (!btn) return;

    if (form === 'login') {
      btn.textContent = r === 'admin' ? 'Login as Admin' : 'Login as User';
    }
    if (form === 'signup') {
      btn.textContent = r === 'admin' ? 'Create Admin Account' : 'Create User Account';
    }
  }

  /* ── FILTER CHIPS ───────────────────────────────────────── */
  function initFilters() {
    $$('.fc').forEach(chip => {
      chip.addEventListener('click', function () {
        $$('.fc').forEach(c => c.classList.remove('on'));
        this.classList.add('on');
      });
    });
  }

  /* ── BIND ALL EVENTS ────────────────────────────────────── */
  function bind() {
    /* Logo — triggers splash then navigates home */
    $$('[data-logo]').forEach(el => el.addEventListener('click', logoClick));

    /* All nav links including footer quick links */
    $$('[data-nav]').forEach(el => {
      el.addEventListener('click', () => go(el.dataset.nav));
    });

    /* Mobile nav links */
    $$('[data-mnav]').forEach(el => {
      el.addEventListener('click', () => go(el.dataset.mnav));
    });

    /* Hamburger toggle */
    const burger = $('#burger');
    if (burger) burger.addEventListener('click', toggleMob);

    /* Role tabs on login / signup */
    $$('[data-rtab]').forEach(tab => {
      tab.addEventListener('click', () => {
        const [form, r] = tab.dataset.rtab.split(':');
        setRole(form, r);
      });
    });

    /* Auth form submit buttons */
    const loginBtn  = $('#login-btn');
    const signupBtn = $('#signup-btn');
    if (loginBtn)  loginBtn.addEventListener('click',  () => go(role.login  === 'admin' ? 'admin-dash' : 'user-dash'));
    if (signupBtn) signupBtn.addEventListener('click', () => go(role.signup === 'admin' ? 'admin-dash' : 'user-dash'));

    /* Switch between login ↔ signup */
    $$('[data-sw]').forEach(el => {
      el.addEventListener('click', () => go(el.dataset.sw));
    });

    /* Any button/card that should trigger 404 */
    $$('[data-404]').forEach(el => {
      el.addEventListener('click', e => {
        e.stopPropagation();
        goTo404();
      });
    });

    /* Logout buttons — return to home */
    $$('[data-logout]').forEach(el => {
      el.addEventListener('click', () => go('home'));
    });

    /* 404: Go Back — FIRST button (browser history) */
    const goBack = $('#go-back');
    if (goBack) goBack.addEventListener('click', () => {
      if (window.history.length > 2) window.history.back();
      else go('home');
    });

    /* 404: Back to Home — SECOND button */
    const backHome = $('#back-home');
    if (backHome) backHome.addEventListener('click', () => go('home'));

    /* Browser back / forward arrows */
    window.addEventListener('popstate', e => {
      const k = (e.state && e.state.key) ? e.state.key : 'home';
      go(k, false);
    });

    /* Cart */
    initCart();
  }

  /* ── CART ───────────────────────────────────────────────── */
  const cart = [];
  const PROMO_CODES = { 'STACKLY10': 10, 'SAVE20': 20, 'FLAT50': 50 };

  function fmt(n) {
    return '₹' + Number(n).toLocaleString('en-IN');
  }

  function openCart() {
    $('#cart-drawer').classList.add('open');
    $('#cart-overlay').classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    $('#cart-drawer').classList.remove('open');
    $('#cart-overlay').classList.remove('open');
    document.body.style.overflow = '';
  }

  function renderCart() {
    const empty   = $('#cart-empty');
    const items   = $('#cart-items');
    const footer  = $('#cart-footer');
    const count   = $('#cart-count');
    const hdrCnt  = $('#cart-hdr-count');

    const total   = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const qty     = cart.reduce((s, i) => s + i.qty, 0);

    /* Update count badge */
    count.textContent  = qty;
    hdrCnt.textContent = qty > 0 ? `(${qty} item${qty > 1 ? 's' : ''})` : '(0 items)';

    /* Animate badge */
    count.classList.remove('bump');
    void count.offsetWidth;
    if (qty > 0) count.classList.add('bump');
    setTimeout(() => count.classList.remove('bump'), 300);

    if (cart.length === 0) {
      empty.style.display  = '';
      items.classList.remove('has-items');
      footer.classList.remove('visible');
      return;
    }

    empty.style.display = 'none';
    items.classList.add('has-items');
    footer.classList.add('visible');

    /* Render items */
    items.innerHTML = cart.map((item, idx) => `
      <div class="cart-item">
        <img class="cart-item-img" src="${item.img}" alt="${item.name}">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">${fmt(item.price)}</div>
          <div class="cart-item-controls">
            <button class="ci-btn" data-ci-action="dec" data-ci-idx="${idx}">−</button>
            <div class="ci-qty">${item.qty}</div>
            <button class="ci-btn" data-ci-action="inc" data-ci-idx="${idx}">+</button>
            <button class="cart-item-remove" data-ci-action="remove" data-ci-idx="${idx}" title="Remove">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
            </button>
          </div>
        </div>
      </div>
    `).join('');

    /* Bind qty/remove buttons */
    $$('[data-ci-action]', items).forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = +btn.dataset.ciIdx;
        const action = btn.dataset.ciAction;
        if (action === 'inc') cart[idx].qty++;
        else if (action === 'dec') {
          cart[idx].qty--;
          if (cart[idx].qty <= 0) cart.splice(idx, 1);
        } else if (action === 'remove') {
          cart.splice(idx, 1);
        }
        renderCart();
      });
    });

    /* Update totals */
    const disc = applyPromo(total);
    $('#cart-subtotal').textContent = fmt(total);
    $('#cart-total').textContent    = fmt(total - disc);

    const discRow = $('#cart-discount-row');
    if (disc > 0) {
      discRow.style.display = '';
      $('#cart-discount-amt').textContent = '-' + fmt(disc);
    } else {
      discRow.style.display = 'none';
    }
  }

  let activePromo = null;
  let promoDiscount = 0;

  function applyPromo(subtotal) {
    if (!activePromo) return 0;
    const pct = PROMO_CODES[activePromo.toUpperCase()];
    if (!pct) return 0;
    return Math.round(subtotal * pct / 100);
  }

  function addToCart(btn) {
    const name  = btn.dataset.name;
    const price = +btn.dataset.price;
    const img   = btn.dataset.img;

    /* Animate button */
    btn.classList.add('adding');
    btn.textContent = 'Adding…';

    setTimeout(() => {
      const existing = cart.find(i => i.name === name);
      if (existing) {
        existing.qty++;
      } else {
        cart.push({ name, price, img, qty: 1 });
      }
      renderCart();

      btn.classList.remove('adding');
      btn.classList.add('added');
      btn.textContent = '✓ Added';

      setTimeout(() => {
        btn.classList.remove('added');
        btn.textContent = 'Add to Cart';
      }, 1800);

      openCart();
    }, 350);
  }

  function initCart() {
    /* Nav cart button opens drawer */
    const navCartBtn = $('#nav-cart-btn');
    if (navCartBtn) navCartBtn.addEventListener('click', openCart);

    /* Close drawer */
    const closeBtn = $('#cart-close');
    if (closeBtn) closeBtn.addEventListener('click', closeCart);

    const overlay = $('#cart-overlay');
    if (overlay) overlay.addEventListener('click', closeCart);

    /* Browse products from empty state */
    const shopBtn = $('#cart-shop-btn');
    if (shopBtn) shopBtn.addEventListener('click', () => { closeCart(); go('#sec-products'); });

    /* Continue shopping */
    const contBtn = $('#cart-continue');
    if (contBtn) contBtn.addEventListener('click', () => { closeCart(); go('#sec-products'); });

    /* Checkout */
    const checkoutBtn = $('#cart-checkout');
    if (checkoutBtn) checkoutBtn.addEventListener('click', () => { closeCart(); go('login'); });

    /* Promo code */
    const promoBtn = $('#promo-btn');
    if (promoBtn) promoBtn.addEventListener('click', () => {
      const inp   = $('#promo-input');
      const code  = inp ? inp.value.trim().toUpperCase() : '';
      const pct   = PROMO_CODES[code];
      if (pct) {
        activePromo = code;
        promoBtn.textContent  = '✓ Applied';
        promoBtn.style.color  = 'var(--success)';
        promoBtn.style.borderColor = 'var(--success)';
      } else {
        promoBtn.textContent  = 'Invalid';
        promoBtn.style.color  = 'var(--danger)';
        promoBtn.style.borderColor = 'var(--danger)';
        setTimeout(() => {
          promoBtn.textContent = 'Apply';
          promoBtn.style.color = '';
          promoBtn.style.borderColor = '';
        }, 1500);
      }
      renderCart();
    });

    /* Add to cart buttons */
    $$('.add-to-cart-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        addToCart(btn);
      });
    });

    /* Initial render */
    renderCart();
  }

  /* ── INIT ───────────────────────────────────────────────── */
  function init() {
    bind();
    initScrollShadow();
    initScrollSpy();
    initFilters();

    splash(() => {
      const hash = location.hash.replace('#', '');
      let key = 'home';

      if (SEP[hash]) {
        key = hash;
      } else if (hash && document.getElementById(hash)) {
        key = '#' + hash;
      }

      history.replaceState({ key }, '', '#' + (key === 'home' ? 'home' : key.replace('#', '')));
      go(key, false);
    });
  }

  /* Start when DOM is ready */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();