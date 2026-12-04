"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { Pause, Play, RotateCcw, Volume2, ChevronDown, ChevronUp, Check, XCircle, X } from "lucide-react";

// ============================================
// LESSON 56 – FLUENCY (CAN / CAN'T)
// ============================================

// Fluency image URLs
const FLUENCY_EXAMPLE_IMAGE =
  "https://raw.githubusercontent.com/Sullivan-code/english-audios/main/L56-fluency-example.png";
const getFluencyImage = (id: number) =>
  `https://raw.githubusercontent.com/Sullivan-code/english-audios/main/L56-fluency${id}.png`;

interface FluencyCard {
  id: number;
  status: "can" | "cant" | null;
  sentence: string;
}

// ============================================
// SUBSTITUTION PRACTICE I
// ============================================
const substitutionPractice1 = [
  { key: "sub1-1", original: "Ele está tocando violão com o irmão dele.", base: "He is playing the {0} with his older brother.", options: ["guitar", "flute", "piano"], currentIndex: 0 },
  { key: "sub1-2", original: "Elas estão jogando vôlei no parque.", base: "They are playing {0} at the park this afternoon.", options: ["volleyball", "soccer", "basketball"], currentIndex: 0 },
  { key: "sub1-3", original: "Nós não corremos de manhã.", base: "We don't usually run in the {0}.", options: ["morning", "evening", "afternoon"], currentIndex: 0 },
  { key: "sub1-4", original: "Ela toca flauta e piano.", base: "She plays the {0} and the {1} quite well.", options: [["flute", "piano"], ["drums", "keyboard"], ["violin", "guitar"]], currentIndex: 0, isMulti: true },
  { key: "sub1-5", original: "Ele pode jogar vôlei na escola.", base: "He can play volleyball {0} after class.", options: ["at school", "at the park", "on the street"], currentIndex: 0 }
];

// ============================================
// SUBSTITUTION PRACTICE II
// ============================================
const substitutionPractice2 = [
  { key: "sub2-1", original: "Nós podemos vender algumas roupas na venda de garagem.", base: "We can sell some {0} at the garage sale this weekend.", options: ["clothes", "shoes", "items"], currentIndex: 0 },
  { key: "sub2-2", original: "Ela não pode limpar a casa na sexta-feira.", base: "She can't clean the house on {0} because she works late.", options: ["Friday", "Saturday", "Sunday"], currentIndex: 0 },
  { key: "sub2-3", original: "Elas não conseguem correr juntas.", base: "They can't {0} together very often.", options: ["run", "swim", "ride a bike"], currentIndex: 0 },
  { key: "sub2-4", original: "Eu não consigo jogar este jogo.", base: "I can't {0} without help.", options: ["play this game", "play this instrument", "do yoga"], currentIndex: 0 },
  { key: "sub2-5", original: "Eu prefiro conversar sobre política.", base: "I prefer to talk about {0} with my friends.", options: ["politics", "music", "sports"], currentIndex: 0 }
];

// ============================================
// CHANGE INTO NEGATIVE
// ============================================
const negativeExercises = [
  { key: "neg-1", sentence: "He's speaking Spanish with his father at the moment.", answer: "He isn't speaking Spanish with his father at the moment." },
  { key: "neg-2", sentence: "We're studying French at school this semester.", answer: "We aren't studying French at school this semester." },
  { key: "neg-3", sentence: "They're playing the keyboard during the concert.", answer: "They aren't playing the keyboard during the concert." },
  { key: "neg-4", sentence: "She's reading a great story to her children.", answer: "She isn't reading a great story to her children." },
  { key: "neg-5", sentence: "I'm sending you the message right now.", answer: "I'm not sending you the message right now." },
  { key: "neg-6", sentence: "He's talking to his teacher about his new hobbies.", answer: "He isn't talking to his teacher about his new hobbies." }
];

// ============================================
// CHANGE INTO INTERROGATIVE
// ============================================
const interrogativeExercises = [
  { key: "int-1", sentence: "Tom is learning how to play the guitar these days.", answer: "Is Tom learning how to play the guitar these days?" },
  { key: "int-2", sentence: "Your friend is playing soccer at the park with his cousins.", answer: "Is your friend playing soccer at the park with his cousins?" },
  { key: "int-3", sentence: "Her husband is cleaning the car in the garage.", answer: "Is her husband cleaning the car in the garage?" },
  { key: "int-4", sentence: "Our parents are talking about religion and culture.", answer: "Are our parents talking about religion and culture?" },
  { key: "int-5", sentence: "They are cooking healthy food for lunch today.", answer: "Are they cooking healthy food for lunch today?" },
  { key: "int-6", sentence: "The children are making cookies for the school party.", answer: "Are the children making cookies for the school party?" }
];

// ============================================
// CHANGE INTO AFFIRMATIVE
// ============================================
const affirmativeExercises = [
  { key: "aff-1", sentence: "My friend can't run a marathon this year because of his knee.", answer: "My friend can run a marathon this year because of his knee." },
  { key: "aff-2", sentence: "Our brother can't ride a bike to work on rainy days.", answer: "Our brother can ride a bike to work on rainy days." },
  { key: "aff-3", sentence: "You can't run on this treadmill for more than ten minutes.", answer: "You can run on this treadmill for more than ten minutes." },
  { key: "aff-4", sentence: "She doesn't have a lot of fun with her friends on weekends.", answer: "She has a lot of fun with her friends on weekends." },
  { key: "aff-5", sentence: "Their teacher doesn't have any free time on weekends.", answer: "Their teacher has some free time on weekends." },
  { key: "aff-6", sentence: "He doesn't play basketball very well at the moment.", answer: "He plays basketball very well at the moment." }
];

