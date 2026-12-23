# Commands by Stack (Living List)

Append every new command used from now until the end of the course.

## Shell / WSL
| Command | Purpose |
|---|---|
| wsl | Enter WSL from PowerShell |
| wsl --shutdown (PowerShell) | Kill all WSL processes cleanly |
| pkill -f "hardhat node" | Kill a stuck local node |
| cat -A file | Show invisible chars (CRLF as ^M, EOL as $) |
| sed -i 's/old/new/' file | In-place replace (used for RPC URL and .env fixes) |
| printf 'K=V\n' > .env | Write clean LF-only env file |
| head -n -2 f > t && mv t f | Remove last 2 lines (fix duplicated closings) |
| tail -5 file | Inspect file ending |
| find . -name "pattern" | Locate files (hardhat.config, README) |
| ls -a | List including .git and dotfiles |
| source ~/.bashrc | Reload shell config after nvm install |

## Node / NVM
| Command | Purpose |
|---|---|
| nvm install 20 / nvm use 20 | Install/switch Node LTS |
| nvm current, node -v, which node | Verify active Node and path |
| npm install --save-dev pkg@ver | Pin dev dependency |
| npm uninstall pkg | Remove obsolete package |
| node --check file.js | Syntax-validate without running |
| node -e "require('dotenv').config(); ..." | Probe env loading |

## Hardhat / Contracts
| Command | Purpose |
|---|---|
| npx hardhat compile | Compile Solidity + typechain |
| npx hardhat --version | Confirm Hardhat major (2 vs 3) |
| npx hardhat node | Local chain on 8545 (dedicated terminal) |
| npx hardhat run scripts/deploy.js --network <net> | Deploy to target chain |
| npx hardhat run scripts/balance.js --network <net> | Check deploy wallet balance |
| npx hardhat test | (Sprint 1.3 - to be used) |
| npx hardhat coverage | (Sprint 4 - to be used) |

## Network Diagnostics
| Command | Purpose |
|---|---|
| curl -sS -m 10 -o /dev/null -w "%{http_code}" URL | Probe RPC liveness |
| nslookup host / getent hosts host | DNS resolution check |

## Git
| Command | Purpose |
|---|---|
| git status --short | Pending changes overview |
| git ls-files \| wc -l | Count tracked files |
| git rev-parse --show-toplevel | Repo root detection |
| git remote -v | Show remotes |
| git add -A | Stage everything not ignored |
| git commit -m "msg" | Snapshot |
| git branch -M main | Rename default branch |
| git push -u origin main --force | Force-sync local to remote (careful) |
| git log --oneline -5 | Recent history |

## Docker (Sprint 3 - append as used)
| Command | Purpose |
|---|---|
| docker compose up --build -d | Build and start stack |
| docker compose ps | Service status |
| docker compose logs -f svc | Follow logs |
| docker compose down -v | Stop and wipe volumes |

## CI/CD (Sprint 2 - append as used)
| Command | Purpose |
|---|---|
| slither . | Static Solidity security analysis |
| sonar-scanner | Push quality gate results |
| jenkins-cli build job | Trigger pipeline (TBD) |

## IaC (Sprint 3 - append as used)
| Command | Purpose |
|---|---|
| terraform init/plan/apply | Provision infrastructure |
| ansible-playbook -i inv site.yml | Configure servers |

---
APPEND NEW COMMANDS BELOW THIS LINE