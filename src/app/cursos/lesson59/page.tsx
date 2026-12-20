"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Volume2, Eye, EyeOff, X, ExternalLink, Maximize2, Edit2, Check } from "lucide-react";

type SectionKey =
  | "verbs"
  | "vocabulary"
  | "speakLikeNative"
  | "grammar"
  | "makeItYours"
  | "wrapUp";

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
}

const sanitizeForSpeech = (text: string): string => {
  if (!text) return "";
  return text
    .replace(/[\p{Extended_Pictographic}]/gu, "")
    .replace(/[\u{FE0F}\u{200D}\u{20E3}]/gu, "")
    .replace(/[·—]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

const speakEnglish = (text: string, rate = 0.9) => {
  if (!text || typeof window === "undefined") return;
  const cleanText = sanitizeForSpeech(text);
  if (!cleanText) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(cleanText);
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
        voice.name === "Samantha"),
  );
  const americanVoices = voices.filter(
    (voice) => voice.lang === "en-US" || voice.lang.startsWith("en-US"),
  );
  if (americanFemaleVoices.length > 0) utterance.voice = americanFemaleVoices[0];
  else if (americanVoices.length > 0) utterance.voice = americanVoices[0];
  window.speechSynthesis.speak(utterance);
};

const SpeakText = ({ text, children, className = "" }: SpeakTextProps) => {
  const speak = () => speakEnglish(text, 0.9);

  return (
    <button
      onClick={speak}
      className={`inline-flex items-center gap-1 cursor-pointer hover:bg-yellow-100 px-2 py-1 rounded transition-colors group ${className}`}
      title="Click to hear American pronunciation"
    >
      {children || text}
      <Volume2
        size={14}
        className="opacity-40 group-hover:opacity-100 transition-opacity text-blue-500"
      />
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
      className={`group cursor-pointer hover:bg-yellow-50 px-1 rounded transition-colors text-left w-full ${className}`}
    >
      {children || text}
      <Volume2
        size={12}
        className="inline ml-1 opacity-0 group-hover:opacity-100 transition-opacity text-green-500"
      />
    </button>
  );
};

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
}: {
  exercise: SubstitutionExercise;
  onOptionClick: (key: string, index: number) => void;
}) {
  const [showEnglish, setShowEnglish] = useState(true);

  const isObjectOption = (
    opt: OptionType,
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

  const toggleVisibility = () => setShowEnglish((prev) => !prev);

  const getOptionLabel = (opt: OptionType): string =>
    isObjectOption(opt) ? opt.label : String(opt);
  const getOptionReplacement = (opt: OptionType): string =>
    isObjectOption(opt) ? opt.replacement : String(opt);

  return (
    <div className="bg-white p-4 rounded-lg border border-blue-200">
      <div className="flex items-start justify-between mb-2">
        <p className="text-blue-600 font-medium block">{exercise.original}</p>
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
        <div className="mb-3 p-3 bg-blue-50 rounded-md">
          <div className="flex flex-col gap-1">
            <div className="flex items-start gap-2">
              <span className="text-blue-700 font-medium flex-shrink-0">
                🇺🇸
              </span>
              <SpeakSentence
                text={currentSentence}
                className="text-blue-700 font-medium"
              >
                {currentSentence}
              </SpeakSentence>
            </div>
            {currentPt && (
              <>
                <div className="border-t border-blue-200 my-1"></div>
                <div className="flex items-start gap-2">
                  <span className="text-gray-600 text-sm flex-shrink-0">
                    🇧🇷
                  </span>
                  <p className="text-sm text-gray-600">{currentPt}</p>
                </div>
              </>
            )}
          </div>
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
                ? "bg-blue-500 text-white"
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
// REAL LIFE – INLINE SENTENCE PRACTICE (NA MESMA PÁGINA)
// ============================================
interface RealLifeItem {
  id: number;
  prefix: string;
  bluePart: string;
  suffix: string;
  pt: string;
  suggestions: { label: string; replacement: string; pt: string }[];
}

function RealLifeSentenceInline({ item }: { item: RealLifeItem }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState<number>(0);
  const [studentSentence, setStudentSentence] = useState<string>("");
  const [isSaved, setIsSaved] = useState<boolean>(false);

  const activeSuggestion = item.suggestions[selectedSuggestion];
  const fullOriginal = `${item.prefix}${item.bluePart}${item.suffix}`;
  const previewSentence = studentSentence.trim()
    ? studentSentence
    : `${item.prefix}${activeSuggestion.replacement}${item.suffix}`;

  const handleSelectSuggestion = (idx: number) => {
    setSelectedSuggestion(idx);
    setStudentSentence("");
    setIsSaved(false);
    const sug = item.suggestions[idx];
    speakEnglish(`${item.prefix}${sug.replacement}${item.suffix}`, 0.88);
  };

  const handleSaveStudentSentence = () => {
    if (!studentSentence.trim()) return;
    setIsSaved(true);
    speakEnglish(studentSentence, 0.88);
  };

  return (
    <div
      className={`bg-white rounded-2xl border transition-all ${
        isOpen
          ? "border-blue-500 shadow-lg ring-2 ring-blue-200"
          : "border-blue-200 shadow-sm hover:border-blue-300"
      }`}
    >
      {/* Linha principal da frase */}
      <div className="p-4 flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="text-base font-medium text-gray-800 leading-relaxed">
            <span>{item.id}. </span>
            <SpeakSentence text={fullOriginal} className="inline">
              <span>{item.prefix}</span>
              <span className="text-blue-600 font-bold bg-blue-50 px-1.5 py-0.5 rounded">
                {item.bluePart}
              </span>
              <span>{item.suffix}</span>
            </SpeakSentence>
          </div>
          <p className="text-sm text-gray-500 mt-1 ml-5">{item.pt}</p>
        </div>

        <button
          onClick={() => {
            setIsOpen((prev) => !prev);
            setIsSaved(false);
          }}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all flex-shrink-0 ${
            isOpen
              ? "bg-purple-600 text-white shadow-md"
              : "bg-blue-100 text-blue-700 hover:bg-blue-200"
          }`}
        >
          <Edit2 size={13} />
          {isOpen ? "Fechar" : "Praticar frase"}
        </button>
      </div>

      {/* Área aberta na mesma página */}
      {isOpen && (
        <div
          className="border-t-2 border-blue-200 bg-blue-50/70 p-4 rounded-b-2xl space-y-3"
          style={{ animation: "fadeIn 0.25s ease-out" }}
        >
          {/* Frase original destacada */}
          <div className="bg-white p-3.5 rounded-xl border border-blue-300 shadow-sm">
            <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider block mb-1">
              Frase em destaque:
            </span>
            <p className="text-lg text-gray-800 leading-relaxed">
              {item.prefix}
              <span className="text-blue-600 font-bold bg-blue-100 px-2 py-0.5 rounded underline decoration-blue-400 decoration-2">
                {item.bluePart}
              </span>
              {item.suffix}
            </p>
          </div>

          {/* Opções rápidas de substituição */}
          <div>
            <span className="text-xs font-semibold text-gray-600 block mb-1.5">
              Escolha uma opção para substituir a parte em azul (ou escreva abaixo):
            </span>
            <div className="flex flex-wrap gap-2">
              {item.suggestions.map((sug, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectSuggestion(idx)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                    selectedSuggestion === idx && !studentSentence.trim()
                      ? "bg-blue-600 text-white shadow"
                      : "bg-white text-blue-700 border border-blue-300 hover:bg-blue-100"
                  }`}
                >
                  {sug.label}
                </button>
              ))}
            </div>
          </div>

          {/* Campo para o aluno escrever a frase modificada */}
          <div>
            <label className="text-xs font-semibold text-gray-700 block mb-1">
              Escreva sua frase abaixo modificando a parte em azul:
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={studentSentence}
                onChange={(e) => {
                  setStudentSentence(e.target.value);
                  setIsSaved(false);
                }}
                placeholder={`Ex: ${item.prefix}${activeSuggestion.replacement}${item.suffix}`}
                className="flex-1 p-2.5 text-sm bg-white border border-blue-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-800"
              />
              <button
                onClick={handleSaveStudentSentence}
                disabled={!studentSentence.trim()}
                className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 transition ${
                  studentSentence.trim()
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                }`}
              >
                <Check size={16} />
                Ouvir / Salvar
              </button>
            </div>
          </div>

          {/* Prévia da frase do aluno */}
          <div className="bg-white p-3.5 rounded-xl border-2 border-dashed border-blue-300">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-bold text-blue-600 uppercase">
                {studentSentence.trim()
                  ? "Sua frase modificada:"
                  : "Sugestão selecionada:"}
              </span>
              <button
                onClick={() => speakEnglish(previewSentence, 0.88)}
                className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 font-semibold"
              >
                <Volume2 size={14} /> Ouvir
              </button>
            </div>

            <p className="text-base font-semibold text-gray-800">
              {studentSentence.trim() ? (
                studentSentence
              ) : (
                <>
                  {item.prefix}
                  <span className="text-blue-600 font-bold bg-blue-50 px-1.5 py-0.5 rounded">
                    {activeSuggestion.replacement}
                  </span>
                  {item.suffix}
                </>
              )}
            </p>

            {!studentSentence.trim() && (
              <p className="text-xs text-gray-500 mt-1">
                {activeSuggestion.pt}
              </p>
            )}

            {isSaved && (
              <p className="text-xs text-green-700 font-semibold mt-2">
                ✓ Frase praticada com sucesso!
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================
// NOTE MODAL
// ============================================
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
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100]"
      style={{ animation: "fadeIn 0.3s ease-out" }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-6">
          <h3 className="text-xl font-bold">📝 Anotações - {sectionTitle}</h3>
          <p className="text-sm text-blue-100 mt-1">
            Escreva suas observações, dúvidas ou traduções
          </p>
        </div>

        <div className="p-6">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Escreva aqui suas anotações..."
            className="w-full h-64 p-4 border border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none text-gray-800"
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
            className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full hover:from-purple-600 hover:to-purple-800 transition-all duration-300"
          >
            Salvar Anotação
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================
// PENCIL ICON
// ============================================
function PencilIcon({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="ml-3 text-gray-300 hover:text-white transition-colors focus:outline-none"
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
// MAIN COMPONENT – LESSON 59
// ============================================
export default function Lesson59HobbiesAndTraveling() {
  const router = useRouter();
  const [openDrills, setOpenDrills] = useState({
    verbs: false,
    vocabulary: false,
    speakLikeNative: false,
    grammar: false,
    makeItYours: false,
    wrapUp: false,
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
  const [isGrammarImgModalOpen, setIsGrammarImgModalOpen] = useState(false);

  const toggleDrill = (section: SectionKey) => {
    setOpenDrills({
      ...openDrills,
      [section]: !openDrills[section],
    });
  };

  const openNoteModal = (sectionTitle: string) => {
    setNoteModal({
      isOpen: true,
      sectionTitle,
      noteContent: savedNotes[sectionTitle] || "",
    });
  };

  const saveNote = (note: string) => {
    setSavedNotes((prev) => ({
      ...prev,
      [noteModal.sectionTitle]: note,
    }));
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

  // Links das Imagens
  const backgroundImage =
    "https://raw.githubusercontent.com/Sullivan-code/english-audios/main/batch10-background.png";
  const mainImage =
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80";

  const talkImage =
    "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80";
  const watchImage =
    "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80";
  const opinionImage =
    "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80";

  const grammarCustomImage =
    "https://raw.githubusercontent.com/Sullivan-code/english-audios/main/l55-grammar-img.png";

  // ========== LESSON 59 DATA ==========

  // Verbs (Infinitive, Present, Past) - Image 1
  const verbs = [
    {
      label: "to arrive / arrive(s) / arrived",
      forms: [
        {
          en: "to arrive",
          pt: "chegar",
          tense: "Infinitive",
        },
        {
          en: "arrive / arrives",
          pt: "chego, chega, chegamos, chegam",
          tense: "Present",
        },
        {
          en: "arrived",
          pt: "chegou, chegaram",
          tense: "Past",
        },
      ],
    },
    {
      label: "to leave / leave(s) / left",
      forms: [
        {
          en: "to leave",
          pt: "deixar, partir, sair",
          tense: "Infinitive",
        },
        {
          en: "leave / leaves",
          pt: "saio, sai, saímos, saem",
          tense: "Present",
        },
        {
          en: "left",
          pt: "saiu, partiu, deixou",
          tense: "Past",
        },
      ],
    },
  ];

  // New Words - Image 1 / 3
  const newWords = [
    { english: "guest", portuguese: "hóspede" },
    { english: "foreigner", portuguese: "estrangeiro(a)" },
    { english: "nationality", portuguese: "nacionalidade" },
    { english: "ride", portuguese: "carona" },
    { english: "hostel", portuguese: "albergue" },
    { english: "hotel", portuguese: "hotel" },
    { english: "lobby", portuguese: "saguão" },
    { english: "room service", portuguese: "serviço de quarto" },
    { english: "fitness center", portuguese: "sala de ginástica" },
    { english: "cable TV", portuguese: "TV a cabo" },
    { english: "swimming pool", portuguese: "piscina" },
    { english: "parking lot", portuguese: "estacionamento" },
    { english: "nice", portuguese: "bom, legal" },
    { english: "free", portuguese: "de graça, gratuito, grátis" },
    { english: "cozy", portuguese: "aconchegante" },
    { english: "clean", portuguese: "limpo(a)" },
    { english: "how", portuguese: "como" },
  ];

  // Grammar Examples - Image 7
  const grammarExamples = [
    {
      english: "There is a big swimming pool in the hotel.",
      portuguese: "Tem uma piscina grande no hotel.",
    },
    {
      english: "I'm sure there is cable TV in our room.",
      portuguese: "Eu tenho certeza que tem TV a cabo no nosso quarto.",
    },
    {
      english: "There is a cab waiting for you.",
      portuguese: "Tem um táxi esperando por você.",
    },
    {
      english: "There are usually a lot of young people in hostels.",
      portuguese: "Geralmente, há muitos jovens em albergues.",
    },
    {
      english: "There are a lot of tourists in the city this weekend.",
      portuguese: "Há muitos turistas na cidade neste fim de semana.",
    },
  ];

  // ========== VERBS SUBSTITUTION (Image 2 & 4 – Present + Past / A2+ B1 extensions) ==========
  const verbsSubstitution: SubstitutionExercise[] = [
    {
      key: "verb-1",
      original: "I arrive home at 6:00 p.m. / We arrived at the hotel late last night",
      options: [
        {
          label: "I arrive home at 6:00 p.m.",
          replacement: "I arrive home at 6:00 p.m.",
          pt: "Eu chego em casa às 6:00 da tarde.",
        },
        {
          label: "5:00 p.m.",
          replacement: "I arrive home at 5:00 p.m.",
          pt: "Eu chego em casa às 5:00 da tarde.",
        },
        {
          label: "7:00 p.m.",
          replacement: "I arrive home at 7:00 p.m.",
          pt: "Eu chego em casa às 7:00 da noite.",
        },
        {
          label: "Past: We arrived at the hotel late last night",
          replacement: "We arrived at the hotel late last night after a long flight.",
          pt: "Nós chegamos ao hotel tarde ontem à noite depois de um longo voo.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-2",
      original: "She does not arrive late. / He / You",
      options: [
        {
          label: "She does not arrive",
          replacement: "She does not arrive late for work.",
          pt: "Ela não chega atrasada no trabalho.",
        },
        {
          label: "He does not arrive",
          replacement: "He does not arrive late for work.",
          pt: "Ele não chega atrasado no trabalho.",
        },
        {
          label: "You do not arrive",
          replacement: "You do not arrive late for work.",
          pt: "Você não chega atrasado no trabalho.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-3",
      original: "Do you arrive early? / Do they / Does he",
      options: [
        {
          label: "Do you arrive",
          replacement: "Do you arrive at the office early?",
          pt: "Você chega cedo no escritório?",
        },
        {
          label: "Do they arrive",
          replacement: "Do they arrive at the office early?",
          pt: "Eles chegam cedo no escritório?",
        },
        {
          label: "Does he arrive",
          replacement: "Does he arrive at the office early?",
          pt: "Ele chega cedo no escritório?",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-4",
      original: "I leave home very early every morning. / We left the hostel at 7:00 a.m.",
      options: [
        {
          label: "I leave home",
          replacement: "I leave home very early every morning.",
          pt: "Eu saio de casa bem cedo todas as manhãs.",
        },
        {
          label: "We leave",
          replacement: "We leave the hostel very early every morning.",
          pt: "Nós saímos do albergue bem cedo todas as manhãs.",
        },
        {
          label: "They leave",
          replacement: "They leave the hotel very early every morning.",
          pt: "Eles saem do hotel bem cedo todas as manhãs.",
        },
        {
          label: "Past: We left the hostel at 7:00 a.m.",
          replacement: "We left the hostel at 7:00 a.m. to catch the tour bus.",
          pt: "Nós saímos do albergue às 7:00 da manhã para pegar o ônibus do passeio.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-5",
      original: "He does not leave. / She / The plane",
      options: [
        {
          label: "He does not leave",
          replacement: "He does not leave the hotel before noon.",
          pt: "Ele não sai do hotel antes do meio-dia.",
        },
        {
          label: "She does not leave",
          replacement: "She does not leave the hotel before noon.",
          pt: "Ela não sai do hotel antes do meio-dia.",
        },
        {
          label: "The plane does not leave",
          replacement: "The plane does not leave before noon.",
          pt: "O avião não sai antes do meio-dia.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-6",
      original: "What time does the bus leave? / the train / the plane",
      options: [
        {
          label: "the bus",
          replacement: "What time does the bus leave?",
          pt: "A que horas o ônibus parte?",
        },
        {
          label: "the train",
          replacement: "What time does the train leave?",
          pt: "A que horas o trem parte?",
        },
        {
          label: "the plane",
          replacement: "What time does the plane leave?",
          pt: "A que horas o avião sai?",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-7",
      original: "What time do you usually arrive? / leave / come",
      options: [
        {
          label: "arrive",
          replacement: "What time do you usually arrive at the lobby?",
          pt: "A que hora você geralmente chega no saguão?",
        },
        {
          label: "leave",
          replacement: "What time do you usually leave the hotel?",
          pt: "A que hora você geralmente sai do hotel?",
        },
        {
          label: "come",
          replacement: "What time do you usually come back from work?",
          pt: "A que hora você geralmente volta do trabalho?",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-8",
      original: "We can arrive at 3:00. / leave / go",
      options: [
        {
          label: "arrive",
          replacement: "We can arrive at 3:00.",
          pt: "Nós podemos chegar às 3:00.",
        },
        {
          label: "leave",
          replacement: "We can leave at 3:00.",
          pt: "Nós podemos partir às 3:00.",
        },
        {
          label: "go",
          replacement: "We can go at 3:00.",
          pt: "Nós podemos ir às 3:00.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-9",
      original: "They are arriving now. / leaving / traveling",
      options: [
        {
          label: "arriving",
          replacement: "They are arriving at the hostel now.",
          pt: "Eles estão chegando ao albergue agora.",
        },
        {
          label: "leaving",
          replacement: "They are leaving the hostel now.",
          pt: "Eles estão saindo do albergue agora.",
        },
        {
          label: "traveling",
          replacement: "They are traveling to another country now.",
          pt: "Eles estão viajando para outro país agora.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-10",
      original: "Past: I had to leave the hotel early. / She left work at 6:00 p.m. / They arrived from Canada yesterday",
      options: [
        {
          label: "I had to leave",
          replacement: "I had to leave the hotel early because my flight was at 9:00 a.m.",
          pt: "Eu tive que deixar o hotel cedo porque meu voo era às 9:00 da manhã.",
        },
        {
          label: "She left work",
          replacement: "She left work at 6:00 p.m. and went straight to the hostel.",
          pt: "Ela saiu do trabalho às 18h e foi direto para o albergue.",
        },
        {
          label: "They arrived",
          replacement: "They arrived from Canada yesterday and checked into a cozy hotel.",
          pt: "Eles chegaram do Canadá ontem e fizeram check-in em um hotel aconchegante.",
        },
      ],
      currentIndex: 0,
    },
  ];

  // ========== VOCABULARY SUBSTITUTION (Image 4 – Present + Past A2+/B1) ==========
  const vocabSubstitution: SubstitutionExercise[] = [
    {
      key: "vocab-1",
      original: "They are talking to the guests. / the foreigners / the passengers",
      options: [
        {
          label: "the guests",
          replacement: "They are talking to the guests in the lobby.",
          pt: "Eles estão conversando com os hóspedes no saguão.",
        },
        {
          label: "the foreigners",
          replacement: "They are talking to the foreigners in the lobby.",
          pt: "Eles estão conversando com os estrangeiros no saguão.",
        },
        {
          label: "the passengers",
          replacement: "They are talking to the passengers in the lobby.",
          pt: "Eles estão conversando com os passageiros no saguão.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-2",
      original: "What is your nationality? / your last name / your passport number",
      options: [
        {
          label: "your nationality",
          replacement: "What is your nationality?",
          pt: "Qual é a sua nacionalidade?",
        },
        {
          label: "your last name",
          replacement: "What is your last name?",
          pt: "Qual é o seu sobrenome?",
        },
        {
          label: "your passport number",
          replacement: "What is your passport number?",
          pt: "Qual é o número do seu passaporte?",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-3",
      original: "I want to stay in this hostel. / hotel / resort",
      options: [
        {
          label: "this hostel",
          replacement: "I want to stay in this hostel.",
          pt: "Eu quero ficar neste albergue.",
        },
        {
          label: "this hotel",
          replacement: "I want to stay in this hotel.",
          pt: "Eu quero ficar neste hotel.",
        },
        {
          label: "this resort",
          replacement: "I want to stay in this resort.",
          pt: "Eu quero ficar neste resort.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-4",
      original: "The swimming pool is very big. / The parking lot / The lobby",
      options: [
        {
          label: "The swimming pool",
          replacement: "The swimming pool is very big and clean.",
          pt: "A piscina é muito grande e limpa.",
        },
        {
          label: "The parking lot",
          replacement: "The parking lot is very big and clean.",
          pt: "O estacionamento é muito grande e limpo.",
        },
        {
          label: "The lobby",
          replacement: "The lobby is very big and clean.",
          pt: "O saguão é muito grande e limpo.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-5",
      original: "The parking lot is free. / The cable TV / The room service",
      options: [
        {
          label: "The parking lot",
          replacement: "The parking lot is free for hotel guests.",
          pt: "O estacionamento é grátis para os hóspedes do hotel.",
        },
        {
          label: "The cable TV",
          replacement: "The cable TV is free for hotel guests.",
          pt: "A TV a cabo é grátis para os hóspedes do hotel.",
        },
        {
          label: "The room service",
          replacement: "The room service is free for hotel guests.",
          pt: "O serviço de quarto é grátis para os hóspedes do hotel.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-6",
      original: "Meet me in the lobby. / in the parking lot / in the fitness center",
      options: [
        {
          label: "in the lobby",
          replacement: "Meet me in the lobby at 8:00.",
          pt: "Me encontre no saguão às 8:00.",
        },
        {
          label: "in the parking lot",
          replacement: "Meet me in the parking lot at 8:00.",
          pt: "Me encontre no estacionamento às 8:00.",
        },
        {
          label: "in the fitness center",
          replacement: "Meet me in the fitness center at 8:00.",
          pt: "Me encontre na sala de ginástica às 8:00.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-7",
      original: "Is the cable TV good? / the swimming pool / the fitness center",
      options: [
        {
          label: "the cable TV",
          replacement: "Is the cable TV good in this hotel?",
          pt: "A TV a cabo é boa neste hotel?",
        },
        {
          label: "the swimming pool",
          replacement: "Is the swimming pool good in this hotel?",
          pt: "A piscina é boa neste hotel?",
        },
        {
          label: "the fitness center",
          replacement: "Is the fitness center good in this hotel?",
          pt: "A sala de ginástica é boa neste hotel?",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-8",
      original: "My room is very cozy. / clean / nice",
      options: [
        {
          label: "cozy",
          replacement: "My room is very cozy.",
          pt: "Meu quarto é muito aconchegante.",
        },
        {
          label: "clean",
          replacement: "My room is very clean.",
          pt: "Meu quarto é muito limpo.",
        },
        {
          label: "nice",
          replacement: "My room is very nice.",
          pt: "Meu quarto é muito bom/legal.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-9",
      original: "Can you give me a ride? / He / She",
      options: [
        {
          label: "you",
          replacement: "Can you give me a ride to the hotel?",
          pt: "Você pode me dar uma carona até o hotel?",
        },
        {
          label: "he",
          replacement: "Can he give me a ride to the hotel?",
          pt: "Ele pode me dar uma carona até o hotel?",
        },
        {
          label: "she",
          replacement: "Can she give me a ride to the hotel?",
          pt: "Ela pode me dar uma carona até o hotel?",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-10",
      original: "The guests are arriving now. / The foreigners / My relatives",
      options: [
        {
          label: "The guests",
          replacement: "The guests are arriving at the hotel now.",
          pt: "Os hóspedes estão chegando ao hotel agora.",
        },
        {
          label: "The foreigners",
          replacement: "The foreigners are arriving at the hotel now.",
          pt: "Os estrangeiros estão chegando ao hotel agora.",
        },
        {
          label: "My relatives",
          replacement: "My relatives are arriving at the hotel now.",
          pt: "Meus parentes estão chegando ao hotel agora.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-11",
      original: "How do you prefer to go? / come",
      options: [
        {
          label: "go",
          replacement: "How do you prefer to go? By bus or by car?",
          pt: "Como você prefere ir? De ônibus ou de carro?",
        },
        {
          label: "come",
          replacement: "How do you prefer to come? By bus or by car?",
          pt: "Como você prefere vir? De ônibus ou de carro?",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-12",
      original: "I have to leave the hotel at 9:00. / hostel / resort",
      options: [
        {
          label: "the hotel",
          replacement: "I have to leave the hotel at 9:00.",
          pt: "Eu tenho que deixar o hotel às 9:00.",
        },
        {
          label: "the hostel",
          replacement: "I have to leave the hostel at 9:00.",
          pt: "Eu tenho que deixar o albergue às 9:00.",
        },
        {
          label: "the resort",
          replacement: "I have to leave the resort at 9:00.",
          pt: "Eu tenho que deixar o resort às 9:00.",
        },
      ],
      currentIndex: 0,
    },
  ];

  // ========== SPEAK LIKE A NATIVE (Useful Phrases) ==========
  const speakLikeNativeFront = [
    {
      en: "My friends want to go on a trip to France.",
      pt: "Meus amigos querem fazer uma viagem para a França.",
    },
    {
      en: "The hostel is in front of the museum.",
      pt: "O albergue é em frente ao museu.",
    },
    {
      en: "I still have to book a room.",
      pt: "Eu ainda tenho que reservar um quarto.",
    },
    {
      en: "Actually, they are early.",
      pt: "Na verdade, eles estão adiantados.",
    },
  ];

  const phrasesSubstitution: SubstitutionExercise[] = [
    {
      key: "phrase-1",
      original: "I want to go on a trip. / go on a cruise / take a tour",
      options: [
        {
          label: "go on a trip",
          replacement: "I want to go on a trip this summer.",
          pt: "Eu quero fazer uma viagem neste verão.",
        },
        {
          label: "go on a cruise",
          replacement: "I want to go on a cruise this summer.",
          pt: "Eu quero fazer um cruzeiro neste verão.",
        },
        {
          label: "take a tour",
          replacement: "I want to take a tour this summer.",
          pt: "Eu quero fazer um tour neste verão.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-2",
      original: "Do you want to go on a trip to Italy? / Spain / the United States",
      options: [
        {
          label: "to Italy",
          replacement: "Do you want to go on a trip to Italy?",
          pt: "Você quer fazer uma viagem para a Itália?",
        },
        {
          label: "to Spain",
          replacement: "Do you want to go on a trip to Spain?",
          pt: "Você quer fazer uma viagem para a Espanha?",
        },
        {
          label: "to the United States",
          replacement: "Do you want to go on a trip to the United States?",
          pt: "Você quer fazer uma viagem para os Estados Unidos?",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-3",
      original: "I need to book a room at the hotel. / hostel / resort",
      options: [
        {
          label: "at the hotel",
          replacement: "I need to book a room at the hotel.",
          pt: "Eu preciso reservar um quarto no hotel.",
        },
        {
          label: "at the hostel",
          replacement: "I need to book a room at the hostel.",
          pt: "Eu preciso reservar um quarto no albergue.",
        },
        {
          label: "at the resort",
          replacement: "I need to book a room at the resort.",
          pt: "Eu preciso reservar um quarto no resort.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-4",
      original: "Can you book a room for me? / for him / for her",
      options: [
        {
          label: "for me",
          replacement: "Can you book a room for me?",
          pt: "Você pode reservar um quarto para mim?",
        },
        {
          label: "for him",
          replacement: "Can you book a room for him?",
          pt: "Você pode reservar um quarto para ele?",
        },
        {
          label: "for her",
          replacement: "Can you book a room for her?",
          pt: "Você pode reservar um quarto para ela?",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-5",
      original: "Actually, I cannot. / Actually, I can.",
      options: [
        {
          label: "Actually, I cannot",
          replacement: "Actually, I cannot go with you today.",
          pt: "Na verdade, eu não posso ir com você hoje.",
        },
        {
          label: "Actually, I can",
          replacement: "Actually, I can go with you today.",
          pt: "Na verdade, eu posso ir com você hoje.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-6",
      original: "They are in front of the hostel. / the hotel / the shopping mall",
      options: [
        {
          label: "the hostel",
          replacement: "They are in front of the hostel.",
          pt: "Eles estão em frente ao albergue.",
        },
        {
          label: "the hotel",
          replacement: "They are in front of the hotel.",
          pt: "Eles estão em frente ao hotel.",
        },
        {
          label: "the shopping mall",
          replacement: "They are in front of the shopping mall.",
          pt: "Eles estão em frente ao shopping.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-7",
      original: "Actually, she is in front of the park. / the movie theater / the school",
      options: [
        {
          label: "the park",
          replacement: "Actually, she is in front of the park.",
          pt: "Na verdade, ela está em frente ao parque.",
        },
        {
          label: "the movie theater",
          replacement: "Actually, she is in front of the movie theater.",
          pt: "Na verdade, ela está em frente ao cinema.",
        },
        {
          label: "the school",
          replacement: "Actually, she is in front of the school.",
          pt: "Na verdade, ela está em frente à escola.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-8",
      original: "There were many shoes in the store yesterday. / things / bags",
      options: [
        {
          label: "many shoes",
          replacement: "There were many shoes in the store yesterday.",
          pt: "Havia muitos sapatos na loja ontem.",
        },
        {
          label: "many things",
          replacement: "There were many things in the store yesterday.",
          pt: "Havia muitas coisas na loja ontem.",
        },
        {
          label: "many bags",
          replacement: "There were many bags in the store yesterday.",
          pt: "Havia muitas bolsas na loja ontem.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-9",
      original: "There are many attractions near the hotel. / shops / restaurants",
      options: [
        {
          label: "attractions",
          replacement: "There are many attractions near the hotel.",
          pt: "Há muitas atrações perto do hotel.",
        },
        {
          label: "shops",
          replacement: "There are many shops near the hotel.",
          pt: "Há muitas lojas perto do hotel.",
        },
        {
          label: "restaurants",
          replacement: "There are many restaurants near the hotel.",
          pt: "Há muitos restaurantes perto do hotel.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-10",
      original: "There are some guests in the fitness center. / waiting in the lobby",
      options: [
        {
          label: "in the fitness center",
          replacement: "There are some guests in the fitness center.",
          pt: "Tem alguns hóspedes na sala de ginástica.",
        },
        {
          label: "waiting in the lobby",
          replacement: "There are some guests waiting in the lobby.",
          pt: "Tem alguns hóspedes esperando no saguão.",
        },
      ],
      currentIndex: 0,
    },
  ];

  // ========== GRAMMAR SUBSTITUTION (Image 8 – There is / There are + Past extensions) ==========
  const grammarSubstitution: SubstitutionExercise[] = [
    {
      key: "grammar-1",
      original: "There is a hotel near my house. / a hostel / a parking lot",
      options: [
        {
          label: "a hotel",
          replacement: "There is a hotel near my house.",
          pt: "Tem um hotel perto da minha casa.",
        },
        {
          label: "a hostel",
          replacement: "There is a hostel near my house.",
          pt: "Tem um albergue perto da minha casa.",
        },
        {
          label: "a parking lot",
          replacement: "There is a parking lot near my house.",
          pt: "Tem um estacionamento perto da minha casa.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-2",
      original: "There is free room service here. / cable TV / free wi-fi",
      options: [
        {
          label: "free room service",
          replacement: "There is free room service here.",
          pt: "Tem serviço de quarto grátis aqui.",
        },
        {
          label: "cable TV",
          replacement: "There is cable TV here.",
          pt: "Tem TV a cabo aqui.",
        },
        {
          label: "free wi-fi",
          replacement: "There is free wi-fi here.",
          pt: "Tem wi-fi grátis aqui.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-3",
      original: "There is a receipt on the table. / a ticket / a passport",
      options: [
        {
          label: "a receipt",
          replacement: "There is a receipt on the table.",
          pt: "Há um recibo em cima da mesa.",
        },
        {
          label: "a ticket",
          replacement: "There is a ticket on the table.",
          pt: "Há um ingresso em cima da mesa.",
        },
        {
          label: "a passport",
          replacement: "There is a passport on the table.",
          pt: "Há um passaporte em cima da mesa.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-4",
      original: "There is a restaurant in front of the hotel. / a bar / a snack bar",
      options: [
        {
          label: "a restaurant",
          replacement: "There is a restaurant in front of the hotel.",
          pt: "Há um restaurante em frente ao hotel.",
        },
        {
          label: "a bar",
          replacement: "There is a bar in front of the hotel.",
          pt: "Há um bar em frente ao hotel.",
        },
        {
          label: "a snack bar",
          replacement: "There is a snack bar in front of the hotel.",
          pt: "Há uma lanchonete em frente ao hotel.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-5",
      original: "There is a park near here. / a museum / an outlet",
      options: [
        {
          label: "a park",
          replacement: "There is a park near here.",
          pt: "Há um parque perto daqui.",
        },
        {
          label: "a museum",
          replacement: "There is a museum near here.",
          pt: "Há um museu perto daqui.",
        },
        {
          label: "an outlet",
          replacement: "There is an outlet near here.",
          pt: "Há um outlet perto daqui.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-6",
      original: "There are many guests at the hotel. / foreigners / people",
      options: [
        {
          label: "many guests",
          replacement: "There are many guests at the hotel.",
          pt: "Tem muitos hóspedes no hotel.",
        },
        {
          label: "many foreigners",
          replacement: "There are many foreigners at the hotel.",
          pt: "Tem muitos estrangeiros no hotel.",
        },
        {
          label: "many people",
          replacement: "There are many people at the hotel.",
          pt: "Tem muitas pessoas no hotel.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-7",
      original: "There are many things in my bag. / suitcase / luggage",
      options: [
        {
          label: "in my bag",
          replacement: "There are many things in my bag.",
          pt: "Tem muitas coisas na minha bolsa.",
        },
        {
          label: "in my suitcase",
          replacement: "There are many things in my suitcase.",
          pt: "Tem muitas coisas na minha mala.",
        },
        {
          label: "in my luggage",
          replacement: "There are many things in my luggage.",
          pt: "Tem muitas coisas na minha bagagem.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-8",
      original: "Past: There was a big swimming pool at the resort last summer. / cozy lobby / free parking lot",
      options: [
        {
          label: "a big swimming pool",
          replacement: "There was a big swimming pool at the resort last summer.",
          pt: "Havia uma piscina grande no resort no verão passado.",
        },
        {
          label: "a cozy lobby",
          replacement: "There was a cozy lobby at the resort last summer.",
          pt: "Havia um saguão aconchegante no resort no verão passado.",
        },
        {
          label: "a free parking lot",
          replacement: "There was a free parking lot at the resort last summer.",
          pt: "Havia um estacionamento grátis no resort no verão passado.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-9",
      original: "Past: There were a lot of foreign tourists in the city last weekend. / young guests / clean hostels",
      options: [
        {
          label: "foreign tourists",
          replacement: "There were a lot of foreign tourists in the city last weekend.",
          pt: "Havia muitos turistas estrangeiros na cidade no fim de semana passado.",
        },
        {
          label: "young guests",
          replacement: "There were a lot of young guests in the city last weekend.",
          pt: "Havia muitos hóspedes jovens na cidade no fim de semana passado.",
        },
        {
          label: "clean hostels",
          replacement: "There were a lot of clean hostels in the city last weekend.",
          pt: "Havia muitos albergues limpos na cidade no fim de semana passado.",
        },
      ],
      currentIndex: 0,
    },
  ];

  // ========== REAL LIFE (Make It Yours) – Image 9 with Blue Parts ==========
  const realLifeItems: RealLifeItem[] = [
    {
      id: 1,
      prefix: "I ",
      bluePart: "leave home",
      suffix: " very early.",
      pt: "Eu saio de casa bem cedo.",
      suggestions: [
        {
          label: "leave home",
          replacement: "leave home",
          pt: "Eu saio de casa bem cedo.",
        },
        {
          label: "leave work",
          replacement: "leave work",
          pt: "Eu saio do trabalho bem cedo.",
        },
        {
          label: "arrive at the hotel",
          replacement: "arrive at the hotel",
          pt: "Eu chego ao hotel bem cedo.",
        },
      ],
    },
    {
      id: 2,
      prefix: "She ",
      bluePart: "leaves work",
      suffix: " at 6:00 p.m.",
      pt: "Ela sai do trabalho às 6:00 da tarde.",
      suggestions: [
        {
          label: "leaves work",
          replacement: "leaves work",
          pt: "Ela sai do trabalho às 6:00 da tarde.",
        },
        {
          label: "leaves the hotel",
          replacement: "leaves the hotel",
          pt: "Ela sai do hotel às 6:00 da tarde.",
        },
        {
          label: "arrives home",
          replacement: "arrives home",
          pt: "Ela chega em casa às 6:00 da tarde.",
        },
      ],
    },
    {
      id: 3,
      prefix: "What time do you have to ",
      bluePart: "leave the hotel",
      suffix: "?",
      pt: "A que horas você tem que deixar o hotel?",
      suggestions: [
        {
          label: "leave the hotel",
          replacement: "leave the hotel",
          pt: "A que horas você tem que deixar o hotel?",
        },
        {
          label: "check out of the hostel",
          replacement: "check out of the hostel",
          pt: "A que horas você tem que fazer check-out do albergue?",
        },
        {
          label: "arrive at the airport",
          replacement: "arrive at the airport",
          pt: "A que horas você tem que chegar ao aeroporto?",
        },
      ],
    },
    {
      id: 4,
      prefix: "I sometimes ",
      bluePart: "arrive home from work",
      suffix: " very late.",
      pt: "Eu às vezes chego em casa do trabalho muito tarde.",
      suggestions: [
        {
          label: "arrive home from work",
          replacement: "arrive home from work",
          pt: "Eu às vezes chego em casa do trabalho muito tarde.",
        },
        {
          label: "arrive at the hostel",
          replacement: "arrive at the hostel",
          pt: "Eu às vezes chego ao albergue muito tarde.",
        },
        {
          label: "leave the lobby",
          replacement: "leave the lobby",
          pt: "Eu às vezes saio do saguão muito tarde.",
        },
      ],
    },
    {
      id: 5,
      prefix: "What time do they need to ",
      bluePart: "arrive at the airport",
      suffix: "?",
      pt: "Que horas eles precisam chegar ao aeroporto?",
      suggestions: [
        {
          label: "arrive at the airport",
          replacement: "arrive at the airport",
          pt: "Que horas eles precisam chegar ao aeroporto?",
        },
        {
          label: "leave the hotel",
          replacement: "leave the hotel",
          pt: "Que horas eles precisam deixar o hotel?",
        },
        {
          label: "meet in the lobby",
          replacement: "meet in the lobby",
          pt: "Que horas eles precisam se encontrar no saguão?",
        },
      ],
    },
    {
      id: 6,
      prefix: "Can we ",
      bluePart: "meet in the lobby",
      suffix: " at 8:00?",
      pt: "Podemos nos encontrar no saguão às 8:00?",
      suggestions: [
        {
          label: "meet in the lobby",
          replacement: "meet in the lobby",
          pt: "Podemos nos encontrar no saguão às 8:00?",
        },
        {
          label: "meet in front of the museum",
          replacement: "meet in front of the museum",
          pt: "Podemos nos encontrar em frente ao museu às 8:00?",
        },
        {
          label: "wait in the parking lot",
          replacement: "wait in the parking lot",
          pt: "Podemos esperar no estacionamento às 8:00?",
        },
      ],
    },
    {
      id: 7,
      prefix: "There is ",
      bluePart: "a parking lot",
      suffix: " in front of the restaurant.",
      pt: "Há um estacionamento em frente ao restaurante.",
      suggestions: [
        {
          label: "a parking lot",
          replacement: "a parking lot",
          pt: "Há um estacionamento em frente ao restaurante.",
        },
        {
          label: "a cozy lobby",
          replacement: "a cozy lobby",
          pt: "Há um saguão aconchegante em frente ao restaurante.",
        },
        {
          label: "a fitness center",
          replacement: "a fitness center",
          pt: "Há uma sala de ginástica em frente ao restaurante.",
        },
      ],
    },
    {
      id: 8,
      prefix: "There is ",
      bluePart: "a painkiller",
      suffix: " in my purse. You can take it.",
      pt: "Tem um analgésico na minha bolsa. Você pode pegar.",
      suggestions: [
        {
          label: "a painkiller",
          replacement: "a painkiller",
          pt: "Tem um analgésico na minha bolsa. Você pode pegar.",
        },
        {
          label: "a room key",
          replacement: "a room key",
          pt: "Tem uma chave de quarto na minha bolsa. Você pode pegar.",
        },
        {
          label: "a map",
          replacement: "a map",
          pt: "Tem um mapa na minha bolsa. Você pode pegar.",
        },
      ],
    },
    {
      id: 9,
      prefix: "There is ",
      bluePart: "free wi-fi",
      suffix: " at the hotel.",
      pt: "Há internet grátis no hotel.",
      suggestions: [
        {
          label: "free wi-fi",
          replacement: "free wi-fi",
          pt: "Há internet grátis no hotel.",
        },
        {
          label: "cable TV",
          replacement: "cable TV",
          pt: "Há TV a cabo no hotel.",
        },
        {
          label: "free room service",
          replacement: "free room service",
          pt: "Há serviço de quarto grátis no hotel.",
        },
      ],
    },
    {
      id: 10,
      prefix: "I think there are ",
      bluePart: "some free tours",
      suffix: ", too.",
      pt: "Eu acho que há tours gratuitos também.",
      suggestions: [
        {
          label: "some free tours",
          replacement: "some free tours",
          pt: "Eu acho que há tours gratuitos também.",
        },
        {
          label: "some nice guests",
          replacement: "some nice guests",
          pt: "Eu acho que há alguns hóspedes legais também.",
        },
        {
          label: "many foreign tourists",
          replacement: "many foreign tourists",
          pt: "Eu acho que há muitos turistas estrangeiros também.",
        },
      ],
    },
    {
      id: 11,
      prefix: "There are ",
      bluePart: "great hostels",
      suffix: " in NYC.",
      pt: "Há ótimos albergues na cidade de Nova York.",
      suggestions: [
        {
          label: "great hostels",
          replacement: "great hostels",
          pt: "Há ótimos albergues na cidade de Nova York.",
        },
        {
          label: "cozy hotels",
          replacement: "cozy hotels",
          pt: "Há hotéis aconchegantes na cidade de Nova York.",
        },
        {
          label: "nice restaurants",
          replacement: "nice restaurants",
          pt: "Há restaurantes legais na cidade de Nova York.",
        },
      ],
    },
    {
      id: 12,
      prefix: "There are ",
      bluePart: "guests from different countries",
      suffix: " here.",
      pt: "Há hóspedes de diferentes países aqui.",
      suggestions: [
        {
          label: "guests from different countries",
          replacement: "guests from different countries",
          pt: "Há hóspedes de diferentes países aqui.",
        },
        {
          label: "foreigners from Canada and Japan",
          replacement: "foreigners from Canada and Japan",
          pt: "Há estrangeiros do Canadá e do Japão aqui.",
        },
        {
          label: "passengers waiting for a ride",
          replacement: "passengers waiting for a ride",
          pt: "Há passageiros esperando uma carona aqui.",
        },
      ],
    },
  ];

  // ========== WRAP UP (Check It Out!) – Image 9 bottom ==========
  const wrapUpSubstitution: SubstitutionExercise[] = [
    {
      key: "wrap-1",
      original: "We arrived at the hotel at 7:00 p.m. / from Canada / from the airport",
      options: [
        {
          label: "at the hotel",
          replacement: "We arrived at the hotel at 7:00 p.m.",
          pt: "Nós chegamos ao hotel às 19h.",
        },
        {
          label: "from Canada",
          replacement: "We arrived from Canada at 7:00 p.m.",
          pt: "Nós chegamos do Canadá às 19h.",
        },
        {
          label: "from the airport",
          replacement: "We arrived from the airport at 7:00 p.m.",
          pt: "Nós chegamos do aeroporto às 19h.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "wrap-2",
      original: "I need to check in at the hostel. / check out of the hotel / book a room",
      options: [
        {
          label: "check in",
          replacement: "I need to check in at the hostel before 6:00 p.m.",
          pt: "Eu preciso fazer check-in no albergue antes das 18h.",
        },
        {
          label: "check out",
          replacement: "I need to check out of the hotel before 11:00 a.m.",
          pt: "Eu preciso fazer check-out do hotel antes das 11h.",
        },
        {
          label: "book a room",
          replacement: "I need to book a room at the hotel before 6:00 p.m.",
          pt: "Eu preciso reservar um quarto no hotel antes das 18h.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "wrap-3",
      original: "How do you like your room? — It's great. It's cozy and very clean. / nice and quiet",
      options: [
        {
          label: "cozy and very clean",
          replacement: "How do you like your room? — It's great. It's cozy and very clean.",
          pt: "Como você está gostando do seu quarto? — É ótimo. É aconchegante e muito limpo.",
        },
        {
          label: "nice and quiet",
          replacement: "How do you like your room? — It's great. It's nice and quiet.",
          pt: "Como você está gostando do seu quarto? — É ótimo. É legal e silencioso.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "wrap-4",
      original: "She is Canadian, so her nationality is Canadian. / Argentine / Japanese / Chinese / Mexican",
      options: [
        {
          label: "Canadian",
          replacement: "She is from Canada, so her nationality is Canadian.",
          pt: "Ela é do Canadá, então a nacionalidade dela é canadense.",
        },
        {
          label: "Argentine",
          replacement: "She is from Argentina, so her nationality is Argentine.",
          pt: "Ela é da Argentina, então a nacionalidade dela é argentina.",
        },
        {
          label: "Japanese",
          replacement: "She is from Japan, so her nationality is Japanese.",
          pt: "Ela é do Japão, então a nacionalidade dela é japonesa.",
        },
        {
          label: "Chinese",
          replacement: "She is from China, so her nationality is Chinese.",
          pt: "Ela é da China, então a nacionalidade dela é chinesa.",
        },
        {
          label: "Mexican",
          replacement: "She is from Mexico, so her nationality is Mexican.",
          pt: "Ela é do México, então a nacionalidade dela é mexicana.",
        },
      ],
      currentIndex: 0,
    },
  ];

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
      <div className="max-w-5xl mx-auto bg-[#f0f8ff] bg-opacity-95 rounded-[40px] p-10 shadow-lg">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-[#0c4a6e] mb-6">
            🏨 Lesson 59 - Hobbies & Traveling
          </h1>
          <SpeakSentence
            text="Learn to talk about arriving, leaving, booking rooms, hostel and hotel amenities, and describing places with There is and There are."
            className="text-xl text-gray-700 max-w-3xl mx-auto mb-8"
          >
            📚 Learn to talk about arriving, leaving, booking rooms, hostel and
            hotel amenities, and describing places with There is and There are.
          </SpeakSentence>
          <div className="w-64 h-64 mx-auto">
            <img
              src={mainImage}
              alt="Hobbies and Traveling - Hotel & Hostel"
              className="w-full h-full object-cover rounded-2xl shadow-md"
            />
          </div>
        </div>

        {/* ===================== SECTION 1 – VERBS ===================== */}
        <div className="bg-white border-2 border-blue-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 VERBS</h2>
              <PencilIcon onClick={() => openNoteModal("Verbs")} />
            </div>
            <button
              onClick={() => toggleDrill("verbs")}
              className="inline-block rounded-full bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-3 text-sm transition-all duration-300 hover:from-purple-600 hover:to-purple-800"
            >
              {openDrills.verbs ? "Hide Exercise" : "Show Exercise"}
            </button>
          </div>

          <div className="p-8">
            <SpeakSentence
              text="Click on the verbs to hear the pronunciation and practice their infinitive, present, and past forms"
              className="text-md text-gray-600 mb-4 italic"
            >
              🎧 Click on the verbs to hear the pronunciation and practice their
              infinitive, present, and past forms
            </SpeakSentence>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {verbs.map((verb, vIndex) => (
                <div
                  key={vIndex}
                  className="bg-blue-50 p-4 rounded-xl border border-blue-200 shadow-sm"
                >
                  <p className="text-xs uppercase tracking-wide text-blue-500 font-semibold mb-3">
                    {verb.label}
                  </p>
                  <div className="flex flex-col gap-2">
                    {verb.forms.map((form, fIndex) => (
                      <div
                        key={fIndex}
                        className="flex items-center justify-between gap-3 bg-white rounded-lg px-3 py-2 border border-blue-100 hover:border-blue-300 hover:bg-blue-50 transition-all"
                      >
                        <div className="flex flex-col">
                          <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
                            {form.tense}
                          </span>
                          <SpeakText
                            text={form.en}
                            className="text-blue-700 font-bold text-lg"
                          >
                            {form.en}
                          </SpeakText>
                        </div>
                        <span className="text-gray-600 text-sm italic whitespace-nowrap">
                          = {form.pt}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {openDrills.verbs && (
              <div
                className="mt-4 bg-blue-50 rounded-2xl p-6 space-y-4"
                style={{ animation: "fadeIn 0.3s ease-out" }}
              >
                {verbsSubstitution.map((ex) => (
                  <SubstitutionOptions
                    key={ex.key}
                    exercise={{ ...ex, currentIndex: getCurrentIndex(ex.key) }}
                    onOptionClick={handleOptionClick}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ===================== SECTION 2 – NEW WORDS ===================== */}
        <div className="bg-white border-2 border-blue-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 NEW WORDS</h2>
              <PencilIcon onClick={() => openNoteModal("New Words")} />
            </div>
            <button
              onClick={() => toggleDrill("vocabulary")}
              className="inline-block rounded-full bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-3 text-sm transition-all duration-300 hover:from-purple-600 hover:to-purple-800"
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
              {newWords.map((word, index) => (
                <div
                  key={index}
                  className="bg-blue-50 p-3 rounded-lg border border-blue-200"
                >
                  <SpeakText
                    text={word.english}
                    className="text-blue-600 font-bold cursor-pointer text-left w-full block"
                  >
                    {word.english}
                  </SpeakText>
                  <div className="text-gray-600 text-sm mt-1">
                    {word.portuguese}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-blue-100 rounded-2xl p-5 mb-6">
              <p className="font-semibold">📌 Exemplos:</p>
              <p className="text-gray-700">
                The guests are arriving at the cozy hostel. / There is free
                room service and cable TV in the hotel. / Can you give me a ride
                to the lobby?
              </p>
            </div>

            {openDrills.vocabulary && (
              <div
                className="mt-4 bg-blue-50 rounded-2xl p-6 space-y-4"
                style={{ animation: "fadeIn 0.3s ease-out" }}
              >
                {vocabSubstitution.map((ex) => (
                  <SubstitutionOptions
                    key={ex.key}
                    exercise={{ ...ex, currentIndex: getCurrentIndex(ex.key) }}
                    onOptionClick={handleOptionClick}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ===================== SECTION 3 – SPEAK LIKE A NATIVE (Useful Phrases) ===================== */}
        <div className="bg-white border-2 border-blue-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 SPEAK LIKE A NATIVE</h2>
              <PencilIcon
                onClick={() => openNoteModal("Speak Like a Native")}
              />
            </div>
            <button
              onClick={() => toggleDrill("speakLikeNative")}
              className="inline-block rounded-full bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-3 text-sm transition-all duration-300 hover:from-purple-600 hover:to-purple-800"
            >
              {openDrills.speakLikeNative ? "Hide Exercise" : "Show Exercise"}
            </button>
          </div>

          <div className="p-8">
            <SpeakSentence
              text="Practice natural phrases for booking rooms, going on trips, and talking about locations"
              className="text-md text-gray-600 mb-4 italic"
            >
              💬 Practice natural phrases for booking rooms, going on trips, and
              talking about locations
            </SpeakSentence>

            {!openDrills.speakLikeNative && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {speakLikeNativeFront.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-blue-50 p-4 rounded-lg border border-blue-200"
                  >
                    <SpeakSentence
                      text={item.en}
                      className="text-blue-600 font-bold cursor-pointer text-lg mb-2 block"
                    >
                      {item.en}
                    </SpeakSentence>
                    <div className="text-gray-600">{item.pt}</div>
                  </div>
                ))}
              </div>
            )}

            {openDrills.speakLikeNative && (
              <div
                className="mt-4 bg-blue-50 rounded-2xl p-6 space-y-4"
                style={{ animation: "fadeIn 0.3s ease-out" }}
              >
                {phrasesSubstitution.map((ex) => (
                  <SubstitutionOptions
                    key={ex.key}
                    exercise={{ ...ex, currentIndex: getCurrentIndex(ex.key) }}
                    onOptionClick={handleOptionClick}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ===================== SECTION 4 – GRAMMAR ===================== */}
        <div className="bg-white border-2 border-blue-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 GRAMMAR</h2>
              <PencilIcon onClick={() => openNoteModal("Grammar")} />
            </div>
            <button
              onClick={() => toggleDrill("grammar")}
              className="inline-block rounded-full bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-3 text-sm transition-all duration-300 hover:from-purple-600 hover:to-purple-800"
            >
              {openDrills.grammar ? "Hide Exercise" : "Show Exercise"}
            </button>
          </div>

          <div className="p-8">
            <div className="mb-8 text-center">
              <img
                src={grammarCustomImage}
                alt="Grammar Reference - There is / There are"
                className="w-full max-w-3xl mx-auto rounded-xl shadow-lg border border-blue-200"
              />
              <div className="flex justify-center gap-4 mt-4">
                <button
                  onClick={() => setIsGrammarImgModalOpen(true)}
                  className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-full hover:bg-blue-700 transition-colors text-sm font-medium"
                >
                  <Maximize2 size={16} /> Abrir na mesma aba
                </button>
                <a
                  href={grammarCustomImage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-gray-600 text-white px-4 py-2 rounded-full hover:bg-gray-700 transition-colors text-sm font-medium"
                >
                  <ExternalLink size={16} /> Abrir em nova aba
                </a>
              </div>
            </div>

            <div className="bg-blue-100 rounded-2xl p-6 mb-6">
              <h3 className="text-xl font-bold text-blue-800 mb-4 text-center">
                📚 THERE IS / THERE ARE (Singular & Plural / Present & Past)
              </h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl p-4 border-l-4 border-blue-500">
                  <h4 className="text-lg font-bold text-blue-700 mb-2">
                    ✅ THERE IS (Singular)
                  </h4>
                  <p className="text-gray-700 text-sm">
                    Use para dizer que há <strong>uma coisa / um lugar</strong>{" "}
                    (singular).
                  </p>
                  <p className="text-gray-700 text-sm mt-1">
                    👍{" "}
                    <strong>
                      There is a big swimming pool in the hotel.
                    </strong>
                  </p>
                </div>
                <div className="bg-white rounded-xl p-4 border-l-4 border-green-500">
                  <h4 className="text-lg font-bold text-green-700 mb-2">
                    ✅ THERE ARE (Plural)
                  </h4>
                  <p className="text-gray-700 text-sm">
                    Use para dizer que há <strong>várias coisas / pessoas</strong>{" "}
                    (plural).
                  </p>
                  <p className="text-gray-700 text-sm mt-1">
                    👍{" "}
                    <strong>
                      There are a lot of tourists in the city.
                    </strong>
                  </p>
                </div>
                <div className="bg-white rounded-xl p-4 border-l-4 border-purple-500">
                  <h4 className="text-lg font-bold text-purple-700 mb-2">
                    🕰️ THERE WAS / THERE WERE (Past)
                  </h4>
                  <p className="text-gray-700 text-sm">
                    Use <strong>there was</strong> (singular) e{" "}
                    <strong>there were</strong> (plural) no passado.
                  </p>
                  <p className="text-gray-700 text-sm mt-1">
                    👍 <strong>There was a cab waiting for you.</strong>
                  </p>
                </div>
              </div>
              <p className="text-center text-gray-500 text-xs mt-4 italic">
                Lembre-se: em português traduzimos como &quot;tem / há&quot;, mas em
                inglês usamos &quot;there is&quot; ou &quot;there are&quot; conforme o número!
              </p>
            </div>

            <div className="bg-blue-50 p-4 rounded-[20px] text-gray-800 space-y-3 mb-6">
              {grammarExamples.map((example, index) => (
                <div key={index} className="p-3 bg-white rounded-lg">
                  <SpeakSentence
                    text={example.english}
                    className="text-blue-600 font-bold cursor-pointer text-left w-full block"
                  >
                    {example.english}
                  </SpeakSentence>
                  <div className="text-gray-600 text-sm mt-1">
                    {example.portuguese}
                  </div>
                </div>
              ))}
            </div>

            {openDrills.grammar && (
              <div
                className="mt-4 bg-blue-50 rounded-2xl p-6 space-y-4"
                style={{ animation: "fadeIn 0.3s ease-out" }}
              >
                {grammarSubstitution.map((ex) => (
                  <SubstitutionOptions
                    key={ex.key}
                    exercise={{ ...ex, currentIndex: getCurrentIndex(ex.key) }}
                    onOptionClick={handleOptionClick}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ===================== SECTION 5 – MAKE IT YOURS (Real Life) ===================== */}
        <div className="bg-white border-2 border-blue-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 REAL LIFE</h2>
              <PencilIcon onClick={() => openNoteModal("Real Life")} />
            </div>
            <div className="text-sm text-blue-100">
              Abra a frase na própria página e pratique
            </div>
          </div>

          <div className="p-8">
            <p className="text-md text-gray-600 mb-6 italic">
              ✨ Leia as frases abaixo com as partes em azul. Clique em
              &quot;Praticar frase&quot; ao lado de qualquer frase para abri-la
              na própria página, destacá-la na tela e escrever abaixo uma nova
              frase modificando a parte em azul:
            </p>

            <div className="bg-blue-50 rounded-[20px] p-6">
              <div className="flex flex-col lg:flex-row gap-8">
                <div className="lg:w-2/3 space-y-4">
                  {realLifeItems.map((item) => (
                    <RealLifeSentenceInline key={item.id} item={item} />
                  ))}
                </div>

                <div className="lg:w-1/3 flex flex-col gap-4">
                  <div className="bg-white rounded-2xl p-4 shadow-md h-full">
                    <div className="relative h-40 w-full">
                      <img
                        src={talkImage}
                        alt="Cozy hostel and hotel lobby"
                        className="rounded-xl object-cover w-full h-full"
                      />
                    </div>
                    <p className="text-center mt-2 text-gray-700 italic">
                      Arriving and leaving hotels & hostels
                    </p>
                  </div>
                  <div className="bg-white rounded-2xl p-4 shadow-md h-full">
                    <div className="relative h-40 w-full">
                      <img
                        src={watchImage}
                        alt="Swimming pool and resort amenities"
                        className="rounded-xl object-cover w-full h-full"
                      />
                    </div>
                    <p className="text-center mt-2 text-gray-700 italic">
                      Describing amenities with There is / There are
                    </p>
                  </div>
                  <div className="bg-white rounded-2xl p-4 shadow-md h-full">
                    <div className="relative h-40 w-full">
                      <img
                        src={opinionImage}
                        alt="Guests from different countries"
                        className="rounded-xl object-cover w-full h-full"
                      />
                    </div>
                    <p className="text-center mt-2 text-gray-700 italic">
                      Talking to guests, foreigners, and passengers
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===================== SECTION 6 – WRAP UP (Check It Out!) ===================== */}
        <div className="bg-white border-2 border-blue-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-700 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 WRAP UP</h2>
              <PencilIcon onClick={() => openNoteModal("Wrap Up")} />
            </div>
            <button
              onClick={() => toggleDrill("wrapUp")}
              className="inline-block rounded-full bg-white text-indigo-700 px-8 py-3 text-sm font-bold transition-all duration-300 hover:bg-indigo-100"
            >
              {openDrills.wrapUp ? "Hide Exercise" : "Show Exercise"}
            </button>
          </div>

          <div className="p-8">
            <p className="text-md text-gray-600 mb-4 italic">
              🗣️ Practice the key expressions, nationalities, hotel vocabulary,
              and question patterns from Lesson 59!
            </p>

            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div className="bg-white p-5 rounded-2xl shadow-md border border-indigo-200">
                <p className="text-2xl font-bold text-indigo-600">
                  to arrive / to leave
                </p>
                <p className="text-gray-500">
                  chegar / deixar, partir, sair
                </p>
                <p className="mt-2 text-gray-700">
                  ✨ I <strong>arrive</strong> home at 6:00 p.m.
                </p>
                <p className="text-gray-700">
                  ✨ She <strong>left</strong> the hotel very early yesterday.
                </p>
              </div>
              <div className="bg-white p-5 rounded-2xl shadow-md border border-indigo-200">
                <p className="text-2xl font-bold text-indigo-600">
                  to check in / to check out
                </p>
                <p className="text-gray-500">
                  fazer check-in / fazer check-out
                </p>
                <p className="mt-2 text-gray-700">
                  ✨ We need to <strong>check in</strong> at the hostel.
                </p>
                <p className="text-gray-700">
                  ✨ What time do we have to <strong>check out</strong>?
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div className="bg-green-800 text-white p-5 rounded-2xl">
                <h3 className="font-bold text-lg mb-3 text-yellow-300">
                  COUNTRIES AND NATIONALITIES
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="p-2.5 bg-green-700 rounded-lg flex justify-between">
                    <span className="font-bold">Canada</span>
                    <span className="text-green-200">Canadian</span>
                  </div>
                  <div className="p-2.5 bg-green-700 rounded-lg flex justify-between">
                    <span className="font-bold">Argentina</span>
                    <span className="text-green-200">Argentine</span>
                  </div>
                  <div className="p-2.5 bg-green-700 rounded-lg flex justify-between">
                    <span className="font-bold">Japan</span>
                    <span className="text-green-200">Japanese</span>
                  </div>
                  <div className="p-2.5 bg-green-700 rounded-lg flex justify-between">
                    <span className="font-bold">China</span>
                    <span className="text-green-200">Chinese</span>
                  </div>
                  <div className="p-2.5 bg-green-700 rounded-lg flex justify-between">
                    <span className="font-bold">Mexico</span>
                    <span className="text-green-200">Mexican</span>
                  </div>
                </div>
              </div>

              <div className="bg-red-800 text-white p-5 rounded-2xl">
                <h3 className="font-bold text-lg mb-3 text-yellow-300">
                  HOTEL & HOSTEL CHECK-IN QUESTIONS
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="p-3 bg-red-700 rounded-lg">
                    <p className="font-bold">
                      How do you like your room?
                    </p>
                    <p className="text-red-200">
                      Como você está gostando do seu quarto?
                    </p>
                  </div>
                  <div className="p-3 bg-red-700 rounded-lg">
                    <p className="font-bold">
                      It&apos;s great. It&apos;s cozy and very clean.
                    </p>
                    <p className="text-red-200">
                      É ótimo. É aconchegante e muito limpo.
                    </p>
                  </div>
                  <div className="p-3 bg-red-700 rounded-lg">
                    <p className="font-bold">
                      There is free wi-fi at the hotel.
                    </p>
                    <p className="text-red-200">
                      Há internet grátis no hotel.
                    </p>
                  </div>
                  <div className="p-3 bg-red-700 rounded-lg">
                    <p className="font-bold">
                      Can we meet in the lobby at 8:00?
                    </p>
                    <p className="text-red-200">
                      Podemos nos encontrar no saguão às 8:00?
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {openDrills.wrapUp && (
              <div
                className="mt-4 bg-indigo-50 rounded-2xl p-6 space-y-4"
                style={{ animation: "fadeIn 0.3s ease-out" }}
              >
                {wrapUpSubstitution.map((ex) => (
                  <SubstitutionOptions
                    key={ex.key}
                    exercise={{ ...ex, currentIndex: getCurrentIndex(ex.key) }}
                    onOptionClick={handleOptionClick}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Navigation buttons */}
        <div className="flex justify-center gap-4 mt-8">
          <button
            onClick={() => router.push("/cursos/lesson58")}
            className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-8 rounded-full transition-colors"
          >
            &larr; Previous Lesson (58)
          </button>
          <button
            onClick={() => router.push("/cursos/lesson60")}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-full transition-colors"
          >
            Next Lesson (60) &rarr;
          </button>
        </div>
      </div>

      {/* Floating Pencil Button */}
      <button
        onClick={() => openNoteModal("Anotações Globais")}
        className="fixed bottom-8 right-8 z-50 bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4 rounded-full shadow-2xl hover:shadow-3xl hover:scale-110 active:scale-95 transition-all duration-300 flex items-center justify-center group"
        title="Fazer anotações em qualquer momento"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6 group-hover:animate-bounce"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
        </svg>
      </button>

      {/* Note Modal */}
      <NoteModal
        isOpen={noteModal.isOpen}
        onClose={() => setNoteModal((prev) => ({ ...prev, isOpen: false }))}
        sectionTitle={noteModal.sectionTitle}
        initialNote={noteModal.noteContent}
        onSave={saveNote}
      />

      {/* Modal da Imagem do Grammar */}
      {isGrammarImgModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-[200] p-4"
          style={{ animation: "fadeIn 0.3s ease-out" }}
        >
          <div className="relative max-w-5xl w-full max-h-[90vh] flex flex-col">
            <button
              onClick={() => setIsGrammarImgModalOpen(false)}
              className="absolute -top-12 right-0 text-white hover:text-red-400 transition-colors bg-gray-800 p-2 rounded-full"
              title="Fechar"
            >
              <X size={24} />
            </button>
            <img
              src={grammarCustomImage}
              alt="Grammar Zoom"
              className="w-full h-full object-contain rounded-lg"
            />
          </div>
        </div>
      )}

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