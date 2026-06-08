import React from 'react';
import { ArrowLeft, Mic } from 'lucide-react';
import { PHONETICS_DATA } from './constants';

export default function PhoneticsPathView({ setView, startLesson }) {
  return (
    <div className="h-screen bg-gradient-to-br from-slate-950 via-rose-950/20 to-slate-700 text-white font-sans flex flex-col relative overflow-hidden">
      <div className="sticky top-0 z-30 pt-12 pb-6 px-6 shrink-0 border-b border-white/5 bg-slate-900/90 backdrop-blur-md shadow-md">
        <div className="flex items-center gap-4">
          <button onClick={() => setView('home')} className="w-10 h-10 rounded-full bg-slate-900/50 border border-slate-700 flex items-center justify-center cursor-pointer hover:bg-slate-600 transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-300" />
          </button>
          <div className="flex-1">
            <h1 className="text-xl font-bold tracking-tight flex items-center gap-2 text-white">
              <Mic className="w-5 h-5 text-rose-400" /> Fonetica (IPA)
            </h1>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-8 h-[calc(100vh-100px)]">
        {Object.entries(PHONETICS_DATA).map(([category, sounds]) => {
          let colorClass = "text-rose-400 border-rose-500";
          let bgClass = "bg-rose-500/10 hover:bg-rose-500/20 hover:border-rose-400";
          if (category === 'Dittonghi') { colorClass = "text-amber-400 border-amber-500"; bgClass = "bg-amber-500/10 hover:bg-amber-500/20 hover:border-amber-400"; }
          if (category === 'Consonanti') { colorClass = "text-cyan-400 border-cyan-500"; bgClass = "bg-cyan-500/10 hover:bg-cyan-500/20 hover:border-cyan-400"; }

          return (
            <div key={category}>
              <h2 className={`text-lg font-bold mb-4 px-2 flex items-center gap-2 ${colorClass.split(' ')[0]}`}>
                {category}
              </h2>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                {sounds.map(sound => (
                  <div 
                    key={sound.symbol} 
                    onClick={() => startLesson('phonetics', sound.symbol, 'study')}
                    className={`aspect-square rounded-2xl border border-white/5 ${bgClass} transition-all cursor-pointer active:scale-95 flex flex-col items-center justify-center p-2 text-center shadow-lg bg-slate-900/80 backdrop-blur-sm relative group`}
                  >
                    <span className="text-3xl font-serif text-white group-hover:scale-110 transition-transform">{sound.symbol}</span>
                    <span className="text-[9px] text-slate-400 mt-2 opacity-70 line-clamp-1 w-full px-1">{sound.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}