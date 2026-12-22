"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Volume2, Eye, EyeOff, Pencil, X, Check } from "lucide-react";

type SectionKey = 'verbs' | 'vocabulary' | 'usefulPhrases' | 'grammar';

interface NoteModalState {
  isOpen: boolean;
  sectionTitle: string;
  noteContent: string;
}

// ============================================
// SPEECH SYSTEM WITH AMERICAN FEMALE VOICE
// ============================================

interface SpeakTextProps {
  text: string;
  children?: React.ReactNode;
  className?: string;
  showIcon?: boolean;
}

const speakEnglish = (text: string, rate = 0.9) => {
  if (!text || typeof window === 'undefined') return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = rate;
  utterance.pitch = 1.0;
  const voices = window.speechSynthesis.getVoices();
  const americanFemaleVoices = voices.filter(voice =>
    (voice.lang === 'en-US' || voice.lang.startsWith('en-US')) &&
    (voice.name.toLowerCase().includes('samantha') ||
     voice.name.toLowerCase().includes('google us english') ||
     voice.name.toLowerCase().includes('siri') ||
     voice.name.toLowerCase().includes('female') ||
     voice.name === 'Google US English' ||
     voice.name === 'Samantha')
  );
  const americanVoices = voices.filter(voice => voice.lang === 'en-US' || voice.lang.startsWith('en-US'));
  if (americanFemaleVoices.length > 0) {
    utterance.voice = americanFemaleVoices[0];
  } else if (americanVoices.length > 0) {
    utterance.voice = americanVoices[0];
  }
  window.speechSynthesis.speak(utterance);
};

const SpeakText = ({ text, children, className = "", showIcon = true }: SpeakTextProps) => {
  const speak = () => {
    speakEnglish(text, 0.9);
  };

  return (
    <button
      onClick={speak}
      className={`inline-flex items-center gap-1 cursor-pointer hover:bg-green-100 px-1 rounded transition-colors group ${className}`}
      title="Click to hear American pronunciation"
    >
      {children || text}
      {showIcon && <Volume2 size={12} className="opacity-0 group-hover:opacity-100 transition-opacity text-green-500" />}
    </button>
  );
};

const SpeakSentence = ({ text, children, className = "" }: SpeakTextProps) => {
  return (
    <button
      onClick={() => {
        const speechText = children && typeof children === 'string' ? children : text;
        speakEnglish(speechText, 0.85);
      }}
      className={`group cursor-pointer hover:bg-green-50 px-1 rounded transition-colors text-left w-full ${className}`}
    >
      {children || text}
      <Volume2 size={12} className="inline ml-1 opacity-0 group-hover:opacity-100 transition-opacity text-green-500" />
    </button>
  );
};

// Note Modal Component
function NoteModal({ isOpen, onClose, sectionTitle, initialNote, onSave }: {
  isOpen: boolean;
  onClose: () => void;
  sectionTitle: string;
  initialNote: string;
  onSave: (note: string) => void;
}) {
  const [note, setNote] = useState(initialNote);
  if (!isOpen) return null;
  const handleSave = () => {
    onSave(note);
    onClose();
  };
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]" style={{ animation: 'fadeIn 0.3s ease-out' }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 px-6">
          <h3 className="text-xl font-bold">📝 Anotações - {sectionTitle}</h3>
          <p className="text-sm text-green-100 mt-1">Escreva suas observações, dúvidas ou traduções</p>
        </div>
        <div className="p-6">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Escreva aqui suas anotações..."
            className="w-full h-64 p-4 border border-gray-300 rounded-xl focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-200 resize-none"
          />
        </div>
        <div className="flex justify-end gap-3 p-6 pt-0">
          <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">Cancelar</button>
          <button onClick={handleSave} className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-full hover:from-emerald-600 hover:to-emerald-800 transition-all duration-300">Salvar Anotação</button>
        </div>
      </div>
    </div>
  );
}

function PencilIcon({ onClick, light = false }: { onClick: () => void; light?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`ml-3 transition-colors focus:outline-none ${
        light ? "text-white/80 hover:text-white" : "text-gray-400 hover:text-green-500"
      }`}
      aria-label="Fazer anotações"
      title="Clique para fazer anotações"
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
      </svg>
    </button>
  );
}

// ============================================
// SUBSTITUTION EXERCISE COMPONENT WITH EYE TOGGLE
// ============================================
type OptionType = string | { label: string; replacement: string; pt?: string };

interface SubstitutionExercise {
  key: string;
  original: string;
  base?: string;
  options: OptionType[];
  currentIndex: number;
}

