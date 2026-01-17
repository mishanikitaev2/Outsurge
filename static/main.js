// ===== SMOOTH SCROLL & NAV =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    const target = document.querySelector(targetId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

window.addEventListener('scroll', () => {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.os-nav a');
  
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop;
    if (pageYOffset >= sectionTop - 200) {
      current = section.getAttribute('id');
    }
  });
  
  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href').slice(1) === current) {
      link.style.color = 'var(--os-primary)';
    } else {
      link.style.color = 'var(--os-gray-600)';
    }
  });
});

// ===== BUTTON/CARD HOVER =====
document.querySelectorAll('.os-btn').forEach(btn => {
  btn.addEventListener('mouseenter', function() {
    this.style.transform = 'translateY(-2px)';
  });
  btn.addEventListener('mouseleave', function() {
    this.style.transform = 'translateY(0)';
  });
});

document.querySelectorAll('.os-card').forEach(card => {
  card.addEventListener('mouseenter', function() {
    this.style.transform = 'translateY(-8px)';
  });
  card.addEventListener('mouseleave', function() {
    this.style.transform = 'translateY(0)';
  });
});

document.querySelectorAll('.os-social').forEach(social => {
  social.addEventListener('mouseenter', function() {
    this.style.transform = 'translateY(-3px)';
  });
  social.addEventListener('mouseleave', function() {
    this.style.transform = 'translateY(0)';
  });
});

// ===== MODAL ДЛЯ ВЫБОРА РАЗМЕРА =====
function showSizeModal(productId, productName, availableSizes) {
  const modal = document.createElement('div');
  modal.id = 'sizeModal';
  modal.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2000;
  `;
  
  let selectedSize = null;
  
  modal.innerHTML = `
    <div style="
      background: var(--os-white);
      padding: 32px;
      border-radius: 12px;
      max-width: 400px;
      width: 90%;
      box-shadow: 0 10px 40px rgba(0,0,0,0.2);
    ">
      <h3 style="margin: 0 0 20px; color: var(--os-primary-dark);">Выберите размер</h3>
      <p style="color: var(--os-gray-600); margin-bottom: 20px;">${productName}</p>
      
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(60px, 1fr)); gap: 12px; margin-bottom: 24px;" id="sizeButtons">
        ${availableSizes.map(size => `
          <button class="size-btn" data-size="${size}" style="
            padding: 12px;
            border: 2px solid var(--os-accent-beige);
            background: var(--os-white);
            border-radius: 8px;
            cursor: pointer;
            font-weight: 600;
            color: var(--os-gray-900);
            transition: all 0.3s ease;
          ">${size}</button>
        `).join('')}
      </div>
      
      <div style="display: flex; gap: 12px;">
        <button id="cancelBtn" class="os-btn os-btn-secondary" style="flex: 1;">Отмена</button>
        <button id="confirmBtn" class="os-btn os-btn-primary" style="flex: 1; opacity: 0.5; cursor: not-allowed;" disabled>Добавить в корзину</button>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  // Выбор размера
  const sizeBtns = modal.querySelectorAll('.size-btn');
  const confirmBtn = modal.querySelector('#confirmBtn');
  
  sizeBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      sizeBtns.forEach(b => {
        b.style.background = 'var(--os-white)';
        b.style.borderColor = 'var(--os-accent-beige)';
      });
      this.style.background = 'var(--os-primary)';
      this.style.borderColor = 'var(--os-primary)';
      this.style.color = 'white';
      selectedSize = this.getAttribute('data-size');
      confirmBtn.disabled = false;
      confirmBtn.style.opacity = '1';
      confirmBtn.style.cursor = 'pointer';
    });
  });
  
  // Закрыть модаль
  modal.querySelector('#cancelBtn').addEventListener('click', () => {
    modal.remove();
  });
  
  // Подтвердить и добавить в корзину
  confirmBtn.addEventListener('click', () => {
    if (selectedSize) {
      addToCartAPI(productId, selectedSize);
      modal.remove();
    }
  });
}

// ===== ДОБАВИТЬ В КОРЗИНУ (API) =====
function addToCartAPI(productId, size) {
  fetch('/api/cart/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ product_id: productId, size: size, quantity: 1 })
  })
  .then(r => r.json())
  .then(data => {
    if (data.success) {
      updateCartUI(productId, size);
    }
  });
}

