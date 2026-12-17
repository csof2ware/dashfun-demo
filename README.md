# 🎮 DashArcade — Web3 Game Hub on Telegram

> Demo de portfólio replicando o modelo *híbrido Web2/Web3* do ecossistema DashFun:
> Telegram Mini App + Smart Contracts (Solidity) + Bot notifications + NFT loop.

*Stack:* Solidity 0.8.19 · Hardhat · React + Vite + TypeScript · Node/Express · Ethers v5 · Telegram Bot API · Docker · Git

---

## 🧠 Mindmap — Ecossistema DashFun (referência)

DASHFUN (dashfun.games)
├── 🎯 Visão: "Steam Web3 de jogos gerados por IA"
├── 📲 Plataforma core: Telegram MiniApp (+ Line/Kakao futuro)
├── 🪙 Token Economy (DFUN)
│   ├── Deflação (buyback & burn)
│   ├── Staking
│   ├── Power / Master Nodes
│   └── Demanda via in-game
├── 🎮 Catálogo 200+ jogos (Dice Mage, Bass, Abyss Fishing, Match Land...)
├── 🤖 IA (NPCs, quests, assets, ferramentas de criação)
├── 🖼️ NFTs interoperáveis entre jogos (cross-chain)
├── 👥 Social: guild battles, PVP leaderboards
├── 🏛️ DAO governance (2025 Q3)
└── 📅 Roadmap 2024 Q3 → 2026 (P2C model)



*Modelo econômico = P2C (Play-to-Compete)*, não P2E puro — recompensa vem de utilidade, não inflação infinita.

---

## 🏗️ Arquitetura


┌──────────────┐   HTTPS    ┌──────────────┐   JSON-RPC   ┌──────────────────┐
│  Telegram    │◄──────────►│   Backend    │◄────────────►│  Hardhat Node    │
│  Mini App    │   ngrok    │  Node/Express│              │  localhost:8545  │
│  (Vite:3000) │            │  (Express:3001)            └────────┬─────────┘
└──────────────┘            └──────────────┘                     │
│                       │  valida HMAC Telegram           │
│                       │  dispara DM (Bot API)           ▼
└───────────────────────┴──────────────────────►  4 Smart Contracts


---

## 📜 Smart Contracts (Fase 1)

| Contrato | Endereço (Hardhat) | Papel |
|----------|-------------------|-------|
| *DashToken* | 0x5FbDB2315678afecb367f032d93F642f64180aa3 | ERC-20, 100M supply, mint() |
| *DashFunNFT* | 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512 | ERC-721, mintItem(uri,type,rarity,power) |
| *GameRewards* | 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0 | Pool 1M DASH, claimReward() |
| *P2CGame* | 0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9 | Motor P2C, matches + prêmios |

> ⚠️ Endereços são determinísticos da conta #0 do Hardhat. Se o nó reiniciar, re-rode o deploy e atualize frontend/src/contracts/addresses.ts.

---

## 📲 Telegram Mini App + Bot (Fase 2)

### Fluxo real implementado


1.Telegram → @DashArcadeBot → /start → botão "Open App"

2.Mini App abre (ngrok HTTPS → Vite:3000)

3.Login automático via Telegram WebApp (ID real, sem MetaMask)

4.HUB: header (XP 💎) + Leaderboard 🏆 + grid de jogos + Meus NFTs 🖼️

5.Dash Dice: rolar dado → 3 vitórias = mint NFT

6.Mint CUSTODIAL (no celular) ou ON-CHAIN (no desktop com MetaMask)

7.Bot manda DM no Telegram 📩 ao mintar/claimar

### Gaps do whitepaper fechados
| Gap | Como resolvemos |
|-----|-----------------|
| Wallet-free onboarding | Login via Telegram WebApp (ID real) |
| NFT interoperável | Badge "Dash Dice Champion" no HUB + contrato |
| Leaderboard / PVP | Top 10 por XP no backend |
| Bot notifications | sendMessage da Bot API (mint + claim) |
| Modelo híbrido Web2/Web3 | Custodial no mobile + on-chain no desktop |

### Backend (Node/Express)
- POST /auth/telegram → valida HMAC do Telegram, cria usuário
- GET  /leaderboard → top 10 por XP
- POST /user/:id/claim → +100 DASH (custodial) + DM
- POST /user/:id/mint-custodial → NFT custodial + DM
- POST /user/:id/mint-onchain → confirma mint on-chain + DM com hash

---

## 🚀 Como rodar

### Opção A — Docker (tudo em 1 comando)
bash
docker-compose up --build

Sobe: hardhat-node (8545) + deploy + backend (3001) + frontend (3000).

### Opção B — Local (desenvolvimento)
bash
# T1 — blockchain
cd contracts && npx hardhat node
# T2 — deploy (outro terminal)
cd contracts && npx hardhat run scripts/deploy.ts --network localhost
# T3 — backend
cd backend && npm install && npm start
# T4 — frontend
cd frontend && npm install && npm run dev
# T5,T6 — túneis HTTPS (ngrok)
ngrok http 3000   # frontend → /setdomain no BotFather
ngrok http 3001   # backend  → BACKEND_URL no App.tsx


--------------------------------------------------------

## 🤖 Configurar o Bot (BotFather)


/newbot        → @DashArcadeBot  (gera o token → backend/.env)
/newapp        → Mini App (URL ngrok frontend, 640x360 banner)
/setdomain     → domínio ngrok frontend (sem https://)
/setmenubutton → botão "Open App"


## 🦊 MetaMask (para o modo on-chain no desktop)
| Campo | Valor |
|-------|-------|
| Nome | DashFun Local |
| RPC | http://127.0.0.1:8545 |
| Chain ID | 31337 |
| Símbolo | ETH |

Chave da conta #0 (teste): 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

---

## 🧪 Como testar
1. Telegram → @DashArcadeBot → /start → Open App
2. Jogue Dash Dice até ganhar 3x → NFT aparece + DM do bot
3. Clique Claim → +100 DASH + DM do bot
4. (Desktop) Chrome + MetaMask Localhost → mint/claim on-chain de verdade

---

## 🔐 Segurança
- Token do bot em backend/.env (fora do git via .gitignore).
- validateTelegramAuth valida HMAC com o token do bot; modo dev aceita hash mock.
- Chaves Hardhat são *somente de teste* — nunca em rede real.

## 📝 Licença
MIT

## 👨‍💻 Autor
*Leonardo Poeiras* — DashArcade (demo Web3 / Telegram Mini App)
