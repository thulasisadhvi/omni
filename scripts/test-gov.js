const hre = require("hardhat");

async function main() {
  const providerB = new hre.ethers.JsonRpcProvider("http://127.0.0.1:9545");
  const deployerPrivKey = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
  const walletB = new hre.ethers.Wallet(deployerPrivKey, providerB);

  // Contract Addresses from your deployment
  const govVotingAddr = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0"; 
  const wrappedTokenAddr = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; 

  const govVoting = await hre.ethers.getContractAt("GovernanceVoting", govVotingAddr, walletB);
  const wrappedToken = await hre.ethers.getContractAt("WrappedVaultToken", wrappedTokenAddr, walletB);

  console.log("--- Starting Governance Test ---");

  // CHECK VOTING POWER
  const balance = await wrappedToken.balanceOf(walletB.address);
  console.log(`Current Balance on Chain B: ${hre.ethers.formatUnits(balance, 18)} tokens`);

  if (balance === 0n) {
    console.log("No voting power detected. Minting test tokens...");
    // If your WrappedVaultToken has a public mint or you are the owner
    try {
        const mintTx = await wrappedToken.mint(walletB.address, hre.ethers.parseEther("1000"));
        await mintTx.wait();
        console.log("Minted 1000 test tokens for voting.");
    } catch (e) {
        console.log("Minting failed. You must bridge tokens using test-bridge.js first!");
        return;
    }
  }

  // Step 1: Create a Proposal
  console.log("Step 1: Creating 'PAUSE_BRIDGE' proposal on Chain B...");
  const nonce1 = await providerB.getTransactionCount(walletB.address);
  const createTx = await govVoting.createProposal("PAUSE_BRIDGE", { nonce: nonce1 });
  await createTx.wait();
  console.log("Proposal created successfully.");

  // Step 2: Cast a Vote
  console.log("Step 2: Casting vote on Proposal #0...");
  const nonce2 = await providerB.getTransactionCount(walletB.address);
  const voteTx = await govVoting.vote(0, { nonce: nonce2 });
  await voteTx.wait();
  console.log("Vote cast! Proposal Passed.");

  console.log("\n--- TEST TRIGGERED ---");
  console.log("Check your Relayer terminal for 'ProposalPassed' logs.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});