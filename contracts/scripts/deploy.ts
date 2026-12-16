import { ethers } from "hardhat";

async function main() {
  console.log("Deploying DashFun contracts...");

  // FORÇA a conexão direta no IP que sabemos que funciona (ignora o hardhat.config.ts)
  const provider = new ethers.providers.JsonRpcProvider("http://127.0.0.1:8545");
  const signer = provider.getSigner(0); // Usa a conta #0 (a que tem 10000 ETH)

  console.log("Account:", await signer.getAddress());

  const DashToken = await ethers.getContractFactory("DashToken", signer);
  const dashToken = await DashToken.deploy();
  await dashToken.deployed();
  console.log("DashToken:", dashToken.address);

  const DashFunNFT = await ethers.getContractFactory("DashFunNFT", signer);
  const nft = await DashFunNFT.deploy();
  await nft.deployed();
  console.log("DashFunNFT:", nft.address);

  const GameRewards = await ethers.getContractFactory("GameRewards", signer);
  const rewards = await GameRewards.deploy(dashToken.address);
  await rewards.deployed();
  console.log("GameRewards:", rewards.address);

  const P2CGame = await ethers.getContractFactory("P2CGame", signer);
  const p2c = await P2CGame.deploy(dashToken.address);
  await p2c.deployed();
  console.log("P2CGame:", p2c.address);

  const mintAmount = ethers.utils.parseEther("1000000");
  await dashToken.mint(rewards.address, mintAmount);
  console.log("Funded rewards with 1M DASH");

  const demoNFTs = [
    { itemType: 0, rarity: 3, power: 100, name: "Dragon Warrior" },
    { itemType: 1, rarity: 2, power: 75, name: "Fire Sword" },
    { itemType: 2, rarity: 1, power: 50, name: "Steel Armor" },
  ];

  for (let i = 0; i < demoNFTs.length; i++) {
    const tx = await nft.mintItem(await signer.getAddress(), "https://dashfun.io/nft/" + i, demoNFTs[i].itemType, demoNFTs[i].rarity, demoNFTs[i].power);
    await tx.wait();
    console.log("Minted:", demoNFTs[i].name);
  }

  console.log("Deployment complete!");
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
