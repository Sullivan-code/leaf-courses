"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Volume2, Eye, EyeOff, Zap, Wrench, Heart, Stethoscope, Syringe,
  Thermometer, Pill, Activity, ShieldCheck, AlertCircle, BookOpen,
  User, Save, CheckCircle, HelpCircle, ClipboardList, Bed, Droplet,
  Sparkles, Coffee, Clock, Star,
} from "lucide-react";

type SectionKey =
  | "vocab1" | "tools" | "symptoms" | "story1"
  | "vocab2" | "tools2" | "curious" | "story2";

interface NoteModalState {
  isOpen: boolean;
  sectionTitle: string;
  noteContent: string;
}

// ============================================
// SPEECH SYSTEM – AMERICAN FEMALE VOICE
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
  if (americanFemaleVoices.length > 0) utterance.voice = americanFemaleVoices[0];
  else if (americanVoices.length > 0) utterance.voice = americanVoices[0];
  window.speechSynthesis.speak(utterance);
};

const SpeakText = ({ text, children, className = "", showIcon = true }: SpeakTextProps) => (
  <button
    onClick={() => speakEnglish(text, 0.9)}
    className={`inline-flex items-center gap-1 cursor-pointer hover:bg-teal-100 px-1 rounded transition-colors group ${className}`}
    title="Click to hear American pronunciation"
  >
    {children || text}
    {showIcon && (
      <Volume2
        size={12}
        className="opacity-0 group-hover:opacity-100 transition-opacity text-teal-600"
      />
    )}
  </button>
);

const SpeakSentence = ({ text, children, className = "" }: SpeakTextProps) => (
  <button
    onClick={() => {
      const speechText = children && typeof children === "string" ? children : text;
      speakEnglish(speechText, 0.85);
    }}
    className={`group cursor-pointer hover:bg-teal-50 px-1 rounded transition-colors text-left w-full ${className}`}
  >
    {children || text}
    <Volume2
      size={12}
      className="inline ml-1 opacity-0 group-hover:opacity-100 transition-opacity text-teal-500"
    />
  </button>
);

// ============================================
// NOTE MODAL
// ============================================
function NoteModal({
  isOpen, onClose, sectionTitle, initialNote, onSave,
}: {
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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" style={{ animation: "fadeIn 0.3s ease-out" }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">
        <div className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white py-4 px-6">
          <h3 className="text-xl font-bold">📝 Anotações – {sectionTitle}</h3>
          <p className="text-sm text-teal-100 mt-1">Escreva suas observações, dúvidas ou traduções</p>
        </div>
        <div className="p-6">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Escreva aqui suas anotações..."
            className="w-full h-64 p-4 border border-gray-300 rounded-xl focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200 resize-none"
          />
        </div>
        <div className="flex justify-end gap-3 p-6 pt-0">
          <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">Cancelar</button>
          <button onClick={handleSave} className="px-6 py-2 bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-full hover:from-teal-600 hover:to-cyan-700 transition-all duration-300">Salvar Anotação</button>
        </div>
      </div>
    </div>
  );
}

