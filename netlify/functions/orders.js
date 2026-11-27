// ============================================================
// netlify/functions/orders.js
// Serverless function: handles auth check + MongoDB fetch
// Called by frontend at: /api/orders
// ============================================================

const { MongoClient } = require("mongodb");

// --- Reuse MongoDB connection across warm invocations ---
let cachedClient = null;

async function getClient() {
  if (cachedClient) return cachedClient;

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set in environment variables");

  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  await client.connect();
  cachedClient = client;
  return cachedClient;
}

// --- Main handler ---
exports.handler = async (event) => {
  // ---- CORS headers (needed for browser fetch) ----
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Content-Type": "application/json",
  };

  // Handle CORS preflight
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  // ---- Auth check ----
  // Frontend sends: Authorization: Basic base64(username:password)
  const authHeader = event.headers["authorization"] || event.headers["Authorization"] || "";
  const expectedUser = process.env.ADMIN_USERNAME || "admin";
  const expectedPass = process.env.ADMIN_PASSWORD || "changeme";
  const expectedToken = Buffer.from(`${expectedUser}:${expectedPass}`).toString("base64");
  const incoming = authHeader.startsWith("Basic ") ? authHeader.slice(6) : "";

  if (!authHeader || incoming !== expectedToken) {
    return {
      statusCode: 401,
      headers,
      body: JSON.stringify({ error: "Unauthorized" }),
    };
  }

  // ---- Fetch orders from MongoDB ----
  try {
    const client = await getClient();

    // Database name: parsed from URI, or fallback to "hairsurokkha"
    // Adjust the DB name below if yours differs
    const dbName = process.env.MONGODB_DB || "hairsurokkha";
    const db = client.db(dbName);
    const collection = db.collection("orders");

    // Fetch all orders, newest first
    const orders = await collection
      .find({})
      .sort({ createdAt: -1 })
      .limit(200) // safety cap — increase if needed
      .toArray();

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ orders }),
    };
  } catch (err) {
    console.error("MongoDB error:", err.message);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "Failed to connect to database", detail: err.message }),
    };
  }
};
