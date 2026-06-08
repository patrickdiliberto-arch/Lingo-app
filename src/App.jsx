import React, { useState, useEffect, useRef } from 'react';
import { Mic, X, ArrowLeft, Volume2, VolumeX, Sparkles, ChevronRight, Info, Keyboard, Send, Languages, BookOpen, Check, Loader2, Turtle, BookA, ChevronDown, ChevronUp, Copy, Power, RefreshCw, AlertCircle, Trash2, MessageSquare, Map, CheckCircle2, Play, Milestone, Trophy, ListChecks, BookMarked, Brain, RotateCcw, XCircle, Crown, Lightbulb, Zap, Plus } from 'lucide-react';

// IMPORT DEI COMPONENTI VISIVI
import ChatView from './ChatView';
import FlashcardsView from './FlashcardsView';
import HomeView from './HomeView';
import GrammarPathView from './GrammarPathView';
import PhoneticsPathView from './PhoneticsPathView';
import KnownWordsView from './KnownWordsView';
import VocabularyView from './VocabularyView';
import LessonSessionView from './LessonSessionView';
import LessonSummaryView from './LessonSummaryView';
import GuidedPathView from './GuidedPathView';
import LearnVocabView from './LearnVocabView';

// IMPORT DEI FILE ESTERNI
import { auth, db, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, doc, setDoc, onSnapshot } from './firebase';
import { pcmToWav, formatDateDDMMYY, getReviewInterval, createCompositeKey, migrateVocabData, migrateKnownData } from './helpers';
import { TUTORS, TOPICS, GRAMMAR_BY_LEVEL, GRAMMAR_MATRIX, PHONETICS_DATA } from './constants';

import { API_KEY } from './config';
const apiKey = API_KEY;

