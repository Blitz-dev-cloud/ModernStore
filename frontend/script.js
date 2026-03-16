const BASE_URL = "http://localhost:5000/api";
const AUTH_URL = `${BASE_URL}/auth`;
const PRODUCT_URL = `${BASE_URL}/products`;
const tokenKey = "jwt_token";

// --- Navigation & UI ---

function showSection(section) {
  // Hide all sections first
  document
    .querySelectorAll(".section")
    .forEach((el) => el.classList.add("hidden"));

  // Reset messages
  if (document.getElementById("login-message"))
    document.getElementById("login-message").innerText = "";
  if (document.getElementById("register-message"))
    document.getElementById("register-message").innerText = "";

  // Show requested section
  const sectionId = section + "-section";
  const el = document.getElementById(sectionId);
  if (el) el.classList.remove("hidden");

  updateNav();
}

function updateNav() {
  const token = localStorage.getItem(tokenKey);
  if (token) {
    document.getElementById("auth-buttons").classList.add("hidden");
    document.getElementById("user-menu").classList.remove("hidden");
  } else {
    document.getElementById("auth-buttons").classList.remove("hidden");
    document.getElementById("user-menu").classList.add("hidden");
  }
}

// --- Auth Handling ---

document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;

  try {
    const response = await fetch(`${AUTH_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json();

    if (response.ok) {
      localStorage.setItem(tokenKey, data.token);
      document.getElementById("welcome-msg").innerText =
        `Hi, ${data.user.name}`;
      showSection("products"); // Go to products after login
    } else {
      document.getElementById("login-message").innerText =
        data.message || "Login failed";
    }
  } catch (error) {
    document.getElementById("login-message").innerText =
      "Server error. Is backend running?";
  }
});

document
  .getElementById("register-form")
  .addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("register-name").value;
    const email = document.getElementById("register-email").value;
    const password = document.getElementById("register-password").value;

    try {
      const response = await fetch(`${AUTH_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await response.json();

      if (response.ok) {
        alert("Registration successful! Please login.");
        showSection("login");
      } else {
        document.getElementById("register-message").innerText =
          data.message || "Registration failed";
      }
    } catch (error) {
      document.getElementById("register-message").innerText = "Server error.";
    }
  });

async function fetchProfile() {
  const token = localStorage.getItem(tokenKey);
  if (!token) return showSection("login");

  try {
    const response = await fetch(`${AUTH_URL}/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.ok) {
      const data = await response.json();
      const userName = data.user.name;

      // Update UI
      document.getElementById("user-initial").innerText = userName
        .charAt(0)
        .toUpperCase();
      document.getElementById("user-name-title").innerText = userName;
      document.getElementById("user-id").innerText =
        `#${data.user.id.toString().padStart(4, "0")}`;
      document.getElementById("user-email").innerText = data.user.email;

      // Enhance Token Display
      document.getElementById("jwt-token").value = token;

      showSection("profile");
    } else {
      logout();
    }
  } catch (error) {
    logout();
  }
}

function logout() {
  localStorage.removeItem(tokenKey);
  document.getElementById("login-form").reset();
  showSection("login");
}

// --- Product Logic ---

async function loadProducts() {
  const list = document.getElementById("product-list");
  list.innerHTML = "Loading...";

  try {
    const res = await fetch(PRODUCT_URL);
    const products = await res.json();

    list.innerHTML = products
      .map(
        (p) => `
            <div class="product-card">
                <div class="image-container">
                    <img src="${p.image}" alt="${p.name}">
                </div>
                <div class="card-body">
                    <div style="flex:1;">
                        <span style="font-size:0.75rem; color:var(--text-light); text-transform:uppercase; letter-spacing:0.5px; font-weight:600;">${p.category || 'Electronics'}</span>
                        <h3 style="margin-top:5px; font-weight:600;">${p.name}</h3>
                    </div>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-top:20px;">
                        <span class="price" style="font-size:1.2rem; font-weight:bold; color:var(--primary);">$${parseFloat(p.price).toFixed(2)}</span>
                        <button class="buy-btn" onclick="buyProduct(${p.id}, '${p.name.replace(/'/g, "\\'")}')" style="padding:8px 20px; font-size:0.9rem;">Add to Cart</button>
                    </div>
                </div>
            </div>
        `,
      )
      .join("");
  } catch (e) {
    list.innerHTML = "Failed to load products.";
  }
}

window.buyProduct = async (id, name) => {
  const token = localStorage.getItem(tokenKey);

  if (!token) {
    alert("You must be logged in to purchase items!");
    showSection("login");
    return;
  }

  if (!confirm(`Confirm purchase of ${name}?`)) return;

  try {
    const res = await fetch(`${PRODUCT_URL}/order`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ productId: id }),
    });

    const data = await res.json();

    if (res.ok) {
      alert(`Success! Order ID: ${data.orderId}\nMessage: ${data.message}`);
    } else {
      alert("Order failed: " + data.message);
    }
  } catch (e) {
    alert("Error processing order");
  }
};

// --- Init ---

document.addEventListener("DOMContentLoaded", () => {
  loadProducts();
  const token = localStorage.getItem(tokenKey);
  if (token) {
    // Optional: validate token or parse payload to get name for welcome msg
    document.getElementById("jwt-token").value = token;
    updateNav();
  }
});
