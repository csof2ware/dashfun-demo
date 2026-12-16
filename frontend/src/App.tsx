import { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import { CONTRACT_ADDRESSES } from './contracts/addresses'
import DashToken from './contracts/DashToken.json'
import DashFunNFT from './contracts/DashFunNFT.json'
import GameRewards from './contracts/GameRewards.json'

declare global {
  interface Window {
    ethereum?: any
  }
}

function App() {
  const [account, setAccount] = useState<string>('')
  const [balance, setBalance] = useState<string>('0')
  const [nftCount, setNftCount] = useState<number>(0)
  const [nfts, setNfts] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [txStatus, setTxStatus] = useState('')
  const [recipient, setRecipient] = useState('')
  const [amount, setAmount] = useState('')

  const getProvider = () => new ethers.providers.Web3Provider(window.ethereum)

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert('MetaMask não encontrada!')
      return
    }
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
    setAccount(accounts[0])
  }

  const loadData = async () => {
    if (!account) return
    const provider = getProvider()
    const token = new ethers.Contract(CONTRACT_ADDRESSES.DashToken, DashToken.abi, provider)
    const nft = new ethers.Contract(CONTRACT_ADDRESSES.DashFunNFT, DashFunNFT.abi, provider)

    const bal = await token.balanceOf(account)
    setBalance(ethers.utils.formatEther(bal))

    const count = await nft.balanceOf(account)
    setNftCount(count.toNumber())

    const owned: any[] = []
    for (let i = 0; i < count.toNumber(); i++) {
      const tokenId = await nft.tokenOfOwnerByIndex(account, i)
      const uri = await nft.tokenURI(tokenId)
      owned.push({ id: tokenId.toString(), uri })
    }
    setNfts(owned)
  }

  const mintNFT = async () => {
    setLoading(true)
    setTxStatus('Mintando NFT...')
    try {
      const provider = getProvider()
      const signer = provider.getSigner()
      const nft = new ethers.Contract(CONTRACT_ADDRESSES.DashFunNFT, DashFunNFT.abi, signer)
      const tx = await nft.mintItem(account, 'https://dashfun.io/nft/new', 0, 2, 80)
      setTxStatus('Aguardando confirmação...')
      await tx.wait()
      setTxStatus('✅ NFT Mintado!')
      await loadData()
    } catch (e: any) {
      setTxStatus('❌ Erro: ' + (e.reason || e.message))
    }
    setLoading(false)
  }

  const transferTokens = async () => {
    if (!recipient || !amount) {
      alert('Preencha destinatário e valor!')
      return
    }
    setLoading(true)
    setTxStatus('Transferindo...')
    try {
      const provider = getProvider()
      const signer = provider.getSigner()
      const token = new ethers.Contract(CONTRACT_ADDRESSES.DashToken, DashToken.abi, signer)
      const tx = await token.transfer(recipient, ethers.utils.parseEther(amount))
      setTxStatus('Aguardando confirmação...')
      await tx.wait()
      setTxStatus('✅ Transferido!')
      await loadData()
    } catch (e: any) {
      setTxStatus('❌ Erro: ' + (e.reason || e.message))
    }
    setLoading(false)
  }

  const claimReward = async () => {
    setLoading(true)
    setTxStatus('Reivindicando recompensa...')
    try {
      const provider = getProvider()
      const signer = provider.getSigner()
      const rewards = new ethers.Contract(CONTRACT_ADDRESSES.GameRewards, GameRewards.abi, signer)
      const tx = await rewards.claimReward()
      await tx.wait()
      setTxStatus('✅ Recompensa recebida!')
      await loadData()
    } catch (e: any) {
      setTxStatus('❌ Erro: ' + (e.reason || e.message))
    }
    setLoading(false)
  }

  useEffect(() => {
    if (account) loadData()
  }, [account])

  const containerStyle = { padding: '2rem', fontFamily: 'Arial', maxWidth: '900px', margin: '0 auto', color: '#fff' }
  const cardStyle = { marginTop: '20px', padding: '20px', background: '#2a2a2a', borderRadius: '8px', border: '1px solid #444' }
  const btnStyle = { padding: '10px 20px', fontSize: '14px', background: '#f7931a', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '10px', marginTop: '10px' }
  const inputStyle = { padding: '8px', fontSize: '14px', background: '#1a1a1a', color: '#fff', border: '1px solid #555', borderRadius: '4px', marginRight: '10px', width: '250px' }

  return (
    <div style={containerStyle}>
      <h1>🎮 DashFun Demo</h1>

      {!account ? (
        <button onClick={connectWallet} style={{ ...btnStyle, fontSize: '16px', padding: '15px 30px' }}>
          🔗 Conectar MetaMask
        </button>
      ) : (
        <>
          <div style={cardStyle}>
            <h3>👤 Sua Conta</h3>
            <p><strong>Endereço:</strong> {account}</p>
            <p><strong>Saldo DASH:</strong> {parseFloat(balance).toLocaleString()}</p>
            <p><strong>NFTs:</strong> {nftCount}</p>
          </div>

          <div style={cardStyle}>
            <h3>🎨 Mintar NFT</h3>
            <p>Crie um novo item NFT (tipo: Arma, raridade: Rara, poder: 80)</p>
            <button onClick={mintNFT} disabled={loading} style={btnStyle}>
              {loading ? 'Processando...' : '🎨 Mintar NFT'}
            </button>
          </div>

          <div style={cardStyle}>
            <h3>💸 Transferir DASH</h3>
            <input
              placeholder="Endereço do destinatário (0x...)"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="Quantidade"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              style={{ ...inputStyle, width: '150px' }}
            />
            <button onClick={transferTokens} disabled={loading} style={btnStyle}>
              {loading ? 'Enviando...' : '💸 Transferir'}
            </button>
          </div>

          <div style={cardStyle}>
            <h3>🎁 Reivindicar Recompensa</h3>
            <p>Receba tokens do contrato GameRewards</p>
            <button onClick={claimReward} disabled={loading} style={btnStyle}>
              {loading ? 'Processando...' : '🎁 Claim Reward'}
            </button>
          </div>

          {nfts.length > 0 && (
            <div style={cardStyle}>
              <h3>🖼️ Seus NFTs</h3>
              {nfts.map((nft) => (
                <div key={nft.id} style={{ padding: '10px', background: '#1a1a1a', marginBottom: '10px', borderRadius: '4px' }}>
                  <strong>ID:</strong> {nft.id} | <strong>URI:</strong> {nft.uri}
                </div>
              ))}
            </div>
          )}

          {txStatus && (
            <div style={{ ...cardStyle, background: txStatus.includes('✅') ? '#1a4d1a' : '#4d1a1a' }}>
              <strong>Status:</strong> {txStatus}
            </div>
          )}
        </>
      )}

      <div style={{ marginTop: '30px', padding: '15px', background: '#1a1a1a', borderRadius: '8px' }}>
        <h4>📋 Contratos:</h4>
        <small>DashToken: {CONTRACT_ADDRESSES.DashToken}</small><br/>
        <small>DashFunNFT: {CONTRACT_ADDRESSES.DashFunNFT}</small><br/>
        <small>GameRewards: {CONTRACT_ADDRESSES.GameRewards}</small><br/>
        <small>P2CGame: {CONTRACT_ADDRESSES.P2CGame}</small>
      </div>
    </div>
  )
}

export default App
