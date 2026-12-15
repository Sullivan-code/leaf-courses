"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Volume2, Eye, EyeOff, Check, XCircle } from "lucide-react";

type SectionKey = 'verbs' | 'vocabulary' | 'usefulPhrases' | 'grammar' | 'bridgeComm' | 'mc';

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
  const speak = () => speakEnglish(text, 0.9);
  return (
    <button
      onClick={speak}
      className={`inline-flex items-center gap-1 cursor-pointer hover:bg-cyan-100 px-1 rounded transition-colors group ${className}`}
      title="Click to hear American pronunciation"
      type="button"
    >
      {children || text}
      {showIcon && <Volume2 size={12} className="opacity-0 group-hover:opacity-100 transition-opacity text-cyan-500" />}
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
      className={`group cursor-pointer hover:bg-cyan-50 px-1 rounded transition-colors text-left w-full ${className}`}
      type="button"
    >
      {children || text}
      <Volume2 size={12} className="inline ml-1 opacity-0 group-hover:opacity-100 transition-opacity text-cyan-500" />
    </button>
  );
};

// ============================================
// NOTE MODAL
// ============================================

function NoteModal({ isOpen, onClose, sectionTitle, initialNote, onSave }: {
  isOpen: boolean;
  onClose: () => void;
  sectionTitle: string;
  initialNote: string;
  onSave: (note: string) => void;
}) {
  const [note, setNote] = useState(initialNote);
  if (!isOpen) return null;
  const handleSave = () => { onSave(note); onClose(); };
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" style={{ animation: 'fadeIn 0.3s ease-out' }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">
        <div className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-4 px-6">
          <h3 className="text-xl font-bold">📝 Anotações - {sectionTitle}</h3>
          <p className="text-sm text-cyan-100 mt-1">Escreva suas observações, dúvidas ou traduções</p>
        </div>
        <div className="p-6">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Escreva aqui suas anotações..."
            className="w-full h-64 p-4 border border-gray-300 rounded-xl focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-200 resize-none"
          />
        </div>
        <div className="flex justify-end gap-3 p-6 pt-0">
          <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors" type="button">Cancelar</button>
          <button onClick={handleSave} className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-full hover:from-blue-600 hover:to-blue-800 transition-all duration-300" type="button">Salvar Anotação</button>
        </div>
      </div>
    </div>
  );
}

function PencilIcon({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="ml-3 text-gray-300 hover:text-cyan-200 transition-colors focus:outline-none"
      aria-label="Fazer anotações"
      title="Clique para fazer anotações"
      type="button"
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
      </svg>
    </button>
  );
}

// ============================================
// STICKY HIDE/SHOW PORTUGUESE TOGGLE (SECTION LEVEL)
// ============================================

function StickyHidePtToggle({ hidden, onToggle }: { hidden: boolean; onToggle: () => void }) {
  return (
    <div className="sticky top-4 z-30 flex justify-end mb-4 pointer-events-none">
      <button
        onClick={onToggle}
        className={`pointer-events-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all shadow-lg border-2 ${
          hidden
            ? 'bg-amber-400 hover:bg-amber-500 text-white border-amber-300'
            : 'bg-white/95 backdrop-blur hover:bg-cyan-100 text-cyan-700 border-cyan-300'
        }`}
        type="button"
        title={hidden ? 'Mostrar tradução em português' : 'Ocultar tradução em português'}
      >
        {hidden ? <Eye size={14} /> : <EyeOff size={14} />}
        {hidden ? 'Mostrar PT (todos)' : 'Ocultar PT (todos)'}
      </button>
    </div>
  );
}

// ============================================
// SUBSTITUTION EXERCISE COMPONENT
// ============================================

type OptionType = string | { label: string; replacement: string; pt?: string };

interface SubstitutionExercise {
  key: string;
  original: string;
  options: OptionType[];
  currentIndex: number;
}

function SubstitutionOptions({
  exercise,
  onOptionClick,
  hidePt = false,
  onToggleHide,
}: {
  exercise: SubstitutionExercise;
  onOptionClick: (key: string, index: number) => void;
  hidePt?: boolean;
  onToggleHide?: () => void;
}) {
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

  const getOptionLabel = (opt: OptionType): string => isObjectOption(opt) ? opt.label : String(opt);
  const getOptionReplacement = (opt: OptionType): string => isObjectOption(opt) ? opt.replacement : String(opt);

  return (
    <div className="bg-white p-4 rounded-lg border border-cyan-200">
      <div className="flex items-start justify-between mb-2 gap-2">
        <p className="text-cyan-700 font-medium block flex-1">{exercise.original}</p>
        {onToggleHide && (
          <button
            onClick={onToggleHide}
            className={`flex-shrink-0 p-1.5 rounded-full transition-all border ${
              hidePt
                ? 'bg-amber-100 hover:bg-amber-200 text-amber-700 border-amber-300'
                : 'bg-cyan-50 hover:bg-cyan-100 text-cyan-600 border-cyan-200'
            }`}
            title={hidePt ? "Mostrar tradução em português" : "Ocultar tradução em português"}
            type="button"
            aria-label={hidePt ? "Mostrar tradução em português" : "Ocultar tradução em português"}
          >
            {hidePt ? <Eye size={14} /> : <EyeOff size={14} />}
          </button>
        )}
      </div>

      <div className="mb-3 p-3 bg-cyan-50 rounded-md">
        <SpeakSentence text={currentSentence} className="text-cyan-800 font-medium" />
        {!hidePt && currentPt && (
          <p className="text-sm text-gray-600 mt-1 border-t border-cyan-200 pt-1">🇧🇷 {currentPt}</p>
        )}
        {hidePt && !currentPt && (
          <p className="text-sm text-gray-500 italic">🔒 Tradução oculta — clique na opção para ouvir</p>
        )}
      </div>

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
                ? 'bg-cyan-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
            type="button"
          >
            {getOptionLabel(option)}
          </button>
        ))}
      </div>
    </div>
  );
}

// ============================================
// HIGHLIGHTED PHRASE COMPONENT
// ============================================

function HighlightedPhrase({
  text, greenWords, translation, hidePt = false, onToggleHide,
}: {
  text: string; greenWords: string[]; translation: string; hidePt?: boolean; onToggleHide?: () => void;
}) {
  const words = text.split(/(\s+)/);
  const parts = words.map((word, i) => {
    const cleanWord = word.replace(/[.,!?;:]/g, '');
    if (greenWords.some(gw => cleanWord.toLowerCase() === gw.toLowerCase())) {
      return <span key={i} className="text-cyan-700 font-bold">{word}</span>;
    }
    return <span key={i}>{word}</span>;
  });

  return (
    <div className="bg-white p-4 rounded-lg border border-cyan-200">
      <div className="flex items-start justify-between mb-2 gap-2">
        <div className="flex-1">
          <SpeakSentence text={text} className="text-lg font-medium text-gray-800">
            {parts}
          </SpeakSentence>
        </div>
        {onToggleHide && (
          <button
            onClick={onToggleHide}
            className={`flex-shrink-0 p-1.5 rounded-full transition-all border ${
              hidePt
                ? 'bg-amber-100 hover:bg-amber-200 text-amber-700 border-amber-300'
                : 'bg-cyan-50 hover:bg-cyan-100 text-cyan-600 border-cyan-200'
            }`}
            title={hidePt ? "Mostrar tradução em português" : "Ocultar tradução em português"}
            type="button"
          >
            {hidePt ? <Eye size={14} /> : <EyeOff size={14} />}
          </button>
        )}
      </div>
      {!hidePt && <p className="text-sm text-gray-600">🇧🇷 {translation}</p>}
    </div>
  );
}

// ============================================
// VOCAB CARD COMPONENT
// ============================================

function VocabCard({
  en, pt, hidePt, onToggleHide,
}: { en: string; pt: string; hidePt: boolean; onToggleHide: () => void }) {
  return (
    <div className="bg-cyan-50 p-3 rounded-lg border border-cyan-200 relative">
      <button
        onClick={onToggleHide}
        className={`absolute top-2 right-2 p-1 rounded-full transition-all border ${
          hidePt
            ? 'bg-amber-100 hover:bg-amber-200 text-amber-700 border-amber-300'
            : 'bg-white/80 hover:bg-cyan-100 text-cyan-600 border-cyan-200'
        }`}
        title={hidePt ? "Mostrar tradução" : "Ocultar tradução"}
        type="button"
      >
        {hidePt ? <Eye size={12} /> : <EyeOff size={12} />}
      </button>
      <SpeakText text={en} className="text-cyan-700 font-bold cursor-pointer text-left w-full block pr-6">
        {en}
      </SpeakText>
      {!hidePt && <div className="text-gray-600 text-sm mt-1">{pt}</div>}
    </div>
  );
}

// ============================================
// GRAMMAR EXAMPLE COMPONENT
// ============================================

function GrammarExample({
  en, pt, hidePt, onToggleHide,
}: { en: string; pt: string; hidePt: boolean; onToggleHide: () => void }) {
  return (
    <div className="p-3 bg-white rounded-lg relative">
      <button
        onClick={onToggleHide}
        className={`absolute top-2 right-2 p-1 rounded-full transition-all border ${
          hidePt
            ? 'bg-amber-100 hover:bg-amber-200 text-amber-700 border-amber-300'
            : 'bg-cyan-50 hover:bg-cyan-100 text-cyan-600 border-cyan-200'
        }`}
        title={hidePt ? "Mostrar tradução" : "Ocultar tradução"}
        type="button"
      >
        {hidePt ? <Eye size={12} /> : <EyeOff size={12} />}
      </button>
      <SpeakSentence text={en} className="text-cyan-700 font-bold cursor-pointer text-left w-full block pr-6">
        {en}
      </SpeakSentence>
      {!hidePt && <div className="text-gray-600 text-sm mt-1">{pt}</div>}
    </div>
  );
}

// ============================================
// BRIDGE PHRASE COMPONENT
// ============================================

function BridgePhrase({
  en, pt, hidePt, onToggleHide,
}: { en: string; pt: string; hidePt: boolean; onToggleHide: () => void }) {
  return (
    <div className="p-3 bg-white rounded-lg border border-cyan-200 relative">
      <button
        onClick={onToggleHide}
        className={`absolute top-2 right-2 p-1 rounded-full transition-all border ${
          hidePt
            ? 'bg-amber-100 hover:bg-amber-200 text-amber-700 border-amber-300'
            : 'bg-cyan-50 hover:bg-cyan-100 text-cyan-600 border-cyan-200'
        }`}
        title={hidePt ? "Mostrar tradução" : "Ocultar tradução"}
        type="button"
      >
        {hidePt ? <Eye size={12} /> : <EyeOff size={12} />}
      </button>
      <SpeakSentence text={en} className="text-cyan-700 font-medium cursor-pointer text-left w-full block pr-6">
        {en}
      </SpeakSentence>
      {!hidePt && <div className="text-gray-600 text-sm mt-1">{pt}</div>}
    </div>
  );
}

// ============================================
// MULTIPLE CHOICE COMPONENT
// ============================================

interface MCQItem {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  explanationPt: string;
}

