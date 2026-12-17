import { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import { CONTRACT_ADDRESSES } from './contracts/addresses'
import GameRewards from './contracts/GameRewards.json'
import DashFunNFT from './contracts/DashFunNFT.json'

declare global { interface Window { ethereum?: any; Telegram?: any; } }

const BACKEND_URL = 'https://23db-186-204-63-190.ngrok-free.app'
const LOCAL_CHAIN_ID = '0x7a69' // 31337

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
  const [account, setAccount] = useState('')
  const [chainOk, setChainOk] = useState(false)

  const hasMetaMask = typeof window !== 'undefined' && !!window.ethereum

  // Conecta a conta (eth_requestAccounts) e garante a rede Localhost
  const connectWallet = async () => {
    if (!window.ethereum) { setTxStatus('❌ MetaMask não instalada'); return false }
    try {
      const accts = await window.ethereum.request({ method: 'eth_requestAccounts' })
      if (accts && accts[0]) setAccount(accts[0])
      const ok = await ensureLocalhost()
      return ok
    } catch (e: any) {
      setTxStatus('❌ Conexão recusada: ' + (e.message || ''))
      return false
    }
  }

  // Verifica a rede; se não for Localhost, troca (ou adiciona)
  const ensureLocalhost = async () => {
    try {
      const cid = await window.ethereum.request({ method: 'eth_chainId' })
      if (cid === LOCAL_CHAIN_ID) { setChainOk(true); return true }
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: LOCAL_CHAIN_ID }]
        })
        setChainOk(true)
        return true
      } catch (swErr: any) {
        if (swErr.code === 4902) {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: LOCAL_CHAIN_ID,
              chainName: 'DashFun Local',
              nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
              rpcUrls: ['http://127.0.0.1:8545']
            }]
          })
          setChainOk(true)
          return true
        }
        setTxStatus('❌ Falha ao trocar rede: ' + (swErr.message || ''))
        setChainOk(false)
        return false
      }
    } catch (e: any) {
      setTxStatus('❌ Erro de rede: ' + (e.message || ''))
      return false
    }
  }

  const handleLogin = async (authData: any) => {
    setLoading(true)
    try {
      const res = await fetch(BACKEND_URL + '/auth/telegram', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(authData)
      })
      const data = await res.json()
      if (data.success) {
        setUser(data.user); setLeaderboard(data.leaderboard); setWins(data.user.wins || 0)
        localStorage.setItem('dasharcade_user', JSON.stringify(data.user))
      }
    } catch (err) { console.error(err) }
    setLoading(false)
  }

  useEffect(() => {
    const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user
    if (tgUser) {
      handleLogin({ id: tgUser.id, first_name: tgUser.first_name, username: tgUser.username || tgUser.first_name, photo_url: tgUser.photo_url || '', source: 'webapp' })
      return
    }
    const saved = localStorage.getItem('dasharcade_user')
    if (saved) { setUser(JSON.parse(saved)); fetch(BACKEND_URL + '/leaderboard').then(r => r.json()).then(setLeaderboard) }
    // Sincroniza conta/rede da MetaMask quando muda
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (a: string[]) => setAccount(a[0] || ''))
      window.ethereum.on('chainChanged', () => { ensureLocalhost() })
    }
  }, [])

  const claimReward = async () => {
    if (!user) return
    if (!hasMetaMask) {
      setLoading(true); setTxStatus('Resgatando (custodial)...')
      try {
        const res = await fetch(BACKEND_URL + '/user/' + user.telegramId + '/claim', { method: 'POST' })
        const data = await res.json()
        if (data.success) { setUser(data.user); setLeaderboard(data.leaderboard); setTxStatus('✅ +100 DASH! Confira o Telegram 📩') }
      } catch (e: any) { setTxStatus('❌ ' + (e.message || 'erro')) }
      setLoading(false); return
    }
    // ON-CHAIN: conecta + garante rede ANTES de transacionar
    const ready = await connectWallet()
    if (!ready) return
    setLoading(true); setTxStatus('Processando on-chain...')
    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum)
      const signer = provider.getSigner()
      const rewards = new ethers.Contract(CONTRACT_ADDRESSES.GameRewards, GameRewards.abi, signer)
      const tx = await rewards.claimReward(); await tx.wait()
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
      setTxStatus('🏆 Mintando NFT (custodial)...')
      try {
        const res = await fetch(BACKEND_URL + '/user/' + user.telegramId + '/mint-custodial', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nftName: name }) })
        const data = await res.json()
        if (data.success) { setUser(data.user); setLeaderboard(data.leaderboard); setTxStatus('🎉 NFT mintado! Confira o Telegram 📩') }
      } catch (e: any) { setTxStatus('❌ ' + (e.reason || e.message)) }
      setWins(0); return
    }
    const ready = await connectWallet()
    if (!ready) return
    setTxStatus('🏆 Mintando NFT on-chain...')
    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum)
      const signer = provider.getSigner()
      const nft = new ethers.Contract(CONTRACT_ADDRESSES.DashFunNFT, DashFunNFT.abi, signer)
      const tx = await nft.mintItem(account, 'https://dasharcade.io/nft/dice-champion', 0, 3, 100)
      await tx.wait()
      const res = await fetch(BACKEND_URL + '/user/' + user.telegramId + '/mint-onchain', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nftName: name, txHash: tx.hash }) })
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
      const newWins = wins + 1; setWins(newWins)
      if (newWins >= 3) { await doMint(newWins) }
      else { setTxStatus('🎉 Vitória! ' + (3 - newWins) + ' para o próximo NFT.'); setUser({ ...user, xp: user.xp + 20, gems: user.gems + 5 }) }
    } else { setDiceResult('lose'); setTxStatus('😢 Tente novamente') }
    setTimeout(() => { setDiceRoll(null); setDiceResult(null) }, 1500)
  }

  if (!user) {
    return (
      <div className="app"><div className="screen login">
        <div className="logo">🚀</div>
        <h1 className="title">DashArcade</h1>
        <p className="subtitle">Sign In to unlock the Dash of Fun</p>
        <button className="btn btn-cyan" onClick={() => handleLogin({ id: '123456789', first_name: 'Python', username: 'python', auth_date: Math.floor(Date.now()/1000), hash: 'mock_hash_for_testing' })}>🎮 Entrar como Python (Demo)</button>
        {loading && <p className="status">Carregando...</p>}
      </div></div>
    )
  }

  if (currentGame === 'dice') {
    return (
      <div className="app"><div className="screen">
        <button className="btn btn-ghost" onClick={() => setCurrentGame(null)}>← Voltar</button>
        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <h2 className="title" style={{ fontSize: 26 }}>🎲 Dash Dice</h2>
          <div className="dice">{diceRoll ? ['⚀','⚁','⚂','⚃','⚄','⚅'][diceRoll-1] : '🎲'}</div>
          <div className="wins">Vitórias para NFT: {wins}/3</div>
          {diceResult && <div className={'result ' + (diceResult === 'win' ? 'win' : 'lose')}>{diceResult === 'win' ? 'Ganhou!' : 'Perdeu'}</div>}
          <button className="btn btn-magenta" onClick={playDice} disabled={diceRoll !== null}>{diceRoll ? 'Rolando...' : '🎲 Rolar Dado'}</button>
          {txStatus && <p className="status">{txStatus}</p>}
        </div>
      </div></div>
    )
  }

  return (
    <div className="app"><div className="screen">
      <div className="header">
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div className="avatar">{user.firstName[0]}</div>
          <div className="profile"><b>{user.firstName}</b><small>@{user.username}</small></div>
        </div>
        <div className="stats">
          <div className="stat"><b className="xp">⭐ {user.xp}</b><small>XP</small></div>
          <div className="stat"><b className="gem">💎 {user.gems}</b><small>GEMS</small></div>
        </div>
      </div>

      {/* Banner de wallet/rede */}
      <div className="panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ fontSize: 12 }}>
          {account
            ? <span>👛 {account.slice(0,6)}...{account.slice(-4)} <span style={{ color: chainOk ? 'var(--green)' : 'var(--amber)' }}>{chainOk ? '· Localhost ✓' : '· rede errada'}</span></span>
            : <span style={{ color: 'var(--muted)' }}>👛 Wallet não conectada</span>}
        </div>
        {!account
          ? <button className="btn btn-cyan" style={{ padding: '6px 14px', fontSize: 12 }} onClick={connectWallet}>🦊 Conectar MetaMask</button>
          : !chainOk && <button className="btn btn-amber" style={{ padding: '6px 14px', fontSize: 12 }} onClick={ensureLocalhost}>Trocar p/ Localhost</button>}
      </div>

      <div className="panel">
        <h3>🏆 TOP PLAYERS (PVP)</h3>
        {leaderboard.slice(0, 5).map((p, i) => (
          <div key={p.telegramId} className="lb-row"><span>#{i+1} @{p.username}</span><span>{p.xp} XP</span></div>
        ))}
      </div>

      {user.nfts && user.nfts.length > 0 && (
        <div className="panel">
          <h3>🖼️ MEUS NFTs (INTEROPERÁVEIS)</h3>
          {user.nfts.map((n: any, i: number) => (
            <div key={i} className="badge"><span className="bi">🏅</span><div><b>{n.name}</b><small>{n.onchain ? 'on-chain' : 'custodial'}</small></div></div>
          ))}
        </div>
      )}

      <div className="panel">
        <h3>🎮 GAMES</h3>
        <div className="grid">
          {GAMES.map(g => (
            <div key={g.id} className={'game ' + (g.playable ? 'live' : '')} onClick={() => g.playable && setCurrentGame(g.id)}>
              <div className="ico">{g.image}</div><b>{g.name}</b><small>{g.category}</small>
              {g.playable ? <button className="btn btn-cyan" style={{ padding: '6px 14px', fontSize: 12 }}>PLAY</button> : <small>Coming Soon</small>}
            </div>
          ))}
        </div>
      </div>

      <div className="panel" style={{ textAlign: 'center' }}>
        <button className="btn btn-green" onClick={claimReward} disabled={loading}>💰 Claim 100 DASH</button>
        {txStatus && <p className="status">{txStatus}</p>}
      </div>

      <div className="footer">
        {['🎁','🎮','🤖','👥','🏆','💼'].map((ic, i) => <span key={i} className={i === 1 ? 'on' : ''}>{ic}</span>)}
      </div>
    </div></div>
  )
}
export default App
