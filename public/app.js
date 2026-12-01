const message = document.querySelector("#message");

function showError(text) {
  message.textContent = text;
}

async function login() {
  const button = document.querySelector("#login-button");
  button.disabled = true; // so a double tap can't send it twice
  showError("");
  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phone: document.querySelector("#phone").value,
        password: document.querySelector("#password").value,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      showError(data.message);
      return;
    }
    localStorage.setItem("token", data.token);
    await loadProducts();
  } catch {
    showError("No connection. Check your data and try again.");
  } finally {
    button.disabled = false;
  }
}

async function loadProducts() {
  const response = await fetch("/api/products", {
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });
  const products = await response.json();
  if (!response.ok) {
    showError(products.message);
    return;
  }
  const list = document.querySelector("#product-list");
  list.innerHTML = "";
  for (const product of products) {
    const item = document.createElement("li");
    item.textContent = `${product.name}: ${product.quantity} in stock, ${product.sellPrice} XAF`;
    if (product.quantity <= product.minQuantity) item.className = "low";
    list.appendChild(item);
  }
  document.querySelector("#login").hidden = true;
  document.querySelector("#products").hidden = false;
}

document.querySelector("#login-button").addEventListener("click", login);
