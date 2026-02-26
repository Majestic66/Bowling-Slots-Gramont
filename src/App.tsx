/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Coins, RotateCcw, Sparkles, Gift, Candy, IceCream } from 'lucide-react';
import confetti from 'canvas-confetti';

// --- Types & Constants ---

enum SymbolType {
  STRIKE = 'STRIKE',
  BOULE = 'BOULE',
  QUILLE = 'QUILLE',
}

interface SymbolConfig {
  type: SymbolType;
  label: string;
  color: string;
  icon: React.ReactNode;
  prize: string;
}

const SYMBOLS: Record<SymbolType, SymbolConfig> = {
  [SymbolType.STRIKE]: {
    type: SymbolType.STRIKE,
    label: 'STRIKE',
    color: 'text-red-500',
    icon: <Sparkles className="w-12 h-12" />,
    prize: 'Pochette surprise',
  },
  [SymbolType.BOULE]: {
    type: SymbolType.BOULE,
    label: 'BOULE',
    color: 'text-blue-500',
    icon: <div className="w-12 h-12 rounded-full bg-radial from-blue-400 to-blue-800 shadow-inner flex items-center justify-center">
      <div className="flex gap-1">
        <div className="w-1.5 h-1.5 rounded-full bg-white/30" />
        <div className="w-1.5 h-1.5 rounded-full bg-white/30" />
        <div className="w-1.5 h-1.5 rounded-full bg-white/30" />
      </div>
    </div>,
    prize: 'Assiette de bonbons',
  },
  [SymbolType.QUILLE]: {
    type: SymbolType.QUILLE,
    label: 'QUILLE',
    color: 'text-slate-200',
    icon: <div className="relative w-8 h-16 bg-white rounded-full border-2 border-slate-300 flex flex-col items-center overflow-hidden">
      <div className="w-full h-2 bg-red-600 mt-2" />
      <div className="w-full h-1 bg-red-600 mt-1" />
    </div>,
    prize: 'Barbe à papa',
  },
};

const SYMBOL_LIST = Object.values(SYMBOLS);

// --- Components ---