function SubstitutionOptions({
  exercise,
  onOptionClick,
}: {
  exercise: SubstitutionExercise;
  onOptionClick: (key: string, index: number) => void;
}) {
  const [showEnglish, setShowEnglish] = useState(true);
  const [showPt, setShowPt] = useState(true);

  const isObjectOption = (opt: OptionType): opt is { label: string; replacement: string; pt?: string } => {
    return typeof opt === 'object' && opt !== null && 'label' in opt && 'replacement' in opt;
  };

  const currentOption = exercise.options[exercise.currentIndex];
  let currentSentence: string;
  let currentPt: string | undefined;
  if (isObjectOption(currentOption)) {
    currentSentence = currentOption.replacement;
    currentPt = currentOption.pt;
  } else {
    currentSentence = String(currentOption);
  }

  const toggleVisibility = () => {
    setShowEnglish(prev => !prev);
  };

  const getOptionLabel = (opt: OptionType): string => {
    if (isObjectOption(opt)) {
      return opt.label;
    }
    return String(opt);
  };

  const getOptionReplacement = (opt: OptionType): string => {
    if (isObjectOption(opt)) {
      return opt.replacement;
    }
    return String(opt);
  };

  return (
    <div className="bg-white p-4 rounded-lg border border-green-200">
      <div className="flex items-start justify-between mb-2">
        <p className="text-green-600 font-medium block">{exercise.original}</p>
        <button
          onClick={toggleVisibility}
          className="p-1 rounded hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700 ml-2 flex-shrink-0"
          title={showEnglish ? "Ocultar resposta em inglês" : "Mostrar resposta em inglês"}
        >
          {showEnglish ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {showEnglish && (
        <div className="mb-3 p-3 bg-green-50 rounded-md">
          <SpeakSentence text={currentSentence} className="text-green-700 font-medium" />
          {currentPt && (
            <div className="flex items-center justify-between mt-1 border-t border-green-200 pt-1">
              {showPt ? (
                <>
                  <p className="text-sm text-gray-600">🇧🇷 {currentPt}</p>
                  <button
                    onClick={() => setShowPt(false)}
                    className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1"
                    title="Ocultar tradução em português"
                  >
                    <EyeOff size={12} /> Ocultar
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setShowPt(true)}
                  className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1 ml-auto"
                  title="Mostrar tradução em português"
                >
                  <Eye size={12} /> Mostrar tradução
                </button>
              )}
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {exercise.options.map((option, index) => (
          <button
            key={index}
            onClick={() => {
              onOptionClick(exercise.key, index);
              speakEnglish(getOptionReplacement(option), 0.9);
            }}
            className={`px-3 py-1 rounded-md text-sm font-medium transition ${
              exercise.currentIndex === index
                ? 'bg-green-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {getOptionLabel(option)}
          </button>
        ))}
      </div>
    </div>
  );
}

// ============================================
// COMPONENTE PARA EXIBIR FRASE COM PALAVRAS DESTACADAS EM VERDE
// ============================================
function HighlightedPhrase({ text, greenWords, translation }: { text: string; greenWords: string[]; translation: string }) {
  const words = text.split(/(\s+)/);
  const parts = words.map((word, i) => {
    const cleanWord = word.replace(/[.,!?;:]/g, '');
    if (greenWords.some(gw => cleanWord.toLowerCase() === gw.toLowerCase())) {
      return <span key={i} className="text-green-600 font-bold">{word}</span>;
    }
    return <span key={i}>{word}</span>;
  });

  return (
    <div className="bg-white p-4 rounded-lg border border-green-200">
      <div className="mb-2">
        <SpeakSentence text={text} className="text-lg font-medium text-gray-800">
          {parts}
        </SpeakSentence>
      </div>
      <p className="text-sm text-gray-600">🇧🇷 {translation}</p>
    </div>
  );
}

// ============================================
// LEAF – ANSWER PERSISTENCE / CACHE SYSTEM
// ============================================

const LESSON_ID = "lesson-61-my-house-routine";
const PROGRESS_KEY = `leaf:${LESSON_ID}:progress`;
const NOTES_KEY = `leaf:${LESSON_ID}:notes`;
const SECTION_NOTES_KEY = `leaf:${LESSON_ID}:section-notes`;

type SaveStatus = "idle" | "saving" | "saved" | "restored" | "error";

function useLessonProgress(storageKey: string) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [hydrated, setHydrated] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Restore
  useEffect(() => {
    try {
      const raw = typeof window !== "undefined" ? window.localStorage.getItem(storageKey) : null;
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          setAnswers(parsed as Record<string, string>);
          setStatus("restored");
        }
      }
    } catch {
      setStatus("error");
    }
    setHydrated(true);
  }, [storageKey]);

  // Automatic save (debounced)
  useEffect(() => {
    if (!hydrated) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(answers));
      } catch {
        /* storage unavailable – ignore silently */
      }
    }, 800);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [answers, hydrated, storageKey]);

  const setAnswer = useCallback((key: string, value: string) => {
    setAnswers(prev => (prev[key] === value ? prev : { ...prev, [key]: value }));
  }, []);

  const saveNow = useCallback(() => {
    setStatus("saving");
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(answers));
      setTimeout(() => setStatus("saved"), 350);
    } catch {
      setStatus("error");
    }
  }, [answers, storageKey]);

  const resetProgress = useCallback(() => {
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      /* ignore */
    }
    setAnswers({});
    setStatus("idle");
  }, [storageKey]);

  return { answers, setAnswer, saveNow, resetProgress, status, setStatus, hydrated };
}

function usePersistentJSON<T>(storageKey: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) setValue(JSON.parse(raw) as T);
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, [storageKey]);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      /* ignore */
    }
  }, [value, loaded, storageKey]);

  return { value, setValue, loaded } as const;
}

// ============================================
// LEAF – FLOATING PEN & NOTES PANEL
// ============================================

function FloatingNotesButton({ onClick, isOpen }: { onClick: () => void; isOpen: boolean }) {
  return (
    <button
      onClick={onClick}
      aria-label="Open my notes"
      title="My notes"
      className={`fixed bottom-24 right-6 z-[65] w-14 h-14 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-xl flex items-center justify-center transition-all duration-300 hover:from-emerald-600 hover:to-emerald-800 hover:shadow-2xl focus:outline-none focus:ring-4 focus:ring-green-300 ${
        isOpen ? "ring-4 ring-green-300" : ""
      }`}
    >
      <span className="pen-float inline-flex">
        <Pencil size={24} />
      </span>
    </button>
  );
}

function NotesPanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { value: notes, setValue: setNotes } = usePersistentJSON<string>(NOTES_KEY, "");
  const [savedFlash, setSavedFlash] = useState(false);
  const firstRun = useRef(true);

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    setSavedFlash(true);
    const t = setTimeout(() => setSavedFlash(false), 1600);
    return () => clearTimeout(t);
  }, [notes]);

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-44 right-6 z-[70] w-[92vw] max-w-sm">
      <div className="bg-white rounded-2xl shadow-2xl border border-green-200 overflow-hidden flex flex-col" style={{ maxHeight: "70vh" }}>
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-5 py-3 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-lg tracking-wide">📝 MY NOTES</h3>
            <p className="text-xs text-green-100">Lesson 61 – My House &amp; My Routine</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close notes"
            className="p-1 rounded-full hover:bg-white/20 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-4 flex-1 overflow-auto">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Write your notes here... new vocabulary, translations, grammar explanations, questions, examples..."
            className="w-full h-64 p-3 border border-green-200 rounded-xl bg-green-50 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-200 resize-none text-gray-800"
          />
        </div>

        <div className="px-4 pb-3 flex items-center justify-between text-xs">
          <span className="text-gray-500">Saved automatically on this device</span>
          <span className={`font-semibold transition-opacity ${savedFlash ? "opacity-100 text-green-600" : "opacity-0 text-green-600"}`}>
            ✓ Saved
          </span>
        </div>
      </div>
    </div>
  );
}

// ============================================
// LEAF – HOMEWORK UI HELPERS
// ============================================

const normalizeAnswer = (value: string) =>
  value
    .toLowerCase()
    .replace(/[.,!?;:'"“”´`]/g, "")
    .replace(/\s+/g, " ")
    .trim();

function GreenText({ text, green }: { text: string; green: string[] }) {
  if (!green.length) return <>{text}</>;
  const escaped = green
    .map((g) => g.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .sort((a, b) => b.length - a.length)
    .join("|");
  const pattern = new RegExp(`(${escaped})`, "gi");
  const parts = text.split(pattern);
  return (
    <>
      {parts.map((part, i) =>
        green.some((g) => g.toLowerCase() === part.toLowerCase()) ? (
          <span key={i} className="text-green-600 font-bold">{part}</span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

function SaveBar({ status, onSave, onReset }: { status: SaveStatus; onSave: () => void; onReset: () => void }) {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (status === "saved") setMessage("Your answers have been saved.");
    else if (status === "restored") setMessage("Your progress has been restored.");
    else if (status === "saving") setMessage("Saving your answers...");
    else if (status === "error") setMessage("We couldn't save your answers on this device.");
    else setMessage(null);
  }, [status]);

  useEffect(() => {
    if (!message) return;
    if (message === "Saving your answers...") return;
    const t = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(t);
  }, [message]);

  return (
    <div className="flex flex-wrap items-center gap-3 bg-white border border-green-200 rounded-2xl px-4 py-3 mb-6">
      <button
        onClick={onSave}
        className="inline-flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold px-5 py-2 rounded-full hover:from-emerald-600 hover:to-emerald-800 transition-all duration-300"
      >
        <Check size={16} /> Save Progress
      </button>
      <button
        onClick={onReset}
        className="text-sm text-gray-500 hover:text-red-500 transition-colors"
      >
        Clear answers
      </button>
      <span
        className={`text-sm font-medium transition-opacity ${
          message ? "opacity-100" : "opacity-0"
        } ${status === "error" ? "text-red-500" : "text-green-600"}`}
      >
        {message || "—"}
      </span>
    </div>
  );
}

function TextAnswer({
  id,
  value,
  onChange,
  placeholder = "Type your answer...",
  multiline = false,
  expected,
  rows = 2,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
  expected?: string;
  rows?: number;
}) {
  const [checked, setChecked] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const isCorrect = expected ? normalizeAnswer(value) === normalizeAnswer(expected) : false;

  return (
    <div className="mt-2">
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={rows}
          placeholder={placeholder}
          className="w-full p-3 border border-green-200 rounded-xl bg-green-50 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-200 resize-none text-gray-800"
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full p-3 border border-green-200 rounded-xl bg-green-50 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-200 text-gray-800"
        />
      )}

      {expected && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setChecked(true);
              setShowAnswer(false);
            }}
            className="px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-700 hover:bg-green-200 transition-colors"
          >
            Check
          </button>
          {checked && (
            <span className={`text-sm font-semibold ${isCorrect ? "text-green-600" : "text-amber-600"}`}>
              {isCorrect ? "✔ Correct!" : "✘ Not yet — try again"}
            </span>
          )}
          {checked && !isCorrect && !showAnswer && (
            <button
              onClick={() => setShowAnswer(true)}
              className="text-xs text-gray-400 hover:text-gray-600 underline"
            >
              Show correct answer
            </button>
          )}
          {showAnswer && (
            <span className="text-sm text-gray-600 italic">→ {expected}</span>
          )}
        </div>
      )}
    </div>
  );
}

function GapInput({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="..."
      className="mx-1 px-2 py-0.5 w-32 border-b-2 border-green-400 bg-green-50 rounded text-green-700 font-semibold focus:outline-none focus:border-green-600 text-center"
    />
  );
}

function GapLine({
  speaker,
  text,
  prefix,
  answers,
  setAnswer,
}: {
  speaker: string;
  text: string;
  prefix: string;
  answers: Record<string, string>;
  setAnswer: (key: string, value: string) => void;
}) {
  const parts = text.split(/\[\[(\d+)\]\]/);
  return (
    <p className="leading-9 text-gray-800">
      <span className="font-bold text-green-700">{speaker}: </span>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <GapInput
            key={i}
            id={`${prefix}-${part}`}
            value={answers[`${prefix}-${part}`] || ""}
            onChange={(v) => setAnswer(`${prefix}-${part}`, v)}
          />
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </p>
  );
}

function HomeworkBlock({
  number,
  title,
  subtitle,
  children,
}: {
  number: number;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-green-50 rounded-2xl p-5 mb-6 border border-green-200">
      <h3 className="text-lg font-bold text-[#0c4a6e] mb-1">
        {number}. {title}
      </h3>
      {subtitle && <p className="text-sm text-gray-600 mb-4 italic">{subtitle}</p>}
      {!subtitle && <div className="mb-4" />}
      <div className="space-y-4">{children}</div>
    </div>
  );
}

// ============================================
// LEAF – HOMEWORK CONTENT (LESSON 61)
// ============================================

const HW_CHANGE_GREEN: { text: string; green: string[] }[] = [
  { text: "I want to put a chair in my bedroom.", green: ["chair", "bedroom"] },
  { text: "My living room is very messy today.", green: ["living room", "messy"] },
  { text: "There is a dirty carpet under the coffee table.", green: ["dirty", "carpet"] },
  { text: "Please put away your clothes.", green: ["put away", "clothes"] },
  { text: "She moved the desk to the right.", green: ["moved", "desk", "right"] },
  { text: "My closet is always tidy.", green: ["closet", "tidy"] },
  { text: "There are four broken chairs in the kitchen.", green: ["broken", "chairs"] },
  { text: "Let's put the armchair next to the sofa.", green: ["armchair", "next to"] },
  { text: "I need to clean up my dresser.", green: ["clean up", "dresser"] },
  { text: "There isn't a mirror in this bathroom.", green: ["mirror", "bathroom"] },
  { text: "He wants to move to a bigger house.", green: ["move", "house"] },
  { text: "Don't buy that table. It's broken.", green: ["table", "broken"] },
  { text: "We moved the carpet to the left.", green: ["carpet", "left"] },
  { text: "What a mess! Put away your shoes.", green: ["mess", "shoes"] },
  { text: "There are many books on my desk.", green: ["books", "desk"] },
];

const HW_STORY = {
  title: "A Very Messy Weekend",
  image:
    "https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
  paragraphs: [
    "Last weekend, my sister and I decided to reorganize our apartment. My bedroom was very messy, and there were clothes, books and bags everywhere. I wanted to put a new desk next to the window, but the old desk was broken. My sister looked at the room and said: \"What a mess! Let's clean up this place first.\"",
    "We moved the armchair to the right and put the coffee table in the living room. Then we put away all the clothes and organized the closet. My sister's bedroom is always tidy, but mine is usually messy. After four hours, everything was clean and beautiful. Now there is a big carpet in my bedroom, and there aren't any dirty chairs in the house.",
  ],
  questions: [
    "Who decided to reorganize the apartment?",
    "Where did the narrator want to put the new desk?",
    "What was wrong with the old desk?",
    "What did the sister say when she saw the room?",
    "Where did they move the armchair?",
    "Where did they put the coffee table?",
    "Whose bedroom is always tidy?",
    "How long did it take to finish the organization?",
    "What is in the narrator's bedroom now?",
    "What do you usually do when your bedroom is messy?",
  ],
};

const HW_MCQ: { sentence: string; options: string[]; correct: number }[] = [
  { sentence: "There ___ a big closet in my bedroom.", options: ["is", "are", "be", "have"], correct: 0 },
  { sentence: "There ___ many books on the desk.", options: ["is", "are", "be", "has"], correct: 1 },
  { sentence: "She ___ the chair to the left yesterday.", options: ["move", "moves", "moved", "moving"], correct: 2 },
  { sentence: "I want to ___ the sofa next to the window.", options: ["put", "puts", "putting", "putted"], correct: 0 },
  { sentence: "There ___ any chairs in the kitchen.", options: ["isn't", "aren't", "not", "no"], correct: 1 },
  { sentence: "___ there a supermarket near here?", options: ["Is", "Are", "Do", "Does"], correct: 0 },
  { sentence: "My bedroom is very ___ . I need to clean it.", options: ["tidy", "messy", "clean", "organized"], correct: 1 },
  { sentence: "Don't buy this table. It's ___ .", options: ["broken", "tidy", "clean", "new"], correct: 0 },
  { sentence: "Put ___ your clothes, please.", options: ["away", "in", "out", "off"], correct: 0 },
  { sentence: "The chair is ___ the desk.", options: ["next to", "next", "next of", "next for"], correct: 0 },
  { sentence: "There ___ a coffee table in this room.", options: ["isn't", "aren't", "don't", "doesn't"], correct: 0 },
  { sentence: "How many malls ___ there in this city?", options: ["is", "are", "do", "does"], correct: 1 },
  { sentence: "We ___ to move to a new house last year.", options: ["want", "wants", "wanted", "wanting"], correct: 2 },
  { sentence: "My sister's closet is always ___ .", options: ["messy", "dirty", "tidy", "broken"], correct: 2 },
  { sentence: "There ___ four broken chairs here yesterday.", options: ["was", "were", "is", "are"], correct: 1 },
];

const HW_DESCRIBE_IMAGE =
  "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2";

const HW_GAPS_CONVERSATION: { speaker: string; text: string }[] = [
  { speaker: "ANNA", text: "Hey Mark! What a [[1]] ! Is your bedroom always like this?" },
  { speaker: "MARK", text: "No, it isn't. My bedroom is usually [[2]], but my little brother was here yesterday." },
  { speaker: "ANNA", text: "There [[3]] clothes on the bed. Do you need help?" },
  { speaker: "MARK", text: "Yes, please. Can you help me put [[4]] these clothes?" },
  { speaker: "ANNA", text: "Sure. Where do you want to [[5]] the armchair?" },
  { speaker: "MARK", text: "Let's move it to the [[6]]. And the coffee table can be [[7]] the sofa." },
  { speaker: "ANNA", text: "OK. Now there [[8]] a chair in this room. Do you have one?" },
  { speaker: "MARK", text: "Yes, there is one in the kitchen. It's old, but it isn't [[9]]." },
  { speaker: "ANNA", text: "Great. Now your room looks much better!" },
];

const HW_DIALOGUE: { speaker: string; text: string }[] = [
  { speaker: "SALESCLERK", text: "Good morning! Can I help you?" },
  { speaker: "CUSTOMER", text: "Yes, please. I'm looking for a [[1]] for my bedroom." },
  { speaker: "SALESCLERK", text: "We have some very nice models. Where do you want to [[2]] it?" },
  { speaker: "CUSTOMER", text: "Next to the [[3]], please." },
  { speaker: "SALESCLERK", text: "This one is very popular. It's new and it isn't [[4]]." },
  { speaker: "CUSTOMER", text: "Hmm, but this other one is [[5]]. Look at the leg!" },
  { speaker: "SALESCLERK", text: "Oh, you're right. I'm sorry. Let me get another one." },
  { speaker: "CUSTOMER", text: "Thank you. And do you have a [[6]] in this color?" },
  { speaker: "SALESCLERK", text: "Yes, we do. There [[7]] three models in the back of the store." },
  { speaker: "CUSTOMER", text: "Perfect! I want to [[8]] them." },
];

const HW_PAST: { present: string; past: string }[] = [
  { present: "I put the chair next to the closet.", past: "I put the chair next to the closet." },
  { present: "My bedroom is very messy.", past: "My bedroom was very messy." },
  { present: "She moves the sofa to the left.", past: "She moved the sofa to the left." },
  { present: "There are many books on the desk.", past: "There were many books on the desk." },
  { present: "We want to clean up the living room.", past: "We wanted to clean up the living room." },
  { present: "There isn't a mirror in the bathroom.", past: "There wasn't a mirror in the bathroom." },
  { present: "They are at home in the morning.", past: "They were at home in the morning." },
];

const HW_TRANSLATE: { pt: string; en: string }[] = [
  { pt: "Eu quero colocar uma cadeira no meu quarto.", en: "I want to put a chair in my bedroom." },
  { pt: "Meu quarto está muito bagunçado.", en: "My bedroom is very messy." },
  { pt: "Vamos mover a poltrona para a direita.", en: "Let's move the armchair to the right." },
  { pt: "Tem muitos livros em cima da escrivaninha.", en: "There are many books on the desk." },
  { pt: "Não tem um tapete na sala de estar.", en: "There isn't a carpet in the living room." },
  { pt: "Por favor, guarde suas roupas no armário.", en: "Please, put your clothes away in the closet." },
  { pt: "Eu mudei a mesa de centro para a esquerda ontem.", en: "I moved the coffee table to the left yesterday." },
];

const HW_ORDER: { scrambled: string; answer: string }[] = [
  { scrambled: "chair / put / I / a / want / to / here", answer: "I want to put a chair here." },
  { scrambled: "bedroom / messy / is / my / very", answer: "My bedroom is very messy." },
  { scrambled: "the / let's / to / desk / move / left / the", answer: "Let's move the desk to the left." },
  { scrambled: "are / books / there / many / desk / on / the", answer: "There are many books on the desk." },
  { scrambled: "closet / isn't / a / there / this / in / room", answer: "There isn't a closet in this room." },
  { scrambled: "away / clothes / put / your / please", answer: "Please put your clothes away." },
  { scrambled: "carpet / the / is / dirty / very", answer: "The carpet is very dirty." },
  { scrambled: "yesterday / moved / we / the / armchair / to / the / right", answer: "We moved the armchair to the right yesterday." },
];

const HW_QUESTIONS: string[] = [
  "Is your bedroom usually tidy or messy? Why?",
  "What furniture is there in your living room?",
  "Where do you usually put your clothes at the end of the day?",
  "What did you move in your house last year?",
  "Is there a shopping mall near your house? What can you buy there?",
  "What do you do when your house is a mess?",
];

const HW_MISTAKES: { sentence: string; answer: string }[] = [
  { sentence: "There is many chairs in the living room.", answer: "There are many chairs in the living room." },
  { sentence: "She move the desk to the right yesterday.", answer: "She moved the desk to the right yesterday." },
  { sentence: "I want to putting a carpet in my bedroom.", answer: "I want to put a carpet in my bedroom." },
  { sentence: "There aren't some armchairs in the bedroom.", answer: "There aren't any armchairs in the bedroom." },
  { sentence: "My house is very mess today.", answer: "My house is very messy today." },
];

const HW_NATIVE: { expression: string; pt: string; example: string }[] = [
  { expression: "What a mess!", pt: "Que bagunça!", example: "What a mess! Please put your clothes away." },
  { expression: "put away", pt: "guardar / arrumar", example: "Put away your books before dinner." },
  { expression: "give me a hand", pt: "me dar uma mão", example: "Can you give me a hand with this sofa?" },
  { expression: "tidy up", pt: "arrumar / organizar", example: "I need to tidy up my bedroom before my mom arrives." },
  { expression: "out of place", pt: "fora do lugar", example: "The coffee table is out of place. Let's move it." },
];

// ============================================
// MAIN COMPONENT – LESSON 61
// ============================================
export default function Lesson61MyHouseRoutine() {
  const router = useRouter();
  const [openDrills, setOpenDrills] = useState({
    verbs: false,
    vocabulary: false,
    usefulPhrases: false,
    grammar: false,
  });

  const [noteModal, setNoteModal] = useState<NoteModalState>({
    isOpen: false,
    sectionTitle: '',
    noteContent: '',
  });

  // LEAF – persistent section notes + persistent answers
  const { value: savedNotes, setValue: setSavedNotes } = usePersistentJSON<Record<string, string>>(SECTION_NOTES_KEY, {});
  const { answers, setAnswer, saveNow, resetProgress, status } = useLessonProgress(PROGRESS_KEY);

  // LEAF – floating pen / notes panel
  const [isNotesPanelOpen, setIsNotesPanelOpen] = useState(false);

  // LEAF – HOMEWORK collapsible state
  const [openHomework, setOpenHomework] = useState(false);

  // Substitution state is derived from the persisted answers (keys: "sub:<exerciseKey>")
  const substitutionState = useMemo(() => {
    const out: Record<string, number> = {};
    Object.keys(answers).forEach((k) => {
      if (k.startsWith("sub:")) out[k.slice(4)] = Number(answers[k]) || 0;
    });
    return out;
  }, [answers]);

  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [isMainImageModalOpen, setIsMainImageModalOpen] = useState(false);

  const [showMakeItYoursPt, setShowMakeItYoursPt] = useState(true);

  const toggleDrill = (section: SectionKey) => {
    setOpenDrills(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const openNoteModal = (sectionTitle: string) => {
    setNoteModal({
      isOpen: true,
      sectionTitle,
      noteContent: savedNotes[sectionTitle] || '',
    });
  };

  const saveNote = (note: string) => {
    setSavedNotes(prev => ({ ...prev, [noteModal.sectionTitle]: note }));
  };

  const handleOptionClick = (key: string, index: number) => {
    setAnswer(`sub:${key}`, String(index));
  };

  const getCurrentIndex = (key: string) => substitutionState[key] || 0;

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.speechSynthesis.getVoices();
    }
  }, []);

  const mainImage = "https://github.com/Sullivan-code/english-audios/blob/main/ChatGPT%20Image%207%20de%20set.%20de%202026%2C%2023_39_19%20(1).png?raw=true";
  const readingImage = "https://images.pexels.com/photos/4050315/pexels-photo-4050315.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2";
  const placesImage = "https://images.pexels.com/photos/3182746/pexels-photo-3182746.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2";
  const digitalImage = "https://images.pexels.com/photos/572056/pexels-photo-572056.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2";
  const grammarImage = "https://github.com/Sullivan-code/english-audios/blob/main/ChatGPT%20Image%207%20de%20set.%20de%202026%2C%2023_04_40.png?raw=true";

  // ---------- VERBS (LESSON 61 CONTENT IN THE REFERENCE CARD SCHEME) ----------
  const verbsCards = [
    {
      title: "TO MOVE / MOVED",
      infinitive: { en: "to move", pt: "= mover, mudar" },
      past: { en: "moved", pt: "= moveu, mudou" },
    },
    {
      title: "TO PUT / PUT",
      infinitive: { en: "to put", pt: "= colocar, pôr" },
      past: { en: "put", pt: "= colocou, pôs" },
    },
  ];

  const verbsSubstitution: SubstitutionExercise[] = [
    {
      key: "verb-1",
      original: "Eu coloco, ponho. / ela / nós",
      options: [
        { label: "Eu", replacement: "I put.", pt: "Eu coloco, ponho." },
        { label: "Ela", replacement: "She puts.", pt: "Ela põe." },
        { label: "Nós", replacement: "We put.", pt: "Nós colocamos, pomos." }
      ],
      currentIndex: 0,
    },
    {
      key: "verb-2",
      original: "Você muda. / eles / nós",
      options: [
        { label: "Você", replacement: "You move.", pt: "Você muda." },
        { label: "Eles", replacement: "They move.", pt: "Eles mudam." },
        { label: "Nós", replacement: "We move.", pt: "Nós mudamos." }
      ],
      currentIndex: 0,
    },
    {
      key: "verb-3",
      original: "Ele move. / ela / vocês",
      options: [
        { label: "Ele", replacement: "He moves.", pt: "Ele move." },
        { label: "Ela", replacement: "She moves.", pt: "Ela move." },
        { label: "Vocês", replacement: "You move.", pt: "Vocês mudam." }
      ],
      currentIndex: 0,
    },
    {
      key: "verb-4",
      original: "Eu quero mudar. / nós / eles",
      options: [
        { label: "Eu", replacement: "I want to move.", pt: "Eu quero mudar." },
        { label: "Nós", replacement: "We want to move.", pt: "Nós queremos mudar." },
        { label: "Eles", replacement: "They want to move.", pt: "Eles querem mudar." }
      ],
      currentIndex: 0,
    },
    {
      key: "verb-5",
      original: "Ela põe. / ele / eu",
      options: [
        { label: "Ela", replacement: "She puts.", pt: "Ela põe." },
        { label: "Ele", replacement: "He puts.", pt: "Ele põe." },
        { label: "Eu", replacement: "I put.", pt: "Eu coloco, ponho." }
      ],
      currentIndex: 0,
    },
    // NEW – past tense (≈20% of Open Drills)
    {
      key: "verb-6",
      original: "Eu mudei. / ela / nós (passado)",
      options: [
        { label: "Eu", replacement: "I moved.", pt: "Eu mudei." },
        { label: "Ela", replacement: "She moved.", pt: "Ela mudou." },
        { label: "Nós", replacement: "We moved.", pt: "Nós mudamos." }
      ],
      currentIndex: 0,
    },
  ];

  // ---------- NEW WORDS ----------
  const vocabSubstitution: SubstitutionExercise[] = [
    {
      key: "vocab-1",
      original: "Eu quero colocar uma cadeira aqui. / poltrona / tapete",
      options: [
        { label: "cadeira", replacement: "I want to put a chair here.", pt: "Eu quero colocar uma cadeira aqui." },
        { label: "poltrona", replacement: "I want to put an armchair here.", pt: "Eu quero colocar uma poltrona aqui." },
        { label: "tapete", replacement: "I want to put a carpet here.", pt: "Eu quero colocar um tapete aqui." }
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-2",
      original: "Meu quarto está bagunçado. / arrumado / sujo",
      options: [
        { label: "bagunçado", replacement: "My bedroom is messy.", pt: "Meu quarto está bagunçado." },
        { label: "arrumado", replacement: "My bedroom is tidy.", pt: "Meu quarto está arrumado." },
        { label: "sujo", replacement: "My bedroom is dirty.", pt: "Meu quarto está sujo." }
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-3",
      original: "Esta cadeira está suja. / escrivaninha / cômoda",
      options: [
        { label: "cadeira", replacement: "This chair is dirty.", pt: "Esta cadeira está suja." },
        { label: "escrivaninha", replacement: "This desk is dirty.", pt: "Esta escrivaninha está suja." },
        { label: "cômoda", replacement: "This dresser is dirty.", pt: "Esta cômoda está suja." }
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-4",
      original: "Vamos mover a escrivaninha para a direita. / para a esquerda",
      options: [
        { label: "para a direita", replacement: "Let's move the desk to the right.", pt: "Vamos mover a escrivaninha para a direita." },
        { label: "para a esquerda", replacement: "Let's move the desk to the left.", pt: "Vamos mover a escrivaninha para a esquerda." }
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-5",
      original: "Vamos colocar uma cadeira ao lado do meu guarda-roupa. / escrivaninha / poltrona",
      options: [
        { label: "cadeira", replacement: "Let's put a chair next to my closet.", pt: "Vamos colocar uma cadeira ao lado do meu guarda-roupa." },
        { label: "escrivaninha", replacement: "Let's put a desk next to my closet.", pt: "Vamos colocar uma escrivaninha ao lado do meu guarda-roupa." },
        { label: "poltrona", replacement: "Let's put an armchair next to my closet.", pt: "Vamos colocar uma poltrona ao lado do meu guarda-roupa." }
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-6",
      original: "Eu não quero colocar uma poltrona na minha sala. / mesa de centro / tapete",
      options: [
        { label: "poltrona", replacement: "I don't want to put an armchair in my living room.", pt: "Eu não quero colocar uma poltrona na minha sala." },
        { label: "mesa de centro", replacement: "I don't want to put a coffee table in my living room.", pt: "Eu não quero colocar uma mesa de centro na minha sala." },
        { label: "tapete", replacement: "I don't want to put a carpet in my living room.", pt: "Eu não quero colocar um tapete na minha sala." }
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-7",
      original: "Este tapete está sujo. / limpo / velho",
      options: [
        { label: "sujo", replacement: "This carpet is dirty.", pt: "Este tapete está sujo." },
        { label: "limpo", replacement: "This carpet is clean.", pt: "Este tapete está limpo." },
        { label: "velho", replacement: "This carpet is old.", pt: "Este tapete está velho." }
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-8",
      original: "Por favor, coloque a cadeira quebrada na outra sala. / escrivaninha / poltrona",
      options: [
        { label: "cadeira", replacement: "Please, put the broken chair in the other room.", pt: "Por favor, coloque a cadeira quebrada na outra sala." },
        { label: "escrivaninha", replacement: "Please, put the broken desk in the other room.", pt: "Por favor, coloque a escrivaninha quebrada na outra sala." },
        { label: "poltrona", replacement: "Please, put the broken armchair in the other room.", pt: "Por favor, coloque a poltrona quebrada na outra sala." }
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-9",
      original: "Vamos mover o sofá para a esquerda. / para a direita",
      options: [
        { label: "para a esquerda", replacement: "Let's move the sofa to the left.", pt: "Vamos mover o sofá para a esquerda." },
        { label: "para a direita", replacement: "Let's move the sofa to the right.", pt: "Vamos mover o sofá para a direita." }
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-10",
      original: "Ela quer mover esta mesa para sala de estar. / cadeira / poltrona",
      options: [
        { label: "mesa", replacement: "She wants to move this table to the living room.", pt: "Ela quer mover esta mesa para a sala de estar." },
        { label: "cadeira", replacement: "She wants to move this chair to the living room.", pt: "Ela quer mover esta cadeira para a sala de estar." },
        { label: "poltrona", replacement: "She wants to move this armchair to the living room.", pt: "Ela quer mover esta poltrona para a sala de estar." }
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-11",
      original: "O quarto dela está arrumado. / bagunçado / sujo",
      options: [
        { label: "arrumado", replacement: "Her bedroom is tidy.", pt: "O quarto dela está arrumado." },
        { label: "bagunçado", replacement: "Her bedroom is messy.", pt: "O quarto dela está bagunçado." },
        { label: "sujo", replacement: "Her bedroom is dirty.", pt: "O quarto dela está sujo." }
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-12",
      original: "O guarda-roupa dele está sempre bagunçado. / arrumado / limpo",
      options: [
        { label: "bagunçado", replacement: "His closet is always messy.", pt: "O guarda-roupa dele está sempre bagunçado." },
        { label: "arrumado", replacement: "His closet is always tidy.", pt: "O guarda-roupa dele está sempre arrumado." },
        { label: "limpo", replacement: "His closet is always clean.", pt: "O guarda-roupa dele está sempre limpo." }
      ],
      currentIndex: 0,
    },
    // NEW – past tense (≈20% of Open Drills)
    {
      key: "vocab-13",
      original: "Eu coloquei uma cadeira aqui ontem. / poltrona / tapete",
      options: [
        { label: "cadeira", replacement: "I put a chair here yesterday.", pt: "Eu coloquei uma cadeira aqui ontem." },
        { label: "poltrona", replacement: "I put an armchair here yesterday.", pt: "Eu coloquei uma poltrona aqui ontem." },
        { label: "tapete", replacement: "I put a carpet here yesterday.", pt: "Eu coloquei um tapete aqui ontem." }
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-14",
      original: "Meu quarto estava bagunçado ontem. / arrumado / sujo",
      options: [
        { label: "bagunçado", replacement: "My bedroom was messy yesterday.", pt: "Meu quarto estava bagunçado ontem." },
        { label: "arrumado", replacement: "My bedroom was tidy yesterday.", pt: "Meu quarto estava arrumado ontem." },
        { label: "sujo", replacement: "My bedroom was dirty yesterday.", pt: "Meu quarto estava sujo ontem." }
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-15",
      original: "Eu movi a escrivaninha para a direita ontem. / para a esquerda",
      options: [
        { label: "para a direita", replacement: "I moved the desk to the right yesterday.", pt: "Eu movi a escrivaninha para a direita ontem." },
        { label: "para a esquerda", replacement: "I moved the desk to the left yesterday.", pt: "Eu movi a escrivaninha para a esquerda ontem." }
      ],
      currentIndex: 0,
    },
  ];

  // ---------- SPEAK LIKE A NATIVE ----------
  const phrasesSubstitution: SubstitutionExercise[] = [
    {
      key: "phrase-1",
      original: "Que bagunça! Guarde suas roupas, por favor. / livros",
      options: [
        { label: "roupas", replacement: "What a mess! Put your clothes away, please.", pt: "Que bagunça! Guarde suas roupas, por favor." },
        { label: "livros", replacement: "What a mess! Put your books away, please.", pt: "Que bagunça! Guarde seus livros, por favor." }
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-2",
      original: "Guarde suas coisas e venha aqui, por favor. / bolsa / sacola",
      options: [
        { label: "coisas", replacement: "Put away your stuff and come here, please.", pt: "Guarde suas coisas e venha aqui, por favor." },
        { label: "bolsa", replacement: "Put away your bag and come here, please.", pt: "Guarde sua bolsa e venha aqui, por favor." },
        { label: "sacola", replacement: "Put away your shopping bag and come here, please.", pt: "Guarde sua sacola e venha aqui, por favor." }
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-3",
      original: "Ela precisa limpar o quarto dela. / carro / guarda-roupa",
      options: [
        { label: "quarto", replacement: "She needs to clean her bedroom.", pt: "Ela precisa limpar o quarto dela." },
        { label: "carro", replacement: "She needs to clean her car.", pt: "Ela precisa limpar o carro dela." },
        { label: "guarda-roupa", replacement: "She needs to clean her closet.", pt: "Ela precisa limpar o guarda-roupa dela." }
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-4",
      original: "Que bagunça! Você precisa de ajuda? / quer",
      options: [
        { label: "precisa", replacement: "What a mess! Do you need help?", pt: "Que bagunça! Você precisa de ajuda?" },
        { label: "quer", replacement: "What a mess! Do you want help?", pt: "Que bagunça! Você quer ajuda?" }
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-5",
      original: "Não compre esta cadeira. Está quebrada. / mesa / poltrona",
      options: [
        { label: "cadeira", replacement: "Don't buy this chair. It's broken.", pt: "Não compre esta cadeira. Está quebrada." },
        { label: "mesa", replacement: "Don't buy this table. It's broken.", pt: "Não compre esta mesa. Está quebrada." },
        { label: "poltrona", replacement: "Don't buy this armchair. It's broken.", pt: "Não compre esta poltrona. Está quebrada." }
      ],
      currentIndex: 0,
    },
    // NEW – past tense (≈20% of Open Drills)
    {
      key: "phrase-6",
      original: "Que bagunça! Você guardou suas roupas? / livros",
      options: [
        { label: "roupas", replacement: "What a mess! Did you put your clothes away?", pt: "Que bagunça! Você guardou suas roupas?" },
        { label: "livros", replacement: "What a mess! Did you put your books away?", pt: "Que bagunça! Você guardou seus livros?" }
      ],
      currentIndex: 0,
    },
  ];

  // ---------- GRAMMAR ----------
  const grammarSubstitution: SubstitutionExercise[] = [
    {
      key: "grammar-1",
      original: "Que bagunça! Tem muitos livros aqui. / pessoas / sacolas",
      options: [
        { label: "livros", replacement: "What a mess! There are many books here.", pt: "Que bagunça! Tem muitos livros aqui." },
        { label: "pessoas", replacement: "What a mess! There are many people here.", pt: "Que bagunça! Tem muitas pessoas aqui." },
        { label: "sacolas", replacement: "What a mess! There are many bags here.", pt: "Que bagunça! Tem muitas sacolas aqui." }
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-2",
      original: "Tem roupas em cima da cama. Guarde-as, por favor. / bolsas / remédios",
      options: [
        { label: "roupas", replacement: "There are clothes on the bed. Put them away, please.", pt: "Tem roupas em cima da cama. Guarde-as, por favor." },
        { label: "bolsas", replacement: "There are bags on the bed. Put them away, please.", pt: "Tem bolsas em cima da cama. Guarde-as, por favor." },
        { label: "remédios", replacement: "There are medicines on the bed. Put them away, please.", pt: "Tem remédios em cima da cama. Guarde-os, por favor." }
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-3",
      original: "Não tem uma cadeira para mim. / mesa / lugar",
      options: [
        { label: "cadeira", replacement: "There isn't a chair for me.", pt: "Não tem uma cadeira para mim." },
        { label: "mesa", replacement: "There isn't a table for me.", pt: "Não tem uma mesa para mim." },
        { label: "lugar", replacement: "There isn't a place for me.", pt: "Não tem um lugar para mim." }
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-4",
      original: "Não tem mesas de centro nesta loja. / sapatos / camisetas",
      options: [
        { label: "mesas de centro", replacement: "There aren't coffee tables at this store.", pt: "Não tem mesas de centro nesta loja." },
        { label: "sapatos", replacement: "There aren't shoes at this store.", pt: "Não tem sapatos nesta loja." },
        { label: "camisetas", replacement: "There aren't t-shirts at this store.", pt: "Não tem camisetas nesta loja." }
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-5",
      original: "Tem um shopping perto daqui? / praça / museu",
      options: [
        { label: "shopping", replacement: "Is there a shopping mall near here?", pt: "Tem um shopping perto daqui?" },
        { label: "praça", replacement: "Is there a square near here?", pt: "Tem uma praça perto daqui?" },
        { label: "museu", replacement: "Is there a museum near here?", pt: "Tem um museu perto daqui?" }
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-6",
      original: "Tem muitos livros na sua mochila? / remédios / coisas",
      options: [
        { label: "livros", replacement: "Are there a lot of books in your backpack?", pt: "Tem muitos livros na sua mochila?" },
        { label: "remédios", replacement: "Are there a lot of medicines in your backpack?", pt: "Tem muitos remédios na sua mochila?" },
        { label: "coisas", replacement: "Are there a lot of things in your backpack?", pt: "Tem muitas coisas na sua mochila?" }
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-7",
      original: "Coloque sua bolsa aqui. / sacola / passaporte",
      options: [
        { label: "bolsa", replacement: "Put your bag here.", pt: "Coloque sua bolsa aqui." },
        { label: "sacola", replacement: "Put your shopping bag here.", pt: "Coloque sua sacola aqui." },
        { label: "passaporte", replacement: "Put your passport here.", pt: "Coloque seu passaporte aqui." }
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-8",
      original: "Tem um restaurante aqui? / estacionamento / piscina",
      options: [
        { label: "restaurante", replacement: "Is there a restaurant here?", pt: "Tem um restaurante aqui?" },
        { label: "estacionamento", replacement: "Is there a parking lot here?", pt: "Tem um estacionamento aqui?" },
        { label: "piscina", replacement: "Is there a swimming pool here?", pt: "Tem uma piscina aqui?" }
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-9",
      original: "Não tem muitos estrangeiros na minha cidade. / crianças / igrejas",
      options: [
        { label: "estrangeiros", replacement: "There aren't many foreigners in my city.", pt: "Não tem muitos estrangeiros na minha cidade." },
        { label: "crianças", replacement: "There aren't many children in my city.", pt: "Não tem muitas crianças na minha cidade." },
        { label: "igrejas", replacement: "There aren't many churches in my city.", pt: "Não tem muitas igrejas na minha cidade." }
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-10",
      original: "Tem um caixa eletrônico aqui? / loja de departamento / outlet",
      options: [
        { label: "caixa eletrônico", replacement: "Is there an ATM here?", pt: "Tem um caixa eletrônico aqui?" },
        { label: "loja de departamento", replacement: "Is there a department store here?", pt: "Tem uma loja de departamento aqui?" },
        { label: "outlet", replacement: "Is there an outlet here?", pt: "Tem um outlet aqui?" }
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-11",
      original: "Não tem um armário neste quarto. / cômoda / cadeira",
      options: [
        { label: "armário", replacement: "There isn't a closet in this bedroom.", pt: "Não tem um armário neste quarto." },
        { label: "cômoda", replacement: "There isn't a dresser in this bedroom.", pt: "Não tem uma cômoda neste quarto." },
        { label: "cadeira", replacement: "There isn't a chair in this bedroom.", pt: "Não tem uma cadeira neste quarto." }
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-12",
      original: "Tem muitos alunos na sua escola? / estrangeiros / professores",
      options: [
        { label: "alunos", replacement: "Are there many students in your school?", pt: "Tem muitos alunos na sua escola?" },
        { label: "estrangeiros", replacement: "Are there many foreigners in your school?", pt: "Tem muitos estrangeiros na sua escola?" },
        { label: "professores", replacement: "Are there many teachers in your school?", pt: "Tem muitos professores na sua escola?" }
      ],
      currentIndex: 0,
    },
    // NEW – past tense (≈20% of Open Drills)
    {
      key: "grammar-13",
      original: "Tinha muitos livros aqui ontem. / pessoas / sacolas",
      options: [
        { label: "livros", replacement: "There were many books here yesterday.", pt: "Tinha muitos livros aqui ontem." },
        { label: "pessoas", replacement: "There were many people here yesterday.", pt: "Tinha muitas pessoas aqui ontem." },
        { label: "sacolas", replacement: "There were many bags here yesterday.", pt: "Tinha muitas sacolas aqui ontem." }
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-14",
      original: "Não tinha uma cadeira para mim ontem. / mesa / lugar",
      options: [
        { label: "cadeira", replacement: "There wasn't a chair for me yesterday.", pt: "Não tinha uma cadeira para mim ontem." },
        { label: "mesa", replacement: "There wasn't a table for me yesterday.", pt: "Não tinha uma mesa para mim ontem." },
        { label: "lugar", replacement: "There wasn't a place for me yesterday.", pt: "Não tinha um lugar para mim ontem." }
      ],
      currentIndex: 0,
    },
  ];

  const allExercises = [...verbsSubstitution, ...vocabSubstitution, ...phrasesSubstitution, ...grammarSubstitution];

  const getExerciseWithIndex = (key: string) => {
    const ex = allExercises.find(e => e.key === key);
    if (!ex) return null;
    return { ...ex, currentIndex: getCurrentIndex(key) };
  };

  const usefulPhrasesData = [
    {
      en: "Put away these clothes in the closet, please.",
      pt: "Guarde estas roupas no armário, por favor.",
      green: ["Put away", "clothes", "closet"]
    },
    {
      en: "Don't put this chair here. It's broken.",
      pt: "Não coloque essa cadeira aqui. Ela está quebrada.",
      green: ["put", "chair", "broken"]
    },
    {
      en: "What a mess!",
      pt: "Que bagunça!",
      green: ["mess"]
    },
    {
      en: "I always clean up my desk after work.",
      pt: "Eu sempre limpo minha escrivaninha depois do trabalho.",
      green: ["clean up", "desk"]
    }
  ];

  // ---------- NEW B2 SENTENCES FOR "MAKE IT YOURS!" ----------
  const makeItYoursData = [
    {
      en: "I moved this coffee table to the left yesterday.",
      pt: "Eu movi esta mesa de centro para a esquerda ontem.",
      green: ["moved", "coffee table", "left"]
    },
    {
      en: "Please don't put the dirty carpets here.",
      pt: "Por favor, não coloque os tapetes sujos aqui.",
      green: ["don't put", "dirty carpets", "here"]
    },
    {
      en: "Let's move this armchair to the right side.",
      pt: "Vamos mover esta poltrona para o lado direito.",
      green: ["move", "armchair", "right side"]
    },
    {
      en: "Please put the desk next to the dresser.",
      pt: "Por favor, coloque a escrivaninha ao lado da cômoda.",
      green: ["put", "desk", "dresser"]
    },
    {
      en: "Your bedroom is incredibly tidy, whereas my house is actually quite messy!",
      pt: "Seu quarto é incrivelmente arrumado, enquanto minha casa é realmente bastante bagunçada!",
      green: ["bedroom", "tidy", "messy"]
    },
    {
      en: "What a mess! I really need to clean up this kitchen right now.",
      pt: "Que bagunça! Eu realmente preciso limpar esta cozinha agora mesmo.",
      green: ["mess", "clean up", "kitchen"]
    },
    {
      en: "Could you explain why you need to move to New York?",
      pt: "Você poderia explicar por que precisa se mudar para Nova York?",
      green: ["need to move", "New York"]
    },
    {
      en: "My husband is eager to put a brand new closet in our bedroom.",
      pt: "Meu marido está ansioso para colocar um guarda-roupa novo no nosso quarto.",
      green: ["put", "brand new closet", "bedroom"]
    },
    {
      en: "The laptop resting on the desk is unfortunately broken.",
      pt: "O notebook descansando sobre a escrivaninha está infelizmente quebrado.",
      green: ["laptop", "desk", "broken"]
    },
    {
      en: "Could you tell me if there is a vegan restaurant near here?",
      pt: "Você poderia me dizer se há um restaurante vegano perto daqui?",
      green: ["vegan restaurant", "near here"]
    },
    {
      en: "There are actually several good bookstores located in this mall.",
      pt: "Na verdade, há várias boas livrarias localizadas neste shopping.",
      green: ["several", "good bookstores", "mall"]
    }
  ];

  return (
    <div
      className="min-h-screen rounded-2xl py-16 px-6 bg-fixed"
      style={{
        backgroundImage: `url("https://github.com/Sullivan-code/english-audios/blob/main/batch1intermediate.png?raw=true")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="max-w-5xl mx-auto bg-[#f0faf5] bg-opacity-95 rounded-[40px] p-10 shadow-lg">

        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-[#0c4a6e] mb-6">🏠 Lesson 61 - My House &amp; My Routine</h1>
          <SpeakSentence text="Learn to talk about your house, furniture, and daily routine activities." className="text-xl text-gray-700 max-w-3xl mx-auto mb-8">
            📚 Learn to talk about your house, furniture, and daily routine activities.
          </SpeakSentence>
          <div className="w-64 h-64 mx-auto">
            <img
              src={mainImage}
              alt="House and daily routine"
              onClick={() => setIsMainImageModalOpen(true)}
              className="w-full h-full object-cover rounded-2xl shadow-md cursor-pointer"
            />
          </div>
        </div>

        {/* ===================== SECTION 1 – VERBS (SCHEME FROM SCREENSHOT + LESSON 61 CONTENT) ===================== */}
        <div className="bg-white rounded-[30px] shadow-lg mb-10 overflow-hidden border border-indigo-100">
          <div className="bg-gradient-to-r from-[#4f6ef7] to-[#8b5cf6] text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <span className="text-xl">◇</span> VERBS
              </h2>
              <PencilIcon onClick={() => openNoteModal('Verbs')} light />
            </div>
            <button
              onClick={() => toggleDrill('verbs')}
              className="inline-block rounded-full bg-white/20 text-white px-8 py-2.5 text-sm font-medium transition-all duration-300 hover:bg-white/30"
            >
              {openDrills.verbs ? 'Hide Exercise' : 'Show Exercise'}
            </button>
          </div>
          <div className="p-8">
            <SpeakSentence
              text="Click on the verbs to hear the pronunciation and practice their forms"
              className="text-md text-gray-600 mb-6 italic flex items-center gap-2"
            >
              🎧 Click on the verbs to hear the pronunciation and practice their forms
            </SpeakSentence>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-4">
              {verbsCards.map((card, idx) => (
                <div
                  key={idx}
                  className="bg-[#f4f7ff] border border-[#dbe4ff] rounded-2xl p-5"
                >
                  <h3 className="text-sm font-bold text-[#4f6ef7] tracking-wide mb-3">
                    {card.title}
                  </h3>

                  {/* INFINITIVE CARD */}
                  <div className="bg-white rounded-xl p-3.5 mb-3 flex items-center justify-between shadow-sm border border-gray-100">
                    <div>
                      <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">
                        INFINITIVE
                      </div>
                      <button
                        onClick={() => speakEnglish(card.infinitive.en, 0.9)}
                        className="text-lg font-bold text-[#4f6ef7] hover:text-[#3b5bdb] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                        title="Click to hear pronunciation"
                      >
                        {card.infinitive.en}
                        <Volume2 size={14} className="text-[#4f6ef7]/70" />
                      </button>
                    </div>
                    <div className="text-sm text-gray-600 italic text-right">
                      {card.infinitive.pt}
                    </div>
                  </div>

                  {/* PAST CARD */}
                  <div className="bg-white rounded-xl p-3.5 flex items-center justify-between shadow-sm border border-gray-100">
                    <div>
                      <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">
                        PAST
                      </div>
                      <button
                        onClick={() => speakEnglish(card.past.en, 0.9)}
                        className="text-lg font-bold text-[#4f6ef7] hover:text-[#3b5bdb] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                        title="Click to hear pronunciation"
                      >
                        {card.past.en}
                        <Volume2 size={14} className="text-[#4f6ef7]/70" />
                      </button>
                    </div>
                    <div className="text-sm text-gray-600 italic text-right">
                      {card.past.pt}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {openDrills.verbs && (
              <div className="mt-6 bg-[#f4f7ff] border border-[#dbe4ff] rounded-2xl p-6 space-y-4" style={{ animation: 'fadeIn 0.3s ease-out' }}>
                {verbsSubstitution.map((ex) => {
                  const currentEx = getExerciseWithIndex(ex.key);
                  if (!currentEx) return null;
                  return (
                    <SubstitutionOptions
                      key={ex.key}
                      exercise={currentEx}
                      onOptionClick={handleOptionClick}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ===================== SECTION 2 – NEW WORDS ===================== */}
        <div className="bg-white border-2 border-green-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 NEW WORDS</h2>
              <PencilIcon onClick={() => openNoteModal('New Words')} />
            </div>
            <button
              onClick={() => toggleDrill('vocabulary')}
              className="inline-block rounded-full bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-3 text-sm transition-all duration-300 hover:from-emerald-600 hover:to-emerald-800"
            >
              {openDrills.vocabulary ? 'Hide Exercise' : 'Show Exercise'}
            </button>
          </div>
          <div className="p-8">
            <SpeakSentence text="Click on each word to hear its correct pronunciation" className="text-md text-gray-600 mb-4 italic">
              🎧 Click on each word to hear its correct pronunciation
            </SpeakSentence>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {[
                { en: "armchair", pt: "poltrona" },
                { en: "chair", pt: "cadeira" },
                { en: "desk", pt: "escrivaninha" },
                { en: "carpet", pt: "tapete" },
                { en: "tidy", pt: "arrumado(a)" },
                { en: "broken", pt: "quebrado(a)" },
                { en: "messy", pt: "bagunçado(a)" },
                { en: "dirty", pt: "sujo(a)" },
                { en: "to the left", pt: "para a esquerda" },
                { en: "to the right", pt: "para a direita" },
                { en: "next to", pt: "ao lado de" },
                { en: "closet", pt: "guarda-roupa" },
                { en: "dresser", pt: "cômoda" },
                { en: "coffee table", pt: "mesa de centro" },
              ].map((word, idx) => (
                <div key={idx} className="bg-green-50 p-3 rounded-lg border border-green-200">
                  <SpeakText text={word.en} className="text-green-600 font-bold cursor-pointer text-left w-full block">
                    {word.en}
                  </SpeakText>
                  <div className="text-gray-600 text-sm mt-1">{word.pt}</div>
                </div>
              ))}
            </div>
            {openDrills.vocabulary && (
              <div className="mt-4 bg-green-50 rounded-2xl p-6 space-y-4" style={{ animation: 'fadeIn 0.3s ease-out' }}>
                {vocabSubstitution.map((ex) => {
                  const currentEx = getExerciseWithIndex(ex.key);
                  if (!currentEx) return null;
                  return (
                    <SubstitutionOptions
                      key={ex.key}
                      exercise={currentEx}
                      onOptionClick={handleOptionClick}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ===================== SECTION 3 – SPEAK LIKE A NATIVE ===================== */}
        <div className="bg-white border-2 border-green-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 Speak Like a Native</h2>
              <PencilIcon onClick={() => openNoteModal('Useful Phrases')} />
            </div>
            <button
              onClick={() => toggleDrill('usefulPhrases')}
              className="inline-block rounded-full bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-3 text-sm transition-all duration-300 hover:from-emerald-600 hover:to-emerald-800"
            >
              {openDrills.usefulPhrases ? 'Hide Exercise' : 'Show Exercise'}
            </button>
          </div>
          <div className="p-8">
            <SpeakSentence text="Practice common phrases for daily communication" className="text-md text-gray-600 mb-4 italic">
              💬 Practice common phrases for daily communication
            </SpeakSentence>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {usefulPhrasesData.map((item, idx) => (
                <HighlightedPhrase
                  key={idx}
                  text={item.en}
                  greenWords={item.green}
                  translation={item.pt}
                />
              ))}
            </div>
            {openDrills.usefulPhrases && (
              <div className="mt-4 bg-green-50 rounded-2xl p-6 space-y-4" style={{ animation: 'fadeIn 0.3s ease-out' }}>
                {phrasesSubstitution.map((ex) => {
                  const currentEx = getExerciseWithIndex(ex.key);
                  if (!currentEx) return null;
                  return (
                    <SubstitutionOptions
                      key={ex.key}
                      exercise={currentEx}
                      onOptionClick={handleOptionClick}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ===================== SECTION 4 – GRAMMAR ===================== */}
        <div className="bg-white border-2 border-green-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 GRAMMAR</h2>
              <PencilIcon onClick={() => openNoteModal('Grammar')} />
            </div>
            <button
              onClick={() => toggleDrill('grammar')}
              className="inline-block rounded-full bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-3 text-sm transition-all duration-300 hover:from-emerald-600 hover:to-emerald-800"
            >
              {openDrills.grammar ? 'Hide Exercise' : 'Show Exercise'}
            </button>
          </div>
          <div className="p-8">
            <SpeakSentence text="Structures for talking about existence and location" className="text-md text-gray-600 mb-4 italic">
              📚 Structures for talking about existence and location
            </SpeakSentence>

            <div className="mb-6 cursor-pointer" onClick={() => setIsImageModalOpen(true)}>
              <img
                src={grammarImage}
                alt="Grammar illustration – There is / There are"
                className="w-full h-auto object-contain rounded-2xl shadow-md hover:shadow-xl transition-shadow"
              />
              <p className="text-center text-sm text-gray-500 mt-2">👆 Clique na imagem para ampliar</p>
            </div>

            <div className="bg-green-50 p-4 rounded-[20px] text-gray-800 space-y-3 mb-6">
              {[
                { en: "There is a closet in this room, too.", pt: "Tem um guarda-roupa neste quarto também." },
                { en: "There are four broken chairs here.", pt: "Tem quatro cadeiras quebradas aqui." },
                { en: "There aren't any carpets in my new house.", pt: "Não tem tapetes na minha casa nova." },
                { en: "There isn't a coffee table in this living room.", pt: "Não tem uma mesa de centro nesta sala de estar." },
                { en: "There aren't any armchairs in the bedroom.", pt: "Não há poltronas no quarto." },
                { en: "There isn't a swimming pool in this hotel.", pt: "Não tem uma piscina neste hotel." },
                { en: "Is there an ATM near here?", pt: "Tem algum caixa eletrônico perto daqui?" },
                { en: "How many shopping malls are there in this city?", pt: "Quantos shoppings têm nesta cidade?" },
              ].map((item, idx) => (
                <div key={idx} className="p-3 bg-white rounded-lg">
                  <SpeakSentence text={item.en} className="text-green-600 font-bold cursor-pointer text-left w-full block">
                    {item.en}
                  </SpeakSentence>
                  <div className="text-gray-600 text-sm mt-1">{item.pt}</div>
                </div>
              ))}
            </div>
            {openDrills.grammar && (
              <div className="mt-4 bg-green-50 rounded-2xl p-6 space-y-4" style={{ animation: 'fadeIn 0.3s ease-out' }}>
                {grammarSubstitution.map((ex) => {
                  const currentEx = getExerciseWithIndex(ex.key);
                  if (!currentEx) return null;
                  return (
                    <SubstitutionOptions
                      key={ex.key}
                      exercise={currentEx}
                      onOptionClick={handleOptionClick}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ===================== SECTION 5 – MAKE IT YOURS ===================== */}
        <div className="bg-white border-2 border-green-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 Make it yours!</h2>
              <PencilIcon onClick={() => openNoteModal('Make it yours!')} />
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-green-100 hidden md:block">Practice real-life situations</div>
              <button
                onClick={() => setShowMakeItYoursPt(!showMakeItYoursPt)}
                className="p-1 rounded hover:bg-white/20 transition-colors text-white"
                title={showMakeItYoursPt ? "Ocultar tradução em português" : "Mostrar tradução em português"}
              >
                {showMakeItYoursPt ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>
          <div className="p-8">
            <div className="bg-green-50 rounded-[20px] p-6">

              <div className="mb-6 p-4 bg-white/60 border border-green-200 rounded-xl flex items-start gap-3">
                <span className="text-xl">💡</span>
                <p className="text-gray-700 font-medium">
                  <strong className="text-green-600">Instructions:</strong> Substitute the words highlighted in <span className="text-green-600 font-bold">green</span> with words of your choice to create new sentences in English. Use the eye button at the top to hide the Portuguese translation.
                </p>
              </div>

              <div className="flex flex-col lg:flex-row gap-8">
                <div className="lg:w-2/3 space-y-4">
                  {makeItYoursData.map((s, idx) => (
                    <div key={idx} className="group bg-white p-4 rounded-xl shadow-sm border border-green-100">
                      <div className="flex items-start">
                        <SpeakSentence text={s.en} className="text-base font-medium">
                          {idx+1}. {s.en.split(/(\s+)/).map((word, i) => {
                            const cleanWord = word.replace(/[.,!?;:]/g, '');
                            if (s.green.some(gw => cleanWord.toLowerCase() === gw.toLowerCase())) {
                              return <span key={i} className="text-green-600 font-bold">{word}</span>;
                            }
                            return <span key={i}>{word}</span>;
                          })}
                        </SpeakSentence>
                      </div>

                      {showMakeItYoursPt && (
                        <p className="text-sm text-gray-600 mt-2 ml-6 border-t border-gray-100 pt-2">🇧🇷 {s.pt}</p>
                      )}
                    </div>
                  ))}
                </div>
                <div className="lg:w-1/3 flex flex-col gap-4">
                  <div className="bg-white rounded-2xl p-4 shadow-md h-full">
                    <div className="relative h-40 w-full">
                      <img src={readingImage} alt="Organizing your space" className="rounded-xl object-cover w-full h-full" />
                    </div>
                    <p className="text-center mt-2 text-gray-700 italic">Organizing your space</p>
                  </div>
                  <div className="bg-white rounded-2xl p-4 shadow-md h-full">
                    <div className="relative h-40 w-full">
                      <img src={placesImage} alt="Daily routine at home" className="rounded-xl object-cover w-full h-full" />
                    </div>
                    <p className="text-center mt-2 text-gray-700 italic">Daily routine at home</p>
                  </div>
                  <div className="bg-white rounded-2xl p-4 shadow-md h-full">
                    <div className="relative h-40 w-full">
                      <img src={digitalImage} alt="Modern living" className="rounded-xl object-cover w-full h-full" />
                    </div>
                    <p className="text-center mt-2 text-gray-700 italic">Modern living and technology</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===================== SECTION 6 – WRAP UP! ===================== */}
        <div className="bg-white border-2 border-green-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 px-8 flex justify-between items-center">
            <div>
              <h2 className="text-3xl font-bold">🔹 WRAP UP!</h2>
              <SpeakSentence text="Key expressions and useful vocabulary to remember" className="mt-2 text-green-100 italic">
                📝 Key expressions and useful vocabulary to remember
              </SpeakSentence>
            </div>
          </div>
          <div className="flex flex-col md:flex-row">
            <div className="bg-green-900 text-white flex-1 p-6 space-y-4 text-lg">
              <h3 className="font-bold text-lg mb-4 text-yellow-300">KEY EXPRESSIONS</h3>
              {[
                { en: "I want to move to the countryside.", pt: "Quero me mudar para o campo." },
                { en: "dirty carpet", pt: "tapete sujo" },
                { en: "There is no problem.", pt: "Não há problema." },
                { en: "Let's put these magazines away.", pt: "Vamos guardar essas revistas." },
                { en: "tidy bedroom", pt: "quarto arrumado" },
                { en: "Is there a bank in this station?", pt: "Tem um banco nesta estação?" },
              ].map((item, idx) => (
                <div key={idx}>
                  <div className="flex items-center mb-1">
                    <SpeakSentence text={item.en} className="text-green-200 hover:text-white">• {item.en}</SpeakSentence>
                  </div>
                  <p className="text-green-200 text-sm">{item.pt}</p>
                </div>
              ))}
            </div>
            <div className="bg-green-800 text-white flex-1 p-6 space-y-4 text-lg">
              <div className="space-y-6">
                <div>
                  <h4 className="font-bold text-yellow-300 text-lg mb-3">💡 TIPS</h4>
                  <ul className="list-disc pl-5 space-y-2 text-green-200">
                    <li>Use <strong className="text-white">"There is"</strong> for singular and <strong className="text-white">"There are"</strong> for plural.</li>
                    <li><strong className="text-white">"Put away"</strong> means to store or tidy up.</li>
                    <li><strong className="text-white">"Move"</strong> can mean to change position or to relocate.</li>
                    <li>Use <strong className="text-white">"next to"</strong> to describe proximity.</li>
                  </ul>
                </div>
                <div className="pt-4 border-t border-green-700">
                  <h4 className="font-bold text-yellow-300 text-lg mb-3">📌 REMEMBER</h4>
                  <p className="text-green-200">"What a mess!" is a common exclamation to express disorder.</p>
                </div>
                <div className="pt-4 border-t border-green-700">
                  <p className="text-green-200 text-sm italic">
                    🌟 <strong>Substitute the words in green</strong> to create new sentences and practice fluency.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===================== SECTION 7 – HOMEWORK (LEAF STANDARD) ===================== */}
        <div className="bg-white border-2 border-green-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 px-8 flex justify-between items-center">
            <div>
              <h2 className="text-3xl font-bold">🔹 HOMEWORK</h2>
              <p className="mt-2 text-green-100 italic">
                📚 Practice everything you learned in Lesson 61 — your answers are saved automatically
              </p>
            </div>
            <button
              onClick={() => setOpenHomework(!openHomework)}
              className="inline-block rounded-full bg-white/20 text-white px-8 py-3 text-sm font-semibold transition-all duration-300 hover:bg-white/30"
            >
              {openHomework ? "Hide Homework" : "Show Homework"}
            </button>
          </div>

          {openHomework && (
            <div className="p-8" style={{ animation: "fadeIn 0.3s ease-out" }}>
              <SaveBar status={status} onSave={saveNow} onReset={resetProgress} />

              {/* ---------- 1. CHANGE THE GREEN WORDS ---------- */}
              <HomeworkBlock
                number={1}
                title="Change the green words"
                subtitle="Change the green words. Feel free to change something besides the green words if necessary, but only when needed."
              >
                {HW_CHANGE_GREEN.map((item, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-xl border border-green-200">
                    <p className="text-gray-800 font-medium mb-1">
                      {idx + 1}.{" "}
                      <SpeakSentence text={item.text} className="inline-block">
                        <GreenText text={item.text} green={item.green} />
                      </SpeakSentence>
                    </p>
                    <TextAnswer
                      id={`hw1-${idx}`}
                      value={answers[`hw1-${idx}`] || ""}
                      onChange={(v) => setAnswer(`hw1-${idx}`, v)}
                      placeholder="Write your new sentence here..."
                    />
                  </div>
                ))}
              </HomeworkBlock>

              {/* ---------- 2. ARE YOU READING WELL? ---------- */}
              <HomeworkBlock
                number={2}
                title="Are you reading well?"
                subtitle="Read the story and answer the questions below."
              >
                <div className="w-full">
                  <img
                    src={HW_STORY.image}
                    alt="A messy bedroom being organized"
                    className="w-full max-h-80 object-cover rounded-xl shadow-md"
                  />
                </div>

                <div className="bg-white p-5 rounded-xl border border-green-200">
                  <h4 className="font-bold text-green-700 mb-3">{HW_STORY.title}</h4>
                  {HW_STORY.paragraphs.map((p, i) => (
                    <p key={i} className="text-gray-800 leading-7 mb-3">{p}</p>
                  ))}
                  <button
                    onClick={() => speakEnglish(HW_STORY.paragraphs.join(" "), 0.85)}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-green-600 hover:text-green-800 transition-colors"
                  >
                    <Volume2 size={16} /> Listen to the story
                  </button>
                </div>

                <div className="space-y-3">
                  {HW_STORY.questions.map((q, idx) => (
                    <div key={idx} className="bg-white p-4 rounded-xl border border-green-200">
                      <p className="text-gray-800 font-medium mb-1">
                        {idx + 1}. <SpeakText text={q} className="font-medium">{q}</SpeakText>
                      </p>
                      <TextAnswer
                        id={`hw2-${idx}`}
                        value={answers[`hw2-${idx}`] || ""}
                        onChange={(v) => setAnswer(`hw2-${idx}`, v)}
                        placeholder="Answer in English..."
                        multiline
                        rows={2}
                      />
                    </div>
                  ))}
                </div>
              </HomeworkBlock>

              {/* ---------- 3. SELECT THE CORRECT OPTION ---------- */}
              <HomeworkBlock
                number={3}
                title="Select the correct option"
                subtitle="Choose the correct option to complete each sentence."
              >
                {HW_MCQ.map((item, idx) => {
                  const id = `hw3-${idx}`;
                  const selected = answers[id];
                  return (
                    <div key={idx} className="bg-white p-4 rounded-xl border border-green-200">
                      <p className="text-gray-800 font-medium mb-3">
                        {idx + 1}. {item.sentence}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {item.options.map((opt, i) => {
                          const isSelected = selected === String(i);
                          const isRight = i === item.correct;
                          return (
                            <button
                              key={i}
                              onClick={() => setAnswer(id, String(i))}
                              className={`text-left px-3 py-2 rounded-lg border text-sm font-medium transition ${
                                isSelected
                                  ? isRight
                                    ? "bg-green-500 text-white border-green-500"
                                    : "bg-red-100 text-red-700 border-red-300"
                                  : "bg-white border-gray-200 text-gray-700 hover:bg-green-50"
                              }`}
                            >
                              {opt}
                              {isSelected && (isRight ? " ✔" : " ✘")}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </HomeworkBlock>

              {/* ---------- 4. DESCRIBE THE PICTURE? ---------- */}
              <HomeworkBlock
                number={4}
                title="Describe the picture?"
                subtitle="Describe what you can see in the picture. Use the vocabulary and structures from this lesson."
              >
                <div className="w-full">
                  <img
                    src={HW_DESCRIBE_IMAGE}
                    alt="Living room with furniture"
                    className="w-full max-h-96 object-cover rounded-xl shadow-md"
                  />
                </div>
                <div className="bg-white p-4 rounded-xl border border-green-200">
                  <TextAnswer
                    id="hw4-0"
                    value={answers["hw4-0"] || ""}
                    onChange={(v) => setAnswer("hw4-0", v)}
                    placeholder="Write your description here... Use 'There is / There are', furniture vocabulary and colors."
                    multiline
                    rows={5}
                  />
                </div>
              </HomeworkBlock>

              {/* ---------- 5. FILL OUT THE GAPS ---------- */}
              <HomeworkBlock
                number={5}
                title="Fill out the gaps"
                subtitle="Complete the conversation with the correct words."
              >
                <div className="bg-white p-5 rounded-xl border border-green-200 space-y-1">
                  {HW_GAPS_CONVERSATION.map((line, idx) => (
                    <GapLine
                      key={idx}
                      speaker={line.speaker}
                      text={line.text}
                      prefix="hw5"
                      answers={answers}
                      setAnswer={setAnswer}
                    />
                  ))}
                </div>
              </HomeworkBlock>

              {/* ---------- 6. FILL OUT THE DIALOGUE ---------- */}
              <HomeworkBlock
                number={6}
                title="Fill out the dialogue"
                subtitle="Complete the dialogue at the furniture store."
              >
                <div className="bg-white p-5 rounded-xl border border-green-200 space-y-1">
                  {HW_DIALOGUE.map((line, idx) => (
                    <GapLine
                      key={idx}
                      speaker={line.speaker}
                      text={line.text}
                      prefix="hw6"
                      answers={answers}
                      setAnswer={setAnswer}
                    />
                  ))}
                </div>
              </HomeworkBlock>

              {/* ---------- 7. CHANGE INTO THE PAST ---------- */}
              <HomeworkBlock
                number={7}
                title="Change into the past"
                subtitle="Rewrite each sentence in the past tense."
              >
                {HW_PAST.map((item, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-xl border border-green-200">
                    <p className="text-gray-800 font-medium mb-1">
                      {idx + 1}. <SpeakText text={item.present} className="font-medium">{item.present}</SpeakText>
                    </p>
                    <TextAnswer
                      id={`hw7-${idx}`}
                      value={answers[`hw7-${idx}`] || ""}
                      onChange={(v) => setAnswer(`hw7-${idx}`, v)}
                      placeholder="Write the sentence in the past..."
                      expected={item.past}
                    />
                  </div>
                ))}
              </HomeworkBlock>

              {/* ---------- 8. TRANSLATE INTO ENGLISH ---------- */}
              <HomeworkBlock
                number={8}
                title="Translate into English"
                subtitle="Translate the sentences into English."
              >
                {HW_TRANSLATE.map((item, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-xl border border-green-200">
                    <p className="text-gray-800 font-medium mb-1">
                      {idx + 1}. 🇧🇷 {item.pt}
                    </p>
                    <TextAnswer
                      id={`hw8-${idx}`}
                      value={answers[`hw8-${idx}`] || ""}
                      onChange={(v) => setAnswer(`hw8-${idx}`, v)}
                      placeholder="Write the English sentence..."
                      expected={item.en}
                    />
                  </div>
                ))}
              </HomeworkBlock>

              {/* ---------- 9. PUT THE WORDS IN ORDER ---------- */}
              <HomeworkBlock
                number={9}
                title="Put the words in order"
                subtitle="Reorganize the words to make correct English sentences."
              >
                {HW_ORDER.map((item, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-xl border border-green-200">
                    <p className="text-gray-800 font-medium mb-1">{idx + 1}.</p>
                    <p className="text-sm text-gray-500 italic mb-1">{item.scrambled}</p>
                    <TextAnswer
                      id={`hw9-${idx}`}
                      value={answers[`hw9-${idx}`] || ""}
                      onChange={(v) => setAnswer(`hw9-${idx}`, v)}
                      placeholder="Write the correct sentence..."
                      expected={item.answer}
                    />
                  </div>
                ))}
              </HomeworkBlock>

              {/* ---------- 10. ANSWER THE QUESTIONS ---------- */}
              <HomeworkBlock
                number={10}
                title="Answer the questions"
                subtitle="Answer in English using complete sentences."
              >
                {HW_QUESTIONS.map((q, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-xl border border-green-200">
                    <p className="text-gray-800 font-medium mb-1">
                      {idx + 1}. <SpeakText text={q} className="font-medium">{q}</SpeakText>
                    </p>
                    <TextAnswer
                      id={`hw10-${idx}`}
                      value={answers[`hw10-${idx}`] || ""}
                      onChange={(v) => setAnswer(`hw10-${idx}`, v)}
                      placeholder="Write a complete sentence..."
                      multiline
                      rows={3}
                    />
                  </div>
                ))}
              </HomeworkBlock>

              {/* ---------- 11. CORRECT THE MISTAKES ---------- */}
              <HomeworkBlock
                number={11}
                title="Correct the mistakes"
                subtitle="Each sentence has ONE mistake. Find it and write the correct sentence."
              >
                {HW_MISTAKES.map((item, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-xl border border-green-200">
                    <p className="text-gray-800 font-medium mb-1">
                      {idx + 1}. <span className="text-red-600">✘</span> {item.sentence}
                    </p>
                    <TextAnswer
                      id={`hw11-${idx}`}
                      value={answers[`hw11-${idx}`] || ""}
                      onChange={(v) => setAnswer(`hw11-${idx}`, v)}
                      placeholder="Write the corrected sentence..."
                      expected={item.answer}
                    />
                  </div>
                ))}
              </HomeworkBlock>

              {/* ---------- 12. SPEAK LIKE A NATIVE ---------- */}
              <HomeworkBlock
                number={12}
                title="Speak like a native"
                subtitle="Learn these natural expressions and practice them aloud."
              >
                {HW_NATIVE.map((item, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-xl border border-green-200">
                    <p className="font-bold text-green-700">
                      {idx + 1}.{" "}
                      <SpeakText text={item.expression} className="font-bold text-green-700">
                        {item.expression}
                      </SpeakText>
                    </p>
                    <p className="text-sm text-gray-600 mb-1">🇧🇷 {item.pt}</p>
                    <SpeakSentence text={item.example} className="text-gray-800 italic">
                      “{item.example}”
                    </SpeakSentence>
                  </div>
                ))}
              </HomeworkBlock>

              <div className="text-center text-sm text-gray-500 italic">
                💾 Your answers are saved automatically in this browser. You can close the page and come back later.
              </div>
            </div>
          )}
        </div>

        {/* ===================== NAVIGATION ===================== */}
        <div className="flex justify-center gap-4 mt-8">
          <button onClick={() => router.push("/cursos/intermediate/lesson60")} className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-8 rounded-full transition-colors">
            &larr; Previous Lesson (60)
          </button>
          <button onClick={() => router.push("/cursos/intermediate/lesson62")} className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-8 rounded-full transition-colors">
            Next Lesson (62) &rarr;
          </button>
        </div>
      </div>

      {/* ===== BOTÃO FLUTUANTE DE ANOTAÇÕES (FIXO NA TELA) ===== */}
      <button
        onClick={() => openNoteModal('Anotações Gerais')}
        className="fixed bottom-6 right-6 bg-gradient-to-r from-green-500 to-emerald-600 text-white p-4 rounded-full shadow-lg hover:shadow-xl hover:from-emerald-600 hover:to-emerald-800 transition-all duration-300 z-50 flex items-center justify-center"
        title="Fazer anotações gerais"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
          <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
        </svg>
      </button>

      {/* ===== LEAF FLOATING PEN + NOTES PANEL ===== */}
      <FloatingNotesButton
        onClick={() => setIsNotesPanelOpen((prev) => !prev)}
        isOpen={isNotesPanelOpen}
      />
      <NotesPanel isOpen={isNotesPanelOpen} onClose={() => setIsNotesPanelOpen(false)} />

      {/* ===== MODAL PARA AMPLIAR A IMAGEM DA GRAMMAR ===== */}
      {isImageModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
          onClick={() => setIsImageModalOpen(false)}
        >
          <div className="relative max-w-5xl max-h-full p-4">
            <img
              src={grammarImage}
              alt="Grammar illustration – ampliada"
              className="max-w-full max-h-screen object-contain rounded-lg shadow-2xl"
            />
            <button
              onClick={() => setIsImageModalOpen(false)}
              className="absolute top-4 right-6 text-white text-4xl font-bold hover:text-gray-300 transition-colors"
            >
              &times;
            </button>
          </div>
        </div>
      )}

      {/* ===== MODAL PARA AMPLIAR A IMAGEM PRINCIPAL DA LIÇÃO ===== */}
      {isMainImageModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
          onClick={() => setIsMainImageModalOpen(false)}
        >
          <div className="relative max-w-5xl max-h-full p-4">
            <img
              src={mainImage}
              alt="House and daily routine – ampliada"
              className="max-w-full max-h-screen object-contain rounded-lg shadow-2xl"
            />
            <button
              onClick={() => setIsMainImageModalOpen(false)}
              className="absolute top-4 right-6 text-white text-4xl font-bold hover:text-gray-300 transition-colors"
            >
              &times;
            </button>
          </div>
        </div>
      )}

      <NoteModal
        isOpen={noteModal.isOpen}
        onClose={() => setNoteModal(prev => ({ ...prev, isOpen: false }))}
        sectionTitle={noteModal.sectionTitle}
        initialNote={noteModal.noteContent}
        onSave={saveNote}
      />

      <style jsx global>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes penFloat {
          0%   { transform: translateY(0) rotate(-10deg); }
          25%  { transform: translateY(-4px) rotate(4deg); }
          50%  { transform: translateY(-6px) rotate(10deg); }
          75%  { transform: translateY(-4px) rotate(-4deg); }
          100% { transform: translateY(0) rotate(-10deg); }
        }

        .pen-float {
          animation: penFloat 2.6s ease-in-out infinite;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          will-change: transform;
        }

        @media (prefers-reduced-motion: reduce) {
          .pen-float {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}