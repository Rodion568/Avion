const STORAGE_KEY = 'avion_cart_items';
const FAVORITES_KEY = 'avion_favorites';

const DEFAULT_ITEMS = [
  {
    id: 'graystone-vase',
    name: 'Graystone vase',
    desc: 'A timeless ceramic vase with a tri color grey glaze.',
    price: 85,
    img: 'imges/cart-graystone.jpg',
    qty: 1,
  },
  {
    id: 'basic-white-vase',
    name: 'Basic white vase',
    desc: 'Beautiful and simple this is one for the classics',
    price: 125,
    img: 'imges/cart-white-vase.jpg',
    qty: 1,
  },
];

function getCart() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [...DEFAULT_ITEMS];
  } catch {
    return [...DEFAULT_ITEMS];
  }
}

function saveCart(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function addProductToCart(product, qtyToAdd = 1) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === product.id);

  if (existing) {
    existing.qty += qtyToAdd;
  } else {
    cart.push({ ...product, qty: qtyToAdd });
  }

  saveCart(cart);
}

/* ==================== СТРАНИЦА КОРЗИНЫ (cart.html) ==================== */
const cartList = document.getElementById('cartList');
const cartSubtotal = document.getElementById('cartSubtotal');
const cartEmpty = document.getElementById('cartEmpty');

function renderCart() {
  if (!cartList) return;

  const cart = getCart();
  cartList.innerHTML = '';

  let subtotal = 0;

  cart.forEach((item) => {
    const itemTotal = item.price * item.qty;
    subtotal += itemTotal;

    const article = document.createElement('article');
    article.className = 'cart-item';
    article.dataset.id = item.id;

    article.innerHTML = `
      <div class="cart-item__product">
        <div class="cart-item__image-wrap">
          <img class="cart-item__image" src="${item.img}" alt="${item.name}">
        </div>
        <div class="cart-item__info">
          <h2 class="cart-item__name">${item.name}</h2>
          <p class="cart-item__desc">${item.desc}</p>
          <p class="cart-item__price">£${item.price}</p>

          <div class="stepper stepper--mobile">
            <button class="stepper__btn" type="button" data-action="decrease" aria-label="Decrease quantity">−</button>
            <span class="stepper__value">${item.qty}</span>
            <button class="stepper__btn" type="button" data-action="increase" aria-label="Increase quantity">+</button>
          </div>
        </div>
      </div>

      <div class="cart-item__quantity">
        <div class="stepper">
          <button class="stepper__btn" type="button" data-action="decrease" aria-label="Decrease quantity">−</button>
          <span class="stepper__value">${item.qty}</span>
          <button class="stepper__btn" type="button" data-action="increase" aria-label="Increase quantity">+</button>
        </div>
      </div>

      <div class="cart-item__total">£${itemTotal}</div>
    `;

    cartList.appendChild(article);
  });

  if (cartSubtotal) {
    cartSubtotal.textContent = `£${subtotal}`;
  }
  if (cartEmpty) {
    cartEmpty.hidden = cart.length > 0;
  }
}

if (cartList) {
  renderCart();

  cartList.addEventListener('click', (event) => {
    const btn = event.target.closest('.stepper__btn');
    if (!btn) return;

    const article = btn.closest('.cart-item');
    const id = article.dataset.id;
    const action = btn.dataset.action;

    const cart = getCart();
    const index = cart.findIndex((item) => item.id === id);
    if (index === -1) return;

    if (action === 'increase') {
      cart[index].qty += 1;
    } else if (action === 'decrease') {
      cart[index].qty -= 1;
      if (cart[index].qty <= 0) {
        cart.splice(index, 1);
      }
    }

    saveCart(cart);
    renderCart();
  });
}

document.querySelectorAll('[data-add-id]').forEach((button) => {
  button.addEventListener('click', () => {
    addProductToCart(
      {
        id: button.dataset.addId,
        name: button.dataset.addName,
        desc: button.dataset.addDesc,
        price: Number(button.dataset.addPrice),
        img: button.dataset.addImg,
      },
      1
    );

    renderCart();

    const originalText = button.textContent;
    button.textContent = 'Added ✓';
    setTimeout(() => {
      button.textContent = originalText;
    }, 900);
  });
});

