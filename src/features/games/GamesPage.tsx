import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dbService } from '../../services/db';
import { GameState } from '../../types';
import { GlassCard } from '../../components/GlassCard';
import { 
  Gamepad2, Plus, ArrowRight, ShieldCheck, Shuffle, 
  RotateCcw, Sparkles, AlertCircle, HelpCircle, Check 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export const GamesPage: React.FC = () => {
  const { user } = useAuth();
  const [activeGame, setActiveGame] = useState<'none' | 'rps' | 'wyr' | 'tod' | 'flip' | 'date-gen'>('none');
  const [gameState, setGameState] = useState<GameState>({ rps: {}, quizzes: {} });

  // Game state listeners
  const loadGames = () => {
    setGameState(dbService.getGamesState());
  };

  useEffect(() => {
    loadGames();

    const unsubscribe = dbService.subscribe((type) => {
      if (type === 'GAMES_UPDATED') {
        loadGames();
      }
    });

    return () => unsubscribe();
  }, []);

  // 1. ROCK PAPER SCISSORS GAME LOGIC
  const rpsGame = gameState.rps?.['game-1'] || {
    id: 'game-1',
    player1: 'user-a',
    player2: 'user-b',
    player1Name: 'Alex',
    player2Name: 'Taylor',
    status: 'waiting',
    round: 1
  };

  const handleRPSMove = (move: 'rock' | 'paper' | 'scissors') => {
    if (!user) return;
    dbService.saveRPSMove('game-1', user.uid, move);
    toast.success(`Registered choice: ${move.toUpperCase()}`);
    loadGames();
  };

  const handleRPSReset = () => {
    dbService.resetRPSGame('game-1');
    loadGames();
    toast.success('RPS Game Reset');
  };

  // 2. WOULD YOU RATHER LOGIC
  const [wyrIndex, setWyrIndex] = useState(0);
  const wyrCards = [
    { a: "Live in a cozy cottage in the rain forever 🌧️", b: "Live in a penthouse overlooking a sunny beach ☀️" },
    { a: "Always have to write handwritten letters ✍️", b: "Always have to communicate via video calls 📞" },
    { a: "Travel the whole world on a budget 🎒", b: "Stay in one luxury resort for a month 🏨" },
    { a: "Be able to fly anywhere instantly ✈️", b: "Be able to freeze time for 1 hour daily ⏳" }
  ];

  // 3. TRUTH OR DARE LOGIC
  const [todType, setTodType] = useState<'truth' | 'dare' | 'none'>('none');
  const [todText, setTodText] = useState('');
  
  const truths = [
    "What was your very first impression of me?",
    "If you could change one minor habit of mine, what would it be?",
    "What is a silly dream you've never told anyone else?",
    "When did you first realize you were in love with me?"
  ];
  const dares = [
    "Send me a goofy selfie right now 🤪",
    "Write and send a quick 2-line love poem in our notes ✍️",
    "Record a 10-second funny voice note and send it 🎤",
    "Do a 1-minute plank right now (honor system!) 🏋️"
  ];

  const handleTODTrigger = (type: 'truth' | 'dare') => {
    setTodType(type);
    const pool = type === 'truth' ? truths : dares;
    const rand = pool[Math.floor(Math.random() * pool.length)];
    setTodText(rand);
  };

  // 4. COIN FLIP LOGIC
  const [flipResult, setFlipResult] = useState<'none' | 'heads' | 'tails'>('none');
  const [isFlipping, setIsFlipping] = useState(false);

  const handleCoinFlip = () => {
    setIsFlipping(true);
    setFlipResult('none');
    setTimeout(() => {
      const res = Math.random() > 0.5 ? 'heads' : 'tails';
      setFlipResult(res);
      setIsFlipping(false);
      toast(`Flipped: ${res.toUpperCase()}!`, { icon: '🪙' });
    }, 1200);
  };

  // 5. RANDOM DATE GENERATOR
  const [dateIdea, setDateIdea] = useState('');
  const dateIdeas = [
    "Indoor Camping: Pitch a fort in the living room, make popcorn, and watch a documentary ⛺",
    "Blindfolded Baking: Make chocolate chip cookies together on video call, but one of you is blindfolded and guided by the other 🍪",
    "Museum Walk: Open a virtual 3D tour of the Louvre and explore art galleries together 🏛️",
    "Spotify Power Hour: Create a playlist where you alternates songs, sharing the story of why you chose each track 🎵"
  ];

  const handleDateGen = () => {
    const rand = dateIdeas[Math.floor(Math.random() * dateIdeas.length)];
    setDateIdea(rand);
  };

  return (
    <div className="flex-1 flex flex-col lg:pl-72 min-h-screen text-white select-none relative pb-24 lg:pb-8">
      
      {/* HEADER */}
      <header className="p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-glass-border/30 text-left">
        <div>
          <h2 className="font-heading font-black text-3xl text-gradient-primary">Mini Games</h2>
          <p className="text-gray-400 text-sm mt-1">Play real-time multiplayer Rock-Paper-Scissors and quiz compatibility.</p>
        </div>
        {activeGame !== 'none' && (
          <button
            onClick={() => setActiveGame('none')}
            className="px-4 py-2 bg-white/5 border border-glass-border hover:bg-white/10 rounded-xl text-xs font-semibold"
          >
            Back to Arcade
          </button>
        )}
      </header>

      {/* ARCADE SCENE */}
      <div className="flex-1 p-6 md:p-8 overflow-y-auto">
        <AnimatePresence mode="wait">
          
          {/* MENU SELECTION */}
          {activeGame === 'none' && (
            <motion.div 
              key="arcade-menu"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              
              {/* Rock Paper Scissors */}
              <GlassCard onClick={() => setActiveGame('rps')} className="hover:border-accent-indigo/40 h-48 flex flex-col justify-between">
                <div>
                  <Gamepad2 className="w-6 h-6 text-accent-indigo mb-3" />
                  <h3 className="font-heading font-extrabold text-lg text-white">Rock Paper Scissors</h3>
                  <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                    Synchronized multiplayer! Make your move and wait for partner's choice to reveal results.
                  </p>
                </div>
                <span className="text-[10px] text-accent-indigo font-bold uppercase tracking-wider flex items-center gap-1">Play Real-time <ArrowRight className="w-3.5 h-3.5" /></span>
              </GlassCard>

              {/* Would You Rather */}
              <GlassCard onClick={() => setActiveGame('wyr')} className="hover:border-accent-rose/40 h-48 flex flex-col justify-between">
                <div>
                  <HelpCircle className="w-6 h-6 text-accent-rose mb-3" />
                  <h3 className="font-heading font-extrabold text-lg text-white">Would You Rather</h3>
                  <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                    Tough choices, cozy outcomes. Compare preferences and click next cards.
                  </p>
                </div>
                <span className="text-[10px] text-accent-rose font-bold uppercase tracking-wider flex items-center gap-1">Open Cards <ArrowRight className="w-3.5 h-3.5" /></span>
              </GlassCard>

              {/* Truth or Dare */}
              <GlassCard onClick={() => setActiveGame('tod')} className="hover:border-accent-cyan/40 h-48 flex flex-col justify-between">
                <div>
                  <Shuffle className="w-6 h-6 text-accent-cyan mb-3" />
                  <h3 className="font-heading font-extrabold text-lg text-white">Truth or Dare</h3>
                  <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                    A list of cute truths and funny video/photo dares to close the gap.
                  </p>
                </div>
                <span className="text-[10px] text-accent-cyan font-bold uppercase tracking-wider flex items-center gap-1">Roll Prompt <ArrowRight className="w-3.5 h-3.5" /></span>
              </GlassCard>

              {/* Coin Flip */}
              <GlassCard onClick={() => setActiveGame('flip')} className="hover:border-accent-indigo/40 h-48 flex flex-col justify-between bg-gradient-to-tr from-accent-indigo/5 to-transparent">
                <div>
                  <RotateCcw className="w-6 h-6 text-accent-indigo mb-3" />
                  <h3 className="font-heading font-extrabold text-lg text-white">Coin Flip Decider</h3>
                  <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                    Can't agree on dinner or what movie to watch? Let the coin decide.
                  </p>
                </div>
                <span className="text-[10px] text-accent-indigo font-bold uppercase tracking-wider flex items-center gap-1">Flip Coin <ArrowRight className="w-3.5 h-3.5" /></span>
              </GlassCard>

              {/* Date Night Generator */}
              <GlassCard onClick={() => setActiveGame('date-gen')} className="hover:border-accent-cyan/40 h-48 flex flex-col justify-between">
                <div>
                  <Sparkles className="w-6 h-6 text-accent-cyan mb-3" />
                  <h3 className="font-heading font-extrabold text-lg text-white">Random Date Generator</h3>
                  <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                    Generate creative, fun virtual date night ideas.
                  </p>
                </div>
                <span className="text-[10px] text-accent-cyan font-bold uppercase tracking-wider flex items-center gap-1">Generate Idea <ArrowRight className="w-3.5 h-3.5" /></span>
              </GlassCard>

            </motion.div>
          )}

          {/* GAME 1: ROCK PAPER SCISSORS PLAYER SCENE */}
          {activeGame === 'rps' && (
            <motion.div 
              key="game-rps"
              className="max-w-xl mx-auto"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <GlassCard hoverable={false} className="border-glass-border text-center p-8 bg-gradient-to-tr from-accent-indigo/15 to-transparent">
                <span className="text-[10px] font-bold text-accent-indigo tracking-widest uppercase mb-2 block">Arcade Multiplayer</span>
                <h3 className="font-heading font-black text-2xl mb-6">Rock Paper Scissors</h3>
                
                {/* Active Choice Widgets */}
                <div className="flex gap-4 justify-center my-8">
                  {['rock', 'paper', 'scissors'].map(move => {
                    const myChoice = user?.uid === 'user-a' ? rpsGame.move1 : rpsGame.move2;
                    return (
                      <button
                        key={move}
                        onClick={() => handleRPSMove(move as any)}
                        disabled={rpsGame.status === 'completed'}
                        className={`w-20 h-20 rounded-2xl border text-3xl flex items-center justify-center transition-all ${
                          myChoice === move 
                            ? 'border-accent-indigo bg-accent-indigo/15 scale-105' 
                            : 'border-glass-border bg-white/5 hover:bg-white/10'
                        }`}
                      >
                        {move === 'rock' && '✊'}
                        {move === 'paper' && '✋'}
                        {move === 'scissors' && '✌️'}
                      </button>
                    );
                  })}
                </div>

                {/* Status Console */}
                <div className="p-5 rounded-2xl bg-black/40 border border-glass-border my-6 text-sm">
                  {rpsGame.status === 'waiting' && (
                    <p className="text-gray-400 animate-pulse font-semibold">Waiting for moves...</p>
                  )}
                  {rpsGame.status === 'completed' && (
                    <div className="flex flex-col gap-2">
                      <p className="text-lg font-heading font-bold text-white uppercase tracking-wider">Round Complete!</p>
                      <p className="text-xs text-gray-400 mt-1">
                        Alex chose <strong className="text-white">{rpsGame.move1?.toUpperCase()}</strong> • Taylor chose <strong className="text-white">{rpsGame.move2?.toUpperCase()}</strong>
                      </p>
                      <div className="mt-3 py-2 px-4 rounded-xl bg-accent-indigo/15 border border-accent-indigo/35 text-white font-bold inline-block self-center">
                        Winner: {rpsGame.winner === 'draw' ? 'Draw!' : (rpsGame.winner === user?.uid ? 'You Win! 🎉' : 'Partner Wins! 🏆')}
                      </div>
                    </div>
                  )}
                </div>

                {/* Reset Game button */}
                <button 
                  onClick={handleRPSReset}
                  className="px-6 py-2.5 border border-glass-border hover:bg-white/5 text-gray-400 hover:text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1 mx-auto"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset Game
                </button>
              </GlassCard>
            </motion.div>
          )}

          {/* GAME 2: WOULD YOU RATHER PLAYER SCENE */}
          {activeGame === 'wyr' && (
            <motion.div 
              key="game-wyr"
              className="max-w-md mx-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <GlassCard hoverable={false} className="border-glass-border text-center p-8">
                <span className="text-[10px] font-bold text-accent-rose tracking-widest uppercase mb-4 block">Would You Rather</span>
                
                <div className="flex flex-col gap-4 my-8">
                  {/* Option A */}
                  <button 
                    onClick={() => {
                      toast.success('Option A selected!');
                    }}
                    className="p-5 rounded-2xl bg-white/5 border border-glass-border hover:border-accent-rose hover:bg-accent-rose/5 transition-all text-xs font-semibold leading-relaxed text-left"
                  >
                    <span className="text-rose-400 font-bold block mb-1 text-[10px] uppercase">Option A</span>
                    {wyrCards[wyrIndex].a}
                  </button>

                  <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Or</div>

                  {/* Option B */}
                  <button 
                    onClick={() => {
                      toast.success('Option B selected!');
                    }}
                    className="p-5 rounded-2xl bg-white/5 border border-glass-border hover:border-accent-rose hover:bg-accent-rose/5 transition-all text-xs font-semibold leading-relaxed text-left"
                  >
                    <span className="text-rose-400 font-bold block mb-1 text-[10px] uppercase">Option B</span>
                    {wyrCards[wyrIndex].b}
                  </button>
                </div>

                {/* Actions */}
                <button
                  onClick={() => setWyrIndex(prev => (prev + 1) % wyrCards.length)}
                  className="px-6 py-3 bg-accent-rose text-white font-bold rounded-xl text-xs hover:scale-105 transition-all w-full flex items-center justify-center gap-1"
                >
                  Next Question <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </GlassCard>
            </motion.div>
          )}

          {/* GAME 3: TRUTH OR DARE SCENE */}
          {activeGame === 'tod' && (
            <motion.div 
              key="game-tod"
              className="max-w-md mx-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <GlassCard hoverable={false} className="border-glass-border text-center p-8">
                <span className="text-[10px] font-bold text-accent-cyan tracking-widest uppercase mb-4 block">Truth or Dare</span>
                
                {/* Select Mode */}
                <div className="grid grid-cols-2 gap-3 my-6">
                  <button
                    onClick={() => handleTODTrigger('truth')}
                    className="py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-accent-blue text-white font-bold hover:scale-105 transition-transform text-xs"
                  >
                    📖 Truth
                  </button>
                  <button
                    onClick={() => handleTODTrigger('dare')}
                    className="py-4 rounded-xl bg-gradient-to-r from-accent-indigo to-pink-500 text-white font-bold hover:scale-105 transition-transform text-xs"
                  >
                    🔥 Dare
                  </button>
                </div>

                {/* Prompt display */}
                {todType !== 'none' && (
                  <div className="p-6 rounded-2xl bg-black/35 border border-glass-border my-6 text-sm italic leading-relaxed text-gray-200">
                    "{todText}"
                  </div>
                )}

                <p className="text-[10px] text-gray-500 mt-2 font-semibold">
                  Complete the prompt and pass the device or call your partner!
                </p>
              </GlassCard>
            </motion.div>
          )}

          {/* GAME 4: COIN FLIP SCENE */}
          {activeGame === 'flip' && (
            <motion.div 
              key="game-flip"
              className="max-w-sm mx-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <GlassCard hoverable={false} className="border-glass-border text-center p-8 flex flex-col items-center">
                <span className="text-[10px] font-bold text-accent-indigo tracking-widest uppercase mb-4 block">Coin Flip decider</span>

                {/* Coin item */}
                <motion.div
                  onClick={handleCoinFlip}
                  className={`w-28 h-28 rounded-full border-4 border-amber-500 bg-amber-600 flex items-center justify-center text-white text-3xl font-black shadow-2xl cursor-pointer ${isFlipping ? 'pointer-events-none' : ''}`}
                  animate={isFlipping ? {
                    rotateY: [0, 360, 720, 1080, 1440],
                    scale: [1, 1.3, 1.3, 1]
                  } : {}}
                  transition={{ duration: 1.2, ease: 'easeInOut' }}
                >
                  {flipResult === 'none' ? '🪙' : (flipResult === 'heads' ? 'H' : 'T')}
                </motion.div>

                {/* Result */}
                {flipResult !== 'none' && (
                  <p className="text-lg font-heading font-black mt-6 text-white uppercase tracking-widest">
                    {flipResult === 'heads' ? 'Heads' : 'Tails'}
                  </p>
                )}

                <button
                  onClick={handleCoinFlip}
                  disabled={isFlipping}
                  className="mt-8 px-8 py-3 bg-accent-indigo text-white font-bold rounded-xl text-xs w-full disabled:opacity-50 hover:scale-102 transition-transform"
                >
                  {isFlipping ? 'Flipping...' : 'Flip Coin'}
                </button>
              </GlassCard>
            </motion.div>
          )}

          {/* GAME 5: DATE GENERATOR SCENE */}
          {activeGame === 'date-gen' && (
            <motion.div 
              key="game-date-gen"
              className="max-w-md mx-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <GlassCard hoverable={false} className="border-glass-border text-center p-8 bg-gradient-to-br from-accent-cyan/15 to-transparent">
                <span className="text-[10px] font-bold text-accent-cyan tracking-widest uppercase mb-4 block">Date Night Idea</span>

                {dateIdea ? (
                  <div className="p-6 rounded-2xl bg-black/45 border border-glass-border my-6 text-sm leading-relaxed text-gray-200">
                    {dateIdea}
                  </div>
                ) : (
                  <div className="py-8 text-gray-500 text-xs">
                    Need a creative date night idea? Generate one instantly!
                  </div>
                )}

                <button
                  onClick={handleDateGen}
                  className="px-8 py-3.5 bg-gradient-to-r from-accent-cyan to-accent-blue text-white font-bold rounded-xl text-xs w-full hover:scale-102 transition-transform flex items-center justify-center gap-1.5"
                >
                  <Shuffle className="w-4 h-4" /> Generate Idea
                </button>
              </GlassCard>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

    </div>
  );
};
export default GamesPage;
