"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { Pause, Play, RotateCcw, Volume2, ChevronDown, ChevronUp, Check, XCircle } from "lucide-react";

// ============================================
// LESSON 52 - GOING SHOPPING (EXPRESS YOURSELF)
// ============================================

// ============================================
// ROLEPLAY DIALOGUE (exatamente como enviado)
// ============================================
const roleplayDialogue = [
  { speaker: "Sales clerk", text: "Hi! Can I help you?" },
  { speaker: "Customer", text: "I'm just looking around, thank you." },
  { speaker: "Sales clerk", text: "Do you need anything special?" },
  { speaker: "Customer", text: "Yes, I need a new pair of sneakers." },
  { speaker: "Sales clerk", text: "Really? Our shoes are on sale. They are twenty percent off. Sunglasses, purses, and wallets are fifty percent off too." },
  { speaker: "Customer", text: "Great. I really like these black sneakers." },
  { speaker: "Sales clerk", text: "Do you want to try these sneakers on? What size are you?" },
  { speaker: "Customer", text: "I'm an eight. What about these blue pants? Do you have the pants in medium?" },
  { speaker: "Sales clerk", text: "Yes. Do you want to try the pants on too?" },
  { speaker: "Customer", text: "Sure." },
  { speaker: "Sales clerk", text: "I really like the pants on you." },
  { speaker: "Customer", text: "Thank you. I'll take these pants and the pair of sneakers too." },
  { speaker: "Sales clerk", text: "Anything else?" },
  { speaker: "Customer", text: "No, thank you." },
  { speaker: "Sales clerk", text: "Okay, your total is ninety dollars and ninety-five cents. Cash or credit?" },
  { speaker: "Customer", text: "Credit." },
  { speaker: "Sales clerk", text: "Okay, here is your receipt." },
  { speaker: "Customer", text: "Thank you, bye." },
  { speaker: "Sales clerk", text: "Have a good day." },
  { speaker: "Customer", text: "Thanks, you too. Bye." },
];

// ============================================
// VOCABULARY (TAKE A LOOK)
// ============================================
const vocabularyList = [
  { term: "Looking around", translation: "olhando sem intenção específica", example: "I'm just looking around.", audio: "looking_around" },
  { term: "On sale", translation: "em promoção", example: "These sneakers are on sale.", audio: "on_sale" },
  { term: "Try on", translation: "experimentar roupa", example: "Do you want to try them on?", audio: "try_on" },
  { term: "Size", translation: "tamanho", example: "What size are you?", audio: "size" },
  { term: "Medium", translation: "tamanho médio", example: "Do you have medium?", audio: "medium" },
  { term: "Anything else?", translation: "mais alguma coisa?", example: "Anything else?", audio: "anything_else" },
  { term: "Total", translation: "valor total", example: "Your total is $99.", audio: "total" },
  { term: "Cash or credit?", translation: "dinheiro ou cartão?", example: "Cash or credit?", audio: "cash_or_credit" },
  { term: "Receipt", translation: "recibo", example: "Here is your receipt.", audio: "receipt" },
  { term: "Pair of sneakers", translation: "par de tênis", example: "I need a new pair of sneakers.", audio: "pair_of_sneakers" }
];

// ============================================
// SUBSTITUTION PRACTICE I
// 20% no passado (sub1-5)
// ============================================
const substitutionPractice1 = [
  { key: "sub1-1", original: "Ele não está estudando para a prova hoje.", base: "{0} isn't studying for the test today.", options: ["He", "She", "We"], currentIndex: 0, translation: ["Ele", "Ela", "Nós"] },
  { key: "sub1-2", original: "Eu quero ir a uma loja de departamento.", base: "I want to go to {0}.", options: ["a department store", "an outlet mall", "a garage sale"], currentIndex: 0, translation: ["uma loja de departamento", "um outlet", "uma venda de garagem"] },
  { key: "sub1-3", original: "Nós estamos procurando pelo provador.", base: "We are looking for {0}.", options: ["the fitting room", "the ATM", "the attendant"], currentIndex: 0, translation: ["o provador", "o caixa eletrônico", "o atendente"] },
  { key: "sub1-4", original: "Você tem troco para 20?", base: "Do you have change for {0}?", options: ["20", "50", "100"], currentIndex: 0, translation: ["20", "50", "100"] },
  // ⬇️ PASSADO (20%)
  { key: "sub1-5", original: "Estes produtos estavam em liquidação.", base: "{0} were on sale.", options: ["These products", "These items", "These wallets"], currentIndex: 0, translation: ["Estes produtos", "Estes itens", "Estas carteiras"] }
];

