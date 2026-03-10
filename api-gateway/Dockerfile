# ─── API Gateway Dockerfile ──────────────────────────────────
# Multi-stage build for Node.js API Gateway

FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy dependency files first (for Docker layer caching)
COPY package*.json ./

# Install production dependencies
RUN npm install --production

# Copy application source code
COPY src/ ./src/

# Expose the gateway port
EXPOSE 8080

# Health check to verify the gateway is running
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:8080/health || exit 1

# Start the gateway
CMD ["node", "src/index.js"]
