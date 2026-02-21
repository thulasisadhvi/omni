FROM node:18-alpine

# Install essential build tools (some ethereum libraries need them)
RUN apk add --no-cache python3 make g++

WORKDIR /usr/src/app

# Install dependencies first for better caching
COPY package*.json ./
RUN npm install

# Copy the rest of the relayer source code
COPY . .

# Create the data directory for persistence
RUN mkdir -p data

# Ensure the relayer knows where to look for the DB inside the container
ENV DB_PATH=/usr/src/app/data/processed_txs.json

CMD ["node", "index.js"]