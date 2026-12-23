
let products = [
  {
    name: "Pink Traditional Lehenga",
    category: "Lehenga",
    price: 1499,
    oldPrice: 2499,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&q=85"
  },
  {
    name: "Designer Ethnic Suit",
    category: "Suit",
    price: 1199,
    oldPrice: 1999,
    rating: 4.4,
    image: "https://images.unsplash.com/photo-1583391733956-6c78276477e1?auto=format&fit=crop&w=700&q=85"
  },
  {
    name: "Royal Rajputi Poshak",
    category: "Poshak",
    price: 1399,
    oldPrice: 2299,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=700&q=85"
  },
  {
    name: "Festive Wear Collection",
    category: "Festive",
    price: 1299,
    oldPrice: 2199,
    rating: 4.3,
    image: "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=700&q=85"
  },
  {
    name: "Wedding Special Outfit",
    category: "Wedding",
    price: 1499,
    oldPrice: 2799,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1610189012906-4c7a8c3e0f3a?auto=format&fit=crop&w=700&q=85"
  },
  {
    name: "Jaipur Style Suit",
    category: "Suit",
    price: 999,
    oldPrice: 1699,
    rating: 4.4,
    image: "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=700&q=85"
  },
  {
    name: "New Bridal Lehenga",
    category: "Lehenga",
    price: 1499,
    oldPrice: 2999,
    rating: 4.8,
    isNew: true,
    image: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=700&q=85"
  },
  {
    name: "New Festive Poshak",
    category: "Poshak",
    price: 1349,
    oldPrice: 2249,
    rating: 4.5,
    isNew: true,
    image: "https://images.unsplash.com/photo-1610030469668-8e9f641aaf27?auto=format&fit=crop&w=700&q=85"
  }
];

let activeCategory = "All";
let wishlist = JSON.parse(localStorage.getItem("shreeFashionWishlist") || "[]");

async function saveToAdmin(action, payload) {
  try {
    await fetch("/api/store", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...payload }),
      keepalive: true
    });
  } catch (error) {}
}

async function loadAdminProducts() {
  try {
    const response = await fetch("/api/store?action=public");
    const data = await response.json();
    if (Array.isArray(data.products) && data.products.length) {
      products = data.products;
      renderProducts();
    }
    if (data.settings && data.settings.announcement) {
      const strip = document.querySelector(".top-strip");
      if (strip) strip.innerText = data.settings.announcement;
    }
  } catch (error) {}
}


let cart = [];

const productsDiv = document.getElementById("products");

function updateWishlistCount() {
  document.getElementById("wishlistCount").innerText = wishlist.length;
}

function toggleWishlist(index) {
  if (wishlist.includes(index)) {
    wishlist = wishlist.filter(item => item !== index);
  } else {
    wishlist.push(index);
  }
  localStorage.setItem("shreeFashionWishlist", JSON.stringify(wishlist));
  updateWishlistCount();
  renderProducts();
}

function showWishlist() {
  activeCategory = "Wishlist";
  document.getElementById("collectionTitle").innerText = "My Wishlist";
  renderProducts();
  document.getElementById("collection").scrollIntoView({ behavior: "smooth" });
}

function filterCategory(category, button) {
  activeCategory = category;
  document.querySelectorAll(".category-nav button").forEach(item =>
    item.classList.toggle("active", item.innerText === category || (category === "All" && item.innerText === "All"))
  );
  document.getElementById("collectionTitle").innerText =
    category === "All" ? "Our Collection" : category + " Collection";
  renderProducts();
  document.getElementById("collection").scrollIntoView({ behavior: "smooth" });
}