function MultipleChoice({ items }: { items: MCQItem[] }) {
  const [selected, setSelected] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState<Record<number, boolean>>({});

  const handleSelect = (qIdx: number, optIdx: number) => {
    if (submitted[qIdx]) return;
    setSelected((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleCheck = (qIdx: number) => {
    if (selected[qIdx] === undefined) return;
    setSubmitted((prev) => ({ ...prev, [qIdx]: true }));
  };

  const handleReset = (qIdx: number) => {
    setSelected((prev) => {
      const c = { ...prev };
      delete c[qIdx];
      return c;
    });
    setSubmitted((prev) => {
      const c = { ...prev };
      delete c[qIdx];
      return c;
    });
  };

  const score = Object.entries(submitted).filter(
    ([k]) => selected[Number(k)] === items[Number(k)].correctIndex
  ).length;
  const answered = Object.keys(submitted).length;

  return (
    <div>
      <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
        📊 Progress: <strong>{answered}</strong> / {items.length} answered •{" "}
        <strong>{score}</strong> correct
      </div>
      <div className="space-y-5">
        {items.map((item, qIdx) => {
          const isSubmitted = submitted[qIdx];
          const userChoice = selected[qIdx];
          const isCorrect = userChoice === item.correctIndex;

          return (
            <div key={qIdx} className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <p className="text-gray-800 mb-3 font-medium">
                <span className="font-bold text-cyan-700">Q{qIdx + 1}.</span>{" "}
                {item.question}
              </p>
              <div className="space-y-2">
                {item.options.map((opt, optIdx) => {
                  let cls = "border-gray-300 bg-white hover:border-cyan-500 hover:bg-cyan-50";
                  if (isSubmitted) {
                    if (optIdx === item.correctIndex) cls = "border-green-500 bg-green-100";
                    else if (optIdx === userChoice && !isCorrect) cls = "border-red-500 bg-red-100";
                    else cls = "border-gray-200 bg-gray-50 opacity-60";
                  } else if (userChoice === optIdx) {
                    cls = "border-cyan-600 bg-cyan-100";
                  }
                  return (
                    <button
                      key={optIdx}
                      onClick={() => handleSelect(qIdx, optIdx)}
                      disabled={isSubmitted}
                      className={`w-full text-left p-3 rounded-lg border-2 transition-all flex items-center gap-2 text-sm ${cls}`}
                      type="button"
                    >
                      <span className="font-bold text-xs">{String.fromCharCode(65 + optIdx)})</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2 mt-3">
                {!isSubmitted ? (
                  <button
                    onClick={() => handleCheck(qIdx)}
                    disabled={userChoice === undefined}
                    className={`text-sm px-4 py-1.5 rounded-full transition-colors ${
                      userChoice === undefined
                        ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                        : "bg-green-500 hover:bg-green-600 text-white"
                    }`}
                    type="button"
                  >
                    Check
                  </button>
                ) : (
                  <button
                    onClick={() => handleReset(qIdx)}
                    className="text-sm bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-1.5 rounded-full transition-colors"
                    type="button"
                  >
                    Try again
                  </button>
                )}
              </div>

              {isSubmitted && (
                <div
                  className={`mt-3 p-3 rounded-lg text-sm flex items-start gap-2 ${
                    isCorrect
                      ? "bg-green-100 text-green-800 border border-green-300"
                      : "bg-red-100 text-red-800 border border-red-300"
                  }`}
                >
                  {isCorrect ? (
                    <Check size={16} className="mt-0.5 flex-shrink-0" />
                  ) : (
                    <XCircle size={16} className="mt-0.5 flex-shrink-0" />
                  )}
                  <div>
                    <p className="font-bold">{isCorrect ? "✅ Correct!" : "❌ Incorrect."}</p>
                    <p className="text-xs mt-1">💡 {item.explanation}</p>
                    <p className="text-xs mt-1 italic opacity-80">🇧🇷 {item.explanationPt}</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================
// DATA – VERBS
// ============================================

const verbsList = [
  { en: "to steer", pt: "governar" },
  { en: "to maintain", pt: "manter" },
  { en: "to alter course", pt: "alterar o rumo" },
  { en: "to reduce speed", pt: "reduzir a velocidade" },
  { en: "to monitor", pt: "monitorar" },
  { en: "to report", pt: "informar" },
  { en: "to acknowledge", pt: "confirmar recebimento" },
  { en: "to relay", pt: "retransmitir" },
  { en: "to transfer", pt: "transferir" },
  { en: "to embark", pt: "embarcar" },
  { en: "to disembark", pt: "desembarcar" },
  { en: "to launch", pt: "lançar" },
  { en: "to recover", pt: "recolher" },
  { en: "to secure", pt: "fixar, segurar" },
  { en: "to moor", pt: "atracar" },
  { en: "to anchor", pt: "fundear" },
  { en: "to stand by", pt: "ficar a postos" },
  { en: "to proceed", pt: "prosseguir" },
  { en: "to keep clear", pt: "manter-se afastado" },
  { en: "to give way", pt: "dar passagem" },
  { en: "to confirm", pt: "confirmar" },
  { en: "to check", pt: "verificar" },
  { en: "to inform", pt: "informar" },
  { en: "to call", pt: "chamar" },
  { en: "to respond", pt: "responder" },
  { en: "to broadcast", pt: "transmitir" },
  { en: "to coordinate", pt: "coordenar" },
  { en: "to assist", pt: "auxiliar" },
  { en: "to hold", pt: "manter, aguardar" },
];

const verbsSubstitution: SubstitutionExercise[] = [
  {
    key: "verb-1",
    original: "governar / Eu governo. / ele / nós",
    options: [
      { label: "governar", replacement: "to steer.", pt: "governar" },
      { label: "Eu", replacement: "I steer.", pt: "Eu governo." },
      { label: "Ele", replacement: "He steers.", pt: "Ele governa." },
      { label: "Nós", replacement: "We steer.", pt: "Nós governamos." },
    ],
    currentIndex: 0,
  },
  {
    key: "verb-2",
    original: "manter o rumo / a velocidade / a posição",
    options: [
      { label: "rumo", replacement: "to maintain course.", pt: "manter o rumo" },
      { label: "velocidade", replacement: "to maintain speed.", pt: "manter a velocidade" },
      { label: "posição", replacement: "to maintain position.", pt: "manter a posição" },
    ],
    currentIndex: 0,
  },
  {
    key: "verb-3",
    original: "alterar o rumo para boreste / para bombordo / para o norte",
    options: [
      { label: "boreste", replacement: "to alter course to starboard.", pt: "alterar o rumo para boreste" },
      { label: "bombordo", replacement: "to alter course to port.", pt: "alterar o rumo para bombordo" },
      { label: "norte", replacement: "to alter course to the north.", pt: "alterar o rumo para o norte" },
    ],
    currentIndex: 0,
  },
  {
    key: "verb-4",
    original: "reduzir a velocidade / aumentar a velocidade / parar o motor",
    options: [
      { label: "reduzir", replacement: "to reduce speed.", pt: "reduzir a velocidade" },
      { label: "aumentar", replacement: "to increase speed.", pt: "aumentar a velocidade" },
      { label: "parar", replacement: "to stop the engine.", pt: "parar o motor" },
    ],
    currentIndex: 0,
  },
  {
    key: "verb-5",
    original: "informar a posição / o aproamento / a velocidade",
    options: [
      { label: "posição", replacement: "to report position.", pt: "informar a posição" },
      { label: "aproamento", replacement: "to report heading.", pt: "informar o aproamento" },
      { label: "velocidade", replacement: "to report speed.", pt: "informar a velocidade" },
    ],
    currentIndex: 0,
  },
  {
    key: "verb-6",
    original: "confirmar recebimento / Roger / Wilco",
    options: [
      { label: "confirmar", replacement: "to acknowledge.", pt: "confirmar recebimento" },
      { label: "Roger", replacement: "Roger.", pt: "Recebido." },
      { label: "Wilco", replacement: "Wilco.", pt: "Recebido, entendido e será cumprido." },
    ],
    currentIndex: 0,
  },
  {
    key: "verb-7",
    original: "transferir pessoal / mantimentos / equipamento",
    options: [
      { label: "pessoal", replacement: "to transfer personnel.", pt: "transferir pessoal" },
      { label: "mantimentos", replacement: "to transfer stores.", pt: "transferir mantimentos" },
      { label: "equipamento", replacement: "to transfer equipment.", pt: "transferir equipamento" },
    ],
    currentIndex: 0,
  },
  {
    key: "verb-8",
    original: "lançar o barco / recolher o barco / segurar o barco",
    options: [
      { label: "lançar", replacement: "to launch the boat.", pt: "lançar o barco" },
      { label: "recolher", replacement: "to recover the boat.", pt: "recolher o barco" },
      { label: "segurar", replacement: "to secure the boat.", pt: "segurar o barco" },
    ],
    currentIndex: 0,
  },
  {
    key: "verb-9",
    original: "ficar a postos / a postos para transferência / a postos no canal 16",
    options: [
      { label: "a postos", replacement: "to stand by.", pt: "ficar a postos" },
      { label: "transferência", replacement: "to stand by for transfer.", pt: "ficar a postos para transferência" },
      { label: "canal 16", replacement: "to stand by on channel 16.", pt: "ficar a postos no canal 16" },
    ],
    currentIndex: 0,
  },
  {
    key: "verb-10",
    original: "manter-se afastado da embarcação / do canal / da boia",
    options: [
      { label: "embarcação", replacement: "to keep clear of the vessel.", pt: "manter-se afastado da embarcação" },
      { label: "canal", replacement: "to keep clear of the fairway.", pt: "manter-se afastado do canal navegável" },
      { label: "boia", replacement: "to keep clear of the buoy.", pt: "manter-se afastado da boia" },
    ],
    currentIndex: 0,
  },
];

// ============================================
// DATA – NEW WORDS
// ============================================

const vocabCards = [
  { en: "bridge", pt: "passadiço" },
  { en: "wheelhouse", pt: "casa do leme" },
  { en: "helm", pt: "leme / timão" },
  { en: "rudder", pt: "leme" },
  { en: "course", pt: "rumo" },
  { en: "heading", pt: "aproamento" },
  { en: "bearing", pt: "marcação" },
  { en: "speed", pt: "velocidade" },
  { en: "knots", pt: "nós" },
  { en: "waypoint", pt: "ponto de passagem" },
  { en: "ECDIS", pt: "sistema de carta eletrônica" },
  { en: "radar", pt: "radar" },
  { en: "GPS", pt: "GPS" },
  { en: "AIS", pt: "AIS (sistema de identificação automática)" },
  { en: "VHF", pt: "VHF (rádio de ondas métricas)" },
  { en: "lookout", pt: "vigia" },
  { en: "watch", pt: "quarto de serviço" },
  { en: "watchkeeping", pt: "serviço de quarto" },
  { en: "port", pt: "bombordo" },
  { en: "starboard", pt: "boreste" },
  { en: "bow", pt: "proa" },
  { en: "stern", pt: "popa" },
  { en: "quarter", pt: "alheta" },
  { en: "beam", pt: "través" },
  { en: "ahead", pt: "à proa" },
  { en: "astern", pt: "à popa" },
  { en: "fairway", pt: "canal navegável" },
  { en: "traffic", pt: "tráfego" },
  { en: "vessel", pt: "embarcação" },
  { en: "craft", pt: "embarcação (menor)" },
  { en: "tender", pt: "embarcação de apoio" },
  { en: "FRC", pt: "bote de resgate rápido" },
  { en: "davit", pt: "turco (pau de carga)" },
  { en: "crane", pt: "guindaste" },
  { en: "gangway", pt: "passarela" },
  { en: "pilot ladder", pt: "escada de prático" },
  { en: "lifebuoy", pt: "boia salva-vidas" },
  { en: "life jacket", pt: "colete salva-vidas" },
  { en: "muster station", pt: "estação de reunião" },
  { en: "MOB", pt: "homem ao mar" },
  { en: "distress", pt: "perigo" },
  { en: "urgency", pt: "urgência" },
  { en: "safety", pt: "segurança" },
  { en: "channel 16", pt: "canal 16" },
  { en: "channel 06", pt: "canal 06" },
  { en: "channel 12", pt: "canal 12" },
  { en: "readability", pt: "legibilidade" },
  { en: "signal", pt: "sinal" },
  { en: "transmission", pt: "transmissão" },
  { en: "message", pt: "mensagem" },
  { en: "call sign", pt: "indicativo de chamada" },
  { en: "MMSI", pt: "MMSI (identificação do serviço móvel marítimo)" },
  { en: "position", pt: "posição" },
  { en: "coordinates", pt: "coordenadas" },
  { en: "latitude", pt: "latitude" },
  { en: "longitude", pt: "longitude" },
  { en: "draft", pt: "calado" },
  { en: "displacement", pt: "deslocamento" },
  { en: "freeboard", pt: "borda livre" },
  { en: "tide", pt: "maré" },
  { en: "current", pt: "corrente" },
  { en: "wind", pt: "vento" },
  { en: "visibility", pt: "visibilidade" },
  { en: "fog", pt: "nevoeiro" },
  { en: "swell", pt: "ondulação" },
  { en: "sea state", pt: "estado do mar" },
  { en: "berth", pt: "berço" },
  { en: "quay", pt: "cais" },
  { en: "jetty", pt: "pontão" },
  { en: "anchor", pt: "âncora" },
  { en: "mooring line", pt: "cabo de amarração" },
  { en: "fender", pt: "defensa" },
  { en: "bollard", pt: "cabeço de amarração" },
  { en: "winch", pt: "guincho" },
  { en: "capstan", pt: "cabrestante" },
  { en: "deck", pt: "convés" },
  { en: "cabin", pt: "cabine" },
  { en: "engine room", pt: "casa de máquinas" },
  { en: "accommodation", pt: "acomodação" },
  { en: "galley", pt: "cozinha" },
  { en: "mess room", pt: "refeitório" },
];

const rolesOnBridge = [
  { en: "Master / Captain", pt: "Comandante" },
  { en: "Chief Officer / Chief Mate", pt: "Imediato" },
  { en: "Second Officer", pt: "2º Oficial" },
  { en: "Third Officer", pt: "3º Oficial" },
  { en: "DPO – Dynamic Positioning Operator", pt: "Operador de DP" },
  { en: "Helmsman", pt: "Timoneiro" },
  { en: "Lookout", pt: "Vigia" },
  { en: "Chief Engineer", pt: "Chefe de Máquinas" },
  { en: "Bosun", pt: "Contramestre" },
  { en: "Able Seaman", pt: "Marinheiro de 1ª" },
  { en: "Ordinary Seaman", pt: "Marinheiro de 2ª" },
  { en: "Deck Cadet", pt: "Praticante de Convés" },
  { en: "Radio Operator", pt: "Operador de Rádio" },
  { en: "Pilot", pt: "Prático" },
];

const vocabSubstitution: SubstitutionExercise[] = [
  {
    key: "vocab-1",
    original: "O passadiço está no convés superior. / a casa do leme / a ponte",
    options: [
      { label: "passadiço", replacement: "The bridge is on the upper deck.", pt: "O passadiço está no convés superior." },
      { label: "casa do leme", replacement: "The wheelhouse is on the upper deck.", pt: "A casa do leme está no convés superior." },
      { label: "ponte", replacement: "The bridge is on the upper deck.", pt: "A ponte está no convés superior." },
    ],
    currentIndex: 0,
  },
  {
    key: "vocab-2",
    original: "O timoneiro está governando a embarcação. / o vigia / o oficial",
    options: [
      { label: "timoneiro", replacement: "The helmsman is steering the vessel.", pt: "O timoneiro está governando a embarcação." },
      { label: "vigia", replacement: "The lookout is watching the vessel.", pt: "O vigia está observando a embarcação." },
      { label: "oficial", replacement: "The officer is checking the vessel.", pt: "O oficial está verificando a embarcação." },
    ],
    currentIndex: 0,
  },
  {
    key: "vocab-3",
    original: "Verifique a posição no ECDIS. / no radar / no GPS",
    options: [
      { label: "ECDIS", replacement: "Check the position on the ECDIS.", pt: "Verifique a posição no ECDIS." },
      { label: "radar", replacement: "Check the position on the radar.", pt: "Verifique a posição no radar." },
      { label: "GPS", replacement: "Check the position on the GPS.", pt: "Verifique a posição no GPS." },
    ],
    currentIndex: 0,
  },
  {
    key: "vocab-4",
    original: "Mantenha escuta no canal 16. / no canal 06 / no canal 12",
    options: [
      { label: "canal 16", replacement: "Keep a listening watch on channel 16.", pt: "Mantenha escuta no canal 16." },
      { label: "canal 06", replacement: "Keep a listening watch on channel 06.", pt: "Mantenha escuta no canal 06." },
      { label: "canal 12", replacement: "Keep a listening watch on channel 12.", pt: "Mantenha escuta no canal 12." },
    ],
    currentIndex: 0,
  },
  {
    key: "vocab-5",
    original: "A visibilidade está restrita. / boa / moderada",
    options: [
      { label: "restrita", replacement: "The visibility is restricted.", pt: "A visibilidade está restrita." },
      { label: "boa", replacement: "The visibility is good.", pt: "A visibilidade está boa." },
      { label: "moderada", replacement: "The visibility is moderate.", pt: "A visibilidade está moderada." },
    ],
    currentIndex: 0,
  },
  {
    key: "vocab-6",
    original: "Prepare o colete salva-vidas. / a boia / o bote",
    options: [
      { label: "colete", replacement: "Prepare the life jacket.", pt: "Prepare o colete salva-vidas." },
      { label: "boia", replacement: "Prepare the lifebuoy.", pt: "Prepare a boia salva-vidas." },
      { label: "bote", replacement: "Prepare the boat.", pt: "Prepare o bote." },
    ],
    currentIndex: 0,
  },
  {
    key: "vocab-7",
    original: "Vá para a estação de reunião. / para a saída de emergência / para o convés",
    options: [
      { label: "estação", replacement: "Go to the muster station.", pt: "Vá para a estação de reunião." },
      { label: "saída", replacement: "Go to the emergency exit.", pt: "Vá para a saída de emergência." },
      { label: "convés", replacement: "Go to the deck.", pt: "Vá para o convés." },
    ],
    currentIndex: 0,
  },
  {
    key: "vocab-8",
    original: "Use a passarela. / a escada de prático / o corrimão",
    options: [
      { label: "passarela", replacement: "Use the gangway.", pt: "Use a passarela." },
      { label: "escada", replacement: "Use the pilot ladder.", pt: "Use a escada de prático." },
      { label: "corrimão", replacement: "Use the handrail.", pt: "Use o corrimão." },
    ],
    currentIndex: 0,
  },
  {
    key: "vocab-9",
    original: "Coloque as defensas. / os cabos / os cabeços",
    options: [
      { label: "defensas", replacement: "Put the fenders out.", pt: "Coloque as defensas para fora." },
      { label: "cabos", replacement: "Put the mooring lines out.", pt: "Coloque os cabos de amarração." },
      { label: "cabeços", replacement: "Check the bollards.", pt: "Verifique os cabeços de amarração." },
    ],
    currentIndex: 0,
  },
  {
    key: "vocab-10",
    original: "O bote está pronto para o resgate. / o guincho / o turco",
    options: [
      { label: "bote", replacement: "The boat is ready for rescue.", pt: "O bote está pronto para o resgate." },
      { label: "guincho", replacement: "The winch is ready for rescue.", pt: "O guincho está pronto para o resgate." },
      { label: "turco", replacement: "The davit is ready for rescue.", pt: "O turco está pronto para o resgate." },
    ],
    currentIndex: 0,
  },
];

// ============================================
// DATA – USEFUL PHRASES (Highlighted)
// ============================================

const usefulPhrasesData = [
  {
    en: "This is vessel Alpha calling vessel Bravo on channel 16.",
    pt: "Aqui é a embarcação Alpha chamando a embarcação Bravo no canal 16.",
    green: ["This", "calling", "channel"],
  },
  {
    en: "Roger. I read you five by five.",
    pt: "Recebido. Leio você perfeitamente.",
    green: ["Roger", "five"],
  },
  {
    en: "Please advise your intentions.",
    pt: "Por favor, informe suas intenções.",
    green: ["advise", "intentions"],
  },
  {
    en: "I intend to alter course to starboard.",
    pt: "Pretendo alterar o rumo para boreste.",
    green: ["intend", "alter", "starboard"],
  },
  {
    en: "I will pass astern of you.",
    pt: "Vou passar pela popa de vocês.",
    green: ["pass", "astern"],
  },
  {
    en: "Please keep clear of my vessel.",
    pt: "Por favor, mantenha-se afastado da minha embarcação.",
    green: ["keep", "clear"],
  },
  {
    en: "Stand by for boat transfer on the port side.",
    pt: "Fique a postos para transferência de barco por bombordo.",
    green: ["Stand", "transfer", "port"],
  },
  {
    en: "Boat transfer in progress. Stand clear of the gangway.",
    pt: "Transferência de barco em andamento. Mantenha-se afastado da passarela.",
    green: ["transfer", "progress", "Stand", "gangway"],
  },
  {
    en: "Safe to transfer. All clear.",
    pt: "Seguro transferir. Tudo limpo.",
    green: ["Safe", "transfer", "clear"],
  },
  {
    en: "Say again. I cannot copy you.",
    pt: "Repita. Não estou entendendo.",
    green: ["Say", "again", "copy"],
  },
];

const phrasesSubstitution: SubstitutionExercise[] = [
  {
    key: "phrase-1",
    original: "Aqui é a embarcação Alpha chamando a Bravo no canal 16. / no canal 12 / no VHF",
    options: [
      { label: "canal 16", replacement: "This is vessel Alpha calling vessel Bravo on channel 16.", pt: "Aqui é a embarcação Alpha chamando a Bravo no canal 16." },
      { label: "canal 12", replacement: "This is vessel Alpha calling vessel Bravo on channel 12.", pt: "Aqui é a embarcação Alpha chamando a Bravo no canal 12." },
      { label: "VHF", replacement: "This is vessel Alpha calling vessel Bravo on VHF.", pt: "Aqui é a embarcação Alpha chamando a Bravo no VHF." },
    ],
    currentIndex: 0,
  },
  {
    key: "phrase-2",
    original: "Por favor, informe suas intenções. / sua posição / seu rumo",
    options: [
      { label: "intenções", replacement: "Please advise your intentions.", pt: "Por favor, informe suas intenções." },
      { label: "posição", replacement: "Please advise your position.", pt: "Por favor, informe sua posição." },
      { label: "rumo", replacement: "Please advise your course.", pt: "Por favor, informe seu rumo." },
    ],
    currentIndex: 0,
  },
  {
    key: "phrase-3",
    original: "Vou passar pela popa de vocês. / pela proa / por boreste",
    options: [
      { label: "popa", replacement: "I will pass astern of you.", pt: "Vou passar pela popa de vocês." },
      { label: "proa", replacement: "I will pass ahead of you.", pt: "Vou passar pela proa de vocês." },
      { label: "boreste", replacement: "I will pass on your starboard side.", pt: "Vou passar pelo seu boreste." },
    ],
    currentIndex: 0,
  },
  {
    key: "phrase-4",
    original: "Fique a postos no canal 16. / no canal 12 / no canal 06",
    options: [
      { label: "16", replacement: "Stand by on channel 16.", pt: "Fique a postos no canal 16." },
      { label: "12", replacement: "Stand by on channel 12.", pt: "Fique a postos no canal 12." },
      { label: "06", replacement: "Stand by on channel 06.", pt: "Fique a postos no canal 06." },
    ],
    currentIndex: 0,
  },
  {
    key: "phrase-5",
    original: "Recebido. Leio você perfeitamente. / com dificuldade / mal",
    options: [
      { label: "perfeitamente", replacement: "Roger. I read you five by five.", pt: "Recebido. Leio você perfeitamente." },
      { label: "dificuldade", replacement: "Roger. I read you three.", pt: "Recebido. Leio você com dificuldade." },
      { label: "mal", replacement: "Roger. I read you one.", pt: "Recebido. Leio você mal." },
    ],
    currentIndex: 0,
  },
  {
    key: "phrase-6",
    original: "Transferência de barco em andamento. / concluída / cancelada",
    options: [
      { label: "andamento", replacement: "Boat transfer in progress.", pt: "Transferência de barco em andamento." },
      { label: "concluída", replacement: "Boat transfer completed.", pt: "Transferência de barco concluída." },
      { label: "cancelada", replacement: "Boat transfer cancelled.", pt: "Transferência de barco cancelada." },
    ],
    currentIndex: 0,
  },
  {
    key: "phrase-7",
    original: "Seguro transferir. Tudo limpo. / Aguarde / Não é seguro",
    options: [
      { label: "seguro", replacement: "Safe to transfer. All clear.", pt: "Seguro transferir. Tudo limpo." },
      { label: "aguarde", replacement: "Wait. Stand by.", pt: "Aguarde. Fique a postos." },
      { label: "não seguro", replacement: "Not safe to transfer.", pt: "Não é seguro transferir." },
    ],
    currentIndex: 0,
  },
  {
    key: "phrase-8",
    original: "Repita, por favor. / Não estou entendendo / Sinal fraco",
    options: [
      { label: "repita", replacement: "Say again, please.", pt: "Repita, por favor." },
      { label: "não entendo", replacement: "I cannot copy you.", pt: "Não estou entendendo." },
      { label: "sinal fraco", replacement: "Weak signal.", pt: "Sinal fraco." },
    ],
    currentIndex: 0,
  },
];

// ============================================
// DATA – GRAMMAR
// ============================================

const grammarExamples = [
  { en: "Alter course to starboard.", pt: "Altere o rumo para boreste." },
  { en: "Please advise your intentions.", pt: "Por favor, informe suas intenções." },
  { en: "You must maintain a proper lookout.", pt: "Você deve manter uma vigilância adequada." },
  { en: "I will pass astern of you.", pt: "Vou passar pela popa de vocês." },
  { en: "Confirm you have received the message.", pt: "Confirme que recebeu a mensagem." },
  { en: "Do not impede my passage.", pt: "Não impeça a minha passagem." },
  { en: "Stand by on channel 16.", pt: "Fique a postos no canal 16." },
  { en: "This is vessel Alpha calling vessel Bravo.", pt: "Aqui é a embarcação Alpha chamando a embarcação Bravo." },
];

const grammarSubstitution: SubstitutionExercise[] = [
  {
    key: "grammar-1",
    original: "Altere o rumo para boreste. / para bombordo / para 090",
    options: [
      { label: "boreste", replacement: "Alter course to starboard.", pt: "Altere o rumo para boreste." },
      { label: "bombordo", replacement: "Alter course to port.", pt: "Altere o rumo para bombordo." },
      { label: "090", replacement: "Alter course to 090.", pt: "Altere o rumo para 090." },
    ],
    currentIndex: 0,
  },
  {
    key: "grammar-2",
    original: "Por favor, informe suas intenções. / sua posição / seu rumo",
    options: [
      { label: "intenções", replacement: "Please advise your intentions.", pt: "Por favor, informe suas intenções." },
      { label: "posição", replacement: "Please advise your position.", pt: "Por favor, informe sua posição." },
      { label: "rumo", replacement: "Please advise your course.", pt: "Por favor, informe seu rumo." },
    ],
    currentIndex: 0,
  },
  {
    key: "grammar-3",
    original: "Você deve manter uma vigilância adequada. / manter-se afastado / reduzir a velocidade",
    options: [
      { label: "vigilância", replacement: "You must maintain a proper lookout.", pt: "Você deve manter uma vigilância adequada." },
      { label: "afastado", replacement: "You must keep clear.", pt: "Você deve manter-se afastado." },
      { label: "velocidade", replacement: "You must reduce speed.", pt: "Você deve reduzir a velocidade." },
    ],
    currentIndex: 0,
  },
  {
    key: "grammar-4",
    original: "Vou passar pela popa de vocês. / pela proa / por boreste",
    options: [
      { label: "popa", replacement: "I will pass astern of you.", pt: "Vou passar pela popa de vocês." },
      { label: "proa", replacement: "I will pass ahead of you.", pt: "Vou passar pela proa de vocês." },
      { label: "boreste", replacement: "I will pass on your starboard side.", pt: "Vou passar pelo seu boreste." },
    ],
    currentIndex: 0,
  },
  {
    key: "grammar-5",
    original: "Confirme que recebeu a mensagem. / que entendeu / que copiou",
    options: [
      { label: "recebeu", replacement: "Confirm you have received the message.", pt: "Confirme que recebeu a mensagem." },
      { label: "entendeu", replacement: "Confirm you understand.", pt: "Confirme que entendeu." },
      { label: "copiou", replacement: "Confirm you copy.", pt: "Confirme que copiou." },
    ],
    currentIndex: 0,
  },
  {
    key: "grammar-6",
    original: "Não impeça a minha passagem. / Não cruze à minha frente / Não se aproxime",
    options: [
      { label: "impeça", replacement: "Do not impede my passage.", pt: "Não impeça a minha passagem." },
      { label: "cruze", replacement: "Do not cross ahead of me.", pt: "Não cruze à minha frente." },
      { label: "aproxime", replacement: "Do not approach me.", pt: "Não se aproxime de mim." },
    ],
    currentIndex: 0,
  },
  {
    key: "grammar-7",
    original: "Fique a postos no canal 16. / no canal 12 / no canal 06",
    options: [
      { label: "16", replacement: "Stand by on channel 16.", pt: "Fique a postos no canal 16." },
      { label: "12", replacement: "Stand by on channel 12.", pt: "Fique a postos no canal 12." },
      { label: "06", replacement: "Stand by on channel 06.", pt: "Fique a postos no canal 06." },
    ],
    currentIndex: 0,
  },
  {
    key: "grammar-8",
    original: "Aqui é a embarcação Alpha chamando a Bravo. / Charlie / Delta",
    options: [
      { label: "Bravo", replacement: "This is vessel Alpha calling vessel Bravo.", pt: "Aqui é a embarcação Alpha chamando a Bravo." },
      { label: "Charlie", replacement: "This is vessel Alpha calling vessel Charlie.", pt: "Aqui é a embarcação Alpha chamando a Charlie." },
      { label: "Delta", replacement: "This is vessel Alpha calling vessel Delta.", pt: "Aqui é a embarcação Alpha chamando a Delta." },
    ],
    currentIndex: 0,
  },
];

// ============================================
// DATA – BRIDGE & BOAT TRANSFER COMMUNICATION
// ============================================

const bridgeCommPhrases = [
  { en: "Bridge, this is the Master. I am on the bridge.", pt: "Passadiço, aqui é o Comandante. Estou no passadiço." },
  { en: "Bridge to engine room: stand by for maneuvering.", pt: "Passadiço para casa de máquinas: fique a postos para manobra." },
  { en: "Bridge to deck: prepare for boat transfer.", pt: "Passadiço para convés: prepare-se para transferência de barco." },
  { en: "Boat transfer in progress. Stand clear of the gangway.", pt: "Transferência de barco em andamento. Mantenha-se afastado da passarela." },
  { en: "Personnel transferring. Wear your life jacket.", pt: "Pessoal em transferência. Use seu colete salva-vidas." },
  { en: "Safe to transfer. All clear.", pt: "Seguro transferir. Tudo limpo." },
  { en: "Hold on to the handrail. Mind the gap.", pt: "Segure no corrimão. Cuidado com o vão." },
  { en: "Fenders out. Lines fast.", pt: "Defensas para fora. Cabos fixos." },
  { en: "Let go the mooring line. All clear.", pt: "Solte o cabo de amarração. Tudo limpo." },
  { en: "Launch the FRC. Recover the boat.", pt: "Lance o bote de resgate. Recolha o barco." },
  { en: "MOB! Man overboard on the port side!", pt: "Homem ao mar! Homem ao mar por bombordo!" },
  { en: "I am not under command. Keep clear.", pt: "Estou sem governo. Mantenha-se afastado." },
  { en: "I am restricted in my ability to manoeuvre.", pt: "Estou com capacidade de manobra restrita." },
  { en: "I am engaged in transfer operations. Do not impede.", pt: "Estou engajado em operações de transferência. Não impeça." },
  { en: "Please advise your intentions.", pt: "Por favor, informe suas intenções." },
  { en: "I intend to alter course to starboard.", pt: "Pretendo alterar o rumo para boreste." },
  { en: "I will pass astern of you.", pt: "Vou passar pela popa de vocês." },
  { en: "I will pass ahead of you.", pt: "Vou passar pela proa de vocês." },
  { en: "Maintain a proper lookout.", pt: "Mantenha uma vigilância adequada." },
  { en: "Keep a listening watch on channel 16.", pt: "Mantenha escuta no canal 16." },
  { en: "Change to channel 12. Stand by.", pt: "Mude para o canal 12. Fique a postos." },
  { en: "Say again. I cannot copy you.", pt: "Repita. Não estou entendendo." },
  { en: "Roger. I read you five by five.", pt: "Recebido. Leio você perfeitamente." },
  { en: "Wilco. Message acknowledged.", pt: "Entendido e será cumprido. Mensagem confirmada." },
  { en: "This is vessel Alpha calling vessel Bravo on channel 16. Over.", pt: "Aqui é a embarcação Alpha chamando a embarcação Bravo no canal 16. Câmbio." },
  { en: "Vessel Bravo, this is vessel Alpha. Please respond. Over.", pt: "Embarcação Bravo, aqui é a embarcação Alpha. Por favor, responda. Câmbio." },
  { en: "Message received. Out.", pt: "Mensagem recebida. Final." },
  { en: "Stand by for pilot transfer on the port side.", pt: "Fique a postos para transferência de prático por bombordo." },
  { en: "Pilot ladder rigged. Stand by to receive the pilot.", pt: "Escada de prático preparada. Fique a postos para receber o prático." },
  { en: "Crew change in progress. Secure the boat.", pt: "Troca de tripulação em andamento. Segure o barco." },
];

// ============================================
// DATA – MAKE IT YOURS
// ============================================

const makeItYoursData = [
  { en: "Bridge to deck: passengers are boarding now.", pt: "Passadiço para convés: passageiros embarcando agora." },
  { en: "Crew to bridge: all passengers are on board.", pt: "Tripulação para ponte: todos os passageiros a bordo." },
  { en: "Bridge to engine room: stand by for maneuvering.", pt: "Passadiço para casa de máquinas: fique a postos para manobra." },
  { en: "Bridge to deck: prepare for boat transfer.", pt: "Passadiço para convés: prepare-se para transferência de barco." },
  { en: "Boat transfer in progress. Stand clear of the gangway.", pt: "Transferência de barco em andamento. Mantenha-se afastado da passarela." },
  { en: "Personnel transferring. Wear your life jacket.", pt: "Pessoal em transferência. Use seu colete salva-vidas." },
  { en: "Safe to transfer. All clear.", pt: "Seguro transferir. Tudo limpo." },
  { en: "Hold on to the handrail. Mind the gap.", pt: "Segure no corrimão. Cuidado com o vão." },
  { en: "Fenders out. Lines fast.", pt: "Defensas para fora. Cabos fixos." },
  { en: "Let go the mooring line. All clear.", pt: "Solte o cabo de amarração. Tudo limpo." },
  { en: "MOB! Man overboard on the port side!", pt: "Homem ao mar! Homem ao mar por bombordo!" },
  { en: "I am not under command. Keep clear.", pt: "Estou sem governo. Mantenha-se afastado." },
  { en: "I am restricted in my ability to manoeuvre.", pt: "Estou com capacidade de manobra restrita." },
  { en: "I am engaged in transfer operations. Do not impede.", pt: "Estou engajado em operações de transferência. Não impeça." },
  { en: "Stand by for pilot transfer on the port side.", pt: "Fique a postos para transferência de prático por bombordo." },
  { en: "Pilot ladder rigged. Stand by to receive the pilot.", pt: "Escada de prático preparada. Fique a postos para receber o prático." },
  { en: "Crew change in progress. Secure the boat.", pt: "Troca de tripulação em andamento. Segure o barco." },
  { en: "This is vessel Alpha calling vessel Bravo on channel 16. Over.", pt: "Aqui é a embarcação Alpha chamando a embarcação Bravo no canal 16. Câmbio." },
  { en: "Roger. I read you five by five.", pt: "Recebido. Leio você perfeitamente." },
  { en: "Wilco. Message acknowledged.", pt: "Entendido e será cumprido. Mensagem confirmada." },
  { en: "Message received. Out.", pt: "Mensagem recebida. Final." },
];

// ============================================
// DATA – MULTIPLE CHOICE (40 QUESTIONS)
// ============================================

const mcItems: MCQItem[] = [
  {
    question: "Which VHF channel is the international distress, safety and calling channel?",
    options: ["Channel 6", "Channel 13", "Channel 16", "Channel 70"],
    correctIndex: 2,
    explanation: "VHF Channel 16 is the international distress, safety and calling channel.",
    explanationPt: "O canal 16 VHF é o canal internacional de perigo, segurança e chamada.",
  },
  {
    question: "What does 'MAYDAY' indicate?",
    options: ["A routine safety message", "A distress signal — grave and imminent danger", "An urgency message", "A weather report"],
    correctIndex: 1,
    explanation: "MAYDAY is used only for distress — grave and imminent danger to vessel or life.",
    explanationPt: "MAYDAY é usado apenas para perigo — perigo grave e iminente à embarcação ou à vida.",
  },
  {
    question: "What does 'PAN PAN' indicate?",
    options: ["Distress", "Urgency — important but not immediate danger", "Safety", "Routine"],
    correctIndex: 1,
    explanation: "PAN PAN is used for urgency — important, but not immediate danger to life.",
    explanationPt: "PAN PAN é usado para urgência — importante, mas sem perigo imediato à vida.",
  },
  {
    question: "What does 'SECURITE' indicate?",
    options: ["Distress", "Urgency", "Safety message such as a navigational warning", "Private conversation"],
    correctIndex: 2,
    explanation: "SECURITE prefixes safety messages like navigational warnings.",
    explanationPt: "SECURITE prefixa mensagens de segurança, como avisos de navegação.",
  },
  {
    question: "What does 'Roger' mean?",
    options: ["I will comply", "Message received", "Repeat your message", "Conversation finished"],
    correctIndex: 1,
    explanation: "'Roger' means the message was received and understood.",
    explanationPt: "'Roger' significa que a mensagem foi recebida e entendida.",
  },
  {
    question: "What does 'Wilco' mean?",
    options: ["Message received", "Will comply", "Wait", "Repeat"],
    correctIndex: 1,
    explanation: "'Wilco' means 'I will comply' — the message was received and will be acted upon.",
    explanationPt: "'Wilco' significa 'vou cumprir' — a mensagem foi recebida e será executada.",
  },
  {
    question: "What does 'Over' mean?",
    options: ["The conversation is finished", "I have finished speaking; your turn", "I am in distress", "Change channel"],
    correctIndex: 1,
    explanation: "'Over' = I finished speaking, you may reply.",
    explanationPt: "'Over' = terminei de falar, você pode responder.",
  },
  {
    question: "What does 'Out' mean?",
    options: ["I am still speaking", "The conversation is finished; no reply expected", "Change channel", "I need assistance"],
    correctIndex: 1,
    explanation: "'Out' ends the communication — no further reply is expected.",
    explanationPt: "'Out' encerra a comunicação — nenhuma resposta é esperada.",
  },
  {
    question: "What does 'Say again' mean?",
    options: ["Speak louder", "Repeat your last message", "Change channel", "Stop transmitting"],
    correctIndex: 1,
    explanation: "'Say again' is the standard phrase for 'repeat your message'.",
    explanationPt: "'Say again' é a frase padrão para 'repita sua mensagem'.",
  },
  {
    question: "What does 'Stand by' mean?",
    options: ["Stop transmitting immediately", "Wait and be ready", "Change to channel 16", "Message not understood"],
    correctIndex: 1,
    explanation: "'Stand by' means wait and be ready for the next message.",
    explanationPt: "'Stand by' significa aguarde e fique pronto para a próxima mensagem.",
  },
  {
    question: "You hear 'I read you five'. What does it mean?",
    options: ["Bad reception", "Readable with difficulty", "Perfectly readable — excellent reception", "Unreadable"],
    correctIndex: 2,
    explanation: "Readability scale: 1 = unreadable, 5 = perfectly readable.",
    explanationPt: "Escala de legibilidade: 1 = ilegível, 5 = perfeitamente legível.",
  },
  {
    question: "You hear 'I read you one'. What does it mean?",
    options: ["Excellent reception", "Readable", "Unreadable — bad reception", "Readable with difficulty"],
    correctIndex: 2,
    explanation: "Readability 1 = unreadable.",
    explanationPt: "Legibilidade 1 = ilegível.",
  },
  {
    question: "Which phrase correctly initiates a radio call?",
    options: ["Hello Bravo, Alpha here", "This is vessel Alpha calling vessel Bravo on channel 16", "Alpha to Bravo, come in", "Bravo, answer me now"],
    correctIndex: 1,
    explanation: "Standard call: 'This is [vessel] calling [vessel] on [channel].'",
    explanationPt: "Chamada padrão: 'This is [embarcação] calling [embarcação] on [canal].'",
  },
  {
    question: "How should the number 150 be spoken on the radio?",
    options: ["One hundred and fifty", "One five zero", "Fifteen zero", "Hundred fifty"],
    correctIndex: 1,
    explanation: "Numbers are spoken digit by digit: 'One-Five-Zero'.",
    explanationPt: "Os números são falados dígito por dígito: 'One-Five-Zero'.",
  },
  {
    question: "How should 2.5 be spoken?",
    options: ["Two and a half", "Two point five", "Two five", "Twenty-five"],
    correctIndex: 1,
    explanation: "Decimals: 'Two point five'.",
    explanationPt: "Decimais: 'Two point five'.",
  },
  {
    question: "Positions (latitude and longitude) should be expressed in:",
    options: ["Degrees only", "Degrees and minutes (and decimals of a minute if necessary)", "Kilometres", "Nautical miles"],
    correctIndex: 1,
    explanation: "Positions use degrees and minutes, North/South, East/West.",
    explanationPt: "Posições usam graus e minutos, Norte/Sul, Leste/Oeste.",
  },
  {
    question: "Courses and bearings are expressed in:",
    options: ["000 to 180 degrees", "000 to 360 degrees from True North", "Relative to the bow only", "Metres per second"],
    correctIndex: 1,
    explanation: "Courses and bearings use 360-degree notation from True North.",
    explanationPt: "Rumos e marcações usam notação de 360 graus a partir do Norte Verdadeiro.",
  },
  {
    question: "Speed of a vessel is expressed in:",
    options: ["Kilometres per hour", "Knots", "Miles per hour", "Metres per second"],
    correctIndex: 1,
    explanation: "Speed at sea is expressed in knots.",
    explanationPt: "A velocidade no mar é expressa em nós.",
  },
  {
    question: "What does 'not under command' mean?",
    options: ["The vessel is anchored", "The vessel cannot manoeuvre as required due to exceptional circumstances", "The radio is not working", "The vessel is in port"],
    correctIndex: 1,
    explanation: "'Not under command' = cannot manoeuvre as required.",
    explanationPt: "'Not under command' = não pode manobrar conforme exigido.",
  },
  {
    question: "What does 'restricted in ability to manoeuvre' mean?",
    options: ["The vessel is anchored", "The vessel is limited by the nature of its operations", "The vessel has no engine", "The vessel is in dry dock"],
    correctIndex: 1,
    explanation: "'Restricted in ability to manoeuvre' = limited by the nature of the operation (e.g., transfer, diving, towing).",
    explanationPt: "'Restricted in ability to manoeuvre' = limitada pela natureza da operação (ex.: transferência, mergulho, reboque).",
  },
  {
    question: "What does 'underway' mean?",
    options: ["At anchor", "Moored", "Moving and not at anchor or moored", "In dry dock"],
    correctIndex: 2,
    explanation: "'Underway' = the vessel is moving, not at anchor or moored.",
    explanationPt: "'Underway' = a embarcação está se movendo, não está fundeada ou atracada.",
  },
  {
    question: "What does 'making way' mean?",
    options: ["At anchor", "Moving through the water", "Moored", "Stopped"],
    correctIndex: 1,
    explanation: "'Making way' = moving through the water.",
    explanationPt: "'Making way' = movendo-se pela água.",
  },
  {
    question: "What does 'stand clear' mean?",
    options: ["Come closer", "Keep away", "Stop", "Anchor"],
    correctIndex: 1,
    explanation: "'Stand clear' = keep away / do not approach.",
    explanationPt: "'Stand clear' = mantenha-se afastado / não se aproxime.",
  },
  {
    question: "What does 'keep clear' mean?",
    options: ["Approach", "Do not come close", "Anchor", "Moor"],
    correctIndex: 1,
    explanation: "'Keep clear' = do not come close / stay away.",
    explanationPt: "'Keep clear' = não se aproxime / fique afastado.",
  },
  {
    question: "What does 'give way' mean?",
    options: ["Stop", "Yield / let the other vessel pass", "Anchor", "Increase speed"],
    correctIndex: 1,
    explanation: "'Give way' = yield, let the other vessel pass.",
    explanationPt: "'Give way' = dar passagem, deixar a outra embarcação passar.",
  },
  {
    question: "What does 'do not impede' mean?",
    options: ["Do not obstruct", "Come closer", "Anchor", "Speed up"],
    correctIndex: 0,
    explanation: "'Do not impede' = do not obstruct the passage of another vessel.",
    explanationPt: "'Do not impede' = não obstrua a passagem de outra embarcação.",
  },
  {
    question: "What does 'alter course to starboard' mean?",
    options: ["Turn to port", "Turn to starboard (right)", "Stop", "Anchor"],
    correctIndex: 1,
    explanation: "'Alter course to starboard' = change course to the right (starboard).",
    explanationPt: "'Alter course to starboard' = alterar o rumo para boreste (direita).",
  },
  {
    question: "What does 'hard to port' mean?",
    options: ["Full rudder to port (left)", "Full rudder to starboard", "Rudder amidships", "Stop engine"],
    correctIndex: 0,
    explanation: "'Hard to port' = full rudder to port (left).",
    explanationPt: "'Hard to port' = todo o leme para bombordo (esquerda).",
  },
  {
    question: "What does 'midships' mean?",
    options: ["Full rudder to port", "Full rudder to starboard", "Rudder amidships (center)", "Stop engine"],
    correctIndex: 2,
    explanation: "'Midships' = rudder amidships (center).",
    explanationPt: "'Midships' = leme a meio (centro).",
  },
  {
    question: "What does 'steady as she goes' mean?",
    options: ["Change course", "Maintain the current course", "Stop", "Anchor"],
    correctIndex: 1,
    explanation: "'Steady as she goes' = maintain the current course.",
    explanationPt: "'Steady as she goes' = mantenha o rumo atual.",
  },
  {
    question: "What is FRC?",
    options: ["Fast Rescue Craft", "Fire Rescue Crew", "Fast Response Communication", "First Rescue Command"],
    correctIndex: 0,
    explanation: "FRC = Fast Rescue Craft — a small, fast boat used for rescue.",
    explanationPt: "FRC = Fast Rescue Craft — um barco pequeno e rápido usado para resgate.",
  },
  {
    question: "What is a davit used for?",
    options: ["Launching and recovering boats", "Anchoring", "Mooring", "Radio communication"],
    correctIndex: 0,
    explanation: "A davit is a crane-like device used to launch and recover boats.",
    explanationPt: "Um davit (turco) é um dispositivo tipo guindaste usado para lançar e recolher barcos.",
  },
  {
    question: "What does MOB mean?",
    options: ["Man Overboard", "Marine Operation Board", "Master on Board", "Mooring Operation Board"],
    correctIndex: 0,
    explanation: "MOB = Man Overboard — a person has fallen into the water.",
    explanationPt: "MOB = Man Overboard — uma pessoa caiu na água.",
  },
  {
    question: "What is a muster station?",
    options: ["A radio channel", "An assembly point for emergencies", "A mooring point", "A navigation buoy"],
    correctIndex: 1,
    explanation: "A muster station is the assembly point for passengers and crew in an emergency.",
    explanationPt: "Uma estação de reunião é o ponto de encontro de passageiros e tripulação em uma emergência.",
  },
  {
    question: "What should you do before a boat transfer?",
    options: ["Jump into the boat", "Check sea state, wear a life jacket, and secure the boat", "Turn off the radio", "Increase speed"],
    correctIndex: 1,
    explanation: "Before transfer: check sea state, wear a life jacket, secure the boat, and confirm it is safe.",
    explanationPt: "Antes da transferência: verifique o estado do mar, use colete salva-vidas, segure o barco e confirme que é seguro.",
  },
  {
    question: "What does 'boat transfer in progress' mean?",
    options: ["Transfer is finished", "Transfer is happening now", "Transfer is cancelled", "Transfer is planned for tomorrow"],
    correctIndex: 1,
    explanation: "'Boat transfer in progress' = the transfer is happening now.",
    explanationPt: "'Boat transfer in progress' = a transferência está acontecendo agora.",
  },
  {
    question: "What does 'safe to transfer' mean?",
    options: ["Transfer is dangerous", "It is safe to transfer", "Transfer is cancelled", "Wait for instructions"],
    correctIndex: 1,
    explanation: "'Safe to transfer' = conditions are safe for the transfer.",
    explanationPt: "'Safe to transfer' = as condições são seguras para a transferência.",
  },
  {
    question: "What does 'all clear' mean?",
    options: ["Danger", "No danger / everything is clear", "Stop", "Anchor"],
    correctIndex: 1,
    explanation: "'All clear' = no danger, everything is clear.",
    explanationPt: "'All clear' = sem perigo, tudo limpo.",
  },
  {
    question: "What does 'fenders out' mean?",
    options: ["Remove the fenders", "Put fenders out to protect the hull", "Anchor", "Speed up"],
    correctIndex: 1,
    explanation: "'Fenders out' = put fenders out to protect the hull during mooring or transfer.",
    explanationPt: "'Fenders out' = coloque defensas para fora para proteger o casco durante atracação ou transferência.",
  },
  {
    question: "What does 'lines fast' mean?",
    options: ["Let go the lines", "Mooring lines are secured", "Cut the lines", "Throw the lines"],
    correctIndex: 1,
    explanation: "'Lines fast' = mooring lines are secured.",
    explanationPt: "'Lines fast' = cabos de amarração fixos/seguros.",
  },
];

// ============================================
// MAIN COMPONENT
// ============================================

export default function LessonPassaDissoBridge() {
  const router = useRouter();

  const [openDrills, setOpenDrills] = useState({
    verbs: false,
    vocabulary: false,
    usefulPhrases: false,
    grammar: false,
    bridgeComm: false,
    mc: true,
  });

  const [hidePtMap, setHidePtMap] = useState<Record<string, boolean>>({});

  const [noteModal, setNoteModal] = useState<NoteModalState>({
    isOpen: false,
    sectionTitle: '',
    noteContent: '',
  });
  const [savedNotes, setSavedNotes] = useState<Record<string, string>>({});

  const [substitutionState, setSubstitutionState] = useState<Record<string, number>>({});

  const [isMainImageModalOpen, setIsMainImageModalOpen] = useState(false);
  const [isGrammarImageModalOpen, setIsGrammarImageModalOpen] = useState(false);

  // ===== SECTION TOGGLE HELPERS =====

  const getSectionKeys = (section: SectionKey): string[] => {
    switch (section) {
      case 'verbs':
        return ['verbs-list', ...verbsSubstitution.map(e => e.key)];
      case 'vocabulary':
        return [...vocabCards.map((_, i) => `vocab-card-${i}`), ...vocabSubstitution.map(e => e.key)];
      case 'usefulPhrases':
        return [...usefulPhrasesData.map((_, i) => `phrase-hl-${i}`), ...phrasesSubstitution.map(e => e.key)];
      case 'grammar':
        return [...grammarExamples.map((_, i) => `grammar-ex-${i}`), ...grammarSubstitution.map(e => e.key)];
      case 'bridgeComm':
        return bridgeCommPhrases.map((_, i) => `bridge-${i}`);
      default:
        return [];
    }
  };

  const toggleDrill = (section: SectionKey) => {
    setOpenDrills(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const toggleHidePtCard = (key: string) => {
    setHidePtMap(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleHidePtSection = (section: SectionKey) => {
    const keys = getSectionKeys(section);
    if (keys.length === 0) return;
    const allHidden = keys.every(k => hidePtMap[k]);
    const newValue = !allHidden;
    setHidePtMap(prev => {
      const next = { ...prev };
      keys.forEach(k => { next[k] = newValue; });
      return next;
    });
  };

  const isSectionAllHidden = (section: SectionKey): boolean => {
    const keys = getSectionKeys(section);
    if (keys.length === 0) return false;
    return keys.every(k => hidePtMap[k]);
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
    setSubstitutionState(prev => ({ ...prev, [key]: index }));
  };

  const getCurrentIndex = (key: string) => substitutionState[key] || 0;

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.speechSynthesis.getVoices();
    }
  }, []);

  // ---- IMAGES ----
  const mainImage = "https://raw.githubusercontent.com/Sullivan-code/english-audios/main/Imagem%20do%20Codex%2024%20de%20set.%20de%202026%2C%2015_02_48.png";
  const backgroundImage = mainImage;
  const grammarImage = "https://github.com/Sullivan-code/english-audios/blob/main/ChatGPT%20Image%207%20de%20set.%20de%202026%2C%2023_04_40.png?raw=true";
  const readingImage = "https://images.pexels.com/photos/4050315/pexels-photo-4050315.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2";
  const placesImage = "https://images.pexels.com/photos/3182746/pexels-photo-3182746.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2";
  const digitalImage = "https://images.pexels.com/photos/572056/pexels-photo-572056.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2";

  const allExercises = [
    ...verbsSubstitution,
    ...vocabSubstitution,
    ...phrasesSubstitution,
    ...grammarSubstitution,
  ];

  const getExerciseWithIndex = (key: string) => {
    const ex = allExercises.find(e => e.key === key);
    if (!ex) return null;
    return { ...ex, currentIndex: getCurrentIndex(key) };
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div
      className="min-h-screen rounded-2xl py-16 px-6 bg-fixed"
      style={{
        backgroundImage: `url("${backgroundImage}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="max-w-5xl mx-auto bg-[#f0f9ff] bg-opacity-95 rounded-[40px] p-10 shadow-lg">

        {/* ===== HEADER ===== */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-[#0c4a6e] mb-6">
            🧑‍✈️ PassaDisso (Bridge / Passadiço) Operations & Inter-Vessel Communication
          </h1>
          <SpeakSentence
            text="Learn bridge commands, vessel-to-vessel communication, boat transfer procedures, and standard marine phrases for working on the bridge."
            className="text-xl text-gray-700 max-w-3xl mx-auto mb-8"
          >
            📚 Learn bridge commands, vessel-to-vessel communication, boat transfer procedures, and standard marine phrases for working on the bridge.
          </SpeakSentence>
          <div className="w-64 h-64 mx-auto">
            <img
              src={mainImage}
              alt="Bridge operations and communication"
              onClick={() => setIsMainImageModalOpen(true)}
              className="w-full h-full object-cover rounded-2xl shadow-md cursor-pointer"
            />
          </div>
          <div className="mt-6 inline-block bg-cyan-100 border border-cyan-300 rounded-full px-6 py-2">
            <p className="text-cyan-800 font-semibold text-sm">
              🎯 Verbs • Vocabulary • Roles • Phrases • Grammar • Bridge Comm • 40 MC Questions
            </p>
          </div>
        </div>

        {/* ===================== SECTION 1 – VERBS ===================== */}
        <div className="bg-white border-2 border-cyan-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 VERBS</h2>
              <PencilIcon onClick={() => openNoteModal('Verbs')} />
            </div>
            <button
              onClick={() => toggleDrill('verbs')}
              className="inline-block rounded-full bg-white/20 hover:bg-white/30 text-white px-6 py-2 text-sm transition-all duration-300"
              type="button"
            >
              {openDrills.verbs ? 'Hide Exercise' : 'Show Exercise'}
            </button>
          </div>
          <div className="p-8">
            <SpeakSentence text="Click on the verbs to hear the pronunciation and practice their forms" className="text-md text-gray-600 mb-4 italic">
              🎧 Click on the verbs to hear the pronunciation and practice their forms
            </SpeakSentence>

            {/* Verb list with single toggle */}
            <div className="relative mb-6">
              <button
                onClick={() => toggleHidePtCard('verbs-list')}
                className={`absolute -top-2 right-0 p-1.5 rounded-full transition-all border z-10 ${
                  hidePtMap['verbs-list']
                    ? 'bg-amber-100 hover:bg-amber-200 text-amber-700 border-amber-300'
                    : 'bg-cyan-50 hover:bg-cyan-100 text-cyan-600 border-cyan-200'
                }`}
                title={hidePtMap['verbs-list'] ? "Mostrar tradução" : "Ocultar tradução"}
                type="button"
              >
                {hidePtMap['verbs-list'] ? <Eye size={14} /> : <EyeOff size={14} />}
              </button>
              <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6 pr-8">
                {verbsList.map((verb, idx) => (
                  <li key={idx}>
                    <SpeakText text={verb.en} className="text-cyan-700 font-bold">{verb.en}</SpeakText>
                    {!hidePtMap['verbs-list'] && <span> = {verb.pt}</span>}
                  </li>
                ))}
              </ul>
            </div>

            {openDrills.verbs && (
              <div className="mt-4 bg-cyan-50 rounded-2xl p-6" style={{ animation: 'fadeIn 0.3s ease-out' }}>
                <StickyHidePtToggle
                  hidden={isSectionAllHidden('verbs')}
                  onToggle={() => toggleHidePtSection('verbs')}
                />
                <div className="space-y-4">
                  {verbsSubstitution.map((ex) => {
                    const currentEx = getExerciseWithIndex(ex.key);
                    if (!currentEx) return null;
                    return (
                      <SubstitutionOptions
                        key={ex.key}
                        exercise={currentEx}
                        onOptionClick={handleOptionClick}
                        hidePt={!!hidePtMap[ex.key]}
                        onToggleHide={() => toggleHidePtCard(ex.key)}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ===================== SECTION 2 – NEW WORDS ===================== */}
        <div className="bg-white border-2 border-cyan-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 NEW WORDS</h2>
              <PencilIcon onClick={() => openNoteModal('New Words')} />
            </div>
            <button
              onClick={() => toggleDrill('vocabulary')}
              className="inline-block rounded-full bg-white/20 hover:bg-white/30 text-white px-6 py-2 text-sm transition-all duration-300"
              type="button"
            >
              {openDrills.vocabulary ? 'Hide Exercise' : 'Show Exercise'}
            </button>
          </div>
          <div className="p-8">
            <SpeakSentence text="Click on each word to hear its correct pronunciation" className="text-md text-gray-600 mb-4 italic">
              🎧 Click on each word to hear its correct pronunciation
            </SpeakSentence>

            {/* Vocabulary grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {vocabCards.map((word, idx) => (
                <VocabCard
                  key={idx}
                  en={word.en}
                  pt={word.pt}
                  hidePt={!!hidePtMap[`vocab-card-${idx}`]}
                  onToggleHide={() => toggleHidePtCard(`vocab-card-${idx}`)}
                />
              ))}
            </div>

            {/* Roles on bridge */}
            <div className="mb-6">
              <h3 className="text-lg font-bold text-cyan-800 mb-3">👥 Roles on the Bridge</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {rolesOnBridge.map((role, idx) => (
                  <VocabCard
                    key={`role-${idx}`}
                    en={role.en}
                    pt={role.pt}
                    hidePt={!!hidePtMap[`role-card-${idx}`]}
                    onToggleHide={() => toggleHidePtCard(`role-card-${idx}`)}
                  />
                ))}
              </div>
            </div>

            {openDrills.vocabulary && (
              <div className="mt-4 bg-cyan-50 rounded-2xl p-6" style={{ animation: 'fadeIn 0.3s ease-out' }}>
                <StickyHidePtToggle
                  hidden={isSectionAllHidden('vocabulary')}
                  onToggle={() => toggleHidePtSection('vocabulary')}
                />
                <div className="space-y-4">
                  {vocabSubstitution.map((ex) => {
                    const currentEx = getExerciseWithIndex(ex.key);
                    if (!currentEx) return null;
                    return (
                      <SubstitutionOptions
                        key={ex.key}
                        exercise={currentEx}
                        onOptionClick={handleOptionClick}
                        hidePt={!!hidePtMap[ex.key]}
                        onToggleHide={() => toggleHidePtCard(ex.key)}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ===================== SECTION 3 – SPEAK LIKE A NATIVE ===================== */}
        <div className="bg-white border-2 border-cyan-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 Speak Like a Native</h2>
              <PencilIcon onClick={() => openNoteModal('Useful Phrases')} />
            </div>
            <button
              onClick={() => toggleDrill('usefulPhrases')}
              className="inline-block rounded-full bg-white/20 hover:bg-white/30 text-white px-6 py-2 text-sm transition-all duration-300"
              type="button"
            >
              {openDrills.usefulPhrases ? 'Hide Exercise' : 'Show Exercise'}
            </button>
          </div>
          <div className="p-8">
            <SpeakSentence text="Practice common phrases for bridge and inter-vessel communication" className="text-md text-gray-600 mb-4 italic">
              💬 Practice common phrases for bridge and inter-vessel communication
            </SpeakSentence>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {usefulPhrasesData.map((item, idx) => (
                <HighlightedPhrase
                  key={idx}
                  text={item.en}
                  greenWords={item.green}
                  translation={item.pt}
                  hidePt={!!hidePtMap[`phrase-hl-${idx}`]}
                  onToggleHide={() => toggleHidePtCard(`phrase-hl-${idx}`)}
                />
              ))}
            </div>
            {openDrills.usefulPhrases && (
              <div className="mt-4 bg-cyan-50 rounded-2xl p-6" style={{ animation: 'fadeIn 0.3s ease-out' }}>
                <StickyHidePtToggle
                  hidden={isSectionAllHidden('usefulPhrases')}
                  onToggle={() => toggleHidePtSection('usefulPhrases')}
                />
                <div className="space-y-4">
                  {phrasesSubstitution.map((ex) => {
                    const currentEx = getExerciseWithIndex(ex.key);
                    if (!currentEx) return null;
                    return (
                      <SubstitutionOptions
                        key={ex.key}
                        exercise={currentEx}
                        onOptionClick={handleOptionClick}
                        hidePt={!!hidePtMap[ex.key]}
                        onToggleHide={() => toggleHidePtCard(ex.key)}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ===================== SECTION 4 – GRAMMAR ===================== */}
        <div className="bg-white border-2 border-cyan-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 GRAMMAR</h2>
              <PencilIcon onClick={() => openNoteModal('Grammar')} />
            </div>
            <button
              onClick={() => toggleDrill('grammar')}
              className="inline-block rounded-full bg-white/20 hover:bg-white/30 text-white px-6 py-2 text-sm transition-all duration-300"
              type="button"
            >
              {openDrills.grammar ? 'Hide Exercise' : 'Show Exercise'}
            </button>
          </div>
          <div className="p-8">
            <SpeakSentence text="Imperatives, polite requests, and modals for bridge commands" className="text-md text-gray-600 mb-4 italic">
              📚 Imperatives, polite requests, and modals for bridge commands
            </SpeakSentence>

            <div className="mb-6 cursor-pointer" onClick={() => setIsGrammarImageModalOpen(true)}>
              <img
                src={grammarImage}
                alt="Grammar illustration – Bridge commands"
                className="w-full h-auto object-contain rounded-2xl shadow-md hover:shadow-xl transition-shadow"
              />
              <p className="text-center text-sm text-gray-500 mt-2">👆 Clique na imagem para ampliar</p>
            </div>

            <div className="bg-cyan-50 p-4 rounded-[20px] text-gray-800 space-y-3 mb-6">
              {grammarExamples.map((item, idx) => (
                <GrammarExample
                  key={idx}
                  en={item.en}
                  pt={item.pt}
                  hidePt={!!hidePtMap[`grammar-ex-${idx}`]}
                  onToggleHide={() => toggleHidePtCard(`grammar-ex-${idx}`)}
                />
              ))}
            </div>

            {openDrills.grammar && (
              <div className="mt-4 bg-cyan-50 rounded-2xl p-6" style={{ animation: 'fadeIn 0.3s ease-out' }}>
                <StickyHidePtToggle
                  hidden={isSectionAllHidden('grammar')}
                  onToggle={() => toggleHidePtSection('grammar')}
                />
                <div className="space-y-4">
                  {grammarSubstitution.map((ex) => {
                    const currentEx = getExerciseWithIndex(ex.key);
                    if (!currentEx) return null;
                    return (
                      <SubstitutionOptions
                        key={ex.key}
                        exercise={currentEx}
                        onOptionClick={handleOptionClick}
                        hidePt={!!hidePtMap[ex.key]}
                        onToggleHide={() => toggleHidePtCard(ex.key)}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ===================== SECTION 5 – BRIDGE & BOAT TRANSFER COMMUNICATION ===================== */}
        <div className="bg-white border-2 border-cyan-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-cyan-500 to-teal-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 Bridge & Boat Transfer Communication</h2>
              <PencilIcon onClick={() => openNoteModal('Bridge Communication')} />
            </div>
            <button
              onClick={() => toggleDrill('bridgeComm')}
              className="inline-block rounded-full bg-white/20 hover:bg-white/30 text-white px-6 py-2 text-sm transition-all duration-300"
              type="button"
            >
              {openDrills.bridgeComm ? 'Hide' : 'Show'}
            </button>
          </div>
          <div className="p-8">
            <SpeakSentence text="Essential communication phrases for bridge operations, boat transfer, and inter-vessel coordination" className="text-md text-gray-600 mb-4 italic">
              🎙️ Essential communication phrases for bridge operations, boat transfer, and inter-vessel coordination
            </SpeakSentence>

            {/* Readability scale */}
            <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl">
              <h3 className="font-bold text-amber-800 mb-2">📡 Readability Scale (Radio 1–5)</h3>
              <ul className="text-sm text-amber-900 space-y-1">
                <li><strong>1</strong> = Unreadable (ilegível)</li>
                <li><strong>2</strong> = Readable now and then (legível de vez em quando)</li>
                <li><strong>3</strong> = Readable with difficulty (legível com dificuldade)</li>
                <li><strong>4</strong> = Readable (legível)</li>
                <li><strong>5</strong> = Perfectly readable (perfeitamente legível)</li>
              </ul>
              <p className="text-xs text-amber-700 mt-2 italic">
                Example: "I read you five by five" = perfectly readable. "I read you one" = unreadable.
              </p>
            </div>

            {openDrills.bridgeComm && (
              <div className="bg-cyan-50 rounded-2xl p-6" style={{ animation: 'fadeIn 0.3s ease-out' }}>
                <StickyHidePtToggle
                  hidden={isSectionAllHidden('bridgeComm')}
                  onToggle={() => toggleHidePtSection('bridgeComm')}
                />
                <div className="space-y-3">
                  {bridgeCommPhrases.map((phrase, idx) => (
                    <BridgePhrase
                      key={idx}
                      en={phrase.en}
                      pt={phrase.pt}
                      hidePt={!!hidePtMap[`bridge-${idx}`]}
                      onToggleHide={() => toggleHidePtCard(`bridge-${idx}`)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ===================== SECTION 6 – MAKE IT YOURS ===================== */}
        <div className="bg-white border-2 border-cyan-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 Make it yours!</h2>
              <PencilIcon onClick={() => openNoteModal('Make it yours!')} />
            </div>
            <div className="text-sm text-cyan-100">Practice real-life situations</div>
          </div>
          <div className="p-8">
            <div className="bg-cyan-50 rounded-[20px] p-6">
              <div className="flex flex-col lg:flex-row gap-8">
                <div className="lg:w-2/3 space-y-4">
                  {makeItYoursData.map((s, idx) => (
                    <div key={idx} className="group">
                      <div className="flex items-start">
                        <SpeakSentence text={s.en} className="text-base font-medium">
                          {idx + 1}. {s.en}
                        </SpeakSentence>
                      </div>
                      {!hidePtMap[`make-${idx}`] && (
                        <p className="text-sm text-gray-600 mt-0.5 ml-6">🇧🇷 {s.pt}</p>
                      )}
                      <button
                        onClick={() => toggleHidePtCard(`make-${idx}`)}
                        className={`mt-1 ml-6 text-xs px-2 py-0.5 rounded-full border transition ${
                          hidePtMap[`make-${idx}`]
                            ? 'bg-amber-100 text-amber-700 border-amber-300'
                            : 'bg-white text-cyan-600 border-cyan-200 hover:bg-cyan-100'
                        }`}
                        type="button"
                      >
                        {hidePtMap[`make-${idx}`] ? 'Mostrar PT' : 'Ocultar PT'}
                      </button>
                    </div>
                  ))}
                </div>
                <div className="lg:w-1/3 flex flex-col gap-4">
                  <div className="bg-white rounded-2xl p-4 shadow-md h-full">
                    <div className="relative h-40 w-full">
                      <img src={readingImage} alt="Bridge watch" className="rounded-xl object-cover w-full h-full" />
                    </div>
                    <p className="text-center mt-2 text-gray-700 italic">Bridge watch</p>
                  </div>
                  <div className="bg-white rounded-2xl p-4 shadow-md h-full">
                    <div className="relative h-40 w-full">
                      <img src={placesImage} alt="Boat transfer" className="rounded-xl object-cover w-full h-full" />
                    </div>
                    <p className="text-center mt-2 text-gray-700 italic">Boat transfer</p>
                  </div>
                  <div className="bg-white rounded-2xl p-4 shadow-md h-full">
                    <div className="relative h-40 w-full">
                      <img src={digitalImage} alt="Radio communication" className="rounded-xl object-cover w-full h-full" />
                    </div>
                    <p className="text-center mt-2 text-gray-700 italic">Radio communication</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===================== SECTION 7 – MULTIPLE CHOICE ===================== */}
        <div className="bg-white border-2 border-cyan-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-cyan-500 to-teal-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">✅ Multiple Choice (40 Questions)</h2>
              <PencilIcon onClick={() => openNoteModal('Multiple Choice')} />
            </div>
            <button
              onClick={() => toggleDrill('mc')}
              className="inline-block rounded-full bg-white/20 hover:bg-white/30 text-white px-6 py-2 text-sm transition-all duration-300"
              type="button"
            >
              {openDrills.mc ? 'Hide' : 'Show'}
            </button>
          </div>
          {openDrills.mc && (
            <div className="p-8">
              <p className="text-sm text-gray-600 mb-4">
                🎯 Select the correct answer. The system will show you the correct
                answer with a short explanation in English and Portuguese.
              </p>
              <MultipleChoice items={mcItems} />
            </div>
          )}
        </div>

        {/* ===================== SECTION 8 – WRAP UP ===================== */}
        <div className="bg-white border-2 border-cyan-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-4 px-8 flex justify-between items-center">
            <div>
              <h2 className="text-3xl font-bold">🔹 WRAP UP!</h2>
              <SpeakSentence text="Key expressions and useful vocabulary to remember" className="mt-2 text-cyan-100 italic">
                📝 Key expressions and useful vocabulary to remember
              </SpeakSentence>
            </div>
          </div>
          <div className="flex flex-col md:flex-row">
            <div className="bg-cyan-900 text-white flex-1 p-6 space-y-4 text-lg">
              <h3 className="font-bold text-lg mb-4 text-yellow-300">KEY EXPRESSIONS</h3>
              {[
                { en: "This is vessel Alpha calling vessel Bravo on channel 16.", pt: "Aqui é a embarcação Alpha chamando a Bravo no canal 16." },
                { en: "Roger. I read you five by five.", pt: "Recebido. Leio você perfeitamente." },
                { en: "Please advise your intentions.", pt: "Por favor, informe suas intenções." },
                { en: "I intend to alter course to starboard.", pt: "Pretendo alterar o rumo para boreste." },
                { en: "I will pass astern of you.", pt: "Vou passar pela popa de vocês." },
                { en: "Stand by for boat transfer on the port side.", pt: "Fique a postos para transferência de barco por bombordo." },
                { en: "Boat transfer in progress. Stand clear of the gangway.", pt: "Transferência de barco em andamento. Mantenha-se afastado da passarela." },
                { en: "Safe to transfer. All clear.", pt: "Seguro transferir. Tudo limpo." },
              ].map((item, idx) => (
                <div key={idx}>
                  <div className="flex items-center mb-1">
                    <SpeakSentence text={item.en} className="text-cyan-200 hover:text-white">• {item.en}</SpeakSentence>
                  </div>
                  <p className="text-cyan-200 text-sm">{item.pt}</p>
                </div>
              ))}
            </div>
            <div className="bg-cyan-800 text-white flex-1 p-6 space-y-4 text-lg">
              <div className="space-y-6">
                <div>
                  <h4 className="font-bold text-yellow-300 text-lg mb-3">💡 TIPS</h4>
                  <ul className="list-disc pl-5 space-y-2 text-cyan-200">
                    <li>Use <strong className="text-white">"Please"</strong> at the start or end of commands to sound polite.</li>
                    <li>Use <strong className="text-white">imperatives</strong> ("Alter course", "Reduce speed") for clear instructions.</li>
                    <li>Use <strong className="text-white">"This is ... calling ..."</strong> for standard radio calls.</li>
                    <li>Use <strong className="text-white">"Roger"</strong> for received, <strong className="text-white">"Wilco"</strong> for will comply.</li>
                    <li>Use <strong className="text-white">"Over"</strong> to end your turn, <strong className="text-white">"Out"</strong> to end the conversation.</li>
                    <li>State <strong className="text-white">readability</strong> (1–5) and always use standard phrases (SMCP).</li>
                  </ul>
                </div>
                <div className="pt-4 border-t border-cyan-700">
                  <h4 className="font-bold text-yellow-300 text-lg mb-3">📌 REMEMBER</h4>
                  <p className="text-cyan-200">Speak slowly and clearly. Repeat key information. Use standard phrases so everyone understands.</p>
                </div>
                <div className="pt-4 border-t border-cyan-700">
                  <p className="text-cyan-200 text-sm italic">
                    🌟 <strong>Substitute the words in green</strong> to create new sentences and practice fluency.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===================== NAVIGATION ===================== */}
        <div className="flex justify-center gap-4 mt-8">
          <button
            onClick={() => router.push("/cursos/offshore/lesson26-offshore")}
            className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-8 rounded-full transition-colors"
            type="button"
          >
            ← Previous Lesson (26)
          </button>
          <button
            onClick={() => router.push("/cursos/offshore/lesson28-offshore")}
            className="bg-cyan-600 hover:bg-cyan-700 text-white font-semibold py-3 px-8 rounded-full transition-colors"
            type="button"
          >
            Next Lesson (28) →
          </button>
        </div>

        {/* ===================== CREDITS ===================== */}
        <div className="mt-8 text-center text-gray-500 text-sm">
          <p>PassaDisso (Bridge / Passadiço) Operations & Inter-Vessel Communication</p>
          <p className="text-xs mt-1">
            🧑‍✈️ "Clear communication saves lives — on the bridge and at sea."
          </p>
        </div>
      </div>

      {/* ===== MODAL – GRAMMAR IMAGE ===== */}
      {isGrammarImageModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
          onClick={() => setIsGrammarImageModalOpen(false)}
        >
          <div className="relative max-w-5xl max-h-full p-4">
            <img
              src={grammarImage}
              alt="Grammar illustration – ampliada"
              className="max-w-full max-h-screen object-contain rounded-lg shadow-2xl"
            />
            <button
              onClick={() => setIsGrammarImageModalOpen(false)}
              className="absolute top-4 right-6 text-white text-4xl font-bold hover:text-gray-300 transition-colors"
              type="button"
            >
              &times;
            </button>
          </div>
        </div>
      )}

      {/* ===== MODAL – MAIN IMAGE ===== */}
      {isMainImageModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
          onClick={() => setIsMainImageModalOpen(false)}
        >
          <div className="relative max-w-5xl max-h-full p-4">
            <img
              src={mainImage}
              alt="Bridge operations – ampliada"
              className="max-w-full max-h-screen object-contain rounded-lg shadow-2xl"
            />
            <button
              onClick={() => setIsMainImageModalOpen(false)}
              className="absolute top-4 right-6 text-white text-4xl font-bold hover:text-gray-300 transition-colors"
              type="button"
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
      `}</style>
    </div>
  );
}