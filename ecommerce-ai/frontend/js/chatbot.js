const chatPanel = document.querySelector("[data-chat-panel]");
const messages = document.querySelector("[data-messages]");

document.querySelector("[data-chat-toggle]").addEventListener("click", () => chatPanel.classList.toggle("open"));

function addMessage(text, role) {
  const node = document.createElement("div");
  node.className = `message ${role}`;
  node.textContent = text;
  messages.appendChild(node);
  messages.scrollTop = messages.scrollHeight;
  return node;
}

document.querySelectorAll("[data-suggestion]").forEach((button) => button.addEventListener("click", () => {
  document.querySelector("[data-chat-input]").value = button.dataset.suggestion;
}));

document.querySelector("[data-chat-form]").addEventListener("submit", async (event) => {
  event.preventDefault();
  const input = document.querySelector("[data-chat-input]");
  const message = input.value.trim();
  if (!message) return;
  addMessage(message, "user");
  input.value = "";
  const loading = addMessage("Thinking...", "assistant");
  loading.classList.add("loading");
  try {
    const response = await fetch(`${API_BASE}/api/ai/chat`, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({message}),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "Unable to reach assistant.");
    loading.textContent = data.reply;
    if (data.recommended_products?.length) {
      data.recommended_products.forEach((item) => {
        const link = document.createElement("a");
        link.className = "chat-recommendation";
        link.href = `products.html#product-${item.product_id}`;
        link.textContent = `View product ${item.product_id}: ${item.reason}`;
        loading.appendChild(link);
      });
    }
  } catch (error) {
    loading.textContent = error.message;
  } finally {
    loading.classList.remove("loading");
  }
});
