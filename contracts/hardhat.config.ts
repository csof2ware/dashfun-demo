require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const PRIVATE_KEY = process.env.PRIVATE_KEY || "0x0000000000000000000000000000000000000000000000000000000000000000";

module.exports = {
  solidity: {
    version: "0.8.19",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  networks: {
    // Rede Local (Desenvolvimento)
    hardhat: {
      chainId: 31337
    },
    
    // Polygon Amoy (Testnet)
    polygonAmoy: {
      url: "https://polygon-amoy-bor-rpc.publicnode.com",
      accounts: [PRIVATE_KEY],
      chainId: 80002
    },

    // Base Sepolia (Testnet)
    baseSepolia: {
      url: "https://sepolia.base.org",
      accounts: [PRIVATE_KEY],
      chainId: 84532
    }
  },
  
  // Configuração para verificar contratos no Etherscan
  etherscan: {
    apiKey: {
      polygonAmoy: process.env.POLYGONSCAN_API_KEY || "",
      baseSepolia: process.env.BASESCAN_API_KEY || ""
    }
  }
};