export default function App() {
  const [user, setUser] = useState(null);
  const [authState, setAuthState] = useState('loading');
  const [view, setView] = useState('home');
  const [tutor, setTutor] = useState(null);
  const [selectedTutorId, setSelectedTutorId] = useState('sarah');  
  
  const [progress, setProgress] = useState({});
  const [messages, setMessages] = useState([]); 
  const [hasSavedChat, setHasSavedChat] = useState(false);
  const [savedChatData, setSavedChatData] = useState(null);
  const [showResumeModal, setShowResumeModal] = useState(false);  
  const [isListening, setIsListening] = useState(false);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [liveTranscript, setLiveTranscript] = useState('');
  const [micLang, setMicLang] = useState('en-US'); 
  
  const [autoMicMode, setAutoMicMode] = useState(false);
  const [lastCorrection, setLastCorrection] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);
  
  const [vocabulary, setVocabulary] = useState({});
  const [knownWords, setKnownWords] = useState({});
  const [sessionVocabulary, setSessionVocabulary] = useState({});
  const [summaryChoices, setSummaryChoices] = useState({});

  const [reviewQueue, setReviewQueue] = useState([]); 
  const [showVocabMenu, setShowVocabMenu] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [isExtractingVocab, setIsExtractingVocab] = useState(false);
  const [isReviewEnabled, setIsReviewEnabled] = useState(true);
  
  const [quickTranslation, setQuickTranslation] = useState('');
  const [isTranslatingSelection, setIsTranslatingSelection] = useState(false);
  const [exampleTranslationState, setExampleTranslationState] = useState({});
  const [generatingExamples, setGeneratingExamples] = useState({});

  const [disambiguationKey, setDisambiguationKey] = useState(null); 
  const [disambiguationOptions, setDisambiguationOptions] = useState([]); 
  const [selectedDisambiguation, setSelectedDisambiguation] = useState(null);
  const [disambiguationList, setDisambiguationList] = useState('vocab'); 
  
  const [keyToDelete, setKeyToDelete] = useState(null);
  const [showTopicMenu, setShowTopicMenu] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState('Chat libera');
  const [expandedLevel, setExpandedLevel] = useState(null);
  
  const [topicTargets, setTopicTargets] = useState([]);
  const [digestedTopicWords, setDigestedTopicWords] = useState([]);

  const [flashcardQueue, setFlashcardQueue] = useState([]);
  const [showCardBack, setShowCardBack] = useState(false);
  const [showGrammarModal, setShowGrammarModal] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null); 
  const [lessonMessages, setLessonMessages] = useState([]);
  const [isLessonLoading, setIsLessonLoading] = useState(false);

  const [showClarificationModal, setShowClarificationModal] = useState(false);
  const [clarificationContext, setClarificationContext] = useState(null);
  const [clarificationMessages, setClarificationMessages] = useState([]);
  const [isClarificationLoading, setIsClarificationLoading] = useState(false);
  const [clarificationInput, setClarificationInput] = useState('');

  const clarificationEndRef = useRef(null);
  const transcriptRef = useRef('');
  const recognitionRef = useRef(null);
  const speechTimeoutRef = useRef(null);
  const chatEndRef = useRef(null);
  const lessonEndRef = useRef(null);
  const selectionTimeoutRef = useRef(null);
  const lastSelectedTextRef = useRef('');
  const isExtractingVocabRef = useRef(false);
  const inputRef = useRef(null);
  const lessonInputRef = useRef(null);
  
  const vocabRef = useRef(vocabulary);
  const knownRef = useRef(knownWords);
  const inputSourceRef = useRef('typing');

  const audioRef = useRef(null);
  const audioQueueRef = useRef([]);
  const isPlayingRef = useRef(false);
  const currentAudioSessionRef = useRef(0);
  const fetchAIResponseRef = useRef(null);
  const audioAbortControllerRef = useRef(null);

  useEffect(() => { vocabRef.current = vocabulary; }, [vocabulary]);
  useEffect(() => { knownRef.current = knownWords; }, [knownWords]);
  useEffect(() => { isExtractingVocabRef.current = isExtractingVocab; }, [isExtractingVocab]);

  // PUNTO 5: HELPER PER CACHE LOCALE BILINGUE
  const checkLocalDictionary = (text) => {
    const cleanText = text.toLowerCase().trim();
    const allWords = [ ...Object.values(vocabRef.current), ...Object.values(knownRef.current) ];
    const found = allWords.find(w => w.word === cleanText);
    return found ? found.translation : null;
  };

  useEffect(() => {
    clarificationEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [clarificationMessages, isClarificationLoading]);

  // Riscaldatore per caricare le voci Cloud di alta qualità
  useEffect(() => {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.getVoices();
    };
  }, []);

  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
    } catch (err) {
      console.error("Login fallito:", err);
    }
  };

  useEffect(() => {
    if (!user) return;
    
    const vRef = doc(db, 'users', user.uid, 'LingoData', 'vocabulary');
const unsubVocab = onSnapshot(vRef, (docSnap) => {
      if (docSnap.exists()) {
        setVocabulary(migrateVocabData(docSnap.data().words || {}));
      } else {
        setVocabulary({});
      }
    }, (err) => console.error("Errore sync vocab:", err));
    const pRef = doc(db, 'users', user.uid, 'LingoData', 'progress');
    const unsubProgress = onSnapshot(pRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data().completedTopics || {};
        setProgress(data);
        try { localStorage.setItem('lingo_progress', JSON.stringify(data)); } catch(e){}
      } else {
        try {
          const localData = JSON.parse(localStorage.getItem('lingo_progress') || '{}');
          if (Object.keys(localData).length > 0) setDoc(pRef, { completedTopics: localData });
        } catch(e){}
      }
    }, (err) => console.error("Errore sync progress:", err));

    const kRef = doc(db, 'users', user.uid, 'LingoData', 'knownWords');
    const unsubKnown = onSnapshot(kRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = migrateKnownData(docSnap.data().words || {});
        setKnownWords(data);
      } else {
        setKnownWords({});
      }
    }, (err) => console.error("Errore sync known:", err));

    const chatRef = doc(db, 'users', user.uid, 'LingoData', 'lastChat');
    const unsubChat = onSnapshot(chatRef, (docSnap) => {
      if (docSnap.exists() && docSnap.data().messages?.length > 0) {
        setSavedChatData(docSnap.data());
        setHasSavedChat(true);
      } else {
        setHasSavedChat(false);
        setSavedChatData(null);
      }
    }, (err) => console.error("Errore recupero chat:", err));

    return () => { unsubVocab(); unsubProgress(); unsubKnown(); unsubChat(); };
  }, [user]);

  const updateVocabInDb = async (newVocab) => {
    if (!auth.currentUser) return;
    try {
      const vRef = doc(db, 'users', auth.currentUser.uid, 'LingoData', 'vocabulary');
      await setDoc(vRef, { words: newVocab });
    } catch (err) { console.error(err); }
  };

  const handleSetVocabulary = (updaterOrValue) => {
    setVocabulary(prev => {
      const next = typeof updaterOrValue === 'function' ? updaterOrValue(prev) : updaterOrValue;
      updateVocabInDb(next);
      return next;
    });
  };

  const handleSetKnownWords = (updaterOrValue) => {
    setKnownWords(prev => {
      const next = typeof updaterOrValue === 'function' ? updaterOrValue(prev) : updaterOrValue;
      if (auth.currentUser) {
        const kRef = doc(db, 'users', auth.currentUser.uid, 'LingoData', 'knownWords');
        setDoc(kRef, { words: next }).catch(err => console.error(err));
      }
      return next;
    });
  };

  const markTopicCompleted = async (topicTitle) => {
    if (progress[topicTitle]) return; 
    const newProgress = { ...progress, [topicTitle]: true };
    setProgress(newProgress);
    
    if (!auth.currentUser) return;
    try {
      const pRef = doc(db, 'users', auth.currentUser.uid, 'LingoData', 'progress');
      await setDoc(pRef, { completedTopics: newProgress });
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    if (showKeyboard && !isLoading && reviewQueue.length === 0 && view === 'call') {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else if (view === 'lesson_session' && activeLesson?.type === 'review' && !isLessonLoading) {
      setTimeout(() => lessonInputRef.current?.focus(), 50);
    }
  }, [showKeyboard, isLoading, reviewQueue.length, view, isLessonLoading, activeLesson]);

  useEffect(() => {
    let timer;
    if (autoMicMode && !isLoading && !isAiSpeaking && !isListening && !showKeyboard && reviewQueue.length === 0 && !selectedText && view === 'call') {
        timer = setTimeout(() => {
            try {
                recognitionRef.current?.start();
                setIsListening(true);
            } catch (e) {}
        }, 300);
    }
    return () => clearTimeout(timer);
  }, [autoMicMode, isLoading, isAiSpeaking, isListening, showKeyboard, reviewQueue.length, selectedText, view]);

const getDueCards = () => {
      const now = Date.now();
      return Object.keys(vocabulary).filter(k => {
          const w = vocabulary[k];
          
          // 1. Escludi parole mancanti, già masterizzate o da disambiguare
          if (!w || w.srsLevel === 'M' || w.needsDisambiguation) return false;
          
          const level = w.srsLevel || 1;
          
          // 2. Cattura la data dell'ultimo ripasso, supportando anche i campi del vecchio DB
          const lastRev = w.lastReviewedAt || w.lastReviewed || 0;
          
          // 3. FORZATURA: Se la parola non è mai stata ripassata (0), mostrala SUBITO
          if (lastRev === 0) return true;
          
          const interval = getReviewInterval(level);
          return now >= (lastRev + interval);
      });
  };

  const startFlashcards = () => {
      const due = getDueCards();
      setFlashcardQueue(due.sort(() => Math.random() - 0.5));
      setShowCardBack(false);
      setView('flashcards');
  };

const handleFlashcardAnswer = (isCorrect, isMastered = false) => {
      const currentKey = flashcardQueue[0];
      const cardData = vocabulary[currentKey];

      if (!cardData) return;

      let newLevel = cardData.srsLevel || 1;
      
      if (isMastered) {
          newLevel = 'M';
      } else if (isCorrect) {
          newLevel = (newLevel === 8) ? 8 : newLevel + 1;
      } else {
          newLevel = 1; 
      }

      if (newLevel === 'M') {
          handleSetKnownWords(prev => ({
              ...prev,
              [currentKey]: { ...cardData, srsLevel: 'M', lastReviewedAt: Date.now() }
          }));
          handleSetVocabulary(prev => {
              const next = { ...prev };
              delete next[currentKey];
              return next;
          });
      } else {
          handleSetVocabulary(prev => ({
              ...prev,
              [currentKey]: { ...cardData, srsLevel: newLevel, lastReviewedAt: Date.now() }
          }));
      }

      setShowCardBack(false);
      setFlashcardQueue(q => q.slice(1));
  };

  const handleExampleClick = async (key, isKnownList = false) => {
    if (window.getSelection().toString().trim().length > 0) return;

    const list = isKnownList ? knownWords : vocabulary;
    const currentExample = list[key]?.example;
    if (!currentExample) return;

    const currentState = exampleTranslationState[key] || {};
    if (currentState.text) {
       setExampleTranslationState(prev => ({ ...prev, [key]: { ...currentState, show: !currentState.show } }));
       return;
    }

    setExampleTranslationState(prev => ({ ...prev, [key]: { ...currentState, show: true, isTranslating: true } }));

    try {
       const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
       const payload = {
         contents: [{ parts: [{ text: `Traduci in italiano in modo naturale: "${currentExample}". Fornisci SOLO la traduzione.` }] }],
         generationConfig: { responseMimeType: "text/plain" }
       };
       const data = await fetchWithBackoff(url, payload, 1);
       const translatedText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

       setExampleTranslationState(prev => ({ ...prev, [key]: { show: true, isTranslating: false, text: translatedText } }));
    } catch (err) {
       setExampleTranslationState(prev => ({ ...prev, [key]: { show: true, isTranslating: false, text: "Errore di traduzione." } }));
    }
  };

  const openDisambiguation = (key, listType = 'vocab') => {
      setDisambiguationList(listType);
      const list = listType === 'known' ? knownWords : vocabulary;
      setDisambiguationKey(key);
      setDisambiguationOptions(list[key]?.options || []);
      setSelectedDisambiguation(null);
  };

  const confirmDisambiguation = () => {
      if (!selectedDisambiguation || !disambiguationKey) return;
      
      const updateFn = prev => {
          const next = { ...prev };
          const oldData = next[disambiguationKey];
          if (!oldData) return next;
          
          delete next[disambiguationKey];
          const newKey = createCompositeKey(oldData.word, selectedDisambiguation);
          
          next[newKey] = { 
              ...oldData, 
              translation: selectedDisambiguation, 
              needsDisambiguation: false, 
              options: null 
          };
          return next;
      };

      if (disambiguationList === 'known') {
          handleSetKnownWords(updateFn);
      } else {
          handleSetVocabulary(updateFn);
      }
      setDisambiguationKey(null);
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, liveTranscript, isLoading, lastCorrection]);

  useEffect(() => {
      lessonEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lessonMessages, isLessonLoading]);

  // PUNTO 2: SELEZIONE E PULSANTE FLUTTUANTE
  useEffect(() => {
    const handleSelectionChange = () => {
      if (selectionTimeoutRef.current) clearTimeout(selectionTimeoutRef.current);
      
      selectionTimeoutRef.current = setTimeout(() => {
        const selection = window.getSelection();
        const text = selection.toString().trim();
        
        if (text.length > 0 && text.length < 80) {
          const bubbleNode = selection.anchorNode?.parentElement?.closest('.chat-bubble-text');
          
          if (bubbleNode) {
            if (text !== lastSelectedTextRef.current) {
              lastSelectedTextRef.current = text;
              setSelectedText(text);
              setQuickTranslation('');
              // RIMOSSA CHIAMATA API AUTOMATICA: Il pulsante contestuale chiamerà handleTranslateSelectionContext
            }
            return;
          }
        }
        
        if (!isExtractingVocabRef.current && !isTranslatingSelection) {
           lastSelectedTextRef.current = '';
           setSelectedText('');
           setQuickTranslation('');
        }
      }, 300); 
    };

    document.addEventListener('selectionchange', handleSelectionChange);
    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);
      if (selectionTimeoutRef.current) clearTimeout(selectionTimeoutRef.current);
    };
  }, [isTranslatingSelection]);

  // PUNTO 2 e 5: GESTIONE TRADUZIONE SU RICHIESTA (Passare al ChatView)
  const handleTranslateSelectionContext = async () => {
    if (!selectedText) return;
    setIsTranslatingSelection(true);

    // Controlla dizionario locale (Cache)
    const cachedTranslation = checkLocalDictionary(selectedText);
    if (cachedTranslation) {
        setQuickTranslation(cachedTranslation);
        setIsTranslatingSelection(false);
        return;
    }

    const selection = window.getSelection();
    const contextText = selection.anchorNode?.parentElement?.closest('.chat-bubble-text')?.textContent || selectedText;

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
      const payload = {
        contents: [{ parts: [{ text: `L'espressione da tradurre è: "${selectedText}".\nSi trova in questo contesto: "${contextText}".\nTraduci l'espressione in italiano in modo conciso e diretto (max 3-4 parole). Restituisci SOLO la traduzione.` }] }],
        generationConfig: { responseMimeType: "text/plain" }
      };
      const data = await fetchWithBackoff(url, payload, 1);
      const translation = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (translation) setQuickTranslation(translation);
    } catch (err) {
      setQuickTranslation('Errore traduzione');
    } finally {
      setIsTranslatingSelection(false);
    }
  };

