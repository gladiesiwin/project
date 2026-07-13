// ============================================================
//  EJ FOOD - SHARED JAVASCRIPT
//  Handles cart, menu rendering, and UI updates across all pages
// ============================================================

(function() {
    'use strict';

    // ----- MENU DATA (shared across all pages) -----
    const menuItems = [
        { id: 1, name: 'Classic Beef Burger', desc: 'Angus beef, cheddar, lettuce', price: 12.90, emoji: '🍔', rating: 4.5, category: 'burgers' },
        { id: 2, name: 'Pepperoni Pizza', desc: 'Mozzarella, tomato, pepperoni', price: 15.50, emoji: '🍕', rating: 4.7, category: 'pizza' },
        { id: 3, name: 'Salmon Sushi Set', desc: 'Fresh salmon, avocado, rice', price: 18.20, emoji: '🍣', rating: 4.8, category: 'seafood' },
        { id: 4, name: 'Caesar Salad', desc: 'Grilled chicken, parmesan', price: 10.90, emoji: '🥗', rating: 4.3, category: 'vegan' },
        { id: 5, name: 'Spaghetti Carbonara', desc: 'Pancetta, egg, pecorino', price: 14.30, emoji: '🍝', rating: 4.6, category: 'pizza' },
        { id: 6, name: 'Vegan Bowl', desc: 'Quinoa, avocado, kale', price: 11.80, emoji: '🥑', rating: 4.4, category: 'vegan' },
        { id: 7, name: 'Chicken Tikka', desc: 'Grilled chicken with spices', price: 16.50, emoji: '🍗', rating: 4.7, category: 'chicken' },
        { id: 8, name: 'Chocolate Brownie', desc: 'Warm brownie with ice cream', price: 8.90, emoji: '🍫', rating: 4.9, category: 'dessert' }
    ];

    // ----- CART STATE (persisted in localStorage) -----
    let cart = JSON.parse(localStorage.getItem('ej_cart')) || [];

    // ----- DOM Helpers -----
    function getElement(id) {
        return document.getElementById(id);
    }

    function querySelector(selector) {
        return document.querySelector(selector);
    }

    function querySelectorAll(selector) {
        return document.querySelectorAll(selector);
    }

    // ----- Cart Functions -----
    function saveCart() {
        localStorage.setItem('ej_cart', JSON.stringify(cart));
        updateCartBadge();
        updateMenuButtons();
        renderCartPage();
        renderOrderSummary();
    }

    function getTotalItems() {
        return cart.reduce((sum, item) => sum + item.qty, 0);
    }

    function getTotalPrice() {
        return cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    }

    function addToCart(id, name, price, emoji) {
        const existing = cart.find(item => item.id === id);
        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({ id, name, price, emoji, qty: 1 });
        }
        saveCart();
    }

    function removeFromCart(id) {
        cart = cart.filter(item => item.id !== id);
        saveCart();
    }

    function updateQuantity(id, delta) {
        const item = cart.find(item => item.id === id);
        if (!item) return;
        item.qty += delta;
        if (item.qty <= 0) {
            cart = cart.filter(i => i.id !== id);
        }
        saveCart();
    }

    function clearCart() {
        if (cart.length === 0) return;
        if (confirm('Clear all items from your cart?')) {
            cart = [];
            saveCart();
        }
    }

    // ----- UI Update Functions -----
    function updateCartBadge() {
        const badge = getElement('cartCountNav');
        if (badge) {
            badge.textContent = getTotalItems();
        }
    }

    function updateMenuButtons() {
        querySelectorAll('.add-btn').forEach(btn => {
            const id = parseInt(btn.dataset.id);
            const inCart = cart.find(c => c.id === id);
            if (inCart) {
                btn.innerHTML = `<i class="fas fa-check"></i> In cart (${inCart.qty})`;
                btn.classList.add('added');
            } else {
                btn.innerHTML = `<i class="fas fa-plus"></i> Add`;
                btn.classList.remove('added');
            }
        });
    }

    // ----- Render Menu (for index.html and menu.html) -----
    function renderMenu(containerId, items) {
        const container = getElement(containerId);
        if (!container) return;

        const data = items || menuItems;
        container.innerHTML = '';

        data.forEach(item => {
            const inCart = cart.find(c => c.id === item.id);
            const qty = inCart ? inCart.qty : 0;
            const card = document.createElement('div');
            card.className = 'food-card';
            card.innerHTML = `
                <div class="food-emoji">${item.emoji}</div>
                <h4>${item.name}</h4>
                <div class="rating">
                    <i class="fas fa-star"></i> ${item.rating}
                    <span>(${Math.floor(50 + Math.random() * 200)})</span>
                </div>
                <div class="desc">${item.desc}</div>
                <span class="price">$${item.price.toFixed(2)}</span>
                <button class="add-btn ${qty > 0 ? 'added' : ''}" 
                        data-id="${item.id}" 
                        data-name="${item.name}" 
                        data-price="${item.price}" 
                        data-emoji="${item.emoji}">
                    ${qty > 0 ? `<i class="fas fa-check"></i> In cart (${qty})` : '<i class="fas fa-plus"></i> Add'}
                </button>
            `;
            container.appendChild(card);
        });

        // Attach event listeners to add buttons
        container.querySelectorAll('.add-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = parseInt(this.dataset.id);
                const name = this.dataset.name;
                const price = parseFloat(this.dataset.price);
                const emoji = this.dataset.emoji || '🍽️';
                addToCart(id, name, price, emoji);
            });
        });
    }

    // ----- Render Cart Page -----
    function renderCartPage() {
        const container = getElement('cartContainer');
        if (!container) return;

        if (cart.length === 0) {
            container.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-basket"></i>
                    <p>Your cart is empty. Start adding some delicious food!</p>
                    <a href="menu.html" class="btn" style="margin-top:16px;">Browse Menu</a>
                </div>
            `;
            return;
        }

        let html = '';
        cart.forEach(item => {
            html += `
                <div class="cart-item">
                    <div class="item-info">
                        <span style="font-size:1.8rem;">${item.emoji || '🍽️'}</span>
                        <div>
                            <strong>${item.name}</strong>
                            <span style="color:#7a6b60; display:block;">$${item.price.toFixed(2)}</span>
                        </div>
                    </div>
                    <div class="item-qty">
                        <button class="qty-dec" data-id="${item.id}">−</button>
                        <span style="min-width:24px; text-align:center; font-weight:600;">${item.qty}</span>
                        <button class="qty-inc" data-id="${item.id}">+</button>
                        <button class="btn btn-danger btn-sm" data-id="${item.id}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        });

        html += `
            <div class="cart-total">
                Total: $${getTotalPrice().toFixed(2)}
            </div>
        `;

        container.innerHTML = html;

        // Attach event listeners
        container.querySelectorAll('.qty-inc').forEach(btn => {
            btn.addEventListener('click', function() {
                updateQuantity(parseInt(this.dataset.id), 1);
            });
        });

        container.querySelectorAll('.qty-dec').forEach(btn => {
            btn.addEventListener('click', function() {
                updateQuantity(parseInt(this.dataset.id), -1);
            });
        });

        container.querySelectorAll('.cart-item .btn-danger').forEach(btn => {
            btn.addEventListener('click', function() {
                removeFromCart(parseInt(this.dataset.id));
            });
        });
    }

    // ----- Render Order Summary -----
    function renderOrderSummary() {
        const container = getElement('orderSummary');
        if (!container) return;

        if (cart.length === 0) {
            container.innerHTML = `<div class="order-item"><span>No items</span><span>$0.00</span></div>`;
            return;
        }

        let html = '';
        cart.forEach(item => {
            html += `
                <div class="order-item">
                    <span>${item.emoji} ${item.name} ×${item.qty}</span>
                    <span>$${(item.price * item.qty).toFixed(2)}</span>
                </div>
            `;
        });

        html += `
            <div class="order-item" style="font-weight:700; border-top:2px solid #b3a294; padding-top:10px;">
                <span>Total</span>
                <span>$${getTotalPrice().toFixed(2)}</span>
            </div>
        `;

        container.innerHTML = html;

        // Update order status
        const status = getElement('orderStatus');
        if (status) {
            if (cart.length > 0) {
                status.innerHTML = `
                    <span class="badge-success">
                        <i class="fas fa-check"></i> Order #EJ-${Math.floor(1000 + Math.random() * 9000)}
                    </span> ready to place!
                `;
            } else {
                status.innerHTML = `<span style="color:#7a6b60;">Add items to your cart.</span>`;
            }
        }
    }

    // ----- Order Actions -----
    function placeOrder() {
        if (cart.length === 0) {
            alert('Your cart is empty! Add some items first.');
            return;
        }
        const total = getTotalPrice();
        alert(`✅ Order placed! Total: $${total.toFixed(2)}\nThank you for ordering from EJ Food!`);
    }

    function paymentSuccess() {
        if (cart.length === 0) {
            alert('Cart is empty. Add items first.');
            return;
        }
        alert('✅ Payment successful! Your order has been confirmed.');
        const status = getElement('orderStatus');
        if (status) {
            status.innerHTML = `
                <span class="badge-success">
                    <i class="fas fa-check"></i> Order #EJ-${Math.floor(1000 + Math.random() * 9000)}
                </span> payment successful!
            `;
        }
    }

    // ----- Form Handlers -----
    function handleLogin(e) {
        e.preventDefault();
        alert('✅ Login successful! Welcome back.');
    }

    function handleRegister(e) {
        e.preventDefault();
        alert('✅ Account created! Welcome to EJ Food.');
    }

    function handleContact(e) {
        e.preventDefault();
        alert('✅ Message sent! We\'ll get back to you soon.');
    }

    // ----- Initialize Everything -----
    function init() {
        // Render menu on home page
        renderMenu('menuGrid');

        // Render full menu on menu page
        renderMenu('fullMenuGrid');

        // Render cart
        renderCartPage();

        // Render order summary
        renderOrderSummary();

        // Update cart badge
        updateCartBadge();

        // Clear cart button
        const clearBtn = getElement('clearCartBtn');
        if (clearBtn) {
            clearBtn.addEventListener('click', clearCart);
        }

        // Checkout buttons
        const checkoutBtns = document.querySelectorAll('#checkoutBtn, #placeOrderBtn');
        checkoutBtns.forEach(btn => {
            if (btn) btn.addEventListener('click', placeOrder);
        });

        // Payment success button
        const paymentBtn = getElement('paymentSuccessBtn');
        if (paymentBtn) {
            paymentBtn.addEventListener('click', paymentSuccess);
        }

        // Form submissions
        const loginForm = getElement('loginForm');
        if (loginForm) loginForm.addEventListener('submit', handleLogin);

        const registerForm = getElement('registerForm');
        if (registerForm) registerForm.addEventListener('submit', handleRegister);

        const contactForm = getElement('contactForm');
        if (contactForm) contactForm.addEventListener('submit', handleContact);
    }

    // ----- Expose for debugging and other pages -----
    window.__EJ = {
        cart,
        menuItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getTotalItems,
        getTotalPrice,
        saveCart,
        renderMenu,
        renderCartPage,
        renderOrderSummary,
        placeOrder,
        paymentSuccess
    };

    // Run on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();