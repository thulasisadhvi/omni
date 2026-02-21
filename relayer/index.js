const { ethers } = require("ethers");
require("dotenv").config();
const fs = require("fs");

// Load ABIs
const bridgeLockABI = require("../artifacts/contracts/BridgeLock.sol/BridgeLock.json").abi;
const bridgeMintABI = require("../artifacts/contracts/BridgeMint.sol/BridgeMint.json").abi;
const govVotingABI = require("../artifacts/contracts/GovernanceVoting.sol/GovernanceVoting.json").abi;
const govEmergencyABI = require("../artifacts/contracts/GovernanceEmergency.sol/GovernanceEmergency.json").abi;

const DB_PATH = "./processed_txs.json";

// Persistence Helpers
if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, JSON.stringify({ processed: [] }));

function isAlreadyProcessed(txHash) {
    const data = JSON.parse(fs.readFileSync(DB_PATH));
    return data.processed.includes(txHash);
}

function markAsProcessed(txHash) {
    const data = JSON.parse(fs.readFileSync(DB_PATH));
    data.processed.push(txHash);
    fs.writeFileSync(DB_PATH, JSON.stringify(data));
}

async function main() {
    const providerA = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
    const providerB = new ethers.JsonRpcProvider("http://127.0.0.1:9545");

    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY);
    const signerA = wallet.connect(providerA);
    const signerB = wallet.connect(providerB);

    const bridgeA = new ethers.Contract(process.env.BRIDGE_LOCK_ADDR, bridgeLockABI, signerA);
    const bridgeB = new ethers.Contract(process.env.BRIDGE_MINT_ADDR, bridgeMintABI, signerB);
    const govVoting = new ethers.Contract(process.env.GOV_VOTING_ADDR, govVotingABI, signerB);
    const govEmergency = new ethers.Contract(process.env.GOV_EMERGENCY_ADDR, govEmergencyABI, signerA);

    console.log("Relayer active. Monitoring both chains...");

    // 1. Listen for Locked (Chain A -> Chain B)
    bridgeA.on("Locked", async (user, amount, timestamp, event) => {
        const txHash = event.log.transactionHash;
        if (isAlreadyProcessed(txHash)) return;

        try {
            console.log(`Lock detected. Waiting for 3 confirmations...`);
            await providerA.waitForTransaction(txHash, 3); // Confirmation Delay

            const tx = await bridgeB.mint(user, amount);
            await tx.wait();
            markAsProcessed(txHash);
            console.log(`Success: Minted on Chain B for ${user}`);
        } catch (err) {
            console.error("Error processing lock. Relayer will retry on next poll.");
        }
    });

    // 2. Listen for Burned (Chain B -> Chain A)
    bridgeB.on("Burned", async (user, amount, event) => {
        const txHash = event.log.transactionHash;
        if (isAlreadyProcessed(txHash)) return;

        try {
            await providerB.waitForTransaction(txHash, 3);
            const tx = await bridgeA.unlock(user, amount);
            await tx.wait();
            markAsProcessed(txHash);
            console.log(`Success: Unlocked on Chain A for ${user}`);
        } catch (err) {
            console.error("Error processing burn.");
        }
    });

    // 3. Listen for Governance (Chain B -> Chain A Emergency)
    govVoting.on("ProposalPassed", async (id, action, event) => {
        const txHash = event.log.transactionHash;
        if (isAlreadyProcessed(txHash)) return;

        if (action === "PAUSE_BRIDGE") {
            try {
                console.log("Emergency Proposal Passed! Pausing Bridge A...");
                const tx = await govEmergency.executeEmergencyPause();
                await tx.wait();
                markAsProcessed(txHash);
                console.log("Bridge A has been paused.");
            } catch (err) {
                console.error("Governance execution failed.");
            }
        }
    });
}

main().catch(console.error);