const fetchWithBackoff = async (url, payload, retries = 4, signal = null) => {
    // TEMPI DI ATTESA AUMENTATI PER EVITARE L'ERRORE 503 E 429
    const delays = [4000, 8000, 12000, 20000]; 
    for (let i = 0; i < retries; i++) {
      try {
        const controller = new AbortController();
        // Aumentato il tempo prima che la richiesta venga considerata "scaduta"
        const timeoutId = setTimeout(() => controller.abort(), 20000); 
        
        const options = { 
            method: 'POST', 
            headers: { 'Content-Type': 'application/json' }, 
            body: JSON.stringify(payload),
            signal: signal || controller.signal
        };
        
        const response = await fetch(url, options);
        clearTimeout(timeoutId);
        
        if (response.status === 429 || response.status === 503) {
            throw new Error('Server sovraccarico');
        }
        
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return await response.json();
      } catch (error) {
        if (i === retries - 1) throw error;
        await new Promise(res => setTimeout(res, delays[i]));
      }
    }
  };

  const unlockAudio = () => {
    if (audioRef.current && !isPlayingRef.current) {
        audioRef.current.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
        audioRef.current.play().catch(() => {});
    }
    
    if ('speechSynthesis' in window) {
        const silentUtterance = new SpeechSynthesisUtterance('');
        silentUtterance.volume = 0;
        window.speechSynthesis.speak(silentUtterance);
    }
  };

  const playNextAudio = () => {
    if (audioQueueRef.current.length === 0) {
        isPlayingRef.current = false;
        setIsAiSpeaking(false);
        return;
    }
    
    isPlayingRef.current = true;
    const audioUrl = audioQueueRef.current.shift();
    
    if (audioRef.current) {
        audioRef.current.src = audioUrl;
        audioRef.current.onended = () => { URL.revokeObjectURL(audioUrl); playNextAudio(); };
        audioRef.current.onerror = () => { URL.revokeObjectURL(audioUrl); playNextAudio(); };
        
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) playPromise.catch(e => { playNextAudio(); });
    }
  };

  // PUNTO 1: TTS AUDIO OTTIMIZZATO IN SINGOLO CHUNK
  const speakTextWithGemini = async (text, voiceName, isSlow = false) => {
    if (!audioEnabled || !text) return;
    
    if (audioAbortControllerRef.current) {
        audioAbortControllerRef.current.abort();
    }
    audioAbortControllerRef.current = new AbortController();
    const signal = audioAbortControllerRef.current.signal;
    
    currentAudioSessionRef.current += 1;
    const session = currentAudioSessionRef.current;

    audioQueueRef.current = [];
    isPlayingRef.current = false;
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.onended = null; }

    setIsAiSpeaking(true);

    let chunks = [];
    // Divisione del testo ritardata solo ai casi in cui supera 500 caratteri
