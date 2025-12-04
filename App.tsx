import React, { useState } from 'react';
import { Scene } from './components/Scene';
import { TreeState } from './types';
import { GoogleGenAI } from "@google/genai";

const App: React.FC = () => {
  const [mode, setMode] = useState<TreeState>(TreeState.TREE_SHAPE);
  const [isMagic, setIsMagic] = useState(false);
  const [wish, setWish] = useState('');
  const [response, setResponse] = useState('');
  const [isSending, setIsSending] = useState(false);
  
  const toggleMode = () => {
    setMode((prev) => 
      prev === TreeState.TREE_SHAPE ? TreeState.SCATTERED : TreeState.TREE_SHAPE
    );
  };

  const handleSendWish = async () => {
    if (!wish.trim()) return;
    
    setIsSending(true);
    
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const model = 'gemini-2.5-flash';
        
        const result = await ai.models.generateContent({
            model,
            contents: `You are the magical spirit of the Arix Christmas Tree. A user has made a wish: "${wish}". 
            Please respond with a short, elegant, and heartwarming sentence (max 25 words) in Japanese that acknowledges their wish with Christmas magic. 
            Do not use markdown. The tone should be polite, mystical, and luxurious.`,
        });

        const text = result.text;
        setResponse(text);
        
        // Trigger Magic State (for text display and rotation)
        setIsMagic(true);
        
        // Requirement: Switch to SCATTERED state when wish is sent
        setMode(TreeState.SCATTERED);

        // Reset magic text display after duration
        setTimeout(() => setIsMagic(false), 12000);

    } catch (error) {
        console.error("The magic faded...", error);
        setResponse("星が瞬き、あなたの願いは空へと届きました。");
        setIsMagic(true);
        setMode(TreeState.SCATTERED);
        setTimeout(() => setIsMagic(false), 12000);
    } finally {
        setIsSending(false);
        setWish('');
    }
  };

  return (
    <main className="w-full h-full relative">
      <Scene mode={mode} isMagic={isMagic} />

      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none flex flex-col justify-between p-6 md:p-12 z-10 text-[#e0cfb1]">
        
        {/* Header */}
        <header className="flex justify-between items-start">
            <div className="flex flex-col">
                <h1 className="font-serif text-3xl md:text-5xl font-bold tracking-wider text-[#FFD700]" style={{ fontFamily: 'Cinzel, serif' }}>
                    ARIX
                </h1>
                <span className="text-xs tracking-[0.3em] uppercase opacity-70 mt-2 font-serif">シグネチャーコレクション</span>
            </div>
        </header>

        {/* Wish Response Display */}
        {response && (
             <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl text-center pointer-events-none z-20 px-4">
                <p className={`
                    text-2xl md:text-4xl leading-relaxed text-[#FFD700] drop-shadow-[0_0_15px_rgba(255,215,0,0.5)]
                    transition-opacity duration-1000 ease-in-out font-serif
                    ${isMagic ? 'opacity-100' : 'opacity-0'}
                `} style={{ fontFamily: '"Noto Serif JP", serif', fontWeight: 500 }}>
                    "{response}"
                </p>
            </div>
        )}

        {/* Controls & Wish Input */}
        <footer className="flex flex-col items-center justify-center pb-12 gap-6 pointer-events-auto w-full max-w-lg mx-auto">
            
            {/* Wish Input Section */}
            <div className={`
                w-full backdrop-blur-md bg-black/50 border border-[#FFD700]/30 rounded-lg p-6 
                transition-all duration-700 transform
                ${mode === TreeState.TREE_SHAPE ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0 pointer-events-none'}
            `}>
                <p className="text-sm font-serif italic text-center mb-4 text-[#FFD700] opacity-90 tracking-widest">
                    聖なる夜に、あなたの願いを...
                </p>
                <div className="flex gap-3">
                    <input 
                        type="text" 
                        value={wish}
                        onChange={(e) => setWish(e.target.value)}
                        placeholder="願い事を入力..."
                        className="flex-1 bg-transparent border-b border-[#FFD700]/50 text-[#fff] placeholder-white/30 focus:outline-none focus:border-[#FFD700] py-2 font-serif text-lg tracking-wide"
                        onKeyDown={(e) => e.key === 'Enter' && handleSendWish()}
                    />
                    <button 
                        onClick={handleSendWish}
                        disabled={isSending || !wish}
                        className="text-[#FFD700] border border-[#FFD700]/50 px-4 py-1 hover:bg-[#FFD700] hover:text-black transition-all duration-300 rounded disabled:opacity-50 text-sm tracking-widest"
                    >
                        {isSending ? "送信中..." : "送信"}
                    </button>
                </div>
            </div>

            {/* View Toggle */}
            <button
                onClick={toggleMode}
                className={`
                    group relative px-8 py-3 overflow-hidden rounded-full 
                    transition-all duration-500 ease-out
                    border border-[#FFD700]/20 hover:border-[#FFD700]
                    backdrop-blur-sm bg-black/30 mt-4
                `}
            >
                <div className="absolute inset-0 w-full h-full bg-[#FFD700] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out" />
                <span className={`relative z-10 text-xs tracking-[0.2em] font-bold uppercase ${mode === TreeState.TREE_SHAPE ? 'text-[#FFD700] group-hover:text-black' : 'text-emerald-100 group-hover:text-black'}`}>
                    {mode === TreeState.TREE_SHAPE ? "魔法を解き放つ" : "ツリーを組み立てる"}
                </span>
            </button>
        </footer>
      </div>
    </main>
  );
};

export default App;