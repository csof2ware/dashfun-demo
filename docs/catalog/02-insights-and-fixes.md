# Insights, Observations & Fixes Catalog

Living log of everything we learned: bugs we hit, behaviors that confused us, and insights that came from real incidents.

*Format:* Each entry has a TAG, description, root cause (if applicable), resolution/insight, and stack.

*Tags:*
- [BUG] - Actual error that broke execution
- [CONFUSION] - Behavior that seemed wrong but was expected
- [INSIGHT] - Conceptual discovery worth remembering
- [HACK] - Workaround or temporary fix
- [SECURITY] - Security-related incident or rule

---

## CONFUSION: Identical contract addresses across chains

*Description:* Deployed 4 contracts to Polygon Amoy and Base Sepolia using same wallet. Expected different addresses (different nonces, different chains), but got IDENTICAL addresses on both networks.

*Initial reaction:* "Deploy failed silently on Base Sepolia!"

*Actual behavior:* CORRECT and EXPECTED.

*Root cause:* Contract address = keccak256(rlp([deployer_address, nonce]))[12:]. Same deployer wallet + same nonce sequence (0, 1, 2, 3) = deterministic identical addresses across all EVM chains.

*Insight:* Address determinism comes from sender + nonce, NOT from the chain. This is a feature, not a bug.

*Production plan:* Use CREATE2 with fixed salt to guarantee determinism independent of nonce.

*Stack:* Solidity / EVM / Blockchain

---

## BUG: npm ERESOLVE peer dependency conflicts

*Description:* 

npm error Could not resolve dependency:
peer ethers@"^6.14.0" from @nomicfoundation/hardhat-ethers@3.1.4
~~~

**Root cause:** package.json mixed legacy ethers v5 packages with new toolbox requiring v6.

**Fix:** 
bash
npm uninstall @nomiclabs/hardhat-ethers @nomiclabs/hardhat-waffle ethereum-waffle
npm install --save-dev hardhat@^2.22.0 @nomicfoundation/hardhat-toolbox@^4.0.0 ethers@^6.11.0


**Stack:** npm / Hardhat

---

## CONFUSION: MetaMask private key without 0x prefix

**Description:** Copied private key from MetaMask, pasted into .env, got error:
~~~
Error: Expected valid bigint: 0 < bigint < curve.n


*Initial reaction:* "Key is invalid!"

*Actual behavior:* Key was valid (64 hex chars), just missing the 0x prefix.

*Insight:* The 0x prefix is NOTATION, not value. It signals "hexadecimal follows" but doesn't change the number itself. MetaMask sometimes displays without it.

*Fix:* Normalize to 66 chars with 0x prefix. Tooling accepts both formats.

*Stack:* Ethers / MetaMask / Shell

---

## BUG: Hardhat warning about toolbox version compatibility

*Description:*

Warning: latest version of @nomicfoundation/hardhat-toolbox does not work with Hardhat 2 nor Hardhat 3.
~~~

**Root cause:** Hardhat 3 got installed (requires Node >= 22.13), but project was Hardhat 2.

**Fix:** Pin explicit versions:
json
{
  "hardhat": "^2.22.0",
  "@nomicfoundation/hardhat-toolbox": "^4.0.0"
}


**Stack:** npm / Hardhat / Node

---

## INSIGHT: One private key, every EVM chain

**Description:** Same private key derives the SAME address on all EVM chains (Ethereum, Polygon, Base, Arbitrum, BSC, Avalanche, etc.).

**What changes per chain:**
- Balance (each chain has its own "vault")
- Nonce (transaction counter, independent per chain)
- Gas token (POL on Polygon, ETH on Base)

**What does NOT change:**
- Private key (the number itself)
- Address (derived from the key)

**Exception:** Non-EVM chains (Bitcoin, Solana) use different cryptographic curves, so keys are NOT portable.

**Stack:** Cryptography / Blockchain

---

## HACK: DNS resolution failure for RPC endpoint

**Description:**
~~~
getaddrinfo ENOTFOUND rpc-amoy.polygon.technology
~~~

