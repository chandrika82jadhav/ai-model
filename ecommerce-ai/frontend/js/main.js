const API_BASE = "http://127.0.0.1:8000";
const formatPrice = (price) => `₹${Number(price).toLocaleString("en-IN")}`;

function cart() {
  return JSON.parse(localStorage.getItem("shopsmart-cart") || "{}");
}

function saveCart(value) {
  localStorage.setItem("shopsmart-cart", JSON.stringify(value));
  updateCartCount();
}

function updateCartCount() {
  const count = Object.values(cart()).reduce((sum, quantity) => sum + quantity, 0);
  document.querySelectorAll("[data-cart-count]").forEach((node) => node.textContent = count);
}

function addToCart(productId) {
  const value = cart();
  value[productId] = (value[productId] || 0) + 1;
  saveCart(value);
  alert("Added to cart.");
}

function productCard(product) {
  return `<article class="card">
    <a href="index.html#product-${product.id}"><img src="${product.image}" alt="${product.name}" loading="lazy"></a>
    <div class="card-body">
      <div class="category">${product.category}</div>
      <h3>${product.name}</h3>
      <div class="rating">★ ${product.rating}</div>
      <div class="price">${formatPrice(product.price)}</div>
      <div class="card-actions">
        <button class="button" data-add="${product.id}">Add to Cart</button>
        <a class="details-link" href="index.html#product-${product.id}">Details</a>
      </div>
    </div>
  </article>`;
}

async function fetchProducts() {
  const response = await fetch(`${API_BASE}/api/products`);
  if (!response.ok) throw new Error("Could not load products");
  return response.json();
}

async function loadNav() {
  const header = document.querySelector("[data-header]");
  if (!header) return;
  header.innerHTML = `<div class="container nav">
    <a class="brand" href="index.html">ShopSmart <span>AI</span></a>
    <nav class="nav-links"><a href="products.html">Products</a><a href="index.html#categories">Categories</a></nav>
    <form class="search" data-search><input aria-label="Search products" placeholder="Search products"><button>Search</button></form>
    <a class="cart-link" href="cart.html">Cart (<span data-cart-count>0</span>)</a>
  </div>`;
  document.querySelector("[data-search]").addEventListener("submit", (event) => {
    event.preventDefault();
    location.href = `products.html?q=${encodeURIComponent(event.currentTarget.querySelector("input").value)}`;
  });
  updateCartCount();
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(button.dataset.add);
});

loadNav();
updateCartCount();
