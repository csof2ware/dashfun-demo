# 🎮 DashFun Demo

*Plataforma Web3 de jogos Play-to-Earn (P2C) com NFTs e Tokenomics*

Projeto completo de demonstração de um ecossistema blockchain para jogos, com contratos inteligentes Solidity, frontend React com MetaMask e orquestração Docker.

---

## 📋 Visão Geral

DashFun é um ecossistema de jogos descentralizado composto por 4 contratos inteligentes que trabalham em conjunto para criar uma experiência completa de P2C (Play-to-Create/Conquer).

### 🏗️ Arquitetura

┌─────────────────┐      ┌──────────────────┐
│   Frontend      │◄────►│   Hardhat Node   │
│   React + Vite  │      │   (Blockchain)   │
│   MetaMask      │      │   localhost:8545 │
└─────────────────┘      └──────────────────┘
│                         │
└──────────┬──────────────┘
│
┌──────────▼──────────┐
│  Smart Contracts    │
│  (Solidity 0.8.19)  │
└─────────────────────┘


---

## 📜 Contratos Inteligentes

### 1. 🪙 DashToken (ERC-20)
*Endereço:* 0x5FbDB2315678afecb367f032d93F642f64180aa3

Token utilitário do ecossistema DashFun.

*Características:*
- Nome: Dash Token
- Símbolo: DASH
- Supply inicial: 100.000.000 DASH (mintados para o deployer)
- Supply máximo: 1.000.000.000 DASH
- Função mint() para criar novos tokens (respeitando o supply máximo)

*Funções principais:*
solidity
function mint(address to, uint256 amount) external


---

### 2. 🎨 DashFunNFT (ERC-721)
*Endereço:* 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512

Contrato de NFTs para itens do jogo (armas, armaduras, personagens).

*Características:*
- Nome: DashFun Item
- Símbolo: DFIT
- Cada NFT tem metadados customizados:
  - itemType (0=Arma, 1=Armadura, 2=Consumível)
  - rarity (1=Comum, 2=Rara, 3=Lendária)
  - power (poder do item)
- URI do metadata armazenado por token

*Funções principais:*
solidity
function mintItem(address to, string uri, uint8 itemType, uint8 rarity, uint16 power) external returns (uint256)
function getItemDetails(uint256 tokenId) external view returns (uint8, uint8, uint16)


---

### 3. 🎁 GameRewards
*Endereço:* 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0

Sistema de recompensas do jogo. Distribui tokens DASH para jogadores.

*Características:*
- Vinculado ao DashToken
- Pool inicial: 1.000.000 DASH (fornecido no deploy)
- Recompensa por claim: 100 DASH
- Controle anti-spam: 1 claim por endereço

*Funções principais:*
solidity
function claimReward() external
function setRewardAmount(uint256 amount) external onlyOwner


---

### 4. 🎯 P2CGame
*Endereço:* 0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9

Motor principal do jogo Play-to-Create. Gerencia partidas e recompensas.

*Características:*
- Sistema de partidas (matches)
- Entrada em DASH para participar
- Distribuição automática de prêmios
- Histórico de partidas por jogador

*Funções principais:*
solidity
function createMatch(uint256 entryFee) external payable
function joinMatch(uint256 matchId) external payable
function finishMatch(uint256 matchId, address winner) external


---

## 🚀 Como Executar

### 🔧 Pré-requisitos

- Docker e Docker Compose instalados
- OU Node.js 18+ e npm

### 🐳 Opção 1: Docker (RECOMENDADO)

*Subir tudo com 1 comando:*
bash
docker-compose up --build


*Serviços iniciados:*
- hardhat-node: Blockchain local na porta 8545
- frontend: Interface web na porta 3000

*Parar tudo:*
bash
docker-compose down


*Ver logs:*
bash
docker-compose logs -f


---

### 💻 Opção 2: Desenvolvimento Local

#### 1. Instalar dependências dos contratos
bash
cd contracts
npm install


#### 2. Iniciar a blockchain local
bash
npx hardhat node


⚠️ *Deixe este terminal aberto!*

#### 3. Compilar e deployar contratos (em outro terminal)
bash
cd contracts
npx hardhat compile
npx hardhat run scripts/deploy.ts --network localhost


#### 4. Instalar dependências do frontend
bash
cd frontend
npm install


#### 5. Iniciar o frontend
bash
npm run dev


Acesse: http://localhost:3000

---

## 🦊 Configurar MetaMask

### 1. Adicionar Rede Local

| Campo | Valor |
|-------|-------|
| Nome da Rede | DashFun Local |
| URL RPC | http://127.0.0.1:8545 |
| Chain ID | 31337 |
| Símbolo | ETH |

### 2. Importar Conta de Teste

*Chave privada (Conta #0 - 10.000 ETH):*


⚠️ *NUNCA use esta chave em redes reais!*

---

## 📂 Estrutura do Projeto


dashfun-demo/
├── contracts/              # Contratos Solidity
│   ├── contracts/
│   │   ├── DashToken.sol      # Token ERC-20
│   │   ├── DashFunNFT.sol     # NFTs do jogo
│   │   ├── GameRewards.sol    # Sistema de recompensas
│   │   └── P2CGame.sol        # Motor do jogo
│   ├── scripts/
│   │   └── deploy.ts          # Script de deploy
│   ├── hardhat.config.ts
│   └── package.json
│
├── frontend/               # Interface React
│   ├── src/
│   │   ├── contracts/         # ABIs e endereços
│   │   ├── App.tsx            # Componente principal
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── package.json
│   └── vite.config.ts
│
├── docker-compose.yml      # Orquestração Docker
└── README.md               # Esta documentação

---

## 🧪 Contas de Teste (Hardhat)

| # | Endereço | Chave Privada | Saldo |
|---|----------|---------------|-------|
| 0 | 0xf39F...2266 | 0xac09...ff80 | 10.000 ETH |
| 1 | 0x7099...79C8 | 0x59c6...690d | 10.000 ETH |
| 2 | 0x3C44...93BC | 0x5de4...365a | 10.000 ETH |

(20 contas disponíveis no total)

---

## 🛠️ Comandos Úteis

### Contratos
bash
# Compilar
npx hardhat compile

# Testes
npx hardhat test

# Limpar artefatos
npx hardhat clean

# Console interativo
npx hardhat console --network localhost


### Frontend
bash
# Desenvolvimento
npm run dev

# Build de produção
npm run build

# Preview do build
npm run preview


### Docker
bash
# Subir tudo
docker-compose up --build

# Rodar em background
docker-compose up -d

# Parar
docker-compose down

# Ver logs específicos
docker-compose logs frontend
docker-compose logs hardhat-node


---

## 🔐 Segurança

⚠️ *ATENÇÃO:* Este é um projeto de demonstração para desenvolvimento local.

- *NUNCA* use as chaves privadas das contas de teste em redes reais
- *NUNCA* envie ETH real para os endereços listados
- Os contratos não foram auditados para produção
- Use apenas em ambiente de desenvolvimento/teste

---

## 📝 Licença

MIT

---

## 👨‍💻 Desenvolvido por

*Leonardo Poeiras* - Projeto DashFun Demo

Stack: Solidity + Hardhat + React + Vite + TypeScript + Docker + MetaMask
