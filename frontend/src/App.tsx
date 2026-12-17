import { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import { CONTRACT_ADDRESSES } from './contracts/addresses'
import GameRewards from './contracts/GameRewards.json'
import DashFunNFT from './contracts/DashFunNFT.json'

declare global { interface Window { ethereum?: any; Telegram?: any; } }

const BACKEND_URL = 'https://23db-186-204-63-190.ngrok-free.app'

const GAMES = [
  { id: 'dice', name: 'Dash Dice', image: '🎲', category: 'Strategy', playable: true },
  { id: 'bass', name: 'Bass Tournament', image: '🎣', category: 'Tournament', playable: false },
  { id: 'abyss', name: 'Abyss Fishing', image: '🐟', category: 'Idle', playable: false },
]

function App() {
  const [user, setUser] = useState<any>(null)
  const [leaderboard, setLeaderboard] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [txStatus, setTxStatus] = useState('')
  const [currentGame, setCurrentGame] = useState<string | null>(null)
  const [diceRoll, setDiceRoll] = useState<number | null>(null)
  const [diceResult, setDiceResult] = useState<'win' | 'lose' | null>(null)
  const [wins, setWins] = useState(0)

  const hasMetaMask = typeof window !== 'undefined' && !!window.ethereum
  const inTelegram = typeof window !== 'undefined' && !!window.Telegram?.WebApp

  const handleLogin = async (authData: any) => {
    setLoading(true)
    try {
      const res = await fetch(BACKEND_URL + '/auth/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authData)
      })
      const data = await res.json()
      if (data.success) {
        setUser(data.user)
        setLeaderboard(data.leaderboard)
        setWins(data.user.wins || 0)
        localStorage.setItem('dasharcade_user', JSON.stringify(data.user))
      }
    } catch (err) { console.error(err) }
    setLoading(false)
  }

  // Login automático quando dentro do Telegram (usa ID real do WebApp)
  useEffect(() => {
    const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user
    if (tgUser) {
      handleLogin({
        id: tgUser.id,
        first_name: tgUser.first_name,
        username: tgUser.username || tgUser.first_name,
        photo_url: tgUser.photo_url || '',
        source: 'webapp'
      })
      return
    }
    const saved = localStorage.getItem('dasharcade_user')
    if (saved) {
      setUser(JSON.parse(saved))
      fetch(BACKEND_URL + '/leaderboard').then(r => r.json()).then(setLeaderboard)
    }
  }, [])

  const claimReward = async () => {
    if (!user) return
    if (!hasMetaMask) {
      // Wallet-free: claim custodial via backend + DM do bot
      setLoading(true); setTxStatus('Resgatando (custodial)...')
      try {
        const res = await fetch(BACKEND_URL + '/user/' + user.telegramId + '/claim', { method: 'POST' })
        const data = await res.json()
        if (data.success) { setUser(data.user); setLeaderboard(data.leaderboard); setTxStatus('✅ +100 DASH! Confira o Telegram 📩') }
      } catch (e: any) { setTxStatus('❌ ' + (e.message || 'erro')) }
      setLoading(false); return
    }
    setLoading(true); setTxStatus('Processando on-chain...')
    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum)
      const signer = provider.getSigner()
      const rewards = new ethers.Contract(CONTRACT_ADDRESSES.GameRewards, GameRewards.abi, signer)
      const tx = await rewards.claimReward()
      await tx.wait()
      setTxStatus('✅ 100 DASH on-chain!')
      const res = await fetch(BACKEND_URL + '/user/' + user.telegramId + '/claim', { method: 'POST' })
      const data = await res.json()
      if (data.success) { setUser(data.user); setLeaderboard(data.leaderboard) }
    } catch (e: any) { setTxStatus('❌ ' + (e.reason || e.message)) }
    setLoading(false)
  }

  const doMint = async (nextWins: number) => {
    if (nextWins < 3) return
    const name = 'Dash Dice Champion Badge'
    if (!hasMetaMask) {
      // Custodial mint (Telegram)
      setTxStatus('🏆 Mintando NFT (custodial)...')
      try {
        const res = await fetch(BACKEND_URL + '/user/' + user.telegramId + '/mint-custodial', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nftName: name })
        })
        const data = await res.json()
        if (data.success) { setUser(data.user); setLeaderboard(data.leaderboard); setTxStatus('🎉 NFT mintado! Confira o Telegram 📩') }
      } catch (e: any) { setTxStatus('❌ ' + (e.reason || e.message)) }
      setWins(0)
      return
    }
    // On-chain mint (desktop)
    setTxStatus('🏆 Mintando NFT on-chain...')
    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum)
      const signer = provider.getSigner()
      const nft = new ethers.Contract(CONTRACT_ADDRESSES.DashFunNFT, DashFunNFT.abi, signer)
      const tx = await nft.mintItem(user.telegramId, 'https://dasharcade.io/nft/dice-champion', 0, 3, 100)
      await tx.wait()
      const res = await fetch(BACKEND_URL + '/user/' + user.telegramId + '/mint-onchain', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nftName: name, txHash: tx.hash })
      })
      const data = await res.json()
      if (data.success) { setUser(data.user); setLeaderboard(data.leaderboard); setTxStatus('🎉 NFT on-chain!') }
    } catch (e: any) { setTxStatus('❌ mint: ' + (e.reason || e.message)) }
    setWins(0)
  }

  const playDice = async () => {
    const roll = Math.floor(Math.random() * 6) + 1
    setDiceRoll(roll)
    if (roll >= 4) {
      setDiceResult('win')
      const newWins = wins + 1
      setWins(newWins)
      if (newWins >= 3) {
        await doMint(newWins)
      } else {
        setTxStatus('🎉 Vitória! ' + (3 - newWins) + ' para o próximo NFT.')
        setUser({ ...user, xp: user.xp + 20, gems: user.gems + 5 })
      }
    } else {
      setDiceResult('lose')
      setTxStatus('😢 Tente novamente')
    }
    setTimeout(() => { setDiceRoll(null); setDiceResult(null) }, 1500)
  }

  if (!user) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0a2540 0%, #1a4d7a 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white', fontFamily: 'Arial' }}>
        <div style={{ fontSize: '80px' }}>🚀</div>
        <h1>DashArcade</h1>
        <button onClick={() => handleLogin({ id: '123456789', first_name: 'Python', username: 'python', auth_date: Math.floor(Date.now()/1000), hash: 'mock_hash_for_testing' })} style={{ padding: '15px 40px', fontSize: '16px', background: '#ff6b35', color: 'white', border: 'none', borderRadius: '25px', cursor: 'pointer' }}>
          🎮 Entrar como Python (Demo)
        </button>
      </div>
    )
  }

  if (currentGame === 'dice') {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0a2540 0%, #1a4d7a 100%)', color: 'white', fontFamily: 'Arial', padding: '20px' }}>
        <button onClick={() => setCurrentGame(null)} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', padding: '10px 20px', borderRadius: '20px', cursor: 'pointer' }}>← Voltar</button>
        <div style={{ textAlign: 'center', marginTop: '50px' }}>
          <h2>🎲 Dash Dice</h2>
          <div style={{ fontSize: '100px' }}>{diceRoll ? ['⚀','⚁','⚂','⚃','⚄','⚅'][diceRoll-1] : '🎲'}</div>
          <div style={{ marginBottom: '20px' }}>Vitórias para NFT: {wins}/3</div>
          {diceResult && <div style={{ color: diceResult === 'win' ? '#4ade80' : '#ef4444', fontSize: '20px' }}>{diceResult === 'win' ? 'Ganhou!' : 'Perdeu'}</div>}
          <button onClick={playDice} disabled={diceRoll !== null} style={{ padding: '20px 60px', fontSize: '20px', background: '#ff6b35', color: 'white', border: 'none', borderRadius: '30px', cursor: 'pointer' }}>
            {diceRoll ? 'Rolando...' : '🎲 Rolar Dado'}
          </button>
          {txStatus && <p style={{ marginTop: '20px' }}>{txStatus}</p>}
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0a2540 0%, #1a4d7a 100%)', color: 'white', fontFamily: 'Arial', paddingBottom: '80px' }}>
      <div style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <div><b>{user.firstName}</b><br/><small>@{user.username}</small></div>
        <div style={{ textAlign: 'right' }}>⭐ {user.xp} XP<br/>💎 {user.gems}</div>
      </div>
      <div style={{ margin: '20px', padding: '15px', background: 'rgba(255,255,255,0.05)', borderRadius: '15px' }}>
        <h3>🏆 Top Players (PVP Ranking)</h3>
        {leaderboard.slice(0, 5).map((p, i) => (
          <div key={p.telegramId} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <span>#{i+1} @{p.username}</span><span>{p.xp} XP</span>
          </div>
        ))}
      </div>
      {user.nfts && user.nfts.length > 0 && (
        <div style={{ margin: '20px', padding: '15px', background: 'rgba(255,255,255,0.05)', borderRadius: '15px' }}>
          <h3>🖼️ Meus NFTs (Interoperáveis)</h3>
          <div style={{ display: 'flex', gap: '10px', overflowX: 'auto' }}>
            {user.nfts.map((n: any, i: number) => (
              <div key={i} style={{ minWidth: '110px', padding: '10px', background: '#ff6b35', borderRadius: '10px', textAlign: 'center' }}>
                <div style={{ fontSize: '30px' }}>🏅</div>
                <small>{n.name}</small><br/>
                <small style={{ opacity: 0.8 }}>{n.onchain ? 'on-chain' : 'custodial'}</small>
              </div>
            ))}
          </div>
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', padding: '0 20px' }}>
        {GAMES.map(g => (
          <div key={g.id} style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '15px', padding: '15px', textAlign: 'center', opacity: g.playable ? 1 : 0.5 }}>
            <div style={{ fontSize: '40px' }}>{g.image}</div>
            <b>{g.name}</b><br/>
            {g.playable ? <button onClick={() => setCurrentGame(g.id)} style={{ marginTop: '10px', padding: '5px 15px', background: '#ff6b35', border: 'none', borderRadius: '15px', color: 'white', cursor: 'pointer' }}>PLAY</button> : <small>Coming Soon</small>}
          </div>
        ))}
      </div>
      <div style={{ margin: '30px 20px', padding: '20px', background: 'rgba(255,255,255,0.1)', borderRadius: '15px', textAlign: 'center' }}>
        <button onClick={claimReward} disabled={loading} style={{ padding: '15px 40px', background: '#4ade80', color: 'white', border: 'none', borderRadius: '25px', fontSize: '16px', cursor: 'pointer' }}>
          💰 Claim 100 DASH
        </button>
        {txStatus && <p style={{ marginTop: '10px' }}>{txStatus}</p>}
      </div>
    </div>
  )
}
export default App
