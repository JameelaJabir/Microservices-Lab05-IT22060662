/**
 * Payment Service - Microservices Lab 2026
 *
 * Processes payments with in-memory storage.
 * Auto-generates payment IDs and sets status to SUCCESS.
 *
 * Port: 8083
 */

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = process.env.PORT || 8083;

// ─── Middleware ───────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(morgan("combined"));

// ─── In-Memory Database ──────────────────────────────────────
let payments = [];

// ─── Routes ──────────────────────────────────────────────────

/**
 * GET /payments
 * Returns all payments.
 */
app.get("/payments", (req, res) => {
  console.log(
    `[Payment Service] Fetching all payments. Count: ${payments.length}`,
  );
  res.status(200).json({
    success: true,
    count: payments.length,
    data: payments,
  });
});

/**
 * GET /payments/:id
 * Returns a single payment by its ID.
 */
app.get("/payments/:id", (req, res) => {
  const { id } = req.params;
  console.log(`[Payment Service] Fetching payment with id: ${id}`);

  const payment = payments.find((p) => p.id === id);

  if (!payment) {
    return res.status(404).json({
      success: false,
      message: `Payment with id '${id}' not found`,
    });
  }

  res.status(200).json({
    success: true,
    data: payment,
  });
});

/**
 * POST /payments/process
 * Processes a new payment.
 * - Auto-generates a unique ID
 * - Sets status to SUCCESS
 * Request body: { orderId: string, amount: number, method: string }
 */
app.post("/payments/process", (req, res) => {
  const { orderId, amount, method } = req.body;

  // Validate required fields
  if (!orderId || amount === undefined || !method) {
    return res.status(400).json({
      success: false,
      message:
        "Missing required fields: orderId, amount, and method are required",
    });
  }

  const newPayment = {
    id: uuidv4(), // Auto-generated ID
    orderId,
    amount: parseFloat(amount),
    method,
    status: "SUCCESS", // Default status is SUCCESS
    processedAt: new Date().toISOString(),
  };

  payments.push(newPayment);
  console.log(
    `[Payment Service] Payment processed: ${newPayment.id} | Status: ${newPayment.status}`,
  );

  res.status(201).json({
    success: true,
    message: "Payment processed successfully",
    data: newPayment,
  });
});

// ─── Health Check ────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.status(200).json({
    service: "payment-service",
    status: "UP",
    timestamp: new Date().toISOString(),
  });
});

// ─── 404 Handler ─────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// ─── Error Handler ───────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(`[Payment Service] Error: ${err.message}`);
  res.status(500).json({
    success: false,
    message: "Internal server error",
    error: err.message,
  });
});

// ─── Start Server ────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`╔══════════════════════════════════════════╗`);
  console.log(`║   Payment Service running on port ${PORT}   ║`);
  console.log(`║   Ready to process payments              ║`);
  console.log(`╚══════════════════════════════════════════╝`);
});

module.exports = app;