**Root cause:** Public RPC endpoint DNS died/changed (provider retired hostname).

**Fix:** Switch to alternative provider:
bash
sed -i 's|https://rpc-amoy.polygon.technology|https://polygon-amoy-bor-rpc.publicnode.com|' hardhat.config.ts


**Insight:** Always configure fallback RPC providers per network. Public endpoints are unreliable.

**Stack:** Network / Hardhat

---

## CONFUSION: BaseSepolia deploy returned identical addresses

**Description:** Ran deploy on Base Sepolia, got same 4 addresses as Polygon Amoy.

**Initial reaction:** "Deploy didn't happen! Script read cache!"

**Actual behavior:** Deploy SUCCEEDED. BaseScan confirmed all 4 contracts created with "Success" status.

**Insight:** Same as "Identical contract addresses across chains" entry above. Deterministic CREATE opcode behavior.

**Stack:** Blockchain / Ethers

---

## BUG: Private key with stray character

**Description:** 
~~~
PRIVATE_KEY=s81628d629d56fc3db9751c809f427aa53ddfe0076bdb9bc01fd193aece38c8bc
~~~
Key started with `s` (non-hex character). Got "Expected valid bigint" error.

**Root cause:** When copying from MetaMask, accidentally included "s" from "Show private key" button text.

**Fix:** 
bash
printf 'PRIVATE_KEY=0x81628d629d56fc3db9751c809f427aa53ddfe0076bdb9bc01fd193aece38c8bc\n' > .env


**Security action:** Key treated as COMPROMISED. Wallet renamed `test_wallet`, never to be used on mainnet.

**Stack:** Shell / Security

---

## INSIGHT: Progressive Decentralization pattern

**Description:** Same contracts serve two different onboarding philosophies:
- **Mobile (Telegram):** Custodial UX via OAuth, wallet-free, mass adoption
- **Desktop (React):** Non-custodial via MetaMask, full sovereignty

**Insight:** You don't have to choose one model. Progressive decentralization lets users start with ease and upgrade to sovereignty on demand.

**Stack:** Architecture / UX

---

## INSIGHT: APItization principle

**Description:** Frontend never calls blockchain directly. All interactions flow through REST API layer.

**Benefits:**
- Caching at API level
- Rate limiting
- Consistent error handling
- Swap-able chain providers
- Easier testing

**Insight:** Direct chain calls from frontend = brittle architecture. API gateway = production-grade.

**Stack:** Architecture

---

## BUG: .env not loaded by Hardhat

**Description:** 
~~~
Error: Expected valid bigint: 0 < bigint < curve.n
~~~
Even though .env had PRIVATE_KEY.

**Root cause:** .env lived in `backend/` but Hardhat reads `contracts/.env` (dotenv uses cwd).

**Fix:** Create separate .env files per service:
bash
# contracts/.env
PRIVATE_KEY=0x...

# backend/.env
TELEGRAM_BOT_TOKEN=...
PORT=3001


**Stack:** Node / dotenv / Hardhat

---

## HACK: Terminal unresponsive after long-running process

**Description:** Commands like `ls`, `git status` produced no output. Terminal seemed "dead".

**Root cause:** Foreground process (e.g., `npx hardhat node`) owned stdin, or session hung.

**Fix:** 
bash
Ctrl+C                    # Kill foreground process
# OR
pkill -f "hardhat node"   # Kill from another terminal
# OR
wsl --shutdown            # Kill all WSL processes (from PowerShell)


**Stack:** Shell / WSL

---

## INSIGHT: Nonce is per-chain

**Description:** Same account can have nonce 5 on Polygon and nonce 2 on Base simultaneously.

**Why:** Replay protection and transaction ordering are independent per chain. Each chain maintains its own state.

**Insight:** You can deploy to multiple chains in parallel without nonce conflicts.

**Stack:** Blockchain

---

## INSIGHT: L2 sequencer confirmation

**Description:** BaseScan shows "Confirmed by Sequencer" instead of just "Success".

**Explanation:** On L2s (Base, Arbitrum, Optimism), transactions are:
1. Ordered by the sequencer (fast, ~2 seconds)
2. Posted to L1 (slow, ~10 minutes for finality)

