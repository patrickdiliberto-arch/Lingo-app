import React from 'react';
import { Sparkles, ChevronDown, ChevronRight, BookOpen, Map, Brain, CheckCircle2, BookA, Mic, RefreshCw, Lightbulb } from 'lucide-react';
import { TUTORS, TOPICS } from './constants';

export default function HomeView(props) {
  const {
    user, handleGoogleLogin, selectedTutorId, setSelectedTutorId,
    startCall, setView, vocabulary, knownWords, dueFlashcardsCount,
    startFlashcards, progress, hasSavedChat, savedChatData,
    showResumeModal, setShowResumeModal, resumeOldChat, startNewChat
  } = props;

  const activeTopics = Object.entries(TOPICS)
    .filter(([levelKey]) => {
      if (selectedTutorId === 'charlotte') return levelKey.startsWith('DE_');
      if (selectedTutorId === 'alice') return levelKey.startsWith('FR_');
      return !levelKey.startsWith('DE_') && !levelKey.startsWith('FR_');
    })
    .flatMap(([_, topicsList]) => topicsList);

  const totalTopics = activeTopics.length;
  const completedCount = activeTopics.filter(t => !!progress[t.title]).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-700 via-slate-700 to-purple-950 text-white font-sans overflow-hidden flex flex-col">
      <div className="pt-12 pb-4 px-6 shrink-0 border-b border-white/10 bg-slate-600/30 backdrop-blur-sm">
        <div className="flex items-start justify-between mb-2">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-indigo-400" />
              <h1 className="text-2xl font-bold tracking-tight">LingoSpace Pro</h1>
              <div className="relative ml-2">
                <select
                  value={selectedTutorId}
                  onChange={(e) => setSelectedTutorId(e.target.value)}
                  className="bg-slate-600 border border-white/20 rounded-full px-3 py-1 text-sm text-white focus:outline-none appearance-none pr-6 cursor-pointer"
                >
                  <option value="sarah">🇺🇸 English</option>
                  <option value="charlotte">🇩🇪 Deutsch</option>
                  <option value="alice">🇫🇷 Français</option>
                </select>
                <ChevronDown className="w-3 h-3 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-300" />
              </div>
            </div>
          </div>
          
          <div className="shrink-0">
              {user && !user.isAnonymous ? (
                <span className="text-[10px] uppercase text-emerald-400 border border-emerald-500/30 px-2 py-1 rounded-full bg-emerald-500/10 tracking-widest">{user.email}</span>
              ) : (
                <button onClick={handleGoogleLogin} className="text-[10px] font-bold text-white border border-white/20 px-3 py-1.5 rounded-full bg-white/10 shadow-sm cursor-pointer">
                  Accedi con Google
                </button>
              )}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 pb-12 [&::-webkit-scrollbar]:hidden">
        <div className="grid grid-cols-2 gap-4 mb-6">
          {(() => { 
              const t = TUTORS.find(tu => tu.id === selectedTutorId) || TUTORS[0]; 
              return ( 
                <div onClick={() => startCall(t)} className="relative rounded-3xl overflow-hidden cursor-pointer bg-slate-900 border border-white/10 aspect-square flex flex-col shadow-xl">
                  <img src={t.image} alt={t.name} className="absolute inset-0 w-full h-full object-cover opacity-60" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent z-10" />
                  <div className="absolute bottom-0 left-0 right-0 p-4 z-20 flex justify-between items-end">
                    <div>
                      <h2 className="text-xl font-bold leading-tight text-white">{t.name}</h2>
                      <p className="text-[10px] text-slate-300">{t.role}</p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20"><ChevronRight className="w-4 h-4 text-white" /></div>
                  </div>
                </div> 
              ); 
          })()}

          <div onClick={() => setView('vocabulary')} className="relative rounded-3xl overflow-hidden cursor-pointer bg-slate-600 border border-white/10 aspect-square flex flex-col shadow-xl">
            <img src="https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400" className="absolute inset-0 w-full h-full object-cover opacity-40" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent z-10" />
            <div className="absolute bottom-0 left-0 right-0 p-4 z-20 flex justify-between items-end">
              <div>
<h2 className="text-lg font-bold text-amber-400">Vocaboli</h2>
                <p className="text-[10px] text-slate-300">A1 • A2 • B1 • B2 • C1 • C2</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center border border-amber-500/30"><BookOpen className="w-4 h-4 text-amber-300" /></div>
            </div>
          </div>

          <div onClick={() => setView('path')} className="relative rounded-3xl overflow-hidden cursor-pointer bg-slate-600 border border-white/10 aspect-square flex flex-col shadow-xl">
            <img src="https://images.unsplash.com/photo-1503220317375-aaad61436b1b?w=400" className="absolute inset-0 w-full h-full object-cover opacity-40" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent z-10" />
            <div className="absolute bottom-0 left-0 right-0 p-4 z-20 flex justify-between items-end">
              <div>
<h2 className="text-lg font-bold text-white">Percorso Guidato</h2>
                <p className="text-[10px] text-slate-300">Esplora gli argomenti</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-indigo-500/30 flex items-center justify-center border border-indigo-500/40"><Map className="w-4 h-4 text-indigo-200" /></div>
            </div>
          </div>

          <div onClick={() => dueFlashcardsCount > 0 ? startFlashcards() : setView('flashcards')} className={`relative rounded-3xl overflow-hidden cursor-pointer aspect-square flex flex-col shadow-xl border ${dueFlashcardsCount > 0 ? 'border-indigo-500 bg-indigo-950 shadow-indigo-500/20' : 'bg-slate-600 border-white/10'}`}>
            <img src="https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?w=400" className="absolute inset-0 w-full h-full object-cover opacity-30" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent z-10" />
            <div className="absolute bottom-0 left-0 right-0 p-4 z-20 flex justify-between items-end">
              <div>
                <h2 className="text-lg font-bold text-white">Flashcards SRS</h2>
                {dueFlashcardsCount > 0 ? (
                    <p className="text-[10px] text-white font-bold bg-indigo-600 px-1.5 py-0.5 rounded inline-block mt-1">🔥 {dueFlashcardsCount} in scadenza</p>
                ) : (
                    <p className="text-[10px] text-slate-300 font-medium mt-1">Nessun ripasso dovuto</p>
                )}
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center border border-slate-700"><Brain className="w-4 h-4 text-white" /></div>
            </div>
          </div>
        </div>

<div className="grid grid-cols-4 gap-2 mb-8">
          {/* 1. IMPARA VOCABOLI */}
          <div onClick={() => setView('learn_vocab')} className="bg-slate-900/80 border border-white/10 rounded-2xl aspect-square flex flex-col items-center justify-center cursor-pointer p-1.5 text-center shadow-md hover:bg-slate-800 transition-colors">
            <Lightbulb className="w-4 h-4 text-amber-400 mb-1" />
            <span className="text-[9px] font-bold text-slate-200 leading-tight">Impara<br/>Vocaboli</span>
          </div>

          {/* 2. PAROLE NOTE */}
          <div onClick={() => setView('known_words')} className="bg-slate-900/80 border border-white/10 rounded-2xl aspect-square flex flex-col items-center justify-center cursor-pointer p-1.5 text-center shadow-md hover:bg-slate-800 transition-colors">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 mb-1" />
            <span className="text-[9px] font-bold text-slate-200 leading-tight">Parole<br/>Note</span>
          </div>

          {/* 3. GRAMMAR PATH */}
          <div onClick={() => setView('grammar_path')} className="bg-slate-900/80 border border-white/10 rounded-2xl aspect-square flex flex-col items-center justify-center cursor-pointer p-1.5 text-center shadow-md hover:bg-slate-800 transition-colors">
            <BookA className="w-4 h-4 text-blue-400 mb-1" />
            <span className="text-[9px] font-bold text-slate-200 leading-tight">Grammar<br/>Path</span>
          </div>

          {/* 4. SUONI IPA */}
          <div onClick={() => setView('phonetics_path')} className="bg-slate-900/80 border border-white/10 rounded-2xl aspect-square flex flex-col items-center justify-center cursor-pointer p-1.5 text-center shadow-md hover:bg-slate-800 transition-colors">
            <Mic className="w-4 h-4 text-rose-400 mb-1" />
            <span className="text-[9px] font-bold text-slate-200 leading-tight">Suoni<br/>IPA</span>
          </div>
        </div>
        </div>

      {showResumeModal && (
        <div className="fixed inset-0 z-50 bg-slate-600/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 w-full max-w-sm shadow-2xl flex flex-col text-center">
            <Brain className="w-12 h-12 text-indigo-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Sessione Rilevata</h3>
            <p className="text-sm text-slate-300 mb-6">Hai un dialogo precedente in sospeso sul tema "{savedChatData?.topic}". Vuoi riprenderlo?</p>
            <div className="flex flex-col gap-3">
              <button onClick={resumeOldChat} className="w-full bg-indigo-600 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2"><RefreshCw className="w-4 h-4" /> Riprendi Conversazione</button>
           <button onClick={() => { setShowResumeModal(false); startNewChat(TUTORS.find(tu => tu.id === selectedTutorId)); }} className="w-full bg-slate-800 text-slate-300 font-semibold py-3.5 rounded-xl border border-white/5">Inizia Nuova Conversazione</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
