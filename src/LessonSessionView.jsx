import React from 'react';
import { ArrowLeft, Lightbulb, Send } from 'lucide-react';

export default function LessonSessionView({
  setView,
  cleanupCall,
  activeLesson,
  lessonMessages,
  isLessonLoading,
  lessonEndRef,
  fetchLessonResponse,
  lessonInputRef,
  textInput,
  setTextInput
}) {
  const isReview = activeLesson?.type === 'review';

  return (
    <div className="h-screen flex flex-col bg-gradient-to-b from-slate-900 to-slate-700 text-white font-sans overflow-hidden relative">
      <div className="pt-12 pb-4 px-4 shrink-0 flex items-center gap-3 border-b border-white/5 bg-slate-900/50 backdrop-blur-md z-20">
          <button onClick={() => { setView('home'); cleanupCall(); }} className="w-10 h-10 rounded-full bg-slate-600 border border-slate-700 flex items-center justify-center cursor-pointer hover:bg-slate-600 transition-colors shrink-0">
              <ArrowLeft className="w-5 h-5 text-slate-300" />
          </button>
          <div className="flex-1 min-w-0">
              <h1 className="text-lg font-bold tracking-tight text-white truncate">{activeLesson?.title}</h1>
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  {activeLesson?.category === 'grammar' ? (isReview ? 'Pratica Guidata' : 'Lezione di Grammatica') : 'Lezione di Fonetica'}
              </p>
          </div>
      </div>

      <div className="relative z-10 flex-1 overflow-y-auto px-4 pb-6 pt-6 flex flex-col [&::-webkit-scrollbar]:hidden">
          <div className="mt-auto space-y-6">
              {lessonMessages.map((msg, idx) => (
                  <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                      <div className={`group relative max-w-[90%] rounded-3xl px-5 py-4 text-[15px] leading-relaxed shadow-lg ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-br-sm border border-indigo-500/50' : 'bg-slate-600/80 text-slate-200 rounded-bl-sm border border-slate-600/50 whitespace-pre-wrap'}`}>
                          {msg.text}
                      </div>
                  </div>
              ))}
              
              {isLessonLoading && (
                  <div className="flex flex-col items-start">
                      <div className="max-w-[85%] rounded-3xl px-5 py-4 bg-slate-600/80 rounded-bl-sm border border-slate-600/50 flex gap-2">
                          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                      </div>
                  </div>
              )}
              <div ref={lessonEndRef} className="h-4" />
          </div>
      </div>

      {isReview && !isLessonLoading && (
          <div className="shrink-0 px-4 pb-6 pt-2 bg-slate-600/90 backdrop-blur-md border-t border-slate-800 flex flex-col gap-3">
              <button 
                  onClick={() => fetchLessonResponse('', 'hint')} 
                  className="self-center flex items-center gap-1.5 text-xs font-bold text-amber-300 bg-amber-500/10 border border-amber-500/30 px-4 py-1.5 rounded-full hover:bg-amber-500/20 transition-colors cursor-pointer shadow-sm"
              >
                  <Lightbulb className="w-4 h-4" /> Dammi un'idea
              </button>
              <form onSubmit={(e) => { e.preventDefault(); fetchLessonResponse(textInput, 'normal'); }} className="flex gap-2 w-full">
                  <input
                      ref={lessonInputRef}
                      type="text"
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder="Scrivi la tua frase qui..."
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-full py-3 pl-5 pr-4 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
                  />
                  <button type="submit" disabled={!textInput.trim() || isLessonLoading} className="w-12 h-12 shrink-0 bg-indigo-600 rounded-full flex items-center justify-center disabled:opacity-50 hover:bg-indigo-500 transition-colors cursor-pointer">
                      <Send className="w-5 h-5 text-white ml-1" />
                  </button>
              </form>
          </div>
      )}
      
      {!isReview && !isLessonLoading && (
          <div className="shrink-0 px-4 pb-6 pt-4 bg-slate-600/90 backdrop-blur-md border-t border-slate-800">
               <form onSubmit={(e) => { e.preventDefault(); fetchLessonResponse(textInput, 'normal'); }} className="flex gap-2 w-full">
                  <input
                      ref={lessonInputRef}
                      type="text"
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder="Hai domande su questa regola?"
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-full py-3 pl-5 pr-4 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
                  />
                  <button type="submit" disabled={!textInput.trim() || isLessonLoading} className="w-12 h-12 shrink-0 bg-slate-600 rounded-full flex items-center justify-center disabled:opacity-50 hover:bg-slate-600 transition-colors cursor-pointer">
                      <Send className="w-5 h-5 text-slate-400 ml-1" />
                  </button>
              </form>
          </div>
      )}
    </div>
  );
}