import React, { useState } from 'react';

const GamePlay: React.FC<{ account: string }> = ({ account }) => {
  const [gameState, setGameState] = useState<'idle' | 'searching' | 'playing' | 'finished'>('idle');

  const createMatch = () => { setGameState('searching'); setTimeout(() => setGameState('playing'), 2000); };
  const commitMove = () => alert('Move committed! (Commit-Reveal)');
  const revealMove = () => { setGameState('finished'); alert('You won 20 DASH tokens!'); };

  const btnStyle = (color: string): React.CSSProperties => ({ padding: '15px 30px', background: color, color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px', margin: '5px' });

  return (
    <div>
      <h2>⚔️ P2C Game - Rock Paper Scissors</h2>
      <p style={{ color: '#666' }}>Fair play-to-compete with commit-reveal mechanism</p>
      <div style={{ marginTop: '30px', padding: '30px', background: '#f5f5f5', borderRadius: '12px', textAlign: 'center' }}>
        {gameState === 'idle' && (<><h3>Ready to Play?</h3><p>Entry fee: 10 DASH tokens</p><button onClick={createMatch} style={btnStyle('#1a237e')}>🎮 Find Match</button></>)}
        {gameState === 'searching' && (<><h3>🔍 Searching for opponent...</h3><div style={{ margin: '20px 0' }}>⏳</div></>)}
        {gameState === 'playing' && (<><h3>Match #1 - Choose your move!</h3><p style={{ fontSize: '14px', color: '#666' }}>Your move is hashed (commit-reveal)</p><div style={{ display: 'flex', gap: '15px', justifyContent: 'center', margin: '20px 0' }}><button onClick={commitMove} style={btnStyle('#f44336')}>🪨 Rock</button><button onClick={commitMove} style={btnStyle('#2196f3')}>📄 Paper</button><button onClick={commitMove} style={btnStyle('#4caf50')}>✂️ Scissors</button></div><button onClick={revealMove} style={btnStyle('#ff9800')}>🔓 Reveal Move</button></>)}
        {gameState === 'finished' && (<><h3>🏆 Victory!</h3><p style={{ fontSize: '18px', color: '#4caf50' }}>You won 20 DASH tokens!</p><button onClick={() => setGameState('idle')} style={btnStyle('#1a237e')}>Play Again</button></>)}
      </div>
      <div style={{ marginTop: '30px', padding: '20px', background: '#e3f2fd', borderRadius: '8px' }}>
        <h4>🔐 How Commit-Reveal Works:</h4>
        <ol style={{ margin: '10px 0', paddingLeft: '20px' }}><li>Player commits hash of their move (hidden)</li><li>Both players commit</li><li>Players reveal their moves</li><li>Smart contract verifies and resolves</li></ol>
      </div>
    </div>
  );
};

export default GamePlay;
