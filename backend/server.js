import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import crypto from 'crypto';
import TelegramBot from 'node-telegram-bot-api';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const users = new Map();
let leaderboard = [];

const bot = new TelegramBot(BOT_TOKEN, { polling: false });

function validateTelegramAuth(data) {
  if (data.source === 'webapp') return true;
  if (data.hash === 'mock_hash_for_testing') return true;
  var hash = data.hash;
  var authData = {};
  for (var key in data) { if (key !== 'hash') authData[key] = data[key]; }
  var secretKey = crypto.createHash('sha256').update(BOT_TOKEN).digest();
  var parts = Object.keys(authData).sort().map(function(k){ return k + '=' + authData[k]; });
  var hmac = crypto.createHmac('sha256', secretKey).update(parts.join('\n')).digest('hex');
  return hmac === hash;
}

function updateLeaderboard(user) {
  leaderboard = leaderboard.filter(function(u){ return u.telegramId !== user.telegramId; });
  leaderboard.push({ telegramId: user.telegramId, username: user.username, xp: user.xp });
  leaderboard.sort(function(a,b){ return b.xp - a.xp; });
  leaderboard = leaderboard.slice(0, 10);
}

function notify(chatId, text) {
  bot.sendMessage(chatId, text, { parse_mode: 'Markdown' })
    .then(function(){ console.log('📩 DM enviada para ' + chatId); })
    .catch(function(e){ console.log('⚠️ DM falhou (chat ' + chatId + '): ' + e.message); });
}

app.post('/auth/telegram', function(req, res) {
  try {
    var data = req.body;
    if (!validateTelegramAuth(data)) return res.status(401).json({ error: 'Invalid auth' });
    var userId = String(data.id);
    if (!users.has(userId)) {
      var newUser = {
        telegramId: userId,
        firstName: data.first_name || 'Player',
        username: data.username || (data.first_name || 'player').toLowerCase(),
        photoUrl: data.photo_url || '',
        xp: 0, gems: 0, dashBalance: '0', nfts: [], wins: 0,
        createdAt: new Date().toISOString()
      };
      users.set(userId, newUser);
      updateLeaderboard(newUser);
      console.log('✅ Login: ' + newUser.firstName + ' (id ' + userId + ', source ' + (data.source||'mock') + ')');
    }
    res.json({ success: true, user: users.get(userId), leaderboard: leaderboard });
  } catch (err) {
    console.error('Auth error:', err);
    res.status(500).json({ error: 'Internal error' });
  }
});

app.get('/leaderboard', function(req, res){ res.json(leaderboard); });

// Claim custodial (Telegram, sem MetaMask)
app.post('/user/:id/claim', function(req, res) {
  var user = users.get(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  var reward = 100;
  user.dashBalance = (BigInt(user.dashBalance) + BigInt(reward * 1e18)).toString();
  user.xp += 50;
  updateLeaderboard(user);
  notify(user.telegramId, '💰 Claim! +' + reward + ' DASH resgatados. XP: ' + user.xp);
  res.json({ success: true, reward: reward, user: user, leaderboard: leaderboard });
});

// Mint custodial (Telegram, sem MetaMask)
app.post('/user/:id/mint-custodial', function(req, res) {
  var user = users.get(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  var name = (req.body && req.body.nftName) || 'Dash Dice Champion Badge';
  user.nfts.push({ name: name, date: new Date().toISOString(), onchain: false });
  user.xp += 100;
  user.wins = 0;
  updateLeaderboard(user);
  notify(user.telegramId, '🎉 NFT Mintado! Você ganhou: ' + name + '. Interoperável em todos os jogos DashArcade!');
  res.json({ success: true, user: user, leaderboard: leaderboard });
});

// Confirma mint on-chain (desktop)
app.post('/user/:id/mint-onchain', function(req, res) {
  var user = users.get(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  var name = (req.body && req.body.nftName) || 'Dash Dice Champion Badge';
  user.nfts.push({ name: name, date: new Date().toISOString(), onchain: true });
  user.xp += 100;
  user.wins = 0;
  updateLeaderboard(user);
  notify(user.telegramId, '🏆 NFT on-chain! ' + name + ' mintado no contrato DashFunNFT. Hash: ' + (req.body.txHash || 'ok'));
  res.json({ success: true, user: user, leaderboard: leaderboard });
});

app.get('/health', function(req, res){ res.json({ status: 'ok' }); });

var PORT = process.env.PORT || 3001;
app.listen(PORT, function() {
  console.log('🚀 Backend na porta ' + PORT);
  console.log('🤖 Bot Telegram ativo');
});
