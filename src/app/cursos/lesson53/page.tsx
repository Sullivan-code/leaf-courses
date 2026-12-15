"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Volume2, Eye, EyeOff } from "lucide-react";

type SectionKey = 'verbs' | 'vocabulary' | 'usefulPhrases' | 'grammar' | 'wrapUp' | 'realLife';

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
  if (!text || typeof window === 'undefined') return;
  const cleanText = sanitizeForSpeech(text);
  if (!cleanText) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(cleanText);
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
      <Volume2 size={14} className="opacity-40 group-hover:opacity-100 transition-opacity text-blue-500" />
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
      className={`group cursor-pointer hover:bg-yellow-50 px-1 rounded transition-colors text-left w-full ${className}`}
    >
      {children || text}
      <Volume2 size={12} className="inline ml-1 opacity-0 group-hover:opacity-100 transition-opacity text-green-500" />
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

  const toggleVisibility = () => setShowEnglish(prev => !prev);

  const getOptionLabel = (opt: OptionType): string => isObjectOption(opt) ? opt.label : String(opt);
  const getOptionReplacement = (opt: OptionType): string => isObjectOption(opt) ? opt.replacement : String(opt);

  return (
    <div className="bg-white p-4 rounded-lg border border-blue-200">
      <div className="flex items-start justify-between mb-2">
        <p className="text-blue-600 font-medium block">{exercise.original}</p>
        <button
          onClick={toggleVisibility}
          className="p-1 rounded hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700 ml-2 flex-shrink-0"
          title={showEnglish ? "Ocultar resposta em inglês" : "Mostrar resposta em inglês"}
        >
          {showEnglish ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {showEnglish && (
        <div className="mb-3 p-3 bg-blue-50 rounded-md">
          <div className="flex flex-col gap-1">
            <div className="flex items-start gap-2">
              <span className="text-blue-700 font-medium flex-shrink-0">🇺🇸</span>
              <SpeakSentence text={currentSentence} className="text-blue-700 font-medium">
                {currentSentence}
              </SpeakSentence>
            </div>
            {currentPt && (
              <>
                <div className="border-t border-blue-200 my-1"></div>
                <div className="flex items-start gap-2">
                  <span className="text-gray-600 text-sm flex-shrink-0">🇧🇷</span>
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
                ? 'bg-blue-500 text-white'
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

  const handleSave = () => {
    onSave(note);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100]" style={{ animation: 'fadeIn 0.3s ease-out' }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-6">
          <h3 className="text-xl font-bold">📝 Anotações - {sectionTitle}</h3>
          <p className="text-sm text-blue-100 mt-1">Escreva suas observações, dúvidas ou traduções</p>
        </div>

        <div className="p-6">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Escreva aqui suas anotações..."
            className="w-full h-64 p-4 border border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none"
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
      className="ml-3 text-gray-400 hover:text-blue-500 transition-colors focus:outline-none"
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
// MAIN COMPONENT – LESSON 53
// ============================================
export default function Lesson53GoingShopping() {
  const router = useRouter();
  const [openDrills, setOpenDrills] = useState({
    verbs: false,
    vocabulary: false,
    usefulPhrases: false,
    grammar: false,
    wrapUp: false,
    realLife: false,
  });

  const [noteModal, setNoteModal] = useState<NoteModalState>({
    isOpen: false,
    sectionTitle: '',
    noteContent: '',
  });

  const [savedNotes, setSavedNotes] = useState<Record<string, string>>({});
  const [substitutionState, setSubstitutionState] = useState<Record<string, number>>({});

  const toggleDrill = (section: SectionKey) => {
    setOpenDrills({
      ...openDrills,
      [section]: !openDrills[section]
    });
  };

  const openNoteModal = (sectionTitle: string) => {
    setNoteModal({
      isOpen: true,
      sectionTitle,
      noteContent: savedNotes[sectionTitle] || '',
    });
  };

  const saveNote = (note: string) => {
    setSavedNotes(prev => ({
      ...prev,
      [noteModal.sectionTitle]: note,
    }));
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

  // Images
  const mainImage = "https://images.unsplash.com/photo-1483985988355-763728e1935b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80";
  const talkImage = "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80";
  const watchImage = "https://images.unsplash.com/photo-1441986300917-64674bd600d8?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80";
  const opinionImage = "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80";
  const grammarImage = "https://images.unsplash.com/photo-1456324504439-367cee3b3c32?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80";

  // ========== LESSON 53 DATA ==========
  const verbs = [
    {
      label: "to put, put",
      forms: [
        { en: "to put", pt: "pôr, colocar", tense: "Present / Infinitive" },
        { en: "put",    pt: "coloquei, pus", tense: "Past" },
      ],
    },
    {
      label: "to do, did",
      forms: [
        { en: "to do", pt: "fazer", tense: "Present / Infinitive" },
        { en: "did",   pt: "fiz, fez", tense: "Past" },
      ],
    },
  ];

  const newWords = [
    { english: "closet", portuguese: "armário" },
    { english: "wardrobe", portuguese: "guarda-roupa" },
    { english: "dresser", portuguese: "cômoda" },
    { english: "drawer", portuguese: "gaveta" },
    { english: "shelf", portuguese: "prateleira" },
    { english: "coffee table", portuguese: "mesa de centro" },
    { english: "favor", portuguese: "favor" },
    { english: "formal", portuguese: "formal" },
    { english: "casual", portuguese: "casual" },
    { english: "loose", portuguese: "frouxo(a), folgado(a)" },
    { english: "tight", portuguese: "apertado(a)" },
    { english: "on", portuguese: "em cima" },
    { english: "under", portuguese: "sob, debaixo, embaixo" },
    { english: "between", portuguese: "entre" },
    { english: "again", portuguese: "novamente" },
  ];

  const assessmentQuestions = [
    { en: "How often do you go to a department store?", pt: "Com que frequência você vai a uma loja de departamento?" },
    { en: "Did you buy products on sale last week?", pt: "Você comprou produtos em promoção na semana passada?" },
    { en: "How do you say ‘comprar para’ and ‘vender para’ in English?", pt: "Como se diz ‘comprar para’ e ‘vender para’ em inglês?" },
    { en: "How much did you pay for a pair of jeans in your city?", pt: "Quanto você pagou por uma calça jeans na sua cidade?" },
  ];

  // ===== GRAMMAR EXAMPLES – Present Continuous & Past Continuous =====
  const grammarExamples = [
    { english: "Are you trying on the dress again?", portuguese: "Você está provando o vestido novamente?" },
    { english: "Was she working today?", portuguese: "Ela estava trabalhando hoje?" },
    { english: "Is he going to that new outlet mall now?", portuguese: "Ele está indo àquele novo outlet agora?" },
    { english: "Were the children doing their homework?", portuguese: "As crianças estavam fazendo a lição de casa delas?" },
    { english: "What are you doing?", portuguese: "O que você está fazendo?" },
    { english: "What was he looking for?", portuguese: "O que ele estava procurando?" },
    { english: "Why is he wearing formal clothes?", portuguese: "Por que ele está usando roupas formais?" },
  ];

  // ========== VERBS SUBSTITUTION ==========
  const verbsSubstitution: SubstitutionExercise[] = [
    {
      key: "verb-1-present",
      original: "pôr, colocar / Eu coloco. / Você põe. / Eles colocam.",
      options: [
        { label: "Eu coloco", replacement: "I put.", pt: "Eu coloco." },
        { label: "Você põe", replacement: "You put.", pt: "Você põe." },
        { label: "Eles colocam", replacement: "They put.", pt: "Eles colocam." },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-2-present",
      original: "Ela não coloca. / Ele / Você",
      options: [
        { label: "Ela", replacement: "She doesn't put.", pt: "Ela não coloca." },
        { label: "Ele", replacement: "He doesn't put.", pt: "Ele não coloca." },
        { label: "Você", replacement: "You don't put.", pt: "Você não coloca." },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-3-present",
      original: "Você coloca? / Ele / Ela",
      options: [
        { label: "Você", replacement: "Do you put?", pt: "Você coloca?" },
        { label: "Ele", replacement: "Does he put?", pt: "Ele coloca?" },
        { label: "Ela", replacement: "Does she put?", pt: "Ela coloca?" },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-4-past",
      original: "Onde você pôs seus garfos? / colheres / facas",
      options: [
        { label: "garfos", replacement: "Where did you put your forks?", pt: "Onde você pôs seus garfos?" },
        { label: "colheres", replacement: "Where did you put your spoons?", pt: "Onde você pôs suas colheres?" },
        { label: "facas", replacement: "Where did you put your knives?", pt: "Onde você pôs suas facas?" },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-5-present",
      original: "fazer / Eu faço. / Nós fazemos. / Eles fazem.",
      options: [
        { label: "Eu faço", replacement: "I do.", pt: "Eu faço." },
        { label: "Nós fazemos", replacement: "We do.", pt: "Nós fazemos." },
        { label: "Eles fazem", replacement: "They do.", pt: "Eles fazem." },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-6-present",
      original: "I don’t do. / Eu não faço. / Nós / Eles",
      options: [
        { label: "Eu não faço", replacement: "I don't do.", pt: "Eu não faço." },
        { label: "Nós", replacement: "We don't do.", pt: "Nós não fazemos." },
        { label: "Eles", replacement: "They don't do.", pt: "Eles não fazem." },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-7-past",
      original: "Did you do? / Você fez? / Eles / Nós",
      options: [
        { label: "Você", replacement: "Did you do?", pt: "Você fez?" },
        { label: "Eles", replacement: "Did they do?", pt: "Eles fizeram?" },
        { label: "Nós", replacement: "Did we do?", pt: "Nós fizemos?" },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-8-present",
      original: "She does. / Ela faz. / Ele",
      options: [
        { label: "Ela", replacement: "She does.", pt: "Ela faz." },
        { label: "Ele", replacement: "He does.", pt: "Ele faz." },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-9-past",
      original: "I didn’t do. / Eu não fiz. / Nós / Eles",
      options: [
        { label: "Eu", replacement: "I didn't do.", pt: "Eu não fiz." },
        { label: "Nós", replacement: "We didn't do.", pt: "Nós não fizemos." },
        { label: "Eles", replacement: "They didn't do.", pt: "Eles não fizeram." },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-10-present",
      original: "Do you do? / Você faz? / Eles / Nós",
      options: [
        { label: "Você", replacement: "Do you do?", pt: "Você faz?" },
        { label: "Eles", replacement: "Do they do?", pt: "Eles fazem?" },
        { label: "Nós", replacement: "Do we do?", pt: "Nós fazemos?" },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-11-past",
      original: "She didn’t do. / Ela não fez. / Ele",
      options: [
        { label: "Ela", replacement: "She didn't do.", pt: "Ela não fez." },
        { label: "Ele", replacement: "He didn't do.", pt: "Ele não fez." },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-12-present",
      original: "Does she do? / Ela faz? / Ele",
      options: [
        { label: "Ela", replacement: "Does she do?", pt: "Ela faz?" },
        { label: "Ele", replacement: "Does he do?", pt: "Ele faz?" },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-13-present",
      original: "She doesn’t do. / Ela não faz. / Ele",
      options: [
        { label: "Ela", replacement: "She doesn't do.", pt: "Ela não faz." },
        { label: "Ele", replacement: "He doesn't do.", pt: "Ele não faz." },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-14-past",
      original: "She did. / Ela fez. / Ele",
      options: [
        { label: "Ela", replacement: "She did.", pt: "Ela fez." },
        { label: "Ele", replacement: "He did.", pt: "Ele fez." },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-15-present",
      original: "O que você quer fazer? / colocar / vender",
      options: [
        { label: "fazer", replacement: "What do you want to do?", pt: "O que você quer fazer?" },
        { label: "colocar", replacement: "What do you want to put?", pt: "O que você quer colocar?" },
        { label: "vender", replacement: "What do you want to sell?", pt: "O que você quer vender?" },
      ],
      currentIndex: 0,
    },
  ];

  // ========== VOCABULARY SUBSTITUTION ==========
  const vocabSubstitution: SubstitutionExercise[] = [
    {
      key: "vocab-1-past",
      original: "I put my clothes in the closet. / Eu coloquei minhas roupas no armário. / no guarda-roupa / na cômoda",
      options: [
        { label: "closet", replacement: "I put my clothes in the closet.", pt: "Eu coloquei minhas roupas no armário." },
        { label: "wardrobe", replacement: "I put my clothes in the wardrobe.", pt: "Eu coloquei minhas roupas no guarda-roupa." },
        { label: "dresser", replacement: "I put my clothes in the dresser.", pt: "Eu coloquei minhas roupas na cômoda." },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-2-present",
      original: "Minhas meias estão na gaveta. / na cômoda / no armário",
      options: [
        { label: "gaveta", replacement: "My socks are in the drawer.", pt: "Minhas meias estão na gaveta." },
        { label: "cômoda", replacement: "My socks are in the dresser.", pt: "Minhas meias estão na cômoda." },
        { label: "armário", replacement: "My socks are in the closet.", pt: "Minhas meias estão no armário." },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-3-past",
      original: "Ela preferia usar roupas casuais. / formais / folgadas",
      options: [
        { label: "casuais", replacement: "She preferred to wear casual clothes.", pt: "Ela preferia usar roupas casuais." },
        { label: "formais", replacement: "She preferred to wear formal clothes.", pt: "Ela preferia usar roupas formais." },
        { label: "folgadas", replacement: "She preferred to wear loose clothes.", pt: "Ela preferia usar roupas folgadas." },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-4-present",
      original: "Eu não gosto de usar roupas apertadas. / formais / folgadas",
      options: [
        { label: "apertadas", replacement: "I don't like to wear tight clothes.", pt: "Eu não gosto de usar roupas apertadas." },
        { label: "formais", replacement: "I don't like to wear formal clothes.", pt: "Eu não gosto de usar roupas formais." },
        { label: "folgadas", replacement: "I don't like to wear loose clothes.", pt: "Eu não gosto de usar roupas folgadas." },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-5-present",
      original: "Do me a favor, open the closet. / Faça-me um favor, abra o armário. / a gaveta / o guarda-roupa",
      options: [
        { label: "closet", replacement: "Do me a favor, open the closet.", pt: "Faça-me um favor, abra o armário." },
        { label: "drawer", replacement: "Do me a favor, open the drawer.", pt: "Faça-me um favor, abra a gaveta." },
        { label: "wardrobe", replacement: "Do me a favor, open the wardrobe.", pt: "Faça-me um favor, abra o guarda-roupa." },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-6-past",
      original: "Ela me fez um favor e colocou este casaco no armário. / esta jaqueta / este terno",
      options: [
        { label: "casaco", replacement: "She did me a favor and put this coat in the closet.", pt: "Ela me fez um favor e colocou este casaco no armário." },
        { label: "jaqueta", replacement: "She did me a favor and put this jacket in the closet.", pt: "Ela me fez um favor e colocou esta jaqueta no armário." },
        { label: "terno", replacement: "She did me a favor and put this suit in the closet.", pt: "Ela me fez um favor e colocou este terno no armário." },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-7-present",
      original: "The change is on the table. / O troco está em cima da mesa. / da mesa de centro / da prateleira",
      options: [
        { label: "table", replacement: "The change is on the table.", pt: "O troco está em cima da mesa." },
        { label: "coffee table", replacement: "The change is on the coffee table.", pt: "O troco está em cima da mesa de centro." },
        { label: "shelf", replacement: "The change is on the shelf.", pt: "O troco está em cima da prateleira." },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-8-past",
      original: "Meus livros estavam em cima do sofá. / da prateleira / da mesa de centro",
      options: [
        { label: "sofá", replacement: "My books were on the sofa.", pt: "Meus livros estavam em cima do sofá." },
        { label: "prateleira", replacement: "My books were on the shelf.", pt: "Meus livros estavam em cima da prateleira." },
        { label: "mesa de centro", replacement: "My books were on the coffee table.", pt: "Meus livros estavam em cima da mesa de centro." },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-9-present",
      original: "Sua carteira está debaixo da cama. / da mesa / da mesa de centro",
      options: [
        { label: "cama", replacement: "Your wallet is under the bed.", pt: "Sua carteira está debaixo da cama." },
        { label: "mesa", replacement: "Your wallet is under the table.", pt: "Sua carteira está debaixo da mesa." },
        { label: "mesa de centro", replacement: "Your wallet is under the coffee table.", pt: "Sua carteira está debaixo da mesa de centro." },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-10-past",
      original: "I lived between the school and the bank. / Eu morava entre a escola e o banco. / Nós / Eles",
      options: [
        { label: "Eu", replacement: "I lived between the school and the bank.", pt: "Eu morava entre a escola e o banco." },
        { label: "Nós", replacement: "We lived between the school and the bank.", pt: "Nós morávamos entre a escola e o banco." },
        { label: "Eles", replacement: "They lived between the school and the bank.", pt: "Eles moravam entre a escola e o banco." },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-11-present",
      original: "Eu quero ir ao outlet de novo. / à loja de departamento / fazer compras",
      options: [
        { label: "outlet", replacement: "I want to go to the outlet again.", pt: "Eu quero ir ao outlet de novo." },
        { label: "loja de departamento", replacement: "I want to go to the department store again.", pt: "Eu quero ir à loja de departamento de novo." },
        { label: "fazer compras", replacement: "I want to go shopping again.", pt: "Eu quero ir fazer compras de novo." },
      ],
      currentIndex: 0,
    },
  ];

  // ========== USEFUL PHRASES (SPEAK LIKE A NATIVE) SUBSTITUTION ==========
  const phrasesSubstitution: SubstitutionExercise[] = [
    {
      key: "phrase-1-past",
      original: "Eu não estava pronto, eu precisava colocar meus sapatos. / tênis / meu terno",
      options: [
        { label: "sapatos", replacement: "I wasn't ready, I needed to put on my shoes.", pt: "Eu não estava pronto, eu precisava colocar meus sapatos." },
        { label: "tênis", replacement: "I wasn't ready, I needed to put on my sneakers.", pt: "Eu não estava pronto, eu precisava colocar meus tênis." },
        { label: "meu terno", replacement: "I wasn't ready, I needed to put on my suit.", pt: "Eu não estava pronto, eu precisava colocar meu terno." },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-2-present",
      original: "Está frio, coloque um casaco. / uma jaqueta / suas meias",
      options: [
        { label: "um casaco", replacement: "It's cold, put on a coat.", pt: "Está frio, coloque um casaco." },
        { label: "uma jaqueta", replacement: "It's cold, put on a jacket.", pt: "Está frio, coloque uma jaqueta." },
        { label: "suas meias", replacement: "It's cold, put on your socks.", pt: "Está frio, coloque suas meias." },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-3-present",
      original: "Eu não quero colocar este conjunto. / vestido / estas calças",
      options: [
        { label: "conjunto", replacement: "I don't want to put on this outfit.", pt: "Eu não quero colocar este conjunto." },
        { label: "vestido", replacement: "I don't want to put on this dress.", pt: "Eu não quero colocar este vestido." },
        { label: "calças", replacement: "I don't want to put on these pants.", pt: "Eu não quero colocar estas calças." },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-4-past",
      original: "Eu tive que me arrumar, estava tarde. / Nós / Ela",
      options: [
        { label: "Eu", replacement: "I had to get dressed, it was late.", pt: "Eu tive que me arrumar, estava tarde." },
        { label: "Nós", replacement: "We had to get dressed, it was late.", pt: "Nós tivemos que nos arrumar, estava tarde." },
        { label: "Ela", replacement: "She had to get dressed, it was late.", pt: "Ela teve que se arrumar, estava tarde." },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-5-present",
      original: "Ela está se arrumando. / para ir à escola / reunião",
      options: [
        { label: "se arrumando", replacement: "She is getting dressed.", pt: "Ela está se arrumando." },
        { label: "para ir à escola", replacement: "She is getting dressed to go to school.", pt: "Ela está se arrumando para ir à escola." },
        { label: "reunião", replacement: "She is getting dressed for the meeting.", pt: "Ela está se arrumando para a reunião." },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-6-past",
      original: "Você ainda precisava se arrumar? / Eles / Ele",
      options: [
        { label: "Você", replacement: "Did you still need to get dressed?", pt: "Você ainda precisava se arrumar?" },
        { label: "Eles", replacement: "Did they still need to get dressed?", pt: "Eles ainda precisavam se arrumar?" },
        { label: "Ele", replacement: "Did he still need to get dressed?", pt: "Ele ainda precisava se arrumar?" },
      ],
      currentIndex: 0,
    },
  ];

  // ========== GRAMMAR SUBSTITUTION ==========
  const grammarSubstitution: SubstitutionExercise[] = [
    {
      key: "grammar-1-present-continuous",
      original: "Você está trabalhando agora? / dirigindo / estudando",
      options: [
        { label: "trabalhando", replacement: "Are you working now?", pt: "Você está trabalhando agora?" },
        { label: "dirigindo", replacement: "Are you driving now?", pt: "Você está dirigindo agora?" },
        { label: "estudando", replacement: "Are you studying now?", pt: "Você está estudando agora?" },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-2-past-continuous",
      original: "Você estava mudando alguma coisa? / Ele / Ela",
      options: [
        { label: "Você", replacement: "Were you changing anything?", pt: "Você estava mudando alguma coisa?" },
        { label: "Ele", replacement: "Was he changing anything?", pt: "Ele estava mudando alguma coisa?" },
        { label: "Ela", replacement: "Was she changing anything?", pt: "Ela estava mudando alguma coisa?" },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-3-present-continuous",
      original: "Ele está procurando pelo ingresso? / pelo recibo / pelo produto",
      options: [
        { label: "ingresso", replacement: "Is he looking for the ticket?", pt: "Ele está procurando pelo ingresso?" },
        { label: "recibo", replacement: "Is he looking for the receipt?", pt: "Ele está procurando pelo recibo?" },
        { label: "produto", replacement: "Is he looking for the product?", pt: "Ele está procurando pelo produto?" },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-4-past-continuous",
      original: "What were you doing? / O que você estava fazendo? / lendo / estudando",
      options: [
        { label: "geral", replacement: "What were you doing?", pt: "O que você estava fazendo?" },
        { label: "lendo", replacement: "What were you reading?", pt: "O que você estava lendo?" },
        { label: "estudando", replacement: "What were you studying?", pt: "O que você estava estudando?" },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-5-present-continuous",
      original: "Você está lavando a louça? / lavando roupa / fazendo a lição de casa",
      options: [
        { label: "louça", replacement: "Are you washing the dishes?", pt: "Você está lavando a louça?" },
        { label: "roupa", replacement: "Are you doing the laundry?", pt: "Você está lavando roupa?" },
        { label: "lição de casa", replacement: "Are you doing your homework?", pt: "Você está fazendo a lição de casa?" },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-6-past-continuous",
      original: "Eles estavam limpando a casa? / a prateleira / a mesa de centro",
      options: [
        { label: "casa", replacement: "Were they cleaning the house?", pt: "Eles estavam limpando a casa?" },
        { label: "prateleira", replacement: "Were they cleaning the shelf?", pt: "Eles estavam limpando a prateleira?" },
        { label: "mesa de centro", replacement: "Were they cleaning the coffee table?", pt: "Eles estavam limpando a mesa de centro?" },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-7-present-continuous",
      original: "Eles estão almoçando? / jantando / fazendo um lanche",
      options: [
        { label: "almoçando", replacement: "Are they having lunch?", pt: "Eles estão almoçando?" },
        { label: "jantando", replacement: "Are they having dinner?", pt: "Eles estão jantando?" },
        { label: "lanche", replacement: "Are they having a snack?", pt: "Eles estão fazendo um lanche?" },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-8-past-continuous",
      original: "Ele estava dormindo? / cozinhando / esperando",
      options: [
        { label: "dormindo", replacement: "Was he sleeping?", pt: "Ele estava dormindo?" },
        { label: "cozinhando", replacement: "Was he cooking?", pt: "Ele estava cozinhando?" },
        { label: "esperando", replacement: "Was he waiting?", pt: "Ele estava esperando?" },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-9-present-continuous",
      original: "O que vocês estão vendendo? / comprando / comendo",
      options: [
        { label: "vendendo", replacement: "What are you selling?", pt: "O que vocês estão vendendo?" },
        { label: "comprando", replacement: "What are you buying?", pt: "O que vocês estão comprando?" },
        { label: "comendo", replacement: "What are you eating?", pt: "O que vocês estão comendo?" },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-10-past-continuous",
      original: "Por que você estava escrevendo esse e-mail? / essa mensagem / essa redação",
      options: [
        { label: "e-mail", replacement: "Why were you writing this e-mail?", pt: "Por que você estava escrevendo esse e-mail?" },
        { label: "mensagem", replacement: "Why were you writing this message?", pt: "Por que você estava escrevendo essa mensagem?" },
        { label: "redação", replacement: "Why were you writing this essay?", pt: "Por que você estava escrevendo essa redação?" },
      ],
      currentIndex: 0,
    },
  ];

  // ========== WRAP UP SUBSTITUTION ==========
  const wrapUpSubstitution: SubstitutionExercise[] = [
    {
      key: "wrapup-1-present",
      original: "to do: the dishes / the laundry / the homework / a favor / my test",
      options: [
        { label: "the dishes", replacement: "I need to do the dishes.", pt: "Eu preciso lavar a louça." },
        { label: "the laundry", replacement: "I need to do the laundry.", pt: "Eu preciso lavar a roupa." },
        { label: "the homework", replacement: "I need to do the homework.", pt: "Eu preciso fazer a lição de casa." },
        { label: "a favor", replacement: "I need to do a favor.", pt: "Eu preciso fazer um favor." },
        { label: "my test", replacement: "I need to do my test.", pt: "Eu preciso fazer minha prova." },
      ],
      currentIndex: 0,
    },
    {
      key: "wrapup-2-past",
      original: "to do (Passado): the dishes / the laundry / the homework / a favor / my test",
      options: [
        { label: "the dishes", replacement: "I did the dishes yesterday.", pt: "Eu lavei a louça ontem." },
        { label: "the laundry", replacement: "I did the laundry yesterday.", pt: "Eu lavei a roupa ontem." },
        { label: "the homework", replacement: "I did the homework yesterday.", pt: "Eu fiz a lição de casa ontem." },
        { label: "a favor", replacement: "I did a favor yesterday.", pt: "Eu fiz um favor ontem." },
        { label: "my test", replacement: "I did my test yesterday.", pt: "Eu fiz minha prova ontem." },
      ],
      currentIndex: 0,
    },
  ];

  // ========== REAL LIFE (MAKE IT YOURS) PRACTICE ==========
  const realLifeSentences = [
    {
      english: "I thought your purse was under the drawer.",
      portuguese: "Eu achei que sua bolsa estava debaixo da cômoda.",
      jsx: <>I <span className="text-blue-600 font-bold">thought</span> your <span className="text-blue-600 font-bold">purse</span> was <span className="text-blue-600 font-bold">under</span> the <span className="text-blue-600 font-bold">drawer</span>.</>
    },
    {
      english: "I always put my socks in the drawer.",
      portuguese: "Eu sempre coloco minhas meias na gaveta.",
      jsx: <>I always <span className="text-blue-600 font-bold">put</span> my <span className="text-blue-600 font-bold">socks</span> in the <span className="text-blue-600 font-bold">drawer</span>.</>
    },
    {
      english: "Your watch is on the coffee table.",
      portuguese: "Seu relógio está em cima da mesa de centro.",
      jsx: <>Your <span className="text-blue-600 font-bold">watch</span> is <span className="text-blue-600 font-bold">on</span> the <span className="text-blue-600 font-bold">coffee table</span>.</>
    },
    {
      english: "Where do you usually put your stuff?",
      portuguese: "Onde você geralmente coloca suas coisas?",
      jsx: <>Where do you usually <span className="text-blue-600 font-bold">put</span> your <span className="text-blue-600 font-bold">stuff</span>?</>
    },
    {
      english: "She put her dresses in the closet.",
      portuguese: "Ela colocou os vestidos dela no armário.",
      jsx: <>She <span className="text-blue-600 font-bold">put</span> her <span className="text-blue-600 font-bold">dresses</span> in the <span className="text-blue-600 font-bold">closet</span>.</>
    },
    {
      english: "Put on a coat. It’s cold today.",
      portuguese: "Coloque um casaco. Está frio hoje.",
      jsx: <><span className="text-blue-600 font-bold">Put on</span> a <span className="text-blue-600 font-bold">coat</span>. It’s cold today.</>
    },
    {
      english: "My office was between the subway station and the park.",
      portuguese: "Meu escritório ficava entre a estação de metrô e o parque.",
      jsx: <>My <span className="text-blue-600 font-bold">office</span> was <span className="text-blue-600 font-bold">between</span> the <span className="text-blue-600 font-bold">subway station</span> and the <span className="text-blue-600 font-bold">park</span>.</>
    },
    {
      english: "Were you doing your homework?",
      portuguese: "Você estava fazendo sua lição de casa?",
      jsx: <><span className="text-blue-600 font-bold">Were</span> you <span className="text-blue-600 font-bold">doing</span> your <span className="text-blue-600 font-bold">homework</span>?</>
    },
    {
      english: "Is she having dinner now?",
      portuguese: "Ela está jantando agora?",
      jsx: <>Is she <span className="text-blue-600 font-bold">having dinner</span> now?</>
    },
    {
      english: "What were you eating?",
      portuguese: "O que você estava comendo?",
      jsx: <>What <span className="text-blue-600 font-bold">were</span> you <span className="text-blue-600 font-bold">eating</span>?</>
    },
    {
      english: "Who are you calling?",
      portuguese: "Para quem você está ligando?",
      jsx: <>Who are you <span className="text-blue-600 font-bold">calling</span>?</>
    },
    {
      english: "Why were you changing your outfit?",
      portuguese: "Por que você estava trocando de roupa?",
      jsx: <>Why <span className="text-blue-600 font-bold">were</span> you <span className="text-blue-600 font-bold">changing</span> your <span className="text-blue-600 font-bold">outfit</span>?</>
    },
    {
      english: "What are the students doing?",
      portuguese: "O que os alunos estão fazendo?",
      jsx: <>What are the <span className="text-blue-600 font-bold">students</span> <span className="text-blue-600 font-bold">doing</span>?</>
    },
  ];

  return (
    <div
      className="min-h-screen rounded-2xl py-16 px-6 bg-fixed"
      style={{
        backgroundImage: `url("https://images.unsplash.com/photo-1542744095-fcf48d80b0fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80")`,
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
            🛍️ Lesson 53 - Going Shopping
          </h1>
          <SpeakSentence text="Learn to talk about shopping, putting clothes away, doing chores, and use Present Continuous and Past Continuous naturally." className="text-xl text-gray-700 max-w-3xl mx-auto mb-8">
            📚 Master the present and past tenses with shopping, closet, and daily routine vocabulary.
          </SpeakSentence>
          <div className="w-64 h-64 mx-auto">
            <img src={mainImage} alt="People shopping" className="w-full h-full object-cover rounded-2xl shadow-md" />
          </div>
        </div>

        {/* ===================== SECTION 1 – VERBS ===================== */}
        <div className="bg-white border-2 border-blue-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 VERBS</h2>
              <PencilIcon onClick={() => openNoteModal('Verbs')} />
            </div>
            <button
              onClick={() => toggleDrill('verbs')}
              className="inline-block rounded-full bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-3 text-sm transition-all duration-300 hover:from-purple-600 hover:to-purple-800"
            >
              {openDrills.verbs ? 'Hide Exercise' : 'Show Exercise'}
            </button>
          </div>

          <div className="p-8">
            <SpeakSentence text="Click on the verbs to hear the pronunciation and practice their forms" className="text-md text-gray-600 mb-4 italic">
              🎧 Click on the verbs to hear the pronunciation and practice their forms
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
              <div className="mt-4 bg-blue-50 rounded-2xl p-6 space-y-4" style={{ animation: 'fadeIn 0.3s ease-out' }}>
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
              <PencilIcon onClick={() => openNoteModal('New Words')} />
            </div>
            <button
              onClick={() => toggleDrill('vocabulary')}
              className="inline-block rounded-full bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-3 text-sm transition-all duration-300 hover:from-purple-600 hover:to-purple-800"
            >
              {openDrills.vocabulary ? 'Hide Exercise' : 'Show Exercise'}
            </button>
          </div>

          <div className="p-8">
            <SpeakSentence text="Click on each word to hear its correct pronunciation" className="text-md text-gray-600 mb-4 italic">
              🎧 Click on each word to hear its correct pronunciation
            </SpeakSentence>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {newWords.map((word, index) => (
                <div key={index} className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                  <SpeakText text={word.english} className="text-blue-600 font-bold cursor-pointer text-left w-full block">
                    {word.english}
                  </SpeakText>
                  <div className="text-gray-600 text-sm mt-1">{word.portuguese}</div>
                </div>
              ))}
            </div>

            <div className="bg-blue-100 rounded-2xl p-5 mb-6">
              <p className="font-semibold mb-2">📌 Assessment – 2’ (Perguntas):</p>
              <div className="space-y-2">
                {assessmentQuestions.map((q, idx) => (
                  <div key={idx} className="bg-white p-3 rounded-lg">
                    <SpeakSentence text={q.en} className="text-blue-700 font-medium">
                      {q.en}
                    </SpeakSentence>
                    <p className="text-gray-600 text-sm mt-1">{q.pt}</p>
                  </div>
                ))}
              </div>
            </div>

            {openDrills.vocabulary && (
              <div className="mt-4 bg-blue-50 rounded-2xl p-6 space-y-4" style={{ animation: 'fadeIn 0.3s ease-out' }}>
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
              <PencilIcon onClick={() => openNoteModal('Speak Like a Native')} />
            </div>
            <button
              onClick={() => toggleDrill('usefulPhrases')}
              className="inline-block rounded-full bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-3 text-sm transition-all duration-300 hover:from-purple-600 hover:to-purple-800"
            >
              {openDrills.usefulPhrases ? 'Hide Exercise' : 'Show Exercise'}
            </button>
          </div>

          <div className="p-8">
            <SpeakSentence text="Practice common phrases for getting dressed and putting on clothes" className="text-md text-gray-600 mb-4 italic">
              💬 Practice common phrases for getting dressed and putting on clothes
            </SpeakSentence>

            {!openDrills.usefulPhrases && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { en: "Put on your shoes now.", pt: "Coloque seus sapatos agora." },
                  { en: "You had five minutes to get dressed.", pt: "Você teve cinco minutos para se arrumar." },
                ].map((item, idx) => (
                  <div key={idx} className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <SpeakSentence text={item.en} className="text-blue-600 font-bold cursor-pointer text-lg mb-2 block">
                      {item.en}
                    </SpeakSentence>
                    <div className="text-gray-600">{item.pt}</div>
                  </div>
                ))}
              </div>
            )}

            {openDrills.usefulPhrases && (
              <div className="mt-4 bg-blue-50 rounded-2xl p-6 space-y-4" style={{ animation: 'fadeIn 0.3s ease-out' }}>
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
              <PencilIcon onClick={() => openNoteModal('Grammar')} />
            </div>
            <button
              onClick={() => toggleDrill('grammar')}
              className="inline-block rounded-full bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-3 text-sm transition-all duration-300 hover:from-purple-600 hover:to-purple-800"
            >
              {openDrills.grammar ? 'Hide Exercise' : 'Show Exercise'}
            </button>
          </div>

          <div className="p-8">
            <div className="bg-blue-100 rounded-2xl p-6 mb-6">
              <h3 className="text-xl font-bold text-blue-800 mb-4 text-center">
                📚 PRESENT CONTINUOUS · PAST CONTINUOUS
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl p-4 border-l-4 border-blue-500">
                  <h4 className="text-lg font-bold text-blue-700 mb-2">📘 Present Continuous</h4>
                  <p className="text-gray-700 text-sm">
                    Ações acontecendo <strong>agora</strong>.
                  </p>
                  <p className="text-gray-700 text-sm mt-1">
                    👍 <strong>Are you trying on the dress again?</strong>
                  </p>
                  <p className="text-gray-700 text-sm">
                    👎 <strong>What are you doing?</strong>
                  </p>
                </div>
                <div className="bg-white rounded-xl p-4 border-l-4 border-orange-500">
                  <h4 className="text-lg font-bold text-orange-700 mb-2">⏳ Past Continuous</h4>
                  <p className="text-gray-700 text-sm">
                    Ações que estavam acontecendo <strong>no passado</strong>.
                  </p>
                  <p className="text-gray-700 text-sm mt-1">
                    👍 <strong>Was she working today?</strong>
                  </p>
                  <p className="text-gray-700 text-sm">
                    👎 <strong>What was he looking for?</strong>
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 p-4 rounded-[20px] text-gray-800 space-y-3 mb-6">
              {grammarExamples.map((example, index) => (
                <div key={index} className="p-3 bg-white rounded-lg">
                  <SpeakSentence text={example.english} className="text-blue-600 font-bold cursor-pointer text-left w-full block">
                    {example.english}
                  </SpeakSentence>
                  <div className="text-gray-600 text-sm mt-1">{example.portuguese}</div>
                </div>
              ))}
            </div>

            {openDrills.grammar && (
              <div className="mt-4 bg-blue-50 rounded-2xl p-6 space-y-4" style={{ animation: 'fadeIn 0.3s ease-out' }}>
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

        {/* ===================== SECTION 5 – WRAP UP ===================== */}
        <div className="bg-white border-2 border-blue-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-700 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 WRAP UP</h2>
              <PencilIcon onClick={() => openNoteModal('Wrap Up')} />
            </div>
            <button
              onClick={() => toggleDrill('wrapUp')}
              className="inline-block rounded-full bg-white text-indigo-700 px-8 py-3 text-sm font-bold transition-all duration-300 hover:bg-indigo-100"
            >
              {openDrills.wrapUp ? 'Hide Exercise' : 'Show Exercise'}
            </button>
          </div>

          <div className="p-8">
            <div className="bg-indigo-50 rounded-2xl p-5 mb-6 space-y-3 text-gray-700">
              <p><strong>Wrap Up – 5’:</strong> As a wrap-up for the first part, play the audio material for page 53 of the Book followed by students&apos; reading in unison. Give and elicit examples from students.</p>
              <p>Before you finish the lesson and give the Homework instructions, ask students to open their books to the <strong>Going Shopping</strong> spread page again, read the Learning Objectives, and mark the ones they accomplished in this lesson.</p>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-md border border-indigo-200 mb-6">
              <p className="text-2xl font-bold text-indigo-600 mb-2">to do:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-gray-700 mb-3">
                <p>• the dishes</p>
                <p>• the laundry</p>
                <p>• the homework</p>
                <p>• a favor</p>
                <p>• my test</p>
              </div>
              <p className="text-sm text-indigo-500 font-semibold">Wiz.me | SPEAKING PRACTICE</p>
            </div>

            {openDrills.wrapUp && (
              <div className="mt-4 bg-indigo-50 rounded-2xl p-6 space-y-4" style={{ animation: 'fadeIn 0.3s ease-out' }}>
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

        {/* ===================== SECTION 6 – MAKE IT YOURS (REAL LIFE) ===================== */}
        <div className="bg-white border-2 border-blue-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 MAKE IT YOURS (REAL LIFE)</h2>
              <PencilIcon onClick={() => openNoteModal('Make It Yours (Real Life)')} />
            </div>
            <div className="text-sm text-blue-100">Practice real-life situations</div>
          </div>

          <div className="p-8">
            <div className="bg-blue-50 rounded-2xl p-5 mb-6 space-y-2 text-gray-700 text-sm">
              <p><strong>Real Life / Make It Yours – 10’:</strong> First, draw students&apos; attention to the images in this section and play the audio only. Then, play the audio again, have students&apos; reading in unison.</p>
              <p>Work on pronunciation correction. To practice structures, they read the sentences as they are; this time ask students to substitute words. Walk around the classroom and monitor performance. If time allows, go back to the images again. In pairs, have students come up with new sentences related to the images and examples from some of the sentences.</p>
            </div>

            <div className="bg-blue-50 rounded-[20px] p-6">
              <div className="flex flex-col lg:flex-row gap-8">
                <div className="lg:w-2/3 space-y-4">
                  {realLifeSentences.map((sentence, index) => (
                    <div key={index} className="group">
                      <div className="flex items-start">
                        <SpeakSentence text={sentence.english} className="text-base font-medium">
                          {index + 1}. {sentence.jsx || sentence.english}
                        </SpeakSentence>
                      </div>
                      <p className="text-sm text-gray-600 mt-0.5 ml-6">{sentence.portuguese}</p>
                    </div>
                  ))}
                </div>

                <div className="lg:w-1/3 flex flex-col gap-4">
                  <div className="bg-white rounded-2xl p-4 shadow-md h-full">
                    <div className="relative h-40 w-full">
                      <img src={talkImage} alt="Clothes" className="rounded-xl object-cover w-full h-full" />
                    </div>
                    <p className="text-center mt-2 text-gray-700 italic">Putting clothes away</p>
                  </div>
                  <div className="bg-white rounded-2xl p-4 shadow-md h-full">
                    <div className="relative h-40 w-full">
                      <img src={watchImage} alt="Shopping" className="rounded-xl object-cover w-full h-full" />
                    </div>
                    <p className="text-center mt-2 text-gray-700 italic">Getting dressed</p>
                  </div>
                  <div className="bg-white rounded-2xl p-4 shadow-md h-full">
                    <div className="relative h-40 w-full">
                      <img src={opinionImage} alt="Daily routine" className="rounded-xl object-cover w-full h-full" />
                    </div>
                    <p className="text-center mt-2 text-gray-700 italic">Doing homework & chores</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation buttons */}
        <div className="flex justify-center gap-4 mt-8">
          <button
            onClick={() => router.push("/cursos/lesson52")}
            className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-8 rounded-full transition-colors"
          >
            &larr; Previous Lesson (52)
          </button>
          <button
            onClick={() => router.push("/cursos/lesson54")}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-full transition-colors"
          >
            Next Lesson (54) &rarr;
          </button>
        </div>
      </div>

      {/* Floating Pencil Button */}
      <button
        onClick={() => openNoteModal('Anotações Globais')}
        className="fixed bottom-8 right-8 z-50 bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4 rounded-full shadow-2xl hover:shadow-3xl hover:scale-110 active:scale-95 transition-all duration-300 flex items-center justify-center group"
        title="Fazer anotações em qualquer momento"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 group-hover:animate-bounce" viewBox="0 0 20 20" fill="currentColor">
          <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
        </svg>
      </button>

      {/* Note Modal */}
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
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}