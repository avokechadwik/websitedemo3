// جلب المصفوفة من التخزين المحلي
let cart = JSON.parse(localStorage.getItem('cart')) || [];

/* دالة حماية ذكية جداً لمنع الـ NaN:
  تفحص إذا كان هناك أي منتج قديم مخزن في المتصفح بدون خاصية quantity أو بها قيمة غير صالحة، وتقوم بإصلاحها فوراً وإعطائها القيمة 1 كافتراضي.
*/
cart = cart.map(item => {
  if (!item.hasOwnProperty('quantity') || isNaN(item.quantity) || item.quantity === null) {
    item.quantity = 1;
  }
  return item;
});
localStorage.setItem('cart', JSON.stringify(cart));

// 1. نظام إضافة المنتجات مع أنيميشن النقطة الطائرة
function addToCart(event, name, price) {
  const button = event.target;
  const cartToggleBtn = document.getElementById('cartToggleBtn');
  
  // حساب إحداثيات موقع الزرار الحالي وموقع السلة العائمة
  const btnRect = button.getBoundingClientRect();
  const cartRect = cartToggleBtn.getBoundingClientRect();
  
  const dot = document.createElement('div');
  dot.classList.add('flying-dot');
  dot.style.left = `${btnRect.left + btnRect.width / 2}px`;
  dot.style.top = `${btnRect.top + btnRect.height / 2}px`;
  document.body.appendChild(dot);
  
  setTimeout(() => {
    dot.style.left = `${cartRect.left + cartRect.width / 2 - 7}px`;
    dot.style.top = `${cartRect.top + cartRect.height / 2 - 7}px`;
    dot.style.transform = 'scale(0.3)';
    dot.style.opacity = '0';
  }, 50);

  setTimeout(() => {
    dot.remove();
    cartToggleBtn.classList.add('pop');
    setTimeout(() => cartToggleBtn.classList.remove('pop'), 300);
    
    // البحث عن المنتج وتحديث كميته بأمان
    const existingItem = cart.find(item => item.name === name);
    if (existingItem) {
      existingItem.quantity = (parseInt(existingItem.quantity) || 1) + 1;
    } else {
      cart.push({ name, price, quantity: 1 });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCart();
  }, 650);
}

// 2. التحكم في زيادة ونقصان الكمية مع الوقاية الكاملة من قيم الـ NaN
function changeQuantity(index, amount) {
  if (!cart[index]) return;
  
  let currentQty = parseInt(cart[index].quantity);
  if (isNaN(currentQty)) currentQty = 1;

  currentQty += amount;
  cart[index].quantity = currentQty;
  
  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }
  
  localStorage.setItem('cart', JSON.stringify(cart));
  renderCart();
}

// 3. تحديث ورسم السلة بالكامل ديناميكياً وعرض الأسعار بدقة وثبات
function renderCart() {
  const cartItems = document.getElementById('cartItems');
  const totalPrice = document.getElementById('totalPrice');
  const cartBadge = document.getElementById('cartBadge');
  const showCheckoutBtn = document.getElementById('showCheckoutBtn');
  
  if (!cartItems) return;
  
  cartItems.innerHTML = '';
  let total = 0;
  let totalItemsCount = 0;
  
  if (cart.length === 0) {
    cartItems.innerHTML = '<li style="color: #94a3b8; border: none; text-align:center; padding-top:40px;">Your cart is empty.</li>';
    if(showCheckoutBtn) showCheckoutBtn.style.display = 'none';
  } else {
    cart.forEach((item, index) => {
      let qty = parseInt(item.quantity);
      if (isNaN(qty)) qty = 1;
      
      totalItemsCount += qty;
      
      const li = document.createElement('li');
      li.innerHTML = `
        <div class="cart-item-info">
          <span class="item-name">${item.name}</span>
          <span class="item-price">$${item.price} × ${qty}</span>
        </div>
        <div class="quantity-controls">
          <button class="qty-btn" onclick="changeQuantity(${index}, -1)"><i class="fas fa-minus"></i></button>
          <span class="qty-number">${qty}</span>
          <button class="qty-btn" onclick="changeQuantity(${index}, 1)"><i class="fas fa-plus"></i></button>
        </div>
      `;
      cartItems.appendChild(li);
      total += (item.price * qty);
    });
    if(showCheckoutBtn) showCheckoutBtn.style.display = 'block';
  }
  
  cartBadge.innerText = totalItemsCount;
  totalPrice.innerHTML = `Total: $${total}`;
}

// رندر أولي لتشغيل السلة وإصلاح الكاش القديم فورياً
renderCart();

// 4. فتح وإغلاق السلة الجانبية
const cartToggleBtn = document.getElementById('cartToggleBtn');
const closeCartBtn = document.getElementById('closeCartBtn');
const cartSidebar = document.getElementById('cartSidebar');
const sidebarOverlay = document.getElementById('sidebarOverlay');

if (cartToggleBtn && cartSidebar && sidebarOverlay) {
  cartToggleBtn.onclick = () => {
    cartSidebar.classList.add('open');
    sidebarOverlay.classList.add('show');
  };

  closeCartBtn.onclick = () => {
    cartSidebar.classList.remove('open');
    sidebarOverlay.classList.remove('show');
  };

  sidebarOverlay.onclick = () => {
    cartSidebar.classList.remove('open');
    sidebarOverlay.classList.remove('show');
  };
}

// 5. فتح فورم الدفع والشحن
const showCheckoutBtn = document.getElementById('showCheckoutBtn');
if (showCheckoutBtn) {
  showCheckoutBtn.onclick = () => {
    const checkoutForm = document.getElementById('checkoutForm');
    cartSidebar.classList.remove('open');
    sidebarOverlay.classList.remove('show');
    
    checkoutForm.style.display = 'flex';
    checkoutForm.scrollIntoView({ behavior: 'smooth' });
  };
}

// 6. فورم تأكيد الدفع والشحن وبدء طلب جديد
const checkoutForm = document.getElementById('checkoutForm');
if (checkoutForm) {
  checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('custName').value;
    const address = document.getElementById('custAddress').value;

    alert(`🎉 Payment Successful!\nThank you, ${name}.\nYour order will be shipped to: ${address}`);
    
    cart = [];
    localStorage.removeItem('cart');
    renderCart();
    
    checkoutForm.reset();
    checkoutForm.style.display = 'none';
  });
}

// 7. فورم التواصل (Contact Us)
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('📧 Message Sent Successfully!');
    contactForm.reset();
  });
}

// 8. تبديل الثيم الليلي والنهاري
const themeBtn = document.getElementById('themeBtn');
if (themeBtn) {
  themeBtn.onclick = () => {
    document.body.classList.toggle('light');
    themeBtn.className = document.body.classList.contains('light') ? 'fas fa-sun' : 'fas fa-moon';
  };
}

// 9. البحث عن المنتجات
const searchInput = document.getElementById('searchInput');
if (searchInput) {
  searchInput.addEventListener('keyup', () => {
    let filter = searchInput.value.toLowerCase();
    document.querySelectorAll('.product').forEach(product => {
      let text = product.innerText.toLowerCase();
      product.style.display = text.includes(filter) ? 'block' : 'none';
    });
  });
}