// ============================================
// PRONUNCIATION
// ============================================
const pronunciationItems = [
  { word: "skirt", phrase: "She's wearing a beautiful blue skirt today." },
  { word: "store", phrase: "Is that store on this street still open?" },
  { word: "sports", phrase: "What sports do you like to play in your free time?" },
  { word: "sleep", phrase: "How many hours do you usually sleep every night?" },
  { word: "smart", phrase: "He is very smart and extremely hardworking." },
  { word: "close", phrase: "I have to close the bottle before it spills." },
  { word: "visit", phrase: "They want to visit me tomorrow afternoon." },
  { word: "busy", phrase: "Are you busy today or do you have some free time?" },
  { word: "please", phrase: "Open it for me, please, if you don't mind." }
];

// ============================================
// B1 EXTRA
// ============================================
const b1ExtraExercises = {
  doesDoesnt: [
    { key: "b1-1", question: "What __________ your sister like to do on weekends?", options: ["do", "does"], correct: "does", answer: "What does your sister like to do on weekends?" },
    { key: "b1-2", question: "She __________ eat breakfast before 9 AM on weekdays.", options: ["don't", "doesn't"], correct: "doesn't", answer: "She doesn't eat breakfast before 9 AM on weekdays." },
    { key: "b1-3", question: "__________ your parents speak English at home every day?", options: ["Do", "Does"], correct: "Do", answer: "Do your parents speak English at home every day?" }
  ],
  would: [
    { key: "b1-4", prompt: "Would you like to go to the cinema this evening?", answer: "Yes, I would love to go to the cinema this evening." },
    { key: "b1-5", prompt: "Would you like to try some Italian food tonight?", answer: "No, I would prefer to eat something else tonight." },
    { key: "b1-6", prompt: "What would you do if you won the lottery?", answer: "I would travel around the world with my family." },
    { key: "b1-7", prompt: "Make a polite offer using 'would'", answer: "Would you like me to help you with that project?" }
  ],
  future: [
    { key: "b1-8", sentence: "I (to go) to the beach next summer.", correct: "I will go to the beach next summer." },
    { key: "b1-9", sentence: "She (to start / not) her new job until Monday.", correct: "She won't start her new job until Monday." },
    { key: "b1-10", sentence: "__________ you __________ (to call) me tomorrow?", correct: "Will you call me tomorrow?" }
  ]
};

// ============================================
// TUNE IN YOUR EARS
// ============================================
const tuneInYourEarsVideo = {
  youtubeId: "Nsxxw9_vTnY",
  title: "Greetings, Politeness & Questions Explained Simply",
  description: "Watch this video about greetings, politeness, and how people react to polite behavior in everyday situations.",
  keyVocabulary: [
    { english: "polite", portuguese: "educado(a)" },
    { english: "Please, leave", portuguese: "Por favor, saia" },
    { english: "beginning", portuguese: "começo" },
    { english: "request", portuguese: "solicitação" },
    { english: "warning", portuguese: "aviso" },
    { english: "hallway", portuguese: "corredor" },
    { english: "Greetings", portuguese: "saudações" },
    { english: "Politeness", portuguese: "educação" },
    { english: "reply", portuguese: "comentário" },
    { english: "grateful", portuguese: "grato(a)" },
    { english: "kind action", portuguese: "ação gentil" },
    { english: "speech", portuguese: "fala" }
  ],
  questions: [
    { id: 1, question: "How do people usually react when someone is polite to them?", instructions: "Listen for examples of reactions to polite behavior.", correctAnswer: "People usually smile and respond kindly when someone is polite to them." },
    { id: 2, question: "What are the most common greetings mentioned in the video?", instructions: "Pay attention to different ways of greeting people.", correctAnswer: "Common greetings include 'Hello', 'Good morning', 'Hi', and 'How are you?'" },
    { id: 3, question: "Why is politeness so important in daily conversations?", instructions: "Listen for the reasons politeness matters.", correctAnswer: "Politeness shows respect and makes other people feel comfortable and valued." },
    { id: 4, question: "What do most people consider rude behavior in public?", instructions: "Listen for examples of impolite actions mentioned.", correctAnswer: "Interrupting someone while they are speaking is considered rude behavior." },
    { id: 5, question: "How can you make a polite request in English?", instructions: "Listen for polite request phrases.", correctAnswer: "You can say 'Could you please help me?' or 'Would you mind opening the door?'" },
    { id: 6, question: "What is the main difference between a request and a warning?", instructions: "Listen for the distinction between these speech acts.", correctAnswer: "A request asks someone to do something politely, while a warning tells someone about possible danger." },
    { id: 7, question: "How do people usually show they are grateful for a kind action?", instructions: "Listen for expressions of gratitude.", correctAnswer: "People say 'Thank you', 'I appreciate it', or 'That's very kind of you'." },
    { id: 8, question: "What does the video say about greetings in different situations?", instructions: "Pay attention to formal vs informal greetings.", correctAnswer: "Formal greetings are used in professional settings, while informal greetings are used with friends and family." }
  ],
  discussionQuestions: [
    "In your culture, what are the most important polite expressions?",
    "How do you greet someone older than you in your country?",
    "What do you do when someone is rude to you?",
    "Is it important to say 'please' and 'thank you' in your native language?",
    "How would you politely ask for help in a store?",
    "What would you say if you need to interrupt a conversation politely?",
    "How do you show respect to teachers or authority figures?",
    "What is considered polite at the dinner table in your culture?"
  ]
};

