# Security Checklist & Secrets Hygiene

## Rules
1. Personal MetaMask keys NEVER go into .env, CI, or chat.
2. Deploy wallet is throwaway, faucet-funded, labeled test_wallet in MetaMask.
3. .env is gitignored in every folder (contracts/, backend/).
4. Keys exposed in chat/clipboard/screenshots are considered COMPROMISED: rotate.
5. Validate key format before use: 66 chars with 0x, hex only.
6. Production secrets live in a secrets manager, injected at pipeline runtime.
7. Manual approval gate before any production deploy.
8. Clear clipboard after copying keys (MetaMask warns for a reason).

## Incident Log
| Date | Incident | Action |
|---|---|---|
| 2026-12-22 | Private key pasted in chat and stored in .env with stray char | Key treated as test-only; wallet renamed test_wallet; never to be used on mainnet |
| 2026-12-22 | .env with TELEGRAM_BOT_TOKEN inspected via cat -A | Token rotated plan: regenerate bot token before production |