import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  ShoppingBag,
  Search,
  User,
  LogOut,
  Plus,
  Minus,
  Trash2,
  CakeSlice,
  Package,
  LayoutDashboard,
  X,
} from "lucide-react";

const API =
  import.meta.env.VITE_API_URL ||
  "https://delicious-bakery-mern.onrender.com/api";
const api = axios.create({ baseURL: API });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("db_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
const money = (n) => `₹${Number(n).toFixed(2)}`;
const categories = [
  "All",
  "Cakes",
  "Pastries",
  "Desserts",
  "Cookies",
  "Cupcakes",
];
const blankProduct = {
  name: "",
  description: "",
  category: "Cakes",
  price: "",
  image: "",
  stock: 30,
  featured: false,
};
export default function App() {
  const [products, setProducts] = useState([]),
    [user, setUser] = useState(() =>
      JSON.parse(localStorage.getItem("db_user") || "null"),
    );
  const [cart, setCart] = useState(() =>
      JSON.parse(localStorage.getItem("db_cart") || "[]"),
    ),
    [category, setCategory] = useState("All"),
    [search, setSearch] = useState("");
  const [page, setPage] = useState("shop"),
    [modal, setModal] = useState(""),
    [message, setMessage] = useState(""),
    [orders, setOrders] = useState([]),
    [allOrders, setAllOrders] = useState([]);
  const [auth, setAuth] = useState({ name: "", email: "", password: "" }),
    [shipping, setShipping] = useState({
      name: "",
      phone: "",
      address: "",
      city: "",
      postalCode: "",
    });
  const [productForm, setProductForm] = useState(blankProduct),
    [editing, setEditing] = useState(null),
    [loading, setLoading] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("Placed");
  const count = cart.reduce((s, i) => s + i.quantity, 0),
    total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  useEffect(() => {
    localStorage.setItem("db_cart", JSON.stringify(cart));
  }, [cart]);
  const flash = (t) => {
    setMessage(t);
    setTimeout(() => setMessage(""), 3000);
  };
  async function loadProducts() {
    try {
      const { data } = await api.get("/products");
      setProducts(data);
    } catch {
      flash("Could not load products. Is the backend running?");
    }
  }
  useEffect(() => {
    loadProducts();
  }, []);
  const visible = useMemo(
    () =>
      products.filter(
        (p) =>
          (category === "All" || p.category === category) &&
          p.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [products, category, search],
  );
  function add(p) {
    setCart((old) => {
      const found = old.find((i) => i._id === p._id);
      return found
        ? old.map((i) =>
            i._id === p._id
              ? { ...i, quantity: Math.min(i.quantity + 1, p.stock) }
              : i,
          )
        : [...old, { ...p, quantity: 1 }];
    });
    flash("Added to your cart");
  }
  function qty(id, delta) {
    setCart((old) =>
      old.map((i) =>
        i._id === id
          ? {
              ...i,
              quantity: Math.max(1, Math.min(i.stock, i.quantity + delta)),
            }
          : i,
      ),
    );
  }
  function remove(id) {
    setCart((old) => old.filter((i) => i._id !== id));
  }
  function logout() {
    localStorage.removeItem("db_token");
    localStorage.removeItem("db_user");
    setUser(null);
    setPage("shop");
    flash("Signed out");
  }
  async function submitAuth(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const path = modal === "register" ? "/auth/register" : "/auth/login";
      const { data } = await api.post(path, auth);
      localStorage.setItem("db_token", data.token);
      localStorage.setItem("db_user", JSON.stringify(data.user));
      setUser(data.user);
      setModal("");
      setAuth({ name: "", email: "", password: "" });
      flash(`Welcome, ${data.user.name}!`);
    } catch (err) {
      flash(err.response?.data?.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  }
  async function checkout(e) {
    e.preventDefault();
    if (!user) {
      setModal("login");
      flash("Please sign in before checkout");
      return;
    }
    try {
      const { data } = await api.post("/orders", {
        items: cart.map((i) => ({ product: i._id, quantity: i.quantity })),
        shipping,
      });
      setCart([]);
      setPage("orders");
      await loadOrders();
      flash(`Order ${data._id.slice(-6)} placed successfully!`);
    } catch (err) {
      flash(err.response?.data?.message || "Could not place order");
    }
  }
  async function loadOrders() {
    try {
      const { data } = await api.get("/orders/mine");
      setOrders(data);
    } catch {
      flash("Could not load orders");
    }
  }
  async function loadAdmin() {
    try {
      const { data } = await api.get("/orders");
      setAllOrders(data);
    } catch {
      flash("Admin access required");
    }
  }
  async function saveProduct(e) {
    e.preventDefault();
    try {
      if (editing) await api.put(`/products/${editing}`, productForm);
      else await api.post("/products", productForm);
      setProductForm(blankProduct);
      setEditing(null);
      await loadProducts();
      flash("Product saved");
    } catch (err) {
      flash(err.response?.data?.message || "Could not save product");
    }
  }
  async function deleteProduct(id) {
    if (!confirm("Delete this product?")) return;
    try {
      await api.delete(`/products/${id}`);
      await loadProducts();
      flash("Product deleted");
    } catch {
      flash("Could not delete product");
    }
  }
  async function updateStatus(id, status) {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      await loadAdmin();
      flash("Order status updated");
    } catch {
      flash("Could not update order");
    }
  }
  async function createAdmin(e) {
    e.preventDefault();
    try {
      await api.post("/auth/admin", auth);
      setAuth({ name: "", email: "", password: "" });
      flash("Admin account created");
    } catch (err) {
      flash(err.response?.data?.message || "Could not create admin");
    }
  }
  function go(p) {
    setPage(p);
    if (p === "orders") loadOrders();
    if (p === "admin") loadAdmin();
    if (p === "checkout" && !user) setModal("login");
  }
  return (
    <div className="app">
      <header className="header">
        <a className="brand" onClick={() => go("shop")}>
          <span className="brand-icon">
            <CakeSlice />
          </span>
          <span>
            delicious<span className="brand-accent">.</span>
            <small>BAKERY & PATISSERIE</small>
          </span>
        </a>
        <nav>
          <button onClick={() => go("shop")}>Shop</button>
          {user && <button onClick={() => go("orders")}>My orders</button>}
          {user?.role === "admin" && (
            <button onClick={() => go("admin")}>Admin</button>
          )}
        </nav>
        <div className="head-actions">
          {user ? (
            <>
              <span className="welcome">Hi, {user.name.split(" ")[0]}</span>
              <button className="icon-btn" title="Sign out" onClick={logout}>
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <button className="signin" onClick={() => setModal("login")}>
              <User size={16} /> Sign in
            </button>
          )}
          <button className="cart-btn" onClick={() => go("cart")}>
            <ShoppingBag size={18} /> Cart <b>{count}</b>
          </button>
        </div>
      </header>
      {message && <div className="toast">{message}</div>}
      {page === "shop" && (
        <>
          <section className="hero">
            <div className="hero-copy">
              <span className="eyebrow">FRESH FROM OUR OVEN</span>
              <h1>
                A little slice
                <br />
                of <em>happiness.</em>
              </h1>
              <p>
                Handcrafted treats, baked with love and delivered fresh to your
                door.
              </p>
              <button
                className="primary"
                onClick={() =>
                  document
                    .getElementById("menu")
                    .scrollIntoView({ behavior: "smooth" })
                }
              >
                Explore our menu <span>→</span>
              </button>
              <div className="hero-note">
                ♡ Made fresh daily · Quality ingredients
              </div>
            </div>
            <div className="hero-art">
              <img
                src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=1000"
                alt="Decorated chocolate cake"
              />
              <div className="round-stamp">
                BAKED
                <br />
                WITH
                <br />
                LOVE ♡
              </div>
            </div>
          </section>
          <section className="menu-section" id="menu">
            <div className="section-heading">
              <div>
                <span className="eyebrow">OUR LITTLE COLLECTION</span>
                <h2>
                  Something <em>delicious</em>
                </h2>
              </div>
              <div className="search">
                <Search size={17} />
                <input
                  placeholder="Find your favourite..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="categories">
              {categories.map((c) => (
                <button
                  className={category === c ? "active" : ""}
                  key={c}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="products">
              {visible.map((p) => (
                <article className="product-card" key={p._id}>
                  <div className="product-image">
                    <img
                      src={
                        p.image ||
                        "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=700"
                      }
                      alt={p.name}
                    />
                    {p.featured && <span className="tag">BESTSELLER</span>}
                  </div>
                  <div className="product-info">
                    <div className="product-category">{p.category}</div>
                    <h3>{p.name}</h3>
                    <p>{p.description}</p>
                    <div className="product-bottom">
                      <strong>{money(p.price)}</strong>
                      <button onClick={() => add(p)} disabled={p.stock < 1}>
                        {p.stock < 1 ? (
                          "Sold out"
                        ) : (
                          <>
                            <Plus size={16} /> Add
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            {!visible.length && (
              <div className="empty">No treats found. Try another search.</div>
            )}
          </section>
        </>
      )}
      {page === "cart" && (
        <main className="content">
          <span className="eyebrow">YOUR BASKET</span>
          <h2>
            Shopping <em>cart</em>
          </h2>
          {!cart.length ? (
            <div className="empty-panel">
              <ShoppingBag size={36} />
              <h3>Your basket is waiting for something sweet.</h3>
              <button className="primary" onClick={() => go("shop")}>
                Browse treats
              </button>
            </div>
          ) : (
            <div className="cart-layout">
              <div className="cart-list">
                {cart.map((i) => (
                  <div className="cart-row" key={i._id}>
                    <img src={i.image} alt={i.name} />
                    <div className="cart-detail">
                      <b>{i.name}</b>
                      <span>{money(i.price)}</span>
                      <div className="quantity">
                        <button onClick={() => qty(i._id, -1)}>
                          <Minus size={14} />
                        </button>
                        {i.quantity}
                        <button onClick={() => qty(i._id, 1)}>
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                    <strong>{money(i.price * i.quantity)}</strong>
                    <button className="remove" onClick={() => remove(i._id)}>
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}
              </div>
              <aside className="summary">
                <h3>Order summary</h3>
                <p>
                  <span>Subtotal</span>
                  <b>{money(total)}</b>
                </p>
                <p>
                  <span>Delivery</span>
                  <b>Free</b>
                </p>
                <hr />
                <p className="grand">
                  <span>Total</span>
                  <b>{money(total)}</b>
                </p>
                <button className="primary full" onClick={() => go("checkout")}>
                  Continue to checkout →
                </button>
              </aside>
            </div>
          )}
        </main>
      )}
      {page === "checkout" && (
        <main className="content">
          <span className="eyebrow">ALMOST THERE</span>
          <h2>
            Delivery <em>details</em>
          </h2>
          <div className="checkout-layout">
            <form className="panel form-grid" onSubmit={checkout}>
              <h3>Where should we deliver?</h3>
              {[
                ["name", "Full name"],
                ["phone", "Phone number"],
                ["address", "Street address"],
                ["city", "City"],
                ["postalCode", "PIN code"],
              ].map(([k, label]) => (
                <label key={k}>
                  {label}
                  <input
                    required
                    value={shipping[k]}
                    onChange={(e) =>
                      setShipping({ ...shipping, [k]: e.target.value })
                    }
                  />
                </label>
              ))}
              <div className="payment-note">
                Payment method: <b>Cash on Delivery</b>
              </div>
              <button className="primary full" disabled={!cart.length}>
                Place order · {money(total)}
              </button>
            </form>
            <aside className="summary">
              <h3>Your treats</h3>
              {cart.map((i) => (
                <p key={i._id}>
                  <span>
                    {i.name} × {i.quantity}
                  </span>
                  <b>{money(i.price * i.quantity)}</b>
                </p>
              ))}
              <hr />
              <p className="grand">
                <span>Total</span>
                <b>{money(total)}</b>
              </p>
            </aside>
          </div>
        </main>
      )}
      {page === "orders" && (
        <main className="content">
          <span className="eyebrow">FRESHLY TRACKED</span>
          <h2>
            Your <em>orders</em>
          </h2>
          {orders.length ? (
            orders.map((o) => (
              <div className="order-card" key={o._id}>
                <div className="order-top">
                  <b>Order #{o._id.slice(-7).toUpperCase()}</b>
                  <span className="status">{o.status}</span>
                </div>
                <p>{new Date(o.createdAt).toLocaleString()}</p>
                {o.items.map((i, n) => (
                  <p key={n}>
                    {i.name} × {i.quantity} <b>{money(i.price * i.quantity)}</b>
                  </p>
                ))}
                <div className="order-total">
                  Total <b>{money(o.total)}</b>
                </div>
              </div>
            ))
          ) : (
            <div className="empty-panel">
              No orders yet. Your next favourite treat is waiting!
            </div>
          )}
        </main>
      )}
      {page === "admin" && user?.role === "admin" && (
        <main className="content">
          <span className="eyebrow">THE BAKERY BACK OFFICE</span>
          <h2>
            Admin <em>dashboard</em>
          </h2>
          <div className="admin-grid">
            <form className="panel form-grid" onSubmit={saveProduct}>
              <h3>{editing ? "Edit product" : "Add a product"}</h3>
              {[
                ["name", "Product name"],
                ["description", "Description"],
                ["price", "Price (₹)"],
                ["image", "Image URL"],
                ["stock", "Stock"],
              ].map(([k, l]) => (
                <label key={k}>
                  {l}
                  <input
                    required={k === "name" || k === "price"}
                    type={k === "price" || k === "stock" ? "number" : "text"}
                    value={productForm[k]}
                    onChange={(e) =>
                      setProductForm({ ...productForm, [k]: e.target.value })
                    }
                  />
                </label>
              ))}
              <label>
                Category
                <select
                  value={productForm.category}
                  onChange={(e) =>
                    setProductForm({ ...productForm, category: e.target.value })
                  }
                >
                  {categories.slice(1).map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  checked={!!productForm.featured}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      featured: e.target.checked,
                    })
                  }
                />{" "}
                Featured product
              </label>
              <button className="primary full">
                {editing ? "Update product" : "Add product"}
              </button>
              {editing && (
                <button
                  type="button"
                  className="secondary"
                  onClick={() => {
                    setEditing(null);
                    setProductForm(blankProduct);
                  }}
                >
                  Cancel edit
                </button>
              )}
            </form>
            <div className="panel">
              <h3>Products ({products.length})</h3>
              {products.map((p) => (
                <div className="admin-product" key={p._id}>
                  <span>
                    {p.name}
                    <small>
                      {money(p.price)} · stock {p.stock}
                    </small>
                  </span>
                  <button
                    onClick={() => {
                      setEditing(p._id);
                      setProductForm({ ...p });
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="remove"
                    onClick={() => deleteProduct(p._id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
          <section className="panel admin-orders">
            <h3>Customer orders ({allOrders.length})</h3>
            {allOrders.map((o) => (
              <div className="admin-order" key={o._id}>
                <div>
                  <b>
                    #{o._id.slice(-7).toUpperCase()} ·{" "}
                    {o.user?.name || "Customer"}
                  </b>
                  <small>
                    {o.user?.email} · {money(o.total)}
                  </small>
                </div>
                <select
                  value={o.status}
                  onChange={(e) => updateStatus(o._id, e.target.value)}
                >
                  {[
                    "Placed",
                    "Confirmed",
                    "Preparing",
                    "Out for delivery",
                    "Delivered",
                    "Cancelled",
                  ].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
            ))}
          </section>
          <form className="panel form-grid admin-create" onSubmit={createAdmin}>
            <h3>Create another admin</h3>
            <input
              placeholder="Full name"
              required
              value={auth.name}
              onChange={(e) => setAuth({ ...auth, name: e.target.value })}
            />
            <input
              placeholder="Email"
              type="email"
              required
              value={auth.email}
              onChange={(e) => setAuth({ ...auth, email: e.target.value })}
            />
            <input
              placeholder="Temporary password (6+ characters)"
              type="password"
              minLength="6"
              required
              value={auth.password}
              onChange={(e) => setAuth({ ...auth, password: e.target.value })}
            />
            <button className="primary">Create admin account</button>
          </form>
        </main>
      )}
      <footer>
        <div className="footer-brand">
          <CakeSlice /> delicious.
        </div>
        <p>Small batches. Big happiness. ♡</p>
        <small>
          © {new Date().getFullYear()} Delicious Bakery · Baked with love
        </small>
      </footer>
      {modal && (
        <div className="overlay" onClick={() => setModal("")}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="close" onClick={() => setModal("")}>
              <X />
            </button>
            <span className="eyebrow">WELCOME TO OUR BAKERY</span>
            <h2>
              {modal === "register" ? "Create your account" : "Welcome back"}
            </h2>
            <form className="form-grid" onSubmit={submitAuth}>
              {modal === "register" && (
                <label>
                  Your name
                  <input
                    required
                    value={auth.name}
                    onChange={(e) => setAuth({ ...auth, name: e.target.value })}
                  />
                </label>
              )}
              <label>
                Email address
                <input
                  type="email"
                  required
                  value={auth.email}
                  onChange={(e) => setAuth({ ...auth, email: e.target.value })}
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  minLength="6"
                  required
                  value={auth.password}
                  onChange={(e) =>
                    setAuth({ ...auth, password: e.target.value })
                  }
                />
              </label>
              <button className="primary full" disabled={loading}>
                {loading
                  ? "Please wait..."
                  : modal === "register"
                    ? "Create account"
                    : "Sign in"}
              </button>
            </form>
            <p className="switch-auth">
              {modal === "register"
                ? "Already have an account?"
                : "New to Delicious Bakery?"}{" "}
              <button
                onClick={() =>
                  setModal(modal === "register" ? "login" : "register")
                }
              >
                {modal === "register" ? "Sign in" : "Create account"}
              </button>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
