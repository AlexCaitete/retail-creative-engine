FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=development \
    PORT=3000 \
    HOSTNAME="0.0.0.0"

# Install dependencies based on lockfile
COPY package*.json ./
RUN npm install

# Copy application source
COPY . .

# Expose default Next.js development port
EXPOSE 3000

# Start development server with hot-reload
CMD ["npm", "run", "dev"]
