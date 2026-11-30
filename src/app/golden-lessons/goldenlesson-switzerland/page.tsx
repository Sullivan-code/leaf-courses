"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Volume2, Eye, EyeOff, X, ChevronLeft, ChevronRight } from "lucide-react";

type SectionKey = 'rolePlays' | 'cafeShop' | 'askPhoto' | 'airport' | 'hotel' | 'wrapUp';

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

const speakEnglish = (text: string, rate = 0.85) => {
  if (!text || typeof window === 'undefined') return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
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
  const speak = () => speakEnglish(text, 0.85);

  return (
    <button
      onClick={speak}
      className={`inline-flex items-center gap-1 cursor-pointer hover:bg-red-100 px-1 rounded transition-colors group ${className}`}
      title="Click to hear American pronunciation"
    >
      {children || text}
      <Volume2 size={12} className="opacity-0 group-hover:opacity-100 transition-opacity text-red-500" />
    </button>
  );
};

const SpeakSentence = ({ text, children, className = "" }: SpeakTextProps) => {
  return (
    <button
      onClick={() => {
        const speechText = children && typeof children === 'string' ? children : text;
        speakEnglish(speechText, 0.8);
      }}
      className={`group cursor-pointer hover:bg-red-50 px-1 rounded transition-colors text-left w-full ${className}`}
    >
      {children || text}
      <Volume2 size={12} className="inline ml-1 opacity-0 group-hover:opacity-100 transition-opacity text-red-500" />
    </button>
  );
};

// ============================================
// DIALOGUE PLAYER (Autoplay de Conversas)
// ============================================
interface DialogueLine {
  speaker: string;
  text: string;
  pt: string;
}

