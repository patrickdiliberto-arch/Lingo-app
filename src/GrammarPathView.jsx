import React from 'react';
import { ArrowLeft, BookA, ChevronRight, X, BookOpen, Zap } from 'lucide-react';
import { GRAMMAR_BY_LEVEL, GRAMMAR_MATRIX } from './constants';

export default function GrammarPathView({ 
  setView, 
  selectedTutorId, 
  showGrammarModal, 
  setShowGrammarModal, 
  startLesson 
}) {
  return (
    <div className="h-screen bg-gradient-to-br from-slate-950 via-blue-950/20 to-slate-700 text-white font-sans flex flex-col relative overflow-hidden">
      <div className="sticky top-0 z-30 pt-12 pb-6 px-6 shrink-0 border-b border-white/5 bg-slate-900/90 backdrop-blur-md shadow-md">
        <div className="flex items-center gap-4">
          <button onClick={() => setView('home')} className="w-10 h-10 rounded-full bg-slate-900/50 border border-slate-700 flex items-center justify-center cursor-pointer hover:bg-slate-600 transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-300" />
          </button>
          <div className="flex-1">
            <h1 className="text-xl font-bold tracking-tight flex items-center gap-2 text-white">
              <BookA className="w-5 h-5 text-blue-400" /> Grammatica
            </h1>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-8 space-y-10 h-[calc(100vh-100px)]">
        {Object.entries(GRAMMAR_BY_LEVEL)
          .filter(([levelKey]) => {
            if (selectedTutorId === 'charlotte') return levelKey.startsWith('DE_');
            if (selectedTutorId === 'alice') return levelKey.startsWith('FR_');
            return !levelKey.startsWith('DE_') && !levelKey.startsWith('FR_');
          })
          .map(([level, rules]) => {
            const displayLevel = level.replace('DE_', '').replace('FR_', '');

            return (
              <div key={level} className="relative z-10">
                <div className="flex items-center gap-3 mb-5 sticky top-0 bg-transparent backdrop-blur-md py-3 z-20">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 bg-slate-900 border-blue-500 text-blue-400 font-bold text-xs shadow-lg">
                    {displayLevel}
                  </div>
                  <h2 className="text-xl font-bold text-white leading-tight">Livello {displayLevel}</h2>
                </div>
                
                <div className="space-y-4 sm:pl-10">
                  {rules.map(ruleTitle => {
                    const ruleData = GRAMMAR_MATRIX[ruleTitle];
                    if (!ruleData) return null;
                    return (
                      <div key={ruleTitle} onClick={() => setShowGrammarModal(ruleTitle)} className="relative p-5 rounded-3xl border transition-all shadow-lg bg-slate-900/80 backdrop-blur-sm border-white/5 hover:border-blue-500/50 cursor-pointer active:scale-95 flex justify-between items-center gap-4">
                        <div className="flex-1">
                          <h3 className="font-bold text-base mb-1 text-slate-100">{ruleData.title}</h3>
                          <p className="text-xs text-slate-400 line-clamp-1">{ruleData.rules.join(' ')}</p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-slate-600/80 flex items-center justify-center shrink-0 text-slate-400 border border-white/5">
                          <ChevronRight className="w-5 h-5" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
      </div>

      {showGrammarModal && (
        <div className="fixed inset-0 z-50 bg-slate-600/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="bg-slate-900 border border-blue-500/30 rounded-3xl p-6 w-full max-w-sm shadow-2xl flex flex-col">
            <div className="flex justify-between items-start mb-6 gap-4">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-blue-400 mb-1 block">Scegli Modalità</span>
                <h3 className="text-xl font-bold text-white leading-tight">{GRAMMAR_MATRIX[showGrammarModal]?.title}</h3>
              </div>
              <button onClick={() => setShowGrammarModal(null)} className="text-slate-400 hover:text-white cursor-pointer bg-slate-600 rounded-full p-1"><X className="w-5 h-5"/></button>
            </div>
            
            <div className="flex flex-col gap-3">
              <button 
                onClick={() => { startLesson('grammar', showGrammarModal, 'study'); setShowGrammarModal(null); }}
                className="w-full text-left p-4 rounded-2xl border border-slate-700 bg-slate-600 hover:bg-blue-900/30 hover:border-blue-500/50 transition-all cursor-pointer flex gap-4 items-center group"
              >
                <div className="w-12 h-12 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-bold text-white text-lg">Studia la regola</div>
                  <div className="text-xs text-slate-400 mt-0.5">Teoria ed esempi spiegati dall'IA.</div>
                </div>
              </button>

              <button 
                onClick={() => { startLesson('grammar', showGrammarModal, 'review'); setShowGrammarModal(null); }}
                className="w-full text-left p-4 rounded-2xl border border-slate-700 bg-slate-600 hover:bg-amber-900/30 hover:border-amber-500/50 transition-all cursor-pointer flex gap-4 items-center group"
              >
                <div className="w-12 h-12 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-bold text-white text-lg">Fai Pratica</div>
                  <div className="text-xs text-slate-400 mt-0.5">Esercitati creando frasi e ricevi correzioni.</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}