**Insight:** L2 finality has two stages. Sequencer confirmation = usable. L1 posting = irreversible.

**Stack:** Blockchain / L2

---

## SECURITY: Private key exposed in chat

**Description:** Private key was pasted into chat during troubleshooting.

**Action:** 
1. Key treated as COMPROMISED
2. Wallet renamed `test_wallet` in MetaMask
3. Never to be used on mainnet
4. For production: use secrets manager, inject at pipeline runtime

**Rule:** Keys in chat/clipboard/screenshots = considered compromised. Rotate immediately.

**Stack:** Security

---

## BUG: Git not tracking files

**Description:** GitHub repo showed small project, but local disk had all files.

**Root cause:** Files never `git add`-ed (untracked), or working copy had no .git / no remote.

**Fix:**
bash
git status --short        # Check untracked files
git add -A                # Stage everything
git commit -m "sync"
git push


**Stack:** Git

---

## INSIGHT: Hot wallet vs personal wallet

**Description:** Never put personal MetaMask key in .env or CI.

**Best practice:**
1. Generate throwaway deploy wallet: `ethers.Wallet.createRandom()`
2. Fund via faucet (testnet only)
3. Use for deploy only
4. Rotate per environment

**Production:** Keys live in secrets manager (AWS Secrets Manager, Vault), injected at runtime.

**Stack:** Security / DevOps

---

## INSIGHT: Ethers v5 vs v6 breaking changes

**Description:** Mixing v5 and v6 packages causes peer dependency conflicts.

**Breaking changes:**
- `contract.deployed()` → `contract.waitForDeployment()`
- `contract.address` → `await contract.getAddress()`
- `ethers.utils.parseEther` → `ethers.parseEther`

**Fix:** Pin coherent versions. Don't mix `@nomiclabs/*` (v5) with `@nomicfoundation/*` (v6).

**Stack:** Ethers / Hardhat

---

## INSIGHT: Testnets and faucets

**Description:** Testnets replicate mainnet semantics with worthless tokens.

**Faucet behavior:**
- Rate-limited to prevent abuse
- Deploy cost on L2 testnets is tiny but non-zero (~0.001 ETH)
- Keep a funded deploy wallet

**Insight:** Testnets are free but not infinite. Treat them like a shared resource.

**Stack:** Blockchain / DevOps

---

## HACK: Heredoc mangling emojis in TypeScript

**Description:** Pasting heredoc with emojis into terminal broke TypeScript syntax:
~~~
TS1127: Invalid character


*Root cause:* Terminal/shell mangled Unicode characters when writing files.

*Fix:* 
1. Write source files without emojis/backticks
2. Or create files via editor (VS Code, nano)
3. Validate with node --check file.js

*Stack:* Shell / TypeScript

---

## INSIGHT: Deterministic deployment strategies

*Description:* Two ways to get same contract address across chains:

*Method 1: CREATE (default)*
- Address = keccak256(rlp([deployer, nonce]))[12:]
- Same deployer + same nonce sequence = same address
- We observed this live (Polygon Amoy = Base Sepolia)

*Method 2: CREATE2 (production-grade)*
- Address = keccak256(0xff ++ deployer ++ salt ++ bytecodeHash)
- Fixed salt = deterministic address independent of nonce
- Used by Uniswap, Gnosis Safe

*Insight:* CREATE works for simple cases. CREATE2 is robust for complex deployment patterns.

*Stack:* Solidity / EVM

---

APPEND NEW ENTRIES BELOW THIS LINE
## INSIGHT: Slither findings severity levels

Slither reports 4 severity levels:
- *High*: Reentrancy, unchecked transfer, tx.origin → BLOCK deploy
- *Medium*: Missing zero-address check, unchecked return → BLOCK deploy
- *Low*: Missing events, naming → Optional fix
- *Informational*: immutable suggestions, const candidates → Nice to have

We got 46 findings, all Informational. Real vulnerabilities would be < 5.
Rule: --fail-on medium in CI blocks PRs with real risks.