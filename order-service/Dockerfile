# ─── Order Service Dockerfile ────────────────────────────────
# Multi-stage build for Node.js microservice

FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy dependency files first (for Docker layer caching)
COPY package*.json ./

# Install production dependencies
RUN npm install --production

# Copy application source code
COPY src/ ./src/

# Expose the service port
EXPOSE 8082

# Health check to verify the service is running
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:8082/health || exit 1

# Start the service
CMD ["node", "src/index.js"]
