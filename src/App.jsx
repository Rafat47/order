// ============================================================
// App.jsx — Root component
// Manages: auth state, order fetching, page routing
// ============================================================

import { useState, useEffect, useCallback } from "react";
import LoginPage from "./pages/LoginPage";
import OrdersPage from "./pages/OrdersPage";

export default function App() {
  // --- Auth state: stored in sessionStorage so refresh doesn't log out ---
  const [auth, setAuth] = useState(() => {
    // Restore saved credentials from session
    const saved = sessionStorage.getItem("ov_auth");
    return saved ? JSON.parse(saved) : null;
  });

  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  // --- Fetch orders from Netlify Function ---
  const fetchOrders = useCallback(async (credentials) => {
    setLoading(true);
    setError("");

    try {
      // Build Basic auth token
      const token = btoa(`${credentials.username}:${credentials.password}`);

      const res = await fetch("/api/orders", {
        headers: { Authorization: `Basic ${token}` },
      });

      if (res.status === 401) {
        setError("Invalid username or password.");
        setAuth(null);
        sessionStorage.removeItem("ov_auth");
        setLoading(false);
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || `Server error: ${res.status}`);
      }

      const data = await res.json();
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message || "Failed to fetch orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  // --- On login: save credentials and fetch ---
  const handleLogin = (credentials) => {
    sessionStorage.setItem("ov_auth", JSON.stringify(credentials));
    setAuth(credentials);
    fetchOrders(credentials);
  };

  // --- Logout ---
  const handleLogout = () => {
    sessionStorage.removeItem("ov_auth");
    setAuth(null);
    setOrders([]);
    setError("");
  };

  // --- Auto-fetch on mount if already logged in ---
  useEffect(() => {
    if (auth) fetchOrders(auth);
  }, []); // eslint-disable-line

  // --- Render ---
  if (!auth) {
    return <LoginPage onLogin={handleLogin} error={error} />;
  }

  return (
    <OrdersPage
      orders={orders}
      loading={loading}
      error={error}
      onRefresh={() => fetchOrders(auth)}
      onLogout={handleLogout}
    />
  );
}
