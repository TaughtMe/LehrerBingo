import React, { useState, useEffect, useCallback } from 'react';
import { AppStatus, BingoItem } from './types';
import { getRandomItems, DEFAULT_BINGO_TERMS } from './constants';
import BingoCard from './components/BingoCard';
import Confetti from './components/Confetti';
import { broadcastWin, checkForRemoteWinner, resetGameRoom } from './services/gameService';
import { generateCustomBingoTerms } from './services/geminiService';

// Winning combinations (indices of 3x3 grid)
const WIN_PATTERNS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
  [0, 4, 8], [2, 4, 6]             // Diagonals
];

const App: React.FC = () => {
  // UI State
  const [status, setStatus] = useState<AppStatus>(AppStatus.LOBBY);
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [customTopic, setCustomTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Game State
  const [items, setItems] = useState<BingoItem[]>([]);
  const [markedIds, setMarkedIds] = useState<string[]>([]);
  const [winnerName, setWinnerName] = useState<string | null>(null);

  // Poll for remote winner
  useEffect(() => {
    if (status !== AppStatus.PLAYING) return;

    const checkWinner = () => {
      const remoteWinner = checkForRemoteWinner(roomCode);
      if (remoteWinner) {
        setWinnerName(remoteWinner);
        setStatus(AppStatus.GAME_OVER);
      }
    };

    // Check immediately and then every 2 seconds
    checkWinner();
    const interval = setInterval(checkWinner, 2000);
    
    // Also listen for storage events (cross-tab sync)
    const handleStorage = (e: StorageEvent) => {
        if (e.key && e.key.includes(roomCode)) checkWinner();
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorage);
    };
  }, [status, roomCode]);

  const generateRoomCode = () => {
    setRoomCode(Math.random().toString(36).substring(2, 6).toUpperCase());
  };

  const handleStartGame = async () => {
    if (!playerName.trim()) return alert("Bitte Namen eingeben!");
    if (!roomCode.trim()) return alert("Bitte Raumcode eingeben oder generieren!");

    // Check if we want custom AI terms
    let terms = DEFAULT_BINGO_TERMS;
    if (customTopic.trim()) {
      setIsGenerating(true);
      try {
        terms = await generateCustomBingoTerms(customTopic);
      } catch (e) {
        console.error("AI Gen Failed", e);
      } finally {
        setIsGenerating(false);
      }
    }

    // Reset winner state for this room logic locally
    resetGameRoom(roomCode);
    
    // Generate my personal card
    const myItems = getRandomItems(9, terms);
    setItems(myItems);
    setMarkedIds([]);
    setWinnerName(null);
    setStatus(AppStatus.PLAYING);
  };

  const handleToggle = useCallback((id: string) => {
    setMarkedIds(prev => {
      const newMarked = prev.includes(id) 
        ? prev.filter(m => m !== id) 
        : [...prev, id];
      
      // Check win condition immediately after update
      // We need to pass the *new* array to check function
      checkWinCondition(newMarked);
      return newMarked;
    });
  }, [items]); // Dependencies: items doesn't change during game usually

  const checkWinCondition = (currentMarked: string[]) => {
    const markedIndices = items
      .map((item, index) => currentMarked.includes(item.id) ? index : -1)
      .filter(index => index !== -1);

    const hasWon = WIN_PATTERNS.some(pattern => 
      pattern.every(index => markedIndices.includes(index))
    );

    if (hasWon) {
      // Trigger win
      broadcastWin(roomCode, playerName);
      setWinnerName(playerName);
      setStatus(AppStatus.GAME_OVER);
    }
  };

  const handleRestart = () => {
    setStatus(AppStatus.LOBBY);
    setWinnerName(null);
    setMarkedIds([]);
    setItems([]);
  };

  // --- RENDERERS ---

  if (status === AppStatus.LOBBY) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-50">
        <div className="w-full max-w-md bg-white p-6 rounded-2xl shadow-xl border border-slate-200">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-extrabold text-indigo-600 tracking-tight hand-font mb-2">LehrerBingo</h1>
            <p className="text-slate-500">Mache die Konferenz unvergesslich!</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Dein Name</label>
              <input 
                type="text" 
                value={playerName}
                onChange={e => setPlayerName(e.target.value)}
                className="w-full p-3 border border-slate-300 rounded-lg bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none transition text-slate-900"
                placeholder="Herr Müller"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Raum Code</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={roomCode}
                  onChange={e => setRoomCode(e.target.value.toUpperCase().replace(/\s/g, ''))}
                  placeholder="CODE EINGEBEN"
                  className="flex-1 p-3 border border-slate-300 rounded-lg bg-slate-50 font-mono text-center tracking-widest uppercase focus:ring-2 focus:ring-indigo-500 outline-none placeholder:text-slate-400 placeholder:text-sm text-slate-900"
                />
                <button 
                  onClick={generateRoomCode}
                  className="px-4 py-2 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-lg hover:bg-indigo-100 font-medium transition flex items-center justify-center min-w-[3.5rem]"
                  title="Zufälligen Code generieren"
                  type="button"
                >
                  <span className="text-2xl leading-none">🎲</span>
                </button>
              </div>
              <p className="text-xs text-slate-400 mt-2 text-center">
                Gib den Code eines Kollegen ein oder klicke den Würfel für einen neuen Raum.
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100">
               <label className="block text-sm font-medium text-slate-700 mb-1">
                 Optional: Spezielles Thema (KI generiert)
                 <span className="ml-2 text-xs text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-full">Gemini</span>
               </label>
               <input 
                 type="text"
                 value={customTopic}
                 onChange={e => setCustomTopic(e.target.value)}
                 placeholder="z.B. Elternabend, Wandertag..."
                 className="w-full p-3 border border-slate-300 rounded-lg bg-slate-50 focus:ring-2 focus:ring-purple-500 outline-none text-sm text-slate-900"
               />
            </div>

            <button 
              onClick={handleStartGame}
              disabled={isGenerating || !playerName || !roomCode}
              className={`w-full py-4 rounded-xl font-bold text-lg text-white shadow-lg transition transform active:scale-95 mt-2
                ${(isGenerating || !playerName || !roomCode) ? 'bg-slate-300 cursor-not-allowed' : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700'}
              `}
            >
              {isGenerating ? 'Generiere Karten...' : 'Los geht\'s!'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-sm p-4 flex justify-between items-center sticky top-0 z-10">
        <div className="flex flex-col">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Raum</span>
          <span className="font-mono font-bold text-indigo-600">{roomCode}</span>
        </div>
        <h1 className="text-xl font-bold text-slate-800 hand-font hidden sm:block">LehrerBingo</h1>
        <div className="flex flex-col items-end">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Spieler</span>
          <span className="font-bold text-slate-700">{playerName}</span>
        </div>
      </div>

      {/* Game Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 relative">
        {status === AppStatus.GAME_OVER && <Confetti />}
        
        <div className="mb-6 text-center w-full max-w-md">
            {status === AppStatus.PLAYING ? (
                 <p className="text-slate-600 animate-pulse font-medium">Höre gut zu und markiere die Felder!</p>
            ) : (
                <div className="bg-white p-6 rounded-xl shadow-2xl border-4 border-yellow-400 transform scale-110 transition-all mx-4">
                    <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 to-red-500 mb-2">
                        BINGO!
                    </h2>
                    <p className="text-xl font-bold text-slate-800 mb-4">
                        {winnerName === playerName ? "Du hast gewonnen!" : `${winnerName} hat gewonnen!`}
                    </p>
                    <div className="w-16 h-1 bg-slate-100 mx-auto mb-4 rounded-full"></div>
                    <button 
                        onClick={handleRestart}
                        className="w-full px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg hover:shadow-indigo-200"
                    >
                        Zurück zur Lobby
                    </button>
                </div>
            )}
        </div>

        <BingoCard 
          items={items} 
          markedIds={markedIds} 
          onToggle={handleToggle}
          disabled={status === AppStatus.GAME_OVER}
        />
        
      </div>
    </div>
  );
};

export default App;