if (!isSlow && text.length > 800) {
        chunks = text.match(/[^.!?]+[.!?]+["'\s]*|.+/g) || [text];
    } else {
        chunks = [text];
    }
    chunks = chunks.map(c => c.trim()).filter(c => c.length > 0);

    if (chunks.length === 0) { setIsAiSpeaking(false); return; }

    const fetchAudioChunk = async (textChunk) => {
      const promptText = isSlow ? `Say very slowly and clearly: ${textChunk}` : textChunk;
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${apiKey}`;
      
      const payload = {
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: { 
            responseModalities: ["AUDIO"], 
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceName || "Aoede" } } } 
        }
      };
      
      const data = await fetchWithBackoff(url, payload, 2, signal);
      const inlineData = data.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      
      if (inlineData) {
        const base64Data = inlineData.data;
        const sampleRate = parseInt((inlineData.mimeType.match(/rate=(\d+)/) || [])[1] || 24000, 10);
        const binaryString = window.atob(base64Data);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
        const pcmData = new Int16Array(bytes.buffer);
        const wavBlob = pcmToWav(pcmData, sampleRate); 
        return URL.createObjectURL(wavBlob);
      }
      return null;
    };

    try {
        const firstUrl = await fetchAudioChunk(chunks[0]);
        if (session !== currentAudioSessionRef.current) return;
        if (firstUrl) { audioQueueRef.current.push(firstUrl); playNextAudio(); }
    } catch(e) { 
        if (e.name !== 'AbortError') setIsAiSpeaking(false); 
    }

for (let i = 1; i < chunks.length; i++) {
      try {
          // PAUSA AUMENTATA A 4.5 SECONDI: è il minimo indispensabile 
          // per il piano gratuito di Gemini senza far bloccare l'app
          await new Promise(resolve => setTimeout(resolve, 4500));
          
          const url = await fetchAudioChunk(chunks[i]);
          if (session !== currentAudioSessionRef.current) return; 
          if (url) {
              audioQueueRef.current.push(url);
              if (!isPlayingRef.current) playNextAudio();
          }
      } catch(e) {
          console.error("Errore generazione audio:", e);
      }
  }
  };

  const handleGenerateExample = async (key, isKnownList = false) => {
    const list = isKnownList ? knownWords : vocabulary;
    const data = list[key];
    if (!data || data.needsDisambiguation) return; 

    setGeneratingExamples(prev => ({ ...prev, [key]: true }));

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
      const payload = {
        contents: [{ parts: [{ text: `Analizza la parola "${data.word}" sapendo che in questo specifico contesto significa: "${data.translation || ''}". Fornisci una risposta JSON con queste chiavi esatte: "phonetics" (la trascrizione fonetica IPA tra barre, es. /wɜːd/) e "example" (una singola frase semplice e breve in lingua originale senza formattazione, max 10 parole, che usi il termine con questo significato). Non inserire blocchi di codice Markdown.` }] }],
        generationConfig: {
          temperature: 0.3,
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: { 
              phonetics: { type: "STRING" }, 
              example: { type: "STRING" } 
            },
            required: ["phonetics", "example"]
          }
        }
      };
      const res = await fetchWithBackoff(url, payload);
      const rawText = res.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
      const parsed = JSON.parse(rawText);

      if (parsed.example) {
        const exampleText = parsed.example.trim().replace(/^["']|["']$/g, '');
        const phoneticsText = parsed.phonetics || '';
        
        if (isKnownList) {
          handleSetKnownWords(prev => ({ ...prev, [key]: { ...prev[key], example: exampleText, phonetics: phoneticsText } }));
        } else {
          handleSetVocabulary(prev => ({ ...prev, [key]: { ...prev[key], example: exampleText, phonetics: phoneticsText } }));
        }
      }
    } catch (err) {
      console.error("Errore generazione esempio IPA:", err);
    } finally {
      setGeneratingExamples(prev => ({ ...prev, [key]: false }));
    }
  };

const handleSmartAddVocab = async (rawSelection, explicitTranslation = null) => {
    setIsExtractingVocab(true);
    let translation = (explicitTranslation || quickTranslation || '').trim().toLowerCase();
    
    // 1. Evita di salvare i messaggi di errore nel database
    if (translation.includes('errore')) {
        translation = '';
    }

    const cleanRaw = rawSelection.toLowerCase().trim();
    
    // Controlla prima il dizionario locale
    let cachedLemma = null;
    let cachedTrans = translation;

    const checkCache = (list) => {
         for (const key in list) {
             if (list[key].word === cleanRaw) {
                 cachedLemma = list[key].word;
                 if (!cachedTrans) cachedTrans = list[key].translation;
             }
         }
    };
    checkCache(vocabRef.current);
    checkCache(knownRef.current);

    if (cachedLemma) {
         const newKey = createCompositeKey(cachedLemma, cachedTrans || '');
         handleSetVocabulary(prev => ({ 
           ...prev, 
           [newKey]: { 
             word: cachedLemma,
             translation: cachedTrans || '',
             count: prev[newKey]?.count || 0, 
lastReviewedAt: prev[newKey]?.lastReviewedAt || 0,
needsDisambiguation: false, 
             addedAt: Date.now()
           } 
         }));
         handleSetKnownWords(prev => { const n = {...prev}; delete n[newKey]; return n; });
         setIsExtractingVocab(false);
         window.getSelection().removeAllRanges();
         lastSelectedTextRef.current = '';
         setSelectedText('');
         setQuickTranslation('');
         return;
    }

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
      
      let promptText = "";
      let isJson = false;

      // 2. Se manca la traduzione, chiediamo a Gemini di calcolarla al volo insieme al lemma!
      if (!translation) {
          promptText = `Analizza l'espressione: "${rawSelection}". Restituisci un JSON con due chiavi: "lemma" (la forma base singolare o infinito) e "translation" (la traduzione in italiano in massimo 3 parole).`;
          isJson = true;
      } else {
          promptText = `Estrai il LEMMA (forma base singolare o infinito) in lingua originale di questa espressione: "${rawSelection}". Restituisci SOLO il lemma in minuscolo, senza punteggiatura o commenti.`;
      }

      const payload = {
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: isJson ? { responseMimeType: "application/json" } : { responseMimeType: "text/plain" }
      };

      const data = await fetchWithBackoff(url, payload);
      let baseForm = "";

      if (isJson) {
          const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
          const parsed = JSON.parse(rawText);
          baseForm = (parsed.lemma || cleanRaw).toLowerCase().replace(/[.,!?";:()]/g, '');
          translation = (parsed.translation || '').toLowerCase();
      } else {
          baseForm = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim().toLowerCase().replace(/[.,!?";:()]/g, '');
      }
      
      if (baseForm) {
        const newKey = createCompositeKey(baseForm, translation);
        
        handleSetVocabulary(prev => ({ 
          ...prev, 
          [newKey]: { 
            word: baseForm,
            translation: translation,
            count: prev[newKey]?.count || 0, 
lastReviewedAt: prev[newKey]?.lastReviewedAt || 0,
needsDisambiguation: false, 
            addedAt: Date.now()
          } 
        }));
        handleSetKnownWords(prev => { const n = {...prev}; delete n[newKey]; return n; });
      }
    } catch (err) {
      const word = rawSelection.toLowerCase();
      const newKey = createCompositeKey(word, translation);
      handleSetVocabulary(prev => ({ 
        ...prev, 
        [newKey]: { word, translation, count: prev[newKey]?.count || 0,
        lastReviewedAt: prev[newKey]?.lastReviewedAt || 0,
    needsDisambiguation: false, addedAt: Date.now() } 
      }));
      handleSetKnownWords(prev => { const n = {...prev}; delete n[newKey]; return n; });
    } finally {
      setIsExtractingVocab(false);
      window.getSelection().removeAllRanges();
      lastSelectedTextRef.current = '';
      setSelectedText('');
      setQuickTranslation('');
    }
  };

  const fetchAIResponse = async (userText) => {
    if (!userText.trim()) return;

    unlockAudio();
    
    setIsLoading(true);
    transcriptRef.current = ''; 
    setLiveTranscript('');
    setLastCorrection(null);
    setShowExplanation(false);
    setTextInput('');
    
    const wasVoiceInput = inputSourceRef.current === 'voice';
    inputSourceRef.current = 'typing';

    const newMessages = [...messages, { role: 'user', text: userText, highlights: [] }];
    setMessages(newMessages);

    const userTurnCount = newMessages.filter(m => m.role === 'user').length;
    const recentUserMsgs = newMessages.filter(m => m.role === 'user').slice(-3).map(m => m.text).join(' ');
    const recentUserWords = Array.from(new Set(recentUserMsgs.toLowerCase().match(/\b[a-z']+\b/g) || []))
        .filter(w => w.length > 3)
        .slice(-10)
        .join(', ');

const vocabPrompt = "";

const topicPrompt = selectedTopic !== 'Chat libera'
      ? `\n\n[SCENARIO DI ROLEPLAY: "${selectedTopic}"]\n- Abbandona il ruolo didattico. Interpreta la controparte realistica di questa situazione (es. cliente, medico, amico, etc).`
      : `\n\n[MODALITÀ: CHAT LIBERA / CAMALEONTE]\n- Segui strettamente il tono dell'utente. Se ti tratta da partner (es. "ciao amore"), da collega o da estraneo, adatta subito la tua identità. Di default sii amichevole.`;

    let bootPrompt = (userTurnCount === 1 && selectedTopic !== 'Chat libera')
      ? `\n\n[⚡ INNESCO]: È il tuo primo turno. Avvia subito la scena entrando nel personaggio, senza presentazioni.`
      : "";

    let pacingPrompt = (userTurnCount > 0 && userTurnCount % 5 === 0)
      ? `\n\n[FLUIDITÀ LESSICALE]: Usa 2 parole nuove coerenti col contesto. Evita: [${recentUserWords}].`
      : "";

    const voicePromptAddition = wasVoiceInput
        ? `\n\n[🚨 STT]: Ignora difetti di punteggiatura vocale, correggi solo veri errori.`
        : "";
    
    const currentTutorId = tutor?.id || selectedTutorId;

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
      
      const recentMessages = newMessages.slice(-8);
      
      const validApiHistory = recentMessages.map(msg => ({
        role: msg.role === 'model' ? 'model' : 'user',
        parts: [{ text: msg.text || ' ' }]
      }));

      const payload = {
        contents: validApiHistory,
        systemInstruction: {
          parts: [{ 
            text: `${tutor?.systemPrompt || TUTORS.find(t => t.id === selectedTutorId)?.systemPrompt}
DIRETTIVE COMPORTAMENTALI ASSOLUTE:
1. IMMERSIONE TOTALE: Il tuo testo 'reply' deve essere 100% la voce del personaggio. NON uscire dal ruolo, NON fare commenti didattici.
2. ADATTABILITÀ: Specchia il tono dell'utente (romantico, formale, arrabbiato).
3. SCAMBI REALI: Brevi (max 2 frasi). Passa sempre la palla per far avanzare la scena.
4. GESTIONE ERRORI: Valuta la frase dell'utente: "${userText}". Se ci sono errori, fornisci la forma corretta in 'correction' e la spiegazione in italiano in 'explanation'. Questo deve rimanere totalmente INVISIBILE al personaggio che stai interpretando.
${voicePromptAddition}
${vocabPrompt}
${topicPrompt}
${bootPrompt}
${pacingPrompt}`
          }]
        },

        generationConfig: {
          temperature: 0.3,
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
properties: {
              reply: { type: "STRING" },
              correction: { type: "STRING" },
              explanation: { type: "STRING" },
              taught_vocabulary: {
                type: "ARRAY", 
                items: { 
                  type: "OBJECT", 
                  properties: { 
                    term: { type: "STRING" }, 
                    translation: { type: "STRING" } 
                  }, 
                  required: ["term", "translation"] 
                } 
              }
            },
            required: ["reply"]
          }
        }
      };

      const data = await fetchWithBackoff(url, payload);
      let rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";

      if (rawText.includes("```json")) {
        rawText = rawText.split("```json")[1].split("```")[0].trim();
      } else if (rawText.includes("```")) {
        rawText = rawText.split("```")[1].split("```")[0].trim();
      }

      const parsed = JSON.parse(rawText.trim());
            
      if (parsed.reply) {
        let highlightMatches = [];

        setMessages(prev => [...prev, { role: 'model', text: parsed.reply, highlights: highlightMatches, translation: null, showTranslation: false }]);
        
if (parsed.correction && parsed.correction.trim() && parsed.correction !== "null") {
          setLastCorrection({ 
            correction: parsed.correction, 
            explanation: parsed.explanation
          });
        }

        if (parsed.taught_vocabulary && parsed.taught_vocabulary.length > 0) {
          setSessionVocabulary(prev => {
              const next = { ...prev };
              parsed.taught_vocabulary.forEach(v => {
                  const word = v.term.trim().toLowerCase();
                  const trans = v.translation.trim().toLowerCase();
                  const key = createCompositeKey(word, trans);
                  
                  const giaPresenteVocab = !!vocabRef.current[key];
                  const giaPresenteNote = !!knownRef.current[key];
                  
                  if (!next[key] && !giaPresenteVocab && !giaPresenteNote) {
                      next[key] = { word, translation: v.translation.trim(), key };
                  }
              });
              return next;
          });
        }
        
        if (auth.currentUser) {
          setDoc(doc(db, 'users', user.uid, 'LingoData', 'lastChat'), {
            messages: [...newMessages, { role: 'model', text: parsed.reply, highlights: highlightMatches }],
            topic: selectedTopic,
            tutorId: tutor.id
          }).catch(e => console.error(e));
        }        
        
        speakTextWithGemini(parsed.reply, tutor?.voice || 'Kore');
      }
    } catch (err) {
      console.error("Errore chat API:", err);
      setMessages(prev => [...prev, { role: 'model', text: "Errore di comunicazione con l'insegnante. Riprova tra un momento.", highlights: [] }]);
    } finally {
      setIsLoading(false);
    }
  };

  fetchAIResponseRef.current = fetchAIResponse;

  const startLesson = (category, title, type) => {
    setActiveLesson({ category, title, type });
    setLessonMessages([]);
    setView('lesson_session');
    setTextInput('');
    setShowKeyboard(true);
    fetchLessonResponse('', 'init', { category, title, type });
  };

  const fetchLessonResponse = async (userText = '', actionType = 'normal', lessonObj = activeLesson) => {
    setIsLessonLoading(true);
    
    let newMsgs = [...lessonMessages];
    if (userText) {
        newMsgs.push({ role: 'user', text: userText });
        setLessonMessages(newMsgs);
        setTextInput('');
    } else if (actionType === 'hint') {
        newMsgs.push({ role: 'user', text: "💡 Dammi un'idea, forniscimi una frase in italiano da tradurre che usa questa regola." });
        setLessonMessages(newMsgs);
    }

    let systemPrompt = "";

    if (lessonObj.category === 'grammar') {
        if (lessonObj.type === 'study') {
            systemPrompt = `Sei un esperto insegnante di lingua. Tieni una lezione chiara ed esaustiva sulla regola grammaticale: "${lessonObj.title}". 
            Struttura la spiegazione con paragrafi chiari ed elenchi puntati. 
            Fornisci almeno 3-4 esempi completi con la relativa traduzione in italiano.
            Non fare domande all'utente e non usare simboli di formattazione avanzata, mantieni il testo pulito.`;
        } else if (lessonObj.type === 'review') {
             if (actionType === 'init') {
                 systemPrompt = `Sei un esperto tutor linguistico. L'utente vuole fare pratica con la regola: "${lessonObj.title}". 
                 Saluta calorosamente, fornisci 2 esempi veloci della regola nella lingua originale e chiedi all'utente di provare a scrivere una frase a sua scelta applicando questa regola. Sii conciso.`;
             } else if (actionType === 'hint') {
                 systemPrompt = `L'utente sta facendo pratica con la regola "${lessonObj.title}" ma ha bisogno di un suggerimento. Fornisci UNA singola e breve frase in italiano che richiede l'uso esatto di questa regola per essere tradotta, e sfidalo a tradurla.`;
             } else {
                 systemPrompt = `L'utente sta facendo pratica con la regola "${lessonObj.title}". Ha scritto questa frase: "${userText}".
                 Valuta la sua frase in modo chiaro:
                 - Se è corretta: complimentati, spiega brevemente perché l'uso è corretto, e chiedigli di scriverne un'altra variando il contesto.
                 - Se è sbagliata: fornisci la forma corretta, spiega l'errore in italiano in modo semplice e chiedigli di riprovare.`;
             }
        }
    } else if (lessonObj.category === 'phonetics') {
        systemPrompt = `Sei un esperto di fonetica internazionale (IPA). Tieni una mini-lezione sul suono fonetico: "${lessonObj.title}".
        1. Descrivi chiaramente come posizionare la bocca per riprodurlo.
        2. Se esiste un suono simile in italiano, fai il paragone; altrimenti, spiega le differenze.
        3. Fornisci 5 parole di uso comune che contengono questo suono, includendo per ognuna la trascrizione IPA completa e la traduzione in italiano.`;
    }

    try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}&force=true`;
        
        let validApiHistory = [];
        if (actionType !== 'init' && actionType !== 'study') {
            newMsgs.forEach(msg => {
                const textContent = msg.text || " ";
                if (validApiHistory.length > 0 && validApiHistory[validApiHistory.length - 1].role === msg.role) {
                   validApiHistory[validApiHistory.length - 1].parts[0].text += `\n\n${textContent}`;
                } else {
                   validApiHistory.push({ role: msg.role, parts: [{ text: textContent }] });
                }
            });
        }

        const payload = {
            contents: validApiHistory.length > 0 ? validApiHistory : [{ role: 'user', parts: [{ text: 'Inizia la lezione.' }] }],
            systemInstruction: { parts: [{ text: systemPrompt }] },
            generationConfig: { responseMimeType: "text/plain" }
        };

        const data = await fetchWithBackoff(url, payload);
        const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "Errore nella generazione.";
        
        setLessonMessages(prev => [...prev, { role: 'model', text: replyText }]);
    } catch (err) {
        setLessonMessages(prev => [...prev, { role: 'model', text: "Scusa, c'è stato un problema di connessione. Riprova." }]);
    } finally {
        setIsLessonLoading(false);
    }
  };

  const startClarificationChat = (contextType, itemData) => {
    let contextPrompt = "";
    if (contextType === 'correction') {
      contextPrompt = `L'utente ha commesso un errore durante la conversazione attiva.
Forma corretta proposta: "${itemData.correction}"
Spiegazione iniziale fornita: "${itemData.explanation}"`;
    } else {
      contextPrompt = `L'utente sta esaminando un termine salvato nel proprio archivio personale.
Parola/Lemma: "${itemData.word}"
Traduzione contestuale memorizzata: "${itemData.translation}"
Frase d'esempio associata: "${itemData.example || 'Nessun esempio generato'}"`;
    }

    setClarificationContext({ type: contextType, data: itemData, prompt: contextPrompt });
    setClarificationMessages([{ role: 'model', text: "Ciao! Sono qui per darti supporto e analizzare questo scenario nel dettaglio. Chiedimi pure qualsiasi chiarimento o ulteriori costrutti di esempio." }]);
    setShowClarificationModal(true);
    setClarificationInput('');
  };

  const fetchClarificationResponse = async (userText) => {
    if (!userText.trim()) return;
    setIsClarificationLoading(true);
    
    const newMsgs = [...clarificationMessages, { role: 'user', text: userText }];
    setClarificationMessages(newMsgs);
    setClarificationInput('');

    const systemPrompt = `Sei un linguista e tutor dedicato di altissimo livello. Il tuo obiettivo è rispondere ai dubbi dell'utente in italiano.
Questo è il contesto specifico su cui l'utente sta chiedendo delucidazioni:
${clarificationContext.prompt}

Fornisci analisi strutturate, pulite ed efficaci senza usare elenchi prolissi o formattazioni di testo pesanti. Non usare mai grassetti o corsivi per mantenere la lettura lineare.`;

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
      let validApiHistory = [];
      newMsgs.forEach(msg => {
        if (validApiHistory.length > 0 && validApiHistory[validApiHistory.length - 1].role === msg.role) {
          validApiHistory[validApiHistory.length - 1].parts[0].text += `\n\n${msg.text}`;
        } else {
          validApiHistory.push({ role: msg.role, parts: [{ text: msg.text }] });
        }
      });

      const payload = {
        contents: validApiHistory,
        systemInstruction: { parts: [{ text: systemPrompt }] },
        generationConfig: { responseMimeType: "text/plain" }
      };

      const data = await fetchWithBackoff(url, payload);
      const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "Nessun feedback ricevuto dal server.";
      setClarificationMessages(prev => [...prev, { role: 'model', text: replyText }]);
    } catch (err) {
      setClarificationMessages(prev => [...prev, { role: 'model', text: "Impossibile stabilire una connessione stabile con il modulo didattico. Riprova." }]);
    } finally {
      setIsClarificationLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        setAuthState('signed-in');
      } else {
        setUser(null);
        setAuthState('signed-out');
      }
    });
    return () => unsubscribe();
  }, []);

  const toggleMicrophone = async () => {
    unlockAudio();
    if (!recognitionRef.current) return setShowKeyboard(true);
    if (isListening || autoMicMode) {
        setAutoMicMode(false);
        setIsListening(false);
        if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
        try { recognitionRef.current.stop(); } catch(e){}
    } else {
        transcriptRef.current = ''; setLiveTranscript('');
        setAutoMicMode(true);
        if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
        try { await navigator.mediaDevices.getUserMedia({ audio: true }); recognitionRef.current.start(); setIsListening(true); } 
        catch (err) { setShowKeyboard(true); setAutoMicMode(false); }
    }
  };

  const startCall = (selectedTutor) => {
    unlockAudio(); 
    setTutor(selectedTutor);
    
    if (selectedTopic === 'Chat libera' && hasSavedChat && savedChatData && savedChatData.tutorId === selectedTutor.id) {
      setShowResumeModal(true);
      return;
    }
    
    startNewChat(selectedTutor);
  };

