import React from 'react';
import { ArrowLeft, CheckCircle2, Play } from 'lucide-react';
import { TOPICS, TUTORS } from './constants';

export default function GuidedPathView({
  setView,
  progress,
  setSelectedTopic,
  startCall,
  selectedTutorId
}) {
  const totalTopics = Object.values(TOPICS).flat().length;
  const completedCount = Object.keys(progress).length;
  const progressPercentage = Math.round((completedCount / totalTopics) * 100) || 0;

  return (
    <div className="h-screen bg-gradient-to-br from-indigo-700/50 via-slate-700 to-purple-950/30 text-white font-sans flex flex-col relative overflow-hidden">
      <div className="sticky top-0 z-30 pt-12 pb-6 px-6 shrink-0 border-b border-white/5 bg-slate-900/90 backdrop-blur-md shadow-md">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={() => setView('home')} className="w-10 h-10 rounded-full bg-slate-900/80 border border-slate-700 flex items-center justify-center cursor-pointer hover:bg-slate-600 transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-300" />
          </button>
          <h1 className="text-xl font-bold tracking-tight flex-1 text-white">Percorso di Studio Guidato</h1>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-bold text-slate-400 tracking-widest">
            <span>PROGRESSO ATTUALE</span>
            <span className="text-indigo-400">{completedCount} / {totalTopics} Topic</span>
          </div>
          <div className="h-2 bg-slate-800 rounded-full overflow-hidden border border-white/5">
            <div className="h-full bg-indigo-500 transition-all" style={{ width: `${progressPercentage}%` }} />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-8 space-y-10 h-[calc(100vh-160px)]">
        {Object.entries(TOPICS).map(([level, topics]) => {
          return (
            <div key={level} className="relative">
              <div className="flex items-center gap-3 mb-5 sticky top-0 bg-transparent backdrop-blur-md py-3 z-20">
                <h2 className="text-xl font-bold text-white drop-shadow-md">{level}</h2>
              </div>
              
              <div className="space-y-4 sm:pl-4">
                {topics.map((t) => {
                  const isCompleted = !!progress[t.title];
                  return (
                    <div key={t.title} className={`p-5 rounded-3xl border ${isCompleted ? 'bg-emerald-900/20 border-emerald-500/30' : 'bg-slate-900/80 border-white/5'}`}>
                        <div className="flex justify-between items-center gap-4">
                          <div className="flex-1">
                            <h3 className={`font-bold text-base mb-1 flex items-center gap-2 ${isCompleted ? 'text-emerald-400' : 'text-slate-100'}`}>
                              {t.title} {isCompleted && <CheckCircle2 className="w-4 h-4" />}
                            </h3>
                            <p className="text-sm text-slate-400">{t.desc}</p>
                          </div>
                          <button 
                              onClick={() => { 
                                setSelectedTopic(t.title); 
                                startCall(TUTORS.find(tu => tu.id === selectedTutorId) || TUTORS[0]); 
                              }} 
                              className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 cursor-pointer shadow-lg"
                          >
                              <Play className="w-5 h-5 ml-1" />
                          </button>
                        </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}