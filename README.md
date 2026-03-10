# Microservices-Lab05-IT22060662

A complete microservices system with API Gateway, built with Node.js and Express, orchestrated with Docker Compose.

---

## Architecture Overview

```
CLIENT (Browser / Postman / curl)
            │
            ▼
       API GATEWAY (Port 8080)
            │
 ┌─────────────────┼──────────────┐
 ▼                      ▼                  ▼
Item Service   Order Service   Payment Service
 (8081)           (8082)           (8083)
     ▲                ▲                  ▲
     └────────────────┴──────────────────┘
                 microservices-net
                 (Docker Network)
```

**Key Design Principles:**

- All client traffic flows through the API Gateway only
- Services do NOT call each other directly
- Docker service names are used as hostnames (not localhost)
- Each service has its own in-memory data store

---

## Service Responsibilities

### API Gateway
- Entry point for all client requests
- Routes requests to the appropriate service
- Prevents direct access to backend services

### Item Service
- Handles item-related operations
- Stores sample items such as books, laptops, and phones
- Uses an in-memory data store

### Order Service
- Manages customer orders
- Stores order information in memory

### Payment Service
- Processes payment-related operations
- Maintains payment records in memory

## Project Structure

```
microservices-lab/
├── api-gateway/
│   ├── src/
│   │   └── index.js              # Gateway routing logic
│   ├── .dockerignore
│   ├── Dockerfile
│   └── package.json
├── item-service/
│   ├── src/
│   │   └── index.js              # Item CRUD operations
│   ├── .dockerignore
│   ├── Dockerfile
│   └── package.json
├── order-service/
│   ├── src/
│   │   └── index.js              # Order management
│   ├── .dockerignore
│   ├── Dockerfile
│   └── package.json
├── payment-service/
│   ├── src/
│   │   └── index.js              # Payment processing
│   ├── .dockerignore
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml            # Orchestration config
├── postman-collection.json       # Postman testing collection
└── README.md                     # This file
```

---

## Running the Application

### Requirements

- **Docker Desktop** installed and running
- **Git** (optional, for version control)
- **Postman** (optional, for testing with collection)
- **curl** (for command-line testing)

### Step 1: Navigate to the Project Directory

```bash
cd microservices-lab
```

### Step 2: Build All Docker Images

```bash
docker-compose build
```

This builds 4 Docker images:

- `microservices-lab-item-service`
- `microservices-lab-order-service`
- `microservices-lab-payment-service`
- `microservices-lab-api-gateway`

### Step 3: Start All Services

```bash
docker-compose up -d
```

The `-d` flag runs in detached mode (background). Services start in this order:

1. item-service, order-service, payment-service (parallel)
2. api-gateway (depends on all three)

### Step 4: Verify All Containers Are Running

```bash
docker-compose ps
```

Expected output:

```
NAME               STATUS    PORTS
api-gateway        Up        0.0.0.0:8080->8080/tcp
item-service       Up        0.0.0.0:8081->8081/tcp
order-service      Up        0.0.0.0:8082->8082/tcp
payment-service    Up        0.0.0.0:8083->8083/tcp
```

### Step 5: Check Logs (optional)

```bash
# All services
docker-compose logs

# Specific service
docker-compose logs api-gateway
docker-compose logs item-service
```

### Step 6: Stop All Services

```bash
docker-compose down
```

---

## Testing Guide

### Using curl Commands

All requests go through the **API Gateway** at `http://localhost:8080`.

#### Item Service Tests

```bash
# 1. Get all items (should return Book, Laptop, Phone)
curl http://localhost:8080/items

# 2. Create a new item
curl -X POST http://localhost:8080/items \
  -H "Content-Type: application/json" \
  -d '{"name": "Tablet", "price": 499.99, "quantity": 30}'

# 3. Get item by ID (replace <ITEM_ID> with actual ID from step 1)
curl http://localhost:8080/items/<ITEM_ID>
```

#### Order Service Tests

```bash
# 1. Get all orders (initially empty)
curl http://localhost:8080/orders

# 2. Create a new order (status auto-set to PENDING)
curl -X POST http://localhost:8080/orders \
  -H "Content-Type: application/json" \
  -d '{"itemName": "Laptop", "quantity": 2, "customerName": "John Doe"}'

# 3. Get order by ID (replace <ORDER_ID> with actual ID from step 2)
curl http://localhost:8080/orders/<ORDER_ID>
```

#### Payment Service Tests

```bash
# 1. Get all payments (initially empty)
curl http://localhost:8080/payments

# 2. Process a payment (status auto-set to SUCCESS)
curl -X POST http://localhost:8080/payments/process \
  -H "Content-Type: application/json" \
  -d '{"orderId": "some-order-id", "amount": 1999.98, "method": "CREDIT_CARD"}'

# 3. Get payment by ID (replace <PAYMENT_ID> with actual ID from step 2)
curl http://localhost:8080/payments/<PAYMENT_ID>
```

#### Gateway Tests

```bash
# Gateway info
curl http://localhost:8080/

# Gateway health
curl http://localhost:8080/health
```

### Using Postman

