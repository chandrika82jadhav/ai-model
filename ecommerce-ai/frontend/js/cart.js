async function renderCart() {
  const container = document.querySelector("[data-cart]");
  const selected = cart();
  const products = await fetchProducts();
  const items = products.filter((product) => selected[product.id]);
  if (!items.length) {
    container.innerHTML = '<p class="empty">Your cart is empty.</p>';
    document.querySelector("[data-total]").textContent = formatPrice(0);
    return;
  }
  container.innerHTML = items.map((product) => `<div class="cart-row">
    <img src="${product.image}" alt="${product.name}">
    <div><strong>${product.name}</strong><div>${formatPrice(product.price)}</div></div>
    <div class="quantity">
      <button data-decrease="${product.id}">-</button><span>${selected[product.id]}</span><button data-increase="${product.id}">+</button>
    </div>
    <button class="remove" data-remove="${product.id}">Remove</button>
  </div>`).join("");
  const total = items.reduce((sum, product) => sum + product.price * selected[product.id], 0);
  document.querySelector("[data-total]").textContent = formatPrice(total);
}

document.addEventListener("click", (event) => {
  const target = event.target;
  const value = cart();
  const id = target.dataset.increase || target.dataset.decrease || target.dataset.remove;
  if (!id) return;
  if (target.dataset.increase) value[id]++;
  if (target.dataset.decrease) value[id] = Math.max(0, value[id] - 1);
  if (target.dataset.remove) delete value[id];
  if (value[id] === 0) delete value[id];
  saveCart(value);
  renderCart();
});

renderCart();
