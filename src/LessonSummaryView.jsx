import React from 'react';

export default function LessonSummaryView({
  sessionVocabulary,
  summaryChoices,
  setSummaryChoices,
  saveSummaryAndExit
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-700 via-slate-700 to-purple-950 text-white font-sans overflow-hidden flex flex-col relative animate-in fade-in">
      <div className="pt-16 pb-6 px-6 shrink-0 border-b border-white/5 bg-slate-600/50 backdrop-blur-md">
        <h1 className="text-2xl font-bold tracking-tight mb-2">Riepilogo Termini Incontrati</h1>
        <p className="text-sm text-slate-300">Seleziona come salvare le nuove espressioni emerse nel dialogo:</p>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4 [&::-webkit-scrollbar]:hidden">
        {Object.values(sessionVocabulary).map((item) => (
           <div key={item.key} className="bg-slate-900/80 border border-white/5 rounded-2xl p-5 flex flex-col gap-4">
             <div>
                <h3 className="font-bold text-xl text-amber-400 mb-1">{item.word}</h3>
                <div className="text-sm text-slate-300 italic pl-2 border-l-2 border-indigo-500/50">{item.translation}</div>
             </div>
             
             <div className="flex bg-slate-600/80 rounded-xl p-1.5 border border-white/5 w-full">
                <button 
                   onClick={() => setSummaryChoices(p => ({...p, [item.key]: 'study'}))} 
                   className={`flex-1 py-2.5 rounded-lg text-sm font-bold ${summaryChoices[item.key] === 'study' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400'}`}
                >
                   Da Studiare
                </button>
                <button 
                   onClick={() => setSummaryChoices(p => ({...p, [item.key]: 'known'}))} 
                   className={`flex-1 py-2.5 rounded-lg text-sm font-bold ${summaryChoices[item.key] === 'known' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400'}`}
                >
                   Lo Conosco
                </button>
             </div>
           </div>
        ))}
      </div>

      <div className="p-6 shrink-0 bg-slate-600/80 border-t border-white/5">
          <button onClick={saveSummaryAndExit} className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl">
              Salva e Torna alla Home
          </button>
      </div>
    </div>
  );
}