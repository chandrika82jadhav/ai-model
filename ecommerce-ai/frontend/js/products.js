let allProducts = [];

function renderProducts(products) {
  const grid = document.querySelector("[data-product-grid]");
  grid.innerHTML = products.length ? products.map(productCard).join("") : '<p class="empty">No products found.</p>';
}

async function initializeProducts() {
  try {
    allProducts = await fetchProducts();
    const params = new URLSearchParams(location.search);
    const query = params.get("q") || "";
    const category = params.get("category") || "All";
    document.querySelector("[data-search-input]").value = query;
    const categories = ["All", ...new Set(allProducts.map((product) => product.category))];
    document.querySelector("[data-filter]").innerHTML = categories.map((item) =>
      `<button class="filter ${item === category ? "active" : ""}" data-category="${item}">${item}</button>`
    ).join("");
    applyFilters(query, category);
  } catch {
    document.querySelector("[data-product-grid]").innerHTML = '<p class="empty">Products could not be loaded.</p>';
  }
}

function applyFilters(query = "", category = "All") {
  const normalized = query.trim().toLowerCase();
  renderProducts(allProducts.filter((product) =>
    (category === "All" || product.category === category)
    && (!normalized || `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(normalized))
  ));
}

document.addEventListener("input", (event) => {
  if (event.target.matches("[data-search-input]")) applyFilters(event.target.value);
});

document.addEventListener("click", (event) => {
  const filter = event.target.closest("[data-category]");
  if (!filter) return;
  document.querySelectorAll("[data-category]").forEach((node) => node.classList.remove("active"));
  filter.classList.add("active");
  applyFilters(document.querySelector("[data-search-input]").value, filter.dataset.category);
});

initializeProducts();
