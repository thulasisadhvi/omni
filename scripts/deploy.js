const hre = require("hardhat");

async function main() {
  // --- SETUP PROVIDERS & SIGNERS ---
  const providerA = new hre.ethers.JsonRpcProvider("http://127.0.0.1:8545");
  const providerB = new hre.ethers.JsonRpcProvider("http://127.0.0.1:9545");

  const deployerPrivKey = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
  const walletA = new hre.ethers.Wallet(deployerPrivKey, providerA);
  const walletB = new hre.ethers.Wallet(deployerPrivKey, providerB);

  console.log("Deploying contracts with the account:", walletA.address);

  // Get current nonces to prevent "Nonce too low" errors
  let nonceA = await providerA.getTransactionCount(walletA.address);
  let nonceB = await providerB.getTransactionCount(walletB.address);
  
  console.log(`Current Nonces -> Chain A: ${nonceA}, Chain B: ${nonceB}`);

  // --- DEPLOY TO CHAIN A (Settlement) ---
  console.log("\n--- Deploying to Chain A ---");
  
  const VaultToken = await hre.ethers.getContractFactory("VaultToken", walletA);
  const vaultToken = await VaultToken.deploy({ nonce: nonceA++ });
  await vaultToken.waitForDeployment();
  const vaultTokenAddr = await vaultToken.getAddress();
  console.log("VaultToken deployed to:", vaultTokenAddr);

  const BridgeLock = await hre.ethers.getContractFactory("BridgeLock", walletA);
  const bridgeLock = await BridgeLock.deploy(vaultTokenAddr, { nonce: nonceA++ });
  await bridgeLock.waitForDeployment();
  const bridgeLockAddr = await bridgeLock.getAddress();
  console.log("BridgeLock deployed to:", bridgeLockAddr);

  const GovernanceEmergency = await hre.ethers.getContractFactory("GovernanceEmergency", walletA);
  const govEmergency = await GovernanceEmergency.deploy(bridgeLockAddr, walletA.address, { nonce: nonceA++ });
  await govEmergency.waitForDeployment();
  const govEmergencyAddr = await govEmergency.getAddress();
  console.log("GovernanceEmergency deployed to:", govEmergencyAddr);

  // --- DEPLOY TO CHAIN B (Execution) ---
  console.log("\n--- Deploying to Chain B ---");

  const WrappedToken = await hre.ethers.getContractFactory("WrappedVaultToken", walletB);
  const wrappedToken = await WrappedToken.deploy({ nonce: nonceB++ });
  await wrappedToken.waitForDeployment();
  const wrappedTokenAddr = await wrappedToken.getAddress();
  console.log("WrappedVaultToken deployed to:", wrappedTokenAddr);

  const BridgeMint = await hre.ethers.getContractFactory("BridgeMint", walletB);
  const bridgeMint = await BridgeMint.deploy(wrappedTokenAddr, walletB.address, { nonce: nonceB++ });
  await bridgeMint.waitForDeployment();
  const bridgeMintAddr = await bridgeMint.getAddress();
  console.log("BridgeMint deployed to:", bridgeMintAddr);

  const GovernanceVoting = await hre.ethers.getContractFactory("GovernanceVoting", walletB);
  const govVoting = await GovernanceVoting.deploy(wrappedTokenAddr, { nonce: nonceB++ });
  await govVoting.waitForDeployment();
  const govVotingAddr = await govVoting.getAddress();
  console.log("GovernanceVoting deployed to:", govVotingAddr);

  // --- POST-DEPLOYMENT SETUP ---
  console.log("\n--- Finalizing Setup ---");
  
  const RELAYER_ROLE = await bridgeLock.RELAYER_ROLE();
  const grantTx = await bridgeLock.grantRole(RELAYER_ROLE, walletA.address, { nonce: nonceA++ });
  await grantTx.wait();
  console.log("Relayer Role granted on Chain A.");

  const ownershipTx = await wrappedToken.transferOwnership(bridgeMintAddr, { nonce: nonceB++ });
  await ownershipTx.wait();
  console.log("WrappedToken ownership transferred to BridgeMint.");

  console.log("\n--- DEPLOYMENT COMPLETE ---");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});