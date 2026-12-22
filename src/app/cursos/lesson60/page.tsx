"use client";

import { useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import {
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  ChevronUp,
  ChevronDown,
  Check,
  XCircle,
  Save,
  ArrowLeft,
  ArrowRight,
  Headphones,
} from "lucide-react";

// ============================================
// SPEECH SYNTHESIS (American Female Voice)
// ============================================
const speakEnglish = (text: string, rate = 0.9) => {
  if (!text || typeof window === "undefined") return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = rate;
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find(
    (v) =>
      v.lang.startsWith("en-US") &&
      (v.name.toLowerCase().includes("samantha") ||
        v.name.toLowerCase().includes("google us english") ||
        v.name.toLowerCase().includes("female"))
  );
  if (preferred) utterance.voice = preferred;
  window.speechSynthesis.speak(utterance);
};

// ============================================
// AUDIO & IMAGE URLS
// ============================================
const AUDIO_EXPRESS =
  "https://raw.githubusercontent.com/Sullivan-code/english-audios/main/Expresyourself.mp3";
const AUDIO_LISTEN =
  "https://raw.githubusercontent.com/Sullivan-code/english-audios/main/Listenandnumber.mp3";
const AUDIO_TUNE =
  "https://raw.githubusercontent.com/Sullivan-code/english-audios/main/thereandaround.mp3";
const BACKGROUND_IMAGE =
  "https://raw.githubusercontent.com/Sullivan-code/english-audios/main/batch10-background.png";

const GITHUB_RAW_BASE =
  "https://raw.githubusercontent.com/Sullivan-code/english-audios/main/";

type TrackKey = "express" | "listen" | "tune";

const TRACKS: Record<TrackKey, { src: string; title: string }> = {
  express: {
    src: AUDIO_EXPRESS,
    title: "Express Yourself – Travel Dialogue",
  },
  listen: {
    src: AUDIO_LISTEN,
    title: "Listen and Number",
  },
  tune: {
    src: AUDIO_TUNE,
    title: "Tune In Your Ears (There and Around)",
  },
};

// ============================================
// EXPRESS YOURSELF – VERTICAL OPEN DIALOGUE
// ============================================
type DialogueLine = {
  speaker: "Travel agent" | "Customer";
  parts: { text: string; highlight?: boolean }[];
  plainText: string;
};

const openDialogueLines: DialogueLine[] = [
  {
    speaker: "Travel agent",
    parts: [{ text: "Can I help you?" }],
    plainText: "Can I help you?",
  },
  {
    speaker: "Customer",
    parts: [
      {
        text: "Yes, please. I want to travel on vacation, but I don't know where to go.",
      },
    ],
    plainText:
      "Yes, please. I want to travel on vacation, but I don't know where to go.",
  },
  {
    speaker: "Travel agent",
    parts: [
      {
        text: "I see... And what do you like to do when you're on vacation?",
      },
    ],
    plainText:
      "I see... And what do you like to do when you're on vacation?",
  },
  {
    speaker: "Customer",
    parts: [
      {
        text: "I like to go to the beach and I like to meet new people, too.",
      },
    ],
    plainText:
      "I like to go to the beach and I like to meet new people, too.",
  },
  {
    speaker: "Travel agent",
    parts: [
      { text: "Great! I think I have some good " },
      { text: "options", highlight: true },
      { text: " for you. Do you know anything about " },
      { text: "Malta", highlight: true },
      { text: "?" },
    ],
    plainText:
      "Great! I think I have some good options for you. Do you know anything about Malta?",
  },
  {
    speaker: "Customer",
    parts: [{ text: "No, I don't." }],
    plainText: "No, I don't.",
  },
  {
    speaker: "Travel agent",
    parts: [
      { text: "It's a " },
      { text: "small country in Europe", highlight: true },
      { text: ", and it's a great place to have fun. There are " },
      { text: "beautiful beaches in Malta", highlight: true },
      { text: ", and there are a lot of things to do, too." },
    ],
    plainText:
      "It's a small country in Europe, and it's a great place to have fun. There are beautiful beaches in Malta, and there are a lot of things to do, too.",
  },
  {
    speaker: "Customer",
    parts: [
      { text: "Wow, I like that! Is it an " },
      { text: "expensive destination", highlight: true },
      { text: "?" },
    ],
    plainText: "Wow, I like that! Is it an expensive destination?",
  },
  {
    speaker: "Travel agent",
    parts: [
      {
        text: "No, it's not. We can book a room for you in this beautiful hotel. There are ",
      },
      { text: "two swimming pools", highlight: true },
      { text: ", there is a " },
      { text: "big fitness center", highlight: true },
      { text: ", and there is " },
      { text: "room service", highlight: true },
      { text: ", too." },
    ],
    plainText:
      "No, it's not. We can book a room for you in this beautiful hotel. There are two swimming pools, there is a big fitness center, and there is room service, too.",
  },
  {
    speaker: "Customer",
    parts: [
      { text: "But is Malta a " },
      { text: "safe place", highlight: true },
      { text: "?" },
    ],
    plainText: "But is Malta a safe place?",
  },
  {
    speaker: "Travel agent",
    parts: [
      { text: "Yes, it is. There are many people to " },
      { text: "help", highlight: true },
      { text: " you there, so you can " },
      { text: "travel alone", highlight: true },
      { text: "." },
    ],
    plainText:
      "Yes, it is. There are many people to help you there, so you can travel alone.",
  },
  {
    speaker: "Customer",
    parts: [
      { text: "Do you have any " },
      { text: "more destinations", highlight: true },
      { text: "?" },
    ],
    plainText: "Do you have any more destinations?",
  },
  {
    speaker: "Travel agent",
    parts: [
      { text: "Yes, I do! What about " },
      { text: "Rio de Janeiro", highlight: true },
      { text: "?" },
    ],
    plainText: "Yes, I do! What about Rio de Janeiro?",
  },
  {
    speaker: "Customer",
    parts: [
      { text: "It's a good idea, too, and Rio is not very expensive." },
    ],
    plainText: "It's a good idea, too, and Rio is not very expensive.",
  },
  {
    speaker: "Travel agent",
    parts: [
      { text: "And there are " },
      { text: "many places to visit in Rio", highlight: true },
      { text: "." },
    ],
    plainText: "And there are many places to visit in Rio.",
  },
  {
    speaker: "Customer",
    parts: [
      { text: "But I don't want to stay in a " },
      { text: "resort", highlight: true },
      { text: " in Rio. Can I stay in a " },
      { text: "hostel", highlight: true },
      { text: "?" },
    ],
    plainText:
      "But I don't want to stay in a resort in Rio. Can I stay in a hostel?",
  },
  {
    speaker: "Travel agent",
    parts: [
      { text: "Of course! There are many " },
      { text: "nice hostels in Rio", highlight: true },
      { text: ". " },
      { text: "Guests", highlight: true },
      { text: " usually prefer to stay in hostels there." },
    ],
    plainText:
      "Of course! There are many nice hostels in Rio. Guests usually prefer to stay in hostels there.",
  },
  {
    speaker: "Customer",
    parts: [
      { text: "OK! So, " },
      { text: "Rio de Janeiro", highlight: true },
      { text: ": here I go. I want to " },
      { text: "buy a package", highlight: true },
      { text: " to Rio." },
    ],
    plainText:
      "OK! So, Rio de Janeiro: here I go. I want to buy a package to Rio.",
  },
  {
    speaker: "Travel agent",
    parts: [{ text: "Good for you!" }],
    plainText: "Good for you!",
  },
  {
    speaker: "Customer",
    parts: [
      { text: "I need to learn some " },
      { text: "Portuguese", highlight: true },
      { text: " now." },
    ],
    plainText: "I need to learn some Portuguese now.",
  },
  {
    speaker: "Travel agent",
    parts: [
      { text: "It's easy and Rio is a " },
      { text: "beautiful city", highlight: true },
      { text: "." },
    ],
    plainText: "It's easy and Rio is a beautiful city.",
  },
];

// ============================================
// B1/B2 DRILLING PRACTICE DATA
// ============================================
const substitutionPractice1 = [
  {
    key: "sub1-1",
    original: "Ele quer fazer uma viagem com a esposa dele.",
    base: "He really wants to take an international trip with his {0} this summer.",
    options: ["wife", "children", "whole family"],
    currentIndex: 0,
  },
  {
    key: "sub1-2",
    original: "Vocês não podem fazer o check in agora.",
    base: "You can't {0} right now because the rooms aren't ready yet.",
    options: ["check in", "check out", "stay here"],
    currentIndex: 0,
  },
  {
    key: "sub1-3",
    original: "Qual é a nacionalidade dele? Ele é japonês.",
    base: "What is his nationality? He is actually {0}.",
    options: ["Japanese", "Canadian", "Mexican"],
    currentIndex: 0,
  },
  {
    key: "sub1-4",
    original: "Há muitos estrangeiros neste hotel.",
    base: "There are a lot of foreign tourists staying in this {0}.",
    options: ["hotel", "hostel", "park"],
    currentIndex: 0,
  },
  {
    key: "sub1-5",
    original: "A que hora você tem que chegar ao aeroporto?",
    base: "What time do you have to get to the {0} to avoid traffic?",
    options: ["airport", "office", "game"],
    currentIndex: 0,
  },
];

const negativeExercises = [
  {
    key: "neg-1",
    sentence: "They usually come from Japan for business.",
    answer: "They don't usually come from Japan for business.",
  },
  {
    key: "neg-2",
    sentence: "He can easily study abroad in Argentina next year.",
    answer: "He can't easily study abroad in Argentina next year.",
  },
  {
    key: "neg-3",
    sentence: "She is really worried about staying at that hostel.",
    answer: "She isn't really worried about staying at that hostel.",
  },
  {
    key: "neg-4",
    sentence: "The rooms are very clean and comfortable.",
    answer: "The rooms aren't very clean and comfortable.",
  },
  {
    key: "neg-5",
    sentence: "He can give me a ride to the airport later.",
    answer: "He can't give me a ride to the airport later.",
  },
  {
    key: "neg-6",
    sentence: "I think he's a foreigner from Europe.",
    answer: "I don't think he's a foreigner from Europe.",
  },
];

const substitutionPractice2 = [
  {
    key: "sub2-1",
    original: "Tem um sofá novo na minha sala de estar.",
    base: "There is a brand-new {0} in my living room.",
    options: ["sofa", "coffee table", "TV"],
    currentIndex: 0,
  },
  {
    key: "sub2-2",
    original: "Há um estacionamento em frente ao restaurante.",
    base: "There is a free parking lot right in front of the {0}.",
    options: ["restaurant", "bar", "snack bar"],
    currentIndex: 0,
  },
  {
    key: "sub2-3",
    original: "Tem internet sem fio grátis aqui.",
    base: "There is reliable free {0} available here for guests.",
    options: ["Wi-Fi", "room service", "cable TV"],
    currentIndex: 0,
  },
  {
    key: "sub2-4",
    original: "Tem alguma coisa diferente no meu quarto.",
    base: "There is something quite {0} in my room today.",
    options: ["different", "new", "special"],
    currentIndex: 0,
  },
  {
    key: "sub2-5",
    original: "Há um saguão grande lá.",
    base: "There is a spacious and modern {0} over there.",
    options: ["lobby", "swimming pool", "gym"],
    currentIndex: 0,
  },
];

const affirmativeExercises = [
  {
    key: "aff-1",
    sentence: "They can't check in early in the morning.",
    answer: "They can check in early in the morning.",
  },
  {
    key: "aff-2",
    sentence: "We aren't booking a room for this weekend right now.",
    answer: "We are booking a room for this weekend right now.",
  },
  {
    key: "aff-3",
    sentence: "He doesn't want to stay in a cheap hostel downtown.",
    answer: "He wants to stay in a cheap hostel downtown.",
  },
  {
    key: "aff-4",
    sentence: "This hotel isn't very cozy or welcoming.",
    answer: "This hotel is very cozy and welcoming.",
  },
  {
    key: "aff-5",
    sentence: "She can't take this heavy suitcase on the plane.",
    answer: "She can take this heavy suitcase on the plane.",
  },
  {
    key: "aff-6",
    sentence: "We don't have a lot of luggage with us.",
    answer: "We have a lot of luggage with us.",
  },
];

const interrogativeExercises = [
  {
    key: "int-1",
    sentence: "You need a ride to the airport early tomorrow.",
    answer: "Do you need a ride to the airport early tomorrow?",
  },
  {
    key: "int-2",
    sentence: "They usually wear shorts and t-shirts to the beach.",
    answer: "Do they usually wear shorts and t-shirts to the beach?",
  },
  {
    key: "int-3",
    sentence: "She needs to call the travel agent before noon.",
    answer: "Does she need to call the travel agent before noon?",
  },
  {
    key: "int-4",
    sentence: "You have to renew your passport before the trip.",
    answer: "Do you have to renew your passport before the trip?",
  },
  {
    key: "int-5",
    sentence: "He arrives home from work at around five o'clock.",
    answer: "Does he arrive home from work at around five o'clock?",
  },
  {
    key: "int-6",
    sentence: "She needs to leave home early to catch the bus.",
    answer: "Does she need to leave home early to catch the bus?",
  },
];

// ============================================
// LISTEN AND NUMBER — IMAGENS DO LIVRO (a–f)
// URLs raw do GitHub aplicadas
// ============================================
const listeningSituations = [
  {
    id: "a",
    correctNumber: 5,
    label: "a",
    description:
      "Someone is learning to play a traditional flute, focusing carefully on the notes and breathing.",
    imageLocal: "/l60-listenandn-img-a.png",
    imageGithub: `${GITHUB_RAW_BASE}l60-listenandn-img-a.png`,
    imageFallback:
      "https://images.unsplash.com/photo-1511192336575-5a79af67a629?q=80&w=1000&auto=format&fit=crop",
  },
  {
    id: "b",
    correctNumber: 2,
    label: "b",
    description:
      "A receptionist is sitting at her desk, looking at the computer screen while helping a guest with a reservation.",
    imageLocal: "/l60-listenandn-img-b.png",
    imageGithub: `${GITHUB_RAW_BASE}l60-listenandn-img-b.png`,
    imageFallback:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1000&auto=format&fit=crop",
  },
  {
    id: "c",
    correctNumber: 4,
    label: "c",
    description:
      "A stunning view of the New York City skyline, including the Statue of Liberty, on a bright sunny day.",
    imageLocal: "/l60-listenandn-img-c.png",
    imageGithub: `${GITHUB_RAW_BASE}l60-listenandn-img-c.png`,
    imageFallback:
      "https://images.unsplash.com/photo-1546436836-07a91091f160?q=80&w=1000&auto=format&fit=crop",
  },
  {
    id: "d",
    correctNumber: 1,
    label: "d",
    description:
      "Two friends are relaxing at home and practicing some acoustic guitar together on a lazy afternoon.",
    imageLocal: "/l60-listenandn-img-d.png",
    imageGithub: `${GITHUB_RAW_BASE}l60-listenandn-img-d.png`,
    imageFallback:
      "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?q=80&w=1000&auto=format&fit=crop",
  },
  {
    id: "e",
    correctNumber: 6,
    label: "e",
    description:
      "A friendly hotel employee is standing in the lobby and talking to a guest on the phone.",
    imageLocal: "/l60-listenandn-img-e.png",
    imageGithub: `${GITHUB_RAW_BASE}l60-listenandn-img-e.png`,
    imageFallback:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?q=80&w=1000&auto=format&fit=crop",
  },
  {
    id: "f",
    correctNumber: 3,
    label: "f",
    description:
      "Travelers are waiting on a busy train platform as a modern subway train arrives at the station.",
    imageLocal: "/l60-listenandn-img-f.png",
    imageGithub: `${GITHUB_RAW_BASE}l60-listenandn-img-f.png`,
    imageFallback:
      "https://images.unsplash.com/photo-1514565131-fce0801e5785?q=80&w=1000&auto=format&fit=crop",
  },
];

// ============================================
// PHRASAL VERBS (B1/B2)
// ============================================
const phrasalVerbs = [
  {
    verb: "come up with",
    meaning: "to think of or create an idea/plan",
    example:
      "We need to come up with a practical travel plan before booking anything.",
  },
  {
    verb: "bring up",
    meaning: "to mention or introduce a topic",
    example:
      "The travel agent brought up an interesting destination in Europe during our chat.",
  },
  {
    verb: "figure out",
    meaning: "to understand or solve something",
    example:
      "I'm still trying to figure out which country is more affordable this season.",
  },
  {
    verb: "keep on",
    meaning: "to continue doing something",
    example:
      "He kept on asking questions about the hotel facilities and room service.",
  },
  {
    verb: "point out",
    meaning: "to draw attention to something",
    example:
      "She pointed out that hostels are usually safer and cheaper for solo travelers.",
  },
  {
    verb: "turn out",
    meaning: "to result or end in a particular way",
    example:
      "Our weekend trip turned out to be a much better experience than we expected.",
  },
  {
    verb: "go over",
    meaning: "to review or check carefully",
    example:
      "Let's go over the booking details one more time before we confirm.",
  },
  {
    verb: "look into",
    meaning: "to investigate or research",
    example:
      "I will look into the customer reviews before choosing a place to stay.",
  },
  {
    verb: "run into",
    meaning: "to meet unexpectedly",
    example:
      "I ran into an old friend from Brazil while waiting at the airport.",
  },
  {
    verb: "catch up on",
    meaning: "to do something that should be done",
    example:
      "I need to catch up on my travel plans this week because time is flying.",
  },
];

// ============================================
// DESTINATIONS FOR SPEAKING
// ============================================
const destinations = [
  {
    name: "Malta",
    image:
      "https://images.unsplash.com/photo-1515239004005-7fa2e8c954b1?q=80&w=800&auto=format&fit=crop",
    description:
      "Small European country with beautiful beaches and fun activities",
  },
  {
    name: "Rio de Janeiro",
    image:
      "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?q=80&w=800&auto=format&fit=crop",
    description:
      "Brazilian city with mountains, beaches, and friendly locals",
  },
  {
    name: "Bali",
    image:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?q=80&w=800&auto=format&fit=crop",
    description:
      "Indonesian island famous for temples, surf, and nature",
  },
  {
    name: "Barcelona",
    image:
      "https://images.unsplash.com/photo-1583422409516-2895a77efded?q=80&w=800&auto=format&fit=crop",
    description:
      "Spanish city with amazing architecture and lively streets",
  },
];

// ============================================
// TUNE IN YOUR EARS – OPEN-ENDED QUESTIONS
// ============================================
const tuneInOpenQuestions = [
  {
    id: "tune-1",
    q: "What is the customer mainly trying to figure out at the fitness center in the audio?",
    hint: "Try: The customer is mainly trying to figure out... / She wants to know if...",
  },
  {
    id: "tune-2",
    q: "What kind of exercise options does the gym offer, and why might those options be attractive to a beginner?",
    hint: "Useful: The gym offers aerobic exercises such as... which is great because...",
  },
  {
    id: "tune-3",
    q: "How do the 24/7 opening hours benefit people with a busy daily routine?",
    hint: "Connect to daily life: Being open 24/7 is very convenient for people who...",
  },
  {
    id: "tune-4",
    q: "What happens if the customer decides to cancel the membership later? Do you think this policy is fair? Explain your opinion.",
    hint: "Use: According to the conversation, if she cancels... In my opinion, this policy is fair/unfair because...",
  },
  {
    id: "tune-5",
    q: "If you were the customer, what question would you ask before signing the contract?",
    hint: "Try: Before signing, I would ask about... / I'd like to know whether...",
  },
  {
    id: "tune-6",
    q: "Describe a similar everyday situation where you had to ask about rules, prices, or cancellation policies.",
    hint: "Example: This reminds me of a time when I had to ask about... at a...",
  },
  {
    id: "tune-7",
    q: "Based on the teacher's unlock activity, what are three things you usually expect to find in your bag and three things you expect to find in a hotel room?",
    hint: "Use There is / There are: In my bag, there is/are... In a hotel room, there is/are...",
  },
  {
    id: "tune-8",
    q: "What time do you usually leave home for work or school, and what time do you return? How does your routine affect your free time?",
    hint: "Use: I usually leave home at around... and I get back around... because...",
  },
];

// ============================================
// UTILITY
// ============================================
const checkAnswer = (userAnswer: string, correctAnswer: string): boolean => {
  const normalize = (text: string) =>
    text
      .toLowerCase()
      .trim()
      .replace(/[.,?!]/g, "")
      .replace(/\s+/g, " ");
  return normalize(userAnswer) === normalize(correctAnswer);
};

const formatTime = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
};