// ============================================
// CHANGE INTO NEGATIVE
// 2 especificadas no passado + 2 novas no passado (contexto compras)
// ============================================
const negativeExercises = [
  { key: "neg-1", sentence: "You are doing your homework.", answer: "You aren't doing your homework." },
  // ⬇️ PASSADO (especificada)
  { key: "neg-2", sentence: "He was talking to the sales clerk.", answer: "He wasn't talking to the sales clerk." },
  // ⬇️ PASSADO (especificada)
  { key: "neg-3", sentence: "We were having breakfast at that moment.", answer: "We weren't having breakfast at that moment." },
  { key: "neg-4", sentence: "She is looking for her purse.", answer: "She isn't looking for her purse." },
  { key: "neg-5", sentence: "They are wearing new clothes.", answer: "They aren't wearing new clothes." },
  { key: "neg-6", sentence: "She is calling her husband.", answer: "She isn't calling her husband." },
  // ⬇️ PASSADO (nova, contexto compras)
  { key: "neg-7", sentence: "The clerk was helping the customer.", answer: "The clerk wasn't helping the customer." },
  // ⬇️ PASSADO (nova, contexto compras)
  { key: "neg-8", sentence: "She was trying on the sneakers.", answer: "She wasn't trying on the sneakers." }
];

// ============================================
// SUBSTITUTION PRACTICE II (toda no passado)
// ============================================
const substitutionPractice2 = [
  { key: "sub2-1", original: "Eu queria fazer compras hoje à tarde.", base: "I wanted to go shopping {0}.", options: ["this afternoon", "tonight", "tomorrow"], currentIndex: 0, translation: ["hoje à tarde", "esta noite", "amanhã"] },
  { key: "sub2-2", original: "Ele preferia pagar em dinheiro.", base: "He preferred to pay {0}.", options: ["in cash", "with a credit card", "with a debit card"], currentIndex: 0, translation: ["em dinheiro", "com cartão de crédito", "com cartão de débito"] },
  { key: "sub2-3", original: "Por que você queria vender sua casa?", base: "Why did you want to sell {0}?", options: ["your house", "your apartment", "your things"], currentIndex: 0, translation: ["sua casa", "seu apartamento", "suas coisas"] },
  { key: "sub2-4", original: "Eu precisava pagar meu vizinho.", base: "I needed to pay {0}.", options: ["my friend", "my coworker", "my neighbor"], currentIndex: 2, translation: ["meu amigo", "meu colega de trabalho", "meu vizinho"] },
  { key: "sub2-5", original: "Você queria o recibo?", base: "Did you want {0}?", options: ["the receipt", "the change", "a discount"], currentIndex: 0, translation: ["o recibo", "o troco", "um desconto"] }
];

// ============================================
// CHANGE INTO AFFIRMATIVE
// 20% no passado (aff-3)
// ============================================
const affirmativeExercises = [
  { key: "aff-1", sentence: "I don't pay US$10 for the medicine.", answer: "I pay US$10 for the medicine." },
  { key: "aff-2", sentence: "I never get a discount at this store.", answer: "I always get a discount at this store." },
  // ⬇️ PASSADO (20%)
  { key: "aff-3", sentence: "She didn't want to change her style.", answer: "She wanted to change her style." },
  { key: "aff-4", sentence: "The receipt isn't in my bag.", answer: "The receipt is in my bag." },
  { key: "aff-5", sentence: "The shoes aren't 10% off.", answer: "The shoes are 10% off." },
  { key: "aff-6", sentence: "I don't want to have a garage sale.", answer: "I want to have a garage sale." }
];

// ============================================
// CHANGE INTO INTERROGATIVE
// 20% no passado (int-2)
// ============================================
const interrogativeExercises = [
  { key: "int-1", sentence: "He prefers to pay cash.", answer: "Does he prefer to pay cash?" },
  // ⬇️ PASSADO (20%)
  { key: "int-2", sentence: "You wanted to buy a new wallet.", answer: "Did you want to buy a new wallet?" },
  { key: "int-3", sentence: "You have some cash in your purse.", answer: "Do you have any cash in your purse?" },
  { key: "int-4", sentence: "They want to go shopping today.", answer: "Do they want to go shopping today?" },
  { key: "int-5", sentence: "He sells books to his friends.", answer: "Does he sell books to his friends?" },
  { key: "int-6", sentence: "You want to change your outfit.", answer: "Do you want to change your outfit?" }
];

// ============================================
// FLUENCY EXERCISES
// 20% no passado (flu-1 model + flu-4 student)
// ============================================
const fluencyExercises = [
  // ⬇️ PASSADO (model)
  { key: "flu-1", verb: "to eat", negativeItem: "salad", affirmativeItem: "pasta", modelNegative: "She wasn't eating salad.", modelAffirmative: "She was eating pasta.", tense: "past" },
  { key: "flu-2", verb: "to wear", negativeItem: "shorts", affirmativeItem: "pants", modelNegative: "He isn't wearing shorts.", modelAffirmative: "He's wearing pants." },
  { key: "flu-3", verb: "to study", negativeItem: "Portuguese", affirmativeItem: "French", modelNegative: "He isn't studying Portuguese.", modelAffirmative: "He's studying French." },
  // ⬇️ PASSADO (student - 20%)
  { key: "flu-4", verb: "to read", negativeItem: "a magazine", affirmativeItem: "a book", modelNegative: "", modelAffirmative: "", isStudent: true, tense: "past" },
  { key: "flu-5", verb: "to do", negativeItem: "the dishes", affirmativeItem: "the laundry", modelNegative: "", modelAffirmative: "", isStudent: true },
  { key: "flu-6", verb: "to make", negativeItem: "coffee", affirmativeItem: "popcorn", modelNegative: "", modelAffirmative: "", isStudent: true },
  { key: "flu-7", verb: "to open", negativeItem: "a bottle", affirmativeItem: "a can", modelNegative: "", modelAffirmative: "", isStudent: true },
  { key: "flu-8", verb: "to try on", negativeItem: "a jacket", affirmativeItem: "a coat", modelNegative: "", modelAffirmative: "", isStudent: true }
];

