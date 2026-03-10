/**
 * API Gateway - Microservices Lab 2026
 *
 * Central entry point for the microservices system.
 * Routes requests based on path prefixes to the appropriate backend service.
 *
 * Routing Rules:
 *   /items/**    → http://item-service:8081
 *   /orders/**   → http://order-service:8082
 *   /payments/** → http://payment-service:8083
 *
 * IMPORTANT: Uses Docker service names as hostnames (NOT localhost).
 *
 * Port: 8080
 */

const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");
const cors = require("cors");
const morgan = require("morgan");

const app = express();
const PORT = process.env.PORT || 8080;

// ─── Service URLs (using Docker service names as hostnames) ──
const ITEM_SERVICE_URL =
  process.env.ITEM_SERVICE_URL || "http://item-service:8081";
const ORDER_SERVICE_URL =
  process.env.ORDER_SERVICE_URL || "http://order-service:8082";
const PAYMENT_SERVICE_URL =
  process.env.PAYMENT_SERVICE_URL || "http://payment-service:8083";

// ─── Middleware ───────────────────────────────────────────────
app.use(cors());
app.use(morgan("combined"));

// ─── Gateway Info Endpoint ───────────────────────────────────
app.get("/", (req, res) => {
  res.status(200).json({
    service: "api-gateway",
    version: "1.0.0",
    description: "Microservices Lab 2026 - API Gateway",
    routes: {
      items: `${ITEM_SERVICE_URL} → /items/**`,
      orders: `${ORDER_SERVICE_URL} → /orders/**`,
      payments: `${PAYMENT_SERVICE_URL} → /payments/**`,
    },
    timestamp: new Date().toISOString(),
  });
});

// ─── Health Check ────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.status(200).json({
    service: "api-gateway",
    status: "UP",
    timestamp: new Date().toISOString(),
  });
});

// ─── Proxy Routes ────────────────────────────────────────────

/**
 * Route: /items/** → Item Service (port 8081)
 * Handles all item-related requests.
 */
app.use(
  "/items",
  createProxyMiddleware({
    target: ITEM_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: { "^/items": "/items" },
    onProxyReq: (proxyReq, req, res) => {
      console.log(
        `[API Gateway] Routing ${req.method} ${req.originalUrl} → ${ITEM_SERVICE_URL}`,
      );
    },
    onError: (err, req, res) => {
      console.error(
        `[API Gateway] Proxy error for Item Service: ${err.message}`,
      );
      res.status(502).json({
        success: false,
        message: "Item Service is unavailable",
        error: err.message,
      });
    },
  }),
);

/**
 * Route: /orders/** → Order Service (port 8082)
 * Handles all order-related requests.
 */
app.use(
  "/orders",
  createProxyMiddleware({
    target: ORDER_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: { "^/orders": "/orders" },
    onProxyReq: (proxyReq, req, res) => {
      console.log(
        `[API Gateway] Routing ${req.method} ${req.originalUrl} → ${ORDER_SERVICE_URL}`,
      );
    },
    onError: (err, req, res) => {
      console.error(
        `[API Gateway] Proxy error for Order Service: ${err.message}`,
      );
      res.status(502).json({
        success: false,
        message: "Order Service is unavailable",
        error: err.message,
      });
    },
  }),
);

/**
 * Route: /payments/** → Payment Service (port 8083)
 * Handles all payment-related requests.
 */
app.use(
  "/payments",
  createProxyMiddleware({
    target: PAYMENT_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: { "^/payments": "/payments" },
    onProxyReq: (proxyReq, req, res) => {
      console.log(
        `[API Gateway] Routing ${req.method} ${req.originalUrl} → ${PAYMENT_SERVICE_URL}`,
      );
    },
    onError: (err, req, res) => {
      console.error(
        `[API Gateway] Proxy error for Payment Service: ${err.message}`,
      );
      res.status(502).json({
        success: false,
        message: "Payment Service is unavailable",
        error: err.message,
      });
    },
  }),
);

// ─── 404 Handler (for unmatched routes) ──────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found on gateway`,
    availableRoutes: ["/items", "/orders", "/payments", "/health"],
  });
});

// ─── Start Server ────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`╔══════════════════════════════════════════════════╗`);
  console.log(`║         API Gateway running on port ${PORT}          ║`);
  console.log(`╠══════════════════════════════════════════════════╣`);
  console.log(`║   /items/**    → ${ITEM_SERVICE_URL}    ║`);
  console.log(`║   /orders/**   → ${ORDER_SERVICE_URL}   ║`);
  console.log(`║   /payments/** → ${PAYMENT_SERVICE_URL} ║`);
  console.log(`╚══════════════════════════════════════════════════╝`);
});

module.exports = app;
