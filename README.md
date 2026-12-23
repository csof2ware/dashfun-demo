# 🎮 DashArcade — Reference Architecture

> *Multi-Chain Web3 Gaming Platform with Enterprise CI/CD & Infrastructure as Code*
> Built to be a reference template for clean, scalable Web3 engineering — and a foundation for software education.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.19-blue)](https://soliditylang.org/)
[![Hardhat](https://img.shields.io/badge/Hardhat-2.x-yellow)](https://hardhat.org/)
[![Node](https://img.shields.io/badge/Node-20 LTS-green)](https://nodejs.org/)
[![Docker](https://img.shields.io/badge/Docker-Compose-blue)](https://docs.docker.com/compose/)

---

## 📖 Table of Contents

1. [What is DashArcade?](#-what-is-dasharcade)
2. [Macro Architecture](#-macro-architecture)
3. [Tech Stack](#-tech-stack)
4. [Architecture Principles](#-architecture-principles)
5. [Project Structure](#-project-structure)
6. [Running the Project](#-running-the-project)
   - [Method A — Local](#method-a--local-native-nodejs)
   - [Method B — Docker](#method-b--docker-compose)
7. [Smart Contracts & Multi-Chain Deployment](#-smart-contracts--multi-chain-deployment)
8. [CI/CD Pipeline](#-cicd-pipeline)
9. [Infrastructure as Code](#-infrastructure-as-code)
10. [Roadmap](#-roadmap)
11. [Using as a Template](#-using-as-a-template)
12. [License & Author](#-license--author)

---

## 🎮 What is DashArcade?

DashArcade is a *production-grade Web3 gaming platform* that validates the *Progressive Decentralization* thesis:

- 📱 *Mobile (Telegram Mini App):* wallet-free, custodial onboarding via Telegram OAuth
- 🖥️ *Desktop (React + MetaMask):* full on-chain sovereignty with non-custodial wallets
- ⛽ *Gas Analyzer:* real-time multi-chain gas comparison with USD conversion and "cheapest chain" recommendation
- 🤖 *Telegram Bot:* automated DM notifications on mint/claim events
- 🔗 *Multi-Chain:* the same contracts deployed to Hardhat Local, Polygon Amoy and Base Sepolia

---

## 🏗️ Macro Architecture

![DashArcade Reference Architecture](assets/dasharcade-reference-architecture.png)

### Components

| Layer | Component | Responsibility |
|---|---|---|
| *UI* | Telegram Mini App (Mobile) | Custodial flow, wallet-free onboarding |
| *UI* | React/Vite Frontend (Desktop) | Non-custodial flow via MetaMask |
| *API* | Backend API (Node.js/Express) | API Gateway, Auth/Game/Claim controllers, Gas Analyzer Service |
| *Bot* | Telegram Bot API | Sends DM on mint/claim events |
| *Chain* | Smart Contracts (Solidity) | DashToken (ERC-20), DashFunNFT (ERC-721), GameRewards, P2CGame, GasOracle |
| *Chain* | Multi-Chain Deployment | Hardhat Local (8545), Polygon Amoy (80002), Base Sepolia (84532) |
| *Ops* | CI/CD Pipeline | GitHub Actions → Jenkins → SonarQube → Slither → Approval → Deploy |
| *Ops* | Infrastructure (IaC) | Terraform, Ansible, Docker Compose, AWS/DigitalOcean |

### Data Flows (as shown in the diagram)

1. *Login:* UI → Backend (Telegram OAuth / MetaMask signature)
2. *API Calls:* UI → Backend Gateway (REST)
3. *On-Chain:* Backend → Smart Contracts (Ethers.js RPC calls)
4. *Multi-Chain:* Contracts deployed to 3 EVM networks (same bytecode, different addresses)
5. *Notifications:* Backend → Telegram Bot → DM to user on mint/claim
6. *Gas Analysis:* Gas Analyzer → queries all 3 chains → returns cheapest-chain recommendation to UI
7. *Deploy:* CI/CD pipeline → automated deploy to all environments after approval gates

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| *Smart Contracts* | Solidity 0.8.19, Hardhat 2.x, OpenZeppelin |
| *Backend API* | Node.js 20 LTS, Express, Ethers.js v6, REST |
| *Frontend* | React 18, Vite, TailwindCSS, MetaMask SDK |
| *Bot* | Telegram Bot API (polling) |
| *Multi-Chain* | Polygon Amoy, Base Sepolia, Hardhat Local |
| *CI/CD* | Jenkins, GitHub Actions, SonarQube, Slither |
| *IaC / Ops* | Terraform, Ansible, Docker Compose |

---

## 🏛️ Architecture Principles

1. *APItization First* — the frontend never talks to the chain directly; everything goes through the REST API layer.
2. *Progressive Decentralization* — custodial on mobile, non-custodial on desktop; same contracts, different UX.
3. *Chain-Agnostic Contracts* — identical bytecode deploys to any EVM chain via configuration only.
4. *Security by Default* — Slither audit + SonarQube quality gates + manual approval before any deploy.
5. *Reproducible Infrastructure* — Docker for parity, Terraform + Ansible for cloud provisioning.
6. *Educational Structure* — modular folders designed to be reused as course material.

---

## 📂 Project Structure

text
dashfun-demo/
├── contracts/              # Solidity + Hardhat (TypeScript config)
│   ├── contracts/          #   DashToken, DashFunNFT, GameRewards, P2CGame, GasOracle
│   ├── scripts/            #   deploy.js (multi-chain, saves addresses.json)
│   ├── test/               #   unit tests (Mocha/Chai)
│   ├── deployments/        #   per-network address books (auto-generated)
│   └── hardhat.config.ts   #   network definitions (local / amoy / base)
├── backend/                # Node.js/Express API (APItized)
│   ├── src/
│   │   ├── controllers/    #   auth, game, claim
│   │   ├── services/       #   gas-analyzer, telegram-bot
│   │   └── middleware/     #   auth, rate-limit
│   └── .env                #   TELEGRAM_BOT_TOKEN, PORT, FRONTEND_URL
├── frontend/               # React + Vite (Telegram Mini App + desktop)
├── docs/
│   └── architecture/       #   dasharcade-reference-architecture.png
├── docker-compose.yml      # Method B orchestration
├── start.sh                # Method A one-click bootstrap
└── README.md


---

## 🚀 Running the Project

There are *two supported ways* to run DashArcade: *Local (native Node)* and *Docker*. Both produce the same running system.

### Prerequisites (both methods)

| Tool | Version | Needed for |
|---|---|---|
| Node.js | 20 LTS (via nvm) | Method A |
| Docker + Compose | v24+ / v2+ | Method B |
| Git | any | cloning |
| MetaMask | with testnets enabled | interacting |

### Environment Variables

Create the following .env files *before* running:

*contracts/.env*
env
PRIVATE_KEY=0xYOUR_TEST_WALLET_PRIVATE_KEY


*backend/.env*
env
TEGRAM_BOT_TOKEN=123456:ABC-DEF...
PORT=3001
FRONTEND_URL=http://localhost:3000


> 🔐 *Security note:* never commit .env files. Use a throwaway test wallet (label it teste_wallet), never your main account.

---

### Method A — Local (native Node.js)

#### A.1 One-click bootstrap (recommended)

bash
git clone https://github.com/csof2ware/dashfun-demo.git
cd dashfun-demo
./start.sh


start.sh boots, in order:

| Step | Action |
|---|---|
| 1 | Starts Hardhat node on 127.0.0.1:8545 |
| 2 | Deploys the 4 core contracts to the local chain |
| 3 | Starts the Backend API on port 3001 |
| 4 | Starts the React frontend on port 3000 |
| 5 | Starts the Telegram Bot in polling mode |

#### A.2 Manual, service by service

bash
# 1. Chain + contracts
cd contracts
npm install
npx hardhat node                 # terminal 1 (leave running)
npx hardhat run scripts/deploy.js --network localhost   # terminal 2

# 2. Backend API
cd ../backend
npm install
npm run dev                      # terminal 3

# 3. Frontend
cd ../frontend
npm install
npm run dev                      # terminal 4


#### A.3 Deploying to testnets (optional)

bash
cd contracts
npx hardhat run scripts/deploy.js --network polygonAmoy   # needs POL from faucet
npx hardhat run scripts/deploy.js --network baseSepolia   # needs ETH from faucet


Addresses are written to contracts/deployments/<network>.json and merged into contracts/deployments/addresses.json, which the frontend consumes automatically.

---

### Method B — Docker (Compose)

bash
git clone https://github.com/csof2ware/dashfun-demo.git
cd dashfun-demo
docker compose up --build -d


Check status and logs:

bash
docker compose ps
docker compose logs -f backend
docker compose logs -f frontend


Stop everything:

bash
docker compose down          # keep volumes
docker compose down -v       # wipe volumes too


---

### ✅ Verifying the system is up

| Service | URL / Port | Expected |
|---|---|---|
| Frontend | http://localhost:3000 | React app loads |
| Backend API | http://localhost:3001/api/health | {"status":"ok"} |
| Hardhat node | http://127.0.0.1:8545 | JSON-RPC responds |
| Telegram Bot | — (polling) | logs show Bot started |

### 🆘 Troubleshooting

| Symptom | Fix |
|---|---|
| Expected valid bigint: 0 < bigint < curve.n | PRIVATE_KEY invalid/zero — regenerate a test wallet and ensure 66 chars with 0x |
| insufficient funds on testnet | request POL/ETH from the network faucet for your deploy address |
| Port already in use | docker compose down or kill the process on 3000/3001/8545 |
| Hardhat warns about Node version | nvm use 20 (Hardhat 2 supports Node 18/20/22) |

---

## 🔗 Smart Contracts & Multi-Chain Deployment

| Contract | Standard | Purpose |
|---|---|---|
| DashToken | ERC-20 | in-game currency |
| DashFunNFT | ERC-721 | game items / rewards |
| GameRewards | — | reward distribution logic |
| P2CGame | — | play-to-claim game loop |
| GasOracle | — | on-chain gas reference |

### Deployment Targets

| Network | Chain ID | Purpose | Status |
|---|---|---|---|
| Hardhat Local | 31337 | development | ✅ Active |
| Polygon Amoy | 80002 | testnet (L2) | ✅ Active |
| Base Sepolia | 84532 | testnet (Superchain) | ✅ Active |
| Polygon Mainnet | 137 | production | 🚧 Planned |
| Base Mainnet | 8453 | production | 🚧 Planned |

---

## 🔄 CI/CD Pipeline

text
GitHub Push → GitHub Actions (lint/test) → Jenkins Pipeline →
SonarQube Quality Gate → Slither Security Audit →
Manual Approval Gate → Deploy (Docker / Terraform)


- *SonarQube* enforces quality gates on backend/frontend code
- *Slither* performs static security analysis of Solidity
- *Manual Approval Gate* blocks production deploys until a human approves

Pipeline definition: cicd/Jenkinsfile (Sprint 2)

---

## ☁️ Infrastructure as Code

- *Terraform modules* (infra/terraform/) provision cloud resources idempotently
- *Ansible playbooks* (infra/ansible/) configure servers (Docker, Jenkins, SonarQube)
- *Remote state* stored in S3 with DynamoDB locking (Sprint 3)

---

## 🗺️ Roadmap

- [x] *Sprint 1:* Core Web3, multi-chain deploy, Gas Analyzer, Telegram Bot
- [ ] *Sprint 2:* Jenkins + SonarQube + Slither pipeline, approval gates
- [ ] *Sprint 3:* Terraform + Ansible, Docker Swarm / K3s
- [ ] *Sprint 4:* OpenAPI/Swagger docs, C4 diagrams, TEMPLATE_GUIDE.md

---

## 📚 Using as a Template

DashArcade is designed to be cloned as a *starting point* for Web3 engineering courses, internal company templates, and new dApp projects. See docs/guides/TEMPLATE_GUIDE.md (Sprint 4).

---

## 📜 License & Author

MIT © [Leonardo Poeiras](https://github.com/csof2ware) — Web3 / Blockchain Engineer

> "Most Web3 projects are demos. This one is a reference."