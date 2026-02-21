const hre = require("hardhat");

async function main() {
  const providerA = new hre.ethers.JsonRpcProvider("http://127.0.0.1:8545");
  const deployerPrivKey = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
  const walletA = new hre.ethers.Wallet(deployerPrivKey, providerA);

  const vaultTokenAddr = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
  const bridgeLockAddr = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

  const vaultToken = await hre.ethers.getContractAt("VaultToken", vaultTokenAddr, walletA);
  const bridgeLock = await hre.ethers.getContractAt("BridgeLock", bridgeLockAddr, walletA);

  const amount = hre.ethers.parseEther("10");

  // --- Step 1: Approve ---
  console.log("Step 1: Approving Bridge...");
  // Dynamically get the latest nonce
  const nonceApprove = await providerA.getTransactionCount(walletA.address);
  const approveTx = await vaultToken.approve(bridgeLockAddr, amount, { nonce: nonceApprove });
  await approveTx.wait();
  console.log("Approved!");

  // --- Step 2: Lock ---
  console.log("Step 2: Locking tokens...");
  // Get the nonce AGAIN because it increased after the approval
  const nonceLock = await providerA.getTransactionCount(walletA.address);
  const lockTx = await bridgeLock.lock(amount, { nonce: nonceLock });
  await lockTx.wait();
  
  console.log("\n--- SUCCESS ---");
  console.log("Tokens locked on Chain A.");
  console.log("Check your Relayer terminal now - it should process the event in ~15 seconds!");
}

main().catch(console.error);