"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Volume2, Eye, EyeOff } from "lucide-react";

type SectionKey =
  | "verbs"
  | "vocabulary"
  | "usefulPhrases"
  | "grammar"
  | "conversations";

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
  if (!text || typeof window === "undefined") return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = rate;
  utterance.pitch = 1.0;
  const voices = window.speechSynthesis.getVoices();
  const americanFemaleVoices = voices.filter(
    (voice) =>
      (voice.lang === "en-US" || voice.lang.startsWith("en-US")) &&
      (voice.name.toLowerCase().includes("samantha") ||
        voice.name.toLowerCase().includes("google us english") ||
        voice.name.toLowerCase().includes("siri") ||
        voice.name.toLowerCase().includes("female") ||
        voice.name === "Google US English" ||
        voice.name === "Samantha")
  );
  const americanVoices = voices.filter(
    (voice) => voice.lang === "en-US" || voice.lang.startsWith("en-US")
  );
  if (americanFemaleVoices.length > 0) {
    utterance.voice = americanFemaleVoices[0];
  } else if (americanVoices.length > 0) {
    utterance.voice = americanVoices[0];
  }
  window.speechSynthesis.speak(utterance);
};

const SpeakText = ({
  text,
  children,
  className = "",
  showIcon = true,
}: SpeakTextProps) => {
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
      {showIcon && (
        <Volume2
          size={12}
          className="opacity-0 group-hover:opacity-100 transition-opacity text-green-500"
        />
      )}
    </button>
  );
};

const SpeakSentence = ({ text, children, className = "" }: SpeakTextProps) => {
  return (
    <button
      onClick={() => {
        const speechText =
          children && typeof children === "string" ? children : text;
        speakEnglish(speechText, 0.85);
      }}
      className={`group cursor-pointer hover:bg-green-50 px-1 rounded transition-colors text-left w-full ${className}`}
    >
      {children || text}
      <Volume2
        size={12}
        className="inline ml-1 opacity-0 group-hover:opacity-100 transition-opacity text-green-500"
      />
    </button>
  );
};

// Note Modal Component
function NoteModal({
  isOpen,
  onClose,
  sectionTitle,
  initialNote,
  onSave,
}: {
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
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]"
      style={{ animation: "fadeIn 0.3s ease-out" }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 px-6">
          <h3 className="text-xl font-bold">📝 Anotações - {sectionTitle}</h3>
          <p className="text-sm text-green-100 mt-1">
            Escreva suas observações, dúvidas ou traduções
          </p>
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
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-full hover:from-emerald-600 hover:to-emerald-800 transition-all duration-300"
          >
            Salvar Anotação
          </button>
        </div>
      </div>
    </div>
  );
}

function PencilIcon({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="ml-3 text-gray-400 hover:text-green-500 transition-colors focus:outline-none"
      aria-label="Fazer anotações"
      title="Clique para fazer anotações"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-5 w-5"
        viewBox="0 0 20 20"
        fill="currentColor"
      >
        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
      </svg>
    </button>
  );
}

