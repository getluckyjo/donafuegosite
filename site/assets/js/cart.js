/* Doña Fuego — cart drawer. No dependencies.

   Every "Buy from us" link is a Shopify buy-now link (/cart/<variant>:<qty>).
   With this script, a tap on one adds it to a cart held by Shopify and opens the
   drawer instead; checkout is Shopify's, through PayFast. The cart id lives in
   localStorage ('df_cart') so it survives page changes. If Shopify does not
   answer, the link does what it did before: straight to checkout.

   Talks to the Shopify Storefront API without a token (cart and product reads
   are open to any site). Events go through window.dfTrack (main.js) and are
   listed in docs/ANALYTICS.md. */
(function () {
  'use strict';
  var API = 'https://5bc6d2-b1.myshopify.com/api/2025-10/graphql.json';
  var KEY = 'df_cart';
  var FREE_FROM = 900;
  /* Shopify handle → the name and packshot this site uses */
  var ITEMS = {
    'margarita': ['Margarita', 'margarita', '4-pack'],
    'spicy-margarita': ['Spicy Margarita', 'spicy-margarita', '4-pack'],
    'paloma': ['Paloma', 'paloma', '4-pack'],
    'n-a-margarita': ['Non-Alc Margarita', 'non-alc-margarita', '4-pack'],
    'fuego-blanco': ['Fuego Blanco', 'blanco', '750ml'],
    'fuego-jalapeno': ['Fuego Jalapeño', 'jalapeno', '750ml'],
    'fuego-reposade': ['Fuego Reposado', 'reposado', '750ml'],
    'fuego-reposado': ['Fuego Reposado', 'reposado', '750ml']
  };

  var root = document.getElementById('cart');
  var openers = document.querySelectorAll('[data-cart-open]');
  if (!root || !window.fetch || !window.Promise) return;
  var panel = root.querySelector('.cart-panel');
  var list = root.querySelector('.cart-lines');
  var empty = root.querySelector('.cart-empty');
  var foot = root.querySelector('.cart-foot');
  var subEl = root.querySelector('[data-cart-subtotal]');
  var freeEl = root.querySelector('.cart-free');
  var go = root.querySelector('[data-cart-checkout]');
  var status = root.querySelector('.cart-status');
  var cart = null, busy = false, lastFocus = null;

  function track(name, params) { if (window.dfTrack) window.dfTrack(name, params || {}); }
  function rands(n) { return 'R' + (Math.round(n * 100) % 100 ? n.toFixed(2) : String(Math.round(n))); }
  function store(id) { try { id ? localStorage.setItem(KEY, id) : localStorage.removeItem(KEY); } catch (e) {} }
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }

  var CART = 'id checkoutUrl totalQuantity cost { subtotalAmount { amount } } ' +
    'lines(first: 50) { nodes { id quantity cost { totalAmount { amount } } ' +
    'merchandise { ... on ProductVariant { id product { title handle } } } } }';

  function api(query, variables) {
    return fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: query, variables: variables || {} })
    }).then(function (r) {
      if (!r.ok) throw new Error('Shopify ' + r.status);
      return r.json();
    }).then(function (j) {
      if (j.errors && j.errors.length) throw new Error(j.errors[0].message);
      return j.data;
    });
  }
  function result(payload) {
    if (payload.userErrors && payload.userErrors.length) throw new Error(payload.userErrors[0].message);
    return payload.cart;
  }

  function load(id) {
    return api('query($id: ID!) { cart(id: $id) { ' + CART + ' } }', { id: id }).then(function (d) { return d.cart; });
  }
  function create(lines) {
    return api('mutation($input: CartInput!) { cartCreate(input: $input) { cart { ' + CART + ' } userErrors { message } } }',
      { input: { lines: lines, attributes: [{ key: 'source', value: 'donafuego.co.za' }] } })
      .then(function (d) { return result(d.cartCreate); });
  }
  function add(lines) {
    if (!cart) return create(lines);
    return api('mutation($id: ID!, $lines: [CartLineInput!]!) { cartLinesAdd(cartId: $id, lines: $lines) { cart { ' + CART + ' } userErrors { message } } }',
      { id: cart.id, lines: lines })
      .then(function (d) { return result(d.cartLinesAdd); })
      .catch(function () { return create(lines); }); /* an expired cart: start a new one */
  }
  function update(lineId, qty) {
    if (qty < 1) {
      return api('mutation($id: ID!, $ids: [ID!]!) { cartLinesRemove(cartId: $id, lineIds: $ids) { cart { ' + CART + ' } userErrors { message } } }',
        { id: cart.id, ids: [lineId] }).then(function (d) { return result(d.cartLinesRemove); });
    }
    return api('mutation($id: ID!, $lines: [CartLineUpdateInput!]!) { cartLinesUpdate(cartId: $id, lines: $lines) { cart { ' + CART + ' } userErrors { message } } }',
      { id: cart.id, lines: [{ id: lineId, quantity: qty }] }).then(function (d) { return result(d.cartLinesUpdate); });
  }

  function info(line) {
    var p = line.merchandise.product || {};
    return ITEMS[p.handle] || [p.title || 'Item', '', ''];
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function render() {
    var n = cart ? cart.totalQuantity : 0;
    Array.prototype.forEach.call(openers, function (b) {
      var c = b.querySelector('.cart-count');
      if (c) c.textContent = n;
      b.setAttribute('aria-label', 'Cart, ' + n + (n === 1 ? ' item' : ' items'));
      b.classList.toggle('has-items', n > 0);
    });
    list.textContent = '';
    var lines = cart ? cart.lines.nodes : [];
    empty.hidden = lines.length > 0;
    foot.hidden = lines.length === 0;
    lines.forEach(function (line) {
      var it = info(line);
      var li = el('li', 'cart-line');
      if (it[1]) {
        var img = el('img', 'packshot');
        img.src = '/assets/products/' + it[1] + '-640.webp';
        img.alt = '';
        img.width = 40; img.height = 120;
        li.appendChild(img);
      }
      var txt = el('div', 'cart-line-text');
      txt.appendChild(el('strong', null, it[0]));
      if (it[2]) txt.appendChild(el('span', 'cart-pack', it[2]));
      var q = el('span', 'qty');
      var minus = el('button', 'qty-btn', line.quantity > 1 ? '−' : '×');
      minus.type = 'button';
      minus.setAttribute('aria-label', line.quantity > 1 ? 'One fewer ' + it[0] : 'Remove ' + it[0]);
      minus.addEventListener('click', function () { change(line, line.quantity - 1); });
      var num = el('span', 'qty-n', String(line.quantity));
      num.setAttribute('aria-label', line.quantity + ' in cart');
      var plus = el('button', 'qty-btn', '+');
      plus.type = 'button';
      plus.setAttribute('aria-label', 'One more ' + it[0]);
      plus.disabled = line.quantity >= 24;
      plus.addEventListener('click', function () { change(line, line.quantity + 1); });
      q.appendChild(minus); q.appendChild(num); q.appendChild(plus);
      txt.appendChild(q);
      li.appendChild(txt);
      li.appendChild(el('span', 'cart-line-price', rands(parseFloat(line.cost.totalAmount.amount))));
      list.appendChild(li);
    });
    if (cart && lines.length) {
      var sub = parseFloat(cart.cost.subtotalAmount.amount);
      subEl.textContent = rands(sub);
      freeEl.textContent = sub >= FREE_FROM ? 'Free delivery on this order.' : rands(FREE_FROM - sub) + ' more and delivery is free.';
      go.href = cart.checkoutUrl;
    }
  }

  function say(msg) { if (status) status.textContent = msg; }
  function set(c) {
    cart = c || null;
    store(cart ? cart.id : null);
    render();
  }

  function change(line, qty) {
    if (busy) return;
    busy = true; root.classList.add('busy');
    var it = info(line);
    update(line.id, qty).then(function (c) {
      set(c);
      say(qty < 1 ? it[0] + ' removed.' : it[0] + ': ' + qty + '.');
      if (qty < line.quantity) track('remove_from_cart', { item: it[1] || it[0], quantity: line.quantity - Math.max(qty, 0) });
      else track('add_to_cart', { item: it[1] || it[0], pack: it[2], quantity: qty - line.quantity, from: 'cart' });
    }).catch(function () {
      say('That did not go through. Try again.');
    }).then(function () { busy = false; root.classList.remove('busy'); });
  }

  function open() {
    if (!root.hidden) return;
    lastFocus = document.activeElement;
    root.hidden = false;
    document.documentElement.classList.add('cart-open');
    requestAnimationFrame(function () { root.classList.add('in'); });
    panel.focus();
    track('view_cart', { items: cart ? cart.totalQuantity : 0, page: location.pathname });
  }
  function close() {
    if (root.hidden) return;
    root.classList.remove('in');
    document.documentElement.classList.remove('cart-open');
    root.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* Buy from us: add to the cart instead of going straight to checkout */
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[data-seller="direct"]');
    if (!a || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button) return;
    var m = (a.getAttribute('href') || '').match(/\/cart\/(\d+):(\d+)/);
    if (!m) return;
    ev.preventDefault();
    if (busy) return;
    busy = true; a.classList.add('adding'); a.setAttribute('aria-busy', 'true');
    var buy = (a.getAttribute('data-buy') || '').split(':');
    var qty = Number(m[2]) || 1;
    add([{ merchandiseId: 'gid://shopify/ProductVariant/' + m[1], quantity: qty }]).then(function (c) {
      set(c);
      track('add_to_cart', { item: buy[0] || '', pack: buy[1] || '', quantity: qty, page: location.pathname });
      say('Added to your cart.');
      open();
    }).catch(function () {
      track('shop_click', { item: buy[0] || '', pack: buy[1] || '', quantity: qty, link_url: a.href.split('?')[0], page: location.pathname, fallback: 'yes' });
      window.location.href = a.href; /* Shopify's cart API is down: buy-now as before */
    }).then(function () {
      busy = false; a.classList.remove('adding'); a.removeAttribute('aria-busy');
    });
  });

  Array.prototype.forEach.call(openers, function (b) {
    b.hidden = false;
    b.addEventListener('click', open);
  });
  root.addEventListener('click', function (ev) {
    if (ev.target.closest('[data-cart-close]')) close();
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') close();
    if (ev.key === 'Tab' && !root.hidden) {
      var f = panel.querySelectorAll('a[href], button:not([disabled])');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (ev.shiftKey && (document.activeElement === first || document.activeElement === panel)) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
    }
  });
  go.addEventListener('click', function () {
    track('begin_checkout', { items: cart ? cart.totalQuantity : 0, value: cart ? parseFloat(cart.cost.subtotalAmount.amount) : 0, currency: 'ZAR' });
  });

  document.documentElement.classList.add('cart-on');
  render();
  var id = stored();
  if (id) {
    load(id).then(function (c) {
      /* a cart that went through checkout comes back empty or not at all */
      set(c && c.totalQuantity > 0 ? c : null);
    }).catch(function () {});
  }
})();
