"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import { 
  Pause, Play, RotateCcw, Volume2, ChevronUp, ChevronDown, 
  Check, XCircle, Save, ArrowLeft, ArrowRight 
} from "lucide-react";

// ============================================
// LESSON 58 – HOBBIES & TRAVELING (CAN / CAN'T)
// Theme: Expressing abilities and possibilities using CAN / CAN'T
// Level: A2-B1 - Intermediate
// ============================================

// ============================================
// SPEAK RIGHT NOW - IMAGES FOR CAN/CAN'T PRACTICE
// ============================================
const speakNowImages = [
  { id: 1, action: "run a marathon", image: "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?q=80&w=2070&auto=format&fit=crop", cant: false },
  { id: 2, action: "play the guitar", image: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?q=80&w=2070&auto=format&fit=crop", cant: false },
  { id: 3, action: "swim", image: "https://images.unsplash.com/photo-1438029071396-1e831a7fa6d8?q=80&w=2073&auto=format&fit=crop", cant: false },
  { id: 4, action: "speak Chinese", image: "https://images.unsplash.com/photo-1528164344705-47542687000d?q=80&w=2069&auto=format&fit=crop", cant: true },
  { id: 5, action: "cook", image: "https://images.unsplash.com/photo-1556910104-6d2b6a8c9a5a?q=80&w=2070&auto=format&fit=crop", cant: false },
  { id: 6, action: "play basketball", image: "https://images.unsplash.com/photo-1546519638-68e109498ffc?q=80&w=2090&auto=format&fit=crop", cant: false },
  { id: 7, action: "drive a car", image: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=2070&auto=format&fit=crop", cant: true, cross: true },
  { id: 8, action: "sing", image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=2070&auto=format&fit=crop", cant: false },
  { id: 9, action: "dance", image: "https://images.unsplash.com/photo-1504609813442-a8924e83f76e?q=80&w=2070&auto=format&fit=crop", cant: false },
  { id: 10, action: "climb a mountain", image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=2070&auto=format&fit=crop", cant: true }
];

// ============================================
// SPEECH SYSTEM (American female voice)
// ============================================
const speakEnglish = (text: string, rate = 0.9) => {
  if (!text || typeof window === "undefined") return;
  if (!("speechSynthesis" in window)) return;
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
        voice.name.toLowerCase().includes("female")),
  );
  const americanVoices = voices.filter(
    (voice) => voice.lang === "en-US" || voice.lang.startsWith("en-US"),
  );
  if (americanFemaleVoices.length > 0) utterance.voice = americanFemaleVoices[0];
  else if (americanVoices.length > 0) utterance.voice = americanVoices[0];
  window.speechSynthesis.speak(utterance);
};

// ============================================
// SUBSTITUTION PRACTICE I (past tense + while, varied vocab)
// ============================================
interface SubOption {
  en: string;
  pt: string;
}

interface SubExercise {
  key: string;
  baseEn: string;
  basePt: string;
  options: SubOption[];
  currentIndex: number;
}

const substitutionPractice1: SubExercise[] = [
  {
    key: "sub1-1",
    baseEn: "They were traveling by {0} while their friends were waiting at the airport.",
    basePt: "Eles estavam viajando {0} enquanto seus amigos esperavam no aeroporto.",
    options: [
      { en: "train", pt: "de trem" },
      { en: "bus", pt: "de ônibus" },
      { en: "plane", pt: "de avião" }
    ],
    currentIndex: 0
  },
  {
    key: "sub1-2",
    baseEn: "We were waiting near the {0} while the tour guide was buying tickets.",
    basePt: "Nós estávamos esperando perto {0} enquanto o guia turístico comprava ingressos.",
    options: [
      { en: "pharmacy", pt: "da farmácia" },
      { en: "bank", pt: "do banco" },
      { en: "market", pt: "do mercado" }
    ],
    currentIndex: 0
  },
  {
    key: "sub1-3",
    baseEn: "I was looking for my {0} while my brother was checking the luggage.",
    basePt: "Eu estava procurando {0} enquanto meu irmão conferia a bagagem.",
    options: [
      { en: "suitcase", pt: "minha mala" },
      { en: "passport", pt: "meu passaporte" },
      { en: "ticket", pt: "minha passagem" }
    ],
    currentIndex: 0
  },
  {
    key: "sub1-4",
    baseEn: "Can you call the {0} while I am packing our bags?",
    basePt: "Você pode ligar para {0} enquanto eu estou arrumando nossas malas?",
    options: [
      { en: "doctor", pt: "o médico" },
      { en: "travel agent", pt: "o agente de viagem" },
      { en: "manager", pt: "o gerente" }
    ],
    currentIndex: 0
  },
  {
    key: "sub1-5",
    baseEn: "Can you cook for {0} while we are finishing the tour?",
    basePt: "Você pode cozinhar para {0} enquanto nós estamos terminando a excursão?",
    options: [
      { en: "the children", pt: "as crianças" },
      { en: "your friends", pt: "seus amigos" },
      { en: "your relatives", pt: "seus parentes" }
    ],
    currentIndex: 0
  }
];

// ============================================
// SUBSTITUTION PRACTICE II (past tense + while, varied vocab)
// ============================================
const substitutionPractice2: SubExercise[] = [
  {
    key: "sub2-1",
    baseEn: "We had fun at the {0} while the sun was shining.",
    basePt: "Nós nos divertimos no {0} enquanto o sol brilhava.",
    options: [
      { en: "resort", pt: "resort" },
      { en: "game", pt: "jogo" },
      { en: "museum", pt: "museu" }
    ],
    currentIndex: 0
  },
  {
    key: "sub2-2",
    baseEn: "{0} couldn't wear casual clothes yesterday while everyone else was dressing up.",
    basePt: "{0} não pôde usar roupas casuais ontem enquanto todo mundo estava se arrumando.",
    options: [
      { en: "He", pt: "Ele" },
      { en: "She", pt: "Ela" },
      { en: "They", pt: "Eles" }
    ],
    currentIndex: 0
  },
  {
    key: "sub2-3",
    baseEn: "{0} safe to visit the tourist attractions while the festival was going on?",
    basePt: "{0} seguro visitar os pontos turísticos enquanto o festival estava acontecendo?",
    options: [
      { en: "Was it", pt: "Era" },
      { en: "Wasn't it", pt: "Não era" },
      { en: "Was it really", pt: "Era mesmo" }
    ],
    currentIndex: 0
  },
  {
    key: "sub2-4",
    baseEn: "Was she talking to the {0} while the plane was landing?",
    basePt: "Ela estava conversando com {0} enquanto o avião pousava?",
    options: [
      { en: "passengers", pt: "os passageiros" },
      { en: "tourists", pt: "os turistas" },
      { en: "travel agent", pt: "o agente de viagem" }
    ],
    currentIndex: 0
  },
  {
    key: "sub2-5",
    baseEn: "Where was your {0} while you were shopping at the market?",
    basePt: "Onde estava sua {0} enquanto você fazia compras no mercado?",
    options: [
      { en: "suitcase", pt: "mala" },
      { en: "baggage", pt: "bagagem" },
      { en: "tag", pt: "etiqueta" }
    ],
    currentIndex: 0
  }
];

// ============================================
// READING TIME – STORY DATA
// ============================================
type Token = string | { en: string; pt: string };

const readingStory: Token[][] = [
  // Paragraph 1
  [
    "Last summer, Mark and his family ",
    { en: "traveled", pt: "viajaram" },
    " to Italy. While they were ",
    { en: "staying", pt: "hospedados" },
    " at a small hotel near the beach, Mark met a ",
    { en: "friendly", pt: "amigável" },
    " ",
    { en: "tourist", pt: "turista" },
    " from Canada. Her name was Emma. Emma ",
    { en: "could", pt: "conseguia" },
    " speak three ",
    { en: "languages", pt: "idiomas" },
    ", but she ",
    { en: "couldn't", pt: "não conseguia" },
    " speak Italian. Mark ",
    { en: "could", pt: "conseguia" },
    " speak a little Italian, so he ",
    { en: "helped", pt: "ajudou" },
    " her ",
    { en: "order food", pt: "pedir comida" },
    " at a restaurant."
  ],
  // Paragraph 2
  [
    "One afternoon, while they were ",
    { en: "walking", pt: "caminhando" },
    " around the old city, Emma wanted to take ",
    { en: "pictures", pt: "fotos" },
    " of a beautiful ",
    { en: "museum", pt: "museu" },
    ". Mark told her she couldn't use her ",
    { en: "camera", pt: "câmera" },
    " inside. So they went to a ",
    { en: "café", pt: "café" },
    " and talked about their ",
    { en: "hobbies", pt: "passatempos" },
    ". Emma can play the guitar, and Mark can cook very well. They ",
    { en: "decided", pt: "decidiram" },
    " to meet again next year."
  ]
];

interface ReadingQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  pt: string;
}

const readingQuestions: ReadingQuestion[] = [
  {
    id: 1,
    question: "Where did Mark and his family travel last summer?",
    options: ["Italy", "Canada", "Brazil"],
    correctIndex: 0,
    pt: "Para onde Mark e sua família viajaram no verão passado?"
  },
  {
    id: 2,
    question: "What language couldn't Emma speak?",
    options: ["English", "Italian", "French"],
    correctIndex: 1,
    pt: "Qual idioma Emma não conseguia falar?"
  },
  {
    id: 3,
    question: "Who helped Emma order food at the restaurant?",
    options: ["A waiter", "A tourist", "Mark"],
    correctIndex: 2,
    pt: "Quem ajudou Emma a pedir comida no restaurante?"
  },
  {
    id: 4,
    question: "What did Emma want to take pictures of?",
    options: ["A beautiful museum", "A small hotel", "The beach"],
    correctIndex: 0,
    pt: "O que Emma queria fotografar?"
  },
  {
    id: 5,
    question: "Where did they go after the museum?",
    options: ["To the beach", "To a café", "To the hotel"],
    correctIndex: 1,
    pt: "Para onde eles foram depois do museu?"
  }
];

// ============================================
// CHANGE INTO NEGATIVE (past tense + while + PT)
// ============================================
interface WrittenExercise {
  key: string;
  sentence: string;
  answer: string;
  ptSentence: string;
  ptAnswer: string;
}

const negativeExercises: WrittenExercise[] = [
  {
    key: "neg-1",
    sentence: "He could play the drums while the band was rehearsing.",
    answer: "He couldn't play the drums while the band was rehearsing.",
    ptSentence: "Ele conseguia tocar bateria enquanto a banda ensaiava.",
    ptAnswer: "Ele não conseguia tocar bateria enquanto a banda ensaiava."
  },
  {
    key: "neg-2",
    sentence: "They were watching a movie on TV while their parents were cooking dinner.",
    answer: "They weren't watching a movie on TV while their parents were cooking dinner.",
    ptSentence: "Eles estavam assistindo um filme na TV enquanto seus pais cozinhavam o jantar.",
    ptAnswer: "Eles não estavam assistindo um filme na TV enquanto seus pais cozinhavam o jantar."
  },
  {
    key: "neg-3",
    sentence: "She was reading a good book while the rain was falling outside.",
    answer: "She wasn't reading a good book while the rain was falling outside.",
    ptSentence: "Ela estava lendo um bom livro enquanto a chuva caía lá fora.",
    ptAnswer: "Ela não estava lendo um bom livro enquanto a chuva caía lá fora."
  },
  {
    key: "neg-4",
    sentence: "We could come on Thursday while our friends were visiting from abroad.",
    answer: "We couldn't come on Thursday while our friends were visiting from abroad.",
    ptSentence: "Nós podíamos vir na quinta enquanto nossos amigos estavam visitando do exterior.",
    ptAnswer: "Nós não podíamos vir na quinta enquanto nossos amigos estavam visitando do exterior."
  },
  {
    key: "neg-5",
    sentence: "I was studying German while my sister was practicing the piano.",
    answer: "I wasn't studying German while my sister was practicing the piano.",
    ptSentence: "Eu estava estudando alemão enquanto minha irmã praticava piano.",
    ptAnswer: "Eu não estava estudando alemão enquanto minha irmã praticava piano."
  },
  {
    key: "neg-6",
    sentence: "They could take pictures while the guide was showing the ancient ruins.",
    answer: "They couldn't take pictures while the guide was showing the ancient ruins.",
    ptSentence: "Eles podiam tirar fotos enquanto o guia mostrava as ruínas antigas.",
    ptAnswer: "Eles não podiam tirar fotos enquanto o guia mostrava as ruínas antigas."
  }
];

// ============================================
// CHANGE INTO AFFIRMATIVE (past tense + while + PT)
// ============================================
const affirmativeExercises: WrittenExercise[] = [
  {
    key: "aff-1",
    sentence: "My mother couldn't run a marathon while she was working two jobs.",
    answer: "My mother could run a marathon while she was working two jobs.",
    ptSentence: "Minha mãe não conseguia correr uma maratona enquanto trabalhava em dois empregos.",
    ptAnswer: "Minha mãe conseguia correr uma maratona enquanto trabalhava em dois empregos."
  },
  {
    key: "aff-2",
    sentence: "Your friend didn't like to play volleyball while he was living in the city.",
    answer: "Your friend liked to play volleyball while he was living in the city.",
    ptSentence: "Seu amigo não gostava de jogar vôlei enquanto morava na cidade.",
    ptAnswer: "Seu amigo gostava de jogar vôlei enquanto morava na cidade."
  },
  {
    key: "aff-3",
    sentence: "His friend didn't want to go on a tour while his parents were visiting.",
    answer: "His friend wanted to go on a tour while his parents were visiting.",
    ptSentence: "O amigo dele não queria fazer uma excursão enquanto seus pais estavam visitando.",
    ptAnswer: "O amigo dele queria fazer uma excursão enquanto seus pais estavam visitando."
  },
  {
    key: "aff-4",
    sentence: "Their neighbors weren't playing the guitar while the baby was sleeping.",
    answer: "Their neighbors were playing the guitar while the baby was sleeping.",
    ptSentence: "Os vizinhos deles não estavam tocando violão enquanto o bebê dormia.",
    ptAnswer: "Os vizinhos deles estavam tocando violão enquanto o bebê dormia."
  },
  {
    key: "aff-5",
    sentence: "Our uncle didn't travel on business while the company was restructuring.",
    answer: "Our uncle traveled on business while the company was restructuring.",
    ptSentence: "Nosso tio não viajou a trabalho enquanto a empresa estava se reestruturando.",
    ptAnswer: "Nosso tio viajou a trabalho enquanto a empresa estava se reestruturando."
  },
  {
    key: "aff-6",
    sentence: "She didn't come from the U.S.A. while her father was working there.",
    answer: "She came from the U.S.A. while her father was working there.",
    ptSentence: "Ela não veio dos EUA enquanto seu pai trabalhava lá.",
    ptAnswer: "Ela veio dos EUA enquanto seu pai trabalhava lá."
  }
];

// ============================================
// UNLOCK - FREE PRODUCTION
// ============================================
const unlockTopics = {
  places: ["Paris", "New York", "Tokyo", "Rome", "London", "Rio de Janeiro"],
  clothes: ["t-shirt", "shorts", "jacket", "swimsuit", "sunglasses", "hat"],
  activities: ["sightseeing", "hiking", "shopping", "swimming", "taking pictures", "trying local food"]
};

// ============================================
// TUNE IN YOUR EARS - LISTENING DATA
// ============================================
const listeningData = {
  audioUrl: "/audios/l58_listening.mp3",
  transcript: `Person 1: Can you play the guitar?
Person 2: No, I can't. But I can play the drums.
Person 1: That's cool! Can you teach me?
Person 2: Sure! Can you come to my house tomorrow?
Person 1: Yes, I can. What time?
Person 2: Can you come at 3 PM?
Person 1: No, I can't. I'm working until 5 PM.
Person 2: OK, can you come at 6 PM?
Person 1: Yes, I can. See you then!`,
  questions: [
    { id: 1, question: "Can person 2 play the guitar?", correctAnswer: "No, he can't" },
    { id: 2, question: "What can person 2 play?", correctAnswer: "He can play the drums" },
    { id: 3, question: "Can person 1 come at 3 PM?", correctAnswer: "No, he can't" },
    { id: 4, question: "What time can person 1 come?", correctAnswer: "At 6 PM" }
  ]
};

// ============================================
// UTILITY FUNCTIONS
// ============================================
const checkAnswer = (userAnswer: string, correctAnswer: string): boolean => {
  const normalize = (text: string) =>
    text.toLowerCase().trim().replace(/[.,?!]/g, '').replace(/\s+/g, ' ');
  return normalize(userAnswer) === normalize(correctAnswer);
};

// ============================================
// COMPONENTS
// ============================================
const AudioPlayer = ({ src, compact = false }: { src: string; compact?: boolean }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const audio = audioRef.current || new Audio(src);
    if (!audioRef.current) audioRef.current = audio;
    else audio.src = src;

    const updateProgress = () => {
      if (audio.duration) setProgress((audio.currentTime / audio.duration) * 100);
    };
    const handleEnded = () => { setIsPlaying(false); setProgress(0); };
    audio.addEventListener("timeupdate", updateProgress);
    audio.addEventListener("ended", handleEnded);
    return () => {
      audio.removeEventListener("timeupdate", updateProgress);
      audio.removeEventListener("ended", handleEnded);
      audio.pause();
    };
  }, [src]);

  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;
    isPlaying ? audio.pause() : audio.play().catch(err => console.error("Audio error:", err));
    setIsPlaying(!isPlaying);
  };

  const resetAudio = () => {
    const audio = audioRef.current;
    if (audio) { audio.pause(); audio.currentTime = 0; setIsPlaying(false); setProgress(0); }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !progressBarRef.current) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    audio.currentTime = percent * audio.duration;
    setProgress(percent * 100);
  };

  return (
    <div className={`flex items-center gap-2 ${compact ? "ml-2" : ""}`}>
      <button onClick={togglePlayPause} className={`${compact ? "p-1" : "p-2"} bg-blue-500 text-white rounded-full hover:bg-blue-600 transition`}>
        {isPlaying ? <Pause size={compact ? 12 : 16} /> : <Play size={compact ? 12 : 16} />}
      </button>
      <button onClick={resetAudio} className={`${compact ? "p-1" : "p-2"} bg-gray-500 text-white rounded-full hover:bg-gray-600 transition`}>
        <RotateCcw size={compact ? 12 : 16} />
      </button>
      {!compact && (
        <div ref={progressBarRef} className="w-20 h-1 bg-gray-300 rounded-full overflow-hidden cursor-pointer" onClick={handleProgressClick}>
          <div className="h-full bg-blue-500 transition-all duration-200" style={{ width: `${progress}%` }} />
        </div>
      )}
      <audio ref={audioRef} src={src} preload="auto" />
    </div>
  );
};