function renderProducts() {
  const search = (document.getElementById("searchInput")?.value || "").toLowerCase().trim();
  const sort = document.getElementById("sortSelect")?.value || "popular";

  let visible = products
    .map((product, index) => ({ ...product, index }))
    .filter(product => {
      const categoryMatch =
        activeCategory === "All" ||
        product.category === activeCategory ||
        (activeCategory === "New" && product.isNew) ||
        (activeCategory === "Wishlist" && wishlist.includes(product.index));
      const searchMatch =
        !search ||
        product.name.toLowerCase().includes(search) ||
        product.category.toLowerCase().includes(search);
      return categoryMatch && searchMatch;
    });

  if (sort === "low") visible.sort((a, b) => a.price - b.price);
  if (sort === "high") visible.sort((a, b) => b.price - a.price);
  if (sort === "rating") visible.sort((a, b) => b.rating - a.rating);

  productsDiv.innerHTML = visible.map(product => {
    const off = Math.round((1 - product.price / product.oldPrice) * 100);
    const wished = wishlist.includes(product.index);
    return `
      <div class="product">
        <span class="discount-badge">${off}% OFF</span>
        <button class="wishlist-button ${wished ? "active" : ""}" onclick="toggleWishlist(${product.index})" aria-label="Add to wishlist">♡</button>
        <img src="${product.image}" alt="${product.name}" loading="lazy"
          onerror="this.src='https://placehold.co/600x700/f0e3d6/382820?text=Shree+Fashion'">
        <p class="product-category">${product.category}</p>
        <h3>${product.name}</h3>
        <p class="rating">★ ${product.rating} &nbsp; Free delivery</p>
        <div class="price-row">
          <strong>₹${product.price}</strong>
          <del>₹${product.oldPrice}</del>
          <span>${off}% off</span>
        </div>
        <div class="product-actions">
          <button onclick="addToCart(${product.index})">Add to Cart</button>
          <button class="buy-button" onclick="buyNow(${product.index})">Buy Now</button>
        </div>
      </div>
    `;
  }).join("");

  document.getElementById("noProducts").classList.toggle("hidden", visible.length > 0);
}

function buyNow(index) {
  const existingItem = cart.find(item => item.index === index);
  if (!existingItem) {
    cart.push({ ...products[index], index, quantity: 1 });
  }
  updateCart();
  showCheckout();
}

renderProducts();
updateWishlistCount();
loadAdminProducts();

// Add Product
function addToCart(index) {
  const existingItem = cart.find(item => item.index === index);

  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({
      ...products[index],
      index: index,
      quantity: 1
    });
  }

  updateCart();
  openCart();
}

// Update Cart
function updateCart() {
  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  document.getElementById("cartCount").innerText = cartCount;

  let total = 0;
  let html = "";

  if (cart.length === 0) {
    html = '<p class="empty-cart">Your cart is empty.</p>';
  }

  cart.forEach((item, index) => {
    total += item.price * item.quantity;

    html += `
      <div class="cart-item">
        <h4>${item.name}</h4>
        <p>₹${item.price} each</p>

        <div class="quantity">
          <button onclick="changeQuantity(${index}, -1)">−</button>

          <span>${item.quantity}</span>

          <button onclick="changeQuantity(${index}, 1)">+</button>
        </div>

        <p>Subtotal: ₹${item.price * item.quantity}</p>

        <button onclick="removeItem(${index})">
          Remove
        </button>
      </div>
    `;
  });

  document.getElementById("cartItems").innerHTML = html;
  document.getElementById("cartTotal").innerText = total;
}

// Change Quantity
function changeQuantity(index, amount) {
  cart[index].quantity += amount;

  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }

  updateCart();
}

// Remove Product
function removeItem(index) {
  cart.splice(index, 1);
  updateCart();
}

// Open Cart
function openCart() {
  document.getElementById("cartPanel").classList.add("open");
  document.getElementById("cartOverlay").classList.add("show");
}

// Close Cart
function closeCart() {
  document.getElementById("cartPanel").classList.remove("open");
  document.getElementById("cartOverlay").classList.remove("show");
}

// Order Page
const ORDERS_KEY = "shreeFashionOrders";
let lastOrder = null;

