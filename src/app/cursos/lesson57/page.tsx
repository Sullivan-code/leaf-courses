"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Volume2, Eye, EyeOff, X, ExternalLink, Maximize2 } from "lucide-react";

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
// MAIN COMPONENT – LESSON 57
// ============================================
export default function Lesson57HobbiesAndTraveling() {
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
    "https://images.unsplash.com/photo-1488085061387-422e29b40080?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80";

  const talkImage =
    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80";
  const watchImage =
    "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80";
  const opinionImage =
    "https://images.unsplash.com/photo-1543269865-cbf427effbad?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80";

  const grammarCustomImage =
    "https://raw.githubusercontent.com/Sullivan-code/english-audios/main/l55-grammar-img.png";

  // ========== LESSON 57 DATA ==========

  // Verbs (Present + Past) - Image 1 / Image 2
  const verbs = [
    {
      label: "to spend / spent",
      forms: [
        {
          en: "to spend",
          pt: "gastar, passar (tempo, dinheiro)",
          tense: "Infinitive",
        },
        { en: "spent", pt: "gastou, passou", tense: "Past" },
      ],
    },
    {
      label: "to travel / traveled",
      forms: [
        { en: "to travel", pt: "viajar", tense: "Infinitive" },
        { en: "traveled", pt: "viajou", tense: "Past" },
      ],
    },
  ];

  // New Words - Image 3 / Image 5
  const newWords = [
    { english: "destination", portuguese: "destino" },
    { english: "tourist", portuguese: "turista" },
    { english: "passenger", portuguese: "passageiro(a)" },
    { english: "suitcase", portuguese: "mala, maleta" },
    { english: "luggage", portuguese: "bagagem" },
    { english: "tag", portuguese: "etiqueta" },
    { english: "travel agent", portuguese: "agente de viagem" },
    { english: "package", portuguese: "pacote" },
    { english: "tour", portuguese: "tour, excursão" },
    { english: "attraction", portuguese: "atração" },
    { english: "resort", portuguese: "resort" },
    { english: "plane", portuguese: "avião" },
    { english: "leisure", portuguese: "lazer" },
    { english: "dangerous", portuguese: "perigoso(a)" },
    { english: "safe", portuguese: "seguro(a)" },
  ];

  // Grammar Examples - Image 7 / Image 8
  const grammarExamples = [
    {
      english: "Can you call the travel agent today?",
      portuguese: "Você pode ligar para o agente de viagem hoje?",
    },
    {
      english: "Can you take a picture for me, please?",
      portuguese: "Você pode tirar uma foto para mim, por favor?",
    },
    {
      english: "Can she travel by plane alone?",
      portuguese: "Ela pode viajar de avião sozinha?",
    },
    {
      english: "Can they travel on Saturday?",
      portuguese: "Eles podem viajar no sábado?",
    },
    {
      english: "Can we go on this tour?",
      portuguese: "Nós podemos ir nessa excursão?",
    },
    {
      english: "How many suitcases can you take with you?",
      portuguese: "Quantas malas você pode levar com você?",
    },
    {
      english: "How much can we spend?",
      portuguese: "Quanto podemos gastar?",
    },
  ];

  // ========== VERBS SUBSTITUTION (Image 2 – presente + passado expandido) ==========
  const verbsSubstitution: SubstitutionExercise[] = [
    {
      key: "verb-1",
      original: "I spend a lot of money every month. / You spend / We spend",
      options: [
        {
          label: "I spend",
          replacement: "I spend a lot of money every month.",
          pt: "Eu gasto muito dinheiro todo mês.",
        },
        {
          label: "You spend",
          replacement: "You spend a lot of money every month.",
          pt: "Você gasta muito dinheiro todo mês.",
        },
        {
          label: "We spend",
          replacement: "We spend a lot of money every month.",
          pt: "Nós gastamos muito dinheiro todo mês.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-2",
      original: "I spent a lot of money last weekend. / You spent / We spent",
      options: [
        {
          label: "I spent",
          replacement: "I spent a lot of money last weekend.",
          pt: "Eu gastei muito dinheiro no fim de semana passado.",
        },
        {
          label: "You spent",
          replacement: "You spent a lot of money last weekend.",
          pt: "Você gastou muito dinheiro no fim de semana passado.",
        },
        {
          label: "We spent",
          replacement: "We spent a lot of money last weekend.",
          pt: "Nós gastamos muito dinheiro no fim de semana passado.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-3",
      original: "I do not spend money easily. / He does not spend / She does not spend",
      options: [
        {
          label: "I do not spend",
          replacement: "I do not spend money easily.",
          pt: "Eu não gasto dinheiro facilmente.",
        },
        {
          label: "He does not spend",
          replacement: "He does not spend money easily.",
          pt: "Ele não gasta dinheiro facilmente.",
        },
        {
          label: "She does not spend",
          replacement: "She does not spend money easily.",
          pt: "Ela não gasta dinheiro facilmente.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-4",
      original: "He spent time at the beach last summer. / in the countryside / in the city",
      options: [
        {
          label: "at the beach",
          replacement: "He spent time at the beach last summer.",
          pt: "Ele passou tempo na praia no verão passado.",
        },
        {
          label: "in the countryside",
          replacement: "He spent time in the countryside last summer.",
          pt: "Ele passou tempo no campo no verão passado.",
        },
        {
          label: "in the city",
          replacement: "He spent time in the city last summer.",
          pt: "Ele passou tempo na cidade no verão passado.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-5",
      original: "We are spending a lot of money on this trip. / They are spending / I am spending",
      options: [
        {
          label: "We are spending",
          replacement: "We are spending a lot of money on this trip.",
          pt: "Nós estamos gastando muito dinheiro nesta viagem.",
        },
        {
          label: "They are spending",
          replacement: "They are spending a lot of money on this trip.",
          pt: "Eles estão gastando muito dinheiro nesta viagem.",
        },
        {
          label: "I am spending",
          replacement: "I am spending a lot of money on this trip.",
          pt: "Eu estou gastando muito dinheiro nesta viagem.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-6",
      original: "Did you spend much money there? / How much did you spend / here",
      options: [
        {
          label: "Did you spend",
          replacement: "Did you spend much money there?",
          pt: "Você gastou muito dinheiro lá?",
        },
        {
          label: "How much did you spend",
          replacement: "How much did you spend there?",
          pt: "Quanto você gastou lá?",
        },
        {
          label: "here",
          replacement: "How much did you spend here?",
          pt: "Quanto você gastou aqui?",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-7",
      original: "I travel every year. / He traveled to Europe / She travels often",
      options: [
        {
          label: "I travel",
          replacement: "I travel every year with my family.",
          pt: "Eu viajo todo ano com minha família.",
        },
        {
          label: "He traveled",
          replacement: "He traveled to Europe last summer.",
          pt: "Ele viajou para a Europa no verão passado.",
        },
        {
          label: "She travels",
          replacement: "She travels often for work.",
          pt: "Ela viaja frequentemente a trabalho.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-8",
      original: "We did not travel last winter. / They did not travel / You did not travel",
      options: [
        {
          label: "We did not travel",
          replacement: "We did not travel last winter.",
          pt: "Nós não viajamos no inverno passado.",
        },
        {
          label: "They did not travel",
          replacement: "They did not travel last winter.",
          pt: "Eles não viajaram no inverno passado.",
        },
        {
          label: "You did not travel",
          replacement: "You did not travel last winter.",
          pt: "Você não viajou no inverno passado.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-9",
      original: "When do you have to travel for work? / prefer to travel / want to travel",
      options: [
        {
          label: "have to travel",
          replacement: "When do you have to travel for work?",
          pt: "Quando você tem que viajar a trabalho?",
        },
        {
          label: "prefer to travel",
          replacement: "When do you prefer to travel for work?",
          pt: "Quando você prefere viajar a trabalho?",
        },
        {
          label: "want to travel",
          replacement: "When do you want to travel for work?",
          pt: "Quando você quer viajar a trabalho?",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-10",
      original: "We are traveling by car across the country. / by motorcycle / by bus",
      options: [
        {
          label: "by car",
          replacement: "We are traveling by car across the country.",
          pt: "Nós estamos viajando de carro pelo país.",
        },
        {
          label: "by motorcycle",
          replacement: "We are traveling by motorcycle across the country.",
          pt: "Nós estamos viajando de moto pelo país.",
        },
        {
          label: "by bus",
          replacement: "We are traveling by bus across the country.",
          pt: "Nós estamos viajando de ônibus pelo país.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-11",
      original: "I can travel today. / I could not travel yesterday / I can travel tomorrow",
      options: [
        {
          label: "I can travel today",
          replacement: "I can travel today.",
          pt: "Eu posso viajar hoje.",
        },
        {
          label: "I could not travel yesterday",
          replacement: "I could not travel yesterday.",
          pt: "Eu não pude viajar ontem.",
        },
        {
          label: "I can travel tomorrow",
          replacement: "I can travel tomorrow.",
          pt: "Eu posso viajar amanhã.",
        },
      ],
      currentIndex: 0,
    },
  ];

  // ========== VOCABULARY SUBSTITUTION (Image 4 – expandido com passado e B1) ==========
  const vocabSubstitution: SubstitutionExercise[] = [
    {
      key: "vocab-1",
      original: "I wanted to change our destination last minute. / the guided tour / the flight ticket",
      options: [
        {
          label: "our destination",
          replacement: "I wanted to change our destination last minute.",
          pt: "Eu quis mudar nosso destino na última hora.",
        },
        {
          label: "the guided tour",
          replacement: "I wanted to change the guided tour last minute.",
          pt: "Eu quis mudar a excursão guiada na última hora.",
        },
        {
          label: "the flight ticket",
          replacement: "I wanted to change the flight ticket last minute.",
          pt: "Eu quis mudar a passagem aérea na última hora.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-2",
      original: "You cannot put your heavy luggage here. / suitcase / bag",
      options: [
        {
          label: "heavy luggage",
          replacement: "You cannot put your heavy luggage here.",
          pt: "Você não pode pôr sua bagagem pesada aqui.",
        },
        {
          label: "suitcase",
          replacement: "You cannot put your suitcase here.",
          pt: "Você não pode pôr sua mala aqui.",
        },
        {
          label: "bag",
          replacement: "You cannot put your bag here.",
          pt: "Você não pode pôr sua bolsa aqui.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-3",
      original: "The travel agent was very helpful yesterday. / The tourist / The passenger",
      options: [
        {
          label: "The travel agent",
          replacement: "The travel agent was very helpful yesterday.",
          pt: "O agente de viagem foi muito prestativo ontem.",
        },
        {
          label: "The tourist",
          replacement: "The tourist was very curious yesterday.",
          pt: "O turista foi muito curioso ontem.",
        },
        {
          label: "The passenger",
          replacement: "The passenger was very tired yesterday.",
          pt: "O passageiro estava muito cansado ontem.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-4",
      original: "Please give me your luggage tag. / your carry-on luggage / your suitcase",
      options: [
        {
          label: "luggage tag",
          replacement: "Please give me your luggage tag.",
          pt: "Por favor, me dê sua etiqueta de bagagem.",
        },
        {
          label: "carry-on luggage",
          replacement: "Please give me your carry-on luggage.",
          pt: "Por favor, me dê sua bagagem de mão.",
        },
        {
          label: "suitcase",
          replacement: "Please give me your suitcase.",
          pt: "Por favor, me dê sua mala.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-5",
      original: "I want to buy that vacation package. / that exciting tour / that ticket",
      options: [
        {
          label: "vacation package",
          replacement: "I want to buy that vacation package.",
          pt: "Eu quero comprar aquele pacote de férias.",
        },
        {
          label: "exciting tour",
          replacement: "I want to buy that exciting tour.",
          pt: "Eu quero comprar aquela excursão empolgante.",
        },
        {
          label: "ticket",
          replacement: "I want to buy that ticket.",
          pt: "Eu quero comprar aquela passagem.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-6",
      original: "The tourists are staying at the beach resort. / on the plane / on the bus",
      options: [
        {
          label: "beach resort",
          replacement: "The tourists are staying at the beach resort.",
          pt: "Os turistas estão hospedados no resort da praia.",
        },
        {
          label: "on the plane",
          replacement: "The tourists are staying on the plane.",
          pt: "Os turistas estão no avião.",
        },
        {
          label: "on the bus",
          replacement: "The tourists are staying on the bus.",
          pt: "Os turistas estão no ônibus.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-7",
      original: "Let us go! It is a completely different attraction today. / tour / destination",
      options: [
        {
          label: "attraction",
          replacement: "Let us go! It is a completely different attraction today.",
          pt: "Vamos! É uma atração completamente diferente hoje.",
        },
        {
          label: "tour",
          replacement: "Let us go! It is a completely different tour today.",
          pt: "Vamos! É uma excursão completamente diferente hoje.",
        },
        {
          label: "destination",
          replacement: "Let us go! It is a completely different destination today.",
          pt: "Vamos! É um destino completamente diferente hoje.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-8",
      original: "I want to go on a guided tour. / He wanted to go / They want to go",
      options: [
        {
          label: "I want to go",
          replacement: "I want to go on a guided tour.",
          pt: "Eu quero fazer uma excursão guiada.",
        },
        {
          label: "He wanted to go",
          replacement: "He wanted to go on a guided tour.",
          pt: "Ele queria fazer uma excursão guiada.",
        },
        {
          label: "They want to go",
          replacement: "They want to go on a guided tour.",
          pt: "Eles querem fazer uma excursão guiada.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-9",
      original: "She wanted to go on a tour to the beach. / to the museum / to the United States",
      options: [
        {
          label: "to the beach",
          replacement: "She wanted to go on a tour to the beach.",
          pt: "Ela quis fazer uma excursão para a praia.",
        },
        {
          label: "to the museum",
          replacement: "She wanted to go on a tour to the museum.",
          pt: "Ela quis fazer uma excursão para o museu.",
        },
        {
          label: "to the United States",
          replacement: "She wanted to go on a tour to the United States.",
          pt: "Ela quis fazer uma excursão para os Estados Unidos.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-10",
      original: "It is safe to walk here at night. / stay here / relax here",
      options: [
        {
          label: "walk here",
          replacement: "It is safe to walk here at night.",
          pt: "É seguro andar aqui à noite.",
        },
        {
          label: "stay here",
          replacement: "It is safe to stay here at night.",
          pt: "É seguro ficar aqui à noite.",
        },
        {
          label: "relax here",
          replacement: "It is safe to relax here at night.",
          pt: "É seguro relaxar aqui à noite.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-11",
      original: "Is it dangerous to travel by motorcycle in the rain? / by train / by plane",
      options: [
        {
          label: "by motorcycle",
          replacement: "Is it dangerous to travel by motorcycle in the rain?",
          pt: "É perigoso viajar de moto na chuva?",
        },
        {
          label: "by train",
          replacement: "Is it dangerous to travel by train in the rain?",
          pt: "É perigoso viajar de trem na chuva?",
        },
        {
          label: "by plane",
          replacement: "Is it dangerous to travel by plane in the rain?",
          pt: "É perigoso viajar de avião na chuva?",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-12",
      original: "Did you travel on business or for leisure? / They / He",
      options: [
        {
          label: "Did you",
          replacement: "Did you travel on business or for leisure?",
          pt: "Você viajou a trabalho ou a lazer?",
        },
        {
          label: "They",
          replacement: "Did they travel on business or for leisure?",
          pt: "Eles viajaram a trabalho ou a lazer?",
        },
        {
          label: "He",
          replacement: "Did he travel on business or for leisure?",
          pt: "Ele viajou a trabalho ou a lazer?",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-13",
      original: "I always travel on business, never for leisure.",
      options: [
        {
          label: "on business",
          replacement: "I always travel on business, never for leisure.",
          pt: "Eu sempre viajo a trabalho, nunca a lazer.",
        },
        {
          label: "for leisure",
          replacement: "I always travel for leisure, never on business.",
          pt: "Eu sempre viajo a lazer, nunca a trabalho.",
        },
      ],
      currentIndex: 0,
    },
  ];

  // ========== SPEAK LIKE A NATIVE (Main front – Image 3/5 + Drills – Image 6) ==========
  const phrasesSubstitution: SubstitutionExercise[] = [
    {
      key: "phrase-1",
      original: "He preferred to go on a cruise last summer. / to go on a tour",
      options: [
        {
          label: "on a cruise",
          replacement: "He preferred to go on a cruise last summer.",
          pt: "Ele preferiu fazer um cruzeiro no verão passado.",
        },
        {
          label: "on a tour",
          replacement: "He preferred to go on a tour last summer.",
          pt: "Ele preferiu fazer uma excursão no verão passado.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-2",
      original: "They were waiting at the baggage claim for hours. / We were / I was",
      options: [
        {
          label: "They were waiting",
          replacement: "They were waiting at the baggage claim for hours.",
          pt: "Eles ficaram esperando na esteira de bagagem por horas.",
        },
        {
          label: "We were waiting",
          replacement: "We were waiting at the baggage claim for hours.",
          pt: "Nós ficamos esperando na esteira de bagagem por horas.",
        },
        {
          label: "I was waiting",
          replacement: "I was waiting at the baggage claim for hours.",
          pt: "Eu fiquei esperando na esteira de bagagem por horas.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-3",
      original: "Meet me at the bus station at 5 PM. / at the airport / at the baggage claim",
      options: [
        {
          label: "at the bus station",
          replacement: "Meet me at the bus station at 5 PM.",
          pt: "Me encontre na estação de ônibus às 17h.",
        },
        {
          label: "at the airport",
          replacement: "Meet me at the airport at 5 PM.",
          pt: "Me encontre no aeroporto às 17h.",
        },
        {
          label: "at the baggage claim",
          replacement: "Meet me at the baggage claim at 5 PM.",
          pt: "Me encontre na esteira de bagagem às 17h.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-4",
      original: "He loved taking pictures during the trip. / sightseeing / traveling by plane",
      options: [
        {
          label: "taking pictures",
          replacement: "He loved taking pictures during the trip.",
          pt: "Ele adorou tirar fotos durante a viagem.",
        },
        {
          label: "sightseeing",
          replacement: "He loved sightseeing during the trip.",
          pt: "Ele adorou visitar pontos turísticos durante a viagem.",
        },
        {
          label: "traveling by plane",
          replacement: "He loved traveling by plane during the trip.",
          pt: "Ele adorou viajar de avião durante a viagem.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-5",
      original: "Did you take many pictures? / Did he / Did she",
      options: [
        {
          label: "Did you",
          replacement: "Did you take many pictures?",
          pt: "Você tirou muitas fotos?",
        },
        {
          label: "Did he",
          replacement: "Did he take many pictures?",
          pt: "Ele tirou muitas fotos?",
        },
        {
          label: "Did she",
          replacement: "Did she take many pictures?",
          pt: "Ela tirou muitas fotos?",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-6",
      original: "I wanted to go sightseeing in the city tomorrow. / today / this morning",
      options: [
        {
          label: "tomorrow",
          replacement: "I wanted to go sightseeing in the city tomorrow.",
          pt: "Eu queria visitar os pontos turísticos na cidade amanhã.",
        },
        {
          label: "today",
          replacement: "I wanted to go sightseeing in the city today.",
          pt: "Eu queria visitar os pontos turísticos na cidade hoje.",
        },
        {
          label: "this morning",
          replacement: "I wanted to go sightseeing in the city this morning.",
          pt: "Eu queria visitar os pontos turísticos na cidade esta manhã.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-7",
      original: "How much did you spend on the cruise? / can you spend",
      options: [
        {
          label: "did you spend",
          replacement: "How much did you spend on the cruise?",
          pt: "Quanto você gastou no cruzeiro?",
        },
        {
          label: "can you spend",
          replacement: "How much can you spend on the cruise?",
          pt: "Quanto você pode gastar no cruzeiro?",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-8",
      original: "What can we do in the evening? / drink",
      options: [
        {
          label: "do",
          replacement: "What can we do in the evening?",
          pt: "O que nós podemos fazer à noite?",
        },
        {
          label: "drink",
          replacement: "What can we drink in the evening?",
          pt: "O que nós podemos beber à noite?",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-9",
      original: "We can start the tour early in the morning.",
      options: [
        {
          label: "start the tour",
          replacement: "We can start the tour early in the morning.",
          pt: "Nós podemos começar a excursão cedo pela manhã.",
        },
        {
          label: "start the trip",
          replacement: "We can start the trip early in the morning.",
          pt: "Nós podemos começar a viagem cedo pela manhã.",
        },
      ],
      currentIndex: 0,
    },
  ];

  // ========== GRAMMAR SUBSTITUTION (Image 8 – Can / Could / Passado) ==========
  const grammarSubstitution: SubstitutionExercise[] = [
    {
      key: "grammar-1",
      original: "Can you travel with me next week? / next month / next year",
      options: [
        {
          label: "next week",
          replacement: "Can you travel with me next week?",
          pt: "Você pode viajar comigo na semana que vem?",
        },
        {
          label: "next month",
          replacement: "Can you travel with me next month?",
          pt: "Você pode viajar comigo no mês que vem?",
        },
        {
          label: "next year",
          replacement: "Can you travel with me next year?",
          pt: "Você pode viajar comigo no ano que vem?",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-2",
      original: "Could she play the acoustic guitar yesterday? / violin / electric guitar",
      options: [
        {
          label: "acoustic guitar",
          replacement: "Could she play the acoustic guitar yesterday?",
          pt: "Ela conseguiu tocar violão ontem?",
        },
        {
          label: "violin",
          replacement: "Could she play the violin yesterday?",
          pt: "Ela conseguiu tocar violino ontem?",
        },
        {
          label: "electric guitar",
          replacement: "Could she play the electric guitar yesterday?",
          pt: "Ela conseguiu tocar guitarra ontem?",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-3",
      original: "Can you go shopping today? / tomorrow / on the weekend",
      options: [
        {
          label: "today",
          replacement: "Can you go shopping today?",
          pt: "Você pode fazer compras hoje?",
        },
        {
          label: "tomorrow",
          replacement: "Can you go shopping tomorrow?",
          pt: "Você pode fazer compras amanhã?",
        },
        {
          label: "on the weekend",
          replacement: "Can you go shopping on the weekend?",
          pt: "Você pode fazer compras no fim de semana?",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-4",
      original: "Can we take pictures at the museum? / on the plane / in this place",
      options: [
        {
          label: "at the museum",
          replacement: "Can we take pictures at the museum?",
          pt: "Nós podemos tirar fotos no museu?",
        },
        {
          label: "on the plane",
          replacement: "Can we take pictures on the plane?",
          pt: "Nós podemos tirar fotos no avião?",
        },
        {
          label: "in this place",
          replacement: "Can we take pictures in this place?",
          pt: "Nós podemos tirar fotos neste lugar?",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-5",
      original: "Can I talk to you for a minute? / to the travel agent / to the salesperson",
      options: [
        {
          label: "to you",
          replacement: "Can I talk to you for a minute?",
          pt: "Eu posso falar com você por um minuto?",
        },
        {
          label: "to the travel agent",
          replacement: "Can I talk to the travel agent for a minute?",
          pt: "Eu posso falar com o agente de viagem por um minuto?",
        },
        {
          label: "to the salesperson",
          replacement: "Can I talk to the salesperson for a minute?",
          pt: "Eu posso falar com o vendedor por um minuto?",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-6",
      original: "Can I put my luggage here? / suitcase / tag",
      options: [
        {
          label: "luggage",
          replacement: "Can I put my luggage here?",
          pt: "Eu posso colocar minha bagagem aqui?",
        },
        {
          label: "suitcase",
          replacement: "Can I put my suitcase here?",
          pt: "Eu posso colocar minha mala aqui?",
        },
        {
          label: "tag",
          replacement: "Can I put my tag here?",
          pt: "Eu posso colocar minha etiqueta aqui?",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-7",
      original: "Could we change the ticket yesterday? / the tour / our destination",
      options: [
        {
          label: "the ticket",
          replacement: "Could we change the ticket yesterday?",
          pt: "Nós conseguimos mudar a passagem ontem?",
        },
        {
          label: "the tour",
          replacement: "Could we change the tour yesterday?",
          pt: "Nós conseguimos mudar a excursão ontem?",
        },
        {
          label: "our destination",
          replacement: "Could we change our destination yesterday?",
          pt: "Nós conseguimos mudar nosso destino ontem?",
        },
      ],
      currentIndex: 0,
    },
  ];

  // ========== MAKE IT YOURS (formerly Real Life) – Image 9 + B1/B2 expansion ==========
  const makeItYoursSentences = [
    {
      english:
        "He loves to spend his free time with his young children on weekends.",
      portuguese:
        "Ele ama passar o tempo livre dele com os filhos pequenos nos fins de semana.",
      jsx: (
        <>
          He <span className="text-blue-600 font-bold">loves to spend</span> his
          free time with his young children on weekends.
        </>
      ),
    },
    {
      english: "She spent her hard-earned money traveling abroad last year.",
      portuguese:
        "Ela gastou o dinheiro suado dela viajando para o exterior no ano passado.",
      jsx: (
        <>
          She <span className="text-blue-600 font-bold">spent</span> her
          hard-earned money <span className="text-blue-600 font-bold">traveling</span>{" "}
          abroad last year.
        </>
      ),
    },
    {
      english:
        "He wants to travel to several foreign countries next year with friends.",
      portuguese:
        "Ele quer viajar para vários países estrangeiros no próximo ano com amigos.",
      jsx: (
        <>
          He <span className="text-blue-600 font-bold">wants to travel</span> to
          several foreign countries next year with friends.
        </>
      ),
    },
    {
      english:
        "We prefer to travel by plane because it is much faster and safer.",
      portuguese:
        "Nós preferimos viajar de avião porque é muito mais rápido e seguro.",
      jsx: (
        <>
          We <span className="text-blue-600 font-bold">prefer to travel</span> by
          plane because it is much faster and safer.
        </>
      ),
    },
    {
      english:
        "We can travel together next month. What do you think about that plan?",
      portuguese:
        "Nós podemos viajar juntos no mês que vem. O que você acha desse plano?",
      jsx: (
        <>
          We <span className="text-blue-600 font-bold">can travel</span> together
          next month. What do you think about that plan?
        </>
      ),
    },
    {
      english:
        "Can you write your full name on the luggage tag, please?",
      portuguese:
        "Você pode escrever seu nome completo na etiqueta da bagagem, por favor?",
      jsx: (
        <>
          Can you <span className="text-blue-600 font-bold">write</span> your
          full name on the <span className="text-blue-600 font-bold">luggage tag</span>,
          please?
        </>
      ),
    },
    {
      english:
        "Can we go to a completely different destination this summer?",
      portuguese:
        "Nós podemos ir para um destino completamente diferente neste verão?",
      jsx: (
        <>
          Can we <span className="text-blue-600 font-bold">go</span> to a
          completely different{" "}
          <span className="text-blue-600 font-bold">destination</span> this
          summer?
        </>
      ),
    },
    {
      english:
        "Can we go sightseeing around the historic city center today?",
      portuguese:
        "Nós podemos visitar os pontos turísticos ao redor do centro histórico hoje?",
      jsx: (
        <>
          Can we <span className="text-blue-600 font-bold">go sightseeing</span>{" "}
          around the historic city center today?
        </>
      ),
    },
    {
      english:
        "When can you buy the all-inclusive vacation package?",
      portuguese:
        "Quando você pode comprar o pacote de viagem com tudo incluído?",
      jsx: (
        <>
          When can you <span className="text-blue-600 font-bold">buy</span> the
          all-inclusive{" "}
          <span className="text-blue-600 font-bold">vacation package</span>?
        </>
      ),
    },
    {
      english:
        "How many tourists can you take with you on the crowded bus?",
      portuguese:
        "Quantos turistas você consegue levar com você no ônibus lotado?",
      jsx: (
        <>
          How many <span className="text-blue-600 font-bold">tourists</span> can
          you <span className="text-blue-600 font-bold">take</span> with you on
          the crowded bus?
        </>
      ),
    },
    {
      english:
        "What time can we go home after the long guided tour?",
      portuguese:
        "Que horas podemos ir para casa depois da longa excursão guiada?",
      jsx: (
        <>
          What time <span className="text-blue-600 font-bold">can we go home</span>{" "}
          after the long guided tour?
        </>
      ),
    },
  ];

  // ========== WRAP UP SUBSTITUTION (formerly Check It Out – Image 9/1) ==========
  const wrapUpSubstitution: SubstitutionExercise[] = [
    {
      key: "wrap-1",
      original: "I traveled for leisure to the beach last summer. / on business / to the mountains",
      options: [
        {
          label: "for leisure",
          replacement: "I traveled for leisure to the beach last summer.",
          pt: "Eu viajei a lazer para a praia no verão passado.",
        },
        {
          label: "on business",
          replacement: "I traveled on business to the beach last summer.",
          pt: "Eu viajei a trabalho para a praia no verão passado.",
        },
        {
          label: "to the mountains",
          replacement: "I traveled for leisure to the mountains last summer.",
          pt: "Eu viajei a lazer para as montanhas no verão passado.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "wrap-2",
      original: "Where do you come from? I come from the U.K. / Brazil / Canada",
      options: [
        {
          label: "the U.K.",
          replacement: "Where do you come from? I come from the U.K.",
          pt: "De onde você é? Eu sou do Reino Unido.",
        },
        {
          label: "Brazil",
          replacement: "Where do you come from? I come from Brazil.",
          pt: "De onde você é? Eu sou do Brasil.",
        },
        {
          label: "Canada",
          replacement: "Where do you come from? I come from Canada.",
          pt: "De onde você é? Eu sou do Canadá.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "wrap-3",
      original: "I spent a lot of time at the baggage claim. / at the airport / at the hotel",
      options: [
        {
          label: "at the baggage claim",
          replacement: "I spent a lot of time at the baggage claim.",
          pt: "Eu passei muito tempo na esteira de bagagem.",
        },
        {
          label: "at the airport",
          replacement: "I spent a lot of time at the airport.",
          pt: "Eu passei muito tempo no aeroporto.",
        },
        {
          label: "at the hotel",
          replacement: "I spent a lot of time at the hotel.",
          pt: "Eu passei muito tempo no hotel.",
        },
      ],
      currentIndex: 0,
    },
    {
      key: "wrap-4",
      original: "We took a guided tour and loved the main attraction. / the beach resort / the cruise",
      options: [
        {
          label: "the main attraction",
          replacement: "We took a guided tour and loved the main attraction.",
          pt: "Nós fizemos uma excursão guiada e amamos a principal atração.",
        },
        {
          label: "the beach resort",
          replacement: "We took a guided tour and loved the beach resort.",
          pt: "Nós fizemos uma excursão guiada e amamos o resort da praia.",
        },
        {
          label: "the cruise",
          replacement: "We took a guided tour and loved the cruise.",
          pt: "Nós fizemos uma excursão guiada e amamos o cruzeiro.",
        },
      ],
      currentIndex: 0,
    },
  ];

  // Frases principais de Speak Like a Native (front)
  const speakLikeNativeFront = [
    {
      en: "Where's the baggage claim?",
      pt: "Onde é a esteira de bagagem?",
    },
    {
      en: "I want to go on a cruise on vacation.",
      pt: "Eu quero fazer um cruzeiro nas minhas férias.",
    },
    {
      en: "I love to go sightseeing.",
      pt: "Eu adoro visitar pontos turísticos.",
    },
    {
      en: "I want to take a lot of pictures!",
      pt: "Eu quero tirar muitas fotos!",
    },
    {
      en: "Can you call the travel agent today?",
      pt: "Você pode ligar para o agente de viagem hoje?",
    },
    {
      en: "Can you take a picture for me, please?",
      pt: "Você pode tirar uma foto para mim, por favor?",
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
            ✈️ Lesson 57 - Hobbies & Traveling
          </h1>
          <SpeakSentence
            text="Learn to talk about traveling, spending time, past experiences, and making plans for your next adventure."
            className="text-xl text-gray-700 max-w-3xl mx-auto mb-8"
          >
            📚 Learn to talk about traveling, spending time, past experiences,
            and making plans for your next adventure.
          </SpeakSentence>
          <div className="w-64 h-64 mx-auto">
            <img
              src={mainImage}
              alt="Traveling and hobbies"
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
              text="Click on the verbs to hear the pronunciation and practice their present and past forms"
              className="text-md text-gray-600 mb-4 italic"
            >
              🎧 Click on the verbs to hear the pronunciation and practice their
              present and past forms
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
                The travel agent was very helpful. / She spent her money
                traveling abroad. / The tourists are in the resort.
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

        {/* ===================== SECTION 3 – SPEAK LIKE A NATIVE ===================== */}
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
              text="Practice natural phrases for traveling, sightseeing, and going on a cruise"
              className="text-md text-gray-600 mb-4 italic"
            >
              💬 Practice natural phrases for traveling, sightseeing, and going
              on a cruise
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
                alt="Grammar Reference - Can, Can't, Could"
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
                📚 CAN / COULD (Ability & Permission)
              </h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl p-4 border-l-4 border-blue-500">
                  <h4 className="text-lg font-bold text-blue-700 mb-2">
                    ✅ CAN (Present)
                  </h4>
                  <p className="text-gray-700 text-sm">
                    Use para dizer que você <strong>pode/consegue</strong> fazer
                    algo no presente.
                  </p>
                  <p className="text-gray-700 text-sm mt-1">
                    👍 <strong>Can you call the travel agent?</strong>
                  </p>
                </div>
                <div className="bg-white rounded-xl p-4 border-l-4 border-red-500">
                  <h4 className="text-lg font-bold text-red-700 mb-2">
                    ❌ CANNOT / CAN'T
                  </h4>
                  <p className="text-gray-700 text-sm">
                    Use para dizer que você <strong>não pode</strong> fazer algo.
                  </p>
                  <p className="text-gray-700 text-sm mt-1">
                    👎 <strong>You cannot put your luggage here.</strong>
                  </p>
                </div>
                <div className="bg-white rounded-xl p-4 border-l-4 border-green-500">
                  <h4 className="text-lg font-bold text-green-700 mb-2">
                    🕰️ COULD (Past Ability / Permission)
                  </h4>
                  <p className="text-gray-700 text-sm">
                    Use para dizer que você <strong>conseguia/podia</strong> no
                    passado.
                  </p>
                  <p className="text-gray-700 text-sm mt-1">
                    👍 <strong>Could we change the ticket yesterday?</strong>
                  </p>
                </div>
              </div>
              <p className="text-center text-gray-500 text-xs mt-4 italic">
                Lembre-se: "can" e "could" são sempre seguidos do verbo na forma
                base!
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

        {/* ===================== SECTION 5 – MAKE IT YOURS (formerly Real Life) ===================== */}
        <div className="bg-white border-2 border-blue-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 MAKE IT YOURS</h2>
              <PencilIcon onClick={() => openNoteModal("Make It Yours")} />
            </div>
            <div className="text-sm text-blue-100">
              Practice real-life situations
            </div>
          </div>

          <div className="p-8">
            <div className="bg-blue-50 rounded-[20px] p-6">
              <div className="flex flex-col lg:flex-row gap-8">
                <div className="lg:w-2/3 space-y-4">
                  {makeItYoursSentences.map((sentence, index) => (
                    <div key={index} className="group">
                      <div className="flex items-start">
                        <SpeakSentence
                          text={sentence.english}
                          className="text-base font-medium"
                        >
                          {index + 1}. {sentence.jsx || sentence.english}
                        </SpeakSentence>
                      </div>
                      <p className="text-sm text-gray-600 mt-0.5 ml-6">
                        {sentence.portuguese}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="lg:w-1/3 flex flex-col gap-4">
                  <div className="bg-white rounded-2xl p-4 shadow-md h-full">
                    <div className="relative h-40 w-full">
                      <img
                        src={talkImage}
                        alt="Travel planning"
                        className="rounded-xl object-cover w-full h-full"
                      />
                    </div>
                    <p className="text-center mt-2 text-gray-700 italic">
                      Spending time and traveling
                    </p>
                  </div>
                  <div className="bg-white rounded-2xl p-4 shadow-md h-full">
                    <div className="relative h-40 w-full">
                      <img
                        src={watchImage}
                        alt="Sightseeing and tours"
                        className="rounded-xl object-cover w-full h-full"
                      />
                    </div>
                    <p className="text-center mt-2 text-gray-700 italic">
                      Asking about tours and destinations
                    </p>
                  </div>
                  <div className="bg-white rounded-2xl p-4 shadow-md h-full">
                    <div className="relative h-40 w-full">
                      <img
                        src={opinionImage}
                        alt="Vacation package"
                        className="rounded-xl object-cover w-full h-full"
                      />
                    </div>
                    <p className="text-center mt-2 text-gray-700 italic">
                      Making travel plans and arrangements
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===================== SECTION 6 – WRAP UP (formerly Check It Out) ===================== */}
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
              🗣️ Practice the key expressions and question patterns from Lesson
              57!
            </p>

            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div className="bg-white p-5 rounded-2xl shadow-md border border-indigo-200">
                <p className="text-2xl font-bold text-indigo-600">
                  to spend / spent
                </p>
                <p className="text-gray-500">
                  = gastar, passar (tempo, dinheiro)
                </p>
                <p className="mt-2 text-gray-700">
                  ✨ She <strong>spends</strong> her money traveling.
                </p>
                <p className="text-gray-700">
                  ✨ He <strong>spent</strong> time at the beach last summer.
                </p>
              </div>
              <div className="bg-white p-5 rounded-2xl shadow-md border border-indigo-200">
                <p className="text-2xl font-bold text-indigo-600">
                  to travel / traveled
                </p>
                <p className="text-gray-500">= viajar</p>
                <p className="mt-2 text-gray-700">
                  ✨ We <strong>travel</strong> on business every year.
                </p>
                <p className="text-gray-700">
                  ✨ I <strong>traveled</strong> for leisure to the beach.
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div className="bg-green-800 text-white p-5 rounded-2xl">
                <h3 className="font-bold text-lg mb-3 text-yellow-300">
                  TRAVEL EXPRESSIONS
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="p-3 bg-green-700 rounded-lg">
                    <p className="font-bold">to travel for leisure</p>
                    <p className="text-green-200">viajar a lazer</p>
                  </div>
                  <div className="p-3 bg-green-700 rounded-lg">
                    <p className="font-bold">to travel on business</p>
                    <p className="text-green-200">viajar a trabalho</p>
                  </div>
                  <div className="p-3 bg-green-700 rounded-lg">
                    <p className="font-bold">Where do you come from?</p>
                    <p className="text-green-200">De onde você é?</p>
                  </div>
                  <div className="p-3 bg-green-700 rounded-lg">
                    <p className="font-bold">I come from the U.K.</p>
                    <p className="text-green-200">Eu sou do Reino Unido.</p>
                  </div>
                </div>
              </div>

              <div className="bg-red-800 text-white p-5 rounded-2xl">
                <h3 className="font-bold text-lg mb-3 text-yellow-300">
                  TRAVEL QUESTIONS
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="p-3 bg-red-700 rounded-lg">
                    <p className="font-bold">Where's the baggage claim?</p>
                    <p className="text-red-200">Onde é a esteira de bagagem?</p>
                  </div>
                  <div className="p-3 bg-red-700 rounded-lg">
                    <p className="font-bold">Can we go on this tour?</p>
                    <p className="text-red-200">
                      Nós podemos ir nessa excursão?
                    </p>
                  </div>
                  <div className="p-3 bg-red-700 rounded-lg">
                    <p className="font-bold">How much can we spend?</p>
                    <p className="text-red-200">Quanto podemos gastar?</p>
                  </div>
                  <div className="p-3 bg-red-700 rounded-lg">
                    <p className="font-bold">Can you call the travel agent?</p>
                    <p className="text-red-200">
                      Você pode ligar para o agente de viagem?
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
            onClick={() => router.push("/cursos/lesson56")}
            className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-8 rounded-full transition-colors"
          >
            &larr; Previous Lesson (56)
          </button>
          <button
            onClick={() => router.push("/cursos/lesson58")}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-full transition-colors"
          >
            Next Lesson (58) &rarr;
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