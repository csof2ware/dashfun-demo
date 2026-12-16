import React, { useState, useEffect } from 'react';

const NFTGallery: React.FC<{ account: string }> = ({ account }) => {
  const [nfts, setNfts] = useState<any[]>([]);
  useEffect(() => {
    if (account) {
      setNfts([
        { id: 0, name: 'Dragon Warrior', type: 'Character', rarity: 'Legendary', power: 100, level: 1 },
        { id: 1, name: 'Fire Sword', type: 'Weapon', rarity: 'Epic', power: 75, level: 1 },
        { id: 2, name: 'Steel Armor', type: 'Armor', rarity: 'Rare', power: 50, level: 1 },
      ]);
    }
  }, [account]);

  return (
    <div>
      <h2>🎨 NFT Gallery</h2>
      <p style={{ color: '#666' }}>Cross-game interoperable NFTs (INP Protocol)</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px', marginTop: '20px' }}>
        {nfts.map(nft => (
          <div key={nft.id} style={{ border: '2px solid #e0e0e0', borderRadius: '12px', padding: '20px', background: 'white' }}>
            <div style={{ height: '150px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '8px', marginBottom: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '48px' }}>
              {nft.type === 'Character' ? '🐉' : nft.type === 'Weapon' ? '⚔️' : '🛡️'}
            </div>
            <h3 style={{ margin: '0 0 5px 0' }}>{nft.name}</h3>
            <p style={{ margin: '0 0 10px 0', color: '#666', fontSize: '14px' }}>{nft.type} • {nft.rarity}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
              <div><div style={{ fontSize: '12px', color: '#666' }}>Power</div><div style={{ fontWeight: 'bold' }}>{nft.power}</div></div>
              <div><div style={{ fontSize: '12px', color: '#666' }}>Level</div><div style={{ fontWeight: 'bold' }}>{nft.level}</div></div>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => alert(Leveling up NFT #${nft.id})} style={{ flex: 1, padding: '10px', background: '#4caf50', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>⬆️ Level Up</button>
              <button onClick={() => alert(Staking NFT #${nft.id})} style={{ flex: 1, padding: '10px', background: '#2196f3', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>💎 Stake</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NFTGallery;