function getOrders() {
  try {
    return JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function cartTotalAmount() {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function renderOrderItems() {
  const box = document.getElementById("orderItems");
  if (!box) return;

  if (cart.length === 0) {
    box.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
  } else {
    box.innerHTML = cart.map((item, index) => `
      <div class="order-item">
        <img src="${item.image}" alt="${item.name}" onerror="this.src='https://placehold.co/300x350/f0e3d6/382820?text=Shree+Fashion'">
        <div>
          <h4>${item.name}</h4>
          <p>₹${item.price} each</p>
          <div class="order-quantity">
            <button type="button" onclick="changeOrderQuantity(${index}, -1)">−</button>
            <span>${item.quantity}</span>
            <button type="button" onclick="changeOrderQuantity(${index}, 1)">+</button>
          </div>
          <button type="button" class="order-remove" onclick="removeOrderItem(${index})">Remove</button>
        </div>
        <strong class="order-item-total">₹${item.price * item.quantity}</strong>
      </div>
    `).join("");
  }

  const total = cartTotalAmount();
  document.getElementById("orderSubtotal").innerText = total;
  document.getElementById("checkoutTotal").innerText = total;
  document.getElementById("placeOrderButton").innerText =
    total ? `Place Order • ₹${total}` : "Place Order";
}

function changeOrderQuantity(index, amount) {
  changeQuantity(index, amount);
  renderOrderItems();
  if (cart.length === 0) closeCheckout();
}

function removeOrderItem(index) {
  removeItem(index);
  renderOrderItems();
  if (cart.length === 0) closeCheckout();
}

function showCheckout() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  const user = typeof getSessionUser === "function" ? getSessionUser() : null;
  if (user) {
    document.getElementById("customerName").value = user.name || "";
    document.getElementById("customerPhone").value = user.phone || "";
    document.getElementById("customerEmail").value = user.email || "";
  }

  renderOrderItems();
  closeCart();
  document.getElementById("checkoutOverlay").style.display = "flex";
}

function closeCheckout() {
  document.getElementById("checkoutOverlay").style.display = "none";
}

function closeOrderSuccess() {
  document.getElementById("orderSuccessOverlay").style.display = "none";
}

function openMyOrders() {
  closeOrderSuccess();
  openAuth();
}

function renderMyOrders() {
  const box = document.getElementById("myOrders");
  if (!box) return;
  const user = typeof getSessionUser === "function" ? getSessionUser() : null;
  if (!user) {
    box.innerHTML = "";
    return;
  }

  const orders = getOrders().filter(order => order.customer.email === user.email);
  box.innerHTML = orders.length ? orders.slice().reverse().map(order => `
    <div class="my-order">
      <div class="my-order-head">
        <strong>${order.id}</strong>
        <span>${order.status || "Order placed"}</span>
      </div>
      ${order.items.map(item => `${item.name} x ${item.quantity}`).join(", ")}<br>
      Total: ₹${order.total} • ${order.payment}<br>
      Delivery: ${order.customer.city} - ${order.customer.pin}
      <div class="order-status-line small-status">
        <span class="done">Placed</span>
        <span>Confirmed</span>
        <span>Shipped</span>
        <span>Delivered</span>
      </div>
    </div>
  `).join("") : '<p class="no-orders">No order yet.</p>';
}

document.getElementById("checkoutForm").addEventListener("submit", function(event) {
  event.preventDefault();

  if (cart.length === 0) {
    alert("Your cart is empty!");
    closeCheckout();
    return;
  }

  const customer = {
    name: document.getElementById("customerName").value.trim(),
    phone: document.getElementById("customerPhone").value.trim(),
    email: document.getElementById("customerEmail").value.trim().toLowerCase(),
    address: document.getElementById("customerAddress").value.trim(),
    city: document.getElementById("customerCity").value.trim(),
    pin: document.getElementById("customerPin").value.trim(),
    note: document.getElementById("orderNote").value.trim()
  };

  const payment = document.querySelector('input[name="payment"]:checked').value;
  const order = {
    id: "SF" + Date.now().toString().slice(-8),
    customer,
    payment,
    items: cart.map(item => ({
      name: item.name,
      price: item.price,
      quantity: item.quantity
    })),
    total: cartTotalAmount(),
    status: "Order placed",
    createdAt: new Date().toISOString()
  };

  const orders = getOrders();
  orders.push(order);
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  saveToAdmin("saveOrder", { order });
  lastOrder = order;

  document.getElementById("successOrderId").innerText = order.id;
  document.getElementById("successOrderTotal").innerText = order.total;
  document.getElementById("successPayment").innerText = order.payment;

  cart = [];
  updateCart();
  closeCheckout();
  document.getElementById("orderSuccessOverlay").style.display = "flex";
});

document.getElementById("checkoutOverlay").addEventListener("click", function(event) {
  if (event.target === this) closeCheckout();
});

updateCart();

// Login and Sign Up
const USERS_KEY = "shreeFashionUsers";
const SESSION_KEY = "shreeFashionSession";

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

async function hashPassword(password) {
  const data = new TextEncoder().encode(password);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");
}

function getSessionUser() {
  const email = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
  if (!email) return null;
  return getUsers().find(user => user.email === email) || null;
}

function updateAccountButton() {
  const user = getSessionUser();
  const button = document.getElementById("accountButton");
  button.innerText = user ? `Hi, ${user.name.split(" ")[0]}` : "Login / Sign Up";
}

function openAuth() {
  document.getElementById("authOverlay").classList.add("show");
  const user = getSessionUser();

  document.getElementById("accountPanel").classList.toggle("hidden", !user);
  document.querySelector(".auth-tabs").classList.toggle("hidden", Boolean(user));

  if (user) {
    document.getElementById("loginForm").classList.add("hidden");
    document.getElementById("signupForm").classList.add("hidden");
    document.getElementById("authTitle").innerText = "My Account";
    document.getElementById("authSubtitle").innerText = "Your Shree Fashion account";
    document.getElementById("accountName").innerText = user.name;
    document.getElementById("accountEmail").innerText = user.email;
    document.getElementById("accountPhone").innerText = user.phone;
    renderMyOrders();
  } else {
    showAuthForm("login");
  }
}

function closeAuth() {
  document.getElementById("authOverlay").classList.remove("show");
}

function showAuthForm(type) {
  const isLogin = type === "login";
  document.getElementById("loginForm").classList.toggle("hidden", !isLogin);
  document.getElementById("signupForm").classList.toggle("hidden", isLogin);
  document.getElementById("accountPanel").classList.add("hidden");
  document.querySelector(".auth-tabs").classList.remove("hidden");
  document.getElementById("loginTab").classList.toggle("active", isLogin);
  document.getElementById("signupTab").classList.toggle("active", !isLogin);
  document.getElementById("authTitle").innerText = isLogin ? "Welcome Back" : "Create Account";
  document.getElementById("authSubtitle").innerText = isLogin ? "Login to your account" : "Join Shree Fashion";
}

function togglePassword(inputId, button) {
  const input = document.getElementById(inputId);
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  button.innerText = show ? "Hide" : "Show";
}

function setAuthMessage(id, message, success = false) {
  const element = document.getElementById(id);
  element.innerText = message;
  element.classList.toggle("success", success);
}

function startSession(user, remember) {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  if (remember) {
    localStorage.setItem(SESSION_KEY, user.email);
  } else {
    sessionStorage.setItem(SESSION_KEY, user.email);
  }
  updateAccountButton();
}

function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  updateAccountButton();
  showAuthForm("login");
}

function showForgotPassword() {
  setAuthMessage(
    "loginMessage",
    "Password reset ke liye shop se contact karein."
  );
}

document.getElementById("signupForm").addEventListener("submit", async function(event) {
  event.preventDefault();

  const name = document.getElementById("signupName").value.trim();
  const phone = document.getElementById("signupPhone").value.trim();
  const email = document.getElementById("signupEmail").value.trim().toLowerCase();
  const password = document.getElementById("signupPassword").value;
  const confirmPassword = document.getElementById("signupConfirmPassword").value;
  const users = getUsers();

  if (password !== confirmPassword) {
    setAuthMessage("signupMessage", "Both passwords do not match.");
    return;
  }

  if (users.some(user => user.email === email)) {
    setAuthMessage("signupMessage", "This email is already registered. Please login.");
    return;
  }

  if (users.some(user => user.phone === phone)) {
    setAuthMessage("signupMessage", "This mobile number is already registered. Please login.");
    return;
  }

  const user = {
    name,
    phone,
    email,
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString()
  };

  users.push(user);
  saveUsers(users);
  saveToAdmin("saveCustomer", { customer: { name, phone, email, source: "Sign Up", createdAt: user.createdAt } });
  startSession(user, true);
  setAuthMessage("signupMessage", "Account created successfully.", true);
  setTimeout(openAuth, 700);
});

document.getElementById("loginForm").addEventListener("submit", async function(event) {
  event.preventDefault();

  const loginId = document.getElementById("loginId").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;
  const remember = document.getElementById("rememberMe").checked;
  const user = getUsers().find(item => item.email === loginId || item.phone === loginId);

  if (!user || user.passwordHash !== await hashPassword(password)) {
    setAuthMessage("loginMessage", "Email, mobile number or password is wrong.");
    return;
  }

  startSession(user, remember);
  setAuthMessage("loginMessage", "Login successful.", true);
  setTimeout(openAuth, 600);
});

document.getElementById("authOverlay").addEventListener("click", function(event) {
  if (event.target === this) closeAuth();
});

updateAccountButton();
