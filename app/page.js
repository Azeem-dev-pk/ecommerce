'use client';

import { useEffect, useState } from "react";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");
  const [debug, setDebug] = useState(null); // 👈 NEW: for AI response debugging

  // ================================
  // 1. LOAD INITIAL PRODUCTS
  // ================================
  useEffect(() => {
    console.log("📦 Fetching initial products...");

    fetch("/api/products")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load products");
        return res.json();
      })
      .then((data) => {
        console.log("✅ Products loaded:", data);
        setProducts(data);
      })
      .catch((err) => {
        console.error("❌ Product fetch error:", err);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, []);

  // ================================
  // 2. AI SEARCH HANDLER
  // ================================
  const handleSearch = async () => {
    try {
      console.log("🚀 Sending search query:", query);

      setLoading(true);
      setError(null);

      const res = await fetch("/api/ai-search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
      });

      const data = await res.json();

      console.log("🤖 AI Search response:", data);

      // ================================
      // 3. ERROR HANDLING
      // ================================
      if (!res.ok || !data.success) {
        console.log("❌ Search failed:", data);
        setError(data.message || "Search failed");
        setProducts([]); // clear old products
        setLoading(false);
        return;
      }

      // ================================
      // 4. FIX: extract correct field
      // ================================
      setProducts(data.products); // ✅ IMPORTANT FIX
      setDebug(data); // store full AI response for debugging
      setError(null);

      console.log("📦 Products updated:", data.products);
      console.log("🔑 Keywords used:", data.keywords);

    } catch (err) {
      console.error("❌ Search exception:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ================================
  // UI
  // ================================
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <section className="mb-10 text-center">
          <h1 className="text-3xl font-bold">All Products</h1>

          <input
            value={query}
            type="text"
            placeholder="Search products..."
            className="mt-4 rounded-md border px-4 py-2"
            onChange={(e) => setQuery(e.target.value)}
          />

          <button
            className="mt-4 rounded-md bg-gray-700 px-4 py-2 text-white"
            onClick={handleSearch}
          >
            Search
          </button>

          {/* ================================ */}
          {/* DEBUG PANEL (VERY USEFUL) */}
          {/* ================================ */}
          {debug && (
            <pre className="mt-4 text-left text-xs bg-black text-green-300 p-3 rounded">
              {JSON.stringify(debug, null, 2)}
            </pre>
          )}
        </section>

        {/* ================================ */}
        {/* STATES */}
        {/* ================================ */}
        {loading ? (
          <p>Loading...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : products.length === 0 ? (
          <p>No products found</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <div key={product._id || product.id} className="border p-4 rounded">
                <img
                  src={product.imageUrl || "/placeholder.png"}
                  alt={product.title}
                />
                <h2>{product.title}</h2>
                <p>{product.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}