// ============================================
// SUBSTITUTION EXERCISE COMPONENT
// ============================================
type OptionType =
  | string
  | { label: string; replacement: string; pt?: string };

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

  const isObjectOption = (
    opt: OptionType
  ): opt is { label: string; replacement: string; pt?: string } => {
    return (
      typeof opt === "object" &&
      opt !== null &&
      "label" in opt &&
      "replacement" in opt
    );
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
    setShowEnglish((prev) => !prev);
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
          title={
            showEnglish
              ? "Ocultar resposta em inglês"
              : "Mostrar resposta em inglês"
          }
        >
          {showEnglish ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {showEnglish && (
        <div className="mb-3 p-3 bg-green-50 rounded-md">
          <SpeakSentence
            text={currentSentence}
            className="text-green-700 font-medium"
          />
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
                ? "bg-green-500 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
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
// HIGHLIGHTED PHRASE COMPONENT
// ============================================
function HighlightedPhrase({
  text,
  greenWords,
  translation,
}: {
  text: string;
  greenWords: string[];
  translation: string;
}) {
  const words = text.split(/(\s+)/);
  const parts = words.map((word, i) => {
    const cleanWord = word.replace(/[.,!?;:]/g, "");
    if (greenWords.some((gw) => cleanWord.toLowerCase() === gw.toLowerCase())) {
      return (
        <span key={i} className="text-green-600 font-bold">
          {word}
        </span>
      );
    }
    return <span key={i}>{word}</span>;
  });

  return (
    <div className="bg-white p-4 rounded-lg border border-green-200">
      <div className="mb-2">
        <SpeakSentence
          text={text}
          className="text-lg font-medium text-gray-800"
        >
          {parts}
        </SpeakSentence>
      </div>
      <p className="text-sm text-gray-600">🇧🇷 {translation}</p>
    </div>
  );
}

// ============================================
// MAIN COMPONENT – LESSON 12
// ============================================
export default function Lesson12EmergencyPreparedness() {
  const router = useRouter();
  const [openDrills, setOpenDrills] = useState({
    verbs: false,
    vocabulary: false,
    usefulPhrases: false,
    grammar: false,
    conversations: false,
  });

  const [noteModal, setNoteModal] = useState<NoteModalState>({
    isOpen: false,
    sectionTitle: "",
    noteContent: "",
  });
  const [savedNotes, setSavedNotes] = useState<Record<string, string>>({});

  const [substitutionState, setSubstitutionState] = useState<
    Record<string, number>
  >({});

  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [isMainImageModalOpen, setIsMainImageModalOpen] = useState(false);
  const [showMakeItYoursPt, setShowMakeItYoursPt] = useState(true);

  const toggleDrill = (section: SectionKey) => {
    setOpenDrills((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const openNoteModal = (sectionTitle: string) => {
    setNoteModal({
      isOpen: true,
      sectionTitle,
      noteContent: savedNotes[sectionTitle] || "",
    });
  };

  const saveNote = (note: string) => {
    setSavedNotes((prev) => ({ ...prev, [noteModal.sectionTitle]: note }));
  };

  const handleOptionClick = (key: string, index: number) => {
    setSubstitutionState((prev) => ({ ...prev, [key]: index }));
  };

  const getCurrentIndex = (key: string) => substitutionState[key] || 0;

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.speechSynthesis.getVoices();
    }
  }, []);

  // IMAGES
  const mainImage =
    "https://raw.githubusercontent.com/Sullivan-code/english-audios/main/l11-safety.png";
  const bgImage =
    "https://raw.githubusercontent.com/Sullivan-code/english-audios/main/l11-safety-img.png";

  // ---------- VERBS ----------
  const verbsSubstitution: SubstitutionExercise[] = [
    {
      key: "verb-1",
      original: "evacuar / Eu evacuo a área. / ela / nós",
      options: [
        { label: "evacuar", replacement: "to evacuate.", pt: "evacuar" },
        {
          label: "Eu",
          replacement: "I evacuate the area.",
          pt: "Eu evacuo a área.",
        },
        {
          label: "Ela",
          replacement: "She evacuates the area.",
          pt: "Ela evacua a área.",
        },
        {
          label: "Nós",
          replacement: "We evacuate the area.",
          pt: "Nós evacuamos a área.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-2",
      original: "alertar / Eu alerto a equipe. / ele / eles",
      options: [
        { label: "alertar", replacement: "to alert.", pt: "alertar" },
        {
          label: "Eu",
          replacement: "I alert the team.",
          pt: "Eu alerto a equipe.",
        },
        {
          label: "Ele",
          replacement: "He alerts the team.",
          pt: "Ele alerta a equipe.",
        },
        {
          label: "Eles",
          replacement: "They alert the team.",
          pt: "Eles alertam a equipe.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-3",
      original: "auxiliar / Eu auxilio os trabalhadores. / ela / nós",
      options: [
        { label: "auxiliar", replacement: "to assist.", pt: "auxiliar" },
        {
          label: "Eu",
          replacement: "I assist the workers.",
          pt: "Eu auxilio os trabalhadores.",
        },
        {
          label: "Ela",
          replacement: "She assists the workers.",
          pt: "Ela auxilia os trabalhadores.",
        },
        {
          label: "Nós",
          replacement: "We assist the workers.",
          pt: "Nós auxiliamos os trabalhadores.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-4",
      original: "coordenar / Eu coordeno a resposta. / ele / eles",
      options: [
        { label: "coordenar", replacement: "to coordinate.", pt: "coordenar" },
        {
          label: "Eu",
          replacement: "I coordinate the response.",
          pt: "Eu coordeno a resposta.",
        },
        {
          label: "Ele",
          replacement: "He coordinates the response.",
          pt: "Ele coordena a resposta.",
        },
        {
          label: "Eles",
          replacement: "They coordinate the response.",
          pt: "Eles coordenam a resposta.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-5",
      original: "isolar / Eu isolo a área. / ela / nós",
      options: [
        { label: "isolar", replacement: "to secure.", pt: "isolar" },
        {
          label: "Eu",
          replacement: "I secure the area.",
          pt: "Eu isolo a área.",
        },
        {
          label: "Ela",
          replacement: "She secures the area.",
          pt: "Ela isola a área.",
        },
        {
          label: "Nós",
          replacement: "We secure the area.",
          pt: "Nós isolamos a área.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-6",
      original: "resgatar / Eu resgato o trabalhador. / ele / eles",
      options: [
        { label: "resgatar", replacement: "to rescue.", pt: "resgatar" },
        {
          label: "Eu",
          replacement: "I rescue the worker.",
          pt: "Eu resgato o trabalhador.",
        },
        {
          label: "Ele",
          replacement: "He rescues the worker.",
          pt: "Ele resgata o trabalhador.",
        },
        {
          label: "Eles",
          replacement: "They rescue the worker.",
          pt: "Eles resgatam o trabalhador.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-7",
      original: "responder / Eu respondo ao alarme. / ela / nós",
      options: [
        { label: "responder", replacement: "to respond.", pt: "responder" },
        {
          label: "Eu",
          replacement: "I respond to the alarm.",
          pt: "Eu respondo ao alarme.",
        },
        {
          label: "Ela",
          replacement: "She responds to the alarm.",
          pt: "Ela responde ao alarme.",
        },
        {
          label: "Nós",
          replacement: "We respond to the alarm.",
          pt: "Nós respondemos ao alarme.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-8",
      original: "comunicar / Eu comunico a emergência. / ele / eles",
      options: [
        { label: "comunicar", replacement: "to report.", pt: "comunicar" },
        {
          label: "Eu",
          replacement: "I report the emergency.",
          pt: "Eu comunico a emergência.",
        },
        {
          label: "Ele",
          replacement: "He reports the emergency.",
          pt: "Ele comunica a emergência.",
        },
        {
          label: "Eles",
          replacement: "They report the emergency.",
          pt: "Eles comunicam a emergência.",
        },
      ],
      currentIndex: 0,
    },
  ];

  // ---------- VOCABULARY ----------
  const vocabSubstitution: SubstitutionExercise[] = [
    {
      key: "vocab-1",
      original:
        "A evacuação de emergência foi bem-sucedida. / o simulado / o alarme",
      options: [
        {
          label: "evacuação",
          replacement: "The emergency evacuation was successful.",
          pt: "A evacuação de emergência foi bem-sucedida.",
        },
        {
          label: "simulado",
          replacement: "The emergency drill was successful.",
          pt: "O simulado de emergência foi bem-sucedido.",
        },
        {
          label: "alarme",
          replacement: "The alarm was successful.",
          pt: "O alarme foi bem-sucedido.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-2",
      original:
        "O ponto de encontro está claramente sinalizado. / a rota de fuga / a área de montagem",
      options: [
        {
          label: "ponto de encontro",
          replacement: "The muster point is clearly marked.",
          pt: "O ponto de encontro está claramente sinalizado.",
        },
        {
          label: "rota de fuga",
          replacement: "The evacuation route is clearly marked.",
          pt: "A rota de fuga está claramente sinalizada.",
        },
        {
          label: "área de montagem",
          replacement: "The assembly area is clearly marked.",
          pt: "A área de montagem está claramente sinalizada.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-3",
      original: "A contagem de pessoas foi concluída. / o resgate / a parada",
      options: [
        {
          label: "contagem",
          replacement: "The headcount was completed.",
          pt: "A contagem de pessoas foi concluída.",
        },
        {
          label: "resgate",
          replacement: "The rescue was completed.",
          pt: "O resgate foi concluído.",
        },
        {
          label: "parada",
          replacement: "The shutdown was completed.",
          pt: "A parada de emergência foi concluída.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-4",
      original:
        "A equipe de resposta a emergências chegou rapidamente. / o socorrista",
      options: [
        {
          label: "equipe",
          replacement: "The emergency response team arrived quickly.",
          pt: "A equipe de resposta a emergências chegou rapidamente.",
        },
        {
          label: "socorrista",
          replacement: "The first aider arrived quickly.",
          pt: "O socorrista chegou rapidamente.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-5",
      original:
        "A resposta a derramamento foi eficaz. / a operação de resgate / a evacuação",
      options: [
        {
          label: "derramamento",
          replacement: "The spill response was effective.",
          pt: "A resposta a derramamento foi eficaz.",
        },
        {
          label: "resgate",
          replacement: "The rescue operation was effective.",
          pt: "A operação de resgate foi eficaz.",
        },
        {
          label: "evacuação",
          replacement: "The evacuation was effective.",
          pt: "A evacuação foi eficaz.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-6",
      original:
        "O extintor de incêndio foi inspecionado. / o kit de primeiros socorros / a saída de emergência",
      options: [
        {
          label: "extintor",
          replacement: "The fire extinguisher was inspected.",
          pt: "O extintor de incêndio foi inspecionado.",
        },
        {
          label: "kit",
          replacement: "The first aid kit was inspected.",
          pt: "O kit de primeiros socorros foi inspecionado.",
        },
        {
          label: "saída",
          replacement: "The emergency exit was inspected.",
          pt: "A saída de emergência foi inspecionada.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-7",
      original: "O alarme foi acionado. / o simulado / a parada",
      options: [
        {
          label: "alarme",
          replacement: "The alarm was activated.",
          pt: "O alarme foi acionado.",
        },
        {
          label: "simulado",
          replacement: "The emergency drill was activated.",
          pt: "O simulado de emergência foi acionado.",
        },
        {
          label: "parada",
          replacement: "The shutdown was activated.",
          pt: "A parada de emergência foi acionada.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-8",
      original:
        "O socorrista tratou o trabalhador ferido. / a equipe de resgate / a equipe de emergência",
      options: [
        {
          label: "socorrista",
          replacement: "The first aider treated the injured worker.",
          pt: "O socorrista tratou o trabalhador ferido.",
        },
        {
          label: "resgate",
          replacement: "The rescue team treated the injured worker.",
          pt: "A equipe de resgate tratou o trabalhador ferido.",
        },
        {
          label: "emergência",
          replacement: "The emergency team treated the injured worker.",
          pt: "A equipe de emergência tratou o trabalhador ferido.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-9",
      original:
        "O simulado de emergência foi realizado. / a contagem de pessoas / a resposta a derramamento",
      options: [
        {
          label: "simulado",
          replacement: "The emergency drill was conducted.",
          pt: "O simulado de emergência foi realizado.",
        },
        {
          label: "contagem",
          replacement: "The headcount was conducted.",
          pt: "A contagem de pessoas foi realizada.",
        },
        {
          label: "derramamento",
          replacement: "The spill response was conducted.",
          pt: "A resposta a derramamento foi realizada.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-10",
      original:
        "A rota de fuga estava desobstruída. / o ponto de encontro / a saída de emergência",
      options: [
        {
          label: "rota",
          replacement: "The evacuation route was clear.",
          pt: "A rota de fuga estava desobstruída.",
        },
        {
          label: "ponto",
          replacement: "The muster point was clear.",
          pt: "O ponto de encontro estava desobstruído.",
        },
        {
          label: "saída",
          replacement: "The emergency exit was clear.",
          pt: "A saída de emergência estava desobstruída.",
        },
      ],
      currentIndex: 0,
    },
  ];

  // ---------- USEFUL PHRASES ----------
  const phrasesSubstitution: SubstitutionExercise[] = [
    {
      key: "phrase-1",
      original: "Evacue a área imediatamente. / o prédio / a plataforma",
      options: [
        {
          label: "área",
          replacement: "Evacuate the area immediately.",
          pt: "Evacue a área imediatamente.",
        },
        {
          label: "prédio",
          replacement: "Evacuate the building immediately.",
          pt: "Evacue o prédio imediatamente.",
        },
        {
          label: "plataforma",
          replacement: "Evacuate the platform immediately.",
          pt: "Evacue a plataforma imediatamente.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-2",
      original:
        "Dirija-se ao ponto de encontro. / à área de montagem / à zona segura",
      options: [
        {
          label: "ponto de encontro",
          replacement: "Proceed to the muster point.",
          pt: "Dirija-se ao ponto de encontro.",
        },
        {
          label: "área de montagem",
          replacement: "Proceed to the assembly area.",
          pt: "Dirija-se à área de montagem.",
        },
        {
          label: "zona segura",
          replacement: "Proceed to the safe zone.",
          pt: "Dirija-se à zona segura.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-3",
      original:
        "Não use o elevador durante uma emergência. / as escadas / a saída de incêndio",
      options: [
        {
          label: "elevador",
          replacement: "Do not use the elevator during an emergency.",
          pt: "Não use o elevador durante uma emergência.",
        },
        {
          label: "escadas",
          replacement: "Do not use the stairs during an emergency.",
          pt: "Não use as escadas durante uma emergência.",
        },
        {
          label: "saída de incêndio",
          replacement: "Do not use the fire exit during an emergency.",
          pt: "Não use a saída de incêndio durante uma emergência.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-4",
      original:
        "Apresente-se à equipe de resposta a emergências. / ao oficial de segurança / à sala de controle",
      options: [
        {
          label: "equipe",
          replacement: "Report to the emergency response team.",
          pt: "Apresente-se à equipe de resposta a emergências.",
        },
        {
          label: "oficial",
          replacement: "Report to the safety officer.",
          pt: "Apresente-se ao oficial de segurança.",
        },
        {
          label: "sala",
          replacement: "Report to the control room.",
          pt: "Apresente-se à sala de controle.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-5",
      original:
        "Mantenha a calma e siga os procedimentos de emergência. / as instruções / a rota de fuga",
      options: [
        {
          label: "procedimentos",
          replacement: "Stay calm and follow the emergency procedures.",
          pt: "Mantenha a calma e siga os procedimentos de emergência.",
        },
        {
          label: "instruções",
          replacement: "Stay calm and follow the instructions.",
          pt: "Mantenha a calma e siga as instruções.",
        },
        {
          label: "rota",
          replacement: "Stay calm and follow the evacuation route.",
          pt: "Mantenha a calma e siga a rota de fuga.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-6",
      original:
        "Não reentre na área até que a contagem de pessoas esteja completa. / o simulado termine / o alarme pare",
      options: [
        {
          label: "contagem",
          replacement: "Do not re-enter the area until the headcount is complete.",
          pt: "Não reentre na área até que a contagem de pessoas esteja completa.",
        },
        {
          label: "simulado",
          replacement: "Do not re-enter the area until the drill is over.",
          pt: "Não reentre na área até que o simulado termine.",
        },
        {
          label: "alarme",
          replacement: "Do not re-enter the area until the alarm stops.",
          pt: "Não reentre na área até que o alarme pare.",
        },
      ],
      currentIndex: 0,
    },
  ];

  // ---------- GRAMMAR ----------
  const grammarSubstitution: SubstitutionExercise[] = [
    {
      key: "grammar-1",
      original: "Evacue a área imediatamente. / o prédio / a plataforma",
      options: [
        {
          label: "área",
          replacement: "Evacuate the area immediately.",
          pt: "Evacue a área imediatamente.",
        },
        {
          label: "prédio",
          replacement: "Evacuate the building immediately.",
          pt: "Evacue o prédio imediatamente.",
        },
        {
          label: "plataforma",
          replacement: "Evacuate the platform immediately.",
          pt: "Evacue a plataforma imediatamente.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-2",
      original: "Não use o elevador. / as escadas / a saída de incêndio",
      options: [
        {
          label: "elevador",
          replacement: "Do not use the elevator.",
          pt: "Não use o elevador.",
        },
        {
          label: "escadas",
          replacement: "Do not use the stairs.",
          pt: "Não use as escadas.",
        },
        {
          label: "saída de incêndio",
          replacement: "Do not use the fire exit.",
          pt: "Não use a saída de incêndio.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-3",
      original:
        "Os trabalhadores devem dirigir-se ao ponto de encontro. / à área de montagem / à zona segura",
      options: [
        {
          label: "ponto de encontro",
          replacement: "Workers must proceed to the muster point.",
          pt: "Os trabalhadores devem dirigir-se ao ponto de encontro.",
        },
        {
          label: "área de montagem",
          replacement: "Workers must proceed to the assembly area.",
          pt: "Os trabalhadores devem dirigir-se à área de montagem.",
        },
        {
          label: "zona segura",
          replacement: "Workers must proceed to the safe zone.",
          pt: "Os trabalhadores devem dirigir-se à zona segura.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-4",
      original:
        "Os trabalhadores não devem reentrar na área. / no prédio / na plataforma",
      options: [
        {
          label: "área",
          replacement: "Workers must not re-enter the area.",
          pt: "Os trabalhadores não devem reentrar na área.",
        },
        {
          label: "prédio",
          replacement: "Workers must not re-enter the building.",
          pt: "Os trabalhadores não devem reentrar no prédio.",
        },
        {
          label: "plataforma",
          replacement: "Workers must not re-enter the platform.",
          pt: "Os trabalhadores não devem reentrar na plataforma.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-5",
      original:
        "Primeiro, acione o alarme. Depois, evacue a área. / Depois, faça a contagem / Depois, isole a área",
      options: [
        {
          label: "contagem",
          replacement: "First, raise the alarm. Then, do the headcount.",
          pt: "Primeiro, acione o alarme. Depois, faça a contagem.",
        },
        {
          label: "evacuação",
          replacement: "First, raise the alarm. Then, evacuate the area.",
          pt: "Primeiro, acione o alarme. Depois, evacue a área.",
        },
        {
          label: "isolar",
          replacement: "First, raise the alarm. Then, secure the area.",
          pt: "Primeiro, acione o alarme. Depois, isole a área.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-6",
      original:
        "Depois disso, faça a contagem de pessoas. / isole a área / chame a equipe de emergência",
      options: [
        {
          label: "contagem",
          replacement: "After that, do the headcount.",
          pt: "Depois disso, faça a contagem de pessoas.",
        },
        {
          label: "isolar",
          replacement: "After that, secure the area.",
          pt: "Depois disso, isole a área.",
        },
        {
          label: "equipe",
          replacement: "After that, call the emergency team.",
          pt: "Depois disso, chame a equipe de emergência.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-7",
      original:
        "Finalmente, reporte ao supervisor. / ao oficial de segurança / à sala de controle",
      options: [
        {
          label: "supervisor",
          replacement: "Finally, report to the supervisor.",
          pt: "Finalmente, reporte ao supervisor.",
        },
        {
          label: "oficial",
          replacement: "Finally, report to the safety officer.",
          pt: "Finalmente, reporte ao oficial de segurança.",
        },
        {
          label: "sala",
          replacement: "Finally, report to the control room.",
          pt: "Finalmente, reporte à sala de controle.",
        },
      ],
      currentIndex: 0,
    },
  ];

  const allExercises = [
    ...verbsSubstitution,
    ...vocabSubstitution,
    ...phrasesSubstitution,
    ...grammarSubstitution,
  ];

  const getExerciseWithIndex = (key: string) => {
    const ex = allExercises.find((e) => e.key === key);
    if (!ex) return null;
    return { ...ex, currentIndex: getCurrentIndex(key) };
  };

  // ---------- USEFUL PHRASES DATA ----------
  const usefulPhrasesData = [
    {
      en: "The Safety Officer starts the emergency drill by sounding the alarm.",
      pt: "O Oficial de Segurança começa o simulado de emergência acionando o alarme.",
      green: ["Safety", "Officer", "emergency", "drill", "alarm"],
    },
    {
      en: "Workers must proceed to the muster point immediately.",
      pt: "Os trabalhadores devem dirigir-se ao ponto de encontro imediatamente.",
      green: ["must", "proceed", "muster point"],
    },
    {
      en: "Do not re-enter the area until the headcount is complete.",
      pt: "Não reentre na área até que a contagem de pessoas esteja completa.",
      green: ["Do not", "re-enter", "headcount"],
    },
    {
      en: "The emergency response team coordinates the rescue operation.",
      pt: "A equipe de resposta a emergências coordena a operação de resgate.",
      green: ["emergency", "response", "team", "rescue"],
    },
  ];

  // ---------- 3 CONVERSATIONS ----------
  const conversations = [
    {
      id: "conv-1",
      title: "Conversation 1 — Job Interview (Safety Officer Position)",
      subtitle: "Entrevista de emprego para a vaga de Oficial de Segurança",
      icon: "💼",
      lines: [
        {
          speaker: "Interviewer:",
          line: "Good morning. Can you tell me about your experience with emergency preparedness?",
          translation:
            "Bom dia. Você pode me falar sobre sua experiência com preparação para emergências?",
        },
        {
          speaker: "Candidate:",
          line: "Yes. I have five years of experience as a Safety Officer. I conduct emergency drills every month.",
          translation:
            "Sim. Tenho cinco anos de experiência como Oficial de Segurança. Conduzo simulados de emergência todo mês.",
        },
        {
          speaker: "Interviewer:",
          line: "What do you do first when an emergency happens?",
          translation:
            "O que você faz primeiro quando uma emergência acontece?",
        },
        {
          speaker: "Candidate:",
          line: "First, I raise the alarm. Then, I coordinate the evacuation to the muster point.",
          translation:
            "Primeiro, eu aciono o alarme. Depois, coordeno a evacuação para o ponto de encontro.",
        },
        {
          speaker: "Interviewer:",
          line: "How do you ensure the headcount is accurate?",
          translation:
            "Como você garante que a contagem de pessoas seja precisa?",
        },
        {
          speaker: "Candidate:",
          line: "I work with the emergency response team. We check each name against the daily roster. Workers must not re-enter the area until the headcount is complete.",
          translation:
            "Eu trabalho com a equipe de resposta a emergências. Conferimos cada nome com a lista diária. Os trabalhadores não devem reentrar na área até que a contagem esteja completa.",
        },
        {
          speaker: "Interviewer:",
          line: "Excellent. One last question: how do you handle an injured worker?",
          translation:
            "Excelente. Uma última pergunta: como você lida com um trabalhador ferido?",
        },
        {
          speaker: "Candidate:",
          line: "The first aider treats the injury immediately. Then we report the incident to the supervisor and the control room.",
          translation:
            "O socorrista trata o ferimento imediatamente. Depois, reportamos o incidente ao supervisor e à sala de controle.",
        },
        {
          speaker: "Interviewer:",
          line: "Very good. In an emergency, clear communication saves lives. You're a strong candidate.",
          translation:
            "Muito bom. Em uma emergência, a comunicação clara salva vidas. Você é um forte candidato.",
        },
      ],
    },
    {
      id: "conv-2",
      title: "Conversation 2 — Emergency Situation (Fire in the Warehouse)",
      subtitle: "Situação de emergência: incêndio no armazém",
      icon: "🔥",
      lines: [
        {
          speaker: "Worker A:",
          line: "There is smoke coming from the warehouse! We need to alert the emergency response team right now.",
          translation:
            "Tem fumaça saindo do armazém! Precisamos alertar a equipe de resposta a emergências agora mesmo.",
        },
        {
          speaker: "Worker B:",
          line: "I'm calling the control room. You sound the alarm and start the evacuation.",
          translation:
            "Estou ligando para a sala de controle. Você aciona o alarme e inicia a evacuação.",
        },
        {
          speaker: "Safety Officer:",
          line: "Attention, everyone. Evacuate the area immediately. Do not use the elevator. Proceed to the muster point.",
          translation:
            "Atenção, todos. Evacuem a área imediatamente. Não usem o elevador. Dirijam-se ao ponto de encontro.",
        },
        {
          speaker: "Worker A:",
          line: "There is an injured worker near the loading dock. The first aider is on the way.",
          translation:
            "Há um trabalhador ferido perto da doca de carregamento. O socorrista está a caminho.",
        },
        {
          speaker: "Safety Officer:",
          line: "Good. The emergency response team will secure the area and start the spill response. Nobody must re-enter until the alarm stops.",
          translation:
            "Bom. A equipe de resposta a emergências vai isolar a área e iniciar a resposta a derramamento. Ninguém deve reentrar até que o alarme pare.",
        },
        {
          speaker: "Worker B:",
          line: "The shutdown procedure is complete. The equipment is safe now.",
          translation:
            "O procedimento de parada de emergência está completo. O equipamento está seguro agora.",
        },
        {
          speaker: "Safety Officer:",
          line: "Excellent work. Let's do the headcount at the assembly area. Report any missing person to me.",
          translation:
            "Excelente trabalho. Vamos fazer a contagem de pessoas na área de montagem. Reportem qualquer pessoa desaparecida para mim.",
        },
        {
          speaker: "Worker A:",
          line: "Headcount is complete. Everyone is safe. The fire extinguisher was used to control the fire.",
          translation:
            "A contagem está completa. Todos estão seguros. O extintor de incêndio foi usado para controlar o fogo.",
        },
      ],
    },
    {
      id: "conv-3",
      title: "Conversation 3 — On-Board Communication (Radio / Offshore Platform)",
      subtitle: "Comunicação a bordo: rádio / plataforma offshore",
      icon: "📻",
      lines: [
        {
          speaker: "Control Room (Radio):",
          line: "Control room to all units. We have a gas leak on deck three. I repeat, gas leak on deck three. Over.",
          translation:
            "Sala de controle para todas as unidades. Temos um vazamento de gás no convés três. Repito, vazamento de gás no convés três. Câmbio.",
        },
        {
          speaker: "Deck Supervisor (Radio):",
          line: "Deck supervisor receiving. Copy that, control room. We are sounding the alarm now. Over.",
          translation:
            "Supervisor de convés recebendo. Entendido, sala de controle. Estamos acionando o alarme agora. Câmbio.",
        },
        {
          speaker: "Control Room (Radio):",
          line: "All personnel must proceed to the muster point on the main deck. Do not use the elevators. Over.",
          translation:
            "Todo o pessoal deve se dirigir ao ponto de encontro no convés principal. Não usem os elevadores. Câmbio.",
        },
        {
          speaker: "Deck Supervisor (Radio):",
          line: "Roger that. Evacuation route is clear. The emergency response team is securing the area. Over.",
          translation:
            "Entendido. A rota de fuga está desobstruída. A equipe de resposta a emergências está isolando a área. Câmbio.",
        },
        {
          speaker: "First Aider (Radio):",
          line: "First aider on standby at the assembly area. Two workers are being assisted. Over.",
          translation:
            "Socorrista de prontidão na área de montagem. Dois trabalhadores estão sendo auxiliados. Câmbio.",
        },
        {
          speaker: "Control Room (Radio):",
          line: "Copy, first aider. Begin the headcount and report every name. The shutdown procedure is in progress. Over.",
          translation:
            "Entendido, socorrista. Inicie a contagem de pessoas e reporte cada nome. O procedimento de parada de emergência está em andamento. Câmbio.",
        },
        {
          speaker: "Deck Supervisor (Radio):",
          line: "Headcount complete. All personnel accounted for. No injuries reported. Standing by for further instructions. Over.",
          translation:
            "Contagem completa. Todo o pessoal está localizado. Nenhum ferimento reportado. Aguardando mais instruções. Câmbio.",
        },
        {
          speaker: "Control Room (Radio):",
          line: "Excellent. The emergency drill is now over. Good communication, everyone. Control room out.",
          translation:
            "Excelente. O simulado de emergência terminou agora. Boa comunicação, pessoal. Sala de controle fora.",
        },
      ],
    },
  ];

  // ---------- MAKE IT YOURS ----------
  const makeItYours = [
    {
      en: "The emergency drill was conducted successfully.",
      pt: "O simulado de emergência foi realizado com sucesso.",
    },
    {
      en: "All workers proceeded to the muster point.",
      pt: "Todos os trabalhadores dirigiram-se ao ponto de encontro.",
    },
    {
      en: "The headcount was completed in five minutes.",
      pt: "A contagem de pessoas foi concluída em cinco minutos.",
    },
    {
      en: "The first aider treated the injured worker.",
      pt: "O socorrista tratou o trabalhador ferido.",
    },
    {
      en: "The emergency response team coordinated the rescue.",
      pt: "A equipe de resposta a emergências coordenou o resgate.",
    },
    {
      en: "Do not re-enter the area until the alarm stops.",
      pt: "Não reentre na área até que o alarme pare.",
    },
    {
      en: "The fire extinguisher was inspected last week.",
      pt: "O extintor de incêndio foi inspecionado na semana passada.",
    },
    {
      en: "The spill response team secured the area.",
      pt: "A equipe de resposta a derramamento isolou a área.",
    },
    {
      en: "Everyone must attend the emergency drills.",
      pt: "Todos devem participar dos simulados de emergência.",
    },
    {
      en: "The shutdown procedure was followed correctly.",
      pt: "O procedimento de parada de emergência foi seguido corretamente.",
    },
  ];

  return (
    <div
      className="min-h-screen rounded-2xl py-16 px-6 bg-fixed"
      style={{
        backgroundImage: `url("${bgImage}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="max-w-5xl mx-auto bg-[#f0faf5] bg-opacity-95 rounded-[40px] p-10 shadow-lg">
        {/* HEADER */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-[#0c4a6e] mb-6">
            🚨 Lesson 12 — Emergency Preparedness & Response
          </h1>
          <SpeakSentence
            text="Learn how a Safety Officer prepares for and responds to emergencies. Master emergency vocabulary, imperatives, and must/must not for safety instructions."
            className="text-xl text-gray-700 max-w-3xl mx-auto mb-8"
          >
            📚 Learn how a Safety Officer prepares for and responds to
            emergencies. Master emergency vocabulary, imperatives, and
            must/must not for safety instructions.
          </SpeakSentence>
          <div className="w-64 h-64 mx-auto">
            <img
              src={mainImage}
              alt="Emergency Preparedness and Response"
              onClick={() => setIsMainImageModalOpen(true)}
              className="w-full h-full object-cover rounded-2xl shadow-md cursor-pointer"
            />
          </div>
          <p className="text-sm text-gray-500 mt-4 italic">
            💡 Clique em qualquer texto em inglês para ouvir a pronúncia com voz
            feminina nativa.
          </p>
        </div>

        {/* ===================== SECTION 1 – VERBS ===================== */}
        <div className="bg-white border-2 border-green-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">
                🔹 VERBS - Emergency Response Actions
              </h2>
              <PencilIcon onClick={() => openNoteModal("Verbs")} />
            </div>
            <button
              onClick={() => toggleDrill("verbs")}
              className="inline-block rounded-full bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-3 text-sm transition-all duration-300 hover:from-emerald-600 hover:to-emerald-800"
            >
              {openDrills.verbs ? "Hide Exercise" : "Show Exercise"}
            </button>
          </div>
          <div className="p-8">
            <SpeakSentence
              text="Click on the verbs to hear the pronunciation and practice their forms"
              className="text-md text-gray-600 mb-4 italic"
            >
              🎧 Click on the verbs to hear the pronunciation and practice their
              forms
            </SpeakSentence>
            <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6">
              <li>
                <SpeakText text="to evacuate" className="text-green-600 font-bold">
                  to evacuate
                </SpeakText>{" "}
                = evacuar 🚪
              </li>
              <li>
                <SpeakText text="to alert" className="text-green-600 font-bold">
                  to alert
                </SpeakText>{" "}
                = alertar 🚨
              </li>
              <li>
                <SpeakText text="to assist" className="text-green-600 font-bold">
                  to assist
                </SpeakText>{" "}
                = auxiliar 🤝
              </li>
              <li>
                <SpeakText text="to coordinate" className="text-green-600 font-bold">
                  to coordinate
                </SpeakText>{" "}
                = coordenar 🎯
              </li>
              <li>
                <SpeakText text="to secure" className="text-green-600 font-bold">
                  to secure
                </SpeakText>{" "}
                = isolar / garantir segurança 🔒
              </li>
              <li>
                <SpeakText text="to rescue" className="text-green-600 font-bold">
                  to rescue
                </SpeakText>{" "}
                = resgatar 🦸
              </li>
              <li>
                <SpeakText text="to respond" className="text-green-600 font-bold">
                  to respond
                </SpeakText>{" "}
                = responder 🚨
              </li>
              <li>
                <SpeakText text="to report" className="text-green-600 font-bold">
                  to report
                </SpeakText>{" "}
                = comunicar 📋
              </li>
            </ul>
            {openDrills.verbs && (
              <div
                className="mt-4 bg-green-50 rounded-2xl p-6 space-y-4"
                style={{ animation: "fadeIn 0.3s ease-out" }}
              >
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

        {/* ===================== SECTION 2 – VOCABULARY ===================== */}
        <div className="bg-white border-2 border-green-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 Emergency Vocabulary</h2>
              <PencilIcon onClick={() => openNoteModal("Emergency Vocabulary")} />
            </div>
            <button
              onClick={() => toggleDrill("vocabulary")}
              className="inline-block rounded-full bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-3 text-sm transition-all duration-300 hover:from-emerald-600 hover:to-emerald-800"
            >
              {openDrills.vocabulary ? "Hide Exercise" : "Show Exercise"}
            </button>
          </div>
          <div className="p-8">
            <SpeakSentence
              text="Click on each word to hear its correct pronunciation"
              className="text-md text-gray-600 mb-4 italic"
            >
              🎧 Click on each word to hear its correct pronunciation
            </SpeakSentence>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {[
                { en: "emergency evacuation", pt: "evacuação de emergência 🚪" },
                { en: "alarm", pt: "alarme 🚨" },
                { en: "muster point", pt: "ponto de encontro 📍" },
                { en: "headcount", pt: "contagem de pessoas 👥" },
                { en: "evacuation route", pt: "rota de fuga 🛣️" },
                {
                  en: "emergency response team",
                  pt: "equipe de resposta a emergências 🚒",
                },
                { en: "first aider", pt: "socorrista 🩹" },
                { en: "spill response", pt: "resposta a derramamento 🛢️" },
                { en: "rescue", pt: "resgate 🦸" },
                { en: "shutdown", pt: "parada de emergência ⏹️" },
                { en: "fire extinguisher", pt: "extintor de incêndio 🧯" },
                { en: "first aid", pt: "primeiros socorros 🩺" },
                { en: "emergency drill", pt: "simulado de emergência 🚨" },
                { en: "emergency exit", pt: "saída de emergência 🚪" },
                { en: "assembly area", pt: "área de montagem 🏟️" },
              ].map((word, idx) => (
                <div
                  key={idx}
                  className="bg-green-50 p-3 rounded-lg border border-green-200"
                >
                  <SpeakText
                    text={word.en}
                    className="text-green-600 font-bold cursor-pointer text-left w-full block"
                  >
                    {word.en}
                  </SpeakText>
                  <div className="text-gray-600 text-sm mt-1">{word.pt}</div>
                </div>
              ))}
            </div>
            {openDrills.vocabulary && (
              <div
                className="mt-4 bg-green-50 rounded-2xl p-6 space-y-4"
                style={{ animation: "fadeIn 0.3s ease-out" }}
              >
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

        {/* ===================== SECTION 3 – USEFUL PHRASES ===================== */}
        <div className="bg-white border-2 border-green-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 Speak Like a Native</h2>
              <PencilIcon onClick={() => openNoteModal("Useful Phrases")} />
            </div>
            <button
              onClick={() => toggleDrill("usefulPhrases")}
              className="inline-block rounded-full bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-3 text-sm transition-all duration-300 hover:from-emerald-600 hover:to-emerald-800"
            >
              {openDrills.usefulPhrases ? "Hide Exercise" : "Show Exercise"}
            </button>
          </div>
          <div className="p-8">
            <SpeakSentence
              text="Practice professional emergency communication"
              className="text-md text-gray-600 mb-4 italic"
            >
              💬 Practice professional emergency communication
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
              <div
                className="mt-4 bg-green-50 rounded-2xl p-6 space-y-4"
                style={{ animation: "fadeIn 0.3s ease-out" }}
              >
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
              <h2 className="text-2xl font-bold">
                🔹 GRAMMAR - Imperatives, Must & Sequence
              </h2>
              <PencilIcon onClick={() => openNoteModal("Grammar")} />
            </div>
            <button
              onClick={() => toggleDrill("grammar")}
              className="inline-block rounded-full bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-3 text-sm transition-all duration-300 hover:from-emerald-600 hover:to-emerald-800"
            >
              {openDrills.grammar ? "Hide Exercise" : "Show Exercise"}
            </button>
          </div>
          <div className="p-8">
            <SpeakSentence
              text="Learn imperatives for emergency instructions, must/must not for obligation, and sequence words for procedures"
              className="text-md text-gray-600 mb-4 italic"
            >
              📚 Learn imperatives for emergency instructions, must/must not for
              obligation, and sequence words for procedures
            </SpeakSentence>

            <div
              className="mb-6 cursor-pointer"
              onClick={() => setIsImageModalOpen(true)}
            >
              <img
                src={bgImage}
                alt="Grammar illustration – Imperatives & Must"
                className="w-full h-auto object-contain rounded-2xl shadow-md hover:shadow-xl transition-shadow"
              />
              <p className="text-center text-sm text-gray-500 mt-2">
                👆 Clique na imagem para ampliar
              </p>
            </div>

            <div className="bg-green-50 p-4 rounded-[20px] text-gray-800 space-y-3 mb-6">
              <div className="p-3 bg-white rounded-lg">
                <p className="text-green-600 font-bold">Imperatives</p>
                <SpeakSentence
                  text="Evacuate the area immediately. Do not use the elevator."
                  className="text-green-700 font-medium"
                >
                  Evacuate the area immediately. Do not use the elevator.
                </SpeakSentence>
                <div className="text-gray-600 text-sm mt-1">
                  🇧🇷 Evacue a área imediatamente. Não use o elevador.
                </div>
              </div>
              <div className="p-3 bg-white rounded-lg">
                <p className="text-green-600 font-bold">Must / Must not</p>
                <SpeakSentence
                  text="Workers must proceed to the muster point. Workers must not re-enter the area."
                  className="text-green-700 font-medium"
                >
                  Workers must proceed to the muster point. Workers must not
                  re-enter the area.
                </SpeakSentence>
                <div className="text-gray-600 text-sm mt-1">
                  🇧🇷 Os trabalhadores devem dirigir-se ao ponto de encontro. Os
                  trabalhadores não devem reentrar na área.
                </div>
              </div>
              <div className="p-3 bg-white rounded-lg">
                <p className="text-green-600 font-bold">Sequence</p>
                <SpeakSentence
                  text="First, raise the alarm. Then, evacuate the area. After that, do the headcount. Finally, report to the supervisor."
                  className="text-green-700 font-medium"
                >
                  First, raise the alarm. Then, evacuate the area. After that,
                  do the headcount. Finally, report to the supervisor.
                </SpeakSentence>
                <div className="text-gray-600 text-sm mt-1">
                  🇧🇷 Primeiro, acione o alarme. Depois, evacue a área. Depois
                  disso, faça a contagem de pessoas. Finalmente, reporte ao
                  supervisor.
                </div>
              </div>
            </div>
            {openDrills.grammar && (
              <div
                className="mt-4 bg-green-50 rounded-2xl p-6 space-y-4"
                style={{ animation: "fadeIn 0.3s ease-out" }}
              >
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

        {/* ===================== SECTION 5 – 3 CONVERSATIONS ===================== */}
        <div className="bg-white border-2 border-green-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">
                🔹 3 Conversations — Emergency Scenarios
              </h2>
              <PencilIcon onClick={() => openNoteModal("Conversations")} />
            </div>
            <button
              onClick={() => toggleDrill("conversations")}
              className="inline-block rounded-full bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-3 text-sm transition-all duration-300 hover:from-emerald-600 hover:to-emerald-800"
            >
              {openDrills.conversations ? "Hide Translation" : "Show Translation"}
            </button>
          </div>
          <div className="p-8">
            <SpeakSentence
              text="Practice three real emergency scenarios: a job interview, an emergency situation, and on-board communication"
              className="text-md text-gray-600 mb-6 italic"
            >
              💬 Practice three real emergency scenarios: a job interview, an
              emergency situation, and on-board communication
            </SpeakSentence>

            <div className="space-y-8">
              {conversations.map((conv) => (
                <div
                  key={conv.id}
                  className="bg-green-50 rounded-2xl p-6 border border-green-200"
                >
                  <div className="mb-4 border-b border-green-200 pb-3">
                    <h3 className="text-lg font-bold text-green-800 flex items-center gap-2">
                      <span className="text-2xl">{conv.icon}</span>
                      {conv.title}
                    </h3>
                    <p className="text-sm text-gray-500 italic mt-1">
                      {conv.subtitle}
                    </p>
                  </div>
                  <div className="space-y-3">
                    {conv.lines.map((line, idx) => (
                      <div
                        key={idx}
                        className={`p-3 rounded-xl ${
                          line.speaker.includes("Officer") ||
                          line.speaker.includes("Safety")
                            ? "bg-green-100 border-l-4 border-green-500"
                            : line.speaker.includes("Interviewer") ||
                              line.speaker.includes("Control")
                            ? "bg-emerald-100 border-l-4 border-emerald-500"
                            : line.speaker.includes("Candidate") ||
                              line.speaker.includes("Supervisor")
                            ? "bg-teal-50 border-l-4 border-teal-400"
                            : "bg-blue-50 border-l-4 border-blue-400"
                        }`}
                      >
                        <p className="font-bold text-gray-800 mb-1 text-sm">
                          {line.speaker}
                        </p>
                        <SpeakSentence
                          text={line.line}
                          className="text-gray-700 font-medium"
                        >
                          {line.line}
                        </SpeakSentence>
                        {openDrills.conversations && (
                          <p className="text-sm text-gray-600 mt-2 italic border-t border-gray-200 pt-2">
                            🇧🇷 {line.translation}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ===================== SECTION 6 – MAKE IT YOURS ===================== */}
        <div className="bg-white border-2 border-green-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 Make it yours!</h2>
              <PencilIcon onClick={() => openNoteModal("Make it yours!")} />
            </div>
            <div className="flex items-center gap-3">
              <div className="text-sm text-green-100">
                Practice real-life situations
              </div>
              <button
                onClick={() => setShowMakeItYoursPt((prev) => !prev)}
                className="px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-medium transition-colors flex items-center gap-1"
              >
                {showMakeItYoursPt ? (
                  <>
                    <EyeOff size={12} /> Ocultar PT
                  </>
                ) : (
                  <>
                    <Eye size={12} /> Mostrar PT
                  </>
                )}
              </button>
            </div>
          </div>
          <div className="p-8">
            <div className="bg-green-50 rounded-[20px] p-6">
              <div className="space-y-4">
                {makeItYours.map((s, idx) => (
                  <div key={idx} className="group">
                    <div className="flex items-start">
                      <SpeakSentence
                        text={s.en}
                        className="text-base font-medium"
                      >
                        {idx + 1}. {s.en}
                      </SpeakSentence>
                    </div>
                    {showMakeItYoursPt && (
                      <p className="text-sm text-gray-600 mt-0.5 ml-6">
                        🇧🇷 {s.pt}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ===================== SECTION 7 – WRAP UP ===================== */}
        <div className="bg-white border-2 border-green-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 px-8">
            <h2 className="text-3xl font-bold">
              🔹 WRAP UP - Emergency Essentials
            </h2>
            <SpeakSentence
              text="Essential phrases for emergency preparedness and response"
              className="mt-2 text-green-100 italic"
            >
              📝 Essential phrases for emergency preparedness and response
            </SpeakSentence>
          </div>
          <div className="flex flex-col md:flex-row">
            <div className="bg-green-900 text-white flex-1 p-6 space-y-4 text-lg">
              <h3 className="font-bold text-lg mb-4 text-yellow-300">
                KEY EXPRESSIONS
              </h3>
              {[
                {
                  en: "Evacuate the area immediately.",
                  pt: "Evacue a área imediatamente. 🚪",
                },
                {
                  en: "Proceed to the muster point.",
                  pt: "Dirija-se ao ponto de encontro. 📍",
                },
                {
                  en: "Do not use the elevator.",
                  pt: "Não use o elevador. 🚫",
                },
                {
                  en: "Workers must proceed to the muster point.",
                  pt: "Os trabalhadores devem dirigir-se ao ponto de encontro. 🚨",
                },
                {
                  en: "Do not re-enter the area until the headcount is complete.",
                  pt: "Não reentre na área até que a contagem esteja completa. 👥",
                },
                {
                  en: "First, raise the alarm. Then, evacuate.",
                  pt: "Primeiro, acione o alarme. Depois, evacue. 🔔",
                },
              ].map((item, idx) => (
                <div key={idx}>
                  <div className="flex items-center mb-1">
                    <SpeakSentence
                      text={item.en}
                      className="text-green-200 hover:text-white"
                    >
                      • {item.en}
                    </SpeakSentence>
                  </div>
                  <p className="text-green-200 text-sm">{item.pt}</p>
                </div>
              ))}
            </div>
            <div className="bg-green-800 text-white flex-1 p-6 space-y-4 text-lg">
              <div className="space-y-6">
                <div>
                  <h4 className="font-bold text-yellow-300 text-lg mb-3">
                    💡 TIPS
                  </h4>
                  <ul className="list-disc pl-5 space-y-2 text-green-200">
                    <li>
                      Use <strong className="text-white">Imperatives</strong>{" "}
                      for direct emergency instructions:{" "}
                      <em>Evacuate! Do not enter!</em>
                    </li>
                    <li>
                      Use <strong className="text-white">must / must not</strong>{" "}
                      for strong obligation:{" "}
                      <em>Workers must wear PPE.</em>
                    </li>
                    <li>
                      Use{" "}
                      <strong className="text-white">
                        First, Then, After that, Finally
                      </strong>{" "}
                      to describe emergency procedures in order.
                    </li>
                    <li>
                      Always mention{" "}
                      <strong className="text-white">
                        muster point, headcount, emergency response team
                      </strong>{" "}
                      in emergency conversations.
                    </li>
                  </ul>
                </div>
                <div className="pt-4 border-t border-green-700">
                  <h4 className="font-bold text-yellow-300 text-lg mb-3">
                    📌 REMEMBER
                  </h4>
                  <p className="text-green-200">
                    "In an emergency, clear communication saves lives." Every
                    worker must know the evacuation route and the muster point.
                  </p>
                </div>
                <div className="pt-4 border-t border-green-700">
                  <p className="text-green-200 text-sm italic">
                    🌟 <strong>Substitute the words in green</strong> to create
                    new sentences and practice fluency.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===================== NAVIGATION ===================== */}
        <div className="flex justify-center gap-4 mt-8">
          <button
            onClick={() => router.push("/cursos/lesson11")}
            className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-8 rounded-full transition-colors"
          >
            &larr; Previous Lesson (11)
          </button>
          <button
            onClick={() => router.push("/cursos/lesson13")}
            className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-8 rounded-full transition-colors"
          >
            Next Lesson (13) &rarr;
          </button>
        </div>
      </div>

      {/* LIGHTBOX – MAIN IMAGE */}
      {isMainImageModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
          onClick={() => setIsMainImageModalOpen(false)}
          style={{ animation: "fadeIn 0.3s ease-out" }}
        >
          <div className="relative max-w-5xl max-h-full p-4">
            <img
              src={mainImage}
              alt="Emergency Preparedness"
              className="max-w-full max-h-screen object-contain rounded-lg shadow-2xl"
            />
            <button
              onClick={() => setIsMainImageModalOpen(false)}
              className="absolute top-4 right-6 text-white text-4xl font-bold hover:text-gray-300 transition-colors"
              aria-label="Fechar imagem"
            >
              &times;
            </button>
          </div>
        </div>
      )}

      {/* LIGHTBOX – GRAMMAR IMAGE */}
      {isImageModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
          onClick={() => setIsImageModalOpen(false)}
          style={{ animation: "fadeIn 0.3s ease-out" }}
        >
          <div className="relative max-w-5xl max-h-full p-4">
            <img
              src={bgImage}
              alt="Emergency Grammar"
              className="max-w-full max-h-screen object-contain rounded-lg shadow-2xl"
            />
            <button
              onClick={() => setIsImageModalOpen(false)}
              className="absolute top-4 right-6 text-white text-4xl font-bold hover:text-gray-300 transition-colors"
              aria-label="Fechar imagem"
            >
              &times;
            </button>
          </div>
        </div>
      )}

      <NoteModal
        isOpen={noteModal.isOpen}
        onClose={() => setNoteModal((prev) => ({ ...prev, isOpen: false }))}
        sectionTitle={noteModal.sectionTitle}
        initialNote={noteModal.noteContent}
        onSave={saveNote}
      />

      <style jsx global>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}