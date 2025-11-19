import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from "react-router-dom";

// --------------------------------------------------
// Simple single-file e-commerce React app (Tailwind CSS required)
// Features:
// - Home, Shop (list + filters), Product detail, Cart, Checkout
// - Admin dashboard (add/edit products) saved to localStorage
// - Responsive layout, clean UI using Tailwind classes
// --------------------------------------------------

// ---------- Sample product data (seed) ----------
const SAMPLE_PRODUCTS = [
  {
    id: "p1",
    title: "Minimalist Cotton T-Shirt",
    price: 19.99,
    category: "Clothing",
    image: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=800&q=60",
    description:
      "High-quality cotton t-shirt with a modern minimalist cut. Comfortable, breathable, and perfect for everyday wear.",
    rating: 4.6,
    stock: 120,
  },
  {
    id: "p2",
    title: "Vintage Leather Wallet",
    price: 39.5,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&q=60",
    description: "Premium vegetable-tanned leather wallet. Slim, durable, and ages beautifully.",
    rating: 4.8,
    stock: 50,
  },
  {
    id: "p3",
    title: "Wireless Earbuds",
    price: 59.0,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1518444025151-4d7c4d1df9b8?w=800&q=60",
    description: "Compact wireless earbuds with long battery life and clear sound.",
    rating: 4.4,
    stock: 200,
  },
  {
    id: "p4",
    title: "Eco Notebook",
    price: 12.0,
    category: "Stationery",
    image: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=800&q=60",
    description: "Recycled-paper notebook with soft cover. 120 lined pages.",
    rating: 4.2,
    stock: 300,
  },
];

// ---------- Utilities ----------
const saveToStorage = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const loadFromStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
};

