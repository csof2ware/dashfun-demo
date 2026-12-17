# 🎮 DashArcade — Web3 Game Hub on Telegram

> Demo de portfólio replicando o modelo *híbrido Web2/Web3* do ecossistema DashFun:
> Telegram Mini App + Smart Contracts (Solidity) + Bot notifications + NFT loop.

*Stack:* Solidity 0.8.19 · Hardhat · React + Vite + TypeScript · Node/Express · Ethers v5 · Telegram Bot API · ngrok · Docker · Git

## 🧠 Mindmap — Ecossistema DashFun (referência)
```text
DASHFUN (dashfun.games)
├── Visao: Steam Web3 de jogos gerados por IA
├── Plataforma core: Telegram MiniApp (+ Line/Kakao futuro)
├── Token Economy (DFUN): deflacao, staking, nodes, demanda in-game
├── Catalogo 200+ jogos (Dice Mage, Bass, Abyss Fishing, Match Land...)
├── IA: NPCs, quests, assets, ferramentas de criacao
├── NFTs interoperaveis entre jogos (cross-chain)
├── Social: guild battles, PVP leaderboards
├── DAO governance
└── Modelo = P2C (Play-to-Compete), nao P2E puro
```

## 🏗️ Arquitetura
```text
Telegram WebView --HTTPS--> ngrok:3000 --> Frontend (React/Vite)
Frontend --HTTPS--> ngrok:3001 --> Backend (Node/Express) --HTTPS--> api.telegram.org (DM)
Backend --JSON-RPC--> Hardhat Node:8545 --> 4 Smart Contracts
```

## 📜 Smart Contracts (Hardhat local)
| Contrato | Endereço | Papel |
|---|---|---|
| DashToken | 0x5FbDB2315678afecb367f032d93F642f64180aa3 | ERC-20, 100M, mint() |
| DashFunNFT | 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512 | ERC-721, mintItem() |
| GameRewards | 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0 | claimReward() |
| P2CGame | 0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9 | motor P2C |

## 🗺️ Diagramas de Arquitetura (Mermaid)

### Fluxo completo (sequence)
```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant T as Telegram WebView
    participant F as Frontend Vite:3000
    participant B as Backend Express:3001
    participant API as Telegram Bot API
    participant H as Hardhat Node:8545
    participant C as Contratos
    U->>T: Clica Open App
    T->>F: GET / (via ngrok)
    F->>T: carrega telegram-web-app.js
    T-->>F: WebApp.user {id,first_name}
    F->>B: POST /auth/telegram {id,source:webapp}
    B->>B: valida + cria usuario no Map
    B-->>F: 200 {user,leaderboard}
    F->>U: Renderiza HUB
    U->>F: Rolar Dado (ganha 3x)
    alt Mobile sem MetaMask
        F->>B: POST /user/:id/mint-custodial
        B->>API: POST sendMessage {chat_id}
        API->>U: DM NFT Mintado
    else Desktop com MetaMask
        F->>H: eth_sendTransaction mintItem
        H->>C: grava NFT on-chain
        F->>B: POST /user/:id/mint-onchain {txHash}
        B->>API: sendMessage (com hash)
        API->>U: DM on-chain
    end
    B-->>F: 200 {user,leaderboard}
    F->>U: Mostra Meus NFTs
```

### Componentes
```mermaid
flowchart TB
    subgraph Cel[Celular Telegram]
        TG[Telegram App] --> WV[WebView MiniApp]
    end
    subgraph Tunel[ngrok HTTPS]
        NG1[frontend 3000]
        NG2[backend 3001]
    end
    subgraph Loc[Localhost WSL]
        FE[React Vite]
        BE[Node Express]
        MM[MetaMask desktop]
        HH[Hardhat 8545]
        SC[4 Contratos]
    end
    subgraph Nuvem[Nuvem]
        API[api.telegram.org]
        BF[BotFather registro]
    end
    WV --> NG1 --> FE
    FE -->|fetch| NG2 --> BE
    BE -->|sendMessage| API --> TG
    MM -->|JSON-RPC| HH --> SC
    BE -.->|ethers| HH
```

