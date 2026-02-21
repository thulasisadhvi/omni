# 🌉 Omnichain Asset Bridge & Governance

An industrial-grade cross-chain bridge implementation featuring:

* 🔐 Atomic-like Lock & Mint Mechanism
* 🔁 Robust Transaction Relaying
* 🗳️ Cross-Chain Emergency Governance
* 🛡️ State Persistence & Double-Mint Protection
* 🐳 Fully Dockerized Blockchain Environment

---

# 🏗️ Architecture Overview

The system consists of three core components:

### 🏦 Settlement Chain (Chain A)

* Port: **8545**
* Chain ID: **1111**
* Holds the original `VaultToken`
* Handles token locking

### 🏭 Execution Chain (Chain B)

* Port: **9545**
* Chain ID: **2222**
* Mints `WrappedVaultToken`
* Executes governance logic

### 🔄 Relayer Service

* Node.js-based event listener
* Detects lock events on Chain A
* Waits for confirmations
* Executes mint transactions on Chain B
* Handles emergency governance messages

---

# 🚀 1. Getting Started

## 📌 Prerequisites

Make sure you have installed:

* Docker
* Docker Compose
* Node.js (v18+)
* Hardhat
* Git

---

## 📥 Clone Repository

```bash
git clone https://github.com/sai1432-ss/-OmnichainAssetBridge
cd -OmnichainAssetBridge
```

---

# 🧱 Compile Smart Contracts

```bash
npx hardhat compile
```

---

# 🐳 Quick Start (Dockerized Ecosystem)

Launch both blockchains and the relayer service:

```bash
docker-compose up --build
```

The system will automatically:

* Start Chain A (8545)
* Start Chain B (9545)
* Wait for healthchecks
* Start Relayer after RPC readiness

To verify running containers:

```bash
docker ps
```

---

# 📦 Manual Setup & Contract Deployment

If you need to redeploy fresh contracts to running nodes:

## Deploy Contracts

```bash
npx hardhat run scripts/deploy.js
```

Copy the deployed contract addresses from terminal output.

---

## Configure `.env`

Create a `.env` file in project root:

```env
PRIVATE_KEY=0xac09...
BRIDGE_LOCK_ADDR=0x...
BRIDGE_MINT_ADDR=0x...
GOV_VOTING_ADDR=0x...
GOV_EMERGENCY_ADDR=0x...
CHAIN_A_RPC_URL=http://chain-a:8545
CHAIN_B_RPC_URL=http://chain-b:9545
```

Restart relayer after updating:

```bash
docker-compose restart relayer
```

---

# 🧪 Verification & Testing

---

## 🧪 Test 1: Cross-Chain Transfer (Lock → Mint)

Bridge 10 tokens from Chain A to Chain B:

```bash
npx hardhat run scripts/test-bridge.js
```

### ✅ Success Criteria

Relayer logs should show:

* `Lock detected`
* Waiting for 3 confirmations
* `Success: Minted on Chain B`

You can also verify balances manually via Hardhat console.

---

## 🗳️ Test 2: Emergency Governance Pause

Simulate emergency vote on Chain B that pauses Bridge on Chain A:

```bash
npx hardhat run scripts/test-gov.js
```

### ✅ Success Criteria

Relayer logs should show:

* `Emergency Proposal Passed!`
* `Pausing Bridge A...`

Bridge on Chain A should reject new lock transactions.

---

# 🛡️ Robustness & Reliability Features

### 🔒 State Persistence

* Uses volume-mounted `processed_txs.json`
* Prevents double-minting after relayer restart

### ⏳ Confirmation Delay

* Waits for **3 block confirmations**
* Protects against chain reorganizations

### 🩺 Docker Healthchecks

* Relayer waits until RPC endpoints are responsive
* Eliminates startup race conditions

### 🔁 Auto-Recovery

* Uses `restart: on-failure`
* Automatically recovers from RPC disconnections

---

# 📊 Ports & Endpoints

| Component | Port     | Description      |
| --------- | -------- | ---------------- |
| Chain A   | 8545     | Settlement RPC   |
| Chain B   | 9545     | Execution RPC    |
| Relayer   | Internal | Event processing |

---

# 🛑 Stop the System

```bash
docker-compose down
```

Remove volumes (clean reset):

```bash
docker-compose down -v
```

---

# 🧠 High-Level Flow

```
User Locks Token on Chain A
        ↓
Relayer Detects Event
        ↓
Waits for 3 Confirmations
        ↓
Mint Wrapped Token on Chain B
```

Emergency Governance Flow:

```
Vote on Chain B
        ↓
Proposal Passed
        ↓
Relayer Executes Pause on Chain A
```

---

# 🎯 Key Engineering Highlights

* Cross-Chain Event Monitoring
* Atomic-like Lock & Mint Logic
* Governance-Controlled Emergency Pause
* Replay Protection
* Resilient Relayer Architecture
* Fully Containerized Blockchain Stack

---

