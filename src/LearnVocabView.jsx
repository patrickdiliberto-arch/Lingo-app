import React, { useState } from 'react';
import { ArrowLeft, Play, Brain, Check, MessageSquare, Loader2, Send, X, RefreshCw, Languages } from 'lucide-react';
import { TOPICS } from './constants';
import { createCompositeKey } from './helpers';

export default function LearnVocabView({ setView, apiKey, vocabulary, knownWords, handleSetVocabulary, handleSetKnownWords, speakTextWithGemini, tutor }) {
  const [level, setLevel] = useState('A1');
  const [topic, setTopic] = useState('');
  const [words, setWords] = useState([]);
  const [isLoadingWords, setIsLoadingWords] = useState(false);
  
  // Stati per la Chat AI
  const [activeWord, setActiveWord] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

// --- NUOVA FUNZIONE ANTI-BLOCCO (RETRY) ---
  const fetchWithRetry = async (url, options, retries = 3) => {
    const delays = [4000, 8000, 15000]; // Aspetta 4s, poi 8s, poi 15s se fallisce
    for (let i = 0; i < retries; i++) {
      try {
        const res = await fetch(url, options);
        if (res.status === 429 || res.status === 503) throw new Error('Sovraccarico');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res;
      } catch (error) {
        if (i === retries - 1) throw error;
        await new Promise(resolve => setTimeout(resolve, delays[i]));
      }
    }
  };

  // Genera le 4 parole escludendo quelle già in memoria
// Genera le 4 parole escludendo quelle già in memoria
  const fetchWords = async () => {
    setIsLoadingWords(true);
    setWords([]);
    
    // Raccogliamo le parole già conosciute o in studio per escluderle
    const excludedList = [...Object.values(vocabulary), ...Object.values(knownWords)]
      .map(item => item.word)
      .join(', ');

    // Aggiungiamo un ID casuale per ingannare la cache di Gemini e costringerlo a darci parole sempre nuove
    const randomSeed = Math.floor(Math.random() * 10000);

    const prompt = `[Richiesta #${randomSeed}] Genera 4 VOCABOLI inglesi NUOVI (singole parole, phrasal verbs o brevi espressioni idiomatiche) per il livello ${level}.
    ${topic ? `L'argomento deve essere: ${topic}.` : 'Scegli argomenti casuali adatti al livello.'}
    
    REGOLE FONDAMENTALI:
    - NON PROPORRE MAI frasi intere o regole grammaticali.
    - Proponi SOLO termini chiave (massimo 2-3 parole).
    - NON INCLUDERE QUESTE PAROLE: ${excludedList}.
    
    Rispondi SOLO ed ESCLUSIVAMENTE con un array JSON di 4 oggetti strutturati così: 
    [{"word": "vocabolo in inglese", "translation": "traduzione italiana corta"}]`;

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
      const payload = {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { 
          responseMimeType: "application/json", 
          temperature: 0.9 // Alziamo la creatività per avere più varietà
        }
      };

const res = await fetchWithRetry(url, { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(payload) 
      });
      
      if (!res.ok) {
        console.error("Errore server. Riprova tra qualche secondo per evitare il sovraccarico.");
        throw new Error("API Limit");
      }

      const data = await res.json();
      let rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "[]";
      
      // Pulizia forzata: se Gemini fa i capricci e inserisce codice Markdown, lo eliminiamo
      if (rawText.includes("```json")) {
        rawText = rawText.split("```json")[1].split("```")[0].trim();
      } else if (rawText.includes("```")) {
        rawText = rawText.split("```")[1].split("```")[0].trim();
      }

      const parsedWords = JSON.parse(rawText);
      const initializedWords = parsedWords.map(w => ({ ...w, status: 'idle', showTranslation: false }));
      setWords(initializedWords);
    } catch (err) {
      console.error("Errore generazione parole:", err);
      // Se fallisce, ripristiniamo le parole vuote per permettere di riprovare
      setWords([]);
    } finally {
      setIsLoadingWords(false);
    }
  };

  // Azioni pulsanti (Conosco / Da studiare)
  const handleWordAction = (index, action) => {
    const wordData = words[index];
    const key = createCompositeKey(wordData.word, wordData.translation);
    
    if (action === 'known') {
      handleSetKnownWords(prev => ({ ...prev, [key]: { word: wordData.word, translation: wordData.translation, addedAt: Date.now(), srsLevel: 'M', lastReviewedAt: Date.now() } }));
    } else if (action === 'study') {
      handleSetVocabulary(prev => ({ ...prev, [key]: { word: wordData.word, translation: wordData.translation, addedAt: Date.now(), srsLevel: 1, lastReviewedAt: 0, needsDisambiguation: false } }));
    }

    setWords(prev => prev.map((w, i) => i === index ? { ...w, status: 'saved' } : w));
  };

  const toggleTranslation = (index) => {
    setWords(prev => prev.map((w, i) => i === index ? { ...w, showTranslation: !w.showTranslation } : w));
  };

  // Avvio della Chat AI per la parola specifica
  const startAiChat = async (wordData) => {
    setActiveWord(wordData);
    setChatMessages([]);
    setIsChatLoading(true);

    const initialPrompt = `Sei un tutor di inglese amichevole. Stai insegnando l'espressione "${wordData.word}" (che significa "${wordData.translation}").
    1. Dai una spiegazione brevissima ed un esempio pratico in inglese.
    2. Chiudi il messaggio spronando l'utente a scrivere una frase di prova usando questa espressione.`;

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
      const payload = { contents: [{ parts: [{ text: initialPrompt }] }] };
    const res = await fetchWithRetry(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json();
      
      const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text || "Iniziamo a fare pratica!";
      setChatMessages([{ role: 'model', text: replyText }]);
    } catch (err) {
      setChatMessages([{ role: 'model', text: "Errore di connessione. Riprova." }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Gestione messaggi utente nella chat modale
  const sendChatMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userText = chatInput;
    const newMsgs = [...chatMessages, { role: 'user', text: userText }];
    setChatMessages(newMsgs);
    setChatInput('');
    setIsChatLoading(true);

    const promptContext = `L'utente sta facendo pratica con l'espressione "${activeWord.word}". 
    Valuta la frase appena scritta dall'utente: "${userText}". Se ci sono errori, correggilo dolcemente in italiano. Se è giusta, fagli i complimenti e continua la conversazione in inglese usando l'espressione.`;

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
      const apiHistory = newMsgs.map(m => ({ role: m.role, parts: [{ text: m.text }] }));
      
      // Sostituiamo l'ultimo messaggio per inglobare le direttive del tutor
      apiHistory[apiHistory.length - 1].parts[0].text = `${promptContext}\n\nFrase utente: ${userText}`;

      const payload = { contents: apiHistory };
     const res = await fetchWithRetry(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json();
      
      const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text || "Va bene!";
      setChatMessages(prev => [...prev, { role: 'model', text: replyText }]);
    } catch (err) {
      setChatMessages(prev => [...prev, { role: 'model', text: "Scusa, errore di rete." }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans relative">
      <header className="px-4 pt-12 pb-4 bg-slate-900/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <button onClick={() => setView('home')} className="p-2 -ml-2 rounded-full hover:bg-white/10 transition-colors">
            <ArrowLeft className="w-6 h-6 text-slate-300" />
          </button>
          <h1 className="text-xl font-bold tracking-tight text-white">Scopri Nuovi Vocaboli</h1>
          <div className="w-10"></div>
        </div>
        
        {/* Menu a tendina Livello e Argomento */}
        <div className="flex gap-2 mt-6">
          <select 
            value={level} onChange={(e) => setLevel(e.target.value)}
            className="flex-1 bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500"
          >
            <option value="A1">Livello A1</option>
            <option value="A2">Livello A2</option>
            <option value="B1">Livello B1</option>
            <option value="B2">Livello B2</option>
            <option value="C1">Livello C1</option>
            <option value="C2">Livello C2</option>
          </select>
          
         <select 
            value={topic} onChange={(e) => setTopic(e.target.value)}
            className="flex-1 bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500"
          >
            <option value="">Argomento Random</option>
            {Object.values(TOPICS).flat().map((t, idx) => (
              <option key={idx} value={t.title}>{t.title}</option>
            ))}
          </select>
        </div>

        <button 
          onClick={fetchWords} disabled={isLoadingWords}
          className="w-full mt-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl px-4 py-3 flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
        >
          {isLoadingWords ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
          {isLoadingWords ? 'Cerco parole...' : 'Proponi 4 Parole'}
        </button>
      </header>

      <main className="flex-1 p-4 overflow-y-auto space-y-4">
        {words.length === 0 && !isLoadingWords && (
          <div className="flex flex-col items-center justify-center h-48 text-slate-500">
            <Brain className="w-12 h-12 mb-3 opacity-20" />
            <p>Seleziona i parametri e clicca per iniziare.</p>
          </div>
        )}

        {/* Griglia delle parole proposte */}
        {words.map((w, idx) => (
          <div key={idx} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col gap-4 relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-2xl font-bold text-white mb-1">{w.word}</h3>
                {w.showTranslation ? (
                  <p className="text-indigo-400 font-medium">{w.translation}</p>
                ) : (
                  <p className="text-slate-500 italic text-sm">Traduzione nascosta</p>
                )}
              </div>
              <div className="flex gap-2">
                <button onClick={() => toggleTranslation(idx)} className="p-2 bg-slate-800 text-slate-300 rounded-full hover:bg-slate-700">
                  <Languages className="w-4 h-4" />
                </button>
                <button onClick={() => speakTextWithGemini(w.word, tutor?.voice || 'Aoede')} className="p-2 bg-slate-800 text-indigo-400 rounded-full hover:bg-slate-700">
                  <Play className="w-4 h-4 ml-0.5" />
                </button>
              </div>
            </div>

            {w.status === 'idle' ? (
              <div className="grid grid-cols-3 gap-2 mt-2">
                <button onClick={() => handleWordAction(idx, 'known')} className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-xl py-2 flex items-center justify-center gap-1">
                  <Check className="w-4 h-4" /> Conosco
                </button>
                <button onClick={() => handleWordAction(idx, 'study')} className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-xl py-2 flex items-center justify-center gap-1">
                  <Brain className="w-4 h-4" /> Studia
                </button>
                <button onClick={() => startAiChat(w)} className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-2 flex items-center justify-center gap-1 shadow-lg shadow-indigo-500/20">
                  <MessageSquare className="w-4 h-4" /> Chat AI
                </button>
              </div>
            ) : (
              <div className="bg-slate-800/50 rounded-xl p-3 text-center text-sm text-slate-400 flex items-center justify-center gap-2">
                <Check className="w-4 h-4 text-emerald-500" /> Aggiunta all'archivio
              </div>
            )}
          </div>
        ))}
      </main>

      {/* Modal Chat AI per singola parola */}
      {activeWord && (
        <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col animate-in slide-in-from-bottom-4 duration-300">
          <header className="px-4 py-4 bg-slate-900 border-b border-white/5 flex items-center justify-between shrink-0">
            <div>
              <h3 className="font-bold text-white flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-indigo-400" /> Esercitati con l'AI
              </h3>
              <p className="text-xs text-slate-400">Argomento: {activeWord.word}</p>
            </div>
            <button onClick={() => setActiveWord(null)} className="p-2 bg-slate-800 text-slate-300 rounded-full">
              <X className="w-5 h-5" />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-br-sm' : 'bg-slate-800 text-slate-200 rounded-bl-sm'} whitespace-pre-wrap`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isChatLoading && (
              <div className="flex items-center gap-2 bg-slate-800 rounded-2xl rounded-bl-sm px-4 py-3 w-fit">
                <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />
                <span className="text-sm text-slate-400">Scrivendo...</span>
              </div>
            )}
          </div>

          <div className="p-4 bg-slate-900 border-t border-white/5 shrink-0">
            <form onSubmit={sendChatMessage} className="flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Scrivi una frase usando l'espressione..."
                className="flex-1 bg-slate-950 border border-slate-700 rounded-full py-3 px-5 text-white text-sm focus:outline-none focus:border-indigo-500"
                disabled={isChatLoading}
              />
              <button 
                type="submit" 
                disabled={!chatInput.trim() || isChatLoading} 
                className="w-12 h-12 shrink-0 bg-indigo-600 rounded-full flex items-center justify-center disabled:opacity-50 hover:bg-indigo-500 transition-colors"
              >
                <Send className="w-5 h-5 text-white ml-1" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}