import React from 'react';

interface Props { account: string; onConnect: () => void; balance: string; }

const WalletConnect: React.FC<Props> = ({ account, onConnect, balance }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
    {account ? (
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontSize: '12px', color: '#666' }}>Connected</div>
        <div style={{ fontSize: '14px', fontFamily: 'monospace' }}>{account.slice(0, 6)}...{account.slice(-4)}</div>
        <div style={{ fontSize: '12px', color: '#4caf50' }}>{parseFloat(balance).toFixed(2)} ETH</div>
      </div>
    ) : (
      <button onClick={onConnect} style={{ padding: '12px 24px', background: '#1a237e', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>🔗 Connect Wallet</button>
    )}
  </div>
);

export default WalletConnect;
