import re

c = chr(96) * 3

with open("README.md", "r", encoding="utf-8") as f:
    content = f.read()

# Novo diagrama de componentes (sintaxe simplificada)
novo_componentes = f"""### Componentes
{c}mermaid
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
{c}
"""

# Novo diagrama de estados (sintaxe simplificada)
novo_estados = f"""### Estados do usuario
{c}mermaid
stateDiagram-v2
    [*] --> Anonimo
    Anonimo --> Autenticado: POST /auth/telegram
    Autenticado --> Jogando: PLAY
    Jogando --> Autenticado: rolar dado
    Jogando --> NFTGanho: 3 vitorias mint
    NFTGanho --> Autenticado: badge + DM
    Autenticado --> Claim: POST /claim
    Claim --> Autenticado: +100 DASH + DM
{c}
"""

# Substitui o diagrama de componentes
pattern_comp = r'### Componentes\n' + re.escape(c) + r'mermaid\n.*?' + re.escape(c) + r'\n'
content = re.sub(pattern_comp, novo_componentes, content, flags=re.DOTALL)

# Substitui o diagrama de estados
pattern_est = r'### Estados do usuario\n' + re.escape(c) + r'mermaid\n.*?' + re.escape(c) + r'\n'
content = re.sub(pattern_est, novo_estados, content, flags=re.DOTALL)

with open("README.md", "w", encoding="utf-8") as f:
    f.write(content)

print("✅ Diagramas corrigidos no README")
