const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const networkName = hre.network.name;
  console.log("Deploying on network: " + networkName);

  const deployed = {};

  console.log("Deploying DashToken...");
  const DashToken = await hre.ethers.getContractFactory("DashToken");
  const dashToken = await DashToken.deploy();
  await dashToken.waitForDeployment();
  deployed.DashToken = await dashToken.getAddress();
  console.log("DashToken: " + deployed.DashToken);

  console.log("Deploying DashFunNFT...");
  const DashFunNFT = await hre.ethers.getContractFactory("DashFunNFT");
  const nft = await DashFunNFT.deploy();
  await nft.waitForDeployment();
  deployed.DashFunNFT = await nft.getAddress();
  console.log("DashFunNFT: " + deployed.DashFunNFT);

  console.log("Deploying GameRewards...");
  const GameRewards = await hre.ethers.getContractFactory("GameRewards");
  const rewards = await GameRewards.deploy(deployed.DashToken);
  await rewards.waitForDeployment();
  deployed.GameRewards = await rewards.getAddress();
  console.log("GameRewards: " + deployed.GameRewards);

  console.log("Deploying P2CGame...");
  const P2CGame = await hre.ethers.getContractFactory("P2CGame");
  const p2c = await P2CGame.deploy(deployed.DashToken);
  await p2c.waitForDeployment();
  deployed.P2CGame = await p2c.getAddress();
  console.log("P2CGame: " + deployed.P2CGame);

  const dir = path.join(__dirname, "..", "deployments");
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const data = {
    network: networkName,
    contracts: deployed,
    timestamp: new Date().toISOString()
  };

  fs.writeFileSync(path.join(dir, networkName + ".json"), JSON.stringify(data, null, 2));
  console.log("Saved deployments/" + networkName + ".json");

  const masterFile = path.join(dir, "addresses.json");
  let master = {};
  if (fs.existsSync(masterFile)) {
    master = JSON.parse(fs.readFileSync(masterFile, "utf8"));
  }
  master[networkName] = data;
  fs.writeFileSync(masterFile, JSON.stringify(master, null, 2));
  console.log("Saved deployments/addresses.json");

  console.log("Deployment complete!");
}

main().catch(function (error) {
  console.error(error);
  process.exitCode = 1;
});
