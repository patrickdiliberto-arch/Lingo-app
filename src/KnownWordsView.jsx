import React from 'react';
import { ArrowLeft, CheckCircle2, Loader2, Volume2, MessageSquare, Crown, BookMarked, Trash2, RefreshCw } from 'lucide-react';
import { formatDateDDMMYY } from './helpers';

export default function KnownWordsView({
  setView,
  knownWords,
  generatingExamples,
  handleGenerateExample,
  unlockAudio,
  speakTextWithGemini,
  tutor,
  startClarificationChat,
  handleSetVocabulary,
  handleSetKnownWords
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-emerald-950/20 to-teal-950/20 text-white font-sans overflow-hidden flex flex-col relative">
      <div className="sticky top-0 z-20 pt-12 pb-4 px-6 shrink-0 flex items-center gap-4 border-b border-white/5 bg-slate-900/90 backdrop-blur-md shadow-md">
        <button onClick={() => setView('home')} className="w-10 h-10 rounded-full bg-slate-900/80 border border-slate-700 flex items-center justify-center cursor-pointer hover:bg-slate-600 transition-colors">
          <ArrowLeft className="w-5 h-5 text-slate-300" />
        </button>
        <h1 className="text-xl font-bold tracking-tight flex-1 text-white">I tuoi Vocaboli (Da Studiare)</h1>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4 [&::-webkit-scrollbar]:hidden">
        {Object.keys(knownWords).length === 0 ? (
          <div className="text-center text-slate-500 mt-10">
             <CheckCircle2 className="w-12 h-12 mx-auto mb-4 opacity-80" />
             <p>Non hai ancora marcato nessun vocabolo come noto.</p>
          </div>
        ) : (
          Object.entries(knownWords)
            .sort((a, b) => (b[1].addedAt || 0) - (a[1].addedAt || 0))
            .map(([key, data]) => (
            <div key={key} className={`bg-slate-900/80 border ${data.srsLevel === 'M' ? 'border-blue-500/50' : 'border-white/5'} rounded-2xl p-5 flex flex-col`}>
              <div className="flex justify-between items-start gap-4 mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <div
                    onClick={() => {
                      if (!data.example && !generatingExamples[key]) {
                        handleGenerateExample(key, true);
                      }
                    }}
                    className={`text-lg font-bold cursor-pointer hover:underline flex items-center gap-2 ${
                      data.srsLevel === 'M' ? 'text-blue-300' : 'text-emerald-400'
                    }`}
                  >
                    {data.word}
                    {generatingExamples[key] && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                    )}
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      unlockAudio();
                      speakTextWithGemini(data.word, tutor?.voice || 'Kore', false);
                    }}
                    className="p-1 bg-emerald-500/10 text-emerald-300 rounded-full cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      startClarificationChat('vocab', data);
                    }}
                    className="p-1 bg-indigo-500/10 text-indigo-300 rounded-full cursor-pointer"
                    title="Chiedi spiegazione all'AI"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </button>

                  {data.phonetics && (
                    <span className="text-lg text-white font-mono font-normal opacity-90">
                      {data.phonetics}
                    </span>
                  )}

                  {data.srsLevel === 'M' ? (
                    <span className="text-[9px] uppercase font-bold bg-blue-900/50 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Crown className="w-3 h-3" /> Masterizzata
                    </span>
                  ) : (
                    <span className="text-[9px] uppercase font-bold bg-emerald-900/30 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                      Lvl {data.srsLevel} • {formatDateDDMMYY(data.lastReviewedAt)}
                    </span>
                  )}
                </div>
                
                <div className="flex gap-2 shrink-0">
                  <button 
                    onClick={() => {
                      handleSetVocabulary(prev => ({...prev, [key]: { word: data.word, translation: data.translation, count: 0, needsDisambiguation: false, addedAt: Date.now(), example: data.example, phonetics: data.phonetics }}));
                      handleSetKnownWords(prev => { const next = {...prev}; delete next[key]; return next; });
                    }}  
                    className="text-xs bg-indigo-600/20 text-indigo-300 px-3 py-1.5 rounded-lg flex items-center gap-1 border border-indigo-500/30"
                  >
                    <BookMarked className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={() => { 
                      if (window.confirm(`Vuoi eliminare definitivamente "${data.word}" dalle parole da imparare?`)) {
                        handleSetKnownWords(prev => { const next = {...prev}; delete next[key]; return next; }); 
                      }
                    }} 
                    className="text-xs bg-red-500/10 text-red-400 px-3 py-1.5 rounded-lg border border-red-500/30"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="text-sm italic pl-3 border-l-2 border-emerald-500/50 text-slate-300">
                {data.translation || 'Nessuna traduzione'}
              </div>

              {data.example && (
              <div className="bg-slate-800/90 rounded-2xl p-4 flex justify-between items-start gap-3 border border-white/5 mt-3 shadow-inner animate-in slide-in-from-top-2 duration-300">
                <div className="text-sm flex-1 min-w-0">
                  <div className="rounded-xl px-3 py-2 bg-slate-700/50 text-slate-100">
                    <div className="flex justify-between items-start gap-3">
                       <p className="chat-bubble-text break-words flex-1 italic text-slate-200">"{data.example}"</p>
                       <div className="flex gap-1.5 shrink-0">
                          <button 
                            onClick={(e) => { e.stopPropagation(); if(!generatingExamples[key]) handleGenerateExample(key, true); }} 
                            className={`p-1.5 bg-slate-950/40 rounded-full text-white border border-white/5 hover:bg-slate-900 transition-colors ${generatingExamples[key] ? 'opacity-50' : ''}`}
                            title="Rigenera frase"
                          >
                             <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${generatingExamples[key] ? 'animate-spin' : ''}`} />
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); unlockAudio(); speakTextWithGemini(data.example, tutor?.voice || 'Kore', false); }} className="p-1.5 bg-slate-950/40 rounded-full text-white border border-white/5 hover:bg-slate-900 transition-colors">
                             <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                          </button>
                       </div>
                    </div>
                  </div>
                </div>
              </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}