// ============================================
// AUDIO PLAYER COMPONENT
// ============================================
const AudioPlayer = ({ src, compact = false, wide = false }: { src: string; compact?: boolean; wide?: boolean }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "auto";
    audio.src = src;
    audioRef.current = audio;

    const updateProgress = () => {
      if (audio.duration && isFinite(audio.duration)) {
        setProgress((audio.currentTime / audio.duration) * 100);
        setCurrentTime(audio.currentTime);
        setDuration(audio.duration);
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setProgress(0);
      setCurrentTime(0);
    };

    const handleLoadedMetadata = () => {
      if (isFinite(audio.duration)) setDuration(audio.duration);
    };

    const handleError = () => {
      setError("Não foi possível carregar o áudio. Verifique a conexão.");
      setIsPlaying(false);
    };

    audio.addEventListener("timeupdate", updateProgress);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("error", handleError);

    return () => {
      audio.removeEventListener("timeupdate", updateProgress);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("error", handleError);
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, [src]);

  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;
    setError(null);
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => setIsPlaying(true))
          .catch((err) => {
            console.error("Audio play error:", err);
            setError("Erro ao reproduzir o áudio.");
            setIsPlaying(false);
          });
      }
    }
  };

  const resetAudio = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      setIsPlaying(false);
      setProgress(0);
      setCurrentTime(0);
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !progressBarRef.current || !isFinite(audio.duration)) return;

    const rect = progressBarRef.current.getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const width = rect.width;
    const percent = Math.max(0, Math.min(1, offsetX / width));
    audio.currentTime = percent * audio.duration;
    setProgress(percent * 100);
    setCurrentTime(percent * audio.duration);
  };

  const formatTime = (seconds: number) => {
    if (!isFinite(seconds) || seconds < 0) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className={`flex flex-col gap-1 ${wide ? "w-full" : ""}`}>
      <div className={`flex items-center gap-2 ${compact ? "ml-2" : ""}`}>
        <button
          onClick={togglePlayPause}
          className={`${compact ? "p-1" : "p-2"} bg-blue-500 text-white rounded-full hover:bg-blue-600 transition flex-shrink-0`}
          title={isPlaying ? "Pause" : "Play"}
          aria-label={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? <Pause size={compact ? 12 : 16} /> : <Play size={compact ? 12 : 16} />}
        </button>
        <button
          onClick={resetAudio}
          className={`${compact ? "p-1" : "p-2"} bg-gray-500 text-white rounded-full hover:bg-gray-600 transition flex-shrink-0`}
          title="Restart"
          aria-label="Restart"
        >
          <RotateCcw size={compact ? 12 : 16} />
        </button>

        {!compact && (
          <>
            <div
              ref={progressBarRef}
              className={`${wide ? "flex-1 min-w-[120px]" : "w-20"} h-2 bg-gray-300 rounded-full overflow-hidden cursor-pointer`}
              onClick={handleProgressClick}
            >
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            {wide && (
              <span className="text-xs text-gray-600 font-mono whitespace-nowrap">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            )}
          </>
        )}
      </div>
      {error && <p className="text-xs text-red-500 ml-1">{error}</p>}
    </div>
  );
};

// ============================================
// ANSWER RESULT COMPONENT
// ============================================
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
      <span className="text-sm text-red-700">
        <span className="font-medium">Expected:</span> {correctAnswer}
      </span>
    </div>
  );
};

