#!/bin/bash

echo "🚀 Iniciando DashArcade..."

# 1. Verifica se o .env do backend existe
if [ ! -f backend/.env ]; then
    echo "⚠️  Arquivo backend/.env não encontrado."
    echo "👉 Copie backend/.env.example para backend/.env e coloque seu TELEGRAM_BOT_TOKEN."
    echo "   cp backend/.env.example backend/.env"
    echo "   Edite o arquivo backend/.env"
    exit 1
fi

# 2. Sobe tudo
echo "🐳 Subindo containers (Blockchain + Backend + Frontend)..."
docker-compose up --build -d

echo ""
echo "✅ Tudo no ar!"
echo "🌐 Frontend: http://localhost:3000"
echo "🔌 Backend:  http://localhost:3001"
echo "⛓️  Blockchain: http://localhost:8545"
echo ""
echo "📝 Para ver os logs: docker-compose logs -f"
echo "🛑 Para parar: docker-compose down"
