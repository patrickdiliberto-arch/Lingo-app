import React from 'react';
import { ArrowLeft, CheckCircle2, Crown, RotateCcw, Volume2, Turtle, XCircle } from 'lucide-react';

export default function FlashcardsView(props) {
  const {
    setView, flashcardQueue, vocabulary, showCardBack, setShowCardBack,
    handleFlashcardAnswer, unlockAudio, speakTextWithGemini, tutor
  } = props;

  const currentKey = flashcardQueue[0];
  const cardData = currentKey ? vocabulary[currentKey] : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-700 via-slate-700 to-purple-950 text-white font-sans overflow-hidden flex flex-col relative animate-in fade-in">
        <div className="sticky top-0 z-30 pt-12 pb-4 px-6 shrink-0 flex items-center gap-4 border-b border-white/10 bg-slate-900/90 backdrop-blur-md shadow-md">
            <button onClick={() => setView('home')} className="w-10 h-10 rounded-full bg-slate-900/80 border border-slate-700 flex items-center justify-center cursor-pointer hover:bg-slate-600 transition-colors">
                <ArrowLeft className="w-5 h-5 text-slate-300" />
            </button>
            <h1 className="text-xl font-bold tracking-tight flex-1 text-white">Ripasso SRS</h1>
            <span className="text-sm font-bold text-slate-400 bg-slate-950 px-3 py-1 rounded-full border border-white/5 shadow-inner">
                {flashcardQueue.length} da fare
            </span>
        </div>

        <div className="flex-1 px-6 py-10 flex flex-col items-center justify-center relative">
            {!cardData ? (
                <div className="text-center animate-in zoom-in-95 duration-500">
                    <CheckCircle2 className="w-20 h-20 text-emerald-400 mx-auto mb-6" />
                    <h2 className="text-2xl font-bold mb-2">Tutto completato!</h2>
                    <p className="text-slate-400">Non ci sono vocaboli da ripassare per oggi.</p>
                    <button onClick={() => setView('home')} className="mt-8 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold transition-colors cursor-pointer shadow-lg">
                        Torna alla Home
                    </button>
                </div>
            ) : (
                <div className="w-full max-w-sm flex flex-col items-center h-full max-h-[500px]">
                    <div 
                        onClick={() => !showCardBack && setShowCardBack(true)}
                        className={`w-full flex-1 bg-slate-900/80 backdrop-blur-md border ${showCardBack ? 'border-indigo-500/50' : 'border-white/10'} rounded-3xl p-8 flex flex-col items-center justify-center text-center shadow-2xl transition-all relative overflow-hidden`}
                    >
                        <div className="absolute top-4 right-4 text-xs font-bold text-slate-400 bg-slate-600 px-3 py-1 rounded-md border border-slate-800">Lvl {cardData.srsLevel || 1}</div>
                        
                        {showCardBack && cardData.srsLevel === 8 && (
                            <div className="flex justify-center w-full mb-3">
                                <button
                                    onClick={(e) => { e.stopPropagation(); handleFlashcardAnswer(true, true); }}
                                    className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 rounded-full font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer shadow-md hover:scale-105"
                                >
                                    <Crown className="w-4 h-4" /> Sposta in Masterizzate
                                </button>
                            </div>
                        )}
                        
                        <h2 className="text-4xl font-bold text-amber-400 mb-6 break-words w-full">{cardData.word}</h2>
                        
                        {!showCardBack ? (
                            <div className="mt-auto text-sm text-slate-400 flex items-center gap-2 animate-pulse font-medium">
                                <RotateCcw className="w-4 h-4" /> Tocca per girare la carta
                            </div>
                        ) : (
                            <div className="w-full flex flex-col items-center">
                                <div className="w-full h-px bg-slate-600 my-4"></div>
                                <span className="text-xs uppercase tracking-widest text-indigo-400 font-bold mb-2">Traduzione</span>
                                <p className="text-xl text-white font-medium break-words w-full px-2">{cardData.translation}</p>
                                
                                {cardData.example && (
                                    <>
                                        <span className="text-xs uppercase tracking-widest text-slate-400 font-bold mt-6 mb-2">In contesto</span>
                                        <p className="text-sm text-slate-300 italic w-full">"{cardData.example}"</p>
                                    </>
                                )}
                                
                                <div className="flex gap-2 mt-6">
                                    <button onClick={(e) => { e.stopPropagation(); unlockAudio(); speakTextWithGemini(cardData.word, tutor?.voice || 'Kore', false); }} className="p-2 bg-slate-600 rounded-full text-amber-300 border border-slate-700">
                                        <Volume2 className="w-5 h-5" />
                                    </button>
                                    <button onClick={(e) => { e.stopPropagation(); unlockAudio(); speakTextWithGemini(cardData.word, tutor?.voice || 'Kore', true); }} className="p-2 bg-slate-600 rounded-full text-amber-300 border border-slate-700">
                                        <Turtle className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className={`w-full mt-6 flex gap-3 ${showCardBack ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                        <button onClick={() => handleFlashcardAnswer(false)} className="flex-1 py-4 bg-slate-900/80 border border-red-500/30 text-red-400 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 cursor-pointer">
                            <XCircle className="w-5 h-5" /> Sbagliato
                        </button>
                        <button onClick={() => handleFlashcardAnswer(true)} className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-bold text-lg flex items-center justify-center gap-2 cursor-pointer border border-emerald-500">
                            <CheckCircle2 className="w-5 h-5" /> Giusto
                        </button>
                    </div>
                </div>
            )}
        </div>
    </div>
  );
}