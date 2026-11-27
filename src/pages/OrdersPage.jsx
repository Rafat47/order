// ============================================================
// OrdersPage.jsx
// Shows list of orders + expandable detail card per order
// ============================================================

import { useState } from "react";
import OrderCard from "../components/OrderCard";

export default function OrdersPage({ orders, loading, error, onRefresh, onLogout }) {
  const [search, setSearch] = useState("");

  // Filter by orderId, customer name, or phone
  const filtered = orders.filter((o) => {
    const q = search.toLowerCase();
    if (!q) return true;
    return (
      (o.orderId || "").toLowerCase().includes(q) ||
      (o.customer?.fullName || "").toLowerCase().includes(q) ||
      (o.customer?.phoneNumber || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-gray-950">
      {/* ---- Top Bar ---- */}
      <header className="sticky top-0 z-10 bg-gray-900 border-b border-gray-800 px-4 py-3
                         flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">📦</span>
          <h1 className="text-white font-semibold text-sm sm:text-base">Order Viewer</h1>
          {orders.length > 0 && (
            <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
              {orders.length}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onRefresh}
            disabled={loading}
            className="bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs px-3 py-1.5
                       rounded-lg border border-gray-700 transition-colors disabled:opacity-50"
          >
            {loading ? "⏳ Loading..." : "🔄 Refresh"}
          </button>
          <button
            onClick={onLogout}
            className="bg-gray-800 hover:bg-red-900/50 text-gray-400 hover:text-red-400
                       text-xs px-3 py-1.5 rounded-lg border border-gray-700 transition-colors"
          >
            Logout
          </button>
        </div>
      </header>

      {/* ---- Search ---- */}
      <div className="px-4 pt-4 pb-2 max-w-4xl mx-auto">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by Order ID, name, or phone..."
          className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2.5
                     text-white placeholder-gray-500 text-sm
                     focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* ---- Main content ---- */}
      <main className="px-4 pb-10 max-w-4xl mx-auto">
        {/* Error */}
        {error && (
          <div className="mt-4 bg-red-900/40 border border-red-700 text-red-300 text-sm
                          rounded-xl px-4 py-3">
            ⚠️ {error}
          </div>
        )}

        {/* Loading skeleton */}
        {loading && !orders.length && (
          <div className="mt-4 space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl h-24 animate-pulse" />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && orders.length === 0 && (
          <div className="mt-16 text-center text-gray-500">
            <div className="text-5xl mb-3">🗃️</div>
            <p>No orders found in the database.</p>
          </div>
        )}

        {/* No search results */}
        {!loading && orders.length > 0 && filtered.length === 0 && (
          <div className="mt-10 text-center text-gray-500 text-sm">
            No orders match "<span className="text-gray-300">{search}</span>"
          </div>
        )}

        {/* Order list */}
        <div className="mt-4 space-y-3">
          {filtered.map((order) => (
            <OrderCard key={order._id?.toString() || order.orderId} order={order} />
          ))}
        </div>
      </main>
    </div>
  );
}