// ============================================
// ANSWER RESULT
// ============================================
const AnswerResult = ({
  isCorrect,
  correctAnswer,
}: {
  isCorrect: boolean;
  correctAnswer: string;
}) => {
  if (isCorrect) {
    return (
      <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-300 rounded-md mt-2">
        <Check size={18} className="text-green-600 flex-shrink-0" />
        <span className="text-base text-green-700 font-medium">Correct!</span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-300 rounded-md mt-2">
      <XCircle size={18} className="text-red-600 flex-shrink-0" />
      <span className="text-base text-red-700">
        <span className="font-medium">Expected:</span> {correctAnswer}
      </span>
    </div>
  );
};

// ============================================
// LISTENING IMAGE WITH FALLBACK CHAIN
// Prioridade: local → GitHub raw → Unsplash
// ============================================
const ListeningImage = ({
  localSrc,
  githubSrc,
  fallbackSrc,
  alt,
}: {
  localSrc: string;
  githubSrc: string;
  fallbackSrc: string;
  alt: string;
}) => {
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const src = stage === 0 ? localSrc : stage === 1 ? githubSrc : fallbackSrc;

  return (
    <img
      src={src}
      alt={alt}
      onError={() => {
        if (stage === 0) setStage(1);
        else if (stage === 1) setStage(2);
      }}
      className="w-full h-full object-cover"
    />
  );
};

// ============================================
// MAIN COMPONENT – LESSON 60
// ============================================
export default function Lesson60() {
  const router = useRouter();

  // ============================================
  // UNIFIED AUDIO CONTROLLER (follows scroll + -5s/+5s)
  // ============================================
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [activeTrack, setActiveTrack] = useState<TrackKey>("express");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showFloatingPlayer, setShowFloatingPlayer] = useState(true);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => setDuration(audio.duration || 0);
    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("ended", onEnded);
    };
  }, []);

  const switchTrack = (key: TrackKey, autoPlay = true) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (activeTrack !== key) {
      setActiveTrack(key);
      audio.src = TRACKS[key].src;
      audio.load();
      setCurrentTime(0);
      setDuration(0);
    }
    if (autoPlay) {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => console.error("Audio play error:", err));
    }
  };

  const togglePlay = (key?: TrackKey) => {
    const audio = audioRef.current;
    if (!audio) return;

    if (key && key !== activeTrack) {
      switchTrack(key, true);
      return;
    }

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => console.error("Audio play error:", err));
    }
  };

  const seekBy = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const target = Math.max(
      0,
      Math.min((audio.duration || 0) || 9999, audio.currentTime + seconds)
    );
    audio.currentTime = target;
    setCurrentTime(target);
  };

  const restartAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    setCurrentTime(0);
    if (!isPlaying) {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    }
  };

  const handleProgressClick = (
    e: React.MouseEvent<HTMLDivElement>,
    bar: HTMLDivElement | null
  ) => {
    const audio = audioRef.current;
    if (!audio || !bar || !audio.duration) return;
    const rect = bar.getBoundingClientRect();
    const percent = Math.max(
      0,
      Math.min(1, (e.clientX - rect.left) / rect.width)
    );
    audio.currentTime = percent * audio.duration;
    setCurrentTime(audio.currentTime);
  };

  // Reusable Sticky Audio Bar for each audio section
  const renderStickyAudioBar = (trackKey: TrackKey) => {
    const track = TRACKS[trackKey];
    const isThisActive = activeTrack === trackKey;
    const progress =
      isThisActive && duration > 0 ? (currentTime / duration) * 100 : 0;

    return (
      <div className="sticky top-3 z-40 mb-6">
        <div className="bg-white/95 backdrop-blur-md border-2 border-teal-300 rounded-2xl shadow-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => togglePlay(trackKey)}
              className="p-3 bg-teal-600 text-white rounded-full hover:bg-teal-700 transition shadow flex-shrink-0"
              title="Play / Pause"
            >
              {isThisActive && isPlaying ? (
                <Pause size={20} />
              ) : (
                <Play size={20} />
              )}
            </button>

            <div className="min-w-0">
              <p className="font-bold text-teal-900 text-base sm:text-lg truncate">
                🎧 {track.title}
              </p>
              <p className="text-xs sm:text-sm text-gray-500">
                Player acompanha a rolagem • Use -5s / +5s para navegar
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => {
                if (!isThisActive) switchTrack(trackKey, false);
                seekBy(-5);
              }}
              className="px-3 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-xl text-sm font-bold text-gray-800 flex items-center gap-1 transition"
              title="Voltar 5 segundos"
            >
              <RotateCcw size={16} /> -5s
            </button>

            <button
              onClick={() => {
                if (!isThisActive) switchTrack(trackKey, false);
                seekBy(5);
              }}
              className="px-3 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-xl text-sm font-bold text-gray-800 flex items-center gap-1 transition"
              title="Avançar 5 segundos"
            >
              +5s <RotateCw size={16} />
            </button>

            <button
              onClick={() => {
                if (!isThisActive) switchTrack(trackKey, false);
                restartAudio();
              }}
              className="px-3 py-2 bg-teal-50 hover:bg-teal-100 border border-teal-300 rounded-xl text-sm font-bold text-teal-800 transition"
              title="Reiniciar"
            >
              Reiniciar
            </button>
          </div>

          <div className="w-full md:w-56 flex items-center gap-2">
            <span className="text-xs font-mono text-gray-600 w-10 text-right">
              {isThisActive ? formatTime(currentTime) : "0:00"}
            </span>
            <div
              className="flex-1 h-2.5 bg-gray-200 rounded-full overflow-hidden cursor-pointer"
              onClick={(e) => {
                if (!isThisActive) switchTrack(trackKey, false);
                handleProgressClick(e, e.currentTarget);
              }}
            >
              <div
                className="h-full bg-teal-600 transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-xs font-mono text-gray-600 w-10">
              {isThisActive && duration ? formatTime(duration) : "0:00"}
            </span>
          </div>
        </div>
      </div>
    );
  };

  // ============================================
  // LESSON STATE
  // ============================================
  const [sections, setSections] = useState({
    express: true,
    substitution1: true,
    negative: true,
    substitution2: true,
    affirmative: true,
    interrogative: true,
    listening: true,
    tuneIn: true,
    phrasalVerbs: true,
    speaking: true,
  });

  const [subs1Exercises, setSubs1Exercises] = useState(substitutionPractice1);
  const [subs2Exercises, setSubs2Exercises] = useState(substitutionPractice2);
  const [writtenAnswers, setWrittenAnswers] = useState<Record<string, string>>(
    {}
  );
  const [answerResults, setAnswerResults] = useState<Record<string, boolean>>(
    {}
  );
  const [showAnswerResults, setShowAnswerResults] = useState<
    Record<string, boolean>
  >({});

  const [phrasalAnswers, setPhrasalAnswers] = useState<Record<number, string>>(
    {}
  );
  const [phrasalResults, setPhrasalResults] = useState<Record<number, boolean>>(
    {}
  );

  const [listeningNumbers, setListeningNumbers] = useState<
    Record<string, number>
  >({});
  const [listeningChecked, setListeningChecked] = useState(false);

  const [tuneDescription, setTuneDescription] = useState("");
  const [tuneDescriptionsList, setTuneDescriptionsList] = useState<string[]>(
    []
  );
  const [tuneAnswers, setTuneAnswers] = useState<Record<string, string>>({});

  const [speakingAnswers, setSpeakingAnswers] = useState<
    Record<string, string>
  >({});

  // Persistence
  useEffect(() => {
    const saved = localStorage.getItem("lesson60FullAnswers");
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setSubs1Exercises(data.subs1Exercises || substitutionPractice1);
        setSubs2Exercises(data.subs2Exercises || substitutionPractice2);
        setWrittenAnswers(data.writtenAnswers || {});
        setAnswerResults(data.answerResults || {});
        setShowAnswerResults(data.showAnswerResults || {});
        setPhrasalAnswers(data.phrasalAnswers || {});
        setPhrasalResults(data.phrasalResults || {});
        setListeningNumbers(data.listeningNumbers || {});
        setTuneDescriptionsList(data.tuneDescriptionsList || []);
        setTuneAnswers(data.tuneAnswers || {});
        setSpeakingAnswers(data.speakingAnswers || {});
        if (data.sections) setSections(data.sections);
      } catch (error) {
        console.error("Error loading saved data:", error);
      }
    }
  }, []);

  const saveAllAnswers = () => {
    const data = {
      subs1Exercises,
      subs2Exercises,
      writtenAnswers,
      answerResults,
      showAnswerResults,
      phrasalAnswers,
      phrasalResults,
      listeningNumbers,
      tuneDescriptionsList,
      tuneAnswers,
      speakingAnswers,
      sections,
      lastUpdated: new Date().toISOString(),
    };
    localStorage.setItem("lesson60FullAnswers", JSON.stringify(data));
    alert("✅ All answers saved successfully!");
  };

  const clearAllAnswers = () => {
    if (confirm("Clear ALL answers?")) {
      setSubs1Exercises(substitutionPractice1);
      setSubs2Exercises(substitutionPractice2);
      setWrittenAnswers({});
      setAnswerResults({});
      setShowAnswerResults({});
      setPhrasalAnswers({});
      setPhrasalResults({});
      setListeningNumbers({});
      setListeningChecked(false);
      setTuneDescriptionsList([]);
      setTuneAnswers({});
      setSpeakingAnswers({});
      localStorage.removeItem("lesson60FullAnswers");
      alert("✅ All cleared.");
    }
  };

  const toggleSection = (section: keyof typeof sections) => {
    setSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const handleSubsOptionClick = (key: string, optionIndex: number) => {
    setSubs1Exercises((prev) =>
      prev.map((ex) =>
        ex.key === key ? { ...ex, currentIndex: optionIndex } : ex
      )
    );
  };

  const handleSubs2OptionClick = (key: string, optionIndex: number) => {
    setSubs2Exercises((prev) =>
      prev.map((ex) =>
        ex.key === key ? { ...ex, currentIndex: optionIndex } : ex
      )
    );
  };

  const handleWrittenAnswerChange = (key: string, value: string) => {
    setWrittenAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const handleCheckAnswer = (
    key: string,
    userAnswer: string,
    correctAnswer: string
  ) => {
    const isCorrect = checkAnswer(userAnswer, correctAnswer);
    setAnswerResults((prev) => ({ ...prev, [key]: isCorrect }));
    setShowAnswerResults((prev) => ({ ...prev, [key]: true }));
  };

  const handlePhrasalAnswerChange = (id: number, value: string) => {
    setPhrasalAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const handlePhrasalCheck = (
    id: number,
    userAnswer: string,
    expectedPhrase: string
  ) => {
    const isCorrect = userAnswer
      .toLowerCase()
      .includes(expectedPhrase.toLowerCase());
    setPhrasalResults((prev) => ({ ...prev, [id]: isCorrect }));
  };

  const handleSaveTuneDescription = () => {
    if (!tuneDescription.trim()) return;
    setTuneDescriptionsList((prev) => [...prev, tuneDescription.trim()]);
    speakEnglish(tuneDescription.trim(), 0.88);
    setTuneDescription("");
  };

  return (
    <div
      className="min-h-screen py-16 px-4 sm:px-6 bg-cover bg-fixed"
      style={{
        backgroundImage: `url('${BACKGROUND_IMAGE}')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
      }}
    >
      {/* Hidden master audio element synced with all players */}
      <audio ref={audioRef} src={TRACKS[activeTrack].src} preload="metadata" />

      <div className="max-w-7xl mx-auto bg-[#f0f8ff] bg-opacity-95 rounded-[40px] p-5 sm:p-10 shadow-2xl border border-blue-200 pb-28">
        {/* HEADER */}
        <div className="text-center mb-10">
          <div className="inline-block bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-1.5 rounded-full font-bold tracking-wider text-sm mb-4">
            LESSON 60 • HOBBIES & TRAVELING
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-teal-900 mb-4 leading-tight">
            🗣️ Lesson 60 – Express Yourself & Tune In Your Ears
          </h1>
          <p className="text-lg sm:text-xl text-gray-700 max-w-4xl mx-auto">
            Practice{" "}
            <span className="font-bold text-teal-600">
              travel conversations, hotel vocabulary, and everyday B1/B2
              expressions
            </span>{" "}
            with interactive audio, drilling exercises, and open-ended
            discussion.
          </p>
        </div>

        {/* ======================================== */}
        {/* PART 1 – EXPRESS YOURSELF (Vertical Open Dialogue) */}
        {/* ======================================== */}
        <div className="bg-teal-50 border-2 border-teal-300 rounded-[30px] shadow-lg mb-10 overflow-visible">
          <div className="bg-gradient-to-r from-pink-600 to-fuchsia-600 text-white py-4 px-6 sm:px-8 flex items-center justify-between rounded-t-[28px]">
            <div className="flex items-center gap-3">
              <h2 className="text-xl sm:text-2xl font-bold">
                💬 EXPRESS YOURSELF – TRAVEL DIALOGUE
              </h2>
            </div>
            <button
              onClick={() => toggleSection("express")}
              className="p-2 rounded-full hover:bg-pink-700 transition"
            >
              {sections.express ? (
                <ChevronUp size={24} />
              ) : (
                <ChevronDown size={24} />
              )}
            </button>
          </div>

          {sections.express && (
            <div className="p-5 sm:p-8">
              {/* Sticky Audio Bar */}
              {renderStickyAudioBar("express")}

              {/* Vertical Open Dialogue like the book */}
              <div className="bg-white rounded-2xl p-5 sm:p-8 border-2 border-pink-200 shadow-sm">
                <div className="flex items-center justify-between mb-4 border-b border-pink-100 pb-3">
                  <h3 className="text-lg sm:text-xl font-bold text-pink-700 flex items-center gap-2">
                    <Headphones size={20} />
                    EXPRESS YOURSELF – Complete Dialogue (Vertical View)
                  </h3>
                  <button
                    onClick={() =>
                      speakEnglish(
                        openDialogueLines
                          .map((l) => `${l.speaker}: ${l.plainText}`)
                          .join(" "),
                        0.88
                      )
                    }
                    className="text-sm bg-pink-100 text-pink-800 px-3 py-1.5 rounded-full font-semibold hover:bg-pink-200 transition flex items-center gap-1"
                  >
                    <Volume2 size={15} /> Ouvir tudo
                  </button>
                </div>

                <div className="space-y-2.5 text-base sm:text-lg leading-relaxed">
                  {openDialogueLines.map((line, idx) => (
                    <div
                      key={idx}
                      className="group flex items-start gap-1.5 hover:bg-pink-50/70 px-2 py-1 rounded-lg transition"
                    >
                      <span className="font-bold text-pink-700 flex-shrink-0">
                        {line.speaker}:
                      </span>
                      <span className="text-gray-800">
                        {line.parts.map((part, pIdx) =>
                          part.highlight ? (
                            <span
                              key={pIdx}
                              className="text-fuchsia-700 font-semibold bg-fuchsia-50 px-1 rounded"
                            >
                              {part.text}
                            </span>
                          ) : (
                            <span key={pIdx}>{part.text}</span>
                          )
                        )}
                      </span>
                      <button
                        onClick={() =>
                          speakEnglish(`${line.speaker}: ${line.plainText}`, 0.88)
                        }
                        className="opacity-40 group-hover:opacity-100 text-pink-600 hover:text-pink-800 transition ml-1 flex-shrink-0"
                        title="Ouvir esta fala"
                      >
                        <Volume2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>

                {/* TAKE A LOOK box from the book */}
                <div className="mt-6 bg-pink-50 border border-pink-200 rounded-xl p-4 flex flex-wrap items-center gap-3 text-sm sm:text-base">
                  <span className="font-bold uppercase text-pink-700 text-xs tracking-wider bg-pink-200/70 px-2.5 py-1 rounded">
                    TAKE A LOOK
                  </span>
                  <span className="font-semibold text-gray-800">options</span> |
                  <span className="font-semibold text-gray-800">
                    places to help
                  </span>{" "}
                  |
                  <span className="font-semibold text-gray-800">alone</span>
                </div>
              </div>

              {/* Comprehension & Speaking Task */}
              <div className="mt-6 bg-white p-5 rounded-xl border border-teal-200">
                <p className="font-bold text-teal-800 text-lg mb-3">
                  📝 Comprehension & Speaking Practice (Answer out loud):
                </p>
                <div className="grid md:grid-cols-2 gap-3 text-base sm:text-lg text-gray-800">
                  <div className="bg-teal-50 p-3.5 rounded-lg">
                    1. What does the customer like to do when she is on vacation?
                  </div>
                  <div className="bg-teal-50 p-3.5 rounded-lg">
                    2. Where is Malta, and what makes it a great destination?
                  </div>
                  <div className="bg-teal-50 p-3.5 rounded-lg">
                    3. Is Malta expensive? What hotel facilities are mentioned?
                  </div>
                  <div className="bg-teal-50 p-3.5 rounded-lg">
                    4. Why does the customer choose Rio de Janeiro instead of a
                    resort?
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* PART 2 – SUBSTITUTION PRACTICE I (B1/B2) */}
        {/* ======================================== */}
        <div className="bg-blue-50 border-2 border-blue-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-blue-600 text-white py-4 px-6 sm:px-8 flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-bold">
              🔄 SUBSTITUTION PRACTICE I (B1/B2)
            </h2>
            <button
              onClick={() => toggleSection("substitution1")}
              className="p-2 rounded-full hover:bg-blue-700 transition"
            >
              {sections.substitution1 ? (
                <ChevronUp size={24} />
              ) : (
                <ChevronDown size={24} />
              )}
            </button>
          </div>

          {sections.substitution1 && (
            <div className="p-5 sm:p-8">
              <p className="text-blue-800 mb-6 italic text-base sm:text-lg">
                Substitute the words in bold to create new everyday sentences.
                Click the options to hear and practice:
              </p>
              <div className="space-y-5">
                {subs1Exercises.map((ex) => {
                  const currentSentence = ex.base.replace(
                    "{0}",
                    ex.options[ex.currentIndex] as string
                  );
                  return (
                    <div
                      key={ex.key}
                      className="bg-white p-5 rounded-xl border-2 border-blue-200"
                    >
                      <p className="text-gray-500 text-base mb-1">
                        🇧🇷 {ex.original}
                      </p>
                      <p className="text-blue-700 font-bold text-lg sm:text-xl mb-3 leading-relaxed">
                        ➡️ {currentSentence}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {(ex.options as string[]).map((opt, idx) => (
                          <button
                            key={idx}
                            onClick={() => {
                              handleSubsOptionClick(ex.key, idx);
                              speakEnglish(ex.base.replace("{0}", opt), 0.9);
                            }}
                            className={`px-4 py-2 rounded-lg text-base font-medium transition ${
                              ex.currentIndex === idx
                                ? "bg-blue-600 text-white shadow"
                                : "bg-gray-200 hover:bg-gray-300 text-gray-800"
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
        {/* PART 3 – CHANGE INTO NEGATIVE (B1/B2) */}
        {/* ======================================== */}
        <div className="bg-red-50 border-2 border-red-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-red-500 text-white py-4 px-6 sm:px-8 flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-bold">
              🚫 CHANGE INTO NEGATIVE (B1/B2)
            </h2>
            <button
              onClick={() => toggleSection("negative")}
              className="p-2 rounded-full hover:bg-red-600 transition"
            >
              {sections.negative ? (
                <ChevronUp size={24} />
              ) : (
                <ChevronDown size={24} />
              )}
            </button>
          </div>

          {sections.negative && (
            <div className="p-5 sm:p-8">
              <div className="space-y-4">
                {negativeExercises.map((ex) => (
                  <div
                    key={ex.key}
                    className="bg-white p-5 rounded-xl border-2 border-red-200"
                  >
                    <p className="font-semibold text-lg sm:text-xl text-gray-800 mb-3">
                      🔹 {ex.sentence}
                    </p>
                    <div className="flex flex-col md:flex-row gap-2">
                      <input
                        type="text"
                        value={writtenAnswers[ex.key] || ""}
                        onChange={(e) =>
                          handleWrittenAnswerChange(ex.key, e.target.value)
                        }
                        placeholder="Write the negative form..."
                        className="flex-1 px-4 py-2.5 border border-red-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-red-400"
                      />
                      <button
                        onClick={() =>
                          handleCheckAnswer(
                            ex.key,
                            writtenAnswers[ex.key] || "",
                            ex.answer
                          )
                        }
                        className="bg-red-500 text-white px-5 py-2.5 rounded-lg hover:bg-red-600 text-base font-medium transition"
                      >
                        Check
                      </button>
                      <button
                        onClick={() => {
                          handleWrittenAnswerChange(ex.key, ex.answer);
                          handleCheckAnswer(ex.key, ex.answer, ex.answer);
                        }}
                        className="bg-gray-200 px-5 py-2.5 rounded-lg text-base font-medium hover:bg-gray-300 transition"
                      >
                        Show
                      </button>
                    </div>
                    {showAnswerResults[ex.key] && (
                      <AnswerResult
                        isCorrect={answerResults[ex.key]}
                        correctAnswer={ex.answer}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* PART 4 – SUBSTITUTION PRACTICE II (B1/B2) */}
        {/* ======================================== */}
        <div className="bg-purple-50 border-2 border-purple-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-purple-600 text-white py-4 px-6 sm:px-8 flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-bold">
              🔄 SUBSTITUTION PRACTICE II (B1/B2)
            </h2>
            <button
              onClick={() => toggleSection("substitution2")}
              className="p-2 rounded-full hover:bg-purple-700 transition"
            >
              {sections.substitution2 ? (
                <ChevronUp size={24} />
              ) : (
                <ChevronDown size={24} />
              )}
            </button>
          </div>

          {sections.substitution2 && (
            <div className="p-5 sm:p-8">
              <div className="space-y-5">
                {subs2Exercises.map((ex) => {
                  const currentSentence = ex.base.replace(
                    "{0}",
                    ex.options[ex.currentIndex] as string
                  );
                  return (
                    <div
                      key={ex.key}
                      className="bg-white p-5 rounded-xl border-2 border-purple-200"
                    >
                      <p className="text-gray-500 text-base mb-1">
                        🇧🇷 {ex.original}
                      </p>
                      <p className="text-purple-700 font-bold text-lg sm:text-xl mb-3 leading-relaxed">
                        ➡️ {currentSentence}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {(ex.options as string[]).map((opt, idx) => (
                          <button
                            key={idx}
                            onClick={() => {
                              handleSubs2OptionClick(ex.key, idx);
                              speakEnglish(ex.base.replace("{0}", opt), 0.9);
                            }}
                            className={`px-4 py-2 rounded-lg text-base font-medium transition ${
                              ex.currentIndex === idx
                                ? "bg-purple-600 text-white shadow"
                                : "bg-gray-200 hover:bg-gray-300 text-gray-800"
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
        {/* PART 5 – CHANGE INTO AFFIRMATIVE (B1/B2) */}
        {/* ======================================== */}
        <div className="bg-green-50 border-2 border-green-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-green-600 text-white py-4 px-6 sm:px-8 flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-bold">
              ✅ CHANGE INTO AFFIRMATIVE (B1/B2)
            </h2>
            <button
              onClick={() => toggleSection("affirmative")}
              className="p-2 rounded-full hover:bg-green-700 transition"
            >
              {sections.affirmative ? (
                <ChevronUp size={24} />
              ) : (
                <ChevronDown size={24} />
              )}
            </button>
          </div>

          {sections.affirmative && (
            <div className="p-5 sm:p-8">
              <div className="space-y-4">
                {affirmativeExercises.map((ex) => (
                  <div
                    key={ex.key}
                    className="bg-white p-5 rounded-xl border-2 border-green-200"
                  >
                    <p className="font-semibold text-lg sm:text-xl text-gray-800 mb-3">
                      🔹 {ex.sentence}
                    </p>
                    <div className="flex flex-col md:flex-row gap-2">
                      <input
                        type="text"
                        value={writtenAnswers[ex.key] || ""}
                        onChange={(e) =>
                          handleWrittenAnswerChange(ex.key, e.target.value)
                        }
                        placeholder="Write the affirmative form..."
                        className="flex-1 px-4 py-2.5 border border-green-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-green-400"
                      />
                      <button
                        onClick={() =>
                          handleCheckAnswer(
                            ex.key,
                            writtenAnswers[ex.key] || "",
                            ex.answer
                          )
                        }
                        className="bg-green-600 text-white px-5 py-2.5 rounded-lg hover:bg-green-700 text-base font-medium transition"
                      >
                        Check
                      </button>
                      <button
                        onClick={() => {
                          handleWrittenAnswerChange(ex.key, ex.answer);
                          handleCheckAnswer(ex.key, ex.answer, ex.answer);
                        }}
                        className="bg-gray-200 px-5 py-2.5 rounded-lg text-base font-medium hover:bg-gray-300 transition"
                      >
                        Show
                      </button>
                    </div>
                    {showAnswerResults[ex.key] && (
                      <AnswerResult
                        isCorrect={answerResults[ex.key]}
                        correctAnswer={ex.answer}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* PART 6 – CHANGE INTO INTERROGATIVE (B1/B2) */}
        {/* ======================================== */}
        <div className="bg-yellow-50 border-2 border-yellow-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-yellow-600 text-white py-4 px-6 sm:px-8 flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-bold">
              ❓ CHANGE INTO INTERROGATIVE (B1/B2)
            </h2>
            <button
              onClick={() => toggleSection("interrogative")}
              className="p-2 rounded-full hover:bg-yellow-700 transition"
            >
              {sections.interrogative ? (
                <ChevronUp size={24} />
              ) : (
                <ChevronDown size={24} />
              )}
            </button>
          </div>

          {sections.interrogative && (
            <div className="p-5 sm:p-8">
              <div className="space-y-4">
                {interrogativeExercises.map((ex) => (
                  <div
                    key={ex.key}
                    className="bg-white p-5 rounded-xl border-2 border-yellow-200"
                  >
                    <p className="font-semibold text-lg sm:text-xl text-gray-800 mb-3">
                      🔹 {ex.sentence}
                    </p>
                    <div className="flex flex-col md:flex-row gap-2">
                      <input
                        type="text"
                        value={writtenAnswers[ex.key] || ""}
                        onChange={(e) =>
                          handleWrittenAnswerChange(ex.key, e.target.value)
                        }
                        placeholder="Write the interrogative form..."
                        className="flex-1 px-4 py-2.5 border border-yellow-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-yellow-400"
                      />
                      <button
                        onClick={() =>
                          handleCheckAnswer(
                            ex.key,
                            writtenAnswers[ex.key] || "",
                            ex.answer
                          )
                        }
                        className="bg-yellow-600 text-white px-5 py-2.5 rounded-lg hover:bg-yellow-700 text-base font-medium transition"
                      >
                        Check
                      </button>
                      <button
                        onClick={() => {
                          handleWrittenAnswerChange(ex.key, ex.answer);
                          handleCheckAnswer(ex.key, ex.answer, ex.answer);
                        }}
                        className="bg-gray-200 px-5 py-2.5 rounded-lg text-base font-medium hover:bg-gray-300 transition"
                      >
                        Show
                      </button>
                    </div>
                    {showAnswerResults[ex.key] && (
                      <AnswerResult
                        isCorrect={answerResults[ex.key]}
                        correctAnswer={ex.answer}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* PART 7 – LISTEN AND NUMBER (Sticky Audio + Updated a–f Book Images) */}
        {/* ======================================== */}
        <div className="bg-pink-50 border-2 border-pink-200 rounded-[30px] shadow-lg mb-10 overflow-visible">
          <div className="bg-pink-600 text-white py-4 px-6 sm:px-8 flex items-center justify-between rounded-t-[28px]">
            <h2 className="text-xl sm:text-2xl font-bold">
              🎧 LISTEN AND NUMBER
            </h2>
            <button
              onClick={() => toggleSection("listening")}
              className="p-2 rounded-full hover:bg-pink-700 transition"
            >
              {sections.listening ? (
                <ChevronUp size={24} />
              ) : (
                <ChevronDown size={24} />
              )}
            </button>
          </div>

          {sections.listening && (
            <div className="p-5 sm:p-8">
              {/* Sticky Audio Bar */}
              {renderStickyAudioBar("listen")}

              <div className="text-center mb-8">
                <p className="text-pink-800 font-semibold text-lg sm:text-xl mb-3">
                  🎧 Listen to the audio and number the pictures from 1 to 6
                  according to what you hear.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {listeningSituations.map((situation) => {
                  const selected = listeningNumbers[situation.id];
                  const isCorrect =
                    listeningChecked && selected === situation.correctNumber;
                  const isWrong =
                    listeningChecked &&
                    selected &&
                    selected !== situation.correctNumber;

                  return (
                    <div
                      key={situation.id}
                      className={`bg-white rounded-xl overflow-hidden border-2 transition-all ${
                        isCorrect
                          ? "border-green-500 ring-2 ring-green-200"
                          : isWrong
                          ? "border-red-400"
                          : "border-pink-200"
                      }`}
                    >
                      <div className="relative h-44 w-full bg-gray-100">
                        <ListeningImage
                          localSrc={situation.imageLocal}
                          githubSrc={situation.imageGithub}
                          fallbackSrc={situation.imageFallback}
                          alt={`Picture ${situation.label}`}
                        />
                        <span className="absolute top-2 left-2 bg-pink-600 text-white font-bold px-2.5 py-0.5 rounded-md text-sm">
                          {situation.label}.
                        </span>
                      </div>
                      <div className="p-4">
                        <p className="text-base sm:text-lg text-gray-800 leading-relaxed mb-3">
                          {situation.description}
                        </p>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-pink-700">
                            Number:
                          </span>
                          <select
                            value={selected || ""}
                            onChange={(e) =>
                              setListeningNumbers((prev) => ({
                                ...prev,
                                [situation.id]: parseInt(e.target.value),
                              }))
                            }
                            className="border-2 border-pink-300 rounded-lg px-3 py-1.5 text-base font-bold text-pink-900 bg-pink-50"
                          >
                            <option value="">--</option>
                            {[1, 2, 3, 4, 5, 6].map((n) => (
                              <option key={n} value={n}>
                                {n}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-3 mt-6">
                <button
                  onClick={() => setListeningChecked(true)}
                  className="bg-pink-600 text-white px-6 py-2.5 rounded-full font-semibold hover:bg-pink-700 transition"
                >
                  Check Numbers
                </button>
                <button
                  onClick={() => {
                    setListeningNumbers({});
                    setListeningChecked(false);
                  }}
                  className="bg-white border-2 border-pink-300 text-pink-800 px-6 py-2.5 rounded-full font-semibold hover:bg-pink-50 transition"
                >
                  Reset
                </button>
              </div>

              {listeningChecked && (
                <div className="mt-4 p-4 bg-pink-100 rounded-xl text-pink-900 text-base">
                  💡 <strong>Book Answer Key:</strong> a = 5, b = 2, c = 4, d =
                  1, e = 6, f = 3
                </div>
              )}
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* PART 8 – TUNE IN YOUR EARS (Sticky Audio + Description + Open Questions) */}
        {/* ======================================== */}
        <div className="bg-rose-50 border-2 border-rose-300 rounded-[30px] shadow-lg mb-10 overflow-visible">
          <div className="bg-gradient-to-r from-rose-600 to-red-600 text-white py-4 px-6 sm:px-8 flex items-center justify-between rounded-t-[28px]">
            <h2 className="text-xl sm:text-2xl font-bold">
              👂 TUNE IN YOUR EARS (There and Around)
            </h2>
            <button
              onClick={() => toggleSection("tuneIn")}
              className="p-2 rounded-full hover:bg-rose-700 transition"
            >
              {sections.tuneIn ? (
                <ChevronUp size={24} />
              ) : (
                <ChevronDown size={24} />
              )}
            </button>
          </div>

          {sections.tuneIn && (
            <div className="p-5 sm:p-8">
              {/* Sticky Audio Bar */}
              {renderStickyAudioBar("tune")}

              <div className="bg-white rounded-2xl p-5 border border-rose-200 mb-6">
                <p className="font-bold text-rose-800 text-lg">
                  🎧 Listen to the conversation at the fitness center and pay
                  attention to the options, hours, and cancellation policy.
                </p>
                <p className="text-base text-gray-600 mt-1">
                  Audio: <strong>Tune In Your Ears (There and Around)</strong> —
                  use -5s / +5s no player fixo acima.
                </p>
              </div>

              {/* Comic Strip Recreation (B1/B2 enlarged) */}
              <div className="grid md:grid-cols-3 gap-4 mb-8">
                <div className="bg-white p-5 rounded-2xl border-2 border-rose-200 shadow-sm">
                  <span className="text-xs font-bold uppercase text-rose-500">
                    Panel 1
                  </span>
                  <p className="text-lg font-bold text-gray-800 mt-2">
                    👩 Customer: &quot;What kind of exercise options do you have
                    here?&quot;
                  </p>
                  <p className="text-sm text-gray-500 italic mb-3">
                    Que tipos de exercícios vocês têm aqui?
                  </p>
                  <p className="text-lg font-semibold text-rose-800">
                    🧑‍🏫 Staff: &quot;We have aerobic exercises, like swimming
                    and spinning classes...&quot;
                  </p>
                  <p className="text-sm text-gray-500 italic">
                    Nós temos exercícios aeróbicos, como natação e aulas de
                    spinning...
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border-2 border-rose-200 shadow-sm">
                  <span className="text-xs font-bold uppercase text-rose-500">
                    Panel 2
                  </span>
                  <p className="text-lg font-bold text-gray-800 mt-2">
                    👩 Customer: &quot;What are the opening hours?&quot;
                  </p>
                  <p className="text-sm text-gray-500 italic mb-3">
                    Quais são os horários de funcionamento?
                  </p>
                  <p className="text-lg font-semibold text-rose-800">
                    🧑‍🏫 Staff: &quot;We are open 24/7, which is great for
                    people with busy routines.&quot;
                  </p>
                  <p className="text-sm text-gray-500 italic">
                    Funcionamos 24 horas por dia, 7 dias por semana, o que é
                    ótimo para quem tem rotina corrida.
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border-2 border-rose-200 shadow-sm">
                  <span className="text-xs font-bold uppercase text-rose-500">
                    Panel 3
                  </span>
                  <p className="text-lg font-bold text-gray-800 mt-2">
                    👩 Customer: &quot;And if I want to cancel?&quot;
                  </p>
                  <p className="text-sm text-gray-500 italic mb-3">
                    E se eu quiser cancelar?
                  </p>
                  <p className="text-lg font-semibold text-rose-800">
                    🧑‍🏫 Staff: &quot;There&apos;s no refund, so please plan
                    carefully before signing up.&quot;
                  </p>
                  <p className="text-sm text-gray-500 italic">
                    Não há reembolso, então planeje com cuidado antes de se
                    inscrever.
                  </p>
                </div>
              </div>

              {/* Describe What You Heard */}
              <div className="bg-white rounded-2xl p-5 border-2 border-rose-200 mb-8">
                <h3 className="text-lg sm:text-xl font-bold text-rose-800 mb-2">
                  📝 Describe What You Heard / Saw
                </h3>
                <p className="text-base sm:text-lg text-gray-700 mb-4">
                  In 2–4 sentences, describe the situation, the customer&apos;s
                  questions, and the gym&apos;s rules. Then listen to your own
                  description.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={tuneDescription}
                    onChange={(e) => setTuneDescription(e.target.value)}
                    placeholder="Ex: A woman is asking about a gym membership. The staff explains that..."
                    className="flex-1 p-3.5 text-base bg-rose-50 border-2 border-rose-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-400 text-gray-800"
                  />
                  <button
                    onClick={handleSaveTuneDescription}
                    disabled={!tuneDescription.trim()}
                    className={`px-6 py-3 rounded-xl text-base font-bold flex items-center justify-center gap-2 transition ${
                      tuneDescription.trim()
                        ? "bg-rose-600 text-white hover:bg-rose-700"
                        : "bg-gray-200 text-gray-400 cursor-not-allowed"
                    }`}
                  >
                    <Volume2 size={18} />
                    Ouvir / Salvar
                  </button>
                </div>

                {tuneDescriptionsList.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <p className="text-sm font-bold text-rose-700">
                      Suas descrições salvas:
                    </p>
                    {tuneDescriptionsList.map((desc, idx) => (
                      <div
                        key={idx}
                        className="bg-rose-50 p-3 rounded-xl border border-rose-200 text-base text-gray-800 flex items-start justify-between gap-3"
                      >
                        <span>{desc}</span>
                        <button
                          onClick={() => speakEnglish(desc, 0.88)}
                          className="text-rose-600 hover:text-rose-800 flex-shrink-0"
                          title="Ouvir"
                        >
                          <Volume2 size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Open-Ended Questions */}
              <div className="bg-white rounded-2xl p-5 border-2 border-rose-200">
                <h3 className="text-lg sm:text-xl font-bold text-rose-800 mb-4">
                  ❓ Open-Ended Discussion Questions (Tune In Your Ears)
                </h3>

                <div className="space-y-5">
                  {tuneInOpenQuestions.map((item, idx) => (
                    <div
                      key={item.id}
                      className="bg-rose-50/70 p-4 rounded-xl border border-rose-200"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <p className="text-base sm:text-lg font-bold text-gray-800">
                          {idx + 1}. {item.q}
                        </p>
                        <button
                          onClick={() => speakEnglish(item.q, 0.88)}
                          className="text-rose-600 hover:text-rose-800 p-1 flex-shrink-0"
                          title="Listen to question"
                        >
                          <Volume2 size={18} />
                        </button>
                      </div>
                      <p className="text-sm text-gray-500 italic mb-3">
                        💡 {item.hint}
                      </p>
                      <textarea
                        value={tuneAnswers[item.id] || ""}
                        onChange={(e) =>
                          setTuneAnswers((prev) => ({
                            ...prev,
                            [item.id]: e.target.value,
                          }))
                        }
                        placeholder="Write your full answer in English here..."
                        className="w-full p-3 text-base bg-white border border-rose-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-300 resize-none text-gray-800"
                        rows={2}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* PART 9 – PHRASAL VERBS (B1/B2) */}
        {/* ======================================== */}
        <div className="bg-indigo-50 border-2 border-indigo-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-indigo-700 text-white py-4 px-6 sm:px-8 flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-bold">
              📚 PHRASAL VERBS – TRAVEL & DAILY CONTEXT (B1/B2)
            </h2>
            <button
              onClick={() => toggleSection("phrasalVerbs")}
              className="p-2 rounded-full hover:bg-indigo-800 transition"
            >
              {sections.phrasalVerbs ? (
                <ChevronUp size={24} />
              ) : (
                <ChevronDown size={24} />
              )}
            </button>
          </div>

          {sections.phrasalVerbs && (
            <div className="p-5 sm:p-8">
              <div className="grid md:grid-cols-2 gap-4 mb-8">
                {phrasalVerbs.map((pv, idx) => (
                  <div
                    key={idx}
                    className="bg-white p-4 rounded-xl border border-indigo-200"
                  >
                    <div className="font-bold text-indigo-700 text-lg">
                      {pv.verb}
                    </div>
                    <div className="text-sm text-gray-500">{pv.meaning}</div>
                    <div className="text-base text-gray-800 mt-1 italic">
                      &quot;{pv.example}&quot;
                    </div>
                  </div>
                ))}
              </div>

              <h3 className="font-bold text-indigo-800 text-lg mb-3">
                📝 Practice: Complete with a phrasal verb
              </h3>
              <div className="space-y-4">
                {[
                  {
                    id: 1,
                    question: "How do you usually __________ travel ideas?",
                    expected: "come up with",
                  },
                  {
                    id: 2,
                    question:
                      "Have you ever __________ someone you know while traveling?",
                    expected: "run into",
                  },
                  {
                    id: 3,
                    question: "What do you do to __________ the best hotel?",
                    expected: "figure out",
                  },
                  {
                    id: 4,
                    question: "Can you __________ your last trip experience?",
                    expected: "go over",
                  },
                  {
                    id: 5,
                    question:
                      "Did any trip __________ differently than expected?",
                    expected: "turn out",
                  },
                ].map((ex) => (
                  <div
                    key={ex.id}
                    className="bg-white p-5 rounded-xl border-2 border-indigo-200"
                  >
                    <p className="font-semibold text-lg text-gray-800 mb-3">
                      🔹 {ex.question}
                    </p>
                    <div className="flex flex-col md:flex-row gap-2">
                      <input
                        type="text"
                        value={phrasalAnswers[ex.id] || ""}
                        onChange={(e) =>
                          handlePhrasalAnswerChange(ex.id, e.target.value)
                        }
                        placeholder="Write your answer using a phrasal verb..."
                        className="flex-1 px-4 py-2.5 border border-indigo-300 rounded-lg text-base"
                      />
                      <button
                        onClick={() =>
                          handlePhrasalCheck(
                            ex.id,
                            phrasalAnswers[ex.id] || "",
                            ex.expected
                          )
                        }
                        className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg hover:bg-indigo-700 text-base font-medium"
                      >
                        Check
                      </button>
                    </div>
                    {phrasalResults[ex.id] !== undefined && (
                      <div
                        className={`mt-2 p-3 rounded-lg text-base font-medium ${
                          phrasalResults[ex.id]
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {phrasalResults[ex.id]
                          ? "✓ Good! Correct phrasal verb usage."
                          : "✗ Try using the correct phrasal verb from the list above."}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ======================================== */}
        {/* PART 10 – SPEAKING PRACTICE (B1/B2) */}
        {/* ======================================== */}
        <div className="bg-orange-50 border-2 border-orange-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-orange-600 text-white py-4 px-6 sm:px-8 flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-bold">
              🗣️ SPEAKING PRACTICE – EVERYDAY B1/B2
            </h2>
            <button
              onClick={() => toggleSection("speaking")}
              className="p-2 rounded-full hover:bg-orange-700 transition"
            >
              {sections.speaking ? (
                <ChevronUp size={24} />
              ) : (
                <ChevronDown size={24} />
              )}
            </button>
          </div>

          {sections.speaking && (
            <div className="p-5 sm:p-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {destinations.map((dest, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-xl overflow-hidden border-2 border-orange-200"
                  >
                    <div className="relative h-32 w-full">
                      <img
                        src={dest.image}
                        alt={dest.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3 text-center">
                      <h3 className="font-bold text-orange-700 text-lg">
                        {dest.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {dest.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                {[
                  {
                    id: "q1",
                    question:
                      "How do you usually come up with new travel ideas when you want to go on vacation?",
                    example:
                      "I usually look at travel blogs and talk to friends to come up with fresh ideas.",
                  },
                  {
                    id: "q2",
                    question:
                      "What do you do to figure out the best place to stay without spending too much?",
                    example:
                      "I read online reviews and compare prices to figure out the best hotel or hostel.",
                  },
                  {
                    id: "q3",
                    question:
                      "Can you go over a memorable trip you took and explain why it was special?",
                    example:
                      "Let me go over my trip to Rio - it was amazing because the beaches and people were great!",
                  },
                  {
                    id: "q4",
                    question:
                      "Have you ever run into someone you know while traveling? What happened?",
                    example:
                      "Yes, I ran into an old classmate at the airport in Lisbon!",
                  },
                  {
                    id: "q5",
                    question:
                      "What makes a destination turn out to be a great experience instead of a disappointing one?",
                    example:
                      "Friendly locals and good organization make a trip turn out great.",
                  },
                  {
                    id: "q6",
                    question:
                      "Would you prefer a hotel or a hostel? Why? Explain your daily priorities.",
                    example:
                      "I prefer hostels because they are affordable and I can meet new people.",
                  },
                ].map((q) => (
                  <div
                    key={q.id}
                    className="bg-white p-5 rounded-xl border-2 border-orange-200"
                  >
                    <p className="font-bold text-orange-800 text-lg mb-2">
                      💬 {q.question}
                    </p>
                    <textarea
                      value={speakingAnswers[q.id] || ""}
                      onChange={(e) =>
                        setSpeakingAnswers((prev) => ({
                          ...prev,
                          [q.id]: e.target.value,
                        }))
                      }
                      placeholder={`Example: ${q.example}`}
                      className="w-full p-3 border border-orange-300 rounded-lg text-base resize-none"
                      rows={3}
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      💡 Say your answer out loud to practice fluency!
                    </p>
                  </div>
                ))}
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
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-full text-lg shadow-md flex items-center gap-2 transition"
            >
              <Save size={20} /> Save All Answers
            </button>
            <button
              onClick={clearAllAnswers}
              className="bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-6 rounded-full text-sm shadow-md transition"
            >
              Clear All
            </button>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => router.push("/cursos/lesson59")}
              className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-6 sm:px-8 rounded-full shadow-md flex items-center gap-2 transition"
            >
              <ArrowLeft size={18} /> Previous Lesson
            </button>
            <button
              onClick={() => router.push("/ver-todas")}
              className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 sm:px-8 rounded-full shadow-md transition"
            >
              Ver Todas as Lições
            </button>
            <button
              onClick={() => router.push("/cursos/review10")}
              className="bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 px-6 sm:px-8 rounded-full shadow-md flex items-center gap-2 transition"
            >
              Next Lesson <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* ======================================== */}
      {/* GLOBAL FLOATING AUDIO PLAYER (FOLLOWS SCROLL) */}
      {/* ======================================== */}
      {showFloatingPlayer && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:w-[430px] z-50">
          <div className="bg-gray-900/95 backdrop-blur-md text-white rounded-2xl shadow-2xl border-2 border-teal-400 p-3.5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 min-w-0">
                <Headphones size={18} className="text-teal-400 flex-shrink-0" />
                <span className="text-sm font-bold truncate">
                  {TRACKS[activeTrack].title}
                </span>
              </div>
              <button
                onClick={() => setShowFloatingPlayer(false)}
                className="text-xs bg-white/10 hover:bg-white/20 px-2 py-1 rounded-md"
                title="Ocultar player flutuante"
              >
                Ocultar
              </button>
            </div>

            {/* Track switcher */}
            <div className="flex gap-1.5 mb-2.5">
              {(Object.keys(TRACKS) as TrackKey[]).map((key) => (
                <button
                  key={key}
                  onClick={() => switchTrack(key, true)}
                  className={`flex-1 text-[11px] font-semibold py-1 px-2 rounded-lg transition truncate ${
                    activeTrack === key
                      ? "bg-teal-500 text-white"
                      : "bg-white/10 text-gray-300 hover:bg-white/20"
                  }`}
                >
                  {key === "express"
                    ? "Express"
                    : key === "listen"
                    ? "Listen"
                    : "Tune In"}
                </button>
              ))}
            </div>

            {/* Progress */}
            <div
              className="w-full h-2 bg-white/20 rounded-full overflow-hidden cursor-pointer mb-2.5"
              onClick={(e) => handleProgressClick(e, e.currentTarget)}
            >
              <div
                className="h-full bg-teal-400 transition-all duration-150"
                style={{
                  width:
                    duration > 0 ? `${(currentTime / duration) * 100}%` : "0%",
                }}
              />
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => seekBy(-5)}
                  className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-bold flex items-center gap-1"
                  title="Voltar 5s"
                >
                  <RotateCcw size={14} /> -5s
                </button>

                <button
                  onClick={() => togglePlay()}
                  className="p-2.5 bg-teal-500 hover:bg-teal-400 text-white rounded-full transition"
                  title="Play / Pause"
                >
                  {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                </button>

                <button
                  onClick={() => seekBy(5)}
                  className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-bold flex items-center gap-1"
                  title="Avançar 5s"
                >
                  +5s <RotateCw size={14} />
                </button>
              </div>

              <span className="text-xs font-mono text-gray-300">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
          </div>
        </div>
      )}

      {!showFloatingPlayer && (
        <button
          onClick={() => setShowFloatingPlayer(true)}
          className="fixed bottom-4 right-4 z-50 bg-gray-900 text-white border-2 border-teal-400 px-4 py-2.5 rounded-full shadow-xl font-bold text-sm flex items-center gap-2 hover:bg-gray-800 transition"
        >
          <Headphones size={16} className="text-teal-400" />
          Mostrar Player
        </button>
      )}
    </div>
  );
}