FROM node:18-alpine

WORKDIR /app

# Install dependencies needed for Hardhat
COPY package*.json ./
RUN npm install

# Copy the project files (contracts, hardhat.config.js, etc.)
COPY . .

# Expose the ports
EXPOSE 8545
EXPOSE 9545

# The command will be overridden by docker-compose
CMD ["npx", "hardhat", "node"]