1. Open Postman
2. Click **Import** → **File**
3. Select `postman-collection.json` from the project root
4. The collection "Microservices Lab 2026" will appear with all requests organized by service
5. The `gateway_url` variable is pre-configured to `http://localhost:8080`
6. Run requests in order: Items → Orders → Payments

---

## Expected Outputs

### GET /items (Pre-loaded data)

```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "id": "uuid-1",
      "name": "Book",
      "price": 12.99,
      "quantity": 100,
      "createdAt": "2026-03-03T..."
    },
    {
      "id": "uuid-2",
      "name": "Laptop",
      "price": 999.99,
      "quantity": 50,
      "createdAt": "2026-03-03T..."
    },
    {
      "id": "uuid-3",
      "name": "Phone",
      "price": 699.99,
      "quantity": 75,
      "createdAt": "2026-03-03T..."
    }
  ]
}
```

### POST /items (Create item)

```json
{
  "success": true,
  "message": "Item created successfully",
  "data": {
    "id": "generated-uuid",
    "name": "Tablet",
    "price": 499.99,
    "quantity": 30,
    "createdAt": "2026-03-03T..."
  }
}
```

### GET /orders (Initially empty)

```json
{
  "success": true,
  "count": 0,
  "data": []
}
```

### POST /orders (Create order - status auto-set to PENDING)

```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "id": "generated-uuid",
    "itemName": "Laptop",
    "quantity": 2,
    "customerName": "John Doe",
    "status": "PENDING",
    "createdAt": "2026-03-03T..."
  }
}
```

### GET /payments (Initially empty)

```json
{
  "success": true,
  "count": 0,
  "data": []
}
```

### POST /payments/process (Process payment - status auto-set to SUCCESS)

```json
{
  "success": true,
  "message": "Payment processed successfully",
  "data": {
    "id": "generated-uuid",
    "orderId": "some-order-id",
    "amount": 1999.98,
    "method": "CREDIT_CARD",
    "status": "SUCCESS",
    "processedAt": "2026-03-03T..."
  }
}
```

---

## Troubleshooting

### 1. Port Already in Use

**Problem:** `Error: listen EADDRINUSE: address already in use :::8080`

**Solution:**

```bash
# Find what's using the port (Windows)
netstat -ano | findstr :8080

# Kill the process
taskkill /PID <PID> /F

# Or change the port mapping in docker-compose.yml
# e.g., "9080:8080" to use port 9080 externally
```

### 2. Containers Not Starting

**Problem:** Containers exit immediately after starting.

**Solution:**

```bash
# Check logs for error details
docker-compose logs <service-name>

# Rebuild from scratch
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

### 3. Gateway Returns 502 Bad Gateway

**Problem:** API Gateway cannot reach backend services.

**Solution:**

- Verify all backend services are running: `docker-compose ps`
- Check that service names in `docker-compose.yml` match the hostnames in the gateway config
- Ensure all services are on the same network (`microservices-net`)
- Wait a few seconds after startup for services to initialize

```bash
# Verify network
docker network inspect microservices-net
```

### 4. Cannot Connect to localhost:8080

**Problem:** Browser/curl cannot reach the gateway.

**Solution:**

- Ensure Docker Desktop is running
- Verify containers are up: `docker-compose ps`
- Check port mappings: `docker port api-gateway`
- Try `http://127.0.0.1:8080` instead of `localhost`

### 5. Docker Build Fails

**Problem:** `npm install` fails during Docker build.

**Solution:**

```bash
# Clear Docker cache and rebuild
docker-compose build --no-cache

# If npm registry issues, check internet connection
# Or add to Dockerfile before npm install:
# RUN npm config set registry https://registry.npmjs.org/
```

### 6. Data Disappears After Restart

**This is expected behavior.** All services use in-memory storage. Data is lost when containers are stopped/restarted. This is by design for this lab.

### 7. Windows-Specific: Line Ending Issues

**Problem:** Container fails with `/bin/sh: node: not found` or similar.

**Solution:**

```bash
# Ensure files use LF line endings (not CRLF)
# In VS Code: Bottom-right corner → change CRLF to LF

# Or configure Git
git config --global core.autocrlf false
```

### 8. Viewing Real-Time Logs

```bash
# Follow all logs in real-time
docker-compose logs -f

# Follow specific service
docker-compose logs -f api-gateway

# Show last 50 lines
docker-compose logs --tail=50 api-gateway
```

---

## Service Endpoints Summary

| Service         | Port | Endpoint          | Method | Description       |
| --------------- | ---- | ----------------- | ------ | ----------------- |
| API Gateway     | 8080 | /                 | GET    | Gateway info      |
| API Gateway     | 8080 | /health           | GET    | Health check      |
| Item Service    | 8080 | /items            | GET    | Get all items     |
| Item Service    | 8080 | /items            | POST   | Create item       |
| Item Service    | 8080 | /items/{id}       | GET    | Get item by ID    |
| Order Service   | 8080 | /orders           | GET    | Get all orders    |
| Order Service   | 8080 | /orders           | POST   | Create order      |
| Order Service   | 8080 | /orders/{id}      | GET    | Get order by ID   |
| Payment Service | 8080 | /payments         | GET    | Get all payments  |
| Payment Service | 8080 | /payments/process | POST   | Process payment   |
| Payment Service | 8080 | /payments/{id}    | GET    | Get payment by ID |
