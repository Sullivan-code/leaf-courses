"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Volume2, Eye, EyeOff, X, ExternalLink, Maximize2 } from "lucide-react";

type SectionKey = 'verbs' | 'vocabulary' | 'usefulPhrases' | 'grammar' | 'realLife' | 'checkout';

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
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
      </svg>
    </button>
  );
}

// ============================================
// MAIN COMPONENT – LESSON 55
// ============================================
export default function Lesson55HobbiesAndTraveling() {
  const router = useRouter();
  const [openDrills, setOpenDrills] = useState({
    verbs: false,
    vocabulary: false,
    usefulPhrases: false,
    grammar: false,
    realLife: false,
    checkout: false,
  });

  const [noteModal, setNoteModal] = useState<NoteModalState>({
    isOpen: false,
    sectionTitle: '',
    noteContent: '',
  });

  const [savedNotes, setSavedNotes] = useState<Record<string, string>>({});
  const [substitutionState, setSubstitutionState] = useState<Record<string, number>>({});
  
  // Estado para o Modal da Imagem do Grammar
  const [isGrammarImgModalOpen, setIsGrammarImgModalOpen] = useState(false);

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

  // Links das Imagens
  const backgroundImage = "https://raw.githubusercontent.com/Sullivan-code/english-audios/main/batch10-background.png";
  const mainImage = "https://raw.githubusercontent.com/Sullivan-code/english-audios/main/l55-main.png";
  
  const talkImage = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80";
  const watchImage = "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80";
  const opinionImage = "https://images.unsplash.com/photo-1543269865-cbf427effbad?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80";
  
  // Imagem do Grammar
  const grammarCustomImage = "https://raw.githubusercontent.com/Sullivan-code/english-audios/main/l55-grammar-img.png";

  // ========== LESSON 55 DATA ==========
  
  const verbs = [
    {
      label: "to play / played",
      forms: [
        { en: "to play", pt: "jogar, tocar, brincar", tense: "Infinitive" },
        { en: "played", pt: "jogou, tocou, brincou", tense: "Past" },
      ],
    },
    {
      label: "to run / ran",
      forms: [
        { en: "to run", pt: "correr", tense: "Infinitive" },
        { en: "ran", pt: "correu", tense: "Past" },
      ],
    },
  ];

  const newWords = [
    { english: "guitar", portuguese: "violão" },
    { english: "electric guitar", portuguese: "guitarra" },
    { english: "piano", portuguese: "piano" },
    { english: "keyboard", portuguese: "teclado" },
    { english: "drums", portuguese: "bateria" },
    { english: "flute", portuguese: "flauta" },
    { english: "violin", portuguese: "violino" },
    { english: "instrument", portuguese: "instrumento" },
    { english: "game", portuguese: "jogo" },
    { english: "soccer", portuguese: "futebol" },
    { english: "basketball", portuguese: "basquete" },
    { english: "volleyball", portuguese: "vôlei" },
    { english: "hobby", portuguese: "passatempo" },
    { english: "yoga", portuguese: "ioga" },
    { english: "marathon", portuguese: "maratona" },
    { english: "treadmill", portuguese: "esteira (ergométrica)" },
  ];

  // ===== GRAMMAR EXAMPLES – Can / Can't / Could =====
  const grammarExamples = [
    { english: "I can play the piano very well, but I can't play the drums.", portuguese: "Eu consigo tocar piano muito bem, mas não consigo tocar bateria." },
    { english: "She can play soccer and basketball, but she can't run a marathon.", portuguese: "Ela consegue jogar futebol e basquete, mas não consegue correr uma maratona." },
    { english: "When I was younger, I could run very fast and play soccer all day.", portuguese: "Quando eu era mais jovem, eu conseguia correr muito rápido e jogar futebol o dia todo." },
    { english: "He couldn't play the guitar last year, but now he plays very well.", portuguese: "Ele não conseguia tocar violão no ano passado, mas agora ele toca muito bem." },
    { english: "Could you ride a bike when you were five years old?", portuguese: "Você conseguia andar de bicicleta quando tinha cinco anos?" },
    { english: "They couldn't run in the park yesterday because of the heavy rain.", portuguese: "Eles não conseguiram correr no parque ontem por causa da chuva forte." },
    { english: "I could speak two languages when I was a teenager.", portuguese: "Eu conseguia falar dois idiomas quando era adolescente." },
  ];

  // ========== VERBS SUBSTITUTION (Alternando Presente e Passado) ==========
  const verbsSubstitution: SubstitutionExercise[] = [
    {
      key: "verb-1-mix",
      original: "I play the guitar every day. / We play / They play",
      options: [
        { label: "I play", replacement: "I play the guitar every day.", pt: "Eu toco violão todos os dias." },
        { label: "We play", replacement: "We play the guitar every day.", pt: "Nós tocamos violão todos os dias." },
        { label: "They play", replacement: "They play the guitar every day.", pt: "Eles tocam violão todos os dias." },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-2-mix",
      original: "I played the guitar yesterday. / We played / They played",
      options: [
        { label: "I played", replacement: "I played the guitar yesterday.", pt: "Eu toquei violão ontem." },
        { label: "We played", replacement: "We played the guitar yesterday.", pt: "Nós tocamos violão ontem." },
        { label: "They played", replacement: "They played the guitar yesterday.", pt: "Eles tocaram violão ontem." },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-3-mix",
      original: "Do you play any instruments? / Does he play / Does she play",
      options: [
        { label: "Do you play", replacement: "Do you play any instruments?", pt: "Você toca algum instrumento?" },
        { label: "Does he play", replacement: "Does he play any instruments?", pt: "Ele toca algum instrumento?" },
        { label: "Does she play", replacement: "Does she play any instruments?", pt: "Ela toca algum instrumento?" },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-4-mix",
      original: "Did you play any instruments yesterday? / Did he play / Did she play",
      options: [
        { label: "Did you play", replacement: "Did you play any instruments yesterday?", pt: "Você tocou algum instrumento ontem?" },
        { label: "Did he play", replacement: "Did he play any instruments yesterday?", pt: "Ele tocou algum instrumento ontem?" },
        { label: "Did she play", replacement: "Did she play any instruments yesterday?", pt: "Ela tocou algum instrumento ontem?" },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-5-mix",
      original: "She runs in the park every morning. / He runs / They run",
      options: [
        { label: "She runs", replacement: "She runs in the park every morning.", pt: "Ela corre no parque todas as manhãs." },
        { label: "He runs", replacement: "He runs in the park every morning.", pt: "Ele corre no parque todas as manhãs." },
        { label: "They run", replacement: "They run in the park every morning.", pt: "Eles correm no parque todas as manhãs." },
      ],
      currentIndex: 0,
    },
    {
      key: "verb-6-mix",
      original: "She ran in the park last morning. / He ran / They ran",
      options: [
        { label: "She ran", replacement: "She ran in the park last morning.", pt: "Ela correu no parque ontem de manhã." },
        { label: "He ran", replacement: "He ran in the park last morning.", pt: "Ele correu no parque ontem de manhã." },
        { label: "They ran", replacement: "They ran in the park last morning.", pt: "Eles correram no parque ontem de manhã." },
      ],
      currentIndex: 0,
    },
  ];

  // ========== VOCABULARY SUBSTITUTION (B1 phrases) ==========
  const vocabSubstitution: SubstitutionExercise[] = [
    {
      key: "vocab-1",
      original: "I want to learn how to play the guitar. / the piano / the drums",
      options: [
        { label: "the guitar", replacement: "I want to learn how to play the guitar.", pt: "Eu quero aprender a tocar violão." },
        { label: "the piano", replacement: "I want to learn how to play the piano.", pt: "Eu quero aprender a tocar piano." },
        { label: "the drums", replacement: "I want to learn how to play the drums.", pt: "Eu quero aprender a tocar bateria." },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-2",
      original: "My favorite hobby is playing soccer with my friends. / basketball / volleyball",
      options: [
        { label: "soccer", replacement: "My favorite hobby is playing soccer with my friends.", pt: "Meu passatempo favorito é jogar futebol com meus amigos." },
        { label: "basketball", replacement: "My favorite hobby is playing basketball with my friends.", pt: "Meu passatempo favorito é jogar basquete com meus amigos." },
        { label: "volleyball", replacement: "My favorite hobby is playing volleyball with my friends.", pt: "Meu passatempo favorito é jogar vôlei com meus amigos." },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-3",
      original: "She plays the flute in the school band. / the violin / the keyboard",
      options: [
        { label: "the flute", replacement: "She plays the flute in the school band.", pt: "Ela toca flauta na banda da escola." },
        { label: "the violin", replacement: "She plays the violin in the school band.", pt: "Ela toca violino na banda da escola." },
        { label: "the keyboard", replacement: "She plays the keyboard in the school band.", pt: "Ela toca teclado na banda da escola." },
      ],
      currentIndex: 0,
    },
    {
      key: "vocab-4",
      original: "I do yoga every morning to relax. / run on the treadmill / go swimming",
      options: [
        { label: "do yoga", replacement: "I do yoga every morning to relax.", pt: "Eu faço ioga todas as manhãs para relaxar." },
        { label: "run on the treadmill", replacement: "I run on the treadmill every morning to relax.", pt: "Eu corro na esteira todas as manhãs para relaxar." },
        { label: "go swimming", replacement: "I go swimming every morning to relax.", pt: "Eu vou nadar todas as manhãs para relaxar." },
      ],
      currentIndex: 0,
    },
  ];

  // ========== SPEAK LIKE A NATIVE (Presente e Passado alternados) ==========
  const phrasesSubstitution: SubstitutionExercise[] = [
    {
      key: "phrase-1",
      original: "I ride a bike every day to stay healthy. / to work / to school",
      options: [
        { label: "to stay healthy", replacement: "I ride a bike every day to stay healthy.", pt: "Eu ando de bicicleta todos os dias para me manter saudável." },
        { label: "to work", replacement: "I ride a bike every day to work.", pt: "Eu ando de bicicleta todos os dias para o trabalho." },
        { label: "to school", replacement: "I ride a bike every day to school.", pt: "Eu ando de bicicleta todos os dias para a escola." },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-2",
      original: "I rode a bike every day to stay healthy last summer. / to work / to school",
      options: [
        { label: "to stay healthy", replacement: "I rode a bike every day to stay healthy last summer.", pt: "Eu andei de bicicleta todos os dias para me manter saudável no verão passado." },
        { label: "to work", replacement: "I rode a bike every day to work last summer.", pt: "Eu andei de bicicleta todos os dias para o trabalho no verão passado." },
        { label: "to school", replacement: "I rode a bike every day to school last summer.", pt: "Eu andei de bicicleta todos os dias para a escola no verão passado." },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-3",
      original: "I have fun at the game this weekend, and I ride my bike there. / at the party / at the concert",
      options: [
        { label: "at the game", replacement: "I have fun at the game this weekend, and I ride my bike there.", pt: "Eu me divirto no jogo neste fim de semana, e ando de bicicleta até lá." },
        { label: "at the party", replacement: "I have fun at the party this weekend, and I ride my bike there.", pt: "Eu me divirto na festa neste fim de semana, e ando de bicicleta até lá." },
        { label: "at the concert", replacement: "I have fun at the concert this weekend, and I ride my bike there.", pt: "Eu me divirto no show neste fim de semana, e ando de bicicleta até lá." },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-4",
      original: "I had fun at the game this weekend, and I rode my bike there. / at the party / at the concert",
      options: [
        { label: "at the game", replacement: "I had fun at the game this weekend, and I rode my bike there.", pt: "Eu me diverti no jogo neste fim de semana, e andei de bicicleta até lá." },
        { label: "at the party", replacement: "I had fun at the party this weekend, and I rode my bike there.", pt: "Eu me diverti na festa neste fim de semana, e andei de bicicleta até lá." },
        { label: "at the concert", replacement: "I had fun at the concert this weekend, and I rode my bike there.", pt: "Eu me diverti no show neste fim de semana, e andei de bicicleta até lá." },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-5",
      original: "I go running in the morning, and you go swimming. / in the afternoon / at night",
      options: [
        { label: "in the morning", replacement: "I go running in the morning, and you go swimming.", pt: "Eu vou correr de manhã, e você vai nadar." },
        { label: "in the afternoon", replacement: "I go running in the afternoon, and you go swimming.", pt: "Eu vou correr à tarde, e você vai nadar." },
        { label: "at night", replacement: "I go running at night, and you go swimming.", pt: "Eu vou correr à noite, e você vai nadar." },
      ],
      currentIndex: 0,
    },
    {
      key: "phrase-6",
      original: "I am running in the morning, and you are swimming. / in the afternoon / at night",
      options: [
        { label: "in the morning", replacement: "I am running in the morning, and you are swimming.", pt: "Eu estou correndo de manhã, e você está nadando." },
        { label: "in the afternoon", replacement: "I am running in the afternoon, and you are swimming.", pt: "Eu estou correndo à tarde, e você está nadando." },
        { label: "at night", replacement: "I am running at night, and you are swimming.", pt: "Eu estou correndo à noite, e você está nadando." },
      ],
      currentIndex: 0,
    },
  ];

  // ========== GRAMMAR SUBSTITUTION (Alternando Presente e Passado) ==========
  const grammarSubstitution: SubstitutionExercise[] = [
    {
      key: "grammar-1",
      original: "I can play the piano very well. / the guitar / the violin",
      options: [
        { label: "the piano", replacement: "I can play the piano very well.", pt: "Eu consigo tocar piano muito bem." },
        { label: "the guitar", replacement: "I can play the guitar very well.", pt: "Eu consigo tocar violão muito bem." },
        { label: "the violin", replacement: "I can play the violin very well.", pt: "Eu consigo tocar violino muito bem." },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-2",
      original: "I could play the piano very well when I was a child. / the guitar / the violin",
      options: [
        { label: "the piano", replacement: "I could play the piano very well when I was a child.", pt: "Eu conseguia tocar piano muito bem quando era criança." },
        { label: "the guitar", replacement: "I could play the guitar very well when I was a child.", pt: "Eu conseguia tocar violão muito bem quando era criança." },
        { label: "the violin", replacement: "I could play the violin very well when I was a child.", pt: "Eu conseguia tocar violino muito bem quando era criança." },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-3",
      original: "She can't run a marathon, but she is training. / swim / play volleyball",
      options: [
        { label: "run a marathon", replacement: "She can't run a marathon, but she is training.", pt: "Ela não consegue correr uma maratona, mas ela está treinando." },
        { label: "swim", replacement: "She can't swim, but she is training.", pt: "Ela não consegue nadar, mas ela está treinando." },
        { label: "play volleyball", replacement: "She can't play volleyball, but she is training.", pt: "Ela não consegue jogar vôlei, mas ela está treinando." },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-4",
      original: "She couldn't run a marathon last year, but now she can. / swim / play volleyball",
      options: [
        { label: "run a marathon", replacement: "She couldn't run a marathon last year, but now she can.", pt: "Ela não conseguia correr uma maratona no ano passado, mas agora ela consegue." },
        { label: "swim", replacement: "She couldn't swim last year, but now she can.", pt: "Ela não conseguia nadar no ano passado, mas agora ela consegue." },
        { label: "play volleyball", replacement: "She couldn't play volleyball last year, but now she can.", pt: "Ela não conseguia jogar vôlei no ano passado, mas agora ela consegue." },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-5",
      original: "He can speak Italian and German fluently. / Spanish / French",
      options: [
        { label: "Italian and German", replacement: "He can speak Italian and German fluently.", pt: "Ele consegue falar italiano e alemão fluentemente." },
        { label: "Spanish", replacement: "He can speak Spanish fluently.", pt: "Ele consegue falar espanhol fluentemente." },
        { label: "French", replacement: "He can speak French fluently.", pt: "Ele consegue falar francês fluentemente." },
      ],
      currentIndex: 0,
    },
    {
      key: "grammar-6",
      original: "He could speak Italian and German fluently when he lived in Europe. / Spanish / French",
      options: [
        { label: "Italian and German", replacement: "He could speak Italian and German fluently when he lived in Europe.", pt: "Ele conseguia falar italiano e alemão fluentemente quando morava na Europa." },
        { label: "Spanish", replacement: "He could speak Spanish fluently when he lived in Europe.", pt: "Ele conseguia falar espanhol fluentemente quando morava na Europa." },
        { label: "French", replacement: "He could speak French fluently when he lived in Europe.", pt: "Ele conseguia falar francês fluentemente quando morava na Europa." },
      ],
      currentIndex: 0,
    },
  ];

  // ========== REAL LIFE PRACTICE (B1 - Frases maiores e vocabulário específico) ==========
  const realLifeSentences = [
    { english: "I think he plays soccer at the university, and he also runs every morning before class.", portuguese: "Eu acho que ele joga futebol na universidade, e ele também corre todas as manhãs antes da aula.",
      jsx: <>I think he <span className="text-blue-600 font-bold">plays soccer</span> at the university, and he also <span className="text-blue-600 font-bold">runs</span> every morning before class.</> },
    { english: "He usually rode his bike on weekends when he lived in the countryside.", portuguese: "Ele geralmente andava de bicicleta nos fins de semana quando morava no campo.",
      jsx: <>He usually <span className="text-blue-600 font-bold">rode his bike</span> on weekends when he lived in the countryside.</> },
    { english: "How often did you run in the park when you were training for the marathon?", portuguese: "Com que frequência você corria no parque quando estava treinando para a maratona?",
      jsx: <>How often did you <span className="text-blue-600 font-bold">run</span> in the park when you were training for the marathon?</> },
    { english: "How many instruments could you play before you started taking music lessons?", portuguese: "Quantos instrumentos você conseguia tocar antes de começar a ter aulas de música?",
      jsx: <>How many <span className="text-blue-600 font-bold">instruments</span> could you <span className="text-blue-600 font-bold">play</span> before you started taking music lessons?</> },
    { english: "Could she play the drums when she was in high school?", portuguese: "Ela conseguia tocar bateria quando estava no ensino médio?",
      jsx: <>Could she <span className="text-blue-600 font-bold">play the drums</span> when she was in high school?</> },
    { english: "Our children loved to play with their grandfather, and they rode their bikes with him every afternoon.", portuguese: "Nossos filhos amavam brincar com o avô deles, e eles andavam de bicicleta com ele todas as tardes.",
      jsx: <>Our children loved to <span className="text-blue-600 font-bold">play</span> with their grandfather, and they <span className="text-blue-600 font-bold">rode</span> their bikes with him every afternoon.</> },
    { english: "Yes, you could learn new languages when you were younger, but you didn't practice.", portuguese: "Sim, você conseguia aprender novos idiomas quando era mais jovem, mas você não praticava.",
      jsx: <>Yes, you <span className="text-blue-600 font-bold">could learn</span> new languages when you were younger, but you didn't practice.</> },
    { english: "I think he could run a marathon last year because he was training every day.", portuguese: "Eu acho que ele conseguia correr uma maratona no ano passado porque ele estava treinando todos os dias.",
      jsx: <>I think he <span className="text-blue-600 font-bold">could run</span> a marathon last year because he was training every day.</> },
    { english: "We could start our classes next week, but we decided to wait until the new semester.", portuguese: "Nós podíamos começar nossas aulas na próxima semana, mas decidimos esperar até o novo semestre.",
      jsx: <>We <span className="text-blue-600 font-bold">could start</span> our classes next week, but we decided to wait until the new semester.</> },
    { english: "My sister couldn't read in Spanish last year, but she can now after her exchange program.", portuguese: "Minha irmã não conseguia ler em espanhol no ano passado, mas ela consegue agora depois do intercâmbio dela.",
      jsx: <>My sister <span className="text-blue-600 font-bold">couldn't read</span> in Spanish last year, but she can now after her exchange program.</> },
  ];

  // ========== CHECKOUT SUBSTITUTION (B1 phrases) ==========
  const checkoutSubstitution: SubstitutionExercise[] = [
    {
      key: "checkout-1",
      original: "I played soccer in the park with my friends last weekend. / basketball / volleyball",
      options: [
        { label: "soccer", replacement: "I played soccer in the park with my friends last weekend.", pt: "Eu joguei futebol no parque com meus amigos no fim de semana passado." },
        { label: "basketball", replacement: "I played basketball in the park with my friends last weekend.", pt: "Eu joguei basquete no parque com meus amigos no fim de semana passado." },
        { label: "volleyball", replacement: "I played volleyball in the park with my friends last weekend.", pt: "Eu joguei vôlei no parque com meus amigos no fim de semana passado." },
      ],
      currentIndex: 0,
    },
    {
      key: "checkout-2",
      original: "I play the flute in the school band every week. / the guitar / the piano",
      options: [
        { label: "flute", replacement: "I play the flute in the school band every week.", pt: "Eu toco flauta na banda da escola toda semana." },
        { label: "guitar", replacement: "I play the guitar in the school band every week.", pt: "Eu toco violão na banda da escola toda semana." },
        { label: "piano", replacement: "I play the piano in the school band every week.", pt: "Eu toco piano na banda da escola toda semana." },
      ],
      currentIndex: 0,
    },
    {
      key: "checkout-3",
      original: "I could run on the treadmill for an hour when I was in shape. / to run in the park / to run on the beach",
      options: [
        { label: "on the treadmill", replacement: "I could run on the treadmill for an hour when I was in shape.", pt: "Eu conseguia correr na esteira por uma hora quando estava em forma." },
        { label: "in the park", replacement: "I could run in the park for an hour when I was in shape.", pt: "Eu conseguia correr no parque por uma hora quando estava em forma." },
        { label: "on the beach", replacement: "I could run on the beach for an hour when I was in shape.", pt: "Eu conseguia correr na praia por uma hora quando estava em forma." },
      ],
      currentIndex: 0,
    },
    {
      key: "checkout-4",
      original: "I go swimming every weekend, and I also ride my bike. / running / biking",
      options: [
        { label: "swimming", replacement: "I go swimming every weekend, and I also ride my bike.", pt: "Eu vou nadar todo fim de semana, e também ando de bicicleta." },
        { label: "running", replacement: "I go running every weekend, and I also ride my bike.", pt: "Eu vou correr todo fim de semana, e também ando de bicicleta." },
        { label: "biking", replacement: "I go biking every weekend, and I also ride my bike.", pt: "Eu vou andar de bicicleta todo fim de semana, e também ando de bicicleta." },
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
            🎸 Lesson 55 - Hobbies & Traveling
          </h1>
          <SpeakSentence text="Learn to talk about your hobbies, sports, musical instruments, and use can/can't/could to express ability." className="text-xl text-gray-700 max-w-3xl mx-auto mb-8">
            📚 Learn to talk about your hobbies, sports, musical instruments, and use can/can't/could to express ability.
          </SpeakSentence>
          <div className="w-64 h-64 mx-auto">
            <img src={mainImage} alt="People playing guitar" className="w-full h-full object-cover rounded-2xl shadow-md" />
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
              <p className="font-semibold">📌 Exemplos:</p>
              <p className="text-gray-700">I played the guitar. / Do you have any hobbies? / She ran a marathon.</p>
              <p className="text-gray-700">He played the piano. / I went running every morning.</p>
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
            <SpeakSentence text="Practice common phrases for hobbies and traveling" className="text-md text-gray-600 mb-4 italic">
              💬 Practice common phrases for hobbies and traveling
            </SpeakSentence>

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

            {!openDrills.usefulPhrases && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { en: "I ride a bike every day to stay healthy.", pt: "Eu ando de bicicleta todos os dias para me manter saudável." },
                  { en: "I rode a bike every day to stay healthy last summer.", pt: "Eu andei de bicicleta todos os dias para me manter saudável no verão passado." },
                  { en: "I have fun at the game, and I ride my bike there.", pt: "Eu me divirto no jogo, e ando de bicicleta até lá." },
                  { en: "I had fun at the game, and I rode my bike there.", pt: "Eu me diverti no jogo, e andei de bicicleta até lá." },
                  { en: "I go running in the morning, and you go swimming.", pt: "Eu vou correr de manhã, e você vai nadar." },
                  { en: "I am running in the morning, and you are swimming.", pt: "Eu estou correndo de manhã, e você está nadando." },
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
            {/* Imagem Grande no início do Grammar com botões de ação */}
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
                📚 CAN / CAN'T / COULD (Ability)
              </h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl p-4 border-l-4 border-blue-500">
                  <h4 className="text-lg font-bold text-blue-700 mb-2">✅ CAN (Ability)</h4>
                  <p className="text-gray-700 text-sm">
                    Use para dizer que você <strong>consegue</strong> fazer algo no presente.
                  </p>
                  <p className="text-gray-700 text-sm mt-1">
                    👍 <strong>I can play the piano.</strong> (eu consigo tocar piano)
                  </p>
                </div>
                <div className="bg-white rounded-xl p-4 border-l-4 border-red-500">
                  <h4 className="text-lg font-bold text-red-700 mb-2">❌ CAN'T (Inability)</h4>
                  <p className="text-gray-700 text-sm">
                    Use para dizer que você <strong>não consegue</strong> fazer algo no presente.
                  </p>
                  <p className="text-gray-700 text-sm mt-1">
                    👎 <strong>I can't play the drums.</strong> (eu não consigo tocar bateria)
                  </p>
                </div>
                <div className="bg-white rounded-xl p-4 border-l-4 border-green-500">
                  <h4 className="text-lg font-bold text-green-700 mb-2">🕰️ COULD (Past Ability)</h4>
                  <p className="text-gray-700 text-sm">
                    Use para dizer que você <strong>conseguia</strong> fazer algo no passado.
                  </p>
                  <p className="text-gray-700 text-sm mt-1">
                    👍 <strong>I could run very fast.</strong> (eu conseguia correr muito rápido)
                  </p>
                </div>
              </div>
              <p className="text-center text-gray-500 text-xs mt-4 italic">
                Lembre-se: "can" e "could" são sempre seguidos do verbo na forma base!
              </p>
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

        {/* ===================== SECTION 5 – REAL LIFE ===================== */}
        <div className="bg-white border-2 border-blue-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 REAL LIFE</h2>
              <PencilIcon onClick={() => openNoteModal('Real Life Practice')} />
            </div>
            <div className="text-sm text-blue-100">Practice real-life situations</div>
          </div>

          <div className="p-8">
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
                      <img src={talkImage} alt="Playing guitar" className="rounded-xl object-cover w-full h-full" />
                    </div>
                    <p className="text-center mt-2 text-gray-700 italic">Learning an instrument</p>
                  </div>
                  <div className="bg-white rounded-2xl p-4 shadow-md h-full">
                    <div className="relative h-40 w-full">
                      <img src={watchImage} alt="Running outside" className="rounded-xl object-cover w-full h-full" />
                    </div>
                    <p className="text-center mt-2 text-gray-700 italic">Running a marathon</p>
                  </div>
                  <div className="bg-white rounded-2xl p-4 shadow-md h-full">
                    <div className="relative h-40 w-full">
                      <img src={opinionImage} alt="Playing sports" className="rounded-xl object-cover w-full h-full" />
                    </div>
                    <p className="text-center mt-2 text-gray-700 italic">Playing sports with friends</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===================== SECTION 6 – CHECKOUT ===================== */}
        <div className="bg-white border-2 border-blue-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-700 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 CHECK IT OUT!</h2>
              <PencilIcon onClick={() => openNoteModal('Check It Out')} />
            </div>
            <button
              onClick={() => toggleDrill('checkout')}
              className="inline-block rounded-full bg-white text-indigo-700 px-8 py-3 text-sm font-bold transition-all duration-300 hover:bg-indigo-100"
            >
              {openDrills.checkout ? 'Hide Exercise' : 'Show Exercise'}
            </button>
          </div>

          <div className="p-8">
            <p className="text-md text-gray-600 mb-4 italic">🗣️ Practice the key expressions from the lesson!</p>

            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div className="bg-white p-5 rounded-2xl shadow-md border border-indigo-200">
                <p className="text-2xl font-bold text-indigo-600">play / played</p>
                <p className="text-gray-500">= jogar, tocar, brincar</p>
                <p className="mt-2 text-gray-700">✨ I <strong>play</strong> soccer.</p>
                <p className="text-gray-700">✨ She <strong>played</strong> the piano yesterday.</p>
              </div>
              <div className="bg-white p-5 rounded-2xl shadow-md border border-indigo-200">
                <p className="text-2xl font-bold text-indigo-600">run / ran</p>
                <p className="text-gray-500">= correr</p>
                <p className="mt-2 text-gray-700">✨ I <strong>run</strong> every morning.</p>
                <p className="text-gray-700">✨ He <strong>ran</strong> a marathon last year.</p>
              </div>
            </div>

            {openDrills.checkout && (
              <div className="mt-4 bg-indigo-50 rounded-2xl p-6 space-y-4" style={{ animation: 'fadeIn 0.3s ease-out' }}>
                {checkoutSubstitution.map((ex) => (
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

        {/* ===================== SECTION 7 – WRAP UP ===================== */}
        <div className="bg-white border-2 border-blue-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-8 flex justify-between items-center">
            <div>
              <h2 className="text-3xl font-bold">🔹 WRAP UP!</h2>
              <SpeakSentence text="Key expressions and useful vocabulary to remember" className="mt-2 text-blue-100 italic">
                📝 Key expressions and useful vocabulary to remember
              </SpeakSentence>
            </div>
          </div>

          <div className="flex flex-col md:flex-row">
            <div className="bg-green-800 text-white flex-1 p-6 space-y-4">
              <h3 className="font-bold text-lg mb-4 text-yellow-300">HOBBIES & ACTIVITIES</h3>
              {[
                { en: "I played the guitar every day.", pt: "Eu toquei violão todos os dias." },
                { en: "She played soccer on weekends.", pt: "Ela jogou futebol nos fins de semana." },
                { en: "He ran in the park every morning.", pt: "Ele correu no parque todas as manhãs." },
                { en: "I rode a bike to stay healthy.", pt: "Eu andei de bicicleta para me manter saudável." },
                { en: "I went swimming and you went running.", pt: "Eu fui nadar e você foi correr." },
              ].map((item, idx) => (
                <div key={idx} className="p-3 bg-green-700 rounded-lg">
                  <SpeakSentence text={item.en} className="font-bold text-green-50">{item.en}</SpeakSentence>
                  <p className="text-green-200 text-sm mt-1">{item.pt}</p>
                </div>
              ))}
            </div>

            <div className="bg-red-800 text-white flex-1 p-6 space-y-4">
              <h3 className="font-bold text-lg mb-4 text-yellow-300">CAN / CAN'T / COULD</h3>
              {[
                { en: "I can play the piano very well.", pt: "Eu consigo tocar piano muito bem." },
                { en: "She can play soccer and basketball.", pt: "Ela consegue jogar futebol e basquete." },
                { en: "He could speak Italian when he was younger.", pt: "Ele conseguia falar italiano quando era mais jovem." },
                { en: "I couldn't play this instrument.", pt: "Eu não conseguia tocar este instrumento." },
                { en: "They couldn't run in this place.", pt: "Eles não conseguiram correr neste lugar." },
              ].map((item, idx) => (
                <div key={idx} className="p-3 bg-red-700 rounded-lg">
                  <SpeakSentence text={item.en} className="font-bold text-red-50">{item.en}</SpeakSentence>
                  <p className="text-red-200 text-sm mt-1">{item.pt}</p>
                </div>
              ))}

              <div className="pt-4 border-t border-red-600 mt-4">
                <div className="bg-red-700 rounded-lg overflow-hidden">
                  <img src={grammarCustomImage} alt="Grammar practice" className="w-full h-32 object-cover object-top" />
                  <div className="p-3">
                    <p className="text-yellow-200 text-sm font-medium">📚 Grammar Focus</p>
                    <p className="text-red-200 text-xs">Can / Can't / Could for Ability</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation buttons */}
        <div className="flex justify-center gap-4 mt-8">
          <button
            onClick={() => router.push("/cursos/lesson54")}
            className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-8 rounded-full transition-colors"
          >
            &larr; Previous Lesson (54)
          </button>
          <button
            onClick={() => router.push("/cursos/lesson56")}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-full transition-colors"
          >
            Next Lesson (56) &rarr;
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

      {/* Modal da Imagem do Grammar (Abrir na mesma aba) */}
      {isGrammarImgModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-[200] p-4" style={{ animation: 'fadeIn 0.3s ease-out' }}>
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
          from { opacity: 0; transform: translateY(-10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}