const Reel = ({ spinning, result, delay }: { spinning: boolean; result: SymbolType; delay: number; key?: React.Key }) => {
  return (
    <div className="relative w-[22vw] xs:w-20 sm:w-24 md:w-32 h-[8vh] xs:h-20 sm:h-28 md:h-36 bg-zinc-950 border-2 sm:border-4 border-amber-500 rounded-xl sm:rounded-2xl overflow-hidden shadow-[inset_0_0_30px_rgba(0,0,0,1)] neon-glow-gold">
      <div className="absolute inset-0 pointer-events-none z-10 bg-gradient-to-b from-black/80 via-transparent to-black/80" />
      
      <motion.div
        className="flex flex-col items-center"
        initial={{ y: 0 }}
        animate={spinning ? {
          y: [-2000, 0],
        } : {
          y: 0,
        }}
        transition={spinning ? {
          duration: 0.5,
          repeat: Infinity,
          ease: "linear",
        } : {
          type: "spring",
          stiffness: 120,
          damping: 12
        }}
      >
        {/* If not spinning, show the result symbol centered */}
        {!spinning ? (
          <div className="h-[8vh] xs:h-20 sm:h-28 md:h-36 flex items-center justify-center">
            <div className="flex flex-col items-center gap-0.5 sm:gap-1">
              <div className="scale-[0.2] xs:scale-40 sm:scale-60 md:scale-90">
                {SYMBOLS[result].icon}
              </div>
              <span className={`font-black text-[4px] xs:text-[8px] sm:text-xs md:text-base tracking-tighter ${SYMBOLS[result].color}`}>
                {SYMBOLS[result].label}
              </span>
            </div>
          </div>
        ) : (
          // While spinning, show a long list of random symbols to simulate motion
          Array.from({ length: 15 }).map((_, i) => {
            const randomSym = SYMBOL_LIST[i % SYMBOL_LIST.length];
            return (
              <div key={i} className="h-[8vh] xs:h-20 sm:h-28 md:h-36 flex items-center justify-center shrink-0 opacity-40 blur-[1px]">
                <div className="flex flex-col items-center gap-0.5 sm:gap-1">
                  <div className="scale-[0.2] xs:scale-40 sm:scale-60 md:scale-90">
                    {randomSym.icon}
                  </div>
                  <span className={`font-black text-[4px] xs:text-[8px] sm:text-xs md:text-base tracking-tighter ${randomSym.color}`}>
                    {randomSym.label}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </motion.div>
    </div>
  );
};

export default function App() {
  const [balance, setBalance] = useState(100);
  const [spinningReels, setSpinningReels] = useState([false, false, false]);
  const [reels, setReels] = useState<SymbolType[]>([SymbolType.QUILLE, SymbolType.BOULE, SymbolType.STRIKE]);
  const [win, setWin] = useState<{ prize: string; type: SymbolType } | null>(null);
  const [history, setHistory] = useState<string[]>([]);

  useEffect(() => {
    let interval: any;
    if (win) {
      interval = setInterval(() => {
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#ff0000', '#ffffff', '#ffd700', '#9333ea', '#10b981', '#f59e0b']
        });
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#ff0000', '#ffffff', '#ffd700', '#9333ea', '#10b981', '#f59e0b']
        });
      }, 750);
    }
    return () => clearInterval(interval);
  }, [win]);

  const spin = useCallback(() => {
    if (spinningReels.some(s => s) || balance < 10) return;

    setWin(null);
    setBalance(prev => prev - 10);
    setSpinningReels([true, true, true]);

    // RNG logic: 25% chance to win
    const isWin = Math.random() < 0.25;
    let newReels: SymbolType[];

    if (isWin) {
      // Pick one symbol for all reels
      const winningSymbol = SYMBOL_LIST[Math.floor(Math.random() * SYMBOL_LIST.length)].type;
      newReels = [winningSymbol, winningSymbol, winningSymbol];
    } else {
      // Generate random reels but ensure they are NOT all the same
      do {
        newReels = [
          SYMBOL_LIST[Math.floor(Math.random() * SYMBOL_LIST.length)].type,
          SYMBOL_LIST[Math.floor(Math.random() * SYMBOL_LIST.length)].type,
          SYMBOL_LIST[Math.floor(Math.random() * SYMBOL_LIST.length)].type,
        ];
      } while (newReels[0] === newReels[1] && newReels[1] === newReels[2]);
    }

    // Stop reels one by one
    [0, 1, 2].forEach((i) => {
      setTimeout(() => {
        setReels(prev => {
          const next = [...prev];
          next[i] = newReels[i];
          return next;
        });
        setSpinningReels(prev => {
          const next = [...prev];
          next[i] = false;
          return next;
        });

        // If it's the last reel, check for win
        if (i === 2) {
          if (newReels[0] === newReels[1] && newReels[1] === newReels[2]) {
            const winningType = newReels[0];
            const prize = SYMBOLS[winningType].prize;
            setWin({ prize, type: winningType });
            setBalance(prev => prev + 100);
            setHistory(prev => [`GAGNÉ : ${prize}!`, ...prev].slice(0, 5));
            
            confetti({
              particleCount: 150,
              spread: 70,
              origin: { y: 0.6 },
              colors: ['#ff0000', '#ffffff', '#ffd700', '#9333ea', '#10b981', '#f59e0b']
            });
          } else {
            setHistory(prev => ["Perdu...", ...prev].slice(0, 5));
          }
        }
      }, 1500 + i * 600);
    });
  }, [spinningReels, balance]);

  return (
    <div className="h-screen circus-stripes text-white font-sans selection:bg-red-500/30 overflow-hidden flex flex-col">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-30">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-amber-500 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 -right-24 w-80 h-80 bg-red-600 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 left-1/4 w-64 h-64 bg-amber-400 rounded-full blur-[100px]" />
        <div className="absolute top-1/4 right-1/4 w-72 h-72 bg-red-500 rounded-full blur-[100px]" />
      </div>

      <main className="relative z-10 max-w-4xl mx-auto px-2 sm:px-6 py-2 sm:py-4 flex flex-col items-center justify-center flex-1 w-full min-h-0">
        
        {/* Header */}
        <header className="text-center mb-1 sm:mb-4 shrink-0">
          <motion.h1 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-xl xs:text-3xl sm:text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none neon-text-white drop-shadow-[0_5px_15px_rgba(0,0,0,0.5)]"
          >
            Bowling Slots <br />
            <span className="text-amber-400 neon-text-purple">Gramont</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-0.5 sm:mt-1 text-amber-200 font-mono tracking-widest uppercase text-[6px] sm:text-[10px] font-bold"
          >
            Animé par <span className="text-white font-bold neon-text-white">Carlos</span>
          </motion.p>
        </header>

        {/* Machine Container */}
        <div className="w-full bg-red-900/40 backdrop-blur-xl border-4 border-amber-500 rounded-xl sm:rounded-[2rem] p-2 sm:p-4 md:p-6 shadow-[0_0_50px_rgba(0,0,0,0.8)] relative overflow-hidden flex flex-col shrink min-h-0 gap-y-4 sm:gap-y-6 md:gap-y-8 neon-glow-gold">
          {/* Machine Lights */}
          <div className="absolute top-0 left-0 right-0 h-2 flex justify-around bg-amber-600/20">
            {Array.from({ length: 12 }).map((_, i) => (
              <div 
                key={i} 
                className={`w-2 h-2 rounded-full ${
                  spinningReels.some(s => s) 
                    ? 'animate-pulse' 
                    : ''
                }`} 
                style={{ 
                  backgroundColor: spinningReels.some(s => s) 
                    ? ['#ffffff', '#ffd700', '#ff0000'][i % 3] 
                    : '#78350f' 
                }}
              />
            ))}
          </div>

          {/* Stats Bar */}
          <div className="flex justify-between items-center mb-2 sm:mb-6 px-1 sm:px-4 shrink-0">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="p-1.5 sm:p-2.5 bg-amber-500 rounded-lg sm:rounded-xl border-2 border-amber-300 shadow-lg">
                <Coins className="w-4 h-4 sm:w-6 h-6 text-red-700" />
              </div>
              <div>
                <p className="text-[8px] sm:text-[10px] uppercase tracking-widest text-amber-200 font-black">Crédits</p>
                <p className="text-lg sm:text-3xl font-mono font-black text-white drop-shadow-md">{balance}</p>
              </div>
            </div>
            
            <AnimatePresence mode="wait">
              {win && (
                <motion.div 
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="flex items-center gap-1.5 sm:gap-2 bg-amber-500 border-2 border-amber-300 px-2 sm:px-4 py-1 sm:py-2 rounded-lg sm:rounded-xl shadow-xl"
                >
                  <Trophy className="w-3.5 h-3.5 sm:w-5 h-5 text-red-700" />
                  <div className="text-center">
                    <p className="text-[6px] sm:text-[8px] uppercase tracking-widest text-red-900 font-black">Félicitations !</p>
                    <p className="text-[10px] sm:text-lg font-black italic uppercase text-white">{win.prize}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Reels Section */}
          <div className="flex justify-center gap-1 sm:gap-3 md:gap-6 items-center min-h-0 my-2 sm:my-4">
            {reels.map((res, i) => (
              <Reel key={i} spinning={spinningReels[i]} result={res} delay={i} />
            ))}
          </div>

          {/* Controls */}
          <div className="flex flex-col items-center gap-2 sm:gap-4 shrink-0 pt-4 border-t-4 border-amber-500/50 pb-2">
            {balance >= 10 || spinningReels.some(s => s) ? (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                onClick={spin}
                disabled={spinningReels.some(s => s)}
                className={`
                  group relative w-full max-w-md py-2 sm:py-4 rounded-xl sm:rounded-2xl font-black text-sm sm:text-2xl uppercase italic tracking-wider transition-all
                  ${spinningReels.some(s => s) 
                    ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed' 
                    : 'bg-gradient-to-b from-amber-300 to-amber-600 text-red-900 hover:from-amber-200 hover:to-amber-500 shadow-[0_10px_30px_rgba(0,0,0,0.5)] border-b-4 border-amber-800'}
                `}
              >
                {spinningReels.some(s => s) ? 'Lancement...' : 'Lancer (10 pts)'}
                {!spinningReels.some(s => s) && (
                  <div className="absolute inset-0 rounded-xl sm:rounded-2xl border-2 border-white/30 group-hover:border-white/50 transition-colors" />
                )}
              </motion.button>
            ) : (
              <motion.button
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setBalance(100);
                  setWin(null);
                  setHistory(prev => ["Crédits rechargés !", ...prev].slice(0, 5));
                }}
                className="group relative w-full max-w-md py-2 sm:py-4 rounded-xl sm:rounded-2xl font-black text-sm sm:text-2xl uppercase italic tracking-wider transition-all bg-red-600 text-white shadow-[0_0_30px_rgba(220,38,38,0.5)] border-b-4 border-red-800 neon-glow-red"
              >
                Rejouer (Reset 100 pts)
                <div className="absolute inset-0 rounded-xl sm:rounded-2xl border-2 border-white/30 group-hover:border-white/50 transition-colors" />
              </motion.button>
            )}

            <div className="flex flex-wrap justify-center gap-2 sm:gap-4 text-zinc-400 text-[6px] sm:text-[8px] uppercase tracking-[0.1em] font-bold">
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500 shadow-[0_0_5px_rgba(239,68,68,0.5)]" />
                3x Strike = Surprise
              </div>
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_5px_rgba(59,130,246,0.5)]" />
                3x Boule = Bonbons
              </div>
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-200 shadow-[0_0_5px_rgba(226,232,240,0.5)]" />
                3x Quille = Barbe à papa
              </div>
            </div>
          </div>
        </div>

        {/* History / Footer */}
        <footer className="mt-2 sm:mt-4 w-full max-w-md shrink-0">
          <div className="bg-zinc-900/30 border border-white/5 rounded-xl sm:rounded-2xl p-1 sm:p-2">
            <h3 className="text-[6px] sm:text-[8px] uppercase tracking-widest text-zinc-500 font-bold mb-0.5 sm:mb-1 flex items-center gap-2">
              <RotateCcw className="w-2.5 h-2.5" /> Historique
            </h3>
            <div className="space-y-0.5">
              {history.length === 0 ? (
                <p className="text-zinc-600 text-[6px] sm:text-[8px] italic">Aucun tour.</p>
              ) : (
                history.slice(0, 1).map((entry, i) => (
                  <motion.div 
                    initial={{ x: -10, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    key={i} 
                    className={`text-[6px] sm:text-[8px] font-medium ${entry.includes('GAGNÉ') ? 'text-red-400' : 'text-zinc-500'}`}
                  >
                    {entry}
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </footer>
      </main>

      {/* Win Overlay Effect */}
      <AnimatePresence>
        {win && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="absolute inset-0 bg-red-600/20 backdrop-blur-md" />
            <motion.div
              initial={{ scale: 0.5, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="relative bg-zinc-950 border-4 border-red-600 p-6 md:p-10 rounded-[2rem] shadow-[0_0_100px_rgba(220,38,38,0.8)] text-center max-w-sm w-full neon-glow-purple"
            >
              <div className="flex justify-center gap-4 mb-6">
                <Gift className="w-10 h-10 md:w-12 md:h-12 text-red-500 animate-bounce" />
                <Candy className="w-10 h-10 md:w-12 md:h-12 text-blue-500 animate-bounce delay-100" />
                <IceCream className="w-10 h-10 md:w-12 md:h-12 text-emerald-400 animate-bounce delay-200" />
              </div>
              <h2 className="text-4xl md:text-5xl font-black italic uppercase text-white mb-2 neon-text-purple">JACKPOT !</h2>
              <p className="text-2xl md:text-3xl text-emerald-500 font-bold uppercase tracking-tighter mb-8 neon-text-emerald">{win.prize}</p>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setWin(null)}
                className="w-full py-4 bg-red-600 hover:bg-red-500 text-white font-black text-xl uppercase italic rounded-xl shadow-[0_0_30px_rgba(220,38,38,0.5)] transition-all flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-6 h-6" />
                Relancer
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