function PencilIcon({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="ml-3 text-white/70 hover:text-white transition-colors focus:outline-none"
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
// SUBSTITUTION EXERCISE
// ============================================
type OptionType = string | { label: string; replacement: string; translation?: string };

interface SubstitutionExercise {
  key: string;
  original: string;
  options: OptionType[];
  currentIndex: number;
}

function SubstitutionOptions({
  exercise, onOptionClick,
}: {
  exercise: SubstitutionExercise;
  onOptionClick: (key: string, index: number) => void;
}) {
  const [showEnglish, setShowEnglish] = useState(true);
  const [showTranslation, setShowTranslation] = useState(false);

  const isObjectOption = (opt: OptionType): opt is { label: string; replacement: string; translation?: string } =>
    typeof opt === "object" && opt !== null && "label" in opt && "replacement" in opt;

  const currentOption = exercise.options[exercise.currentIndex];
  let currentSentence: string;
  let currentTranslation: string | undefined;
  if (isObjectOption(currentOption)) {
    currentSentence = currentOption.replacement;
    currentTranslation = currentOption.translation;
  } else {
    currentSentence = String(currentOption);
  }

  const getOptionLabel = (opt: OptionType) => (isObjectOption(opt) ? opt.label : String(opt));
  const getOptionReplacement = (opt: OptionType) => (isObjectOption(opt) ? opt.replacement : String(opt));

  return (
    <div className="bg-white p-4 rounded-lg border-2 border-teal-200">
      <div className="flex items-start justify-between mb-2">
        <p className="text-teal-700 font-semibold block text-sm md:text-base">{exercise.original}</p>
        <div className="flex items-center gap-1 ml-2 flex-shrink-0">
          {showEnglish && currentTranslation && (
            <button
              onClick={() => setShowTranslation((p) => !p)}
              className="px-2 py-1 text-[10px] md:text-xs rounded-full bg-teal-100 text-teal-700 hover:bg-teal-200 transition-colors font-bold"
            >
              {showTranslation ? "🇧🇷 Ocultar" : "🇧🇷 Ver tradução"}
            </button>
          )}
          <button
            onClick={() => setShowEnglish((p) => !p)}
            className="p-1 rounded hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700"
            title={showEnglish ? "Ocultar resposta em inglês" : "Mostrar resposta em inglês"}
          >
            {showEnglish ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      {showEnglish && (
        <div className="mb-3 p-3 bg-teal-50 rounded-md border border-teal-100">
          <SpeakSentence text={currentSentence} className="text-teal-800 font-semibold" />
          {showTranslation && currentTranslation && (
            <p className="text-gray-600 text-sm mt-2 border-t border-teal-200 pt-2">🇧🇷 {currentTranslation}</p>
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
                ? "bg-gradient-to-r from-teal-500 to-cyan-600 text-white shadow-md"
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
// HIGHLIGHTED PHRASE
// ============================================
function HighlightedPhrase({ text, greenWords, translation }: { text: string; greenWords: string[]; translation: string }) {
  const [showTranslation, setShowTranslation] = useState(false);
  const words = text.split(/(\s+)/);
  const parts = words.map((word, i) => {
    const cleanWord = word.replace(/[.,!?;:]/g, "");
    if (greenWords.some((gw) => cleanWord.toLowerCase() === gw.toLowerCase())) {
      return <span key={i} className="text-teal-600 font-bold">{word}</span>;
    }
    return <span key={i}>{word}</span>;
  });

  return (
    <div className="bg-white p-4 rounded-lg border-2 border-teal-200">
      <div className="mb-2">
        <SpeakSentence text={text} className="text-base md:text-lg font-medium text-gray-800">
          {parts}
        </SpeakSentence>
      </div>
      <button
        onClick={() => setShowTranslation((p) => !p)}
        className="text-xs px-2 py-1 rounded-full bg-teal-100 text-teal-700 hover:bg-teal-200 transition-colors font-bold mb-2"
      >
        {showTranslation ? "🇧🇷 Ocultar tradução" : "🇧🇷 Ver tradução"}
      </button>
      {showTranslation && (
        <p className="text-sm text-gray-600 border-t border-teal-100 pt-2">🇧🇷 {translation}</p>
      )}
    </div>
  );
}

// ============================================
// SYMPTOM QUESTION CARD (interactive multiple choice)
// ============================================
interface SymptomOption {
  text: string;
  textPt: string;
  correct: boolean;
  explanation: string;
  explanationPt: string;
}

function SymptomQuestionCard({
  index, question, questionPt, options,
}: {
  index: number;
  question: string;
  questionPt: string;
  options: SymptomOption[];
}) {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <div className="bg-white rounded-2xl border-2 border-teal-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className="bg-gradient-to-r from-teal-500 to-cyan-600 px-5 py-3">
        <div className="flex items-start gap-2">
          <span className="bg-white text-teal-600 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
            {index}
          </span>
          <div className="flex-1">
            <SpeakSentence text={question} className="text-white font-semibold text-sm md:text-base">
              {question}
            </SpeakSentence>
            <p className="text-teal-100 text-xs mt-1 italic">🇧🇷 {questionPt}</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-2">
        {options.map((opt, i) => {
          const isSelected = selected === i;
          const show = selected !== null;
          return (
            <button
              key={i}
              onClick={() => setSelected(i)}
              disabled={show}
              className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                show && isSelected
                  ? opt.correct
                    ? "bg-green-50 border-green-400"
                    : "bg-red-50 border-red-400"
                  : show && opt.correct
                  ? "bg-green-50 border-green-200"
                  : "bg-gray-50 border-gray-200 hover:border-teal-300"
              }`}
            >
              <div className="flex items-start gap-2">
                {show && isSelected && (
                  opt.correct ? (
                    <CheckCircle className="text-green-600 flex-shrink-0 mt-0.5" size={16} />
                  ) : (
                    <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={16} />
                  )
                )}
                <div className="flex-1">
                  <SpeakText text={opt.text} className="text-gray-800 font-medium text-sm">
                    {opt.text}
                  </SpeakText>
                  <p className="text-gray-500 text-xs mt-0.5">{opt.textPt}</p>
                  {show && isSelected && (
                    <p className={`text-xs mt-2 font-medium ${opt.correct ? "text-green-700" : "text-red-700"}`}>
                      {opt.correct ? "✅ " : "❌ "}
                      {opt.explanation}
                      <br />
                      <span className="text-gray-600">🇧🇷 {opt.explanationPt}</span>
                    </p>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================
// STORY QUESTION with save
// ============================================
function StoryQuestionBox({
  id, number, question, questionPt, savedAnswer, onSave,
}: {
  id: string;
  number: number;
  question: string;
  questionPt: string;
  savedAnswer: string;
  onSave: (id: string, answer: string) => void;
}) {
  const [answer, setAnswer] = useState(savedAnswer || "");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    onSave(id, answer);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="bg-white p-4 rounded-xl border-2 border-teal-200">
      <div className="flex items-start gap-2 mb-2">
        <span className="bg-teal-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
          {number}
        </span>
        <div className="flex-1">
          <SpeakSentence text={question} className="text-teal-800 font-semibold text-sm">
            {question}
          </SpeakSentence>
          <p className="text-gray-500 text-xs mt-0.5 italic">🇧🇷 {questionPt}</p>
        </div>
      </div>
      <textarea
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        placeholder="Write your answer here in English... / Escreva sua resposta aqui em inglês..."
        className="w-full h-24 p-3 border border-teal-200 rounded-lg focus:border-teal-500 focus:outline-none resize-none text-sm"
      />
      <div className="flex justify-end items-center gap-2 mt-2">
        {saved && <span className="text-green-600 text-xs font-medium">✅ Salvo!</span>}
        <button
          onClick={handleSave}
          className="flex items-center gap-1 px-3 py-1 bg-teal-500 text-white rounded-full text-xs font-bold hover:bg-teal-600 transition-colors"
        >
          <Save size={12} /> Save Answer
        </button>
      </div>
    </div>
  );
}

// ============================================
// MAIN COMPONENT
// ============================================
export default function LessonNursingEnglish() {
  const router = useRouter();
  const [openDrills, setOpenDrills] = useState<Record<SectionKey, boolean>>({
    vocab1: false, tools: false, symptoms: false, story1: false,
    vocab2: false, tools2: false, curious: false, story2: false,
  });

  const [noteModal, setNoteModal] = useState<NoteModalState>({
    isOpen: false, sectionTitle: "", noteContent: "",
  });
  const [savedNotes, setSavedNotes] = useState<Record<string, string>>({});
  const [substitutionState, setSubstitutionState] = useState<Record<string, number>>({});
  const [savedStoryAnswers, setSavedStoryAnswers] = useState<Record<string, string>>({});

  const [isNurse1ModalOpen, setIsNurse1ModalOpen] = useState(false);
  const [isNurse2ModalOpen, setIsNurse2ModalOpen] = useState(false);

  const toggleDrill = (section: SectionKey) =>
    setOpenDrills((prev) => ({ ...prev, [section]: !prev[section] }));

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

  const saveStoryAnswer = (id: string, answer: string) => {
    setSavedStoryAnswers((prev) => ({ ...prev, [id]: answer }));
  };

  useEffect(() => {
    if (typeof window !== "undefined") window.speechSynthesis.getVoices();
  }, []);

  // ===== IMAGENS =====
  const nurse1 = "https://github.com/Sullivan-code/english-audios/blob/main/nurse1.png?raw=true";
  const nurse2 = "https://github.com/Sullivan-code/english-audios/blob/main/nurse2.png?raw=true";

  // ============================================================
  // LESSON 1 – NURSES VOCABULARY (substitution)
  // ============================================================
  const vocab1Substitution: SubstitutionExercise[] = [
    {
      key: "v1-1",
      original: "Eu cuido dos pacientes no meu turno. / ela / nós",
      options: [
        { label: "Eu", replacement: "I take care of the patients on my shift.", translation: "Eu cuido dos pacientes no meu turno." },
        { label: "Ela", replacement: "She takes care of the patients on her shift.", translation: "Ela cuida dos pacientes no turno dela." },
        { label: "Nós", replacement: "We take care of the patients on our shift.", translation: "Nós cuidamos dos pacientes no nosso turno." },
      ],
      currentIndex: 0,
    },
    {
      key: "v1-2",
      original: "Eu verifico os sinais vitais de manhã. / à noite / a cada duas horas",
      options: [
        { label: "de manhã", replacement: "I check the vital signs in the morning.", translation: "Eu verifico os sinais vitais de manhã." },
        { label: "à noite", replacement: "I check the vital signs at night.", translation: "Eu verifico os sinais vitais à noite." },
        { label: "a cada duas horas", replacement: "I check the vital signs every two hours.", translation: "Eu verifico os sinais vitais a cada duas horas." },
      ],
      currentIndex: 0,
    },
    {
      key: "v1-3",
      original: "Eu dou a medicação para o paciente. / a injeção / o soro",
      options: [
        { label: "a medicação", replacement: "I give the medication to the patient.", translation: "Eu dou a medicação para o paciente." },
        { label: "a injeção", replacement: "I give the injection to the patient.", translation: "Eu dou a injeção para o paciente." },
        { label: "o soro", replacement: "I give the IV drip to the patient.", translation: "Eu dou o soro (IV) para o paciente." },
      ],
      currentIndex: 0,
    },
    {
      key: "v1-4",
      original: "Eu troco o curativo da ferida. / a bandagem / a gaze",
      options: [
        { label: "o curativo", replacement: "I change the wound dressing.", translation: "Eu troco o curativo da ferida." },
        { label: "a bandagem", replacement: "I change the bandage.", translation: "Eu troco a bandagem." },
        { label: "a gaze", replacement: "I change the gauze.", translation: "Eu troco a gaze." },
      ],
      currentIndex: 0,
    },
    {
      key: "v1-5",
      original: "Eu faço a passagem de plantão para a próxima equipe. / para a enfermeira / para o médico",
      options: [
        { label: "a próxima equipe", replacement: "I do the handover for the next team.", translation: "Eu faço a passagem de plantão para a próxima equipe." },
        { label: "a enfermeira", replacement: "I do the handover for the nurse.", translation: "Eu faço a passagem de plantão para a enfermeira." },
        { label: "o médico", replacement: "I do the handover for the doctor.", translation: "Eu faço a passagem de plantão para o médico." },
      ],
      currentIndex: 0,
    },
    {
      key: "v1-6",
      original: "Eu anoto as informações no prontuário. / no computador / no quadro",
      options: [
        { label: "no prontuário", replacement: "I write the information on the chart.", translation: "Eu anoto as informações no prontuário." },
        { label: "no computador", replacement: "I write the information on the computer.", translation: "Eu anoto as informações no computador." },
        { label: "no quadro", replacement: "I write the information on the board.", translation: "Eu anoto as informações no quadro." },
      ],
      currentIndex: 0,
    },
    {
      key: "v1-7",
      original: "Eu ajudo o paciente com a higiene. / com a alimentação / com o banho",
      options: [
        { label: "com a higiene", replacement: "I help the patient with hygiene.", translation: "Eu ajudo o paciente com a higiene." },
        { label: "com a alimentação", replacement: "I help the patient with feeding.", translation: "Eu ajudo o paciente com a alimentação." },
        { label: "com o banho", replacement: "I help the patient with the bath.", translation: "Eu ajudo o paciente com o banho." },
      ],
      currentIndex: 0,
    },
    {
      key: "v1-8",
      original: "Eu monitoro a pressão arterial do paciente. / a temperatura / a saturação",
      options: [
        { label: "a pressão arterial", replacement: "I monitor the patient's blood pressure.", translation: "Eu monitoro a pressão arterial do paciente." },
        { label: "a temperatura", replacement: "I monitor the patient's temperature.", translation: "Eu monitoro a temperatura do paciente." },
        { label: "a saturação", replacement: "I monitor the patient's oxygen level.", translation: "Eu monitoro a saturação de oxigênio do paciente." },
      ],
      currentIndex: 0,
    },
  ];

  // ============================================================
  // LESSON 1 – TOOLS AND EQUIPMENT (substitution)
  // ============================================================
  const toolsSubstitution: SubstitutionExercise[] = [
    {
      key: "t-1",
      original: "Eu uso o estetoscópio para ouvir o coração. / os pulmões",
      options: [
        { label: "o coração", replacement: "I use the stethoscope to listen to the heart.", translation: "Eu uso o estetoscópio para ouvir o coração." },
        { label: "os pulmões", replacement: "I use the stethoscope to listen to the lungs.", translation: "Eu uso o estetoscópio para ouvir os pulmões." },
      ],
      currentIndex: 0,
    },
    {
      key: "t-2",
      original: "Eu meço a febre com o termômetro. / a temperatura",
      options: [
        { label: "a febre", replacement: "I measure the fever with the thermometer.", translation: "Eu meço a febre com o termômetro." },
        { label: "a temperatura", replacement: "I measure the temperature with the thermometer.", translation: "Eu meço a temperatura com o termômetro." },
      ],
      currentIndex: 0,
    },
    {
      key: "t-3",
      original: "Eu aplico a injeção com uma seringa. / com uma agulha",
      options: [
        { label: "uma seringa", replacement: "I give the injection with a syringe.", translation: "Eu aplico a injeção com uma seringa." },
        { label: "uma agulha", replacement: "I give the injection with a needle.", translation: "Eu aplico a injeção com uma agulha." },
      ],
      currentIndex: 0,
    },
    {
      key: "t-4",
      original: "Eu meço a pressão com o esfigmomanômetro. / com o aparelho de pressão",
      options: [
        { label: "esfigmomanômetro", replacement: "I measure the blood pressure with the blood pressure cuff.", translation: "Eu meço a pressão com o esfigmomanômetro." },
        { label: "aparelho de pressão", replacement: "I measure the blood pressure with the pressure device.", translation: "Eu meço a pressão com o aparelho de pressão." },
      ],
      currentIndex: 0,
    },
    {
      key: "t-5",
      original: "Eu coloco o soro no suporte de soro. / na bomba de infusão",
      options: [
        { label: "suporte de soro", replacement: "I hang the IV bag on the IV pole.", translation: "Eu coloco o soro no suporte de soro." },
        { label: "bomba de infusão", replacement: "I hang the IV bag on the IV pump.", translation: "Eu coloco o soro na bomba de infusão." },
      ],
      currentIndex: 0,
    },
    {
      key: "t-6",
      original: "Eu limpo a ferida com gaze e soro fisiológico. / com algodão",
      options: [
        { label: "gaze", replacement: "I clean the wound with gauze and saline.", translation: "Eu limpo a ferida com gaze e soro fisiológico." },
        { label: "algodão", replacement: "I clean the wound with cotton and saline.", translation: "Eu limpo a ferida com algodão e soro fisiológico." },
      ],
      currentIndex: 0,
    },
    {
      key: "t-7",
      original: "Eu uso luvas para examinar o paciente. / uma máscara",
      options: [
        { label: "luvas", replacement: "I use gloves to examine the patient.", translation: "Eu uso luvas para examinar o paciente." },
        { label: "máscara", replacement: "I use a mask to examine the patient.", translation: "Eu uso uma máscara para examinar o paciente." },
      ],
      currentIndex: 0,
    },
    {
      key: "t-8",
      original: "Eu verifico a saturação com o oxímetro. / o pulso",
      options: [
        { label: "a saturação", replacement: "I check the oxygen level with the pulse oximeter.", translation: "Eu verifico a saturação com o oxímetro." },
        { label: "o pulso", replacement: "I check the pulse with the pulse oximeter.", translation: "Eu verifico o pulso com o oxímetro." },
      ],
      currentIndex: 0,
    },
    {
      key: "t-9",
      original: "Eu uso a cadeira de rodas para transportar o paciente. / a maca",
      options: [
        { label: "cadeira de rodas", replacement: "I use the wheelchair to transport the patient.", translation: "Eu uso a cadeira de rodas para transportar o paciente." },
        { label: "maca", replacement: "I use the stretcher to transport the patient.", translation: "Eu uso a maca para transportar o paciente." },
      ],
      currentIndex: 0,
    },
    {
      key: "t-10",
      original: "Eu preparo a bandagem e o esparadrapo. / a gaze e o esparadrapo",
      options: [
        { label: "bandagem", replacement: "I prepare the bandage and the medical tape.", translation: "Eu preparo a bandagem e o esparadrapo." },
        { label: "gaze", replacement: "I prepare the gauze and the medical tape.", translation: "Eu preparo a gaze e o esparadrapo." },
      ],
      currentIndex: 0,
    },
    {
      key: "t-11",
      original: "Eu uso a máscara de oxigênio quando o paciente precisa. / o cateter",
      options: [
        { label: "máscara de oxigênio", replacement: "I use the oxygen mask when the patient needs it.", translation: "Eu uso a máscara de oxigênio quando o paciente precisa." },
        { label: "cateter", replacement: "I use the catheter when the patient needs it.", translation: "Eu uso o cateter quando o paciente precisa." },
      ],
      currentIndex: 0,
    },
    {
      key: "t-12",
      original: "Eu verifico o monitor do paciente. / o desfibrilador",
      options: [
        { label: "monitor", replacement: "I check the patient's monitor.", translation: "Eu verifico o monitor do paciente." },
        { label: "desfibrilador", replacement: "I check the defibrillator.", translation: "Eu verifico o desfibrilador." },
      ],
      currentIndex: 0,
    },
  ];

  // ============================================================
  // LESSON 1 – 20 SYMPTOM QUESTIONS
  // ============================================================
  const symptomQuestions: { question: string; questionPt: string; options: SymptomOption[] }[] = [
    {
      question: "A patient has a fever of 39°C. What do you do first?",
      questionPt: "Um paciente tem febre de 39°C. O que você faz primeiro?",
      options: [
        { text: "Give water and inform the doctor.", textPt: "Dar água e informar o médico.", correct: true, explanation: "Correct! Keep the patient hydrated and report the high fever.", explanationPt: "Correto! Mantenha o paciente hidratado e reporte a febre alta." },
        { text: "Ignore it because fever is normal.", textPt: "Ignorar porque febre é normal.", correct: false, explanation: "A high fever needs attention.", explanationPt: "Uma febre alta precisa de atenção." },
        { text: "Give strong medication without asking.", textPt: "Dar medicação forte sem perguntar.", correct: false, explanation: "Never give medication without a prescription.", explanationPt: "Nunca dê medicação sem prescrição." },
      ],
    },
    {
      question: "A patient says he has chest pain. What do you do?",
      questionPt: "Um paciente diz que tem dor no peito. O que você faz?",
      options: [
        { text: "Tell him to walk and see if it stops.", textPt: "Dizer para ele caminhar e ver se passa.", correct: false, explanation: "Chest pain can be serious — do not tell him to walk.", explanationPt: "Dor no peito pode ser grave — não mande ele caminhar." },
        { text: "Check vital signs and call the doctor immediately.", textPt: "Verificar sinais vitais e chamar o médico imediatamente.", correct: true, explanation: "Correct! Chest pain may be a heart problem.", explanationPt: "Correto! Dor no peito pode ser problema cardíaco." },
        { text: "Give him coffee and wait.", textPt: "Dar café e esperar.", correct: false, explanation: "Coffee can make it worse.", explanationPt: "Café pode piorar." },
      ],
    },
    {
      question: "A patient cannot breathe well. What is the priority?",
      questionPt: "Um paciente não consegue respirar bem. Qual é a prioridade?",
      options: [
        { text: "Check the oxygen level and give oxygen.", textPt: "Verificar a saturação e dar oxigênio.", correct: true, explanation: "Correct! Airway and breathing come first.", explanationPt: "Correto! Vias aéreas e respiração vêm primeiro." },
        { text: "Ask the patient to eat something.", textPt: "Pedir ao paciente para comer algo.", correct: false, explanation: "Food is not the priority.", explanationPt: "Comida não é prioridade." },
        { text: "Wait for the next shift.", textPt: "Esperar o próximo turno.", correct: false, explanation: "Breathing problems are emergencies.", explanationPt: "Problemas respiratórios são emergências." },
      ],
    },
    {
      question: "A patient is bleeding from a small cut. What do you do first?",
      questionPt: "Um paciente está sangrando de um corte pequeno. O que você faz primeiro?",
      options: [
        { text: "Apply pressure with sterile gauze.", textPt: "Aplicar pressão com gaze estéril.", correct: true, explanation: "Correct! Pressure stops the bleeding.", explanationPt: "Correto! Pressão para o sangramento." },
        { text: "Give the patient water.", textPt: "Dar água ao paciente.", correct: false, explanation: "Water does not stop bleeding.", explanationPt: "Água não para o sangramento." },
        { text: "Leave the wound open.", textPt: "Deixar a ferida aberta.", correct: false, explanation: "Always cover the wound.", explanationPt: "Sempre cubra a ferida." },
      ],
    },
    {
      question: "A patient refuses medication. What do you do?",
      questionPt: "Um paciente recusa a medicação. O que você faz?",
      options: [
        { text: "Force the medication.", textPt: "Forçar a medicação.", correct: false, explanation: "Never force — respect the patient's rights.", explanationPt: "Nunca force — respeite os direitos do paciente." },
        { text: "Ask why and inform the doctor.", textPt: "Perguntar por quê e informar o médico.", correct: true, explanation: "Correct! Understand the reason and report.", explanationPt: "Correto! Entenda o motivo e reporte." },
        { text: "Hide it in the food.", textPt: "Esconder na comida.", correct: false, explanation: "This is unethical.", explanationPt: "Isso é antiético." },
      ],
    },
    {
      question: "A patient falls on the floor. What do you do first?",
      questionPt: "Um paciente cai no chão. O que você faz primeiro?",
      options: [
        { text: "Help him stand up quickly.", textPt: "Ajudá-lo a levantar rapidamente.", correct: false, explanation: "Do not move him before checking for injuries.", explanationPt: "Não mova antes de checar ferimentos." },
        { text: "Check for injuries and call for help.", textPt: "Verificar ferimentos e chamar ajuda.", correct: true, explanation: "Correct! Assess before moving.", explanationPt: "Correto! Avalie antes de mover." },
        { text: "Tell him it is his fault.", textPt: "Dizer que a culpa é dele.", correct: false, explanation: "Be empathetic, not blaming.", explanationPt: "Seja empática, não culpe." },
      ],
    },
    {
      question: "A patient is very anxious before surgery. What do you do?",
      questionPt: "Um paciente está muito ansioso antes da cirurgia. O que você faz?",
      options: [
        { text: "Explain the procedure calmly and listen.", textPt: "Explicar o procedimento com calma e ouvir.", correct: true, explanation: "Correct! Communication reduces anxiety.", explanationPt: "Correto! Comunicação reduz ansiedade." },
        { text: "Tell him to stop worrying.", textPt: "Dizer para ele parar de se preocupar.", correct: false, explanation: "This does not help.", explanationPt: "Isso não ajuda." },
        { text: "Ignore the anxiety.", textPt: "Ignorar a ansiedade.", correct: false, explanation: "Emotional care matters.", explanationPt: "Cuidado emocional importa." },
      ],
    },
    {
      question: "A patient has low blood pressure. What do you do?",
      questionPt: "Um paciente tem pressão baixa. O que você faz?",
      options: [
        { text: "Lay the patient down and call the doctor.", textPt: "Deitar o paciente e chamar o médico.", correct: true, explanation: "Correct! Positioning and reporting help.", explanationPt: "Correto! Posicionar e reportar ajuda." },
        { text: "Tell him to run.", textPt: "Mandar ele correr.", correct: false, explanation: "Movement can be dangerous.", explanationPt: "Movimento pode ser perigoso." },
        { text: "Give him a strong coffee.", textPt: "Dar café forte.", correct: false, explanation: "Not the priority.", explanationPt: "Não é a prioridade." },
      ],
    },
    {
      question: "You see a colleague forget to wear gloves. What do you do?",
      questionPt: "Você vê uma colega esquecer as luvas. O que você faz?",
      options: [
        { text: "Say nothing.", textPt: "Não dizer nada.", correct: false, explanation: "This is a safety risk.", explanationPt: "Isso é um risco de segurança." },
        { text: "Remind her politely about PPE.", textPt: "Lembrar ela educadamente sobre EPI.", correct: true, explanation: "Correct! Speak up for safety.", explanationPt: "Correto! Fale sobre segurança." },
        { text: "Report her to the manager first.", textPt: "Reportar ao gerente primeiro.", correct: false, explanation: "Talk first, then escalate if needed.", explanationPt: "Converse primeiro, depois escale se preciso." },
      ],
    },
    {
      question: "A patient wants to leave the hospital early. What do you do?",
      questionPt: "Um paciente quer sair do hospital antes da alta. O que você faz?",
      options: [
        { text: "Let him go without documents.", textPt: "Deixar ele ir sem documentos.", correct: false, explanation: "This is a legal risk.", explanationPt: "Isso é risco legal." },
        { text: "Explain the risks and call the doctor.", textPt: "Explicar os riscos e chamar o médico.", correct: true, explanation: "Correct! Explain and report.", explanationPt: "Correto! Explique e reporte." },
        { text: "Lock the door.", textPt: "Trancar a porta.", correct: false, explanation: "You cannot lock a patient in.", explanationPt: "Você não pode trancar o paciente." },
      ],
    },
    {
      question: "A patient's IV is not dripping. What do you check?",
      questionPt: "O soro do paciente não está pingando. O que você verifica?",
      options: [
        { text: "The IV line, the bag, and the patient's arm.", textPt: "A linha do soro, a bolsa e o braço do paciente.", correct: true, explanation: "Correct! Check all parts.", explanationPt: "Correto! Verifique todas as partes." },
        { text: "Nothing — wait.", textPt: "Nada — esperar.", correct: false, explanation: "Always investigate.", explanationPt: "Sempre investigue." },
        { text: "Remove the IV immediately.", textPt: "Remover o acesso imediatamente.", correct: false, explanation: "Check first.", explanationPt: "Verifique primeiro." },
      ],
    },
    {
      question: "A patient has an allergic reaction. What do you do?",
      questionPt: "Um paciente tem reação alérgica. O que você faz?",
      options: [
        { text: "Stop the medication and call for help.", textPt: "Parar a medicação e chamar ajuda.", correct: true, explanation: "Correct! Stop the cause and get help.", explanationPt: "Correto! Pare a causa e busque ajuda." },
        { text: "Continue the medication.", textPt: "Continuar a medicação.", correct: false, explanation: "This is dangerous.", explanationPt: "Isso é perigoso." },
        { text: "Give more medication.", textPt: "Dar mais medicação.", correct: false, explanation: "Not without medical orders.", explanationPt: "Não sem ordem médica." },
      ],
    },
    {
      question: "A patient complains of pain after surgery. What is best?",
      questionPt: "Um paciente se queixa de dor após cirurgia. O que é melhor?",
      options: [
        { text: "Assess the pain and give pain relief if prescribed.", textPt: "Avaliar a dor e dar analgésico se prescrito.", correct: true, explanation: "Correct! Assess first, then treat.", explanationPt: "Correto! Avalie primeiro, depois trate." },
        { text: "Tell him it is normal.", textPt: "Dizer que é normal.", correct: false, explanation: "Empathy and assessment are needed.", explanationPt: "Empatia e avaliação são necessárias." },
        { text: "Ignore the pain.", textPt: "Ignorar a dor.", correct: false, explanation: "Pain must be addressed.", explanationPt: "A dor deve ser tratada." },
      ],
    },
    {
      question: "A patient is confused and trying to get out of bed. What do you do?",
      questionPt: "Um paciente está confuso e tentando sair da cama. O que você faz?",
      options: [
        { text: "Use bed rails and stay close.", textPt: "Usar grades da cama e ficar por perto.", correct: true, explanation: "Correct! Prevent falls and stay near.", explanationPt: "Correto! Previna quedas e fique perto." },
        { text: "Tie him to the bed.", textPt: "Amarrá-lo na cama.", correct: false, explanation: "Restraints need a doctor's order.", explanationPt: "Contenção precisa de ordem médica." },
        { text: "Leave him alone.", textPt: "Deixá-lo sozinho.", correct: false, explanation: "Never leave a confused patient alone.", explanationPt: "Nunca deixe um paciente confuso sozinho." },
      ],
    },
    {
      question: "A visitor is very angry and shouting. What do you do?",
      questionPt: "Um visitante está muito bravo e gritando. O que você faz?",
      options: [
        { text: "Shout back.", textPt: "Gritar de volta.", correct: false, explanation: "This makes it worse.", explanationPt: "Isso piora." },
        { text: "Stay calm and listen to the person.", textPt: "Ficar calma e ouvir a pessoa.", correct: true, explanation: "Correct! Calm listening helps.", explanationPt: "Correto! Ouvir com calma ajuda." },
        { text: "Call security immediately without listening.", textPt: "Chamar segurança sem ouvir.", correct: false, explanation: "Try communication first.", explanationPt: "Tente comunicação primeiro." },
      ],
    },
    {
      question: "A patient needs a bedpan. What do you do?",
      questionPt: "Um paciente precisa de comadre. O que você faz?",
      options: [
        { text: "Bring the bedpan and give privacy.", textPt: "Trazer a comadre e dar privacidade.", correct: true, explanation: "Correct! Respect dignity.", explanationPt: "Correto! Respeite a dignidade." },
        { text: "Tell him to wait until morning.", textPt: "Dizer para esperar até de manhã.", correct: false, explanation: "Basic needs matter.", explanationPt: "Necessidades básicas importam." },
        { text: "Laugh at the request.", textPt: "Rir do pedido.", correct: false, explanation: "Always respect the patient.", explanationPt: "Sempre respeite o paciente." },
      ],
    },
    {
      question: "You notice a red spot on a patient's skin after a medication. What do you do?",
      questionPt: "Você nota uma mancha vermelha na pele do paciente após medicação. O que faz?",
      options: [
        { text: "Document it and inform the doctor.", textPt: "Documentar e informar o médico.", correct: true, explanation: "Correct! Possible allergic reaction.", explanationPt: "Correto! Possível reação alérgica." },
        { text: "Ignore — it is normal.", textPt: "Ignorar — é normal.", correct: false, explanation: "New symptoms must be reported.", explanationPt: "Novos sintomas devem ser reportados." },
        { text: "Give more of the medication.", textPt: "Dar mais medicação.", correct: false, explanation: "Dangerous!", explanationPt: "Perigoso!" },
      ],
    },
    {
      question: "A patient says he feels dizzy when standing. What do you do?",
      questionPt: "Um paciente diz que sente tontura ao levantar. O que você faz?",
      options: [
        { text: "Help him stand up slowly and check blood pressure.", textPt: "Ajudá-lo a levantar devagar e verificar a pressão.", correct: true, explanation: "Correct! Prevent falls.", explanationPt: "Correto! Previna quedas." },
        { text: "Tell him to run.", textPt: "Mandar ele correr.", correct: false, explanation: "This is dangerous.", explanationPt: "Isso é perigoso." },
        { text: "Ignore the dizziness.", textPt: "Ignorar a tontura.", correct: false, explanation: "Dizziness may be serious.", explanationPt: "Tontura pode ser séria." },
      ],
    },
    {
      question: "A patient's family asks about test results. What do you do?",
      questionPt: "A família do paciente pergunta sobre os resultados dos exames. O que faz?",
      options: [
        { text: "Give results without checking with the doctor.", textPt: "Dar resultados sem checar com o médico.", correct: false, explanation: "Only the doctor shares results.", explanationPt: "Só o médico compartilha resultados." },
        { text: "Say the doctor will explain soon.", textPt: "Dizer que o médico explicará em breve.", correct: true, explanation: "Correct! The doctor explains results.", explanationPt: "Correto! O médico explica resultados." },
        { text: "Guess the results.", textPt: "Adivinhar os resultados.", correct: false, explanation: "Never guess medical info.", explanationPt: "Nunca adivinhe informações médicas." },
      ],
    },
    {
      question: "You are very tired at the end of a long shift. What do you do?",
      questionPt: "Você está muito cansada no fim de um turno longo. O que faz?",
      options: [
        { text: "Finish the handover carefully — safety first.", textPt: "Terminar a passagem de plantão com cuidado — segurança primeiro.", correct: true, explanation: "Correct! Handover is critical for safety.", explanationPt: "Correto! A passagem é crítica para segurança." },
        { text: "Leave without handover.", textPt: "Sair sem passagem de plantão.", correct: false, explanation: "Never skip handover.", explanationPt: "Nunca pule a passagem." },
        { text: "Rush and guess the info.", textPt: "Correr e adivinhar as informações.", correct: false, explanation: "Accuracy is essential.", explanationPt: "Precisão é essencial." },
      ],
    },
  ];

  // ============================================================
  // LESSON 1 – STORY
  // ============================================================
  const story1Text = [
    "Last year, Nurse Ana worked the night shift in a busy hospital. At 2 a.m., an elderly patient, Mr. Silva, pressed the call button many times. Each time, when Ana arrived, he said he was fine. He just wanted someone to talk to.",
    "At first, Ana was tired and a little annoyed. She had many patients to check. But then she noticed Mr. Silva had no visitors and no family. He was lonely.",
    "Ana decided to spend five minutes with him after her rounds. They talked about his life and his grandchildren. From that night, Mr. Silva stopped calling so often — he knew someone cared.",
    "Ana learned an important lesson: nursing is not only about medication and vital signs. Sometimes, the best medicine is kindness.",
  ];

  const story1Questions = [
    { id: "s1-q1", question: "When did the story happen?", questionPt: "Quando a história aconteceu?" },
    { id: "s1-q2", question: "Why did Mr. Silva press the call button many times?", questionPt: "Por que o Sr. Silva apertou a campainha várias vezes?" },
    { id: "s1-q3", question: "How did Ana feel at first? And later?", questionPt: "Como Ana se sentiu no início? E depois?" },
    { id: "s1-q4", question: "What did Ana learn from this situation?", questionPt: "O que Ana aprendeu com essa situação?" },
    { id: "s1-q5", question: "In your opinion, what is the best medicine for a lonely patient?", questionPt: "Na sua opinião, qual é o melhor remédio para um paciente solitário?" },
  ];

  // ============================================================
  // LESSON 2 – CURIOUS VOCABULARY
  // ============================================================
  const vocab2Substitution: SubstitutionExercise[] = [
    {
      key: "v2-1",
      original: "A enfermeira trabalha em turnos. / de dia / à noite",
      options: [
        { label: "em turnos", replacement: "The nurse works in shifts.", translation: "A enfermeira trabalha em turnos." },
        { label: "de dia", replacement: "The nurse works during the day.", translation: "A enfermeira trabalha de dia." },
        { label: "à noite", replacement: "The nurse works at night.", translation: "A enfermeira trabalha à noite." },
      ],
      currentIndex: 0,
    },
    {
      key: "v2-2",
      original: "A enfermeira ajuda os médicos. / os pacientes / as famílias",
      options: [
        { label: "os médicos", replacement: "The nurse helps the doctors.", translation: "A enfermeira ajuda os médicos." },
        { label: "os pacientes", replacement: "The nurse helps the patients.", translation: "A enfermeira ajuda os pacientes." },
        { label: "as famílias", replacement: "The nurse helps the families.", translation: "A enfermeira ajuda as famílias." },
      ],
      currentIndex: 0,
    },
    {
      key: "v2-3",
      original: "A enfermeira faz muitas coisas ao mesmo tempo. / a equipe / o hospital",
      options: [
        { label: "a enfermeira", replacement: "The nurse does many things at the same time.", translation: "A enfermeira faz muitas coisas ao mesmo tempo." },
        { label: "a equipe", replacement: "The team does many things at the same time.", translation: "A equipe faz muitas coisas ao mesmo tempo." },
        { label: "o hospital", replacement: "The hospital does many things at the same time.", translation: "O hospital faz muitas coisas ao mesmo tempo." },
      ],
      currentIndex: 0,
    },
    {
      key: "v2-4",
      original: "A enfermeira precisa de paciência. / empatia / atenção",
      options: [
        { label: "paciência", replacement: "The nurse needs patience.", translation: "A enfermeira precisa de paciência." },
        { label: "empatia", replacement: "The nurse needs empathy.", translation: "A enfermeira precisa de empatia." },
        { label: "atenção", replacement: "The nurse needs attention.", translation: "A enfermeira precisa de atenção." },
      ],
      currentIndex: 0,
    },
  ];

  const tools2Substitution: SubstitutionExercise[] = [
    {
      key: "t2-1",
      original: "O estetoscópio é usado para ouvir o coração. / os pulmões",
      options: [
        { label: "o coração", replacement: "The stethoscope is used to listen to the heart.", translation: "O estetoscópio é usado para ouvir o coração." },
        { label: "os pulmões", replacement: "The stethoscope is used to listen to the lungs.", translation: "O estetoscópio é usado para ouvir os pulmões." },
      ],
      currentIndex: 0,
    },
    {
      key: "t2-2",
      original: "A seringa é usada para dar injeções. / tirar sangue",
      options: [
        { label: "dar injeções", replacement: "The syringe is used to give injections.", translation: "A seringa é usada para dar injeções." },
        { label: "tirar sangue", replacement: "The syringe is used to take blood.", translation: "A seringa é usada para tirar sangue." },
      ],
      currentIndex: 0,
    },
    {
      key: "t2-3",
      original: "O oxímetro mede o oxigênio no sangue. / a saturação",
      options: [
        { label: "o oxigênio", replacement: "The pulse oximeter measures oxygen in the blood.", translation: "O oxímetro mede o oxigênio no sangue." },
        { label: "a saturação", replacement: "The pulse oximeter measures oxygen saturation.", translation: "O oxímetro mede a saturação de oxigênio." },
      ],
      currentIndex: 0,
    },
    {
      key: "t2-4",
      original: "A cadeira de rodas ajuda o paciente a se mover. / a maca",
      options: [
        { label: "cadeira de rodas", replacement: "The wheelchair helps the patient move.", translation: "A cadeira de rodas ajuda o paciente a se mover." },
        { label: "maca", replacement: "The stretcher helps the patient move.", translation: "A maca ajuda o paciente a se mover." },
      ],
      currentIndex: 0,
    },
  ];

  // ============================================================
  // LESSON 2 – CURIOUS QUESTIONS (10)
  // ============================================================
  const curiousQuestions: { question: string; questionPt: string; options: SymptomOption[] }[] = [
    {
      question: "What time does a nurse usually start a day shift?",
      questionPt: "Que horas a enfermeira geralmente começa o turno diurno?",
      options: [
        { text: "Around 7 a.m.", textPt: "Por volta das 7h.", correct: true, explanation: "Correct! Day shifts often start at 7 a.m.", explanationPt: "Correto! Turnos diurnos geralmente começam às 7h." },
        { text: "Around noon.", textPt: "Por volta do meio-dia.", correct: false, explanation: "Too late for a day shift.", explanationPt: "Muito tarde para turno diurno." },
        { text: "At midnight.", textPt: "À meia-noite.", correct: false, explanation: "That is a night shift.", explanationPt: "Esse é o turno da noite." },
      ],
    },
    {
      question: "How many patients can a nurse care for in one shift?",
      questionPt: "Quantos pacientes uma enfermeira pode cuidar em um turno?",
      options: [
        { text: "Usually between 4 and 8.", textPt: "Geralmente entre 4 e 8.", correct: true, explanation: "Correct! Depends on the ward.", explanationPt: "Correto! Depende da enfermaria." },
        { text: "Only one.", textPt: "Apenas um.", correct: false, explanation: "Nurses usually have several patients.", explanationPt: "Geralmente têm vários pacientes." },
        { text: "Hundreds.", textPt: "Centenas.", correct: false, explanation: "Not possible safely.", explanationPt: "Não é possível com segurança." },
      ],
    },
    {
      question: "Why do nurses wear comfortable shoes?",
      questionPt: "Por que enfermeiras usam sapatos confortáveis?",
      options: [
        { text: "Because they walk a lot during the shift.", textPt: "Porque andam muito durante o turno.", correct: true, explanation: "Correct! Many kilometers per shift.", explanationPt: "Correto! Muitos quilômetros por turno." },
        { text: "Because it is a fashion rule.", textPt: "Porque é regra de moda.", correct: false, explanation: "It's about comfort and safety.", explanationPt: "É sobre conforto e segurança." },
        { text: "To look nice.", textPt: "Para parecer bonita.", correct: false, explanation: "Comfort is the main reason.", explanationPt: "Conforto é o principal motivo." },
      ],
    },
    {
      question: "What is a 'code blue' in a hospital?",
      questionPt: "O que é um 'código azul' no hospital?",
      options: [
        { text: "A medical emergency (heart or breathing).", textPt: "Uma emergência médica (coração ou respiração).", correct: true, explanation: "Correct! A life-threatening emergency.", explanationPt: "Correto! Emergência com risco de vida." },
        { text: "A new uniform color.", textPt: "Uma nova cor de uniforme.", correct: false, explanation: "It is an emergency code.", explanationPt: "É um código de emergência." },
        { text: "A coffee break.", textPt: "Um intervalo para café.", correct: false, explanation: "No — it's serious.", explanationPt: "Não — é sério." },
      ],
    },
    {
      question: "Do nurses only work in hospitals?",
      questionPt: "Enfermeiras só trabalham em hospitais?",
      options: [
        { text: "No — also in homes, schools, and companies.", textPt: "Não — também em casas, escolas e empresas.", correct: true, explanation: "Correct! Many workplaces.", explanationPt: "Correto! Muitos locais." },
        { text: "Yes, only hospitals.", textPt: "Sim, só hospitais.", correct: false, explanation: "Not true.", explanationPt: "Não é verdade." },
        { text: "Only in clinics.", textPt: "Só em clínicas.", correct: false, explanation: "Also not true.", explanationPt: "Também não é verdade." },
      ],
    },
    {
      question: "How does a nurse feel after losing a patient?",
      questionPt: "Como uma enfermeira se sente depois de perder um paciente?",
      options: [
        { text: "Sad — it is an emotional moment.", textPt: "Triste — é um momento emocional.", correct: true, explanation: "Correct! Empathy is real.", explanationPt: "Correto! A empatia é real." },
        { text: "Nothing — they are used to it.", textPt: "Nada — estão acostumadas.", correct: false, explanation: "Loss is always difficult.", explanationPt: "A perda é sempre difícil." },
        { text: "Happy.", textPt: "Feliz.", correct: false, explanation: "Never happy about loss.", explanationPt: "Nunca feliz com perda." },
      ],
    },
    {
      question: "What is the most important skill for a nurse?",
      questionPt: "Qual é a habilidade mais importante de uma enfermeira?",
      options: [
        { text: "Empathy and attention.", textPt: "Empatia e atenção.", correct: true, explanation: "Correct! Care is about people.", explanationPt: "Correto! Cuidado é sobre pessoas." },
        { text: "Speed only.", textPt: "Apenas velocidade.", correct: false, explanation: "Speed matters but care comes first.", explanationPt: "Velocidade importa mas cuidado vem primeiro." },
        { text: "Strength.", textPt: "Força.", correct: false, explanation: "Useful but not the main one.", explanationPt: "Útil mas não é a principal." },
      ],
    },
    {
      question: "Can a nurse become a doctor later?",
      questionPt: "Uma enfermeira pode se tornar médica depois?",
      options: [
        { text: "Yes — with more study.", textPt: "Sim — com mais estudo.", correct: true, explanation: "Correct! Some nurses do.", explanationPt: "Correto! Algumas fazem." },
        { text: "No, never.", textPt: "Não, nunca.", correct: false, explanation: "It's possible with medical school.", explanationPt: "É possível com faculdade de medicina." },
        { text: "Only in other countries.", textPt: "Só em outros países.", correct: false, explanation: "Also possible in Brazil.", explanationPt: "Também possível no Brasil." },
      ],
    },
    {
      question: "Why do nurses ask so many questions about the patient?",
      questionPt: "Por que enfermeiras fazem tantas perguntas sobre o paciente?",
      options: [
        { text: "To assess the patient carefully.", textPt: "Para avaliar o paciente com cuidado.", correct: true, explanation: "Correct! Careful assessment saves lives.", explanationPt: "Correto! Avaliação cuidadosa salva vidas." },
        { text: "To be curious only.", textPt: "Só para ser curiosa.", correct: false, explanation: "It's professional assessment.", explanationPt: "É avaliação profissional." },
        { text: "To write a book.", textPt: "Para escrever um livro.", correct: false, explanation: "Not the reason.", explanationPt: "Não é o motivo." },
      ],
    },
    {
      question: "What makes a nurse happy at work?",
      questionPt: "O que faz uma enfermeira feliz no trabalho?",
      options: [
        { text: "Seeing a patient recover.", textPt: "Ver um paciente se recuperar.", correct: true, explanation: "Correct! Recovery is the best reward.", explanationPt: "Correto! Recuperação é a melhor recompensa." },
        { text: "Money only.", textPt: "Só dinheiro.", correct: false, explanation: "Meaning matters more.", explanationPt: "O significado importa mais." },
        { text: "Quiet shifts.", textPt: "Turnos tranquilos.", correct: false, explanation: "Not really — caring matters.", explanationPt: "Não realmente — cuidar importa." },
      ],
    },
  ];

  // ============================================================
  // LESSON 2 – STORY
  // ============================================================
  const story2Text = [
    "Maria is not a nurse, but she always wondered what nurses do. Last month, she spent one day with her friend, Nurse Clara, in the hospital.",
    "What surprised Maria most was the speed. Clara walked many kilometers, checked dozens of patients, and still smiled at everyone. Maria asked: 'How do you remember everything?' Clara answered: 'We write it down and we work as a team. Never alone.'",
    "At the end of the day, Maria saw a patient cry because she was afraid. Clara sat next to her, held her hand, and said: 'You are not alone. We are here with you.' The patient calmed down.",
    "Maria understood something important: nursing is a mix of science and kindness. Curious people often think nurses only give medication. In reality, they also give hope.",
  ];

  const story2Questions = [
    { id: "s2-q1", question: "Who is Maria?", questionPt: "Quem é Maria?" },
    { id: "s2-q2", question: "What surprised Maria most during the day?", questionPt: "O que mais surpreendeu Maria durante o dia?" },
    { id: "s2-q3", question: "What did Clara say about how they remember everything?", questionPt: "O que Clara disse sobre como lembram de tudo?" },
    { id: "s2-q4", question: "How did Clara help the crying patient?", questionPt: "Como Clara ajudou a paciente chorando?" },
    { id: "s2-q5", question: "In your own words, what do nurses really do besides giving medication?", questionPt: "Em suas palavras, o que enfermeiras realmente fazem além de dar medicação?" },
  ];

  // ============================================================
  // COMBINED EXERCISES
  // ============================================================
  const allExercises = [
    ...vocab1Substitution,
    ...toolsSubstitution,
    ...vocab2Substitution,
    ...tools2Substitution,
  ];

  const getExerciseWithIndex = (key: string) => {
    const ex = allExercises.find((e) => e.key === key);
    if (!ex) return null;
    return { ...ex, currentIndex: getCurrentIndex(key) };
  };

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div
      className="min-h-screen rounded-2xl py-16 px-6 bg-fixed"
      style={{
        backgroundImage: `url("https://images.pexels.com/photos/4386467/pexels-photo-4386467.jpeg?auto=compress&cs=tinysrgb&w=1920&q=80")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="max-w-5xl mx-auto bg-[#f0fafa] bg-opacity-95 rounded-[40px] p-6 md:p-10 shadow-2xl">

        {/* ===================== HEADER ===================== */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-500 to-cyan-600 text-white px-6 py-2 rounded-full mb-6 shadow-lg">
            <Heart size={18} />
            <span className="font-bold tracking-wide text-sm uppercase">Nursing English • A2–B1</span>
            <Heart size={18} />
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-gray-800 mb-6">
            🩺 Nursing English – Two Lessons in One
          </h1>
          <p className="text-lg md:text-xl text-gray-700 max-w-3xl mx-auto mb-8">
            🛠️ <strong>Lesson 1:</strong> For nurses — daily vocabulary, tools, 20 symptom scenarios and a real story.<br />
            ✨ <strong>Lesson 2:</strong> For curious people — what nurses really do, myths and a true-story story.
          </p>
          <div className="max-w-2xl mx-auto">
            <img
              src={nurse1}
              alt="Nursing"
              onClick={() => setIsNurse1ModalOpen(true)}
              className="w-full h-auto object-contain rounded-2xl shadow-xl cursor-pointer hover:shadow-2xl transition-shadow"
            />
            <p className="text-center text-sm text-gray-500 mt-2">👆 Clique na imagem para ampliar</p>
          </div>
        </div>

        {/* ============================================================
            LESSON 1 – FOR NURSES
        ============================================================ */}
        <div className="mb-12 text-center">
          <h2 className="text-4xl md:text-5xl font-extrabold text-teal-700 mb-2">LESSON 1</h2>
          <p className="text-lg text-gray-700 font-semibold">For Nurses 🩺</p>
        </div>

        {/* ---------------- SECTION 1: DAILY VOCABULARY ---------------- */}
        <div className="bg-white border-2 border-teal-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Heart size={22} /> Daily Nursing Vocabulary
              </h2>
              <PencilIcon onClick={() => openNoteModal("Lesson 1 – Daily Vocabulary")} />
            </div>
            <button
              onClick={() => toggleDrill("vocab1")}
              className="inline-block rounded-full bg-white text-teal-700 font-bold px-6 py-2 text-sm transition-all duration-300 hover:bg-teal-100"
            >
              {openDrills.vocab1 ? "Hide Exercise" : "Show Exercise"}
            </button>
          </div>
          <div className="p-6 md:p-8">
            <SpeakSentence text="Click on the words to hear the pronunciation." className="text-md text-gray-600 mb-4 italic">
              🎧 Click on the words to hear the pronunciation.
            </SpeakSentence>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
              {[
                { en: "patient", pt: "paciente" },
                { en: "nurse", pt: "enfermeira" },
                { en: "ward", pt: "enfermaria" },
                { en: "shift", pt: "turno" },
                { en: "rounds", pt: "rondas" },
                { en: "vital signs", pt: "sinais vitais" },
                { en: "chart", pt: "prontuário" },
                { en: "medication", pt: "medicação" },
                { en: "injection", pt: "injeção" },
                { en: "dressing", pt: "curativo" },
                { en: "wound", pt: "ferida" },
                { en: "hygiene", pt: "higiene" },
                { en: "bedpan", pt: "comadre" },
                { en: "blood pressure", pt: "pressão arterial" },
                { en: "temperature", pt: "temperatura" },
                { en: "pulse", pt: "pulso" },
                { en: "breathing", pt: "respiração" },
                { en: "pain", pt: "dor" },
                { en: "symptom", pt: "sintoma" },
                { en: "diagnosis", pt: "diagnóstico" },
                { en: "treatment", pt: "tratamento" },
                { en: "discharge", pt: "alta hospitalar" },
                { en: "admission", pt: "internação" },
                { en: "handover", pt: "passagem de plantão" },
                { en: "consent", pt: "consentimento" },
                { en: "sterile", pt: "estéril" },
                { en: "infection", pt: "infecção" },
                { en: "recovery", pt: "recuperação" },
              ].map((word, idx) => (
                <div key={idx} className="bg-teal-50 p-3 rounded-lg border border-teal-200 flex items-center justify-between">
                  <SpeakText text={word.en} className="text-teal-700 font-bold cursor-pointer">
                    {word.en}
                  </SpeakText>
                  <span className="text-gray-600 text-sm">{word.pt}</span>
                </div>
              ))}
            </div>
            {openDrills.vocab1 && (
              <div className="mt-4 bg-teal-50 rounded-2xl p-4 md:p-6 space-y-4" style={{ animation: "fadeIn 0.3s ease-out" }}>
                {vocab1Substitution.map((ex) => {
                  const cur = getExerciseWithIndex(ex.key);
                  if (!cur) return null;
                  return <SubstitutionOptions key={ex.key} exercise={cur} onOptionClick={handleOptionClick} />;
                })}
              </div>
            )}
          </div>
        </div>

        {/* ---------------- SECTION 2: TOOLS ---------------- */}
        <div className="bg-white border-2 border-teal-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Wrench size={22} /> Tools & Equipment
              </h2>
              <PencilIcon onClick={() => openNoteModal("Lesson 1 – Tools & Equipment")} />
            </div>
            <button
              onClick={() => toggleDrill("tools")}
              className="inline-block rounded-full bg-white text-teal-700 font-bold px-6 py-2 text-sm transition-all duration-300 hover:bg-teal-100"
            >
              {openDrills.tools ? "Hide Exercise" : "Show Exercise"}
            </button>
          </div>
          <div className="p-6 md:p-8">
            <div className="mb-6 cursor-pointer" onClick={() => setIsNurse2ModalOpen(true)}>
              <img src={nurse2} alt="Nursing tools" className="w-full h-auto object-contain rounded-2xl shadow-md hover:shadow-xl transition-shadow" />
              <p className="text-center text-sm text-gray-500 mt-2">👆 Clique na imagem para ampliar</p>
            </div>
            <SpeakSentence text="Click on each tool to hear the pronunciation." className="text-md text-gray-600 mb-4 italic">
              🎧 Click on each tool to hear the pronunciation.
            </SpeakSentence>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {[
                { en: "stethoscope", pt: "estetoscópio" },
                { en: "thermometer", pt: "termômetro" },
                { en: "blood pressure cuff", pt: "esfigmomanômetro (aparelho de pressão)" },
                { en: "syringe", pt: "seringa" },
                { en: "needle", pt: "agulha" },
                { en: "IV drip", pt: "soro (acesso venoso)" },
                { en: "catheter", pt: "cateter" },
                { en: "bandage", pt: "bandagem" },
                { en: "gauze", pt: "gaze" },
                { en: "scissors", pt: "tesoura" },
                { en: "forceps", pt: "pinça" },
                { en: "scalpel", pt: "bisturi" },
                { en: "oxygen mask", pt: "máscara de oxigênio" },
                { en: "pulse oximeter", pt: "oxímetro de pulso" },
                { en: "gloves", pt: "luvas" },
                { en: "surgical mask", pt: "máscara cirúrgica" },
                { en: "hand sanitizer", pt: "álcool em gel" },
                { en: "wheelchair", pt: "cadeira de rodas" },
                { en: "stretcher", pt: "maca" },
                { en: "monitor", pt: "monitor" },
                { en: "defibrillator", pt: "desfibrilador" },
                { en: "IV pump", pt: "bomba de infusão" },
                { en: "bed rails", pt: "grades da cama" },
                { en: "call button", pt: "botão de chamada" },
                { en: "medical tape", pt: "esparadrapo" },
                { en: "cotton ball", pt: "algodão" },
                { en: "kidney dish", pt: "cunha" },
                { en: "urinary bag", pt: "bolsa de urina" },
                { en: "nasogastric tube", pt: "sonda nasogástrica" },
                { en: "suction machine", pt: "aspirador" },
              ].map((word, idx) => (
                <div key={idx} className="bg-gray-50 p-3 rounded-lg border border-gray-200 hover:border-teal-300 transition-colors">
                  <SpeakText text={word.en} className="text-teal-700 font-bold cursor-pointer text-left w-full block">
                    {word.en}
                  </SpeakText>
                  <div className="text-gray-600 text-sm mt-1">🇧🇷 {word.pt}</div>
                </div>
              ))}
            </div>
            {openDrills.tools && (
              <div className="mt-4 bg-teal-50 rounded-2xl p-4 md:p-6 space-y-4" style={{ animation: "fadeIn 0.3s ease-out" }}>
                {toolsSubstitution.map((ex) => {
                  const cur = getExerciseWithIndex(ex.key);
                  if (!cur) return null;
                  return <SubstitutionOptions key={ex.key} exercise={cur} onOptionClick={handleOptionClick} />;
                })}
              </div>
            )}
          </div>
        </div>

        {/* ---------------- SECTION 3: 20 SYMPTOM QUESTIONS ---------------- */}
        <div className="bg-white border-2 border-teal-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <AlertCircle size={22} /> 20 Symptom Questions
              </h2>
              <PencilIcon onClick={() => openNoteModal("Lesson 1 – Symptom Questions")} />
            </div>
            <button
              onClick={() => toggleDrill("symptoms")}
              className="inline-block rounded-full bg-white text-teal-700 font-bold px-6 py-2 text-sm transition-all duration-300 hover:bg-teal-100"
            >
              {openDrills.symptoms ? "Hide Exercise" : "Show Exercise"}
            </button>
          </div>
          <div className="p-6 md:p-8">
            <SpeakSentence text="Read each scenario and choose the best answer. You will get instant feedback." className="text-md text-gray-600 mb-6 italic">
              🩺 Read each scenario and choose the best answer. You will get instant feedback.
            </SpeakSentence>
            {openDrills.symptoms && (
              <div className="grid grid-cols-1 gap-4" style={{ animation: "fadeIn 0.3s ease-out" }}>
                {symptomQuestions.map((q, idx) => (
                  <SymptomQuestionCard
                    key={idx}
                    index={idx + 1}
                    question={q.question}
                    questionPt={q.questionPt}
                    options={q.options}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ---------------- SECTION 4: STORY + QUESTIONS ---------------- */}
        <div className="bg-white border-2 border-teal-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <BookOpen size={22} /> Story: The Midnight Caller
              </h2>
              <PencilIcon onClick={() => openNoteModal("Lesson 1 – Story")} />
            </div>
            <button
              onClick={() => toggleDrill("story1")}
              className="inline-block rounded-full bg-white text-teal-700 font-bold px-6 py-2 text-sm transition-all duration-300 hover:bg-teal-100"
            >
              {openDrills.story1 ? "Hide Story" : "Show Story"}
            </button>
          </div>
          <div className="p-6 md:p-8">
            <p className="text-sm text-gray-600 mb-4 italic">📖 Read the story and answer the questions below. Your answers can be saved!</p>
            {openDrills.story1 && (
              <div className="space-y-4" style={{ animation: "fadeIn 0.3s ease-out" }}>
                <div className="bg-teal-50 p-5 rounded-2xl border-2 border-teal-200">
                  {story1Text.map((p, i) => (
                    <p key={i} className="mb-3">
                      <SpeakSentence text={p} className="text-gray-800 leading-relaxed text-sm md:text-base">
                        {p}
                      </SpeakSentence>
                    </p>
                  ))}
                </div>
                <h3 className="font-bold text-teal-700 text-lg mt-4 mb-2">Comprehension Questions</h3>
                <div className="grid grid-cols-1 gap-4">
                  {story1Questions.map((q, idx) => (
                    <StoryQuestionBox
                      key={q.id}
                      id={q.id}
                      number={idx + 1}
                      question={q.question}
                      questionPt={q.questionPt}
                      savedAnswer={savedStoryAnswers[q.id] || ""}
                      onSave={saveStoryAnswer}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ============================================================
            LESSON 2 – FOR CURIOUS PEOPLE
        ============================================================ */}
        <div className="mb-12 text-center mt-16">
          <h2 className="text-4xl md:text-5xl font-extrabold text-cyan-700 mb-2">LESSON 2</h2>
          <p className="text-lg text-gray-700 font-semibold">For Curious People ✨</p>
          <p className="text-sm text-gray-600 mt-2 max-w-2xl mx-auto">
            Not a nurse? Discover what nurses really do, myths, tools and a curious true story — all in simple English.
          </p>
        </div>

        {/* ---------------- SECTION 5: CURIOUS VOCAB ---------------- */}
        <div className="bg-white border-2 border-cyan-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-cyan-500 to-teal-500 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Sparkles size={22} /> Curious Vocabulary
              </h2>
              <PencilIcon onClick={() => openNoteModal("Lesson 2 – Curious Vocabulary")} />
            </div>
            <button
              onClick={() => toggleDrill("vocab2")}
              className="inline-block rounded-full bg-white text-cyan-700 font-bold px-6 py-2 text-sm transition-all duration-300 hover:bg-cyan-100"
            >
              {openDrills.vocab2 ? "Hide Exercise" : "Show Exercise"}
            </button>
          </div>
          <div className="p-6 md:p-8">
            <SpeakSentence text="Words and ideas to help you understand the nursing world." className="text-md text-gray-600 mb-4 italic">
              ✨ Words and ideas to help you understand the nursing world.
            </SpeakSentence>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
              {[
                { en: "shift", pt: "turno de trabalho" },
                { en: "ward", pt: "enfermaria / setor" },
                { en: "handover", pt: "passagem de plantão" },
                { en: "empathy", pt: "empatia" },
                { en: "care", pt: "cuidado" },
                { en: "recovery", pt: "recuperação" },
                { en: "teamwork", pt: "trabalho em equipe" },
                { en: "communication", pt: "comunicação" },
                { en: "attention", pt: "atenção" },
                { en: "patience", pt: "paciência" },
                { en: "routine", pt: "rotina" },
                { en: "emergency", pt: "emergência" },
                { en: "code blue", pt: "código azul (emergência)" },
                { en: "bedside manner", pt: "jeito de tratar o paciente" },
              ].map((word, idx) => (
                <div key={idx} className="bg-cyan-50 p-3 rounded-lg border border-cyan-200 flex items-center justify-between">
                  <SpeakText text={word.en} className="text-cyan-700 font-bold cursor-pointer">
                    {word.en}
                  </SpeakText>
                  <span className="text-gray-600 text-sm">{word.pt}</span>
                </div>
              ))}
            </div>
            {openDrills.vocab2 && (
              <div className="mt-4 bg-cyan-50 rounded-2xl p-4 md:p-6 space-y-4" style={{ animation: "fadeIn 0.3s ease-out" }}>
                {vocab2Substitution.map((ex) => {
                  const cur = getExerciseWithIndex(ex.key);
                  if (!cur) return null;
                  return <SubstitutionOptions key={ex.key} exercise={cur} onOptionClick={handleOptionClick} />;
                })}
              </div>
            )}
          </div>
        </div>

        {/* ---------------- SECTION 6: TOOLS EXPLAINED ---------------- */}
        <div className="bg-white border-2 border-cyan-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-cyan-500 to-teal-500 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <ClipboardList size={22} /> Tools Explained Simply
              </h2>
              <PencilIcon onClick={() => openNoteModal("Lesson 2 – Tools")} />
            </div>
            <button
              onClick={() => toggleDrill("tools2")}
              className="inline-block rounded-full bg-white text-cyan-700 font-bold px-6 py-2 text-sm transition-all duration-300 hover:bg-cyan-100"
            >
              {openDrills.tools2 ? "Hide Exercise" : "Show Exercise"}
            </button>
          </div>
          <div className="p-6 md:p-8">
            <SpeakSentence text="What are these tools used for?" className="text-md text-gray-600 mb-4 italic">
              🔍 What are these tools used for?
            </SpeakSentence>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
              {[
                { en: "stethoscope", pt: "estetoscópio", use: "to hear heart and lungs" },
                { en: "thermometer", pt: "termômetro", use: "to check body temperature" },
                { en: "syringe", pt: "seringa", use: "to give injections or take blood" },
                { en: "IV drip", pt: "soro", use: "to give fluids directly into the vein" },
                { en: "pulse oximeter", pt: "oxímetro", use: "to measure oxygen in the blood" },
                { en: "wheelchair", pt: "cadeira de rodas", use: "to move a patient who cannot walk" },
                { en: "stretcher", pt: "maca", use: "to move a patient lying down" },
                { en: "defibrillator", pt: "desfibrilador", use: "to restart the heart in emergencies" },
                { en: "gloves", pt: "luvas", use: "to protect the nurse and the patient" },
                { en: "mask", pt: "máscara", use: "to prevent infections" },
                { en: "monitor", pt: "monitor", use: "to watch the patient's signs" },
                { en: "call button", pt: "botão de chamada", use: "to call the nurse when needed" },
              ].map((word, idx) => (
                <div key={idx} className="bg-cyan-50 p-3 rounded-lg border border-cyan-200">
                  <SpeakText text={word.en} className="text-cyan-700 font-bold cursor-pointer text-left w-full block">
                    {word.en}
                  </SpeakText>
                  <p className="text-gray-600 text-sm mt-1">🇧🇷 {word.pt} — <em>{word.use}</em></p>
                </div>
              ))}
            </div>
            {openDrills.tools2 && (
              <div className="mt-4 bg-cyan-50 rounded-2xl p-4 md:p-6 space-y-4" style={{ animation: "fadeIn 0.3s ease-out" }}>
                {tools2Substitution.map((ex) => {
                  const cur = getExerciseWithIndex(ex.key);
                  if (!cur) return null;
                  return <SubstitutionOptions key={ex.key} exercise={cur} onOptionClick={handleOptionClick} />;
                })}
              </div>
            )}
          </div>
        </div>

        {/* ---------------- SECTION 7: CURIOUS QUESTIONS ---------------- */}
        <div className="bg-white border-2 border-cyan-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-cyan-500 to-teal-500 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <HelpCircle size={22} /> Curious Questions
              </h2>
              <PencilIcon onClick={() => openNoteModal("Lesson 2 – Curious Questions")} />
            </div>
            <button
              onClick={() => toggleDrill("curious")}
              className="inline-block rounded-full bg-white text-cyan-700 font-bold px-6 py-2 text-sm transition-all duration-300 hover:bg-cyan-100"
            >
              {openDrills.curious ? "Hide Exercise" : "Show Exercise"}
            </button>
          </div>
          <div className="p-6 md:p-8">
            <SpeakSentence text="Things curious people often ask about nursing life." className="text-md text-gray-600 mb-6 italic">
              🤔 Things curious people often ask about nursing life.
            </SpeakSentence>
            {openDrills.curious && (
              <div className="grid grid-cols-1 gap-4" style={{ animation: "fadeIn 0.3s ease-out" }}>
                {curiousQuestions.map((q, idx) => (
                  <SymptomQuestionCard
                    key={idx}
                    index={idx + 1}
                    question={q.question}
                    questionPt={q.questionPt}
                    options={q.options}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ---------------- SECTION 8: STORY 2 ---------------- */}
        <div className="bg-white border-2 border-cyan-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-cyan-500 to-teal-500 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <BookOpen size={22} /> Story: A Day with Clara
              </h2>
              <PencilIcon onClick={() => openNoteModal("Lesson 2 – Story")} />
            </div>
            <button
              onClick={() => toggleDrill("story2")}
              className="inline-block rounded-full bg-white text-cyan-700 font-bold px-6 py-2 text-sm transition-all duration-300 hover:bg-cyan-100"
            >
              {openDrills.story2 ? "Hide Story" : "Show Story"}
            </button>
          </div>
          <div className="p-6 md:p-8">
            <p className="text-sm text-gray-600 mb-4 italic">📖 Read the story and answer the questions below. Your answers can be saved!</p>
            {openDrills.story2 && (
              <div className="space-y-4" style={{ animation: "fadeIn 0.3s ease-out" }}>
                <div className="bg-cyan-50 p-5 rounded-2xl border-2 border-cyan-200">
                  {story2Text.map((p, i) => (
                    <p key={i} className="mb-3">
                      <SpeakSentence text={p} className="text-gray-800 leading-relaxed text-sm md:text-base">
                        {p}
                      </SpeakSentence>
                    </p>
                  ))}
                </div>
                <h3 className="font-bold text-cyan-700 text-lg mt-4 mb-2">Comprehension Questions</h3>
                <div className="grid grid-cols-1 gap-4">
                  {story2Questions.map((q, idx) => (
                    <StoryQuestionBox
                      key={q.id}
                      id={q.id}
                      number={idx + 1}
                      question={q.question}
                      questionPt={q.questionPt}
                      savedAnswer={savedStoryAnswers[q.id] || ""}
                      onSave={saveStoryAnswer}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ===================== WRAP UP ===================== */}
        <div className="bg-white border-2 border-teal-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white py-6 px-8">
            <h2 className="text-3xl font-bold">🌟 WRAP UP!</h2>
            <SpeakSentence text="Key expressions to remember from both lessons" className="mt-2 text-teal-100 italic">
              📝 Key expressions to remember from both lessons
            </SpeakSentence>
          </div>
          <div className="flex flex-col md:flex-row">
            <div className="bg-gray-800 text-white flex-1 p-6 space-y-3">
              <h3 className="font-bold text-lg mb-4 text-teal-400">FOR NURSES (Lesson 1)</h3>
              {[
                "I take care of the patients on my shift.",
                "I check the vital signs every two hours.",
                "I change the wound dressing.",
                "I do the handover for the next team.",
                "I use the stethoscope to listen to the heart.",
                "I monitor the patient's blood pressure.",
              ].map((s, i) => (
                <SpeakSentence key={i} text={s} className="text-teal-200 hover:text-white text-sm">
                  • {s}
                </SpeakSentence>
              ))}
            </div>
            <div className="bg-teal-700 text-white flex-1 p-6 space-y-3">
              <h3 className="font-bold text-lg mb-4 text-yellow-200">FOR CURIOUS PEOPLE (Lesson 2)</h3>
              {[
                "The nurse works in shifts.",
                "The nurse needs patience and empathy.",
                "The stethoscope is used to listen to the heart.",
                "The syringe is used to give injections.",
                "The pulse oximeter measures oxygen in the blood.",
                "Nursing is a mix of science and kindness.",
              ].map((s, i) => (
                <SpeakSentence key={i} text={s} className="text-yellow-100 hover:text-white text-sm">
                  • {s}
                </SpeakSentence>
              ))}
            </div>
          </div>
        </div>

        {/* ===================== NAVIGATION ===================== */}
        <div className="flex justify-center gap-4 mt-8">
          <button
            onClick={() => router.push("/cursos/lesson62")}
            className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-8 rounded-full transition-colors"
          >
            &larr; Previous Lesson (62)
          </button>
          <button
            onClick={() => router.push("/cursos/lesson64")}
            className="bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-white font-semibold py-3 px-8 rounded-full transition-colors"
          >
            Next Lesson (64) &rarr;
          </button>
        </div>
      </div>

      {/* ===== IMAGE MODAIS ===== */}
      {isNurse1ModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
          onClick={() => setIsNurse1ModalOpen(false)}
        >
          <div className="relative max-w-5xl max-h-full p-4">
            <img src={nurse1} alt="Nursing – ampliada" className="max-w-full max-h-screen object-contain rounded-lg shadow-2xl" />
            <button
              onClick={() => setIsNurse1ModalOpen(false)}
              className="absolute top-4 right-6 text-white text-4xl font-bold hover:text-gray-300 transition-colors"
            >
              &times;
            </button>
          </div>
        </div>
      )}

      {isNurse2ModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
          onClick={() => setIsNurse2ModalOpen(false)}
        >
          <div className="relative max-w-5xl max-h-full p-4">
            <img src={nurse2} alt="Nursing tools – ampliada" className="max-w-full max-h-screen object-contain rounded-lg shadow-2xl" />
            <button
              onClick={() => setIsNurse2ModalOpen(false)}
              className="absolute top-4 right-6 text-white text-4xl font-bold hover:text-gray-300 transition-colors"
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
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}