// ============================================
// UTILITY
// ============================================
const checkAnswer = (userAnswer: string, correctAnswer: string): boolean => {
  const normalize = (text: string) =>
    text.toLowerCase().trim().replace(/[.,?!]/g, "").replace(/\s+/g, " ");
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

const AnswerResult = ({ isCorrect, correctAnswer }: { isCorrect: boolean; correctAnswer: string }) => {
  if (isCorrect) {
    return (
      <div className="flex items-center gap-2 p-2 bg-green-50 border border-green-200 rounded-md mt-2">
        <Check size={16} className="text-green-600" />
        <span className="text-sm text-green-700 font-medium">Correct!</span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2 p-2 bg-red-50 border border-red-200 rounded-md mt-2">
      <XCircle size={16} className="text-red-600" />
      <span className="text-sm text-red-700"><span className="font-medium">Expected:</span> {correctAnswer}</span>
    </div>
  );
};

// ============================================
// FLUENCY SECTION COMPONENT
// ============================================
const FluencySection = ({
  cards,
  onStatusChange,
  onOpenModal
}: {
  cards: FluencyCard[];
  onStatusChange: (id: number, status: "can" | "cant") => void;
  onOpenModal: (id: number) => void;
}) => {
  return (
    <div>
      {/* EXAMPLE CARD */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 flex flex-col md:flex-row items-center gap-6 border-l-4 border-pink-500">
        <img
          src={FLUENCY_EXAMPLE_IMAGE}
          alt="Example: I can speak English but I can't speak French"
          className="w-full md:w-60 h-44 object-cover rounded-xl shadow-md"
        />
        <div className="flex-1">
          <span className="inline-block bg-pink-500 text-white text-xs font-bold uppercase px-3 py-1 rounded-full mb-2">
            Example
          </span>
          <p className="text-xl font-bold text-gray-800 mb-2">
            I <span className="text-green-600">can</span> speak English, but I{" "}
            <span className="text-red-600">can&apos;t</span> speak French.
          </p>
          <p className="text-sm text-gray-600 leading-relaxed">
            <span className="font-semibold text-pink-600">Follow this pattern.</span>{" "}
            Click ✔ (can) for things you are able to do, or ✘ (can&apos;t) for things you are not able to do.
            Then click the image to write your own sentence using <em>I can ___, but I can&apos;t ___</em>.
          </p>
        </div>
      </div>

      {/* GRID OF 15 IMAGES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {cards.map((card) => (
          <div
            key={card.id}
            className="bg-white rounded-xl shadow-md overflow-hidden border-2 border-pink-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-200"
          >
            {/* clickable image */}
            <div
              className="relative cursor-pointer group"
              onClick={() => onOpenModal(card.id)}
              title="Click to write your sentence"
            >
              <img
                src={getFluencyImage(card.id)}
                alt={`Fluency image ${card.id}`}
                className="w-full h-40 object-cover"
                loading="lazy"
              />
              {card.status && (
                <div
                  className={`absolute top-2 left-2 w-8 h-8 rounded-full flex items-center justify-center text-white shadow-lg ${
                    card.status === "can" ? "bg-green-500" : "bg-red-500"
                  }`}
                >
                  {card.status === "can" ? <Check size={18} /> : <X size={18} />}
                </div>
              )}
              <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full opacity-0 group-hover:opacity-100 transition">
                ✎ Write
              </div>
            </div>

            {/* action buttons + saved sentence */}
            <div className="p-3">
              <div className="flex gap-2">
                <button
                  onClick={() => onStatusChange(card.id, "can")}
                  className={`flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-sm font-bold transition ${
                    card.status === "can"
                      ? "bg-green-500 text-white shadow"
                      : "bg-gray-100 text-gray-600 hover:bg-green-100 hover:text-green-700"
                  }`}
                >
                  <Check size={14} /> can
                </button>
                <button
                  onClick={() => onStatusChange(card.id, "cant")}
                  className={`flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-sm font-bold transition ${
                    card.status === "cant"
                      ? "bg-red-500 text-white shadow"
                      : "bg-gray-100 text-gray-600 hover:bg-red-100 hover:text-red-700"
                  }`}
                >
                  <X size={14} /> can&apos;t
                </button>
              </div>
              {card.sentence && (
                <p className="mt-2 text-xs text-gray-700 bg-pink-50 p-2 rounded border-l-2 border-pink-400 break-words">
                  {card.sentence}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================
// MAIN COMPONENT
// ============================================
export default function Lesson56Abilities() {
  const router = useRouter();

  const [sections, setSections] = useState({
    fluency: true,
    substitution1: true,
    substitution2: true,
    negative: true,
    interrogative: true,
    affirmative: true,
    pronunciation: true,
    b1Extra: true,
    tuneInYourEars: true
  });

  // Exercise states
  const [subs1Exercises, setSubs1Exercises] = useState(substitutionPractice1);
  const [subs2Exercises, setSubs2Exercises] = useState(substitutionPractice2);
  const [writtenAnswers, setWrittenAnswers] = useState<Record<string, string>>({});
  const [answerResults, setAnswerResults] = useState<Record<string, boolean>>({});
  const [showAnswerResults, setShowAnswerResults] = useState<Record<string, boolean>>({});
  const [b1Answers, setB1Answers] = useState<Record<string, string>>({});
  const [b1Results, setB1Results] = useState<Record<string, boolean>>({});

  // Fluency state
  const [fluencyCards, setFluencyCards] = useState<FluencyCard[]>(
    Array.from({ length: 15 }, (_, i) => ({ id: i + 1, status: null, sentence: "" }))
  );
  const [activeFluencyCard, setActiveFluencyCard] = useState<number | null>(null);
  const [modalSentence, setModalSentence] = useState("");

  // Video states
  const [videoAnswers, setVideoAnswers] = useState<Record<number, string>>({});
  const [videoResults, setVideoResults] = useState<Record<string, boolean>>({});
  const [showVideoResults, setShowVideoResults] = useState<Record<string, boolean>>({});
  const [discussionAnswers, setDiscussionAnswers] = useState<Record<number, string>>({});

  // Pronunciation audio
  const [pronunciationAudio] = useState("/audios/l56_pronunciation.mp3");

  // ============================================
  // PERSISTENCE
  // ============================================
  useEffect(() => {
    const saved = localStorage.getItem("lesson56Answers");
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setSubs1Exercises(data.subs1Exercises || substitutionPractice1);
        setSubs2Exercises(data.subs2Exercises || substitutionPractice2);
        setWrittenAnswers(data.writtenAnswers || {});
        setAnswerResults(data.answerResults || {});
        setShowAnswerResults(data.showAnswerResults || {});
        setB1Answers(data.b1Answers || {});
        setB1Results(data.b1Results || {});
        if (Array.isArray(data.fluencyCards) && data.fluencyCards.length === 15) {
          setFluencyCards(data.fluencyCards);
        }
        setVideoAnswers(data.videoAnswers || {});
        setVideoResults(data.videoResults || {});
        setShowVideoResults(data.showVideoResults || {});
        setDiscussionAnswers(data.discussionAnswers || {});
        if (data.sections) setSections(data.sections);
        console.log("✅ Lesson 56 data loaded");
      } catch (error) {
        console.error("Error loading:", error);
      }
    }
  }, []);

  // Close modal on Escape
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && activeFluencyCard !== null) {
        setActiveFluencyCard(null);
        setModalSentence("");
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [activeFluencyCard]);

  const saveAllAnswers = () => {
    const data = {
      subs1Exercises,
      subs2Exercises,
      writtenAnswers,
      answerResults,
      showAnswerResults,
      b1Answers,
      b1Results,
      fluencyCards,
      videoAnswers,
      videoResults,
      showVideoResults,
      discussionAnswers,
      sections,
      lastUpdated: new Date().toISOString(),
      lessonName: "Lesson 56 – Fluency (Can / Can't)"
    };
    localStorage.setItem("lesson56Answers", JSON.stringify(data));
    alert("✅ All answers saved!");
  };

  const clearAllAnswers = () => {
    if (confirm("Clear ALL answers?")) {
      setSubs1Exercises(substitutionPractice1);
      setSubs2Exercises(substitutionPractice2);
      setWrittenAnswers({});
      setAnswerResults({});
      setShowAnswerResults({});
      setB1Answers({});
      setB1Results({});
      setFluencyCards(
        Array.from({ length: 15 }, (_, i) => ({ id: i + 1, status: null, sentence: "" }))
      );
      setVideoAnswers({});
      setVideoResults({});
      setShowVideoResults({});
      setDiscussionAnswers({});
      localStorage.removeItem("lesson56Answers");
      alert("✅ All cleared.");
    }
  };

  const toggleSection = (section: keyof typeof sections) => {
    setSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  // ============================================
  // FLUENCY HANDLERS
  // ============================================
  const setFluencyStatus = (id: number, status: "can" | "cant") => {
    setFluencyCards(prev =>
      prev.map(c =>
        c.id === id ? { ...c, status: c.status === status ? null : status } : c
      )
    );
  };

  const openFluencyModal = (id: number) => {
    const card = fluencyCards.find(c => c.id === id);
    setModalSentence(card?.sentence || "");
    setActiveFluencyCard(id);
  };

  const saveFluencySentence = () => {
    if (activeFluencyCard === null) return;
    setFluencyCards(prev =>
      prev.map(c =>
        c.id === activeFluencyCard ? { ...c, sentence: modalSentence.trim() } : c
      )
    );
    setActiveFluencyCard(null);
    setModalSentence("");
  };

  // ============================================
  // OTHER HANDLERS
  // ============================================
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

  const handleB1AnswerChange = (key: string, value: string) => {
    setB1Answers(prev => ({ ...prev, [key]: value }));
  };

  const handleB1Check = (key: string, userAnswer: string, correctAnswer: string) => {
    const isCorrect = checkAnswer(userAnswer, correctAnswer);
    setB1Results(prev => ({ ...prev, [key]: isCorrect }));
  };

  const handleVideoAnswerChange = (id: number, value: string) => {
    setVideoAnswers(prev => ({ ...prev, [id]: value }));
  };

  const checkVideoAnswer = (id: number, userAnswer: string, correctAnswer: string) => {
    const isCorrect = checkAnswer(userAnswer, correctAnswer);
    setVideoResults(prev => ({ ...prev, [`video-${id}`]: isCorrect }));
    setShowVideoResults(prev => ({ ...prev, [`video-${id}`]: true }));
  };

  const handleDiscussionChange = (id: number, value: string) => {
    setDiscussionAnswers(prev => ({ ...prev, [id]: value }));
  };

  // ============================================
  // RENDER
  // ============================================
  const completedFluency = fluencyCards.filter(c => c.sentence.trim()).length;

  return (
    <div
      className="min-h-screen py-16 px-6 bg-cover bg-fixed bg-center"
      style={{
        backgroundImage: `url('https://raw.githubusercontent.com/Sullivan-code/english-audios/main/batch10-background.png')`
      }}
    >
      <div className="max-w-7xl mx-auto bg-white bg-opacity-95 rounded-[40px] p-10 shadow-2xl border border-gray-200">

        {/* ======================================== */}
        {/* HEADER */}
        {/* ======================================== */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-pink-900 mb-4">🎸 LESSON 56 – FLUENCY</h1>
          <p className="text-xl text-gray-700 max-w-4xl mx-auto">
            Practice expressing <span className="font-bold text-green-600">abilities (can)</span> and{" "}
            <span className="font-bold text-red-600">limitations (can&apos;t)</span> using the pattern{" "}
            <span className="font-bold text-pink-600">I can ___ , but I can&apos;t ___</span>.
          </p>
        </div>

        {/* ======================================== */}
        {/* FLUENCY (FIRST SECTION) */}
        {/* ======================================== */}
        <div className="bg-pink-50 border-2 border-pink-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-pink-500 text-white py-4 px-8 flex items-center justify-between">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🖼️ FLUENCY</h2>
              <button
                onClick={() => toggleSection("fluency")}
                className="ml-4 p-2 rounded-full hover:bg-pink-600 transition"
              >
                {sections.fluency ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
              </button>
            </div>
            <div className="text-sm bg-white text-pink-600 px-3 py-1 rounded-full font-semibold">
              15 images • ✔ can / ✘ can&apos;t
            </div>
          </div>

          {sections.fluency && (
            <div className="p-8">
              <FluencySection
                cards={fluencyCards}
                onStatusChange={setFluencyStatus}
                onOpenModal={openFluencyModal}
              />

              <div className="mt-8 p-4 bg-pink-100 rounded-lg">
                <h3 className="font-bold text-pink-800">
                  📊 Progress: {completedFluency} / 15 sentences completed
                </h3>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div
                    className="bg-pink-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(completedFluency / 15) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* SUBSTITUTION PRACTICE I */}
        {/* ======================================== */}
        <div className="bg-purple-50 border-2 border-purple-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-purple-600 text-white py-4 px-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold">🟡 SUBSTITUTION PRACTICE I</h2>
            <button onClick={() => toggleSection("substitution1")} className="p-2 rounded-full hover:bg-purple-700">
              {sections.substitution1 ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
            </button>
          </div>
          {sections.substitution1 && (
            <div className="p-8">
              <p className="text-purple-700 mb-6 italic">Substitute the words to create new sentences:</p>
              <div className="space-y-5">
                {subs1Exercises.map((ex) => {
                  let currentSentence = ex.base;
                  if (ex.isMulti) {
                    const options = ex.options[ex.currentIndex] as string[];
                    currentSentence = currentSentence.replace("{0}", options[0]).replace("{1}", options[1]);
                  } else {
                    currentSentence = currentSentence.replace("{0}", ex.options[ex.currentIndex] as string);
                  }
                  return (
                    <div key={ex.key} className="bg-white p-4 rounded-lg border-2 border-purple-200">
                      <p className="text-gray-500 text-sm mb-1">🇧🇷 {ex.original}</p>
                      <p className="text-purple-700 font-bold text-lg mb-2">➡️ {currentSentence}</p>
                      <div className="flex flex-wrap gap-2">
                        {ex.isMulti
                          ? (ex.options[ex.currentIndex] as string[]).map((opt, idx) => (
                              <span key={idx} className="bg-purple-100 px-3 py-1 rounded-full text-sm">{opt}</span>
                            ))
                          : (ex.options as string[]).map((opt, idx) => (
                              <button
                                key={idx}
                                onClick={() => handleSubsOptionClick(ex.key, idx)}
                                className={`px-3 py-1 rounded-md text-sm transition ${
                                  ex.currentIndex === idx ? "bg-purple-500 text-white" : "bg-gray-200 hover:bg-gray-300"
                                }`}
                              >
                                {opt}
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
        {/* SUBSTITUTION PRACTICE II */}
        {/* ======================================== */}
        <div className="bg-indigo-50 border-2 border-indigo-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-indigo-600 text-white py-4 px-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold">🟢 SUBSTITUTION PRACTICE II (Can / Can&apos;t / Would)</h2>
            <button onClick={() => toggleSection("substitution2")} className="p-2 rounded-full hover:bg-indigo-700">
              {sections.substitution2 ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
            </button>
          </div>
          {sections.substitution2 && (
            <div className="p-8">
              <div className="space-y-5">
                {subs2Exercises.map((ex) => {
                  const currentSentence = ex.base.replace("{0}", ex.options[ex.currentIndex] as string);
                  return (
                    <div key={ex.key} className="bg-white p-4 rounded-lg border-2 border-indigo-200">
                      <p className="text-gray-500 text-sm mb-1">🇧🇷 {ex.original}</p>
                      <p className="text-indigo-700 font-bold text-lg mb-2">➡️ {currentSentence}</p>
                      <div className="flex flex-wrap gap-2">
                        {(ex.options as string[]).map((opt, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSubs2OptionClick(ex.key, idx)}
                            className={`px-3 py-1 rounded-md text-sm transition ${
                              ex.currentIndex === idx ? "bg-indigo-500 text-white" : "bg-gray-200 hover:bg-gray-300"
                            }`}
                          >
                            {opt}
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
        {/* CHANGE INTO NEGATIVE */}
        {/* ======================================== */}
        <div className="bg-red-50 border-2 border-red-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-red-500 text-white py-4 px-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold">🔴 CHANGE INTO NEGATIVE</h2>
            <button onClick={() => toggleSection("negative")} className="p-2 rounded-full hover:bg-red-600">
              {sections.negative ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
            </button>
          </div>
          {sections.negative && (
            <div className="p-8">
              <div className="space-y-4">
                {negativeExercises.map((ex) => (
                  <div key={ex.key} className="bg-white p-4 rounded-lg border-2 border-red-200">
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
                        onClick={() => {
                          handleWrittenAnswerChange(ex.key, ex.answer);
                          handleCheckAnswer(ex.key, ex.answer, ex.answer);
                        }}
                        className="bg-gray-200 px-4 py-2 rounded-md text-sm"
                      >
                        Show
                      </button>
                    </div>
                    {showAnswerResults[ex.key] && (
                      <AnswerResult isCorrect={answerResults[ex.key]} correctAnswer={ex.answer} />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* CHANGE INTO INTERROGATIVE */}
        {/* ======================================== */}
        <div className="bg-yellow-50 border-2 border-yellow-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-yellow-600 text-white py-4 px-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold">🟠 CHANGE INTO INTERROGATIVE</h2>
            <button onClick={() => toggleSection("interrogative")} className="p-2 rounded-full hover:bg-yellow-700">
              {sections.interrogative ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
            </button>
          </div>
          {sections.interrogative && (
            <div className="p-8">
              <div className="space-y-4">
                {interrogativeExercises.map((ex) => (
                  <div key={ex.key} className="bg-white p-4 rounded-lg border-2 border-yellow-200">
                    <p className="font-medium mb-2">🔹 {ex.sentence}</p>
                    <div className="flex flex-col md:flex-row gap-2">
                      <input
                        type="text"
                        value={writtenAnswers[ex.key] || ""}
                        onChange={(e) => handleWrittenAnswerChange(ex.key, e.target.value)}
                        placeholder="Write interrogative form..."
                        className="flex-1 px-3 py-2 border border-yellow-300 rounded-md text-sm"
                      />
                      <button
                        onClick={() => handleCheckAnswer(ex.key, writtenAnswers[ex.key] || "", ex.answer)}
                        className="bg-yellow-500 text-white px-4 py-2 rounded-md hover:bg-yellow-600 text-sm"
                      >
                        Check
                      </button>
                      <button
                        onClick={() => {
                          handleWrittenAnswerChange(ex.key, ex.answer);
                          handleCheckAnswer(ex.key, ex.answer, ex.answer);
                        }}
                        className="bg-gray-200 px-4 py-2 rounded-md text-sm"
                      >
                        Show
                      </button>
                    </div>
                    {showAnswerResults[ex.key] && (
                      <AnswerResult isCorrect={answerResults[ex.key]} correctAnswer={ex.answer} />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* CHANGE INTO AFFIRMATIVE */}
        {/* ======================================== */}
        <div className="bg-green-50 border-2 border-green-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-green-500 text-white py-4 px-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold">🔵 CHANGE INTO AFFIRMATIVE</h2>
            <button onClick={() => toggleSection("affirmative")} className="p-2 rounded-full hover:bg-green-600">
              {sections.affirmative ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
            </button>
          </div>
          {sections.affirmative && (
            <div className="p-8">
              <div className="space-y-4">
                {affirmativeExercises.map((ex) => (
                  <div key={ex.key} className="bg-white p-4 rounded-lg border-2 border-green-200">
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
                        onClick={() => {
                          handleWrittenAnswerChange(ex.key, ex.answer);
                          handleCheckAnswer(ex.key, ex.answer, ex.answer);
                        }}
                        className="bg-gray-200 px-4 py-2 rounded-md text-sm"
                      >
                        Show
                      </button>
                    </div>
                    {showAnswerResults[ex.key] && (
                      <AnswerResult isCorrect={answerResults[ex.key]} correctAnswer={ex.answer} />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* IMPROVE YOUR PRONUNCIATION */}
        {/* ======================================== */}
        <div className="bg-teal-50 border-2 border-teal-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-teal-600 text-white py-4 px-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold">🔊 IMPROVE YOUR PRONUNCIATION</h2>
            <button onClick={() => toggleSection("pronunciation")} className="p-2 rounded-full hover:bg-teal-700">
              {sections.pronunciation ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
            </button>
          </div>
          {sections.pronunciation && (
            <div className="p-8">
              <div className="flex justify-end mb-4">
                <AudioPlayer src={pronunciationAudio} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {pronunciationItems.map((item, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-lg border border-teal-200 shadow-sm">
                    <p className="text-teal-600 font-bold text-lg">{item.word}</p>
                    <p className="text-gray-700">→ {item.phrase}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* B1 EXTRA */}
        {/* ======================================== */}
        <div className="bg-cyan-50 border-2 border-cyan-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-cyan-600 text-white py-4 px-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold">⭐ B1 EXTRA (DOES/DOESN&apos;T / WOULD / WILL)</h2>
            <button onClick={() => toggleSection("b1Extra")} className="p-2 rounded-full hover:bg-cyan-700">
              {sections.b1Extra ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
            </button>
          </div>
          {sections.b1Extra && (
            <div className="p-8">
              {/* Does/Doesn't */}
              <div className="mb-8">
                <h3 className="text-xl font-bold text-cyan-700 mb-4">📌 A. Complete with DO or DOES:</h3>
                <div className="space-y-4">
                  {b1ExtraExercises.doesDoesnt.map((ex) => (
                    <div key={ex.key} className="bg-white p-4 rounded-lg border-2 border-cyan-200">
                      <p className="font-medium mb-2">{ex.question}</p>
                      <div className="flex gap-3 mb-3">
                        {ex.options.map((opt, idx) => (
                          <button
                            key={idx}
                            onClick={() => {
                              handleB1AnswerChange(ex.key, opt);
                              handleB1Check(ex.key, opt, ex.correct);
                            }}
                            className={`px-4 py-2 rounded-md transition ${
                              b1Answers[ex.key] === opt ? "bg-cyan-500 text-white" : "bg-gray-200 hover:bg-gray-300"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      {b1Results[ex.key] !== undefined && (
                        <AnswerResult isCorrect={b1Results[ex.key]} correctAnswer={ex.answer} />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Would */}
              <div className="mb-8">
                <h3 className="text-xl font-bold text-cyan-700 mb-4">📌 B. Answer with WOULD:</h3>
                <div className="space-y-4">
                  {b1ExtraExercises.would.map((ex) => (
                    <div key={ex.key} className="bg-white p-4 rounded-lg border-2 border-cyan-200">
                      <p className="font-medium mb-2">💭 {ex.prompt}</p>
                      <textarea
                        value={b1Answers[ex.key] || ""}
                        onChange={(e) => handleB1AnswerChange(ex.key, e.target.value)}
                        placeholder="Write your answer here..."
                        className="w-full p-2 border border-cyan-300 rounded-md h-20 resize-none"
                      />
                      <button
                        onClick={() => handleB1Check(ex.key, b1Answers[ex.key] || "", ex.answer)}
                        className="mt-2 bg-cyan-500 text-white px-4 py-1 rounded-md text-sm hover:bg-cyan-600"
                      >
                        Check
                      </button>
                      {b1Results[ex.key] !== undefined && (
                        <AnswerResult isCorrect={b1Results[ex.key]} correctAnswer={ex.answer} />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Future */}
              <div>
                <h3 className="text-xl font-bold text-cyan-700 mb-4">📌 C. Future with WILL:</h3>
                <div className="space-y-4">
                  {b1ExtraExercises.future.map((ex) => (
                    <div key={ex.key} className="bg-white p-4 rounded-lg border-2 border-cyan-200">
                      <p className="font-medium mb-2">🔹 Complete: {ex.sentence}</p>
                      <input
                        type="text"
                        value={b1Answers[ex.key] || ""}
                        onChange={(e) => handleB1AnswerChange(ex.key, e.target.value)}
                        placeholder="Write the complete sentence..."
                        className="w-full px-3 py-2 border border-cyan-300 rounded-md"
                      />
                      <button
                        onClick={() => handleB1Check(ex.key, b1Answers[ex.key] || "", ex.correct)}
                        className="mt-2 bg-cyan-500 text-white px-4 py-1 rounded-md text-sm hover:bg-cyan-600"
                      >
                        Check
                      </button>
                      {b1Results[ex.key] !== undefined && (
                        <AnswerResult isCorrect={b1Results[ex.key]} correctAnswer={ex.correct} />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* TUNE IN YOUR EARS */}
        {/* ======================================== */}
        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-3xl shadow-lg mb-10 overflow-hidden">
          <div className="py-5 px-8 bg-gradient-to-r from-yellow-500 to-orange-500 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">🎧 TUNE IN YOUR EARS</h2>
            <button onClick={() => toggleSection("tuneInYourEars")} className="p-2 rounded-full hover:bg-white/20">
              {sections.tuneInYourEars ? <ChevronUp size={24} className="text-white" /> : <ChevronDown size={24} className="text-white" />}
            </button>
          </div>
          {sections.tuneInYourEars && (
            <div className="p-8">
              {/* Key Vocabulary */}
              <div className="bg-white rounded-xl p-6 shadow-md border border-yellow-200 mb-6">
                <h3 className="text-xl font-bold text-yellow-700 mb-4 flex items-center gap-2">
                  <Volume2 size={20} /> 📚 KEY VOCABULARY FROM THE VIDEO
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {tuneInYourEarsVideo.keyVocabulary.map((vocab, idx) => (
                    <div key={idx} className="bg-yellow-50 p-2 rounded-lg border border-yellow-200">
                      <p className="font-bold text-yellow-800 text-sm">{vocab.english}</p>
                      <p className="text-xs text-yellow-600">{vocab.portuguese}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Video */}
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-yellow-700 mb-4">{tuneInYourEarsVideo.title}</h3>
                <p className="text-yellow-600 mb-6">{tuneInYourEarsVideo.description}</p>
                <div className="bg-black rounded-2xl overflow-hidden shadow-2xl mx-auto max-w-4xl">
                  <iframe
                    src={`https://www.youtube.com/embed/${tuneInYourEarsVideo.youtubeId}?list=PLc0_DKGuWp_2GK_ZyY81hiV_vdMaUmezE&index=12`}
                    title={tuneInYourEarsVideo.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-[400px] md:h-[500px]"
                  />
                </div>
              </div>

              {/* Comprehension Questions */}
              <div className="space-y-6 mb-8">
                <h3 className="text-xl font-bold text-yellow-700 mb-4">🎯 Video Comprehension Questions:</h3>
                {tuneInYourEarsVideo.questions.map((q) => (
                  <div key={q.id} className="bg-white p-6 rounded-xl border-2 border-yellow-200 shadow-md">
                    <h4 className="text-lg font-bold text-yellow-700 mb-2">📝 Question {q.id}: {q.question}</h4>
                    <p className="text-sm text-gray-500 mb-3 italic">🎧 {q.instructions}</p>
                    <textarea
                      value={videoAnswers[q.id] || ""}
                      onChange={(e) => handleVideoAnswerChange(q.id, e.target.value)}
                      placeholder="Write your answer based on what you heard from the video..."
                      className="w-full h-28 p-4 border-2 border-yellow-200 rounded-lg resize-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                    />
                    <div className="flex gap-3 mt-4">
                      <button
                        onClick={() => checkVideoAnswer(q.id, videoAnswers[q.id] || "", q.correctAnswer)}
                        className="bg-yellow-500 text-white px-6 py-2 rounded-lg hover:bg-yellow-600 transition font-medium"
                      >
                        Check Answer
                      </button>
                      <button
                        onClick={() => {
                          setVideoAnswers(prev => ({ ...prev, [q.id]: "" }));
                          setShowVideoResults(prev => ({ ...prev, [`video-${q.id}`]: false }));
                        }}
                        className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2 rounded-lg transition font-medium"
                      >
                        Clear
                      </button>
                    </div>
                    {showVideoResults[`video-${q.id}`] && (
                      <AnswerResult
                        isCorrect={videoResults[`video-${q.id}`] || false}
                        correctAnswer={q.correctAnswer}
                      />
                    )}
                  </div>
                ))}
              </div>

              {/* Discussion Questions */}
              <div className="mt-8 bg-yellow-100 border-2 border-yellow-300 rounded-xl p-6">
                <h3 className="text-xl font-bold text-yellow-800 mb-4">
                  💬 Discussion Questions - Politeness in Daily Life
                </h3>
                <p className="text-yellow-700 mb-4 italic">Answer the following questions about greetings, politeness, and daily situations:</p>
                <div className="space-y-4">
                  {tuneInYourEarsVideo.discussionQuestions.map((q, idx) => (
                    <div key={idx} className="bg-white p-4 rounded-lg border border-yellow-200">
                      <p className="font-bold text-yellow-700 mb-2">🗣️ {idx + 1}. {q}</p>
                      <textarea
                        value={discussionAnswers[idx] || ""}
                        onChange={(e) => handleDiscussionChange(idx, e.target.value)}
                        placeholder="Write your answer here in English..."
                        className="w-full p-3 border border-yellow-300 rounded-md focus:ring-2 focus:ring-yellow-500 resize-none h-24"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Listening Tips */}
              <div className="mt-8 bg-yellow-50 border-2 border-yellow-200 rounded-xl p-6">
                <h3 className="text-xl font-bold text-yellow-800 mb-4 flex items-center gap-2">
                  <Volume2 size={20} /> 🎯 Listening & Politeness Tips:
                </h3>
                <ul className="list-disc pl-5 space-y-2 text-yellow-700">
                  <li>Listen first without looking at the questions to get the general idea</li>
                  <li>Pay attention to <strong>polite expressions</strong> like &quot;please&quot;, &quot;thank you&quot;, &quot;excuse me&quot;</li>
                  <li>Notice how tone of voice affects politeness</li>
                  <li>Watch for <strong>body language</strong> and facial expressions that show politeness</li>
                  <li>Identify the difference between <strong>formal and informal greetings</strong></li>
                  <li>Practice saying the polite phrases out loud with correct intonation</li>
                  <li>Think about how politeness works in your own culture compared to English-speaking countries</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* SAVE & NAVIGATION */}
        {/* ======================================== */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mt-8 pt-6 border-t-2 border-gray-200">
          <div className="flex gap-4">
            <button
              onClick={saveAllAnswers}
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-full text-lg shadow-md flex items-center gap-2"
            >
              💾 Save All Answers
            </button>
            <button
              onClick={clearAllAnswers}
              className="bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-6 rounded-full text-sm shadow-md"
            >
              Clear All
            </button>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => router.push("/cursos/lesson55")}
              className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-8 rounded-full shadow-md"
            >
              ← Previous Lesson
            </button>
            <button
              onClick={() => router.push("/cursos/lesson57")}
              className="bg-pink-600 hover:bg-pink-700 text-white font-semibold py-3 px-8 rounded-full shadow-md"
            >
              Next Lesson →
            </button>
          </div>
        </div>

        {/* FOOTER */}
        <div className="mt-10 text-center text-gray-500 text-sm">
          <p>Lesson 56 – Fluency | I can ___, but I can&apos;t ___ | Level B1</p>
          <p className="mt-1">© 2025 - English Learning Platform</p>
        </div>
      </div>

      {/* ======================================== */}
      {/* WRITING MODAL (BALLOON) */}
      {/* ======================================== */}
      {activeFluencyCard !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setActiveFluencyCard(null);
              setModalSentence("");
            }
          }}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 animate-[fadeIn_0.2s_ease-out]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-800">Write your sentence</h3>
                <p className="text-sm text-gray-500">Picture {activeFluencyCard} of 15</p>
              </div>
              <button
                onClick={() => {
                  setActiveFluencyCard(null);
                  setModalSentence("");
                }}
                className="p-2 hover:bg-gray-100 rounded-full transition"
                aria-label="Close"
              >
                <X size={20} className="text-gray-600" />
              </button>
            </div>

            <div className="bg-pink-50 border border-pink-200 rounded-lg p-3 mb-4 text-sm text-pink-800">
              <strong>Pattern:</strong> I <span className="text-green-600 font-bold">can</span> ___ , but I{" "}
              <span className="text-red-600 font-bold">can&apos;t</span> ___
            </div>

            <textarea
              value={modalSentence}
              onChange={(e) => setModalSentence(e.target.value)}
              placeholder="Example: I can swim, but I can't play the guitar."
              className="w-full h-32 p-3 border-2 border-pink-200 rounded-lg resize-none focus:border-pink-500 focus:ring-2 focus:ring-pink-200 outline-none text-gray-800"
              autoFocus
            />

            <div className="flex gap-3 mt-4">
              <button
                onClick={() => {
                  setActiveFluencyCard(null);
                  setModalSentence("");
                }}
                className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={saveFluencySentence}
                className="flex-1 py-3 bg-pink-500 hover:bg-pink-600 text-white font-bold rounded-lg transition shadow-md"
              >
                Save sentence
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}