function DialoguePlayer({ title, lines }: { title: string; lines: DialogueLine[] }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(-1);

  const playAll = async () => {
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      setCurrentIndex(-1);
      return;
    }

    setIsPlaying(true);
    window.speechSynthesis.cancel();

    for (let i = 0; i < lines.length; i++) {
      setCurrentIndex(i);
      await new Promise<void>((resolve) => {
        const utterance = new SpeechSynthesisUtterance(lines[i].text);
        utterance.lang = 'en-US';
        utterance.rate = 0.8;
        utterance.pitch = i % 2 === 0 ? 0.95 : 1.05; // Vozes ligeiramente diferentes
        utterance.onend = () => resolve();
        utterance.onerror = () => resolve();
        window.speechSynthesis.speak(utterance);
      });
      // Pequena pausa entre falas
      await new Promise(r => setTimeout(r, 400));
    }
    setIsPlaying(false);
    setCurrentIndex(-1);
  };

  return (
    <div className="bg-red-50 border border-red-200 rounded-2xl p-5 my-4">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-bold text-red-800 text-lg">🎭 {title}</h4>
        <button
          onClick={playAll}
          className={`px-4 py-2 rounded-full text-sm font-bold text-white transition ${
            isPlaying ? 'bg-gray-500 hover:bg-gray-600' : 'bg-red-600 hover:bg-red-700'
          }`}
        >
          {isPlaying ? '⏹ Parar' : '▶ Ouvir Conversa'}
        </button>
      </div>
      <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
        {lines.map((line, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-xl transition-all ${
              currentIndex === idx ? 'bg-red-200 scale-[1.02] shadow-md' : 'bg-white'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className={`font-bold text-sm ${idx % 2 === 0 ? 'text-red-700' : 'text-blue-700'}`}>
                {line.speaker}
              </span>
              <button
                onClick={() => speakEnglish(line.text, 0.8)}
                className="text-gray-400 hover:text-red-500"
              >
                <Volume2 size={14} />
              </button>
            </div>
            <p className="text-gray-800 font-medium">{line.text}</p>
            <p className="text-gray-500 text-sm">{line.pt}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================
// SUBSTITUTION EXERCISE COMPONENT (Mantido)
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
    <div className="bg-white p-4 rounded-lg border border-red-200">
      <div className="flex items-start justify-between mb-2">
        <p className="text-red-600 font-medium block">{exercise.original}</p>
        <button
          onClick={toggleVisibility}
          className="p-1 rounded hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700 ml-2 flex-shrink-0"
          title={showEnglish ? "Ocultar resposta em inglês" : "Mostrar resposta em inglês"}
        >
          {showEnglish ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {showEnglish && (
        <div className="mb-3 p-3 bg-red-50 rounded-md">
          <div className="flex flex-col gap-1">
            <div className="flex items-start gap-2">
              <span className="text-red-700 font-medium flex-shrink-0">🇺🇸</span>
              <SpeakSentence text={currentSentence} className="text-red-700 font-medium">
                {currentSentence}
              </SpeakSentence>
            </div>
            {currentPt && (
              <>
                <div className="border-t border-red-200 my-1"></div>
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
              speakEnglish(getOptionReplacement(option), 0.85);
            }}
            className={`px-3 py-1 rounded-md text-sm font-medium transition ${
              exercise.currentIndex === index
                ? 'bg-red-500 text-white'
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
// IMAGE LIGHTBOX / GALLERY
// ============================================
function ImageGallery({ images }: { images: { src: string; alt: string }[] }) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const openImage = (idx: number) => setSelectedIndex(idx);
  const closeImage = () => setSelectedIndex(null);

  const prevImage = () => setSelectedIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : images.length - 1));
  const nextImage = () => setSelectedIndex((prev) => (prev !== null && prev < images.length - 1 ? prev + 1 : 0));

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 my-6">
        {images.map((img, idx) => (
          <button
            key={idx}
            onClick={() => openImage(idx)}
            className="relative group overflow-hidden rounded-xl border-2 border-red-200 hover:border-red-400 transition shadow-sm hover:shadow-md"
          >
            <img
              src={img.src}
              alt={img.alt}
              className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition flex items-center justify-center">
              <span className="text-white opacity-0 group-hover:opacity-100 font-bold text-sm">🔍 Ver</span>
            </div>
          </button>
        ))}
      </div>

      {selectedIndex !== null && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={closeImage}>
          <button
            onClick={(e) => { e.stopPropagation(); closeImage(); }}
            className="absolute top-4 right-4 text-white bg-red-600 rounded-full p-2 hover:bg-red-700 z-10"
          >
            <X size={24} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); prevImage(); }}
            className="absolute left-4 text-white bg-red-600 rounded-full p-2 hover:bg-red-700 z-10"
          >
            <ChevronLeft size={24} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); nextImage(); }}
            className="absolute right-4 text-white bg-red-600 rounded-full p-2 hover:bg-red-700 z-10"
          >
            <ChevronRight size={24} />
          </button>
          <img
            src={images[selectedIndex].src}
            alt={images[selectedIndex].alt}
            className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}

// ============================================
// NOTE MODAL & PENCIL ICON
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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">
        <div className="bg-gradient-to-r from-red-500 to-red-700 text-white py-4 px-6">
          <h3 className="text-xl font-bold">📝 Anotações - {sectionTitle}</h3>
          <p className="text-sm text-red-100 mt-1">Escreva suas observações, dúvidas ou traduções</p>
        </div>
        <div className="p-6">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Escreva aqui suas anotações...\n- Traduções importantes\n- Dúvidas para o professor\n- Exemplos pessoais\n- Dicas de memorização"
            className="w-full h-64 p-4 border border-gray-300 rounded-xl focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-200 resize-none"
          />
        </div>
        <div className="flex justify-end gap-3 p-6 pt-0">
          <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">
            Cancelar
          </button>
          <button onClick={handleSave} className="px-6 py-2 bg-gradient-to-r from-red-500 to-red-700 text-white rounded-full hover:from-red-600 hover:to-red-800 transition-all duration-300">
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
      className="ml-3 text-gray-400 hover:text-red-500 transition-colors focus:outline-none"
      aria-label="Fazer anotações"
      title="Clique para fazer anotações"
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
      </svg>
    </button>
  );
}

const speakText = (text: string) => speakEnglish(text, 0.85);

// ============================================
// WRAP UP COMPONENT
// ============================================
function WrapUp() {
  return (
    <div className="w-full mx-auto border-2 border-red-800 rounded-lg overflow-hidden shadow-lg">
      <div className="flex items-center justify-between px-6 py-3 bg-white border-b-2 border-red-800">
        <h2 className="text-xl font-bold tracking-widest text-gray-900">WRAP UP!</h2>
        <div className="flex items-center gap-3 text-gray-600">
          <span className="cursor-pointer hover:text-gray-900">≡</span>
          <span className="cursor-pointer hover:text-gray-900">✕</span>
          <span className="cursor-pointer hover:text-gray-900">▶</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 text-sm">
        <div className="bg-red-900 text-white p-6 space-y-3">
          <p className="cursor-pointer hover:opacity-70" onClick={() => speakText('How much is it')}>
            • <strong className="text-red-300">How much</strong> is it?
          </p>
          <p className="cursor-pointer hover:opacity-70" onClick={() => speakText('I would like a coffee')}>
            • I <strong className="text-red-300">would like</strong> a coffee.
          </p>
          <p className="cursor-pointer hover:opacity-70" onClick={() => speakText('Can I have the bill please')}>
            • Can I have the <strong className="text-red-300">bill</strong>, please?
          </p>
          <p className="cursor-pointer hover:opacity-70 mt-4 pt-3 border-t border-red-700" onClick={() => speakText('Where is gate B12')}>
            • Where is <strong className="text-red-300">gate B12</strong>?
          </p>
        </div>

        <div className="bg-white p-6 flex flex-col items-center justify-center gap-3">
          <div className="bg-yellow-100 text-gray-800 px-5 py-3 rounded-xl shadow-md text-center w-full">
            <span className="font-bold text-red-700 cursor-pointer" onClick={() => speakText("I'm just looking, thank you")}>I'm just looking, thank you.</span>
            <p className="text-sm text-gray-500 mt-1">Estou só olhando, obrigada.</p>
          </div>
          <div className="bg-green-100 text-gray-800 px-5 py-3 rounded-xl shadow-md text-center w-full">
            <span className="font-bold text-green-700 cursor-pointer" onClick={() => speakText('Can you take a photo of us please')}>Can you take a photo of us, please?</span>
            <p className="text-sm text-gray-500 mt-1">Você pode tirar uma foto nossa, por favor?</p>
          </div>
          <div className="bg-red-100 text-gray-800 px-5 py-3 rounded-xl shadow-md text-center w-full">
            <span className="font-bold text-red-700 cursor-pointer" onClick={() => speakText('Here is my passport')}>Here is my passport.</span>
            <p className="text-sm text-gray-500 mt-1">Aqui está meu passaporte.</p>
          </div>
        </div>

        <div className="bg-red-900 text-white p-6 space-y-3">
          <p className="cursor-pointer hover:opacity-70" onClick={() => speakText('a cup of coffee')}>
            • a <strong className="text-red-300">cup of coffee</strong>
          </p>
          <p className="cursor-pointer hover:opacity-70" onClick={() => speakText('a bottle of water')}>
            • a <strong className="text-red-300">bottle of water</strong>
          </p>
          <p className="cursor-pointer hover:opacity-70" onClick={() => speakText('How much does this cost')}>
            • How much does this <strong className="text-red-300">cost</strong>?
          </p>
          <p className="cursor-pointer hover:opacity-70" onClick={() => speakText('Do you accept credit cards')}>
            • Do you accept <strong className="text-red-300">credit cards</strong>?
          </p>
        </div>

        <div className="bg-red-800 text-white p-6 space-y-3">
          <p className="cursor-pointer hover:opacity-70" onClick={() => speakText('Where is the bathroom')}>
            • Where is the <strong className="text-red-300">bathroom</strong>?
          </p>
          <p className="cursor-pointer hover:opacity-70" onClick={() => speakText('What time is boarding')}>
            • What time is <strong className="text-red-300">boarding</strong>?
          </p>
          <p className="cursor-pointer hover:opacity-70" onClick={() => speakText('I have a reservation')}>
            • I have a <strong className="text-red-300">reservation</strong>.
          </p>
          <p className="cursor-pointer hover:opacity-70" onClick={() => speakText('Can I pay by card')}>
            • Can I pay <strong className="text-red-300">by card</strong>?
          </p>
        </div>
      </div>

      <div className="bg-red-50 p-6 border-t-2 border-red-200">
        <h3 className="text-xl font-bold text-red-800 mb-4 text-center">Practice:</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-3 bg-white rounded-xl shadow-sm text-center">I would like <span className="text-red-600 font-bold">a coffee / a tea / a water</span>.</div>
          <div className="p-3 bg-white rounded-xl shadow-sm text-center">How much is <span className="text-red-600 font-bold">this / that / it</span>?</div>
          <div className="p-3 bg-white rounded-xl shadow-sm text-center">Can I have <span className="text-red-600 font-bold">the menu / the bill / a bag</span>?</div>
          <div className="p-3 bg-white rounded-xl shadow-sm text-center">Where is <span className="text-red-600 font-bold">the gate / the bathroom / the exit</span>?</div>
          <div className="p-3 bg-white rounded-xl shadow-sm text-center">Do you have <span className="text-red-600 font-bold">this in a different size / color</span>?</div>
          <div className="p-3 bg-white rounded-xl shadow-sm text-center">Can you take a photo <span className="text-red-600 font-bold">of me / of us / please</span>?</div>
          <div className="p-3 bg-white rounded-xl shadow-sm text-center">Here is my <span className="text-red-600 font-bold">passport / boarding pass / ticket</span>.</div>
          <div className="p-3 bg-white rounded-xl shadow-sm text-center">What time <span className="text-red-600 font-bold">does the store open / does the flight leave</span>?</div>
        </div>
      </div>
    </div>
  );
}

// ============================================
// MAIN COMPONENT – LESSON 36
// ============================================
export default function Lesson36TravelEnglish() {
  const router = useRouter();
  const [openDrills, setOpenDrills] = useState({
    rolePlays: false,
    cafeShop: false,
    askPhoto: false,
    airport: false,
    hotel: false,
    wrapUp: false,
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

  // ========== SWISS IMAGES (TODAS CLICÁVEIS) ==========
  const swissImages = [
    { src: "https://raw.githubusercontent.com/Sullivan-code/english-audios/main/Selfie%20na%20Rua%20Su%C3%AD%C3%A7a%20com%20Montanhas%20Neve%20(1).png", alt: "Selfie na rua suíça com montanhas nevadas" },
    { src: "https://raw.githubusercontent.com/Sullivan-code/english-audios/main/Vila%20Alpina%20%C3%A0%20Beira%20do%20Lago%20Su%C3%AD%C3%A7o.png", alt: "Vila alpina à beira do lago suíço" },
    { src: "https://raw.githubusercontent.com/Sullivan-code/english-audios/main/Vila%20Alpina%20Su%C3%AD%C3%A7a%20ao%20Entardecer%20Invernal.png", alt: "Vila alpina suíça ao entardecer invernal" },
    // Mais fotos da Suíça (Unsplash - licença livre)
    { src: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?w=600&q=80", alt: "Montanhas suíças e lago" },
    { src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80", alt: "Pico alpino suíço" },
    { src: "https://images.unsplash.com/photo-1527668752968-14dc70a27c95?w=600&q=80", alt: "Vila suíça tradicional" },
    { src: "https://images.unsplash.com/photo-1508672019048-805c876b67e2?w=600&q=80", alt: "Lago suíço com montanhas ao fundo" },
    { src: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=600&q=80", alt: "Estrada na Suíça com montanhas" },
  ];

  // ========== DIÁLOGOS LONGOS (AUTOPLAY) ==========
  const dialogueCafe: DialogueLine[] = [
    { speaker: "Atendente", text: "Good morning! Welcome to Alpine Coffee. What can I get for you today?", pt: "Bom dia! Bem-vindas ao Alpine Coffee. O que posso trazer para vocês hoje?" },
    { speaker: "Aluna", text: "Good morning! I would like a large cappuccino, please. And my friend would like a hot chocolate with whipped cream.", pt: "Bom dia! Eu gostaria de um cappuccino grande, por favor. E minha amiga gostaria de um chocolate quente com chantilly." },
    { speaker: "Atendente", text: "Sure! Would you like anything to eat? Our croissants are fresh out of the oven.", pt: "Claro! Gostariam de algo para comer? Nossos croissants acabaram de sair do forno." },
    { speaker: "Aluna", text: "Yes, please. Two croissants. How much is it in total?", pt: "Sim, por favor. Dois croissants. Quanto é no total?" },
    { speaker: "Atendente", text: "That's fourteen francs fifty, please. Will you pay by card or cash?", pt: "São quatorze francos e cinquenta, por favor. Vão pagar com cartão ou dinheiro?" },
    { speaker: "Aluna", text: "By card, please. Here you go. Thank you very much!", pt: "Com cartão, por favor. Aqui está. Muito obrigada!" },
  ];

  const dialogueShop: DialogueLine[] = [
    { speaker: "Vendedora", text: "Hello! Can I help you find something?", pt: "Olá! Posso ajudar a encontrar algo?" },
    { speaker: "Aluna", text: "Yes, please. I'm looking for a warm jacket. Do you have this one in a larger size?", pt: "Sim, por favor. Estou procurando uma jaqueta quente. Você tem esta aqui em um tamanho maior?" },
    { speaker: "Vendedora", text: "Let me check... Yes, we have it in medium and large. What color would you like?", pt: "Deixe-me verificar... Sim, temos em médio e grande. Qual cor você gostaria?" },
    { speaker: "Aluna", text: "The blue one, please. Can I try it on?", pt: "A azul, por favor. Posso experimentar?" },
    { speaker: "Vendedora", text: "Of course! The fitting room is right over there.", pt: "Claro! O provador fica ali." },
    { speaker: "Aluna", text: "It fits perfectly. I'll take it. How much does it cost?", pt: "Serve perfeitamente. Vou levar. Quanto custa?" },
    { speaker: "Vendedora", text: "It's eighty-nine francs. Do you need a bag?", pt: "São oitenta e nove francos. Precisa de um saco?" },
    { speaker: "Aluna", text: "No, thank you. I have my own bag. Thanks for your help!", pt: "Não, obrigada. Eu tenho minha própria sacola. Obrigada pela ajuda!" },
  ];

  const dialogueAirport: DialogueLine[] = [
    { speaker: "Funcionário", text: "Good afternoon. May I see your passport and boarding pass, please?", pt: "Boa tarde. Posso ver seu passaporte e cartão de embarque, por favor?" },
    { speaker: "Aluna", text: "Here you are. I'm flying to Zurich. Is the flight on time?", pt: "Aqui estão. Estou voando para Zurique. O voo está no horário?" },
    { speaker: "Funcionário", text: "Yes, it is on time. Boarding starts at three fifteen at gate B12. Please go through security first.", pt: "Sim, está no horário. O embarque começa às três e quinze no portão B12. Por favor, passe pela segurança primeiro." },
    { speaker: "Aluna", text: "Where is the security check?", pt: "Onde é a verificação de segurança?" },
    { speaker: "Funcionário", text: "Go straight and turn left after the coffee shop. You will see the sign.", pt: "Siga em frente e vire à esquerda depois da cafeteria. Você verá a placa." },
    { speaker: "Aluna", text: "Thank you. And where can I get a bottle of water after security?", pt: "Obrigada. E onde posso pegar uma garrafa de água depois da segurança?" },
    { speaker: "Funcionário", text: "There is a small shop near gate B. Have a nice flight!", pt: "Há uma pequena loja perto do portão B. Tenha um bom voo!" },
  ];

  const dialogueHotel: DialogueLine[] = [
    { speaker: "Recepcionista", text: "Good evening! Welcome to Hotel Edelweiss. Do you have a reservation?", pt: "Boa noite! Bem-vindas ao Hotel Edelweiss. Vocês têm reserva?" },
    { speaker: "Aluna", text: "Yes, we do. It's under the name Silva. A double room for three nights.", pt: "Sim, temos. Está no nome Silva. Um quarto duplo para três noites." },
    { speaker: "Recepcionista", text: "Perfect. May I see your passports, please? Here are your keys. Your room is on the third floor, room 305.", pt: "Perfeito. Posso ver seus passaportes, por favor? Aqui estão as chaves. Seu quarto é no terceiro andar, quarto 305." },
    { speaker: "Aluna", text: "Thank you. What time is breakfast?", pt: "Obrigada. Que horas é o café da manhã?" },
    { speaker: "Recepcionista", text: "Breakfast is from seven to ten in the restaurant on the ground floor. The Wi-Fi password is on your key card.", pt: "O café da manhã é das sete às dez no restaurante no térreo. A senha do Wi-Fi está no cartão da chave." },
    { speaker: "Aluna", text: "Great. One more thing: can you recommend a good restaurant nearby?", pt: "Ótimo. Mais uma coisa: você pode recomendar um bom restaurante aqui perto?" },
    { speaker: "Recepcionista", text: "Certainly! There is a lovely Swiss restaurant just around the corner. They serve excellent fondue.", pt: "Certamente! Há um adorável restaurante suíço logo ali na esquina. Eles servem uma fondue excelente." },
  ];

  const dialoguePhoto: DialogueLine[] = [
    { speaker: "Aluna", text: "Excuse me, sorry to bother you. Could you take a photo of us, please?", pt: "Com licença, desculpe incomodar. Você poderia tirar uma foto nossa, por favor?" },
    { speaker: "Turista", text: "Of course! No problem at all. Where would you like to stand?", pt: "Claro! Sem problema nenhum. Onde vocês gostariam de ficar?" },
    { speaker: "Aluna", text: "Right here, with the mountains in the background. Just press this button. Thank you so much!", pt: "Bem aqui, com as montanhas ao fundo. É só apertar este botão. Muito obrigada!" },
    { speaker: "Turista", text: "Okay, ready? One, two, three... cheese! Let me take one more, just in case.", pt: "Certo, prontas? Um, dois, três... dizam 'cheese'! Deixe-me tirar mais uma, só por precaução." },
    { speaker: "Aluna", text: "That's perfect. Thank you very much for your help! Have a great day!", pt: "Está perfeito. Muito obrigada pela ajuda! Tenha um ótimo dia!" },
  ];

  // ========== ROLE PLAYS SUBSTITUTION ==========
  const rolePlaysSubstitution: SubstitutionExercise[] = [
    {
      key: "role-1",
      original: "Olá! / Bom dia! / Boa tarde! (Entrando na loja)",
      options: [
        { label: "Olá", replacement: "Hello!", pt: "Olá!" },
        { label: "Bom dia", replacement: "Good morning!", pt: "Bom dia!" },
        { label: "Boa tarde", replacement: "Good afternoon!", pt: "Boa tarde!" },
      ],
      currentIndex: 0,
    },
    {
      key: "role-2",
      original: "Eu estou só olhando, obrigada. / obrigado",
      options: [
        { label: "obrigada", replacement: "I'm just looking, thank you.", pt: "Eu estou só olhando, obrigada." },
        { label: "obrigado", replacement: "I'm just looking, thanks.", pt: "Eu estou só olhando, obrigado." },
      ],
      currentIndex: 0,
    },
    {
      key: "role-3",
      original: "Quanto custa isto? / aquilo / este aqui",
      options: [
        { label: "isto", replacement: "How much is this?", pt: "Quanto custa isto?" },
        { label: "aquilo", replacement: "How much is that?", pt: "Quanto custa aquilo?" },
        { label: "este aqui", replacement: "How much is this one?", pt: "Quanto custa este aqui?" },
      ],
      currentIndex: 0,
    },
    {
      key: "role-4",
      original: "Vocês têm isto em um tamanho diferente? / outra cor",
      options: [
        { label: "tamanho", replacement: "Do you have this in a different size?", pt: "Vocês têm isto em um tamanho diferente?" },
        { label: "cor", replacement: "Do you have this in a different color?", pt: "Vocês têm isto em outra cor?" },
      ],
      currentIndex: 0,
    },
    {
      key: "role-5",
      original: "Eu gostaria de um café. / uma água / um chá",
      options: [
        { label: "café", replacement: "I would like a coffee.", pt: "Eu gostaria de um café." },
        { label: "água", replacement: "I would like a water.", pt: "Eu gostaria de uma água." },
        { label: "chá", replacement: "I would like a tea.", pt: "Eu gostaria de um chá." },
      ],
      currentIndex: 0,
    },
    {
      key: "role-6",
      original: "Você aceita cartão de crédito? / dinheiro",
      options: [
        { label: "cartão", replacement: "Do you accept credit cards?", pt: "Você aceita cartão de crédito?" },
        { label: "dinheiro", replacement: "Do you accept cash?", pt: "Você aceita dinheiro?" },
      ],
      currentIndex: 0,
    },
    {
      key: "role-7",
      original: "A conta, por favor. / O menu / Um saco",
      options: [
        { label: "conta", replacement: "The bill, please.", pt: "A conta, por favor." },
        { label: "menu", replacement: "The menu, please.", pt: "O menu, por favor." },
        { label: "saco", replacement: "A bag, please.", pt: "Um saco, por favor." },
      ],
      currentIndex: 0,
    },
    {
      key: "role-8",
      original: "Onde é o banheiro? / a saída / a entrada",
      options: [
        { label: "banheiro", replacement: "Where is the bathroom?", pt: "Onde é o banheiro?" },
        { label: "saída", replacement: "Where is the exit?", pt: "Onde é a saída?" },
        { label: "entrada", replacement: "Where is the entrance?", pt: "Onde é a entrada?" },
      ],
      currentIndex: 0,
    },
    {
      key: "role-9",
      original: "Eu tenho uma reserva. / uma pergunta",
      options: [
        { label: "reserva", replacement: "I have a reservation.", pt: "Eu tenho uma reserva." },
        { label: "pergunta", replacement: "I have a question.", pt: "Eu tenho uma pergunta." },
      ],
      currentIndex: 0,
    },
    {
      key: "role-10",
      original: "Você pode falar mais devagar, por favor? / repetir",
      options: [
        { label: "devagar", replacement: "Can you speak slower, please?", pt: "Você pode falar mais devagar, por favor?" },
        { label: "repetir", replacement: "Can you repeat that, please?", pt: "Você pode repetir isso, por favor?" },
      ],
      currentIndex: 0,
    }
  ];

  // ========== CAFÉ & LOJA SUBSTITUTION ==========
  const cafeShopSubstitution: SubstitutionExercise[] = [
    {
      key: "cafe-1",
      original: "Eu gostaria de um café com leite. / sem açúcar / com açúcar",
      options: [
        { label: "com leite", replacement: "I would like a coffee with milk.", pt: "Eu gostaria de um café com leite." },
        { label: "sem açúcar", replacement: "I would like a coffee without sugar.", pt: "Eu gostaria de um café sem açúcar." },
        { label: "com açúcar", replacement: "I would like a coffee with sugar.", pt: "Eu gostaria de um café com açúcar." },
      ],
      currentIndex: 0,
    },
    {
      key: "cafe-2",
      original: "Um copo de água, por favor. / Uma garrafa de água",
      options: [
        { label: "copo", replacement: "A glass of water, please.", pt: "Um copo de água, por favor." },
        { label: "garrafa", replacement: "A bottle of water, please.", pt: "Uma garrafa de água, por favor." },
      ],
      currentIndex: 0,
    },
    {
      key: "cafe-3",
      original: "Quanto custa? / Quanto é no total?",
      options: [
        { label: "custa", replacement: "How much does it cost?", pt: "Quanto custa?" },
        { label: "total", replacement: "How much is it in total?", pt: "Quanto é no total?" },
      ],
      currentIndex: 0,
    },
    {
      key: "cafe-4",
      original: "Posso pagar com cartão? / em dinheiro",
      options: [
        { label: "cartão", replacement: "Can I pay by card?", pt: "Posso pagar com cartão?" },
        { label: "dinheiro", replacement: "Can I pay in cash?", pt: "Posso pagar em dinheiro?" },
      ],
      currentIndex: 0,
    },
    {
      key: "cafe-5",
      original: "Eu vou querer isto. / aquilo / estes dois",
      options: [
        { label: "isto", replacement: "I'll take this.", pt: "Eu vou querer isto." },
        { label: "aquilo", replacement: "I'll take that.", pt: "Eu vou querer aquilo." },
        { label: "estes dois", replacement: "I'll take these two.", pt: "Eu vou querer estes dois." },
      ],
      currentIndex: 0,
    },
    {
      key: "cafe-6",
      original: "Tem algo mais barato? / maior / menor",
      options: [
        { label: "barato", replacement: "Do you have something cheaper?", pt: "Tem algo mais barato?" },
        { label: "maior", replacement: "Do you have something bigger?", pt: "Tem algo maior?" },
        { label: "menor", replacement: "Do you have something smaller?", pt: "Tem algo menor?" },
      ],
      currentIndex: 0,
    },
    {
      key: "cafe-7",
      original: "Onde fica a loja de lembranças? / o supermercado",
      options: [
        { label: "lembranças", replacement: "Where is the souvenir shop?", pt: "Onde fica a loja de lembranças?" },
        { label: "supermercado", replacement: "Where is the supermarket?", pt: "Onde fica o supermercado?" },
      ],
      currentIndex: 0,
    },
    {
      key: "cafe-8",
      original: "Que horas vocês abrem? / fecham",
      options: [
        { label: "abrem", replacement: "What time do you open?", pt: "Que horas vocês abrem?" },
        { label: "fecham", replacement: "What time do you close?", pt: "Que horas vocês fecham?" },
      ],
      currentIndex: 0,
    }
  ];

  // ========== ASK FOR A PHOTO SUBSTITUTION ==========
  const askPhotoSubstitution: SubstitutionExercise[] = [
    {
      key: "photo-1",
      original: "Com licença, você pode tirar uma foto nossa? / minha",
      options: [
        { label: "nossa", replacement: "Excuse me, can you take a photo of us?", pt: "Com licença, você pode tirar uma foto nossa?" },
        { label: "minha", replacement: "Excuse me, can you take a photo of me?", pt: "Com licença, você pode tirar uma foto minha?" },
      ],
      currentIndex: 0,
    },
    {
      key: "photo-2",
      original: "Por favor? / Por favor, senhor / Por favor, senhora",
      options: [
        { label: "Por favor", replacement: "Please?", pt: "Por favor?" },
        { label: "senhor", replacement: "Please, sir?", pt: "Por favor, senhor?" },
        { label: "senhora", replacement: "Please, ma'am?", pt: "Por favor, senhora?" },
      ],
      currentIndex: 0,
    },
    {
      key: "photo-3",
      original: "Aperte este botão. / Aperte aqui",
      options: [
        { label: "botão", replacement: "Press this button.", pt: "Aperte este botão." },
        { label: "aqui", replacement: "Press here.", pt: "Aperte aqui." },
      ],
      currentIndex: 0,
    },
    {
      key: "photo-4",
      original: "Obrigada! / Muito obrigada! / Obrigado!",
      options: [
        { label: "Obrigada", replacement: "Thank you!", pt: "Obrigada!" },
        { label: "Muito obrigada", replacement: "Thank you very much!", pt: "Muito obrigada!" },
        { label: "Obrigado", replacement: "Thanks!", pt: "Obrigado!" },
      ],
      currentIndex: 0,
    },
    {
      key: "photo-5",
      original: "Você pode tirar mais uma? / outra foto",
      options: [
        { label: "mais uma", replacement: "Can you take one more?", pt: "Você pode tirar mais uma?" },
        { label: "outra", replacement: "Can you take another photo?", pt: "Você pode tirar outra foto?" },
      ],
      currentIndex: 0,
    },
    {
      key: "photo-6",
      original: "Desculpe, eu não falo inglês muito bem. / muito bem",
      options: [
        { label: "não falo", replacement: "Sorry, I don't speak English very well.", pt: "Desculpe, eu não falo inglês muito bem." },
        { label: "falo", replacement: "Sorry, I speak English very well.", pt: "Desculpe, eu falo inglês muito bem." },
      ],
      currentIndex: 0,
    }
  ];

  // ========== AIRPORT SUBSTITUTION ==========
  const airportSubstitution: SubstitutionExercise[] = [
    {
      key: "air-1",
      original: "Aqui está meu passaporte. / bilhete / cartão de embarque",
      options: [
        { label: "passaporte", replacement: "Here is my passport.", pt: "Aqui está meu passaporte." },
        { label: "bilhete", replacement: "Here is my ticket.", pt: "Aqui está meu bilhete." },
        { label: "cartão de embarque", replacement: "Here is my boarding pass.", pt: "Aqui está meu cartão de embarque." },
      ],
      currentIndex: 0,
    },
    {
      key: "air-2",
      original: "Onde é o portão B12? / o check-in / a esteira de bagagem",
      options: [
        { label: "portão", replacement: "Where is gate B12?", pt: "Onde é o portão B12?" },
        { label: "check-in", replacement: "Where is the check-in?", pt: "Onde é o check-in?" },
        { label: "esteira", replacement: "Where is the baggage claim?", pt: "Onde é a esteira de bagagem?" },
      ],
      currentIndex: 0,
    },
    {
      key: "air-3",
      original: "Que horas é o embarque? / o voo / o desembarque",
      options: [
        { label: "embarque", replacement: "What time is boarding?", pt: "Que horas é o embarque?" },
        { label: "voo", replacement: "What time is the flight?", pt: "Que horas é o voo?" },
        { label: "desembarque", replacement: "What time is arrival?", pt: "Que horas é o desembarque?" },
      ],
      currentIndex: 0,
    },
    {
      key: "air-4",
      original: "Eu tenho uma mala. / duas malas / uma bagagem de mão",
      options: [
        { label: "uma mala", replacement: "I have one suitcase.", pt: "Eu tenho uma mala." },
        { label: "duas malas", replacement: "I have two suitcases.", pt: "Eu tenho duas malas." },
        { label: "bagagem de mão", replacement: "I have one carry-on bag.", pt: "Eu tenho uma bagagem de mão." },
      ],
      currentIndex: 0,
    },
    {
      key: "air-5",
      original: "Meu voo está atrasado. / cancelado / no horário",
      options: [
        { label: "atrasado", replacement: "My flight is delayed.", pt: "Meu voo está atrasado." },
        { label: "cancelado", replacement: "My flight is canceled.", pt: "Meu voo está cancelado." },
        { label: "no horário", replacement: "My flight is on time.", pt: "Meu voo está no horário." },
      ],
      currentIndex: 0,
    },
    {
      key: "air-6",
      original: "Onde posso pegar um táxi? / um ônibus / um trem",
      options: [
        { label: "táxi", replacement: "Where can I get a taxi?", pt: "Onde posso pegar um táxi?" },
        { label: "ônibus", replacement: "Where can I get a bus?", pt: "Onde posso pegar um ônibus?" },
        { label: "trem", replacement: "Where can I get a train?", pt: "Onde posso pegar um trem?" },
      ],
      currentIndex: 0,
    },
    {
      key: "air-7",
      original: "Eu preciso de ajuda. / de um médico / de informação",
      options: [
        { label: "ajuda", replacement: "I need help.", pt: "Eu preciso de ajuda." },
        { label: "médico", replacement: "I need a doctor.", pt: "Eu preciso de um médico." },
        { label: "informação", replacement: "I need information.", pt: "Eu preciso de informação." },
      ],
      currentIndex: 0,
    },
    {
      key: "air-8",
      original: "Eu estou procurando meu hotel. / meu grupo / minha amiga",
      options: [
        { label: "hotel", replacement: "I'm looking for my hotel.", pt: "Eu estou procurando meu hotel." },
        { label: "grupo", replacement: "I'm looking for my group.", pt: "Eu estou procurando meu grupo." },
        { label: "amiga", replacement: "I'm looking for my friend.", pt: "Eu estou procurando minha amiga." },
      ],
      currentIndex: 0,
    },
    {
      key: "air-9",
      original: "Você fala português? / espanhol / inglês",
      options: [
        { label: "português", replacement: "Do you speak Portuguese?", pt: "Você fala português?" },
        { label: "espanhol", replacement: "Do you speak Spanish?", pt: "Você fala espanhol?" },
        { label: "inglês", replacement: "Do you speak English?", pt: "Você fala inglês?" },
      ],
      currentIndex: 0,
    }
  ];

  // ========== HOTEL SUBSTITUTION ==========
  const hotelSubstitution: SubstitutionExercise[] = [
    {
      key: "hotel-1",
      original: "Eu tenho uma reserva. / nós temos uma reserva",
      options: [
        { label: "eu", replacement: "I have a reservation.", pt: "Eu tenho uma reserva." },
        { label: "nós", replacement: "We have a reservation.", pt: "Nós temos uma reserva." },
      ],
      currentIndex: 0,
    },
    {
      key: "hotel-2",
      original: "Um quarto duplo, por favor. / um quarto single / uma suíte",
      options: [
        { label: "duplo", replacement: "A double room, please.", pt: "Um quarto duplo, por favor." },
        { label: "single", replacement: "A single room, please.", pt: "Um quarto single, por favor." },
        { label: "suíte", replacement: "A suite, please.", pt: "Uma suíte, por favor." },
      ],
      currentIndex: 0,
    },
    {
      key: "hotel-3",
      original: "Que horas é o café da manhã? / o check-out",
      options: [
        { label: "café da manhã", replacement: "What time is breakfast?", pt: "Que horas é o café da manhã?" },
        { label: "check-out", replacement: "What time is check-out?", pt: "Que horas é o check-out?" },
      ],
      currentIndex: 0,
    },
    {
      key: "hotel-4",
      original: "A senha do Wi-Fi, por favor. / A chave do quarto",
      options: [
        { label: "Wi-Fi", replacement: "The Wi-Fi password, please.", pt: "A senha do Wi-Fi, por favor." },
        { label: "chave", replacement: "The room key, please.", pt: "A chave do quarto, por favor." },
      ],
      currentIndex: 0,
    },
    {
      key: "hotel-5",
      original: "Você pode recomendar um restaurante? / um passeio",
      options: [
        { label: "restaurante", replacement: "Can you recommend a restaurant?", pt: "Você pode recomendar um restaurante?" },
        { label: "passeio", replacement: "Can you recommend a tour?", pt: "Você pode recomendar um passeio?" },
      ],
      currentIndex: 0,
    },
    {
      key: "hotel-6",
      original: "O quarto está frio. / quente / barulhento",
      options: [
        { label: "frio", replacement: "The room is cold.", pt: "O quarto está frio." },
        { label: "quente", replacement: "The room is hot.", pt: "O quarto está quente." },
        { label: "barulhento", replacement: "The room is noisy.", pt: "O quarto está barulhento." },
      ],
      currentIndex: 0,
    },
  ];

  return (
    <div
      className="min-h-screen rounded-2xl py-16 px-6 bg-fixed"
      style={{
        backgroundImage: `url("/images/l7-bgg.jpg")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="max-w-5xl mx-auto bg-[#fff5f5] bg-opacity-95 rounded-[40px] p-10 shadow-lg">

        {/* Título centralizado com imagem abaixo */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-red-800 mb-6">
            Lesson 36 - Travel English 🧳
          </h1>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto mb-8">
            Aprenda inglês para viagens: lojas, cafés, fotos, aeroporto e hotel. Ouça conversas completas e pratique! ✈️☕🛍️
          </p>
          <div className="w-64 h-64 mx-auto cursor-pointer" onClick={() => window.open(swissImages[0].src, '_blank')}>
            <img
              src={swissImages[0].src}
              alt={swissImages[0].alt}
              className="w-full h-full object-cover rounded-2xl shadow-md border-4 border-red-300 hover:border-red-500 transition"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>

        {/* GALERIA DE FOTOS DA SUÍÇA (TODAS CLICÁVEIS) */}
        <div className="bg-white border-2 border-red-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-red-500 to-red-700 text-white py-4 px-8">
            <h2 className="text-2xl font-bold">📸 SWITZERLAND GALLERY</h2>
            <p className="text-sm text-red-100 mt-1">Clique nas fotos para ampliar</p>
          </div>
          <div className="p-6">
            <ImageGallery images={swissImages} />
          </div>
        </div>

        {/* Seção 1 - Role Plays com Diálogos */}
        <div className="bg-white border-2 border-red-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-red-500 to-red-700 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🎭 ROLE PLAYS</h2>
              <PencilIcon onClick={() => openNoteModal('Role Plays')} />
            </div>
            <button
              onClick={() => toggleDrill('rolePlays')}
              className="inline-block rounded-full bg-gradient-to-r from-red-500 to-red-700 text-white px-8 py-3 text-sm transition-all duration-300 hover:from-red-600 hover:to-red-800 active:animate-glow"
            >
              {openDrills.rolePlays ? 'Hide Exercise' : 'Show Exercise'}
            </button>
          </div>

          <div className="p-8">
            <p className="text-md text-gray-600 mb-4 italic">Practice common travel situations with these substitution drills and listen to full conversations</p>

            {openDrills.rolePlays && (
              <div className="mt-4 bg-red-50 rounded-2xl p-6 space-y-4 animate-fadeIn">
                {rolePlaysSubstitution.map((ex) => (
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

        {/* Seção 2 - Café & Shop com Diálogos */}
        <div className="bg-white border-2 border-red-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-red-500 to-red-700 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">☕ CAFÉ & SHOP</h2>
              <PencilIcon onClick={() => openNoteModal('Café & Shop')} />
            </div>
            <button
              onClick={() => toggleDrill('cafeShop')}
              className="inline-block rounded-full bg-gradient-to-r from-red-500 to-red-700 text-white px-8 py-3 text-sm transition-all duration-300 hover:from-red-600 hover:to-red-800 active:animate-glow"
            >
              {openDrills.cafeShop ? 'Hide Exercise' : 'Show Exercise'}
            </button>
          </div>

          <div className="p-8">
            <p className="text-md text-gray-600 mb-4 italic">Order coffee, ask prices, pay and shop with confidence</p>

            <DialoguePlayer title="At the Café" lines={dialogueCafe} />
            <DialoguePlayer title="At the Clothing Store" lines={dialogueShop} />

            <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <li><button onClick={() => speakText('a cup of coffee')} className="text-red-600 font-bold cursor-pointer hover:text-red-800">a cup of coffee</button> = um copo de café</li>
              <li><button onClick={() => speakText('a bottle of water')} className="text-red-600 font-bold cursor-pointer hover:text-red-800">a bottle of water</button> = uma garrafa de água</li>
              <li><button onClick={() => speakText('How much is it?')} className="text-red-600 font-bold cursor-pointer hover:text-red-800">How much is it?</button> = Quanto custa?</li>
              <li><button onClick={() => speakText('credit card')} className="text-red-600 font-bold cursor-pointer hover:text-red-800">credit card</button> = cartão de crédito</li>
              <li><button onClick={() => speakText('cash')} className="text-red-600 font-bold cursor-pointer hover:text-red-800">cash</button> = dinheiro (espécie)</li>
              <li><button onClick={() => speakText('the bill')} className="text-red-600 font-bold cursor-pointer hover:text-red-800">the bill</button> = a conta</li>
              <li><button onClick={() => speakText('souvenir shop')} className="text-red-600 font-bold cursor-pointer hover:text-red-800">souvenir shop</button> = loja de lembranças</li>
              <li><button onClick={() => speakText('cheaper')} className="text-red-600 font-bold cursor-pointer hover:text-red-800">cheaper</button> = mais barato</li>
            </ul>

            {openDrills.cafeShop && (
              <div className="mt-4 bg-red-50 rounded-2xl p-6 space-y-4 animate-fadeIn">
                {cafeShopSubstitution.map((ex) => (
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

        {/* Seção 3 - Ask for a Photo com Diálogo */}
        <div className="bg-white border-2 border-red-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-red-500 to-red-700 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">📸 ASK FOR A PHOTO</h2>
              <PencilIcon onClick={() => openNoteModal('Ask for a Photo')} />
            </div>
            <button
              onClick={() => toggleDrill('askPhoto')}
              className="inline-block rounded-full bg-gradient-to-r from-red-500 to-red-700 text-white px-8 py-3 text-sm transition-all duration-300 hover:from-red-600 hover:to-red-800 active:animate-glow"
            >
              {openDrills.askPhoto ? 'Hide Exercise' : 'Show Exercise'}
            </button>
          </div>

          <div className="p-8">
            <p className="text-md text-gray-600 mb-4 italic">Learn how to ask strangers to take photos of you while traveling</p>

            <DialoguePlayer title="Asking for a Photo" lines={dialoguePhoto} />

            <div className="bg-red-50 p-4 rounded-[20px] text-gray-800 space-y-4 mb-6">
              <p>
                <button
                  onClick={() => speakText('Excuse me, can you take a photo of us please')}
                  className="text-red-600 font-bold cursor-pointer hover:text-red-800 transition-colors"
                >
                  Excuse me, can you take a photo of us, please?
                </button>
                <br />
                <span className="text-sm text-gray-500">Com licença, você pode tirar uma foto nossa, por favor?</span>
              </p>
              <p>
                <button
                  onClick={() => speakText('Press this button')}
                  className="text-red-600 font-bold cursor-pointer hover:text-red-800 transition-colors"
                >
                  Press this button.
                </button>
                <br />
                <span className="text-sm text-gray-500">Aperte este botão.</span>
              </p>
            </div>

            {openDrills.askPhoto && (
              <div className="mt-4 bg-red-50 rounded-2xl p-6 space-y-4 animate-fadeIn">
                {askPhotoSubstitution.map((ex) => (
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

        {/* Seção 4 - Airport com Diálogo */}
        <div className="bg-white border-2 border-red-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-red-500 to-red-700 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">✈️ AIRPORT</h2>
              <PencilIcon onClick={() => openNoteModal('Airport')} />
            </div>
            <button
              onClick={() => toggleDrill('airport')}
              className="inline-block rounded-full bg-gradient-to-r from-red-500 to-red-700 text-white px-8 py-3 text-sm transition-all duration-300 hover:from-red-600 hover:to-red-800 active:animate-glow"
            >
              {openDrills.airport ? 'Hide Exercise' : 'Show Exercise'}
            </button>
          </div>

          <div className="p-8">
            <p className="text-md text-gray-600 mb-4 italic">Essential airport vocabulary and phrases</p>

            <DialoguePlayer title="At the Airport Check-in" lines={dialogueAirport} />

            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div className="bg-red-50 p-4 rounded-[20px] border border-red-200">
                <h3 className="text-lg font-bold text-red-700 mb-3">✈️ At the Airport</h3>
                <ul className="space-y-2 text-gray-700">
                  <li><button onClick={() => speakText('passport')} className="text-red-600 cursor-pointer hover:text-red-800">passport</button> = passaporte</li>
                  <li><button onClick={() => speakText('boarding pass')} className="text-red-600 cursor-pointer hover:text-red-800">boarding pass</button> = cartão de embarque</li>
                  <li><button onClick={() => speakText('suitcase')} className="text-red-600 cursor-pointer hover:text-red-800">suitcase</button> = mala</li>
                  <li><button onClick={() => speakText('gate')} className="text-red-600 cursor-pointer hover:text-red-800">gate</button> = portão</li>
                  <li><button onClick={() => speakText('check-in')} className="text-red-600 cursor-pointer hover:text-red-800">check-in</button> = check-in</li>
                  <li><button onClick={() => speakText('baggage claim')} className="text-red-600 cursor-pointer hover:text-red-800">baggage claim</button> = esteira de bagagem</li>
                  <li><button onClick={() => speakText('delayed')} className="text-red-600 cursor-pointer hover:text-red-800">delayed</button> = atrasado</li>
                  <li><button onClick={() => speakText('canceled')} className="text-red-600 cursor-pointer hover:text-red-800">canceled</button> = cancelado</li>
                  <li><button onClick={() => speakText('on time')} className="text-red-600 cursor-pointer hover:text-red-800">on time</button> = no horário</li>
                </ul>
              </div>
              <div className="bg-white rounded-2xl p-4 shadow-md flex items-center justify-center cursor-pointer" onClick={() => window.open(swissImages[1].src, '_blank')}>
                <img
                  src={swissImages[1].src}
                  alt={swissImages[1].alt}
                  className="w-full h-64 object-cover rounded-xl border-2 border-red-200 hover:border-red-400 transition"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>

            {openDrills.airport && (
              <div className="mt-4 bg-red-50 rounded-2xl p-6 space-y-4 animate-fadeIn">
                {airportSubstitution.map((ex) => (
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

        {/* Seção 5 - Hotel com Diálogo */}
        <div className="bg-white border-2 border-red-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-red-500 to-red-700 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🏨 HOTEL</h2>
              <PencilIcon onClick={() => openNoteModal('Hotel')} />
            </div>
            <button
              onClick={() => toggleDrill('hotel')}
              className="inline-block rounded-full bg-gradient-to-r from-red-500 to-red-700 text-white px-8 py-3 text-sm transition-all duration-300 hover:from-red-600 hover:to-red-800 active:animate-glow"
            >
              {openDrills.hotel ? 'Hide Exercise' : 'Show Exercise'}
            </button>
          </div>

          <div className="p-8">
            <p className="text-md text-gray-600 mb-4 italic">Check in, ask questions, and enjoy your stay</p>

            <DialoguePlayer title="Hotel Check-in" lines={dialogueHotel} />

            {openDrills.hotel && (
              <div className="mt-4 bg-red-50 rounded-2xl p-6 space-y-4 animate-fadeIn">
                {hotelSubstitution.map((ex) => (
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

        {/* Seção 6 - WRAP UP */}
        <div className="bg-white border-2 border-red-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-red-500 to-red-700 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 WRAP UP</h2>
              <PencilIcon onClick={() => openNoteModal('Wrap Up')} />
            </div>
            <button
              onClick={() => toggleDrill('wrapUp')}
              className="inline-block rounded-full bg-gradient-to-r from-red-500 to-red-700 text-white px-8 py-3 text-sm transition-all duration-300 hover:from-red-600 hover:to-red-800 active:animate-glow"
            >
              {openDrills.wrapUp ? 'Hide Practice' : 'Show Practice'}
            </button>
          </div>

          <div className="p-6">
            <WrapUp />
          </div>
        </div>

        <div className="bg-gradient-to-r from-red-50 to-red-100 border-2 border-red-300 rounded-[30px] p-6 mb-10">
          <h3 className="text-2xl font-bold text-red-800 mb-4">✓ LEARNING OBJECTIVES</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex items-center"><span className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center mr-2">✓</span><span className="text-gray-800">Pedir café e comida em inglês</span></div>
            <div className="flex items-center"><span className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center mr-2">✓</span><span className="text-gray-800">Comprar em lojas e perguntar preços</span></div>
            <div className="flex items-center"><span className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center mr-2">✓</span><span className="text-gray-800">Pedir para alguém tirar uma foto</span></div>
            <div className="flex items-center"><span className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center mr-2">✓</span><span className="text-gray-800">Vocabulário essencial de aeroporto</span></div>
            <div className="flex items-center"><span className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center mr-2">✓</span><span className="text-gray-800">Fazer check-in em hotel e pedir informações</span></div>
            <div className="flex items-center"><span className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center mr-2">✓</span><span className="text-gray-800">Ouvir e praticar diálogos completos</span></div>
            <div className="flex items-center"><span className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center mr-2">✓</span><span className="text-gray-800">Usar "I would like" e "Can I have"</span></div>
            <div className="flex items-center"><span className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center mr-2">✓</span><span className="text-gray-800">Sobreviver em situações de viagem!</span></div>
          </div>
        </div>

        <div className="flex justify-center gap-4 mt-8">
          <button
            onClick={() => router.push("/cursos/lesson35")}
            className="inline-block rounded-full bg-gradient-to-r from-gray-500 to-gray-600 text-white px-8 py-3 text-lg transition-all duration-300 hover:from-gray-600 hover:to-gray-800 active:animate-glow"
          >
            &larr; Previous Lesson
          </button>
          <button
            onClick={() => router.push("/cursos/lesson37")}
            className="inline-block rounded-full bg-gradient-to-r from-red-500 to-red-700 text-white px-8 py-3 text-lg transition-all duration-300 hover:from-red-600 hover:to-red-800 active:animate-glow"
          >
            Next Lesson &rarr;
          </button>
        </div>
      </div>

      <NoteModal
        isOpen={noteModal.isOpen}
        onClose={() => setNoteModal(prev => ({ ...prev, isOpen: false }))}
        sectionTitle={noteModal.sectionTitle}
        initialNote={noteModal.noteContent}
        onSave={saveNote}
      />

      <style jsx>{`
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

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }

        @keyframes glow {
          0% {
            box-shadow: 0 0 5px rgba(239,68,68,0.5);
          }
          50% {
            box-shadow: 0 0 20px rgba(185,28,28,0.8);
          }
          100% {
            box-shadow: 0 0 5px rgba(239,68,68,0.5);
          }
        }

        .active\\:animate-glow:active {
          animation: glow 0.5s ease-out;
        }
      `}</style>
    </div>
  );
}