// ---------- App ----------
export default function App() {
  // products state persisted
  const [products, setProducts] = useState(() => loadFromStorage("products", SAMPLE_PRODUCTS));
  const [cart, setCart] = useState(() => loadFromStorage("cart", {}));

  useEffect(() => saveToStorage("products", products), [products]);
  useEffect(() => saveToStorage("cart", cart), [cart]);

  const addToCart = (productId, qty = 1) => {
    setCart((c) => {
      const cur = { ...c };
      cur[productId] = (cur[productId] || 0) + qty;
      return cur;
    });
  };

  const removeFromCart = (productId) => {
    setCart((c) => {
      const cur = { ...c };
      delete cur[productId];
      return cur;
    });
  };

  const updateCartQuantity = (productId, qty) => {
    setCart((c) => {
      const cur = { ...c };
      if (qty <= 0) delete cur[productId];
      else cur[productId] = qty;
      return cur;
    });
  };

  const clearCart = () => setCart({});

  const addProduct = (product) => {
    setProducts((p) => [product, ...p]);
  };

  const editProduct = (id, patch) => {
    setProducts((p) => p.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  };

  const removeProduct = (id) => setProducts((p) => p.filter((x) => x.id !== id));

  return (
    <Router>
      <div className="min-h-screen bg-gray-50 text-gray-900">
        <Header cart={cart} />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Home products={products} />} />
            <Route path="/shop" element={<Shop products={products} addToCart={addToCart} />} />
            <Route path="/product/:id" element={<ProductPage products={products} addToCart={addToCart} />} />
            <Route path="/cart" element={<Cart products={products} cart={cart} updateCartQuantity={updateCartQuantity} removeFromCart={removeFromCart} />} />
            <Route path="/checkout" element={<Checkout products={products} cart={cart} clearCart={clearCart} />} />
            <Route path="/admin" element={<Admin products={products} addProduct={addProduct} editProduct={editProduct} removeProduct={removeProduct} />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

// ---------- Header ----------
function Header({ cart }) {
  const itemCount = Object.values(cart).reduce((s, n) => s + n, 0);
  return (
    <header className="bg-white shadow">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold tracking-tight">
          PureStore
        </Link>
        <nav className="space-x-4 hidden md:flex">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/shop">Shop</NavLink>
          <NavLink to="/admin">Admin</NavLink>
        </nav>
        <div className="flex items-center space-x-3">
          <Link to="/cart" className="relative inline-flex items-center px-3 py-2 border rounded">
            Cart
            {itemCount > 0 && (
              <span className="ml-2 inline-flex items-center justify-center w-5 h-5 text-xs font-medium rounded-full bg-blue-600 text-white">
                {itemCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}

function NavLink({ to, children }) {
  return (
    <Link to={to} className="text-sm font-medium hover:underline">
      {children}
    </Link>
  );
}

// ---------- Footer ----------
function Footer() {
  return (
    <footer className="bg-white border-t mt-12">
      <div className="container mx-auto px-4 py-8 text-center text-sm text-gray-600">© {new Date().getFullYear()} PureStore — Built with ❤️</div>
    </footer>
  );
}

// ---------- Home ----------
function Home({ products }) {
  const featured = products.slice(0, 3);
  return (
    <div>
      <section className="grid md:grid-cols-2 gap-6 items-center mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold mb-4">Quality goods, fair prices.</h1>
          <p className="text-gray-600 mb-6">A simple curated shop with essentials that feel premium — built with performance and trust in mind.</p>
          <Link to="/shop" className="inline-block px-5 py-3 bg-blue-600 text-white rounded shadow">Shop Now</Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {featured.map((p) => (
            <div key={p.id} className="rounded overflow-hidden shadow bg-white">
              <img src={p.image} alt="" className="w-full h-40 object-cover" />
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4">Top picks</h2>
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}

// ---------- Shop ----------
function Shop({ products, addToCart }) {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("All");

  const categories = ["All", ...Array.from(new Set(products.map((p) => p.category)))]

  const filtered = products.filter((p) => {
    if (category !== "All" && p.category !== category) return false;
    if (q && !p.title.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-3">
        <div className="flex items-center gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products..." className="px-3 py-2 border rounded" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2 border rounded">
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="text-sm text-gray-600">Showing {filtered.length} results</div>
      </div>

      <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map((p) => (
          <div key={p.id} className="bg-white rounded shadow p-3 flex flex-col">
            <img src={p.image} alt={p.title} className="w-full h-40 object-cover rounded" />
            <div className="mt-3 flex-1">
              <h3 className="font-semibold text-sm">{p.title}</h3>
              <p className="text-xs text-gray-500">{p.category}</p>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <div className="font-bold">${p.price.toFixed(2)}</div>
              <div className="flex items-center gap-2">
                <Link to={`/product/${p.id}`} className="text-sm underline">View</Link>
                <button onClick={() => addToCart(p.id)} className="px-3 py-1 text-sm border rounded">Add</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProductCard({ product }) {
  return (
    <div className="bg-white rounded shadow overflow-hidden">
      <Link to={`/product/${product.id}`}>
        <img src={product.image} alt={product.title} className="w-full h-48 object-cover" />
      </Link>
      <div className="p-3">
        <h3 className="font-semibold">{product.title}</h3>
        <div className="text-sm text-gray-600">${product.price.toFixed(2)}</div>
      </div>
    </div>
  );
}

// ---------- Product Page ----------
function ProductPage({ products, addToCart }) {
  const { id } = useParams();
  const p = products.find((x) => x.id === id);
  const navigate = useNavigate();

  if (!p) return <div>Product not found.</div>;

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div>
        <img src={p.image} alt={p.title} className="w-full h-96 object-cover rounded shadow" />
      </div>
      <div>
        <h1 className="text-2xl font-bold mb-2">{p.title}</h1>
        <div className="text-gray-600 mb-4">{p.category} • Rating: {p.rating}</div>
        <div className="text-2xl font-extrabold mb-4">${p.price.toFixed(2)}</div>
        <p className="text-gray-700 mb-6">{p.description}</p>
        <div className="flex gap-3">
          <button onClick={() => { addToCart(p.id); navigate('/cart'); }} className="px-5 py-3 bg-blue-600 text-white rounded">Buy Now</button>
          <button onClick={() => addToCart(p.id)} className="px-5 py-3 border rounded">Add to Cart</button>
        </div>
      </div>
    </div>
  );
}

// ---------- Cart ----------
function Cart({ products, cart, updateCartQuantity, removeFromCart }) {
  const navigate = useNavigate();
  const entries = Object.entries(cart).map(([id, qty]) => ({ product: products.find((p) => p.id === id), qty }));
  const subtotal = entries.reduce((s, e) => s + (e.product ? e.product.price * e.qty : 0), 0);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Your Cart</h1>
      {entries.length === 0 ? (
        <div className="text-gray-600">Your cart is empty. <Link to="/shop" className="underline">Shop now</Link>.</div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <div className="space-y-4">
              {entries.map((e) => (
                e.product ? (
                <div key={e.product.id} className="bg-white p-4 rounded shadow flex gap-4 items-center">
                  <img src={e.product.image} alt={e.product.title} className="w-24 h-24 object-cover rounded" />
                  <div className="flex-1">
                    <div className="font-semibold">{e.product.title}</div>
                    <div className="text-sm text-gray-500">${e.product.price.toFixed(2)}</div>
                    <div className="mt-2 flex items-center gap-2">
                      <input type="number" className="w-20 px-2 py-1 border rounded" value={e.qty} onChange={(ev) => updateCartQuantity(e.product.id, parseInt(ev.target.value || 0))} />
                      <button onClick={() => removeFromCart(e.product.id)} className="text-sm text-red-600">Remove</button>
                    </div>
                  </div>
                </div>
                ) : null
              ))}
            </div>
          </div>

          <div className="bg-white p-4 rounded shadow">
            <div className="font-semibold">Order summary</div>
            <div className="mt-2 text-sm text-gray-600">Subtotal: ${subtotal.toFixed(2)}</div>
            <div className="mt-4">
              <button onClick={() => navigate('/checkout')} className="w-full px-4 py-2 bg-green-600 text-white rounded">Proceed to Checkout</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- Checkout (no real payment) ----------
function Checkout({ products, cart, clearCart }) {
  const navigate = useNavigate();
  const entries = Object.entries(cart).map(([id, qty]) => ({ product: products.find((p) => p.id === id), qty }));
  const subtotal = entries.reduce((s, e) => s + (e.product ? e.product.price * e.qty : 0), 0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");

  const handlePlaceOrder = () => {
    // Simple order storage
    const orders = loadFromStorage('orders', []);
    const order = { id: `o_${Date.now()}`, name, email, address, items: entries, total: subtotal, date: new Date().toISOString() };
    orders.unshift(order);
    saveToStorage('orders', orders);
    clearCart();
    navigate('/');
    alert('Order placed — thank you!');
  };

  return (
    <div className="grid md:grid-cols-3 gap-6">
      <div className="md:col-span-2 bg-white p-4 rounded shadow">
        <h2 className="font-semibold mb-4">Shipping details</h2>
        <div className="space-y-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="w-full px-3 py-2 border rounded" />
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full px-3 py-2 border rounded" />
          <textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Shipping address" className="w-full px-3 py-2 border rounded" />
        </div>
      </div>

      <div className="bg-white p-4 rounded shadow">
        <div className="font-semibold">Order summary</div>
        <div className="mt-2 text-sm text-gray-600">Subtotal: ${subtotal.toFixed(2)}</div>
        <div className="mt-4">
          <button onClick={handlePlaceOrder} className="w-full px-4 py-2 bg-blue-600 text-white rounded">Place order</button>
        </div>
      </div>
    </div>
  );
}

// ---------- Admin ----------
function Admin({ products, addProduct, editProduct, removeProduct }) {
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [image, setImage] = useState("");
  const [desc, setDesc] = useState("");

  const handleAdd = () => {
    if (!title || !price) return alert('Provide title and price');
    const prod = { id: `p_${Date.now()}`, title, price: parseFloat(price), category, image: image || 'https://via.placeholder.com/600', description: desc, rating: 4.0, stock: 100 };
    addProduct(prod);
    setTitle(''); setPrice(''); setCategory(''); setImage(''); setDesc('');
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Admin</h1>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded shadow">
          <h2 className="font-semibold mb-3">Add new product</h2>
          <div className="space-y-2">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="w-full px-3 py-2 border rounded" />
            <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price" className="w-full px-3 py-2 border rounded" />
            <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" className="w-full px-3 py-2 border rounded" />
            <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="Image URL" className="w-full px-3 py-2 border rounded" />
            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Description" className="w-full px-3 py-2 border rounded" />
            <div className="pt-2">
              <button onClick={handleAdd} className="px-4 py-2 bg-blue-600 text-white rounded">Add product</button>
            </div>
          </div>
        </div>

        <div>
          <h2 className="font-semibold mb-3">Existing products</h2>
          <div className="space-y-3">
            {products.map((p) => (
              <div key={p.id} className="bg-white p-3 rounded shadow flex items-center gap-3">
                <img src={p.image} alt={p.title} className="w-16 h-16 object-cover rounded" />
                <div className="flex-1">
                  <div className="font-semibold text-sm">{p.title}</div>
                  <div className="text-xs text-gray-500">${p.price.toFixed(2)}</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { const newPrice = prompt('New price', p.price); if (newPrice) editProduct(p.id, { price: parseFloat(newPrice) }); }} className="px-3 py-1 border rounded text-sm">Edit</button>
                  <button onClick={() => { if (confirm('Delete product?')) removeProduct(p.id); }} className="px-3 py-1 border rounded text-sm text-red-600">Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <OrdersPreview />
    </div>
  );
}

function OrdersPreview() {
  const orders = loadFromStorage('orders', []);
  return (
    <div className="mt-6">
      <h2 className="font-semibold mb-3">Recent orders</h2>
      {orders.length === 0 ? (
        <div className="text-gray-600">No orders yet</div>
      ) : (
        <div className="space-y-2">
          {orders.slice(0, 5).map((o) => (
            <div key={o.id} className="bg-white p-3 rounded shadow text-sm">
              <div className="flex justify-between">
                <div>{o.name || o.email}</div>
                <div className="text-gray-500">{new Date(o.date).toLocaleString()}</div>
              </div>
              <div className="text-gray-700">Items: {o.items.length} — Total: ${o.total.toFixed(2)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- NotFound ----------
function NotFound() {
  return (
    <div className="text-center py-20">
      <h2 className="text-2xl font-bold mb-3">Page not found</h2>
      <Link to="/" className="underline">Go back home</Link>
    </div>
  );
}
