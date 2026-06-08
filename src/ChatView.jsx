import React from 'react';
import { Mic, X, ArrowLeft, Volume2, VolumeX, ChevronDown, ChevronUp, BookOpen, Info, BookA, MessageSquare, Languages, Turtle, Loader2, Check, Keyboard, Send, Plus, Zap } from 'lucide-react';
import { TOPICS } from './constants';

export default function ChatView(props) {
  const {
    tutor, selectedTopic, isAiSpeaking, micLang, setMicLang,
    showVocabMenu, setShowVocabMenu, vocabulary, activeBatch,
    audioEnabled, setAudioEnabled, lastCorrection, setLastCorrection,
    isListening, isLoading, reviewQueue, selectedText, setSelectedText,
    quickTranslation, isTranslatingSelection, isExtractingVocab,
    unlockAudio, speakTextWithGemini, handleSmartAddVocab,
    showExplanation, setShowExplanation, startClarificationChat,
    messages, handleTranslateFullMessage, renderMessageTextWithPhrases,
    liveTranscript, chatEndRef, showKeyboard, setShowKeyboard,
    autoMicMode, setAutoMicMode, toggleMicrophone, textInput,
    setTextInput, inputRef, fetchAIResponse, inputSourceRef, showTopicMenu,
    setShowTopicMenu, expandedLevel, setExpandedLevel, handleEndCall, handleTranslateSelectionContext
  } = props;

  return (
    <div className="h-screen flex flex-col bg-slate-600 text-white font-sans overflow-hidden relative">
      <div className="absolute inset-0 z-0">
        <img src={tutor.image} alt={tutor.name} className="w-full h-full object-cover opacity-10" />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900" />
      </div>

      <div className="relative z-10 pt-6 pb-2 px-4 flex justify-between items-center bg-slate-900/40 backdrop-blur-md border-b border-white/5 shrink-0">
        <button onClick={handleEndCall} className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/10 cursor-pointer shadow-md">
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        
        <div className="text-center flex flex-col items-center flex-1 px-2">
          <div className="flex items-center justify-center gap-2 mb-0.5 w-full">
            <h2 className="font-semibold text-base truncate">{tutor.name}</h2>
            <button onClick={() => setShowTopicMenu(true)} className="flex items-center gap-1 text-[10px] bg-white/10 border border-white/20 px-2 rounded-full transition-colors backdrop-blur-md cursor-pointer text-slate-200">
              <span className="truncate">{selectedTopic}</span>
              <ChevronDown className="w-3 h-3 text-slate-300"/>
            </button>
          </div>
          <p className="text-[9px] uppercase font-bold tracking-wider text-slate-400">
            {isAiSpeaking ? 'Sta parlando...' : 'Sessione attiva'}
          </p>
        </div>

        <div className="flex gap-1.5 shrink-0 items-center">
          <div className="flex bg-white/10 rounded-full p-0.5 h-8 items-center border border-white/20 shadow-sm">
            <button onClick={() => setMicLang('en-US')} className={`text-[9px] font-bold px-2 h-full rounded-full ${micLang === 'en-US' ? 'bg-indigo-600 text-white' : 'text-white/70'}`}>EN</button>
            <button onClick={() => setMicLang('it-IT')} className={`text-[9px] font-bold px-2 h-full rounded-full ${micLang === 'it-IT' ? 'bg-indigo-600 text-white' : 'text-white/70'}`}>IT</button>
          </div>
          <button onClick={() => setShowVocabMenu(!showVocabMenu)} className="w-8 h-8 rounded-full bg-white/10 border border-white/20 text-white flex items-center justify-center relative">
            <BookOpen className="w-4 h-4" />
            {Object.keys(vocabulary).length > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-slate-900 rounded-full text-[8px] font-bold flex items-center justify-center">{Object.keys(vocabulary).length}</span>}
          </button>
          <button onClick={() => setAudioEnabled(!audioEnabled)} className="w-8 h-8 rounded-full bg-white/10 border border-white/20 text-white flex items-center justify-center">
            {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-red-400" />}
          </button>
        </div>
      </div>

      {lastCorrection && !isListening && !isLoading && reviewQueue.length === 0 && !selectedText && (
        <div className="relative z-30 bg-gradient-to-r from-amber-600/95 to-amber-700/95 text-amber-50 p-4 border-b border-amber-500/50 shadow-lg animate-in slide-in-from-top-4 max-h-[45vh] overflow-y-auto [&::-webkit-scrollbar]:hidden shrink-0">
          <div className="flex gap-3 items-start relative max-w-xl mx-auto">
            <Info className="w-5 h-5 shrink-0 mt-0.5 text-amber-200" />
            <div className="flex-1">
             <p className="text-[10px] font-bold uppercase tracking-widest text-amber-200 mb-1">PROPOSTA MADRELINGUA</p>
              
              <div className="bg-amber-950/40 rounded-lg p-2.5 border border-amber-500/30 flex justify-between items-center mb-2 shadow-inner">
                <span className="text-sm font-bold text-white italic chat-bubble-text">"{lastCorrection.correction}"</span>
                <div className="flex gap-1 shrink-0">
                    <button onClick={() => { unlockAudio(); speakTextWithGemini(lastCorrection.correction, tutor.voice, false); }} className="p-1 bg-amber-700/50 rounded-full">
                       <Volume2 className="w-3.5 h-3.5 text-amber-100" />
                    </button>
                </div>
              </div>

              {lastCorrection.explanation && (
                <div className="flex gap-4 mt-1 items-center">
                  <button onClick={() => setShowExplanation(!showExplanation)} className="flex items-center gap-1 text-[11px] font-semibold text-amber-200 py-0.5">
                    <BookA className="w-3 h-3" /> Spiegazione dell'errore {showExplanation ? <ChevronUp className="w-3 h-3"/> : <ChevronDown className="w-3 h-3"/>}
                  </button>
                  <button onClick={() => startClarificationChat('correction', lastCorrection)} className="flex items-center gap-1 text-[11px] font-bold text-slate-900 bg-white px-2.5 py-1 rounded-full shadow-sm hover:bg-slate-100 transition-colors cursor-pointer">
                    <MessageSquare className="w-3 h-3 text-indigo-600" /> Chiedi all'AI
                  </button>
                </div>
              )}
              {showExplanation && lastCorrection.explanation && (
                <div className="mt-2 text-xs bg-black/30 p-2.5 rounded-lg border border-amber-500/20 text-amber-100 whitespace-pre-wrap chat-bubble-text">
                  {lastCorrection.explanation}
                </div>
              )}
            </div>
            <button onClick={() => setLastCorrection(null)} className="shrink-0 opacity-70 hover:opacity-100 bg-amber-900/50 p-1 rounded-full"><X className="w-3.5 h-3.5" /></button>
          </div>
        </div>
      )}

      <div className="relative z-10 flex-1 overflow-y-auto px-4 pb-4 pt-4 flex flex-col [&::-webkit-scrollbar]:hidden" style={{ maskImage: 'linear-gradient(to bottom, transparent, black 8%, black)', WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 8%, black)' }}>
        <div className="mt-auto space-y-4">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`group relative max-w-[85%] rounded-2xl px-4 py-3 text-sm md:text-base leading-relaxed shadow-lg ${msg.role === 'user' ? 'bg-indigo-600/90 text-white rounded-br-sm border border-indigo-500/50' : 'bg-slate-900/80 text-slate-100 rounded-bl-sm border border-white/10'}`}>
              
              <div className="flex justify-between items-start gap-4">
                  <p className="tracking-wide select-text chat-bubble-text flex-1">{renderMessageTextWithPhrases(msg.text, msg.role === 'model', msg.highlights)}</p>
                  
                  <div className="flex gap-1 shrink-0 items-center opacity-70 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={(e) => handleTranslateFullMessage(e, idx)} 
                        className="p-1 bg-slate-900/50 rounded hover:bg-slate-700/50 text-slate-300 border border-white/5 cursor-pointer"
                        title="Traduci intero messaggio"
                      >
                        <Languages className="w-3.5 h-3.5 text-indigo-300" />
                      </button>
                      
                      {msg.role === 'model' && (
                        <>
                          <button onClick={(e) => { e.stopPropagation(); unlockAudio(); speakTextWithGemini(msg.text, tutor.voice, false); }} className="p-1 bg-slate-900/50 rounded hover:bg-slate-700/50 text-white border border-white/5">
                             <Volume2 className="w-3.5 h-3.5 text-emerald-300" />
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); unlockAudio(); speakTextWithGemini(msg.text, tutor.voice, true); }} className="p-1 bg-slate-900/50 rounded hover:bg-slate-700/50 text-white border border-white/5">
                             <Turtle className="w-3.5 h-3.5 text-emerald-300" />
                          </button>
                        </>
                      )}
                  </div>
              </div>
              
              {msg.showTranslation && msg.translation && (
                <div className={`mt-3 pt-3 border-t text-sm font-medium ${msg.role === 'user' ? 'border-indigo-400/50 text-indigo-100' : 'border-slate-600/50 text-emerald-300'}`}>
                   <div className="flex justify-between items-start gap-2 whitespace-pre-wrap">
                     <span className="flex items-start gap-2 flex-1"><Languages className="w-4 h-4 mt-0.5 shrink-0 opacity-70" />{msg.translation}</span>
                   </div>
                </div>
              )}
            </div>
          </div>
          ))}
          
          {isListening && liveTranscript && (
            <div className="flex flex-col items-end"><div className="max-w-[85%] rounded-2xl px-4 py-3 bg-indigo-600/70 text-white/90 rounded-br-sm border border-indigo-500/40 italic shadow-lg">{liveTranscript} <span className="animate-pulse font-bold text-amber-300">...</span></div></div>
          )}
          {isLoading && (
            <div className="flex flex-col items-start">
              <div className="max-w-[85%] rounded-2xl px-5 py-4 bg-slate-900/80 rounded-bl-sm border border-white/10 flex gap-2">
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} className="h-2" />
        </div>
      </div>

      {showVocabMenu && (
        <div className="absolute top-20 right-4 w-72 bg-slate-900/95 border border-white/10 rounded-2xl p-4 z-50 shadow-2xl flex flex-col max-h-[60vh]">
          <div className="flex items-center justify-between mb-3 shrink-0">
              <h3 className="font-bold text-sm text-white">Focus Sessione Studio</h3>
              <button onClick={() => setShowVocabMenu(false)} className="text-slate-400 hover:text-white bg-slate-600/50 rounded-full p-1"><X className="w-4 h-4" /></button>
          </div>
          <div className="bg-slate-600/80 rounded-xl p-3 border border-white/5 shrink-0 mb-2">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] font-bold text-indigo-400 uppercase">🎯 Obiettivi Didattici ({activeBatch.length}/10)</span>
            </div>
            <div className="flex flex-wrap gap-1 mt-1">
               {activeBatch.map(key => (
                  <span key={key} className="text-[10px] bg-indigo-500/20 text-indigo-200 border border-indigo-500/30 px-2 py-0.5 rounded-full">{vocabulary[key]?.word}</span>
               ))}
            </div>
          </div>
          <div className="overflow-y-auto space-y-1 pr-1 flex-1 [&::-webkit-scrollbar]:hidden">
             {Object.entries(vocabulary).slice(0, 15).map(([k, d]) => (
                <div key={k} className="flex justify-between items-center text-xs bg-white/5 p-2 rounded">
                  <span className="font-bold text-amber-300 truncate">{d.word}</span>
                  <span className="text-[9px] text-slate-400 shrink-0">{d.translation}</span>
                </div>
             ))}
          </div>
        </div>
      )}

      <div className="relative z-20 bg-slate-900/95 backdrop-blur-xl rounded-t-[2rem] pt-5 pb-6 px-6 border-t border-white/10 flex flex-col items-center shrink-0 shadow-2xl">
        <div className="w-full max-w-sm">
          {selectedText ? (
               <div className="flex items-center justify-between bg-gradient-to-r from-amber-500 to-amber-600 rounded-2xl p-4 shadow-xl w-full border border-amber-400 animate-in slide-in-from-bottom-2">
                 <div className="flex flex-col overflow-hidden mr-2 flex-1">
                   <span className="text-amber-950 text-[10px] font-bold uppercase tracking-wider mb-0.5">Aggiungi al piano di studio:</span>
                   <div className="flex items-center gap-2">
                       <span className="text-white font-semibold truncate">"{selectedText}"</span>
                   </div>
                   <span className="text-amber-100/90 text-xs mt-1 flex items-center gap-2 font-medium">
                     {isTranslatingSelection ? <Loader2 className="w-3 h-3 animate-spin" /> : quickTranslation ? <>🇮🇹 {quickTranslation}</> : (
                        <button onClick={handleTranslateSelectionContext} className="bg-amber-700/50 hover:bg-amber-700/80 px-2 py-0.5 rounded text-[10px] font-bold text-white transition-colors cursor-pointer shadow-sm">
                          <Languages className="w-3 h-3 inline mr-1"/> Traduci
                        </button>
                     )}
                   </span>
                 </div>
                 <div className="flex gap-2 shrink-0 items-center">
                   <button disabled={isExtractingVocab} onClick={() => { window.getSelection().removeAllRanges(); setSelectedText(''); }} className="w-9 h-9 rounded-full bg-amber-700/50 flex items-center justify-center text-amber-100 cursor-pointer"><X className="w-4 h-4"/></button>
                   <button disabled={isExtractingVocab} onClick={() => handleSmartAddVocab(selectedText)} className="w-9 h-9 rounded-full bg-slate-900 flex items-center justify-center text-white shadow-md cursor-pointer"><Check className="w-4 h-4"/></button>
                 </div>
               </div>
          ) : !showKeyboard ? (
              <div className="flex flex-col items-center w-full">
                <div className="relative mb-3">
                  {isListening && <div className="absolute inset-0 rounded-full bg-indigo-500 animate-ping opacity-30" />}
                  <button
                    onClick={toggleMicrophone}
                    disabled={isLoading || reviewQueue.length > 0}
                    className={`relative z-10 w-16 h-16 rounded-full flex items-center justify-center shadow-lg ${autoMicMode ? 'bg-indigo-600 text-white' : 'bg-white text-slate-900'}`}
                  >
                    <Mic className="w-7 h-7" />
                  </button>
                </div>
                <div className="flex items-center text-slate-400 w-full justify-between px-2">
                   <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">{isListening ? 'Parla ora...' : 'Microfono in attesa'}</span>
                   <button onClick={() => { setShowKeyboard(true); setAutoMicMode(false); }} className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-widest bg-slate-800 border border-white/10 rounded-full px-3 py-1.5 text-slate-300">
                     <Keyboard className="w-3.5 h-3.5" /> Digita
                   </button>
                </div>
              </div>
          ) : (
              <div className="w-full flex flex-col gap-2">
                 <form onSubmit={(e) => { e.preventDefault(); fetchAIResponse(textInput); }} className="flex gap-2 w-full">
                  <div className="relative flex-1">
                      <input
                        ref={inputRef}
                        type="text"
                        value={textInput}
                        onChange={(e) => { setTextInput(e.target.value); inputSourceRef.current = 'typing'; }}
                        placeholder="Scrivi una frase..."
                        className="w-full bg-white/10 border border-white/20 rounded-full py-2.5 pl-4 pr-10 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-indigo-400 transition-all"
                        disabled={isLoading || reviewQueue.length > 0}
                      />
                      <button type="button" onClick={() => { setShowKeyboard(false); setAutoMicMode(true); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"><Mic className="w-4 h-4" /></button>
                    </div>
                    <button type="submit" disabled={!textInput.trim() || isLoading || reviewQueue.length > 0} className="w-10 h-10 shrink-0 bg-indigo-600 rounded-full flex items-center justify-center disabled:opacity-50 hover:bg-indigo-500 shadow-md">
                      <Send className="w-4 h-4 text-white ml-0.5" />
                    </button>
                  </form>
              </div>
          )}
        </div>
      </div>

      {showTopicMenu && (
        <div className="fixed inset-0 z-50 bg-slate-600/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-5 w-full max-w-sm shadow-2xl flex flex-col max-h-[75vh]">
            <div className="flex justify-between items-center mb-4 shrink-0">
              <h3 className="text-base font-bold text-white flex items-center gap-2">Scegli Scenario Guidato</h3>
              <button onClick={() => setShowTopicMenu(false)} className="text-slate-400 hover:text-white p-1"><X className="w-4 h-4"/></button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 [&::-webkit-scrollbar]:hidden">
              <button onClick={() => { setSelectedTopic('Chat libera'); setShowTopicMenu(false); }} className={`w-full text-left px-4 py-2.5 rounded-xl border ${selectedTopic === 'Chat libera' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-600 border-slate-700 text-slate-300'}`}>
                 <div className="font-bold text-sm">💬 Chat Libera</div>
              </button>
              {Object.entries(TOPICS).map(([level, topics]) => (
                <div key={level} className="bg-slate-600/30 border border-slate-700/50 rounded-xl overflow-hidden p-1">
                   <button onClick={() => setExpandedLevel(expandedLevel === level ? null : level)} className="w-full text-left px-3 py-1.5 font-bold text-xs text-slate-300 flex justify-between items-center">
                      {level} {expandedLevel === level ? <ChevronUp className="w-3 h-3"/> : <ChevronDown className="w-3 h-3"/>}
                   </button>
                   {expandedLevel === level && (
                      <div className="mt-1 space-y-1">
                         {topics.map(t => (
                            <button key={t.title} onClick={() => { setSelectedTopic(t.title); setShowTopicMenu(false); }} className={`w-full text-left px-2 py-2 rounded text-xs ${selectedTopic === t.title ? 'bg-indigo-500/20 text-indigo-300' : 'text-slate-400'}`}>
                               <div className="font-bold">{t.title}</div>
                            </button>
                         ))}
                      </div>
                   )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}