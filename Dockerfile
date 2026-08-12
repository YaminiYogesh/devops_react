# =========================
# Stage 1: Build React app
# =========================
FROM node:22-alpine AS client-build

WORKDIR /app/client

# Copy package files first
COPY client/package*.json ./

# Install React dependencies
RUN npm install

# Copy React source code
COPY client/ .

# Create production build
RUN npm run build


# =========================
# Stage 2: Node.js server
# =========================
FROM node:22-alpine

WORKDIR /app

# Copy Node.js package files
COPY server/package*.json ./server/

# Install production dependencies
RUN cd server && npm install --omit=dev

# Copy Node.js application
COPY server ./server

# Copy React production build
COPY --from=client-build /app/client/dist ./client/dist

# Application port
EXPOSE 5000

# Start Node.js server
CMD ["node", "server/server.js"]