const AnswerResult = ({ isCorrect, correctAnswer, ptAnswer }: { isCorrect: boolean; correctAnswer: string; ptAnswer?: string }) => {
  return (
    <div className={`flex flex-col gap-1 p-2 rounded-md mt-2 ${isCorrect ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
      <div className="flex items-center gap-2">
        {isCorrect ? <Check size={16} className="text-green-600" /> : <XCircle size={16} className="text-red-600" />}
        <span className={`text-sm ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
          {isCorrect ? 'Correct!' : <><span className="font-medium">Expected:</span> {correctAnswer}</>}
        </span>
      </div>
      {ptAnswer && (
        <span className={`text-sm ml-6 ${isCorrect ? 'text-green-600' : 'text-red-600'}`}>🇧🇷 {ptAnswer}</span>
      )}
    </div>
  );
};

// SpeakNow Component for CAN/CAN'T practice (UNTOUCHED)
const SpeakNowCard = ({ image, action, cant, onAnswer }: { image: string; action: string; cant: boolean; onAnswer: (action: string, canDo: boolean) => void }) => {
  const [answered, setAnswered] = useState(false);
  const [userAnswer, setUserAnswer] = useState<boolean | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  const handleAnswer = (answer: boolean) => {
    setUserAnswer(answer);
    setAnswered(true);
    onAnswer(action, answer === !cant);
    setShowExplanation(true);
  };

  const isCorrect = userAnswer === !cant;

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden border-2 border-teal-200">
      <div className="relative h-48 w-full">
        <Image src={image} alt={action} fill className="object-cover" />
        {cant && (
          <div className="absolute top-2 right-2 bg-red-600 text-white text-2xl font-bold w-10 h-10 rounded-full flex items-center justify-center shadow-lg">
            ❌
          </div>
        )}
      </div>
      <div className="p-4">
        <p className="font-bold text-teal-700 text-center mb-3">Can they {action}?</p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => handleAnswer(true)}
            disabled={answered}
            className={`px-4 py-2 rounded-lg font-semibold transition ${answered ? (userAnswer === true ? (isCorrect ? 'bg-green-500' : 'bg-red-500') : 'bg-gray-300') : 'bg-green-500 hover:bg-green-600 text-white'}`}
          >
            Yes, they can
          </button>
          <button
            onClick={() => handleAnswer(false)}
            disabled={answered}
            className={`px-4 py-2 rounded-lg font-semibold transition ${answered ? (userAnswer === false ? (isCorrect ? 'bg-green-500' : 'bg-red-500') : 'bg-gray-300') : 'bg-red-500 hover:bg-red-600 text-white'}`}
          >
            No, they can't
          </button>
        </div>
        {showExplanation && (
          <div className={`mt-3 p-2 rounded-md text-center text-sm ${isCorrect ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {isCorrect ? "✓ Correct!" : `✗ The correct answer is: ${!cant ? 'Yes, they can' : 'No, they cannot'}`}
            <button onClick={() => setShowExplanation(false)} className="ml-2 text-xs underline">Hide</button>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================
// MAIN COMPONENT
// ============================================
export default function Lesson58() {
  const router = useRouter();
  
  // Section visibility
  const [sections, setSections] = useState({
    speakNow: true,
    substitution1: true,
    negative: true,
    substitution2: true,
    reading: true,
    affirmative: true,
    unlock: true,
    listening: true
  });

  // Exercise states
  const [subs1Exercises, setSubs1Exercises] = useState<SubExercise[]>(substitutionPractice1);
  const [subs2Exercises, setSubs2Exercises] = useState<SubExercise[]>(substitutionPractice2);
  const [writtenAnswers, setWrittenAnswers] = useState<Record<string, string>>({});
  const [answerResults, setAnswerResults] = useState<Record<string, boolean>>({});
  const [showAnswerResults, setShowAnswerResults] = useState<Record<string, boolean>>({});
  
  // Speak Now states
  const [speakNowResults, setSpeakNowResults] = useState<Record<string, boolean>>({});
  
  // Reading Time states
  const [activeWord, setActiveWord] = useState<string | null>(null);
  const [readingAnswers, setReadingAnswers] = useState<Record<number, number>>({});
  const [readingChecked, setReadingChecked] = useState<Record<number, boolean>>({});
  
  // Unlock states
  const [unlockAnswers, setUnlockAnswers] = useState({
    places: "",
    clothes: "",
    activities: ""
  });
  
  // Listening states
  const [listeningAnswers, setListeningAnswers] = useState<Record<number, string>>({});
  const [listeningResults, setListeningResults] = useState<Record<number, boolean>>({});
  const [showTranscript, setShowTranscript] = useState(false);

  // Pronunciation audio
  const [pronunciationAudio] = useState("/audios/l58_pronunciation.mp3");

  // ============================================
  // PERSISTENCE
  // ============================================
  useEffect(() => {
    const saved = localStorage.getItem("lesson58Answers");
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.subs1Exercises?.[0]?.baseEn) {
          setSubs1Exercises(data.subs1Exercises);
        }
        if (data.subs2Exercises?.[0]?.baseEn) {
          setSubs2Exercises(data.subs2Exercises);
        }
        setWrittenAnswers(data.writtenAnswers || {});
        setAnswerResults(data.answerResults || {});
        setShowAnswerResults(data.showAnswerResults || {});
        setSpeakNowResults(data.speakNowResults || {});
        setReadingAnswers(data.readingAnswers || {});
        setReadingChecked(data.readingChecked || {});
        setUnlockAnswers(data.unlockAnswers || { places: "", clothes: "", activities: "" });
        setListeningAnswers(data.listeningAnswers || {});
        setListeningResults(data.listeningResults || {});
        if (data.sections) setSections(data.sections);
        console.log("✅ Lesson 58 data loaded");
      } catch (error) { console.error("Error loading:", error); }
    }
  }, []);

  // Preload speech voices
  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.getVoices();
      const handleVoicesChanged = () => window.speechSynthesis.getVoices();
      window.speechSynthesis.addEventListener("voiceschanged", handleVoicesChanged);
      return () => window.speechSynthesis.removeEventListener("voiceschanged", handleVoicesChanged);
    }
  }, []);

  // Close tooltip when clicking outside
  useEffect(() => {
    const handleDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest("[data-reading-word]")) {
        setActiveWord(null);
      }
    };
    document.addEventListener("click", handleDocClick);
    return () => document.removeEventListener("click", handleDocClick);
  }, []);

  const saveAllAnswers = () => {
    const data = {
      subs1Exercises, subs2Exercises, writtenAnswers, answerResults, showAnswerResults,
      speakNowResults, readingAnswers, readingChecked, unlockAnswers, listeningAnswers, listeningResults, sections,
      lastUpdated: new Date().toISOString(), 
      lessonName: "Lesson 58 - Hobbies & Traveling (Can/Can't)"
    };
    localStorage.setItem("lesson58Answers", JSON.stringify(data));
    alert("✅ All answers saved!");
  };

  const clearAllAnswers = () => {
    if (confirm("Clear ALL answers?")) {
      setSubs1Exercises(substitutionPractice1);
      setSubs2Exercises(substitutionPractice2);
      setWrittenAnswers({});
      setAnswerResults({});
      setShowAnswerResults({});
      setSpeakNowResults({});
      setReadingAnswers({});
      setReadingChecked({});
      setActiveWord(null);
      setUnlockAnswers({ places: "", clothes: "", activities: "" });
      setListeningAnswers({});
      setListeningResults({});
      localStorage.removeItem("lesson58Answers");
      alert("✅ All cleared.");
    }
  };

  const toggleSection = (section: keyof typeof sections) => {
    setSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleSubsOptionClick = (key: string, optionIndex: number) => {
    setSubs1Exercises(prev => prev.map(ex => ex.key === key ? { ...ex, currentIndex: optionIndex } : ex));
  };

  const handleSubs2OptionClick = (key: string, optionIndex: number) => {
    setSubs2Exercises(prev => prev.map(ex => ex.key === key ? { ...ex, currentIndex: optionIndex } : ex));
  };

  const handleWrittenAnswerChange = (key: string, value: string) => {
    setWrittenAnswers(prev => ({ ...prev, [key]: value }));
  };

  const handleCheckAnswer = (key: string, userAnswer: string, correctAnswer: string) => {
    const isCorrect = checkAnswer(userAnswer, correctAnswer);
    setAnswerResults(prev => ({ ...prev, [key]: isCorrect }));
    setShowAnswerResults(prev => ({ ...prev, [key]: true }));
  };

  const handleSpeakNowAnswer = (action: string, isCorrect: boolean) => {
    setSpeakNowResults(prev => ({ ...prev, [action]: isCorrect }));
  };

  const handleReadingAnswer = (id: number, idx: number) => {
    if (readingChecked[id]) return;
    setReadingAnswers(prev => ({ ...prev, [id]: idx }));
    setReadingChecked(prev => ({ ...prev, [id]: true }));
  };

  const handleListeningAnswerChange = (id: number, value: string) => {
    setListeningAnswers(prev => ({ ...prev, [id]: value }));
  };

  const handleListeningCheck = (id: number, userAnswer: string, correctAnswer: string) => {
    const isCorrect = checkAnswer(userAnswer, correctAnswer);
    setListeningResults(prev => ({ ...prev, [id]: isCorrect }));
  };

  // Helper: get plain text of a paragraph
  const getParagraphText = (tokens: Token[]) =>
    tokens.map(t => typeof t === "string" ? t : t.en).join("");

  const getFullStoryText = () =>
    readingStory.map(para => getParagraphText(para)).join(" ");

  // Render story paragraph with clickable words + balloon tooltip
  const renderStoryParagraph = (tokens: Token[], paraIdx: number) => {
    return tokens.map((token, idx) => {
      const key = `${paraIdx}-${idx}`;
      if (typeof token === "string") {
        return <span key={key}>{token}</span>;
      }
      const isActive = activeWord === key;
      return (
        <span key={key} className="relative inline-block" data-reading-word>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (isActive) {
                setActiveWord(null);
              } else {
                setActiveWord(key);
                speakEnglish(token.en, 0.8);
              }
            }}
            className={`relative inline px-0.5 rounded transition-all duration-200 font-semibold border-b-2 ${
              isActive
                ? "text-purple-800 bg-purple-100 border-purple-600 shadow-sm"
                : "text-purple-600 border-purple-300 hover:border-purple-500 hover:bg-purple-50"
            }`}
          >
            {token.en}
          </button>
          {isActive && (
            <span
              className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50"
              style={{ animation: "popIn 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)" }}
            >
              <span className="block bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 text-white text-sm px-3 py-2 rounded-xl shadow-[0_8px_30px_rgba(168,85,247,0.45)] whitespace-nowrap">
                <span className="flex items-center gap-2">
                  <span className="font-bold">🇧🇷 {token.pt}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakEnglish(token.en, 0.75);
                    }}
                    className="p-1 rounded-full bg-white/20 hover:bg-white/40 transition-all duration-150 active:scale-90"
                    title="Listen to the word"
                  >
                    <Volume2 size={12} />
                  </button>
                </span>
                <span className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-r-[6px] border-t-[6px] border-l-transparent border-r-transparent border-t-pink-600"></span>
              </span>
            </span>
          )}
        </span>
      );
    });
  };

  // Background image from Lesson 57
  const backgroundImage = "https://raw.githubusercontent.com/Sullivan-code/english-audios/main/batch10-background.png";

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
      {/* Global keyframes for motion */}
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes popIn {
          from { opacity: 0; transform: translate(-50%, 6px) scale(0.85); }
          to   { opacity: 1; transform: translate(-50%, 0) scale(1); }
        }
        @keyframes shimmer {
          0%   { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes floaty {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-3px); }
        }
      `}</style>

      <div className="max-w-7xl mx-auto bg-white bg-opacity-95 rounded-[40px] p-10 shadow-2xl border border-gray-200">
        
        {/* HEADER */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-teal-900 mb-4">✈️ LESSON 58 – HOBBIES & TRAVELING</h1>
          <p className="text-xl text-gray-700 max-w-4xl mx-auto">
            Learn to talk about <span className="font-bold text-teal-600">abilities and possibilities</span> using 
            <span className="font-bold text-blue-600"> CAN / CAN'T</span>, and practice 
            <span className="font-bold text-green-600"> past continuous + while</span> structures.
          </p>
          <p className="text-md text-gray-500 mt-2">Level A2-B1 - Intermediate</p>
        </div>

        {/* ======================================== */}
        {/* PART 1 – SPEAK RIGHT NOW (CAN/CAN'T) – UNTOUCHED */}
        {/* ======================================== */}
        <div className="bg-teal-50 border-2 border-teal-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-teal-600 text-white py-4 px-8 flex items-center justify-between">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🗣️ SPEAK RIGHT NOW</h2>
              <button onClick={() => toggleSection('speakNow')} className="ml-4 p-2 rounded-full hover:bg-teal-700 transition">
                {sections.speakNow ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
              </button>
            </div>
            <div className="text-sm bg-white text-teal-600 px-3 py-1 rounded-full">10 images • Can they...?</div>
          </div>

          {sections.speakNow && (
            <div className="p-8">
              <div className="text-center mb-6">
                <p className="text-teal-700 font-medium text-lg">🎯 Ask and answer: <span className="font-bold">"Can they [action]?"</span></p>
                <p className="text-gray-700 text-md mt-1">✨ <span className="font-bold">Yes, they can.</span> or <span className="font-bold">No, they can't.</span></p>
                <p className="text-gray-500 text-sm mt-2">👉 If the image has ❌, the answer is <span className="font-bold text-red-600">No, they can't</span>. Otherwise, answer <span className="font-bold text-green-600">Yes, they can</span>.</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {speakNowImages.map((img) => (
                  <SpeakNowCard
                    key={img.id}
                    image={img.image}
                    action={img.action}
                    cant={img.cant}
                    onAnswer={handleSpeakNowAnswer}
                  />
                ))}
              </div>
              
              <div className="mt-6 p-4 bg-teal-100 rounded-lg">
                <h3 className="font-bold text-teal-800">📊 Progress: {Object.keys(speakNowResults).filter(k => speakNowResults[k] === true).length} / 10 correct answers</h3>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div className="bg-teal-500 h-2 rounded-full transition-all" style={{ width: `${(Object.keys(speakNowResults).filter(k => speakNowResults[k] === true).length / 10) * 100}%` }} />
                </div>
              </div>

              {/* Expansion Questions */}
              <div className="mt-6 bg-white p-4 rounded-lg border border-teal-200">
                <p className="font-bold text-teal-700 mb-2">💡 Expansion Questions (Answer out loud):</p>
                <div className="grid md:grid-cols-3 gap-3 text-sm">
                  <div className="bg-gray-50 p-2 rounded">Why can/can't they do this?</div>
                  <div className="bg-gray-50 p-2 rounded">When do people usually do this?</div>
                  <div className="bg-gray-50 p-2 rounded">Where can you learn this activity?</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* PART 2 – SUBSTITUTION PRACTICE I */}
        {/* ======================================== */}
        <div className="bg-blue-50 border-2 border-blue-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-blue-600 text-white py-4 px-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold">🔄 SUBSTITUTION PRACTICE I</h2>
            <button onClick={() => toggleSection('substitution1')} className="p-2 rounded-full hover:bg-blue-700">
              {sections.substitution1 ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
            </button>
          </div>
          {sections.substitution1 && (
            <div className="p-8">
              <p className="text-blue-700 mb-6 italic">Substitute the words to create new sentences — click an option and watch the translation update:</p>
              <div className="space-y-5">
                {subs1Exercises.map((ex) => {
                  const currentOption = ex.options[ex.currentIndex];
                  const currentSentence = ex.baseEn.replace('{0}', currentOption.en);
                  const currentPt = ex.basePt.replace('{0}', currentOption.pt);
                  return (
                    <div key={ex.key} className="bg-white p-4 rounded-lg border-2 border-blue-200">
                      <p className="text-gray-500 text-sm mb-1">🇧🇷 {currentPt}</p>
                      <p className="text-blue-700 font-bold text-lg mb-2">➡️ {currentSentence}</p>
                      <div className="flex flex-wrap gap-2">
                        {ex.options.map((opt, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSubsOptionClick(ex.key, idx)}
                            className={`px-3 py-1 rounded-md text-sm transition ${ex.currentIndex === idx ? 'bg-blue-500 text-white' : 'bg-gray-200 hover:bg-gray-300'}`}
                          >
                            {opt.en}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* PART 3 – CHANGE INTO NEGATIVE */}
        {/* ======================================== */}
        <div className="bg-red-50 border-2 border-red-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-red-500 text-white py-4 px-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold">🚫 CHANGE INTO NEGATIVE</h2>
            <button onClick={() => toggleSection('negative')} className="p-2 rounded-full hover:bg-red-600">
              {sections.negative ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
            </button>
          </div>
          {sections.negative && (
            <div className="p-8">
              <div className="space-y-4">
                {negativeExercises.map((ex) => (
                  <div key={ex.key} className="bg-white p-4 rounded-lg border-2 border-red-200">
                    <p className="text-gray-500 text-sm mb-1">🇧🇷 {ex.ptSentence}</p>
                    <p className="font-medium mb-2">🔹 {ex.sentence}</p>
                    <div className="flex flex-col md:flex-row gap-2">
                      <input
                        type="text"
                        value={writtenAnswers[ex.key] || ""}
                        onChange={(e) => handleWrittenAnswerChange(ex.key, e.target.value)}
                        placeholder="Write negative form..."
                        className="flex-1 px-3 py-2 border border-red-300 rounded-md text-sm"
                      />
                      <button
                        onClick={() => handleCheckAnswer(ex.key, writtenAnswers[ex.key] || "", ex.answer)}
                        className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 text-sm"
                      >
                        Check
                      </button>
                      <button
                        onClick={() => { handleWrittenAnswerChange(ex.key, ex.answer); handleCheckAnswer(ex.key, ex.answer, ex.answer); }}
                        className="bg-gray-200 px-4 py-2 rounded-md text-sm"
                      >
                        Show
                      </button>
                    </div>
                    {showAnswerResults[ex.key] && (
                      <AnswerResult
                        isCorrect={answerResults[ex.key]}
                        correctAnswer={ex.answer}
                        ptAnswer={ex.ptAnswer}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* PART 4 – SUBSTITUTION PRACTICE II */}
        {/* ======================================== */}
        <div className="bg-purple-50 border-2 border-purple-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-purple-600 text-white py-4 px-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold">🔄 SUBSTITUTION PRACTICE II</h2>
            <button onClick={() => toggleSection('substitution2')} className="p-2 rounded-full hover:bg-purple-700">
              {sections.substitution2 ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
            </button>
          </div>
          {sections.substitution2 && (
            <div className="p-8">
              <p className="text-purple-700 mb-6 italic">Substitute the words to create new sentences — click an option and watch the translation update:</p>
              <div className="space-y-5">
                {subs2Exercises.map((ex) => {
                  const currentOption = ex.options[ex.currentIndex];
                  const currentSentence = ex.baseEn.replace('{0}', currentOption.en);
                  const currentPt = ex.basePt.replace('{0}', currentOption.pt);
                  return (
                    <div key={ex.key} className="bg-white p-4 rounded-lg border-2 border-purple-200">
                      <p className="text-gray-500 text-sm mb-1">🇧🇷 {currentPt}</p>
                      <p className="text-purple-700 font-bold text-lg mb-2">➡️ {currentSentence}</p>
                      <div className="flex flex-wrap gap-2">
                        {ex.options.map((opt, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSubs2OptionClick(ex.key, idx)}
                            className={`px-3 py-1 rounded-md text-sm transition ${ex.currentIndex === idx ? 'bg-purple-500 text-white' : 'bg-gray-200 hover:bg-gray-300'}`}
                          >
                            {opt.en}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* PART 4.5 – READING TIME (NEW!) */}
        {/* ======================================== */}
        <div
          className="bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50 border-2 border-purple-200 rounded-[30px] shadow-lg mb-10 overflow-visible"
          style={{ animation: "fadeInUp 0.6s ease-out both" }}
        >
          <div className="bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 text-white py-4 px-8 flex items-center justify-between rounded-t-[28px]">
            <div className="flex items-center gap-3">
              <span className="text-3xl" style={{ animation: "floaty 3s ease-in-out infinite" }}>📖</span>
              <h2 className="text-2xl font-bold">READING TIME</h2>
              <button onClick={() => toggleSection('reading')} className="ml-4 p-2 rounded-full hover:bg-white/20 transition">
                {sections.reading ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
              </button>
            </div>
            <div className="text-sm bg-white/20 px-3 py-1 rounded-full">✨ Click the purple words!</div>
          </div>

          {sections.reading && (
            <div className="p-8">
              <p className="text-purple-700 italic text-center mb-6">
                📚 Read the story below. <span className="font-semibold">Click any purple word</span> to see its translation and hear its pronunciation.
              </p>

              {/* Listen to full story */}
              <div className="flex justify-center mb-6">
                <button
                  onClick={() => speakEnglish(getFullStoryText(), 0.85)}
                  className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-pink-600 text-white px-5 py-2 rounded-full hover:from-violet-700 hover:to-pink-700 transition-all shadow-md font-semibold text-sm"
                >
                  <Volume2 size={16} /> Listen to the full story
                </button>
              </div>

              {/* Story paragraphs */}
              <div className="space-y-5 mb-10">
                {readingStory.map((para, paraIdx) => (
                  <div
                    key={paraIdx}
                    className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-md border border-purple-100 relative"
                    style={{ animation: `fadeInUp 0.6s ease-out ${paraIdx * 0.18}s both` }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold text-purple-500 uppercase tracking-wider">Paragraph {paraIdx + 1}</span>
                      <button
                        onClick={() => speakEnglish(getParagraphText(para), 0.85)}
                        className="flex items-center gap-1 text-xs bg-purple-100 text-purple-700 px-3 py-1 rounded-full hover:bg-purple-200 transition-all font-semibold active:scale-95"
                      >
                        <Volume2 size={12} /> Listen
                      </button>
                    </div>
                    <p className="text-lg leading-loose text-gray-800">
                      {renderStoryParagraph(para, paraIdx)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Comprehension Questions */}
              <div className="mt-8">
                <h3 className="text-2xl font-bold text-purple-800 mb-2 flex items-center gap-2">
                  <span className="text-2xl">❓</span> Comprehension Questions
                </h3>
                <p className="text-purple-600 text-sm mb-5 italic">Choose the correct answer based on the story.</p>

                <div className="space-y-4">
                  {readingQuestions.map((q, qIdx) => {
                    const selected = readingAnswers[q.id];
                    const isChecked = readingChecked[q.id];
                    const isCorrect = selected === q.correctIndex;
                    return (
                      <div
                        key={q.id}
                        className="bg-white/90 rounded-xl p-5 shadow-sm border border-purple-100"
                        style={{ animation: `fadeInUp 0.5s ease-out ${0.1 + qIdx * 0.08}s both` }}
                      >
                        <p className="text-gray-500 text-sm mb-1">🇧🇷 {q.pt}</p>
                        <p className="font-semibold text-purple-800 mb-3 text-lg">{q.id}. {q.question}</p>
                        <div className="flex flex-wrap gap-2">
                          {q.options.map((opt, idx) => {
                            const isSelected = selected === idx;
                            let cls = "bg-gray-100 hover:bg-purple-100 text-gray-700 hover:scale-[1.03]";
                            if (isChecked) {
                              if (isSelected && isCorrect) cls = "bg-green-500 text-white shadow-md";
                              else if (isSelected && !isCorrect) cls = "bg-red-500 text-white shadow-md";
                              else if (idx === q.correctIndex) cls = "bg-green-100 text-green-700 border-2 border-green-400";
                              else cls = "bg-gray-100 text-gray-400";
                            }
                            return (
                              <button
                                key={idx}
                                disabled={isChecked}
                                onClick={() => handleReadingAnswer(q.id, idx)}
                                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${cls} ${isChecked ? "cursor-default" : "cursor-pointer active:scale-95"}`}
                              >
                                {opt}
                                {isChecked && isSelected && isCorrect && <Check size={14} className="inline ml-1" />}
                                {isChecked && isSelected && !isCorrect && <XCircle size={14} className="inline ml-1" />}
                              </button>
                            );
                          })}
                        </div>
                        {isChecked && (
                          <div
                            className={`mt-3 text-sm font-medium flex items-center gap-2 ${isCorrect ? "text-green-600" : "text-red-600"}`}
                            style={{ animation: "fadeInUp 0.3s ease-out" }}
                          >
                            {isCorrect ? (
                              <>
                                <Check size={16} /> Correct!
                              </>
                            ) : (
                              <>
                                <XCircle size={16} /> The correct answer is: <strong>{q.options[q.correctIndex]}</strong>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Score summary */}
                {Object.keys(readingChecked).length > 0 && (
                  <div className="mt-6 p-4 bg-gradient-to-r from-purple-100 to-pink-100 rounded-xl text-center">
                    <p className="font-bold text-purple-800">
                      📊 Score:{" "}
                      {Object.entries(readingChecked).filter(([id]) => {
                        const q = readingQuestions.find(q => q.id === Number(id));
                        return q && readingAnswers[Number(id)] === q.correctIndex;
                      }).length}{" "}
                      / {readingQuestions.length} correct
                    </p>
                  </div>
                )}
              </div>

              {/* Tip */}
              <div className="mt-6 p-3 bg-purple-50 border border-purple-200 rounded-lg text-center">
                <p className="text-purple-700 text-sm">
                  💡 <span className="font-semibold">Tip:</span> Click a purple word to hear it, then click <strong>Listen</strong> to hear the whole paragraph in context.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* PART 5 – CHANGE INTO AFFIRMATIVE */}
        {/* ======================================== */}
        <div className="bg-green-50 border-2 border-green-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-green-500 text-white py-4 px-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold">✅ CHANGE INTO AFFIRMATIVE</h2>
            <button onClick={() => toggleSection('affirmative')} className="p-2 rounded-full hover:bg-green-600">
              {sections.affirmative ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
            </button>
          </div>
          {sections.affirmative && (
            <div className="p-8">
              <div className="space-y-4">
                {affirmativeExercises.map((ex) => (
                  <div key={ex.key} className="bg-white p-4 rounded-lg border-2 border-green-200">
                    <p className="text-gray-500 text-sm mb-1">🇧🇷 {ex.ptSentence}</p>
                    <p className="font-medium mb-2">🔹 {ex.sentence}</p>
                    <div className="flex flex-col md:flex-row gap-2">
                      <input
                        type="text"
                        value={writtenAnswers[ex.key] || ""}
                        onChange={(e) => handleWrittenAnswerChange(ex.key, e.target.value)}
                        placeholder="Write affirmative form..."
                        className="flex-1 px-3 py-2 border border-green-300 rounded-md text-sm"
                      />
                      <button
                        onClick={() => handleCheckAnswer(ex.key, writtenAnswers[ex.key] || "", ex.answer)}
                        className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 text-sm"
                      >
                        Check
                      </button>
                      <button
                        onClick={() => { handleWrittenAnswerChange(ex.key, ex.answer); handleCheckAnswer(ex.key, ex.answer, ex.answer); }}
                        className="bg-gray-200 px-4 py-2 rounded-md text-sm"
                      >
                        Show
                      </button>
                    </div>
                    {showAnswerResults[ex.key] && (
                      <AnswerResult
                        isCorrect={answerResults[ex.key]}
                        correctAnswer={ex.answer}
                        ptAnswer={ex.ptAnswer}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* PART 6 – UNLOCK (FREE PRODUCTION) */}
        {/* ======================================== */}
        <div className="bg-orange-50 border-2 border-orange-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-orange-500 text-white py-4 px-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold">🔓 UNLOCK – FREE PRODUCTION</h2>
            <button onClick={() => toggleSection('unlock')} className="p-2 rounded-full hover:bg-orange-600">
              {sections.unlock ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
            </button>
          </div>
          {sections.unlock && (
            <div className="p-8">
              <p className="text-orange-700 mb-6">🎯 Create your own sentences about travel and hobbies:</p>
              
              <div className="grid md:grid-cols-3 gap-6">
                {/* Places */}
                <div className="bg-white p-5 rounded-xl border-2 border-orange-200">
                  <h3 className="font-bold text-orange-700 text-lg mb-3">🌍 Places you want to visit</h3>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {unlockTopics.places.map((place, idx) => (
                      <span key={idx} className="bg-orange-100 px-2 py-1 rounded-full text-sm">{place}</span>
                    ))}
                  </div>
                  <textarea
                    value={unlockAnswers.places}
                    onChange={(e) => setUnlockAnswers(prev => ({ ...prev, places: e.target.value }))}
                    placeholder="Example: I want to visit Paris because I love French food and culture."
                    className="w-full h-24 p-2 border border-orange-300 rounded-md text-sm resize-none"
                  />
                </div>

                {/* Clothes */}
                <div className="bg-white p-5 rounded-xl border-2 border-orange-200">
                  <h3 className="font-bold text-orange-700 text-lg mb-3">👕 Clothes you wear on trips</h3>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {unlockTopics.clothes.map((item, idx) => (
                      <span key={idx} className="bg-orange-100 px-2 py-1 rounded-full text-sm">{item}</span>
                    ))}
                  </div>
                  <textarea
                    value={unlockAnswers.clothes}
                    onChange={(e) => setUnlockAnswers(prev => ({ ...prev, clothes: e.target.value }))}
                    placeholder="Example: On beach trips, I wear shorts, a t-shirt, and sunglasses."
                    className="w-full h-24 p-2 border border-orange-300 rounded-md text-sm resize-none"
                  />
                </div>

                {/* Activities */}
                <div className="bg-white p-5 rounded-xl border-2 border-orange-200">
                  <h3 className="font-bold text-orange-700 text-lg mb-3">🎯 Leisure activities you enjoy</h3>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {unlockTopics.activities.map((activity, idx) => (
                      <span key={idx} className="bg-orange-100 px-2 py-1 rounded-full text-sm">{activity}</span>
                    ))}
                  </div>
                  <textarea
                    value={unlockAnswers.activities}
                    onChange={(e) => setUnlockAnswers(prev => ({ ...prev, activities: e.target.value }))}
                    placeholder="Example: I love sightseeing and trying local food when I travel."
                    className="w-full h-24 p-2 border border-orange-300 rounded-md text-sm resize-none"
                  />
                </div>
              </div>

              <div className="mt-4 p-3 bg-orange-100 rounded-lg text-center">
                <p className="text-orange-700 text-sm">💡 Read your answers out loud to practice speaking!</p>
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* PART 7 – TUNE IN YOUR EARS (LISTENING) */}
        {/* ======================================== */}
        <div className="bg-indigo-50 border-2 border-indigo-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-indigo-600 text-white py-4 px-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold">🎧 TUNE IN YOUR EARS</h2>
            <button onClick={() => toggleSection('listening')} className="p-2 rounded-full hover:bg-indigo-700">
              {sections.listening ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
            </button>
          </div>
          {sections.listening && (
            <div className="p-8">
              <div className="text-center mb-6">
                <p className="text-indigo-700 font-medium text-lg">🎧 Listen carefully and answer the questions</p>
                <div className="flex justify-center items-center gap-4 my-4">
                  <AudioPlayer src={listeningData.audioUrl} />
                  <button
                    onClick={() => setShowTranscript(!showTranscript)}
                    className="bg-indigo-500 text-white px-4 py-2 rounded-lg hover:bg-indigo-600 text-sm"
                  >
                    {showTranscript ? "Hide Transcript" : "Show Transcript"}
                  </button>
                </div>
                {showTranscript && (
                  <div className="bg-white p-4 rounded-lg border border-indigo-200 text-left max-w-2xl mx-auto">
                    <p className="font-bold text-indigo-700 mb-2">📝 Transcript:</p>
                    <p className="text-gray-700 whitespace-pre-line">{listeningData.transcript}</p>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-indigo-700 mb-4">📝 Listening Comprehension Questions:</h3>
                {listeningData.questions.map((q) => (
                  <div key={q.id} className="bg-white p-4 rounded-lg border-2 border-indigo-200">
                    <p className="font-medium mb-2">🔹 Question {q.id}: {q.question}</p>
                    <div className="flex flex-col md:flex-row gap-2">
                      <input
                        type="text"
                        value={listeningAnswers[q.id] || ""}
                        onChange={(e) => handleListeningAnswerChange(q.id, e.target.value)}
                        placeholder="Write your answer based on what you heard..."
                        className="flex-1 px-3 py-2 border border-indigo-300 rounded-md text-sm"
                      />
                      <button
                        onClick={() => handleListeningCheck(q.id, listeningAnswers[q.id] || "", q.correctAnswer)}
                        className="bg-indigo-500 text-white px-4 py-2 rounded-md hover:bg-indigo-600 text-sm"
                      >
                        Check
                      </button>
                      <button
                        onClick={() => { handleListeningAnswerChange(q.id, q.correctAnswer); handleListeningCheck(q.id, q.correctAnswer, q.correctAnswer); }}
                        className="bg-gray-200 px-4 py-2 rounded-md text-sm"
                      >
                        Show
                      </button>
                    </div>
                    {listeningResults[q.id] !== undefined && (
                      <AnswerResult isCorrect={listeningResults[q.id]} correctAnswer={q.correctAnswer} />
                    )}
                  </div>
                ))}
              </div>

              {/* Listening Tips */}
              <div className="mt-8 bg-indigo-100 border-2 border-indigo-200 rounded-xl p-6">
                <h3 className="text-xl font-bold text-indigo-800 mb-4 flex items-center gap-2">
                  <Volume2 size={20} /> 🎯 Listening & Pronunciation Tips:
                </h3>
                <ul className="list-disc pl-5 space-y-2 text-indigo-700">
                  <li>Notice the difference between <strong>"can"</strong> (quick, unstressed) and <strong>"can't"</strong> (strong, stressed)</li>
                  <li>In fast speech, "can" sounds like /kən/ while "can't" sounds like /kænt/</li>
                  <li>Practice saying: <span className="font-mono bg-white px-2 py-1 rounded">"Yes, I can"</span> and <span className="font-mono bg-white px-2 py-1 rounded">"No, I can't"</span></li>
                  <li>Listen for the <strong>final 't' sound</strong> in "can't" - it's very important!</li>
                  <li>Repeat after the audio to improve your pronunciation</li>
                </ul>
                <div className="mt-4 p-3 bg-white rounded-lg">
                  <p className="font-bold text-indigo-700">🎤 Practice saying these minimal pairs:</p>
                  <div className="grid grid-cols-2 gap-2 mt-2 text-center">
                    <div className="p-2 bg-indigo-50 rounded">can /kən/ → I can swim.</div>
                    <div className="p-2 bg-indigo-50 rounded">can't /kænt/ → I can't swim.</div>
                    <div className="p-2 bg-indigo-50 rounded">can /kən/ → You can go.</div>
                    <div className="p-2 bg-indigo-50 rounded">can't /kænt/ → You can't go.</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* SAVE & NAVIGATION BUTTONS */}
        {/* ======================================== */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mt-8 pt-6 border-t-2 border-gray-200">
          <div className="flex gap-4">
            <button onClick={saveAllAnswers} className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-full text-lg shadow-md flex items-center gap-2">
              <Save size={20} /> Save All Answers
            </button>
            <button onClick={clearAllAnswers} className="bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-6 rounded-full text-sm shadow-md">
              Clear All
            </button>
          </div>
          <div className="flex gap-4">
            <button onClick={() => router.push("/cursos/lesson57")} className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-8 rounded-full shadow-md flex items-center gap-2">
              <ArrowLeft size={18} /> Previous Lesson
            </button>
            <button onClick={() => router.push("/cursos/lesson59")} className="bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 px-8 rounded-full shadow-md flex items-center gap-2">
              Next Lesson <ArrowRight size={18} />
            </button>
          </div>
        </div>

        {/* FOOTER */}
        <div className="mt-10 text-center text-gray-500 text-sm">
          <p>Lesson 58 – Hobbies & Traveling | CAN / CAN'T | Past Continuous + While | Level A2-B1</p>
          <p className="mt-1">© 2025 - English Learning Platform</p>
        </div>
      </div>
    </div>
  );
}