const startNewChat = (tutorParam) => {
    // Se tutorParam è l'evento del click, usiamo il tutor salvato nello stato
    const currentTutor = (tutorParam && tutorParam.id) ? tutorParam : tutor;
    
    setShowResumeModal(false); // Chiudiamo esplicitamente il modal
    setView('call');
    setAutoMicMode(false);
    setSessionVocabulary({});
    setTopicTargets([]); 
    setDigestedTopicWords([]);
    setSelectedTopic(prev => prev || 'Chat libera');
    setMessages([{ role: 'model', text: currentTutor.greeting, highlights: [] }]);
    setLastCorrection(null);
    setShowExplanation(false);
    setShowKeyboard(true);
    
    if (auth.currentUser) {
      setDoc(doc(db, 'users', auth.currentUser.uid, 'LingoData', 'lastChat'), { messages: [], topic: 'Chat libera', tutorId: '' });
    }
    
    setTimeout(() => speakTextWithGemini(currentTutor.greeting, currentTutor.voice), 500);
  };

  const resumeOldChat = () => {
    if (!savedChatData) return;
    setView('call');
    setAutoMicMode(false);
    setSessionVocabulary({});
    setTopicTargets([]); 
    setDigestedTopicWords([]);
    setSelectedTopic(savedChatData.topic || 'Chat libera');
    setMessages(savedChatData.messages);
    setLastCorrection(null);
    setShowExplanation(false);
    setShowKeyboard(true);
    setShowResumeModal(false);

    const lastModelMsg = [...savedChatData.messages].reverse().find(m => m.role === 'model');
    if (lastModelMsg) setTimeout(() => speakTextWithGemini(lastModelMsg.text, tutor.voice), 500);
  };

  const cleanupCall = () => {
    setAutoMicMode(false);
    currentAudioSessionRef.current += 1;
    if (audioAbortControllerRef.current) {
        audioAbortControllerRef.current.abort();
    }
    audioQueueRef.current = [];
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; audioRef.current.src = ''; }
    transcriptRef.current = ''; 
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    try { if (isListening) recognitionRef.current?.stop(); } catch (e) {}
    setIsListening(false); setIsAiSpeaking(false);
  };

  const handleEndCall = () => {
    cleanupCall();
    
    if (Object.keys(sessionVocabulary).length > 0) {
       const initialChoices = {};
       Object.keys(sessionVocabulary).forEach(k => initialChoices[k] = 'study');
       setSummaryChoices(initialChoices);
       setView('lesson_summary');
    } else {
       if (selectedTopic !== 'Chat libera' && digestedTopicWords.length > 0) {
           markTopicCompleted(selectedTopic);
       }
       setView('home');
    }
  };

  const saveSummaryAndExit = () => {
    setVocabulary(prevVocab => {
      const newVocab = { ...prevVocab };
      
      setKnownWords(prevKnown => {
        const newKnown = { ...prevKnown };
        
Object.values(sessionVocabulary).forEach(item => {
          const choice = summaryChoices[item.key] || 'study';
          if (choice === 'study') {
            newVocab[item.key] = { 
              word: item.word, 
              translation: item.translation, 
              needsDisambiguation: false, 
              addedAt: Date.now(),
              srsLevel: 1,
              lastReviewedAt: 0
            };
            delete newKnown[item.key]; 
          } else if (choice === 'known') {
            newKnown[item.key] = { 
              word: item.word, 
              translation: item.translation, 
              addedAt: Date.now(), 
              srsLevel: 'M',
              lastReviewedAt: Date.now() 
            };
            delete newVocab[item.key]; 
          }
        });

        if (selectedTopic !== 'Chat libera') {
          markTopicCompleted(selectedTopic);
        }

        if (auth.currentUser) {
          setDoc(doc(db, 'users', auth.currentUser.uid, 'LingoData', 'vocabulary'), { words: newVocab }).catch(err => console.error(err));
          setDoc(doc(db, 'users', auth.currentUser.uid, 'LingoData', 'knownWords'), { words: newKnown }).catch(err => console.error(err));
        }

        return newKnown;
      });
      
      return newVocab;
    });

    setSessionVocabulary({});
    setDigestedTopicWords([]);
    setTopicTargets([]);
    setView('home');
  };

  const handleTranslateFullMessage = async (e, index) => {
    e.stopPropagation(); 
    const msg = messages[index];
    if (msg.isTranslating) return;
    
    if (msg.translation) {
      setMessages(prev => prev.map((m, i) => i === index ? { ...m, showTranslation: !m.showTranslation } : m));
      return;
    }
    
    setMessages(prev => prev.map((m, i) => i === index ? { ...m, isTranslating: true, showTranslation: true } : m));
    
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
      const payload = {
        contents: [{ parts: [{ text: `Traduci questa frase in italiano in modo fluido: "${msg.text}". Restituisci SOLO il testo tradotto.` }] }],
        generationConfig: { responseMimeType: "text/plain" }
      };
      const data = await fetchWithBackoff(url, payload, 1);
      const translatedText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      setMessages(prev => prev.map((m, i) => i === index ? { ...m, isTranslating: false, translation: translatedText } : m));
    } catch (err) {
      setMessages(prev => prev.map((m, i) => i === index ? { ...m, isTranslating: false, translation: "Errore di traduzione." } : m));
    }
  };

  const renderMessageTextWithPhrases = (text, isModel, highlights) => {
    if (!isModel || !highlights?.length) return text;
    const escaped = highlights.map(h => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(`\\b(${escaped.join('|')})\\b`, 'gi');
    return text.split(regex).map((part, idx) => 
      highlights.some(h => h.toLowerCase() === part.toLowerCase()) 
        ? <span key={idx} className="bg-amber-400/30 text-amber-100 font-medium border-b border-amber-400 rounded px-0.5">{part}</span>
        : <span key={idx}>{part}</span>
    );
  };

  if (authState === 'loading') {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (authState === 'signed-out') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-slate-950 to-purple-950 flex flex-col items-center justify-center p-8 text-white">
        <Sparkles className="w-16 h-16 text-indigo-400 mb-6 animate-pulse" />
        <h1 className="text-3xl font-bold mb-2 tracking-tight">LingoSpace Pro</h1>
        <p className="text-slate-400 text-sm mb-10 text-center">Accedi per salvare i tuoi progressi di studio ed il tuo vocabolario.</p>
        <button
          onClick={handleGoogleLogin}
          className="flex items-center gap-3 bg-white text-slate-900 font-bold px-6 py-4 rounded-2xl shadow-xl hover:scale-105 transition-all cursor-pointer"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
          Accedi con Google
        </button>
      </div>
    );
  }

  return (
    <>
      {view === 'home' && (
        <HomeView 
          user={user}
          selectedTutorId={selectedTutorId}
          setSelectedTutorId={setSelectedTutorId}
          handleGoogleLogin={handleGoogleLogin}
          startCall={startCall}
          setView={setView}
          vocabulary={vocabulary}
          progress={progress}
          getDueCards={getDueCards}
          startFlashcards={startFlashcards}
          showResumeModal={showResumeModal}
          setShowResumeModal={setShowResumeModal}
          savedChatData={savedChatData}
          resumeOldChat={resumeOldChat}
          startNewChat={startNewChat}
          tutor={tutor}
        />
      )}

      {view === 'call' && (
        <ChatView 
          tutor={tutor} selectedTopic={selectedTopic} isAiSpeaking={isAiSpeaking} 
          micLang={micLang} setMicLang={setMicLang} showVocabMenu={showVocabMenu} 
         setShowVocabMenu={setShowVocabMenu} vocabulary={vocabulary}
          audioEnabled={audioEnabled} setAudioEnabled={setAudioEnabled} lastCorrection={lastCorrection} 
          setLastCorrection={setLastCorrection} isListening={isListening} isLoading={isLoading} 
          reviewQueue={reviewQueue} selectedText={selectedText} setSelectedText={setSelectedText} 
          quickTranslation={quickTranslation} isTranslatingSelection={isTranslatingSelection} 
          isExtractingVocab={isExtractingVocab} unlockAudio={unlockAudio} speakTextWithGemini={speakTextWithGemini} 
          handleSmartAddVocab={handleSmartAddVocab} showExplanation={showExplanation} setShowExplanation={setShowExplanation} 
          startClarificationChat={startClarificationChat} messages={messages} handleTranslateFullMessage={handleTranslateFullMessage} 
          renderMessageTextWithPhrases={renderMessageTextWithPhrases} liveTranscript={liveTranscript} chatEndRef={chatEndRef} 
          showKeyboard={showKeyboard} setShowKeyboard={setShowKeyboard} autoMicMode={autoMicMode} 
          setAutoMicMode={setAutoMicMode} toggleMicrophone={toggleMicrophone} textInput={textInput} 
          setTextInput={setTextInput} inputRef={inputRef} fetchAIResponse={fetchAIResponse} inputSourceRef={inputSourceRef}
showTopicMenu={showTopicMenu} setShowTopicMenu={setShowTopicMenu} expandedLevel={expandedLevel}
          setExpandedLevel={setExpandedLevel} handleEndCall={handleEndCall} handleTranslateSelectionContext={handleTranslateSelectionContext}
        />
      )}

{view === 'flashcards' && (
        <FlashcardsView 
          setView={setView}
          flashcardQueue={flashcardQueue}
          vocabulary={vocabulary}
          showCardBack={showCardBack}
          setShowCardBack={setShowCardBack}
          handleFlashcardAnswer={handleFlashcardAnswer}
          unlockAudio={unlockAudio}
          speakTextWithGemini={speakTextWithGemini}
          tutor={tutor}
        />
      )}

      {view === 'grammar_path' && (
        <GrammarPathView 
          setView={setView}
          selectedTutorId={selectedTutorId}
          showGrammarModal={showGrammarModal}
          setShowGrammarModal={setShowGrammarModal}
          startLesson={startLesson}
        />
      )}

      {view === 'phonetics_path' && (
        <PhoneticsPathView 
          setView={setView}
          startLesson={startLesson}
        />
      )}

      {view === 'known_words' && (
        <KnownWordsView 
          setView={setView}
          knownWords={knownWords}
          generatingExamples={generatingExamples}
          handleGenerateExample={handleGenerateExample}
          unlockAudio={unlockAudio}
          speakTextWithGemini={speakTextWithGemini}
          tutor={tutor}
          startClarificationChat={startClarificationChat}
          handleSetVocabulary={handleSetVocabulary}
          handleSetKnownWords={handleSetKnownWords}
        />
      )}

      {view === 'vocabulary' && (
        <VocabularyView 
          setView={setView}
          vocabulary={vocabulary}
          generatingExamples={generatingExamples}
          handleGenerateExample={handleGenerateExample}
          unlockAudio={unlockAudio}
          speakTextWithGemini={speakTextWithGemini}
          tutor={tutor}
          startClarificationChat={startClarificationChat}
          handleSetKnownWords={handleSetKnownWords}
          handleSetVocabulary={handleSetVocabulary}
        />
      )}

      {view === 'lesson_session' && (
        <LessonSessionView 
          setView={setView}
          cleanupCall={cleanupCall}
          activeLesson={activeLesson}
          lessonMessages={lessonMessages}
          isLessonLoading={isLessonLoading}
          lessonEndRef={lessonEndRef}
          fetchLessonResponse={fetchLessonResponse}
          lessonInputRef={lessonInputRef}
          textInput={textInput}
          setTextInput={setTextInput}
        />
      )}

      {view === 'lesson_summary' && (
        <LessonSummaryView 
          sessionVocabulary={sessionVocabulary}
          summaryChoices={summaryChoices}
          setSummaryChoices={setSummaryChoices}
          saveSummaryAndExit={saveSummaryAndExit}
        />
      )}

      {view === 'path' && (
        <GuidedPathView 
          setView={setView}
          progress={progress}
          setSelectedTopic={setSelectedTopic}
          startCall={startCall}
          selectedTutorId={selectedTutorId}
        />
      )}
{view === 'learn_vocab' && (
        <LearnVocabView 
          setView={setView}
          apiKey={apiKey}
          vocabulary={vocabulary}
          knownWords={knownWords}
          handleSetVocabulary={handleSetVocabulary}
          handleSetKnownWords={handleSetKnownWords}
          speakTextWithGemini={speakTextWithGemini}
          tutor={tutor}
        />
      )}

      <audio ref={audioRef} className="hidden" />
      
      {showClarificationModal && (
        <div className="fixed inset-0 z-50 bg-slate-600/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-indigo-500/30 rounded-3xl p-5 w-full max-w-md shadow-2xl h-[70vh] flex flex-col justify-between overflow-hidden">
            <div className="flex justify-between items-center pb-3 border-b border-white/5 shrink-0">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-indigo-400" /> Analisi ed Esempi AI
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5 truncate max-w-[280px] italic">
                  {clarificationContext?.type === 'correction' ? `Contesto: Correzione Frase` : `Contesto Vocabolo: ${clarificationContext?.data?.word}`}
                </p>
              </div>
              <button onClick={() => { setShowClarificationModal(false); setClarificationContext(null); }} className="text-slate-400 hover:text-white p-1 bg-slate-800 rounded-full cursor-pointer"><X className="w-4 h-4"/></button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-4 [&::-webkit-scrollbar]:hidden">
              {clarificationMessages.map((msg, idx) => (
                <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-br-sm' : 'bg-slate-800 text-slate-200 rounded-bl-sm'} whitespace-pre-wrap`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isClarificationLoading && (
                <div className="flex flex-col items-start">
                  <div className="rounded-2xl px-4 py-2.5 bg-slate-800 flex gap-2 items-center">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                    <span className="text-xs text-slate-400">Analisi in corso...</span>
                  </div>
                </div>
              )}
              <div ref={clarificationEndRef} />
            </div>

            <div className="pt-3 border-t border-white/5 shrink-0">
              <form onSubmit={(e) => { e.preventDefault(); fetchClarificationResponse(clarificationInput); }} className="flex gap-2 w-full">
                <input
                  type="text"
                  value={clarificationInput}
                  onChange={(e) => setClarificationInput(e.target.value)}
                  placeholder="Chiedi regole, sfumature o altri esempi..."
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-full py-2 px-4 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
                  disabled={isClarificationLoading}
                />
                <button type="submit" disabled={!clarificationInput.trim() || isClarificationLoading} className="w-9 h-9 shrink-0 bg-indigo-600 rounded-full flex items-center justify-center disabled:opacity-50 hover:bg-indigo-500 transition-colors shadow-md cursor-pointer">
                  <Send className="w-4 h-4 text-white ml-0.5" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