### Estados do usuário
```mermaid
stateDiagram-v2
    [*] --> Anonimo
    Anonimo --> Autenticado: POST /auth/telegram
    Autenticado --> Jogando: PLAY
    Jogando --> Autenticado: rolar dado
    Jogando --> NFTGanho: 3 vitorias mint
    NFTGanho --> Autenticado: badge + DM
    Autenticado --> Claim: POST /claim
    Claim --> Autenticado: +100 DASH + DM
```

## 📲 Telegram Mini App + Bot (Fase 2)
```text
1. Telegram -> @DashArcadeBot -> /start -> Open App
2. Mini App abre (ngrok HTTPS -> Vite:3000)
3. Login automatico via Telegram WebApp (ID real, sem MetaMask)
4. HUB: header (XP/gemas) + Leaderboard + grid + Meus NFTs
5. Dash Dice: rolar dado -> 3 vitorias = mint NFT
6. Mint CUSTODIAL (celular) ou ON-CHAIN (desktop com MetaMask)
7. Bot manda DM no Telegram ao mintar/claimar
```

### Gaps do whitepaper fechados
| Gap | Resolvemos |
|---|---|
| Wallet-free onboarding | Login via Telegram WebApp (ID real) |
| NFT interoperavel | Badge no HUB + contrato DashFunNFT |
| Leaderboard / PVP | Top 10 por XP no backend |
| Bot notifications | sendMessage da Bot API (mint + claim) |
| Modelo hibrido Web2/Web3 | Custodial mobile + on-chain desktop |

### Backend (Node/Express)
- POST /auth/telegram valida HMAC + cria usuario
- GET /leaderboard top 10 XP
- POST /user/:id/claim +100 DASH + DM
- POST /user/:id/mint-custodial NFT off-chain + DM
- POST /user/:id/mint-onchain confirma on-chain + DM c/ hash
- GET /health ping

## 🚀 Como rodar
### Docker
```bash
docker-compose up --build
```
### Local
```bash
cd contracts && npx hardhat node
cd contracts && npx hardhat run scripts/deploy.ts --network localhost
cd backend && npm install && npm start
cd frontend && npm install && npm run dev
ngrok http 3000
ngrok http 3001
```

## 🤖 BotFather
```text
/newbot  -> @DashArcadeBot (token -> backend/.env)
/newapp  -> Mini App (URL ngrok frontend, banner 640x360)
/setdomain -> dominio ngrok frontend (sem https://)
/setmenubutton -> botao Open App
```

## 🦊 MetaMask (on-chain desktop)
Nome DashFun Local · RPC http://127.0.0.1:8545 · Chain ID 31337 · ETH
Chave teste #0: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

## 🧪 Testar
1. Telegram -> @DashArcadeBot -> /start -> Open App
2. Jogue Dash Dice ate ganhar 3x -> NFT + DM do bot
3. Claim -> +100 DASH + DM do bot
4. Desktop + MetaMask Localhost -> mint/claim on-chain reais

## 🔐 Seguranca
- Token do bot em backend/.env (fora do git via .gitignore)
- validateTelegramAuth valida HMAC; modo dev aceita hash mock
- Chaves Hardhat somente de teste

## 📝 Licenca
MIT

## 👨‍💻 Autor
*Leonardo Poeiras* — DashArcade (demo Web3 / Telegram Mini App)

---

## ⚡ Execução Rápida (1-Click para Recrutadores)

Para rodar todo o ecossistema (Blockchain + Contratos + Backend + Frontend) de uma vez:

1. *Clone o repositório:*
bash
   git clone https://github.com/csof2ware/dashfun-demo.git
   cd dashfun-demo


2. *Configure o Token do Bot (obrigatório para o Backend):*
bash
   cp backend/.env.example backend/.env
   # Edite backend/.env e cole seu TELEGRAM_BOT_TOKEN


3. *Execute o script mágico:*
bash
   ./start.sh


4. *Acesse:*
   - Frontend: http://localhost:3000
   - Backend: http://localhost:3001

> *Nota sobre o Telegram:* O Telegram Mini App exige HTTPS. Para testar a integração completa com o bot no celular, é necessário expor o frontend via ngrok http 3000 e atualizar o /setdomain no BotFather. A versão Web (Desktop + MetaMask) funciona 100% local.
