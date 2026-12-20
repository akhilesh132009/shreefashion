
const products = [
  {
    name: "Pink Traditional Lehenga",
    price: 1499,
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&q=85"
  },
  {
    name: "Designer Ethnic Suit",
    price: 1199,
    image: "https://images.unsplash.com/photo-1583391733956-6c78276477e1?auto=format&fit=crop&w=700&q=85"
  },
  {
    name: "Royal Traditional Outfit",
    price: 1399,
    image: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=700&q=85"
  },
  {
    name: "Festive Wear Collection",
    price: 1299,
    image: "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=700&q=85"
  },
  {
    name: "Wedding Special Outfit",
    price: 1499,
    image: "https://images.unsplash.com/photo-1610189012906-4c7a8c3e0f3a?auto=format&fit=crop&w=700&q=85"
  },
  {
    name: "Jaipur Style Suit",
    price: 999,
    image: "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=700&q=85"
  }
];

let cart = [];

const productsDiv = document.getElementById("products");

// Show Products
products.forEach((product, index) => {
  productsDiv.innerHTML += `
    <div class="product">
      <img
        src="${product.image}"
        alt="${product.name}"
        loading="lazy"
        onerror="this.src='https://placehold.co/600x700/f0e3d6/382820?text=Shree+Fashion'"
      >

      <h3>${product.name}</h3>
      <p>₹${product.price}</p>

      <button onclick="addToCart(${index})">
        Add to Cart
      </button>
    </div>
  `;
});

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

// Open Checkout
function showCheckout() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  document.getElementById("checkoutTotal").innerText = total;

  closeCart();

  document.getElementById("checkoutOverlay").style.display = "flex";
}

// Close Checkout
function closeCheckout() {
  document.getElementById("checkoutOverlay").style.display = "none";
}

// Place Order
document.getElementById("checkoutForm").addEventListener("submit", function(event) {
  event.preventDefault();

  if (cart.length === 0) {
    alert("Your cart is empty!");
    closeCheckout();
    return;
  }

  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const email = document.getElementById("customerEmail").value.trim();
  const address = document.getElementById("customerAddress").value.trim();

  const payment = document.querySelector(
    'input[name="payment"]:checked'
  ).value;

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  const orderItems = cart.map((item, index) =>
    `${index + 1}. ${item.name} x ${item.quantity} = Rs. ${item.price * item.quantity}`
  ).join("\n");

  const message =
    `NEW ORDER - SHREE FASHION\n\n` +
    `Name: ${name}\n` +
    `Mobile: ${phone}\n` +
    `Email: ${email}\n` +
    `Address: ${address}\n` +
    `Payment Preference: ${payment}\n\n` +
    `ORDER DETAILS:\n${orderItems}\n\n` +
    `TOTAL: Rs. ${total}`;

  const whatsappURL =
    "https://wa.me/919414820640?text=" +
    encodeURIComponent(message);

  window.open(whatsappURL, "_blank");
});

updateCart();