// ============================================
// SUBSTITUTION CARD COMPONENT
// ============================================
const SubstitutionCard = ({
  exercise,
  onOptionClick,
  type
}: {
  exercise: any;
  onOptionClick: (key: string, index: number) => void;
  type: string;
}) => {
  const currentSentence = exercise.base.replace('{0}', exercise.options[exercise.currentIndex]);

  return (
    <div className="bg-white p-5 rounded-lg border-2 border-blue-200 shadow-sm hover:shadow-md transition">
      <p className="text-gray-500 mb-2 text-sm italic">📝 {exercise.original}</p>
      <p className="text-blue-700 font-bold text-lg mb-3">➡️ {currentSentence}</p>
      <div className="flex flex-wrap gap-2">
        {exercise.options.map((option: string, index: number) => (
          <button
            key={index}
            onClick={() => onOptionClick(exercise.key, index)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition ${
              exercise.currentIndex === index
                ? `bg-${type === 'blue' ? 'blue' : 'purple'}-500 text-white`
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
};

// ============================================
// FLUENCY STUDENT CARD (tenso-aware)
// ============================================
const FluencyStudentCard = ({
  exercise,
  studentAnswer,
  onAnswerChange,
  onCheck,
  showResult,
  isCorrect
}: {
  exercise: any;
  studentAnswer: string;
  onAnswerChange: (value: string) => void;
  onCheck: () => void;
  showResult: boolean;
  isCorrect: boolean;
}) => {
  const isPast = exercise.tense === 'past';
  const negAux = isPast ? "wasn't" : "isn't";
  const affAux = isPast ? "was" : "is";

  return (
    <div className="bg-white p-5 rounded-lg border-2 border-teal-200">
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <span className="bg-teal-100 text-teal-700 px-3 py-1 rounded-full text-sm font-medium">
          {exercise.verb}
        </span>
        <span className="text-gray-500 text-sm">❌ not {exercise.negativeItem} → ✅ {exercise.affirmativeItem}</span>
        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${isPast ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
          {isPast ? 'PAST CONTINUOUS' : 'PRESENT CONTINUOUS'}
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <p className="text-sm text-gray-600 mb-1">Negative sentence:</p>
          <input
            type="text"
            placeholder={`He ${negAux} ${exercise.negativeItem}...`}
            value={studentAnswer.split('||')[0] || ""}
            onChange={(e) => onAnswerChange(`${e.target.value}||${studentAnswer.split('||')[1] || ""}`)}
            className="w-full px-3 py-2 border border-teal-300 rounded-md text-sm"
          />
        </div>
        <div>
          <p className="text-sm text-gray-600 mb-1">Affirmative sentence:</p>
          <input
            type="text"
            placeholder={`He ${affAux} ${exercise.affirmativeItem}...`}
            value={studentAnswer.split('||')[1] || ""}
            onChange={(e) => onAnswerChange(`${studentAnswer.split('||')[0] || ""}||${e.target.value}`)}
            className="w-full px-3 py-2 border border-teal-300 rounded-md text-sm"
          />
        </div>
      </div>
      <button
        onClick={onCheck}
        className="mt-3 bg-teal-500 text-white px-4 py-2 rounded-md hover:bg-teal-600 transition text-sm"
      >
        Check Answer
      </button>
      {showResult && (
        <div className="mt-2">
          {isCorrect ? (
            <div className="flex items-center gap-2 text-green-600">
              <Check size={16} /> Great job! Perfect contrast!
            </div>
          ) : (
            <div className="flex items-center gap-2 text-red-600">
              <XCircle size={16} /> Try again! Use: {isPast ? "wasn't/weren't + -ing for negative, and was/were + -ing for affirmative." : "isn't/aren't + -ing for negative, and is/are + -ing for affirmative."}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ============================================
// MAIN COMPONENT
// ============================================
export default function Lesson52GoingShopping() {
  const router = useRouter();

  // SECTION VISIBILITY STATE
  const [sections, setSections] = useState({
    roleplay: true,
    vocabulary: true,
    substitution1: true,
    negative: true,
    substitution2: true,
    affirmative: true,
    interrogative: true,
    fluency: true
  });

  // EXERCISE STATES
  const [subs1Exercises, setSubs1Exercises] = useState(substitutionPractice1);
  const [subs2Exercises, setSubs2Exercises] = useState(substitutionPractice2);
  const [writtenAnswers, setWrittenAnswers] = useState<Record<string, string>>({});
  const [answerResults, setAnswerResults] = useState<Record<string, boolean>>({});
  const [showAnswerResults, setShowAnswerResults] = useState<Record<string, boolean>>({});
  const [fluencyAnswers, setFluencyAnswers] = useState<Record<string, string>>({});
  const [fluencyResults, setFluencyResults] = useState<Record<string, boolean>>({});
  const [showFluencyResults, setShowFluencyResults] = useState<Record<string, boolean>>({});

  // ============================================
  // PERSISTENCE - LOAD
  // ============================================
  useEffect(() => {
    const savedAnswers = localStorage.getItem("lesson52Answers");
    if (savedAnswers) {
      try {
        const data = JSON.parse(savedAnswers);
        setSubs1Exercises(data.subs1Exercises || substitutionPractice1);
        setSubs2Exercises(data.subs2Exercises || substitutionPractice2);
        setWrittenAnswers(data.writtenAnswers || {});
        setAnswerResults(data.answerResults || {});
        setShowAnswerResults(data.showAnswerResults || {});
        setFluencyAnswers(data.fluencyAnswers || {});
        setFluencyResults(data.fluencyResults || {});
        setShowFluencyResults(data.showFluencyResults || {});
        if (data.sections) setSections(prev => ({ ...prev, ...data.sections }));
        console.log("✅ Lesson 52 data loaded from localStorage");
      } catch (error) {
        console.error("❌ Error loading saved answers:", error);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ============================================
  // PERSISTENCE - SAVE
  // ============================================
  const saveAllAnswers = () => {
    const data = {
      subs1Exercises,
      subs2Exercises,
      writtenAnswers,
      answerResults,
      showAnswerResults,
      fluencyAnswers,
      fluencyResults,
      showFluencyResults,
      sections,
      lastUpdated: new Date().toISOString(),
      lessonName: "Lesson 52 - Going Shopping",
      version: "1.6"
    };

    try {
      localStorage.setItem("lesson52Answers", JSON.stringify(data));
      alert("✅ All your answers have been saved successfully!");
    } catch (error) {
      console.error("❌ Error saving answers:", error);
      alert("❌ Error saving answers. Please try again.");
    }
  };

  const clearAllAnswers = () => {
    if (confirm("Are you sure you want to clear ALL your answers? This action cannot be undone.")) {
      setSubs1Exercises(substitutionPractice1);
      setSubs2Exercises(substitutionPractice2);
      setWrittenAnswers({});
      setAnswerResults({});
      setShowAnswerResults({});
      setFluencyAnswers({});
      setFluencyResults({});
      setShowFluencyResults({});
      localStorage.removeItem("lesson52Answers");
      alert("✅ All answers have been cleared.");
    }
  };

  // ============================================
  // HANDLER FUNCTIONS
  // ============================================
  const toggleSection = (section: keyof typeof sections) => {
    setSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleSubs1OptionClick = (exerciseKey: string, optionIndex: number) => {
    setSubs1Exercises(prev =>
      prev.map(exercise =>
        exercise.key === exerciseKey
          ? { ...exercise, currentIndex: optionIndex }
          : exercise
      )
    );
  };

  const handleSubs2OptionClick = (exerciseKey: string, optionIndex: number) => {
    setSubs2Exercises(prev =>
      prev.map(exercise =>
        exercise.key === exerciseKey
          ? { ...exercise, currentIndex: optionIndex }
          : exercise
      )
    );
  };

  const handleWrittenAnswerChange = (key: string, value: string) => {
    setWrittenAnswers(prev => ({ ...prev, [key]: value }));
  };

  const handleCheckAnswer = (exerciseKey: string, userAnswer: string, correctAnswer: string) => {
    const normalize = (text: string) => text.toLowerCase().trim().replace(/[.,?!]/g, '').replace(/\s+/g, ' ');
    const isCorrect = normalize(userAnswer) === normalize(correctAnswer);
    setAnswerResults(prev => ({ ...prev, [exerciseKey]: isCorrect }));
    setShowAnswerResults(prev => ({ ...prev, [exerciseKey]: true }));
  };

  const handleFluencyAnswerChange = (key: string, value: string) => {
    setFluencyAnswers(prev => ({ ...prev, [key]: value }));
  };

  const checkFluencyAnswer = (key: string, userAnswer: string, correctNegative: string, correctAffirmative: string) => {
    const parts = userAnswer.split('||');
    const userNegative = parts[0]?.trim() || "";
    const userAffirmative = parts[1]?.trim() || "";
    const normalize = (text: string) => text.toLowerCase().trim().replace(/[.,?!]/g, '').replace(/\s+/g, ' ');
    const isCorrect = normalize(userNegative) === normalize(correctNegative) && normalize(userAffirmative) === normalize(correctAffirmative);
    setFluencyResults(prev => ({ ...prev, [key]: isCorrect }));
    setShowFluencyResults(prev => ({ ...prev, [key]: true }));
  };

  // ============================================
  // RENDER
  // ============================================
  return (
    <div
      className="min-h-screen rounded-2xl py-16 px-6 bg-cover bg-fixed"
      style={{ backgroundImage: `url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2070')` }}
    >
      <div className="max-w-6xl mx-auto bg-white bg-opacity-95 rounded-[40px] p-10 shadow-2xl border border-gray-200">

        {/* HEADER */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-blue-900 mb-4">📘 LESSON 52 – GOING SHOPPING</h1>
          <p className="text-xl text-gray-700 max-w-4xl mx-auto">
            🗣️ <span className="font-bold text-blue-600">EXPRESS YOURSELF</span> — Aprenda diálogos de compras, vocabulário essencial,
            e pratique <span className="font-bold">Present & Past Continuous, negativas, afirmativas e interrogativas</span>.
          </p>
        </div>

        {/* ======================================== */}
        {/* 🎭 LESSON ROLEPLAY – STICKY AUDIO PLAYER */}
        {/* ======================================== */}
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-300 rounded-[30px] shadow-xl mb-10 overflow-visible">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 px-8 flex items-center justify-between rounded-t-[28px]">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🎭 LESSON ROLEPLAY – Express Yourself</h2>
              <button onClick={() => toggleSection('roleplay')} className="ml-4 p-2 rounded-full hover:bg-indigo-700 transition">
                {sections.roleplay ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
              </button>
            </div>
          </div>

          {/* STICKY FLOATING PLAYER */}
          <div className="sticky top-24 z-40 px-6 pt-4">
            <div className="bg-white/95 backdrop-blur-lg rounded-2xl p-3 shadow-2xl border-2 border-fuchsia-400">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl animate-pulse">🎧</span>
                  <div>
                    <p className="text-sm font-bold text-fuchsia-800">Express Yourself Audio</p>
                    <p className="text-xs text-gray-500">Versão alternativa do diálogo completo</p>
                  </div>
                </div>
                <AudioPlayer
                  src="https://raw.githubusercontent.com/Sullivan-code/english-audios/main/l52-express%20yourself%20(online-audio-converter.com).mp3"
                  wide
                />
              </div>
            </div>
          </div>

          {sections.roleplay && (
            <div className="p-6 pt-4 space-y-3">
              {roleplayDialogue.map((line, idx) => {
                const isClerk = line.speaker === 'Sales clerk';
                return (
                  <div key={idx} className={`flex ${isClerk ? 'justify-start' : 'justify-end'}`}>
                    <div
                      className={`max-w-[90%] md:max-w-[75%] p-4 rounded-2xl shadow-md ${
                        isClerk
                          ? 'bg-blue-100 border-l-4 border-blue-500 rounded-tl-none'
                          : 'bg-green-100 border-r-4 border-green-500 rounded-tr-none'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3 mb-1">
                        <p className="font-bold text-sm text-gray-700">
                          {isClerk ? '🛍️ Sales clerk' : '👤 Customer'}
                        </p>
                        <button
                          onClick={() => {
                            const utterance = new SpeechSynthesisUtterance(line.text);
                            utterance.lang = 'en-US';
                            window.speechSynthesis.cancel();
                            window.speechSynthesis.speak(utterance);
                          }}
                          className="text-gray-500 hover:text-indigo-600 transition"
                          title="Listen to this line"
                        >
                          <Volume2 size={14} />
                        </button>
                      </div>
                      <p className="text-gray-800 text-lg leading-snug">{line.text}</p>
                    </div>
                  </div>
                );
              })}

              <div className="mt-6 bg-yellow-50 p-4 rounded-xl border border-yellow-200 text-center">
                <p className="text-yellow-700 font-medium">
                  💡 Roleplay tip: pause o áudio e leia em voz alta, alternando entre <strong>Sales clerk</strong> e <strong>Customer</strong>!
                </p>
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* TAKE A LOOK - VOCABULARY */}
        {/* ======================================== */}
        <div className="bg-blue-50 border-2 border-blue-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-blue-600 text-white py-4 px-8 flex items-center justify-between">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔍 TAKE A LOOK – Vocabulary Focus</h2>
              <button onClick={() => toggleSection('vocabulary')} className="ml-4 p-2 rounded-full hover:bg-blue-700 transition">
                {sections.vocabulary ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
              </button>
            </div>
          </div>

          {sections.vocabulary && (
            <div className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {vocabularyList.map((item, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-xl border-2 border-blue-200 shadow-sm hover:shadow-md transition">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold text-blue-700">{item.term}</h3>
                      <button
                        onClick={() => {
                          const utterance = new SpeechSynthesisUtterance(item.term);
                          utterance.lang = 'en-US';
                          window.speechSynthesis.cancel();
                          window.speechSynthesis.speak(utterance);
                        }}
                        className="text-blue-500 hover:text-blue-700"
                      >
                        <Volume2 size={18} />
                      </button>
                    </div>
                    <p className="text-gray-500 text-sm mt-1">📖 {item.translation}</p>
                    <p className="text-gray-600 text-sm italic mt-2">✨ "{item.example}"</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* SUBSTITUTION PRACTICE I */}
        {/* ======================================== */}
        <div className="bg-blue-50 border-2 border-blue-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-blue-600 text-white py-4 px-8 flex items-center justify-between">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔄 SUBSTITUTION PRACTICE I</h2>
              <button onClick={() => toggleSection('substitution1')} className="ml-4 p-2 rounded-full hover:bg-blue-700 transition">
                {sections.substitution1 ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
              </button>
            </div>
          </div>

          {sections.substitution1 && (
            <div className="p-8">
              <p className="text-blue-700 mb-6 font-medium italic">Substitua as partes destacadas clicando nas opções:</p>
              <div className="space-y-6">
                {subs1Exercises.map((exercise) => (
                  <SubstitutionCard
                    key={exercise.key}
                    exercise={exercise}
                    onOptionClick={handleSubs1OptionClick}
                    type="blue"
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* CHANGE INTO NEGATIVE */}
        {/* ======================================== */}
        <div className="bg-red-50 border-2 border-red-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-red-500 text-white py-4 px-8 flex items-center justify-between">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">⛔ CHANGE INTO NEGATIVE (Use contrações)</h2>
              <button onClick={() => toggleSection('negative')} className="ml-4 p-2 rounded-full hover:bg-red-600 transition">
                {sections.negative ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
              </button>
            </div>
          </div>

          {sections.negative && (
            <div className="p-8">
              <div className="space-y-4">
                {negativeExercises.map((exercise) => (
                  <div key={exercise.key} className="bg-white p-5 rounded-lg border-2 border-red-200">
                    <p className="font-medium text-gray-800 mb-2">🔹 {exercise.sentence}</p>
                    <div className="flex flex-col md:flex-row gap-2">
                      <input
                        type="text"
                        placeholder="Write negative form..."
                        value={writtenAnswers[exercise.key] || ""}
                        onChange={(e) => handleWrittenAnswerChange(exercise.key, e.target.value)}
                        className="flex-1 px-3 py-2 border border-red-300 rounded-md text-sm focus:ring-2 focus:ring-red-500"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleCheckAnswer(exercise.key, writtenAnswers[exercise.key] || "", exercise.answer)}
                          className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition text-sm"
                        >
                          Check
                        </button>
                        <button
                          onClick={() => {
                            handleWrittenAnswerChange(exercise.key, exercise.answer);
                            handleCheckAnswer(exercise.key, exercise.answer, exercise.answer);
                          }}
                          className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition text-sm"
                        >
                          Show
                        </button>
                      </div>
                    </div>
                    {showAnswerResults[exercise.key] && (
                      <AnswerResult isCorrect={answerResults[exercise.key]} correctAnswer={exercise.answer} />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* SUBSTITUTION PRACTICE II (PASSADO) */}
        {/* ======================================== */}
        <div className="bg-purple-50 border-2 border-purple-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-purple-600 text-white py-4 px-8 flex items-center justify-between">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔄 SUBSTITUTION PRACTICE II (Past Tense)</h2>
              <button onClick={() => toggleSection('substitution2')} className="ml-4 p-2 rounded-full hover:bg-purple-700 transition">
                {sections.substitution2 ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
              </button>
            </div>
          </div>

          {sections.substitution2 && (
            <div className="p-8">
              <div className="bg-purple-100 border border-purple-300 rounded-xl p-4 mb-6">
                <p className="text-purple-800 text-sm font-medium">
                  🕰️ <strong>Atenção:</strong> esta seção está toda no <strong>Simple Past</strong> — repare nas formas verbais (wanted, preferred, did, needed).
                </p>
              </div>
              <p className="text-purple-700 mb-6 font-medium italic">Substitua as partes destacadas clicando nas opções:</p>
              <div className="space-y-6">
                {subs2Exercises.map((exercise) => (
                  <SubstitutionCard
                    key={exercise.key}
                    exercise={exercise}
                    onOptionClick={handleSubs2OptionClick}
                    type="purple"
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* CHANGE INTO AFFIRMATIVE */}
        {/* ======================================== */}
        <div className="bg-teal-50 border-2 border-teal-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-teal-500 text-white py-4 px-8 flex items-center justify-between">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">➕ CHANGE INTO AFFIRMATIVE</h2>
              <button onClick={() => toggleSection('affirmative')} className="ml-4 p-2 rounded-full hover:bg-teal-600 transition">
                {sections.affirmative ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
              </button>
            </div>
          </div>

          {sections.affirmative && (
            <div className="p-8">
              <div className="space-y-4">
                {affirmativeExercises.map((exercise) => (
                  <div key={exercise.key} className="bg-white p-5 rounded-lg border-2 border-teal-200">
                    <p className="font-medium text-gray-800 mb-2">🔹 {exercise.sentence}</p>
                    <div className="flex flex-col md:flex-row gap-2">
                      <input
                        type="text"
                        placeholder="Write affirmative form..."
                        value={writtenAnswers[exercise.key] || ""}
                        onChange={(e) => handleWrittenAnswerChange(exercise.key, e.target.value)}
                        className="flex-1 px-3 py-2 border border-teal-300 rounded-md text-sm focus:ring-2 focus:ring-teal-500"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleCheckAnswer(exercise.key, writtenAnswers[exercise.key] || "", exercise.answer)}
                          className="bg-teal-500 text-white px-4 py-2 rounded-md hover:bg-teal-600 transition text-sm"
                        >
                          Check
                        </button>
                        <button
                          onClick={() => {
                            handleWrittenAnswerChange(exercise.key, exercise.answer);
                            handleCheckAnswer(exercise.key, exercise.answer, exercise.answer);
                          }}
                          className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition text-sm"
                        >
                          Show
                        </button>
                      </div>
                    </div>
                    {showAnswerResults[exercise.key] && (
                      <AnswerResult isCorrect={answerResults[exercise.key]} correctAnswer={exercise.answer} />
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
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">❓ CHANGE INTO INTERROGATIVE</h2>
              <button onClick={() => toggleSection('interrogative')} className="ml-4 p-2 rounded-full hover:bg-yellow-700 transition">
                {sections.interrogative ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
              </button>
            </div>
          </div>

          {sections.interrogative && (
            <div className="p-8">
              <div className="space-y-4">
                {interrogativeExercises.map((exercise) => (
                  <div key={exercise.key} className="bg-white p-5 rounded-lg border-2 border-yellow-200">
                    <p className="font-medium text-gray-800 mb-2">🔹 {exercise.sentence}</p>
                    <div className="flex flex-col md:flex-row gap-2">
                      <input
                        type="text"
                        placeholder="Write interrogative form..."
                        value={writtenAnswers[exercise.key] || ""}
                        onChange={(e) => handleWrittenAnswerChange(exercise.key, e.target.value)}
                        className="flex-1 px-3 py-2 border border-yellow-300 rounded-md text-sm focus:ring-2 focus:ring-yellow-500"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleCheckAnswer(exercise.key, writtenAnswers[exercise.key] || "", exercise.answer)}
                          className="bg-yellow-600 text-white px-4 py-2 rounded-md hover:bg-yellow-700 transition text-sm"
                        >
                          Check
                        </button>
                        <button
                          onClick={() => {
                            handleWrittenAnswerChange(exercise.key, exercise.answer);
                            handleCheckAnswer(exercise.key, exercise.answer, exercise.answer);
                          }}
                          className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition text-sm"
                        >
                          Show
                        </button>
                      </div>
                    </div>
                    {showAnswerResults[exercise.key] && (
                      <AnswerResult isCorrect={answerResults[exercise.key]} correctAnswer={exercise.answer} />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* FLUENCY - SPEAKING PRACTICE */}
        {/* ======================================== */}
        <div className="bg-teal-50 border-2 border-teal-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-teal-600 text-white py-4 px-8 flex items-center justify-between">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🗣️ FLUENCY – Speaking Practice</h2>
              <button onClick={() => toggleSection('fluency')} className="ml-4 p-2 rounded-full hover:bg-teal-700 transition">
                {sections.fluency ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
              </button>
            </div>
          </div>

          {sections.fluency && (
            <div className="p-8">
              <div className="bg-teal-100 p-5 rounded-xl mb-6">
                <h3 className="text-xl font-bold text-teal-800 mb-3">🎯 Present & Past Continuous Contrast</h3>
                <p className="text-teal-700 mb-2">📌 <strong>Model (Past):</strong> She wasn't eating salad. She was eating pasta.</p>
                <p className="text-teal-700 mb-2">📌 <strong>Model (Present):</strong> He isn't wearing shorts. He's wearing pants.</p>
                <p className="text-teal-700">👉 Crie frases negativas + afirmativas no continuous (atenção ao tempo indicado em cada card).</p>
              </div>

              <div className="space-y-6">
                {/* Model examples (first 3) */}
                {fluencyExercises.slice(0, 3).map((exercise) => (
                  <div key={exercise.key} className="bg-white p-5 rounded-lg border-2 border-teal-200">
                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                      <span className="bg-teal-100 text-teal-700 px-3 py-1 rounded-full text-sm font-medium">
                        {exercise.verb}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${exercise.tense === 'past' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                        {exercise.tense === 'past' ? 'PAST CONTINUOUS' : 'PRESENT CONTINUOUS'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-3 bg-red-50 rounded-lg">
                        <p className="text-red-600 font-medium">❌ Negative:</p>
                        <p className="text-gray-800">{exercise.modelNegative}</p>
                      </div>
                      <div className="p-3 bg-green-50 rounded-lg">
                        <p className="text-green-600 font-medium">✅ Affirmative:</p>
                        <p className="text-gray-800">{exercise.modelAffirmative}</p>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Student practice */}
                {fluencyExercises.slice(3).map((exercise) => (
                  <FluencyStudentCard
                    key={exercise.key}
                    exercise={exercise}
                    studentAnswer={fluencyAnswers[exercise.key] || ""}
                    onAnswerChange={(value) => handleFluencyAnswerChange(exercise.key, value)}
                    onCheck={() => {
                      const isPast = exercise.tense === 'past';
                      const expectedNegative = isPast ? `He wasn't ${exercise.negativeItem}.` : `He isn't ${exercise.negativeItem}.`;
                      const expectedAffirmative = isPast ? `He was ${exercise.affirmativeItem}.` : `He's ${exercise.affirmativeItem}.`;
                      checkFluencyAnswer(exercise.key, fluencyAnswers[exercise.key] || "", expectedNegative, expectedAffirmative);
                    }}
                    showResult={showFluencyResults[exercise.key] || false}
                    isCorrect={fluencyResults[exercise.key] || false}
                  />
                ))}
              </div>

              <div className="mt-8 bg-gradient-to-r from-teal-100 to-green-100 p-5 rounded-xl border border-teal-300">
                <h4 className="font-bold text-teal-800 mb-2">💡 Objetivo da atividade:</h4>
                <ul className="list-disc list-inside text-gray-700 space-y-1">
                  <li>Desenvolver autonomia na criação de frases</li>
                  <li>Estimular criatividade com situações do dia a dia</li>
                  <li>Praticar Present & Past Continuous (negative + affirmative)</li>
                  <li>Produzir frases reais baseadas em contextos de compras e ações cotidianas</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* SAVE & NAVIGATION BUTTONS */}
        {/* ======================================== */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mt-8 pt-6 border-t-2 border-gray-200">
          <div className="flex gap-4">
            <button
              onClick={saveAllAnswers}
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-full text-lg transition duration-300 flex items-center gap-2 shadow-md"
            >
              <span>💾</span> Save All My Answers
            </button>
            <button
              onClick={clearAllAnswers}
              className="bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-6 rounded-full text-sm transition duration-300 shadow-md"
            >
              Clear All
            </button>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => router.push("/cursos/lesson51")}
              className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-8 rounded-full transition-colors shadow-md"
            >
              ← Previous Lesson
            </button>
            <button
              onClick={() => router.push("/cursos/lesson53")}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-full transition-colors shadow-md"
            >
              Next Lesson →
            </button>
          </div>
        </div>

        {/* FOOTER */}
        <div className="mt-10 text-center text-gray-500 text-sm">
          <p>Lesson 52 – Going Shopping | Express Yourself: Roleplay, Vocabulary, Present & Past Continuous Practice</p>
          <p className="mt-1">© 2025 - English Learning Platform | Practice makes perfect! 🛍️</p>
        </div>
      </div>
    </div>
  );
}