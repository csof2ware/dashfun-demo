FROM node:18

WORKDIR /app

COPY package.json ./

# Instalar dependências
RUN rm -rf node_modules package-lock.json
RUN npm install --force

COPY . .

RUN chmod -R +x node_modules/.bin

EXPOSE 8545

CMD ["npx", "hardhat", "node", "--hostname", "0.0.0.0"]