/* Кнопка Go to checkout в корзине */
const checkoutBtn = document.querySelector('.cart__checkout-btn');
if (checkoutBtn) {
  checkoutBtn.addEventListener('click', (event) => {
    event.preventDefault();
    const cart = getCart();
    if (cart.length === 0) {
      alert('Your cart is empty!');
      return;
    }
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    alert(`Order placed! Total: £${total}. Thank you for shopping with Avion.`);
    saveCart([]);
    renderCart();
  });
}

/* ==================== СТРАНИЦА ТОВАРА (product.html) ==================== */
const productSection = document.querySelector('.product');

if (productSection) {
  const qtyButtons = productSection.querySelectorAll('.quantity__button');
  const qtyInput = productSection.querySelector('.quantity__input');
  const addToCartBtn = productSection.querySelector('.product__actions .button--primary');
  const favBtn = productSection.querySelector('.product__actions .button--light');

  qtyButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      let current = Number(qtyInput.value) || 1;
      if (btn.textContent.trim() === '+') {
        qtyInput.value = current + 1;
      } else if (current > 1) {
        qtyInput.value = current - 1;
      }
    });
  });

  if (addToCartBtn) {
    addToCartBtn.addEventListener('click', () => {
      const title = productSection.querySelector('.product__title')?.textContent.trim() || 'The Dandy Chair';
      const priceText = productSection.querySelector('.product__price')?.textContent.replace(/[^\d.]/g, '') || '250';
      const img = productSection.querySelector('.product__image')?.getAttribute('src') || 'imges/Product/ProductImage.png';
      const qty = Math.max(1, Number(qtyInput?.value) || 1);

      addProductToCart(
        {
          id: title.toLowerCase().replace(/\s+/g, '-'),
          name: title,
          desc: 'Beech legs and lambskin leather upholstery.',
          price: Number(priceText),
          img,
        },
        qty
      );

      window.location.href = 'cart.html';
    });
  }

  /* Кнопка Save to favorites */
  if (favBtn) {
    const title = productSection.querySelector('.product__title')?.textContent.trim() || 'The Dandy Chair';
    let favs = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
    if (favs.includes(title)) {
      favBtn.textContent = 'Saved ♥';
    }

    favBtn.addEventListener('click', () => {
      favs = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
      if (favs.includes(title)) {
        favs = favs.filter((item) => item !== title);
        favBtn.textContent = 'Save to favorites';
      } else {
        favs.push(title);
        favBtn.textContent = 'Saved ♥';
      }
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favs));
    });
  }
}

/* ==================== КАТАЛОГ (products.html) — Кнопка Load more ==================== */
const loadMoreBtn = document.querySelector('.catalog__button');
const catalogList = document.querySelector('.catalog__list');

if (loadMoreBtn && catalogList) {
  loadMoreBtn.addEventListener('click', () => {
    const currentItems = Array.from(catalogList.querySelectorAll('.catalog__item')).slice(0, 3);
    currentItems.forEach((item) => {
      catalogList.appendChild(item.cloneNode(true));
    });
    loadMoreBtn.textContent = 'All products loaded';
    loadMoreBtn.disabled = true;
    loadMoreBtn.style.opacity = '0.6';
  });
}

/* ==================== ОБЩИЕ ЭЛЕМЕНТЫ (Баннер и формы подписки) ==================== */
const closeAnnouncement = document.querySelector('.announcement__close');
if (closeAnnouncement) {
  closeAnnouncement.addEventListener('click', () => {
    closeAnnouncement.closest('.announcement')?.remove();
  });
}

document.querySelectorAll('.newsletter__form, .club__form, .footer__form').forEach((form) => {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = form.querySelector('input[type="email"]');
    if (input && input.value.trim()) {
      alert(`Thanks for subscribing: ${input.value.trim()}`);
      input.value = '';
    }
  });
});