// ===== ОБНОВИТЬ UI КНОПКИ НА СЧЁТЧИК =====
function updateCartUI(productId, size) {
  const cards = document.querySelectorAll('.os-card');
  cards.forEach(card => {
    const btn = card.querySelector(`button[onclick*="addToCart(${productId})"]`);
    if (btn) {
      btn.outerHTML = `
        <div class="cart-counter" style="
          display: flex;
          align-items: center;
          gap: 8px;
          background: var(--os-primary);
          border-radius: 8px;
          padding: 4px 8px;
          color: white;
          font-weight: 600;
        ">
          <button class="counter-btn minus" data-product="${productId}" data-size="${size}" style="
            background: transparent;
            border: none;
            color: white;
            cursor: pointer;
            font-size: 16px;
            padding: 0 4px;
          ">−</button>
          <span class="quantity" data-product="${productId}">1</span>
          <button class="counter-btn plus" data-product="${productId}" data-size="${size}" style="
            background: transparent;
            border: none;
            color: white;
            cursor: pointer;
            font-size: 16px;
            padding: 0 4px;
          ">+</button>
        </div>
      `;
      
      setupCounterButtons(productId, size);
    }
  });
}

// ===== СЧЁТЧИК МИНУС/ПЛЮС =====
function setupCounterButtons(productId, size) {
  const minusBtn = document.querySelector(`.counter-btn.minus[data-product="${productId}"]`);
  const plusBtn = document.querySelector(`.counter-btn.plus[data-product="${productId}"]`);
  const quantity = document.querySelector(`.quantity[data-product="${productId}"]`);
  
  if (minusBtn) {
    minusBtn.addEventListener('click', () => {
      let qty = parseInt(quantity.textContent);
      qty--;
      if (qty <= 0) {
        removeFromCartUI(productId);
      } else {
        updateQuantityAPI(productId, size, qty);
        quantity.textContent = qty;
      }
    });
  }
  
  if (plusBtn) {
    plusBtn.addEventListener('click', () => {
      let qty = parseInt(quantity.textContent);
      qty++;
      updateQuantityAPI(productId, size, qty);
      quantity.textContent = qty;
    });
  }
}

// ===== ОБНОВИТЬ КОЛИЧЕСТВО (API) =====
function updateQuantityAPI(productId, size, quantity) {
  fetch('/api/cart/update', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ product_id: productId, size: size, quantity: quantity })
  })
  .then(r => r.json())
  .then(data => {
    if (!data.success) {
      console.error('Ошибка обновления количества');
    }
  });
}

// ===== ВЕРНУТЬ КНОПКУ "ДОБАВИТЬ В КОРЗИНУ" =====
function removeFromCartUI(productId) {
  const cards = document.querySelectorAll('.os-card');
  cards.forEach(card => {
    const counter = card.querySelector('.cart-counter');
    if (counter) {
      const btn = document.createElement('button');
      btn.className = 'os-btn os-btn-sm os-btn-primary';
      btn.setAttribute('onclick', `openSizeSelector(${productId})`);
      btn.textContent = 'В корзину';
      counter.replaceWith(btn);
    }
  });
  
  // Удалить из сессии
  fetch('/api/cart/remove', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ product_id: productId })
  });
}

// ===== ОТКРЫТЬ МОДАЛЬ РАЗМЕРОВ (ВЫЗОВ ИЗ КАТАЛОГА) =====
function openSizeSelector(productId) {
  const card = event.target.closest('.os-card');
  const productName = card.querySelector('h3').textContent;
  const sizesText = card.querySelector('[style*="font-size: 12px"]').textContent;
  const availableSizes = sizesText.replace('Размеры: ', '').split(', ');
  
  showSizeModal(productId, productName, availableSizes);
}

// ===== ПЕРВЫЙ КЛИК - МОДАЛЬ ВМЕСТО PROMPT =====
// ===== ИНИЦИАЛИЗАЦИЯ КНОПОК КАТАЛОГА =====
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeCartButtons);
} else {
  initializeCartButtons();
}

function initializeCartButtons() {
  const buttons = document.querySelectorAll('button[onclick*="addToCart"]');
  console.log(`Найдено ${buttons.length} кнопок "В корзину"`);
  
  buttons.forEach((btn, index) => {
    btn.removeAttribute('onclick');
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      const card = this.closest('.os-card');
      if (!card) return;
      
      const productId = this.getAttribute('onclick')?.match(/\d+/)?.[0];
      if (!productId) return;
      
      const productName = card.querySelector('h3').textContent;
      const sizesText = card.querySelector('[style*="font-size: 12px"]').textContent;
      const availableSizes = sizesText.replace('Размеры: ', '').split(', ');
      
      showSizeModal(productId, productName, availableSizes);
    });
    console.log(`Инициализирована кнопка ${index + 1}`);
  });
}


console.log('✨ OutSurge loaded with advanced cart system');
