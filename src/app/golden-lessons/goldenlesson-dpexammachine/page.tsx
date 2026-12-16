"use client";

import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import { Volume2 } from "lucide-react";

// ============================================
// TYPES (MODULE SCOPE — FIXES "not a module" ERROR)
// ============================================

interface SpeakTextProps {
  text: string;
  children?: ReactNode;
  className?: string;
}

interface QuestionOption {
  letter: string;
  text: string;
  textPt?: string;
}

interface Question {
  id: number | string;
  question: string;
  questionPt: string;
  answer: string;
  answerPt?: string;
  correctOption: string;
  options?: QuestionOption[];
}

// ============================================
// SPEECH SYSTEM
// ============================================

const SpeakText = ({ text, children, className = "" }: SpeakTextProps) => {
  const speak = () => {
    if (!text || typeof window === "undefined") return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 0.9;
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
    if (americanFemaleVoices.length > 0) {
      utterance.voice = americanFemaleVoices[0];
    }
    window.speechSynthesis.speak(utterance);
  };

  return (
    <button
      onClick={speak}
      className={`inline-flex items-center gap-1 cursor-pointer hover:bg-yellow-100 px-1 rounded transition-colors group ${className}`}
      title="Click to hear American pronunciation"
    >
      {children || text}
      <Volume2
        size={12}
        className="opacity-0 group-hover:opacity-100 transition-opacity text-blue-500"
      />
    </button>
  );
};

const SpeakSentence = ({ text, children, className = "" }: SpeakTextProps) => {
  return (
    <button
      onClick={() => {
        const speechText = children && typeof children === "string" ? children : text;
        if (speechText && typeof window !== "undefined") {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(speechText);
          utterance.lang = "en-US";
          utterance.rate = 0.85;
          utterance.pitch = 1.0;
          const voices = window.speechSynthesis.getVoices();
          const americanFemaleVoices = voices.filter(
            (voice) =>
              (voice.lang === "en-US" || voice.lang.startsWith("en-US")) &&
              (voice.name.toLowerCase().includes("samantha") ||
                voice.name.toLowerCase().includes("google us english") ||
                voice.name === "Google US English")
          );
          if (americanFemaleVoices.length > 0) {
            utterance.voice = americanFemaleVoices[0];
          }
          window.speechSynthesis.speak(utterance);
        }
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
  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      style={{ animation: "fadeIn 0.3s ease-out" }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">
        <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white py-4 px-6">
          <h3 className="text-xl font-bold">📝 Anotações - {sectionTitle}</h3>
          <p className="text-sm text-orange-100 mt-1">
            Escreva suas observações, dúvidas ou traduções
          </p>
        </div>
        <div className="p-6">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Escreva aqui suas anotações..."
            className="w-full h-64 p-4 border border-gray-300 rounded-xl focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200 resize-none"
          />
        </div>
        <div className="flex justify-end gap-3 p-6 pt-0">
          <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">
            Cancelar
          </button>
          <button
            onClick={() => {
              onSave(note);
              onClose();
            }}
            className="px-6 py-2 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-full hover:from-red-600 hover:to-red-800 transition-all duration-300"
          >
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
      className="ml-3 text-gray-400 hover:text-white transition-colors focus:outline-none"
      aria-label="Fazer anotações"
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
      </svg>
    </button>
  );
}

// ============================================
// QUESTION ITEM (MODULE SCOPE — FIXES ERROR)
// ============================================

function QuestionItem({ q, index }: { q: Question; index: number }) {
  const [showOptions, setShowOptions] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [typedAnswer, setTypedAnswer] = useState("");
  const [showCorrect, setShowCorrect] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);

  const correctLetter = q.correctOption;
  const correctText = q.answer;

  const handleOptionClick = (letter: string) => {
    setSelectedOption(letter);
    setTypedAnswer("");
  };

  const handleTypedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTypedAnswer(e.target.value);
    setSelectedOption(null);
  };

  const handleCheck = () => {
    setShowCorrect(true);
  };

  const handleClear = () => {
    setSelectedOption(null);
    setTypedAnswer("");
    setShowCorrect(false);
  };

  const isCorrect =
    (selectedOption !== null && selectedOption === correctLetter) ||
    typedAnswer.trim().toUpperCase() === correctLetter;

  return (
    <div className="bg-gray-50 rounded-xl p-5 border border-gray-200 hover:border-orange-300 transition-colors">
      <div className="flex items-start gap-2">
        <span className="text-orange-600 font-bold text-sm min-w-[30px]">Q{index + 1}.</span>
        <div className="flex-1">
          <SpeakSentence
            text={q.question}
            className="text-gray-800 font-medium cursor-pointer block hover:text-orange-700"
          >
            {q.question}
          </SpeakSentence>

          {showTranslation && q.questionPt && (
            <p className="text-gray-500 text-sm mt-0.5">{q.questionPt}</p>
          )}

          <div className="flex flex-wrap items-center gap-2 mt-3">
            <button
              onClick={() => setShowOptions(!showOptions)}
              className="text-sm bg-orange-100 hover:bg-orange-200 text-orange-700 px-4 py-1 rounded-full transition-colors"
            >
              {showOptions ? "Ocultar opções" : "Mostrar opções"}
            </button>
            <button
              onClick={() => setShowTranslation(!showTranslation)}
              className={`text-sm px-4 py-1 rounded-full transition-colors ${
                showTranslation
                  ? "bg-purple-200 hover:bg-purple-300 text-purple-800"
                  : "bg-green-100 hover:bg-green-200 text-green-700"
              }`}
            >
              {showTranslation ? "Ocultar tradução" : "Mostrar tradução"}
            </button>
          </div>

          {showOptions && q.options && (
            <div className="mt-3 space-y-2">
              {q.options.map((opt) => (
                <div
                  key={opt.letter}
                  onClick={() => handleOptionClick(opt.letter)}
                  className={`flex items-start gap-2 text-sm p-2 rounded-lg cursor-pointer transition-colors ${
                    selectedOption === opt.letter
                      ? "bg-orange-100 border-orange-400 border"
                      : "hover:bg-gray-100 border border-transparent"
                  } ${
                    showCorrect && opt.letter === correctLetter
                      ? "bg-green-100 border-green-400 border"
                      : ""
                  }`}
                >
                  <span className="font-bold text-gray-600 min-w-[20px]">{opt.letter}.</span>
                  <div>
                    <SpeakText
                      text={opt.text}
                      className="text-gray-700 cursor-pointer hover:text-orange-600"
                    >
                      {opt.text}
                    </SpeakText>
                    {showTranslation && opt.textPt && (
                      <span className="text-gray-400 text-xs ml-2">({opt.textPt})</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-3 flex items-center gap-2">
            <input
              type="text"
              value={typedAnswer}
              onChange={handleTypedChange}
              placeholder="Digite sua resposta (A, B, C, D)..."
              className="border border-gray-300 rounded-lg px-3 py-1 text-sm w-48 focus:border-orange-500 focus:outline-none"
            />
            <button
              onClick={handleCheck}
              className="text-sm bg-green-500 hover:bg-green-600 text-white px-4 py-1 rounded-full transition-colors"
            >
              Verificar
            </button>
            <button
              onClick={handleClear}
              className="text-sm bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-1 rounded-full transition-colors"
            >
              Limpar
            </button>
          </div>

          {showCorrect && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <div className="flex items-start gap-2">
                <span className="text-green-600 font-bold text-sm">✓</span>
                <div>
                  <SpeakSentence
                    text={correctText}
                    className="text-green-700 font-medium cursor-pointer hover:text-green-900"
                  >
                    {correctText}
                  </SpeakSentence>
                  {showTranslation && q.answerPt && (
                    <p className="text-gray-500 text-sm">{q.answerPt}</p>
                  )}
                  {selectedOption || typedAnswer ? (
                    <p className={`text-sm font-medium ${isCorrect ? "text-green-600" : "text-red-500"}`}>
                      {isCorrect ? "✅ Correta!" : "❌ Incorreta. Tente novamente."}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================
// DATA
// ============================================

const definitions = [
  {
    term: "Two-Stroke Engine",
    english:
      "A diesel engine in which the complete cycle (suction, compression, power and exhaust) is completed in two strokes of the piston, i.e. one revolution of the crankshaft. It is the most common type of main propulsion engine on large ships.",
    portuguese:
      "Um motor diesel no qual o ciclo completo (admissão, compressão, explosão e escape) é concluído em dois cursos do pistão, ou seja, uma rotação do virabrequim. É o tipo mais comum de motor de propulsão principal em grandes navios.",
  },
  {
    term: "Four-Stroke Engine",
    english:
      "A diesel engine in which the complete cycle is completed in four strokes of the piston (suction, compression, power and exhaust), requiring two revolutions of the crankshaft. Commonly used for auxiliary engines and generators.",
    portuguese:
      "Um motor diesel no qual o ciclo completo é concluído em quatro cursos do pistão (admissão, compressão, explosão e escape), exigindo duas rotações do virabrequim. Comumente usado para motores auxiliares e geradores.",
  },
  {
    term: "Compression Ratio",
    english:
      "The ratio of the total cylinder volume (when the piston is at bottom dead center) to the clearance volume (when the piston is at top dead center). It determines the compression pressure and thermal efficiency of the engine.",
    portuguese:
      "A razão entre o volume total do cilindro (quando o pistão está no ponto morto inferior) e o volume da câmara de compressão (quando o pistão está no ponto morto superior). Determina a pressão de compressão e a eficiência térmica do motor.",
  },
  {
    term: "Turbocharger",
    english:
      "A device driven by exhaust gas energy that compresses the scavenge air before it enters the cylinder, increasing the mass of air and therefore the power output and efficiency of the engine.",
    portuguese:
      "Um dispositivo acionado pela energia dos gases de escape que comprime o ar de varredura antes de entrar no cilindro, aumentando a massa de ar e, portanto, a potência e a eficiência do motor.",
  },
  {
    term: "Scavenging",
    english:
      "The process of removing the burnt exhaust gases from the cylinder and filling it with fresh air. In two-stroke engines it is carried out by the scavenge air supplied by the turbocharger or scavenge pump.",
    portuguese:
      "O processo de remover os gases de escape queimados do cilindro e enchê-lo com ar fresco. Em motores de dois tempos, é realizado pelo ar de varredura fornecido pelo turboalimentador ou pela bomba de varredura.",
  },
  {
    term: "Fuel Injection",
    english:
      "The process of delivering atomised fuel into the combustion chamber at the correct timing and pressure. Proper atomisation is essential for complete and efficient combustion.",
    portuguese:
      "O processo de entregar combustível atomizado na câmara de combustão no momento e na pressão corretos. A atomização adequada é essencial para uma combustão completa e eficiente.",
  },
  {
    term: "Indicator Diagram",
    english:
      "A pressure-volume diagram of the engine cylinder, obtained from an indicator or electronic system, used to calculate the indicated power and to analyse the combustion process.",
    portuguese:
      "Um diagrama de pressão-volume do cilindro do motor, obtido de um indicador ou sistema eletrônico, usado para calcular a potência indicada e analisar o processo de combustão.",
  },
  {
    term: "Mean Effective Pressure (MEP)",
    english:
      "The average pressure that would have to act on the piston throughout the power stroke to produce the same work as the actual varying pressure. It is used to calculate the power developed in the cylinder.",
    portuguese:
      "A pressão média que teria de atuar sobre o pistão durante todo o curso de explosão para produzir o mesmo trabalho que a pressão real variável. É usada para calcular a potência desenvolvida no cilindro.",
  },
  {
    term: "Purifier (Separator)",
    english:
      "A centrifugal machine that removes water and solid impurities from fuel oil or lubricating oil by means of centrifugal force, based on the density difference between the fluids.",
    portuguese:
      "Uma máquina centrífuga que remove água e impurezas sólidas do óleo combustível ou do óleo lubrificante por meio da força centrífuga, com base na diferença de densidade entre os fluidos.",
  },
  {
    term: "Fresh Water Generator",
    english:
      "A plant that produces fresh water from sea water by evaporating the sea water under vacuum (using engine jacket water heat) and then condensing the vapour.",
    portuguese:
      "Uma instalação que produz água doce a partir da água do mar evaporando-a sob vácuo (usando o calor da água de camisa do motor) e depois condensando o vapor.",
  },
  {
    term: "Boiler",
    english:
      "A pressure vessel that produces steam or hot water by transferring heat from fuel combustion or exhaust gases to water. Used for heating, tank cleaning and auxiliary services.",
    portuguese:
      "Um vaso de pressão que produz vapor ou água quente transferindo calor da combustão do combustível ou dos gases de escape para a água. Usado para aquecimento, limpeza de tanques e serviços auxiliares.",
  },
  {
    term: "Steering Gear",
    english:
      "The machinery that moves the rudder to steer the ship. On modern ships it is normally hydraulic, with two or more power units for redundancy, and must turn the rudder from 35° port to 35° starboard within 28 seconds.",
    portuguese:
      "O maquinário que move o leme para governar o navio. Em navios modernos é normalmente hidráulico, com duas ou mais unidades de potência para redundância, e deve girar o leme de 35° bombordo a 35° estibordo em 28 segundos.",
  },
  {
    term: "Bilge System",
    english:
      "The piping and pumps used to collect and remove water that accumulates in the lowest spaces (bilges) of the ship, preventing flooding and maintaining stability.",
    portuguese:
      "A tubulação e as bombas usadas para coletar e remover a água que se acumula nos espaços mais baixos (porões) do navio, evitando inundações e mantendo a estabilidade.",
  },
  {
    term: "Ballast System",
    english:
      "The system of tanks, pumps and piping used to take in, transfer or discharge sea water ballast in order to adjust the vessel's trim, list, draft and stability.",
    portuguese:
      "O sistema de tanques, bombas e tubulações usado para embarcar, transferir ou descarregar água de lastro do mar, a fim de ajustar o trim, a banda, o calado e a estabilidade da embarcação.",
  },
  {
    term: "Oily Water Separator",
    english:
      "A device fitted to the bilge discharge line that separates oil from water so that the discharged water contains no more than 15 ppm of oil, as required by MARPOL Annex I.",
    portuguese:
      "Um dispositivo instalado na linha de descarga do porão que separa o óleo da água, de modo que a água descarregada não contenha mais de 15 ppm de óleo, conforme exigido pelo Anexo I da MARPOL.",
  },
  {
    term: "Crankcase Explosion",
    english:
      "A violent explosion inside the crankcase caused by the ignition of oil mist formed by hot spots or bearing overheating. Prevented by oil mist detectors, proper lubrication and crankcase relief doors.",
    portuguese:
      "Uma explosão violenta dentro do cárter causada pela ignição de névoa de óleo formada por pontos quentes ou superaquecimento de mancais. Prevenida por detectores de névoa de óleo, lubrificação adequada e portas de alívio do cárter.",
  },
  {
    term: "Top Dead Center (TDC) / Bottom Dead Center (BDC)",
    english:
      "TDC is the position of the piston at the top of its stroke, where the cylinder volume is minimum. BDC is the position at the bottom of its stroke, where the cylinder volume is maximum.",
    portuguese:
      "TDC é a posição do pistão no topo do seu curso, onde o volume do cilindro é mínimo. BDC é a posição na parte inferior do seu curso, onde o volume do cilindro é máximo.",
  },
  {
    term: "Governor",
    english:
      "A device that controls the engine speed by regulating the quantity of fuel injected, maintaining the set speed regardless of the load.",
    portuguese:
      "Um dispositivo que controla a rotação do motor regulando a quantidade de combustível injetado, mantendo a rotação ajustada independentemente da carga.",
  },
  {
    term: "Intercooler / Air Cooler",
    english:
      "A heat exchanger that cools the compressed air from the turbocharger before it enters the cylinder, increasing its density and improving combustion and efficiency.",
    portuguese:
      "Um trocador de calor que resfria o ar comprimido do turboalimentador antes de entrar no cilindro, aumentando sua densidade e melhorando a combustão e a eficiência.",
  },
  {
    term: "Turning Gear",
    english:
      "A device used to rotate the main engine slowly by means of an electric motor, for maintenance, inspection and to prevent the shaft from seizing after the engine is stopped.",
    portuguese:
      "Um dispositivo usado para girar o motor principal lentamente por meio de um motor elétrico, para manutenção, inspeção e para evitar que o eixo agarre após a parada do motor.",
  },
];

const questions: Question[] = [
  {
    id: 1,
    question: "In a two-stroke cycle diesel engine, how many crankshaft revolutions are required to complete one power stroke?",
    questionPt: "Em um motor diesel de ciclo de dois tempos, quantas revoluções do virabrequim são necessárias para completar uma explosão?",
    answer: "B - 1 revolution.",
    answerPt: "1 revolução.",
    correctOption: "B",
    options: [
      { letter: "A", text: "1/2 revolution.", textPt: "1/2 revolução." },
      { letter: "B", text: "1 revolution.", textPt: "1 revolução." },
      { letter: "C", text: "2 revolutions.", textPt: "2 revoluções." },
      { letter: "D", text: "4 revolutions.", textPt: "4 revoluções." },
    ],
  },
  {
    id: 2,
    question: "The primary function of a turbocharger is to:",
    questionPt: "A função principal de um turboalimentador é:",
    answer: "B - Increase the mass of air supplied to the engine cylinder.",
    answerPt: "Aumentar a massa de ar fornecida ao cilindro do motor.",
    correctOption: "B",
    options: [
      { letter: "A", text: "Cool the exhaust gases before they enter the atmosphere.", textPt: "Resfriar os gases de escape antes de entrar na atmosfera." },
      { letter: "B", text: "Increase the mass of air supplied to the engine cylinder.", textPt: "Aumentar a massa de ar fornecida ao cilindro do motor." },
      { letter: "C", text: "Reduce fuel consumption by heating the fuel.", textPt: "Reduzir o consumo de combustível aquecendo o combustível." },
      { letter: "D", text: "Lubricate the cylinder liner.", textPt: "Lubrificar a camisa do cilindro." },
    ],
  },
  {
    id: 3,
    question: "Scavenging in a diesel engine is the process of:",
    questionPt: "A varredura em um motor diesel é o processo de:",
    answer: "A - Removing exhaust gases and filling the cylinder with fresh air.",
    answerPt: "Remover os gases de escape e encher o cilindro com ar fresco.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Removing exhaust gases and filling the cylinder with fresh air.", textPt: "Remover os gases de escape e encher o cilindro com ar fresco." },
      { letter: "B", text: "Injecting fuel into the cylinder.", textPt: "Injetar combustível no cilindro." },
      { letter: "C", text: "Cooling the piston crown.", textPt: "Resfriar a coroa do pistão." },
      { letter: "D", text: "Lubricating the exhaust valve.", textPt: "Lubrificar a válvula de escape." },
    ],
  },
  {
    id: 4,
    question: "Compression ratio is defined as the ratio of:",
    questionPt: "A taxa de compressão é definida como a razão entre:",
    answer: "B - Total cylinder volume to clearance volume.",
    answerPt: "Volume total do cilindro e volume da câmara de compressão.",
    correctOption: "B",
    options: [
      { letter: "A", text: "Swept volume to clearance volume.", textPt: "Volume varrido e volume da câmara de compressão." },
      { letter: "B", text: "Total cylinder volume to clearance volume.", textPt: "Volume total do cilindro e volume da câmara de compressão." },
      { letter: "C", text: "Clearance volume to swept volume.", textPt: "Volume da câmara de compressão e volume varrido." },
      { letter: "D", text: "Piston area to cylinder volume.", textPt: "Área do pistão e volume do cilindro." },
    ],
  },
  {
    id: 5,
    question: "TDC stands for:",
    questionPt: "TDC significa:",
    answer: "A - Top Dead Center.",
    answerPt: "Ponto Morto Superior.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Top Dead Center.", textPt: "Ponto Morto Superior." },
      { letter: "B", text: "Total Diesel Combustion.", textPt: "Combustão Total Diesel." },
      { letter: "C", text: "Timing Diesel Control.", textPt: "Controle de Temporização Diesel." },
      { letter: "D", text: "Top Drive Crank.", textPt: "Virabrequim de Acionamento Superior." },
    ],
  },
  {
    id: 6,
    question: "In a four-stroke engine, the correct sequence of strokes is:",
    questionPt: "Em um motor de quatro tempos, a sequência correta dos cursos é:",
    answer: "A - Suction, compression, power, exhaust.",
    answerPt: "Admissão, compressão, explosão, escape.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Suction, compression, power, exhaust.", textPt: "Admissão, compressão, explosão, escape." },
      { letter: "B", text: "Power, suction, exhaust, compression.", textPt: "Explosão, admissão, escape, compressão." },
      { letter: "C", text: "Suction, power, compression, exhaust.", textPt: "Admissão, explosão, compressão, escape." },
      { letter: "D", text: "Compression, suction, power, exhaust.", textPt: "Compressão, admissão, explosão, escape." },
    ],
  },
  {
    id: 7,
    question: "The crosshead is used in:",
    questionPt: "O cabeçote cruzado é usado em:",
    answer: "B - Two-stroke crosshead engines.",
    answerPt: "Motores de dois tempos com cabeçote cruzado.",
    correctOption: "B",
    options: [
      { letter: "A", text: "Four-stroke trunk piston engines only.", textPt: "Apenas motores de quatro tempos com pistão de tronco." },
      { letter: "B", text: "Two-stroke crosshead engines.", textPt: "Motores de dois tempos com cabeçote cruzado." },
      { letter: "C", text: "Gas turbines.", textPt: "Turbinas a gás." },
      { letter: "D", text: "Steam engines.", textPt: "Máquinas a vapor." },
    ],
  },
  {
    id: 8,
    question: "Cylinder lubrication in a two-stroke crosshead engine is:",
    questionPt: "A lubrificação do cilindro em um motor de dois tempos com cabeçote cruzado é:",
    answer: "A - A total loss system, oil is injected and burned.",
    answerPt: "Um sistema de perda total, o óleo é injetado e queimado.",
    correctOption: "A",
    options: [
      { letter: "A", text: "A total loss system, oil is injected and burned.", textPt: "Um sistema de perda total, o óleo é injetado e queimado." },
      { letter: "B", text: "A circulating system with a sump.", textPt: "Um sistema de circulação com cárter." },
      { letter: "C", text: "Not required.", textPt: "Não é necessário." },
      { letter: "D", text: "Done by the fuel.", textPt: "Feito pelo combustível." },
    ],
  },
  {
    id: 9,
    question: "A crankcase explosion is usually caused by:",
    questionPt: "Uma explosão no cárter é geralmente causada por:",
    answer: "B - Oil mist ignition from a hot spot.",
    answerPt: "Ignição de névoa de óleo a partir de um ponto quente.",
    correctOption: "B",
    options: [
      { letter: "A", text: "High cooling water temperature.", textPt: "Alta temperatura da água de resfriamento." },
      { letter: "B", text: "Oil mist ignition from a hot spot.", textPt: "Ignição de névoa de óleo a partir de um ponto quente." },
      { letter: "C", text: "Low fuel pressure.", textPt: "Baixa pressão de combustível." },
      { letter: "D", text: "Excessive scavenge air.", textPt: "Excesso de ar de varredura." },
    ],
  },
  {
    id: 10,
    question: "The oil mist detector is fitted to:",
    questionPt: "O detector de névoa de óleo é instalado para:",
    answer: "B - Detect oil mist in the crankcase and prevent explosion.",
    answerPt: "Detectar névoa de óleo no cárter e prevenir explosão.",
    correctOption: "B",
    options: [
      { letter: "A", text: "Detect fuel leaks in the injector.", textPt: "Detectar vazamentos de combustível no injetor." },
      { letter: "B", text: "Detect oil mist in the crankcase and prevent explosion.", textPt: "Detectar névoa de óleo no cárter e prevenir explosão." },
      { letter: "C", text: "Detect water in the lubricating oil.", textPt: "Detectar água no óleo lubrificante." },
      { letter: "D", text: "Measure the oil viscosity.", textPt: "Medir a viscosidade do óleo." },
    ],
  },
  {
    id: 11,
    question: "A centrifugal purifier separates oil and water by:",
    questionPt: "Um purificador centrífugo separa óleo e água por:",
    answer: "B - Centrifugal force based on density difference.",
    answerPt: "Força centrífuga com base na diferença de densidade.",
    correctOption: "B",
    options: [
      { letter: "A", text: "Gravity only.", textPt: "Apenas gravidade." },
      { letter: "B", text: "Centrifugal force based on density difference.", textPt: "Força centrífuga com base na diferença de densidade." },
      { letter: "C", text: "Chemical reaction.", textPt: "Reação química." },
      { letter: "D", text: "Filtration.", textPt: "Filtração." },
    ],
  },
  {
    id: 12,
    question: "A fresh water generator produces fresh water by:",
    questionPt: "Um gerador de água doce produz água doce por:",
    answer: "B - Evaporation of seawater under vacuum and condensation.",
    answerPt: "Evaporação da água do mar sob vácuo e condensação.",
    correctOption: "B",
    options: [
      { letter: "A", text: "Filtration of seawater.", textPt: "Filtração da água do mar." },
      { letter: "B", text: "Evaporation of seawater under vacuum and condensation.", textPt: "Evaporação da água do mar sob vácuo e condensação." },
      { letter: "C", text: "Chemical treatment.", textPt: "Tratamento químico." },
      { letter: "D", text: "Freezing.", textPt: "Congelamento." },
    ],
  },
  {
    id: 13,
    question: "The safety valve on a boiler is designed to:",
    questionPt: "A válvula de segurança de uma caldeira é projetada para:",
    answer: "B - Release excess pressure to prevent overpressure.",
    answerPt: "Liberar o excesso de pressão para evitar sobrepressão.",
    correctOption: "B",
    options: [
      { letter: "A", text: "Maintain the boiler pressure.", textPt: "Manter a pressão da caldeira." },
      { letter: "B", text: "Release excess pressure to prevent overpressure.", textPt: "Liberar o excesso de pressão para evitar sobrepressão." },
      { letter: "C", text: "Drain the boiler.", textPt: "Drenar a caldeira." },
      { letter: "D", text: "Control the water level.", textPt: "Controlar o nível de água." },
    ],
  },
  {
    id: 14,
    question: "Steering gear on modern ships is usually:",
    questionPt: "O aparelho de governo em navios modernos é geralmente:",
    answer: "B - Hydraulic.",
    answerPt: "Hidráulico.",
    correctOption: "B",
    options: [
      { letter: "A", text: "Manual mechanical.", textPt: "Mecânico manual." },
      { letter: "B", text: "Hydraulic.", textPt: "Hidráulico." },
      { letter: "C", text: "Pneumatic.", textPt: "Pneumático." },
      { letter: "D", text: "Electric only.", textPt: "Apenas elétrico." },
    ],
  },
  {
    id: 15,
    question: "The oily water separator must discharge with oil content not exceeding:",
    questionPt: "O separador de água oleosa deve descarregar com teor de óleo não superior a:",
    answer: "B - 15 ppm.",
    answerPt: "15 ppm.",
    correctOption: "B",
    options: [
      { letter: "A", text: "5 ppm.", textPt: "5 ppm." },
      { letter: "B", text: "15 ppm.", textPt: "15 ppm." },
      { letter: "C", text: "100 ppm.", textPt: "100 ppm." },
      { letter: "D", text: "500 ppm.", textPt: "500 ppm." },
    ],
  },
  {
    id: 16,
    question: "The intercooler in a turbocharged engine is used to:",
    questionPt: "O intercooler em um motor turboalimentado é usado para:",
    answer: "A - Cool the scavenge air, increasing its density.",
    answerPt: "Resfriar o ar de varredura, aumentando sua densidade.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Cool the scavenge air, increasing its density.", textPt: "Resfriar o ar de varredura, aumentando sua densidade." },
      { letter: "B", text: "Cool the exhaust gas.", textPt: "Resfriar o gás de escape." },
      { letter: "C", text: "Cool the lubricating oil.", textPt: "Resfriar o óleo lubrificante." },
      { letter: "D", text: "Cool the fuel.", textPt: "Resfriar o combustível." },
    ],
  },
  {
    id: 17,
    question: "The governor of a diesel engine controls:",
    questionPt: "O governador de um motor diesel controla:",
    answer: "A - The fuel injection quantity to maintain the set speed.",
    answerPt: "A quantidade de injeção de combustível para manter a rotação ajustada.",
    correctOption: "A",
    options: [
      { letter: "A", text: "The fuel injection quantity to maintain the set speed.", textPt: "A quantidade de injeção de combustível para manter a rotação ajustada." },
      { letter: "B", text: "The cooling water flow.", textPt: "O fluxo de água de resfriamento." },
      { letter: "C", text: "The lubrication pressure.", textPt: "A pressão de lubrificação." },
      { letter: "D", text: "The starting air.", textPt: "O ar de partida." },
    ],
  },
  {
    id: 18,
    question: "Starting air for a main engine is normally supplied at:",
    questionPt: "O ar de partida para um motor principal é normalmente fornecido a:",
    answer: "C - 30 bar.",
    answerPt: "30 bar.",
    correctOption: "C",
    options: [
      { letter: "A", text: "5 bar.", textPt: "5 bar." },
      { letter: "B", text: "10 bar.", textPt: "10 bar." },
      { letter: "C", text: "30 bar.", textPt: "30 bar." },
      { letter: "D", text: "100 bar.", textPt: "100 bar." },
    ],
  },
  {
    id: 19,
    question: "Piston rings are primarily used to:",
    questionPt: "Os anéis do pistão são usados principalmente para:",
    answer: "A - Seal combustion gases and control oil.",
    answerPt: "Vedar os gases de combustão e controlar o óleo.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Seal combustion gases and control oil.", textPt: "Vedar os gases de combustão e controlar o óleo." },
      { letter: "B", text: "Cool the piston.", textPt: "Resfriar o pistão." },
      { letter: "C", text: "Increase compression ratio.", textPt: "Aumentar a taxa de compressão." },
      { letter: "D", text: "Balance the crankshaft.", textPt: "Balancear o virabrequim." },
    ],
  },
  {
    id: 20,
    question: "Crankshaft deflection is measured to:",
    questionPt: "A deflexão do virabrequim é medida para:",
    answer: "A - Check the wear of main bearings and alignment.",
    answerPt: "Verificar o desgaste dos mancais principais e o alinhamento.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Check the wear of main bearings and alignment.", textPt: "Verificar o desgaste dos mancais principais e o alinhamento." },
      { letter: "B", text: "Measure engine power.", textPt: "Medir a potência do motor." },
      { letter: "C", text: "Check the fuel injection timing.", textPt: "Verificar a temporização da injeção de combustível." },
      { letter: "D", text: "Measure the cylinder wear.", textPt: "Medir o desgaste do cilindro." },
    ],
  },
  {
    id: 21,
    question: "Torsional vibration is caused by:",
    questionPt: "A vibração torsional é causada por:",
    answer: "A - Uneven torque from the power strokes.",
    answerPt: "Torque desigual dos cursos de explosão.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Uneven torque from the power strokes.", textPt: "Torque desigual dos cursos de explosão." },
      { letter: "B", text: "Poor fuel quality.", textPt: "Má qualidade do combustível." },
      { letter: "C", text: "High cooling water temperature.", textPt: "Alta temperatura da água de resfriamento." },
      { letter: "D", text: "Low oil pressure.", textPt: "Baixa pressão de óleo." },
    ],
  },
  {
    id: 22,
    question: "The stern tube bearing is lubricated by:",
    questionPt: "O mancal do tubo de popa é lubrificado por:",
    answer: "B - Oil or water depending on the system.",
    answerPt: "Óleo ou água, dependendo do sistema.",
    correctOption: "B",
    options: [
      { letter: "A", text: "Sea water only.", textPt: "Apenas água do mar." },
      { letter: "B", text: "Oil or water depending on the system.", textPt: "Óleo ou água, dependendo do sistema." },
      { letter: "C", text: "Grease only.", textPt: "Apenas graxa." },
      { letter: "D", text: "Fuel oil.", textPt: "Óleo combustível." },
    ],
  },
  {
    id: 23,
    question: "Heavy Fuel Oil (HFO) must be heated before use to:",
    questionPt: "O óleo combustível pesado (HFO) deve ser aquecido antes do uso para:",
    answer: "A - Reduce its viscosity for proper atomization.",
    answerPt: "Reduzir sua viscosidade para uma atomização adequada.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Reduce its viscosity for proper atomization.", textPt: "Reduzir sua viscosidade para uma atomização adequada." },
      { letter: "B", text: "Increase its density.", textPt: "Aumentar sua densidade." },
      { letter: "C", text: "Remove water.", textPt: "Remover água." },
      { letter: "D", text: "Improve its color.", textPt: "Melhorar sua cor." },
    ],
  },
  {
    id: 24,
    question: "The purpose of the fuel injector is to:",
    questionPt: "A finalidade do injetor de combustível é:",
    answer: "A - Atomize the fuel into fine droplets for combustion.",
    answerPt: "Atomizar o combustível em gotículas finas para a combustão.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Atomize the fuel into fine droplets for combustion.", textPt: "Atomizar o combustível em gotículas finas para a combustão." },
      { letter: "B", text: "Pump the fuel to the engine.", textPt: "Bombear o combustível para o motor." },
      { letter: "C", text: "Filter the fuel.", textPt: "Filtrar o combustível." },
      { letter: "D", text: "Store the fuel.", textPt: "Armazenar o combustível." },
    ],
  },
  {
    id: 25,
    question: "Cavitation in a centrifugal pump occurs when:",
    questionPt: "A cavitação em uma bomba centrífuga ocorre quando:",
    answer: "B - The pressure at the suction falls below the vapor pressure of the liquid.",
    answerPt: "A pressão na sucção cai abaixo da pressão de vapor do líquido.",
    correctOption: "B",
    options: [
      { letter: "A", text: "The pump runs at high speed.", textPt: "A bomba funciona em alta rotação." },
      { letter: "B", text: "The pressure at the suction falls below the vapor pressure of the liquid.", textPt: "A pressão na sucção cai abaixo da pressão de vapor do líquido." },
      { letter: "C", text: "The pump is fully primed.", textPt: "A bomba está totalmente escorvada." },
      { letter: "D", text: "The discharge valve is closed.", textPt: "A válvula de descarga está fechada." },
    ],
  },
  {
    id: 26,
    question: "NPSH stands for:",
    questionPt: "NPSH significa:",
    answer: "A - Net Positive Suction Head.",
    answerPt: "Altura Positiva Líquida de Sucção.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Net Positive Suction Head.", textPt: "Altura Positiva Líquida de Sucção." },
      { letter: "B", text: "Normal Pump Suction Height.", textPt: "Altura Normal de Sucção da Bomba." },
      { letter: "C", text: "Non-Positive Suction Head.", textPt: "Altura de Sucção Não Positiva." },
      { letter: "D", text: "Net Pressure Suction Head.", textPt: "Altura de Sucção de Pressão Líquida." },
    ],
  },
  {
    id: 27,
    question: "Centrifugal pumps must be primed before starting because:",
    questionPt: "As bombas centrífugas devem ser escorvadas antes de partir porque:",
    answer: "A - They are not self-priming and cannot pump air.",
    answerPt: "Elas não são autoescorvantes e não podem bombear ar.",
    correctOption: "A",
    options: [
      { letter: "A", text: "They are not self-priming and cannot pump air.", textPt: "Elas não são autoescorvantes e não podem bombear ar." },
      { letter: "B", text: "They need lubrication.", textPt: "Elas precisam de lubrificação." },
      { letter: "C", text: "They need cooling.", textPt: "Elas precisam de resfriamento." },
      { letter: "D", text: "They need electrical power.", textPt: "Elas precisam de energia elétrica." },
    ],
  },
  {
    id: 28,
    question: "A positive displacement pump:",
    questionPt: "Uma bomba de deslocamento positivo:",
    answer: "A - Delivers a constant volume of liquid per revolution.",
    answerPt: "Fornece um volume constante de líquido por revolução.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Delivers a constant volume of liquid per revolution.", textPt: "Fornece um volume constante de líquido por revolução." },
      { letter: "B", text: "Uses centrifugal force.", textPt: "Usa força centrífuga." },
      { letter: "C", text: "Is always self-priming.", textPt: "É sempre autoescorvante." },
      { letter: "D", text: "Cannot handle viscous liquids.", textPt: "Não pode lidar com líquidos viscosos." },
    ],
  },
  {
    id: 29,
    question: "The relief valve on a pump is used to:",
    questionPt: "A válvula de alívio de uma bomba é usada para:",
    answer: "A - Protect the system from overpressure.",
    answerPt: "Proteger o sistema contra sobrepressão.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Protect the system from overpressure.", textPt: "Proteger o sistema contra sobrepressão." },
      { letter: "B", text: "Control the flow rate.", textPt: "Controlar a vazão." },
      { letter: "C", text: "Prime the pump.", textPt: "Escorvar a bomba." },
      { letter: "D", text: "Cool the pump.", textPt: "Resfriar a bomba." },
    ],
  },
  {
    id: 30,
    question: "The air vessel on a reciprocating pump is used to:",
    questionPt: "O vaso de ar em uma bomba alternativa é usado para:",
    answer: "A - Smooth the pulsating flow.",
    answerPt: "Suavizar o fluxo pulsante.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Smooth the pulsating flow.", textPt: "Suavizar o fluxo pulsante." },
      { letter: "B", text: "Increase the pressure.", textPt: "Aumentar a pressão." },
      { letter: "C", text: "Filter the liquid.", textPt: "Filtrar o líquido." },
      { letter: "D", text: "Cool the pump.", textPt: "Resfriar a bomba." },
    ],
  },
  {
    id: 31,
    question: "A reciprocating air compressor is:",
    questionPt: "Um compressor de ar alternativo é:",
    answer: "A - Positive displacement type.",
    answerPt: "Do tipo de deslocamento positivo.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Positive displacement type.", textPt: "Do tipo de deslocamento positivo." },
      { letter: "B", text: "Centrifugal type.", textPt: "Do tipo centrífugo." },
      { letter: "C", text: "Axial type.", textPt: "Do tipo axial." },
      { letter: "D", text: "Rotary type.", textPt: "Do tipo rotativo." },
    ],
  },
  {
    id: 32,
    question: "The purpose of the air receiver is to:",
    questionPt: "A finalidade do reservatório de ar é:",
    answer: "A - Store compressed air and smooth pressure fluctuations.",
    answerPt: "Armazenar ar comprimido e suavizar as flutuações de pressão.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Store compressed air and smooth pressure fluctuations.", textPt: "Armazenar ar comprimido e suavizar as flutuações de pressão." },
      { letter: "B", text: "Cool the compressed air.", textPt: "Resfriar o ar comprimido." },
      { letter: "C", text: "Filter the air.", textPt: "Filtrar o ar." },
      { letter: "D", text: "Lubricate the compressor.", textPt: "Lubrificar o compressor." },
    ],
  },
  {
    id: 33,
    question: "Refrigeration systems on ships use:",
    questionPt: "Os sistemas de refrigeração em navios usam:",
    answer: "A - Compression and expansion of refrigerant.",
    answerPt: "Compressão e expansão do refrigerante.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Compression and expansion of refrigerant.", textPt: "Compressão e expansão do refrigerante." },
      { letter: "B", text: "Only cooling water.", textPt: "Apenas água de resfriamento." },
      { letter: "C", text: "Steam.", textPt: "Vapor." },
      { letter: "D", text: "Compressed air.", textPt: "Ar comprimido." },
    ],
  },
  {
    id: 34,
    question: "The expansion valve in a refrigeration system:",
    questionPt: "A válvula de expansão em um sistema de refrigeração:",
    answer: "A - Reduces the pressure and temperature of the refrigerant.",
    answerPt: "Reduz a pressão e a temperatura do refrigerante.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Reduces the pressure and temperature of the refrigerant.", textPt: "Reduz a pressão e a temperatura do refrigerante." },
      { letter: "B", text: "Increases the pressure.", textPt: "Aumenta a pressão." },
      { letter: "C", text: "Filters the refrigerant.", textPt: "Filtra o refrigerante." },
      { letter: "D", text: "Cools the compressor.", textPt: "Resfria o compressor." },
    ],
  },
  {
    id: 35,
    question: "Hydraulic systems use oil because:",
    questionPt: "Os sistemas hidráulicos usam óleo porque:",
    answer: "A - It is incompressible and provides lubrication.",
    answerPt: "É incompressível e fornece lubrificação.",
    correctOption: "A",
    options: [
      { letter: "A", text: "It is incompressible and provides lubrication.", textPt: "É incompressível e fornece lubrificação." },
      { letter: "B", text: "It is cheap.", textPt: "É barato." },
      { letter: "C", text: "It is compressible.", textPt: "É compressível." },
      { letter: "D", text: "It does not need filters.", textPt: "Não precisa de filtros." },
    ],
  },
  {
    id: 36,
    question: "A hydraulic relief valve protects the system against:",
    questionPt: "Uma válvula de alívio hidráulica protege o sistema contra:",
    answer: "A - Overpressure.",
    answerPt: "Sobrepressão.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Overpressure.", textPt: "Sobrepressão." },
      { letter: "B", text: "Underpressure.", textPt: "Subpressão." },
      { letter: "C", text: "Air ingress.", textPt: "Entrada de ar." },
      { letter: "D", text: "Oil contamination.", textPt: "Contaminação do óleo." },
    ],
  },
  {
    id: 37,
    question: "The main switchboard on a ship distributes:",
    questionPt: "O quadro principal em um navio distribui:",
    answer: "A - Electrical power to the various consumers.",
    answerPt: "Energia elétrica para os diversos consumidores.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Electrical power to the various consumers.", textPt: "Energia elétrica para os diversos consumidores." },
      { letter: "B", text: "Fuel oil.", textPt: "Óleo combustível." },
      { letter: "C", text: "Cooling water.", textPt: "Água de resfriamento." },
      { letter: "D", text: "Compressed air.", textPt: "Ar comprimido." },
    ],
  },
  {
    id: 38,
    question: "A blackout on a ship is:",
    questionPt: "Um apagão em um navio é:",
    answer: "A - Total loss of electrical power.",
    answerPt: "Perda total de energia elétrica.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Total loss of electrical power.", textPt: "Perda total de energia elétrica." },
      { letter: "B", text: "Loss of propulsion.", textPt: "Perda de propulsão." },
      { letter: "C", text: "Loss of steering.", textPt: "Perda de governo." },
      { letter: "D", text: "Loss of communication.", textPt: "Perda de comunicação." },
    ],
  },
  {
    id: 39,
    question: "The emergency generator is required to:",
    questionPt: "O gerador de emergência é necessário para:",
    answer: "A - Supply essential services in case of main power failure.",
    answerPt: "Fornecer serviços essenciais em caso de falha da energia principal.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Supply essential services in case of main power failure.", textPt: "Fornecer serviços essenciais em caso de falha da energia principal." },
      { letter: "B", text: "Supply all ship services.", textPt: "Fornecer todos os serviços do navio." },
      { letter: "C", text: "Replace the main generator.", textPt: "Substituir o gerador principal." },
      { letter: "D", text: "Supply only the navigation lights.", textPt: "Fornecer apenas as luzes de navegação." },
    ],
  },
  {
    id: 40,
    question: "The insulation resistance of electrical equipment is measured by:",
    questionPt: "A resistência de isolamento de equipamentos elétricos é medida por:",
    answer: "A - Megger (insulation tester).",
    answerPt: "Megôhmetro (testador de isolamento).",
    correctOption: "A",
    options: [
      { letter: "A", text: "Megger (insulation tester).", textPt: "Megôhmetro (testador de isolamento)." },
      { letter: "B", text: "Multimeter.", textPt: "Multímetro." },
      { letter: "C", text: "Ammeter.", textPt: "Amperímetro." },
      { letter: "D", text: "Voltmeter.", textPt: "Voltímetro." },
    ],
  },
  {
    id: 41,
    question: "Earthing of electrical equipment is necessary to:",
    questionPt: "O aterramento de equipamentos elétricos é necessário para:",
    answer: "A - Prevent electric shock and protect equipment.",
    answerPt: "Prevenir choque elétrico e proteger equipamentos.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Prevent electric shock and protect equipment.", textPt: "Prevenir choque elétrico e proteger equipamentos." },
      { letter: "B", text: "Increase voltage.", textPt: "Aumentar a tensão." },
      { letter: "C", text: "Reduce current.", textPt: "Reduzir a corrente." },
      { letter: "D", text: "Improve power factor.", textPt: "Melhorar o fator de potência." },
    ],
  },
  {
    id: 42,
    question: "CO2 fire extinguishing system on ships is mainly used for:",
    questionPt: "O sistema de extinção de incêndio por CO2 em navios é usado principalmente para:",
    answer: "A - Engine room and cargo spaces.",
    answerPt: "Casa de máquinas e espaços de carga.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Engine room and cargo spaces.", textPt: "Casa de máquinas e espaços de carga." },
      { letter: "B", text: "Accommodation only.", textPt: "Apenas acomodações." },
      { letter: "C", text: "Galley only.", textPt: "Apenas cozinha." },
      { letter: "D", text: "Open deck.", textPt: "Conves aberto." },
    ],
  },
  {
    id: 43,
    question: "The fixed foam fire extinguishing system is used for:",
    questionPt: "O sistema fixo de extinção de incêndio por espuma é usado para:",
    answer: "A - Oil fires in the engine room and cargo tanks.",
    answerPt: "Incêndios de óleo na casa de máquinas e tanques de carga.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Oil fires in the engine room and cargo tanks.", textPt: "Incêndios de óleo na casa de máquinas e tanques de carga." },
      { letter: "B", text: "Electrical fires.", textPt: "Incêndios elétricos." },
      { letter: "C", text: "Accommodation fires.", textPt: "Incêndios em acomodações." },
      { letter: "D", text: "Galley fires.", textPt: "Incêndios na cozinha." },
    ],
  },
  {
    id: 44,
    question: "MARPOL Annex I deals with:",
    questionPt: "O Anexo I da MARPOL trata de:",
    answer: "A - Prevention of pollution by oil.",
    answerPt: "Prevenção da poluição por óleo.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Prevention of pollution by oil.", textPt: "Prevenção da poluição por óleo." },
      { letter: "B", text: "Prevention of pollution by sewage.", textPt: "Prevenção da poluição por esgoto." },
      { letter: "C", text: "Prevention of pollution by garbage.", textPt: "Prevenção da poluição por lixo." },
      { letter: "D", text: "Prevention of air pollution.", textPt: "Prevenção da poluição do ar." },
    ],
  },
  {
    id: 45,
    question: "The oil record book must be kept on board to:",
    questionPt: "O livro de registro de óleo deve ser mantido a bordo para:",
    answer: "A - Record all oil operations and discharges.",
    answerPt: "Registrar todas as operações e descargas de óleo.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Record all oil operations and discharges.", textPt: "Registrar todas as operações e descargas de óleo." },
      { letter: "B", text: "Record engine maintenance.", textPt: "Registrar a manutenção do motor." },
      { letter: "C", text: "Record crew training.", textPt: "Registrar o treinamento da tripulação." },
      { letter: "D", text: "Record fuel purchases only.", textPt: "Registrar apenas as compras de combustível." },
    ],
  },
  {
    id: 46,
    question: "The bilge system is used to:",
    questionPt: "O sistema de porão é usado para:",
    answer: "A - Remove water accumulated in the bilges.",
    answerPt: "Remover a água acumulada nos porões.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Remove water accumulated in the bilges.", textPt: "Remover a água acumulada nos porões." },
      { letter: "B", text: "Fill the ballast tanks.", textPt: "Encher os tanques de lastro." },
      { letter: "C", text: "Supply cooling water.", textPt: "Fornecer água de resfriamento." },
      { letter: "D", text: "Transfer fuel.", textPt: "Transferir combustível." },
    ],
  },
  {
    id: 47,
    question: "The ballast system is used to:",
    questionPt: "O sistema de lastro é usado para:",
    answer: "A - Adjust the vessel's trim, list and stability.",
    answerPt: "Ajustar o trim, a banda e a estabilidade da embarcação.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Adjust the vessel's trim, list and stability.", textPt: "Ajustar o trim, a banda e a estabilidade da embarcação." },
      { letter: "B", text: "Extinguish fires.", textPt: "Extinguir incêndios." },
      { letter: "C", text: "Cool the engine.", textPt: "Resfriar o motor." },
      { letter: "D", text: "Supply fresh water.", textPt: "Fornecer água doce." },
    ],
  },
  {
    id: 48,
    question: "The purpose of the sea water cooling system is to:",
    questionPt: "A finalidade do sistema de resfriamento por água do mar é:",
    answer: "A - Cool the fresh water and lubricating oil.",
    answerPt: "Resfriar a água doce e o óleo lubrificante.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Cool the fresh water and lubricating oil.", textPt: "Resfriar a água doce e o óleo lubrificante." },
      { letter: "B", text: "Cool the fuel.", textPt: "Resfriar o combustível." },
      { letter: "C", text: "Cool the exhaust.", textPt: "Resfriar o escape." },
      { letter: "D", text: "Cool the air.", textPt: "Resfriar o ar." },
    ],
  },
  {
    id: 49,
    question: "The cylinder liner in a two-stroke engine is:",
    questionPt: "A camisa do cilindro em um motor de dois tempos é:",
    answer: "A - Lubricated by a total loss system.",
    answerPt: "Lubrificada por um sistema de perda total.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Lubricated by a total loss system.", textPt: "Lubrificada por um sistema de perda total." },
      { letter: "B", text: "Lubricated by the crankcase oil.", textPt: "Lubrificada pelo óleo do cárter." },
      { letter: "C", text: "Not lubricated.", textPt: "Não lubrificada." },
      { letter: "D", text: "Lubricated by sea water.", textPt: "Lubrificada por água do mar." },
    ],
  },
  {
    id: 50,
    question: "The exhaust valve in a two-stroke engine is:",
    questionPt: "A válvula de escape em um motor de dois tempos é:",
    answer: "A - Opened by a cam and closed by air spring.",
    answerPt: "Aberta por um came e fechada por mola de ar.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Opened by a cam and closed by air spring.", textPt: "Aberta por um came e fechada por mola de ar." },
      { letter: "B", text: "Opened and closed by the cam.", textPt: "Aberta e fechada pelo came." },
      { letter: "C", text: "Opened by air and closed by the cam.", textPt: "Aberta por ar e fechada pelo came." },
      { letter: "D", text: "Operated manually.", textPt: "Operada manualmente." },
    ],
  },
  {
    id: 51,
    question: "A scavenge fire is usually caused by:",
    questionPt: "Um incêndio na varredura é geralmente causado por:",
    answer: "A - Accumulation of unburnt oil in the scavenge space.",
    answerPt: "Acúmulo de óleo não queimado no espaço de varredura.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Accumulation of unburnt oil in the scavenge space.", textPt: "Acúmulo de óleo não queimado no espaço de varredura." },
      { letter: "B", text: "Low cooling water temperature.", textPt: "Baixa temperatura da água de resfriamento." },
      { letter: "C", text: "High fuel pressure.", textPt: "Alta pressão de combustível." },
      { letter: "D", text: "Excessive starting air.", textPt: "Excesso de ar de partida." },
    ],
  },
  {
    id: 52,
    question: "The purpose of the cylinder relief valve is to:",
    questionPt: "A finalidade da válvula de alívio do cilindro é:",
    answer: "A - Protect the cylinder against excessive pressure.",
    answerPt: "Proteger o cilindro contra pressão excessiva.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Protect the cylinder against excessive pressure.", textPt: "Proteger o cilindro contra pressão excessiva." },
      { letter: "B", text: "Release exhaust gas.", textPt: "Liberar gás de escape." },
      { letter: "C", text: "Inject fuel.", textPt: "Injetar combustível." },
      { letter: "D", text: "Supply starting air.", textPt: "Fornecer ar de partida." },
    ],
  },
  {
    id: 53,
    question: "The engine indicator diagram is used to:",
    questionPt: "O diagrama indicador do motor é usado para:",
    answer: "A - Measure the power developed in the cylinder.",
    answerPt: "Medir a potência desenvolvida no cilindro.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Measure the power developed in the cylinder.", textPt: "Medir a potência desenvolvida no cilindro." },
      { letter: "B", text: "Measure the fuel viscosity.", textPt: "Medir a viscosidade do combustível." },
      { letter: "C", text: "Measure the oil pressure.", textPt: "Medir a pressão do óleo." },
      { letter: "D", text: "Measure the cooling water temperature.", textPt: "Medir a temperatura da água de resfriamento." },
    ],
  },
  {
    id: 54,
    question: "MEP stands for:",
    questionPt: "MEP significa:",
    answer: "A - Mean Effective Pressure.",
    answerPt: "Pressão Média Efetiva.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Mean Effective Pressure.", textPt: "Pressão Média Efetiva." },
      { letter: "B", text: "Maximum Engine Power.", textPt: "Potência Máxima do Motor." },
      { letter: "C", text: "Mean Engine Pressure.", textPt: "Pressão Média do Motor." },
      { letter: "D", text: "Minimum Effective Pressure.", textPt: "Pressão Efetiva Mínima." },
    ],
  },
  {
    id: 55,
    question: "The fuel injection timing is advanced to:",
    questionPt: "A temporização da injeção de combustível é avançada para:",
    answer: "A - Allow complete combustion before TDC.",
    answerPt: "Permitir a combustão completa antes do PMS.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Allow complete combustion before TDC.", textPt: "Permitir a combustão completa antes do PMS." },
      { letter: "B", text: "Reduce the engine speed.", textPt: "Reduzir a rotação do motor." },
      { letter: "C", text: "Increase the cooling.", textPt: "Aumentar o resfriamento." },
      { letter: "D", text: "Reduce the oil consumption.", textPt: "Reduzir o consumo de óleo." },
    ],
  },
  {
    id: 56,
    question: "The purpose of the air cooler (intercooler) in the scavenge air system is to:",
    questionPt: "A finalidade do resfriador de ar (intercooler) no sistema de ar de varredura é:",
    answer: "A - Increase the air density for better combustion.",
    answerPt: "Aumentar a densidade do ar para melhor combustão.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Increase the air density for better combustion.", textPt: "Aumentar a densidade do ar para melhor combustão." },
      { letter: "B", text: "Reduce the exhaust temperature only.", textPt: "Reduzir apenas a temperatura do escape." },
      { letter: "C", text: "Cool the cylinder.", textPt: "Resfriar o cilindro." },
      { letter: "D", text: "Reduce the fuel consumption only.", textPt: "Reduzir apenas o consumo de combustível." },
    ],
  },
  {
    id: 57,
    question: "The turbocharger is driven by:",
    questionPt: "O turboalimentador é acionado por:",
    answer: "A - Exhaust gas energy.",
    answerPt: "Energia dos gases de escape.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Exhaust gas energy.", textPt: "Energia dos gases de escape." },
      { letter: "B", text: "Electric motor.", textPt: "Motor elétrico." },
      { letter: "C", text: "The crankshaft directly.", textPt: "O virabrequim diretamente." },
      { letter: "D", text: "Steam.", textPt: "Vapor." },
    ],
  },
  {
    id: 58,
    question: "The purpose of the economizer is to:",
    questionPt: "A finalidade do economizador é:",
    answer: "A - Recover heat from the exhaust gas to heat feed water.",
    answerPt: "Recuperar calor dos gases de escape para aquecer a água de alimentação.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Recover heat from the exhaust gas to heat feed water.", textPt: "Recuperar calor dos gases de escape para aquecer a água de alimentação." },
      { letter: "B", text: "Cool the exhaust gas.", textPt: "Resfriar o gás de escape." },
      { letter: "C", text: "Increase the boiler pressure.", textPt: "Aumentar a pressão da caldeira." },
      { letter: "D", text: "Reduce the fuel consumption.", textPt: "Reduzir o consumo de combustível." },
    ],
  },
  {
    id: 59,
    question: "The water level in the boiler must be:",
    questionPt: "O nível de água na caldeira deve ser:",
    answer: "A - Maintained within safe limits.",
    answerPt: "Mantido dentro de limites seguros.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Maintained within safe limits.", textPt: "Mantido dentro de limites seguros." },
      { letter: "B", text: "As high as possible.", textPt: "O mais alto possível." },
      { letter: "C", text: "As low as possible.", textPt: "O mais baixo possível." },
      { letter: "D", text: "Not monitored.", textPt: "Não monitorado." },
    ],
  },
  {
    id: 60,
    question: "The main engine is started using:",
    questionPt: "O motor principal é partido usando:",
    answer: "A - Compressed air.",
    answerPt: "Ar comprimido.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Compressed air.", textPt: "Ar comprimido." },
      { letter: "B", text: "Electric motor.", textPt: "Motor elétrico." },
      { letter: "C", text: "Steam.", textPt: "Vapor." },
      { letter: "D", text: "Hydraulic.", textPt: "Hidráulico." },
    ],
  },
  {
    id: 61,
    question: "The turning gear is used to:",
    questionPt: "O aparelho de viragem é usado para:",
    answer: "A - Rotate the engine slowly for maintenance and inspection.",
    answerPt: "Girar o motor lentamente para manutenção e inspeção.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Rotate the engine slowly for maintenance and inspection.", textPt: "Girar o motor lentamente para manutenção e inspeção." },
      { letter: "B", text: "Start the engine.", textPt: "Partir o motor." },
      { letter: "C", text: "Stop the engine.", textPt: "Parar o motor." },
      { letter: "D", text: "Increase the engine speed.", textPt: "Aumentar a rotação do motor." },
    ],
  },
  {
    id: 62,
    question: "The purpose of the crankcase inspection door is to:",
    questionPt: "A finalidade da porta de inspeção do cárter é:",
    answer: "A - Allow inspection of the crankcase interior.",
    answerPt: "Permitir a inspeção do interior do cárter.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Allow inspection of the crankcase interior.", textPt: "Permitir a inspeção do interior do cárter." },
      { letter: "B", text: "Allow oil filling.", textPt: "Permitir o enchimento de óleo." },
      { letter: "C", text: "Allow starting air.", textPt: "Permitir o ar de partida." },
      { letter: "D", text: "Allow cooling.", textPt: "Permitir o resfriamento." },
    ],
  },
  {
    id: 63,
    question: "The main bearing of a diesel engine is lubricated by:",
    questionPt: "O mancal principal de um motor diesel é lubrificado por:",
    answer: "A - Pressure lubrication from the lubricating oil system.",
    answerPt: "Lubrificação sob pressão do sistema de óleo lubrificante.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Pressure lubrication from the lubricating oil system.", textPt: "Lubrificação sob pressão do sistema de óleo lubrificante." },
      { letter: "B", text: "Total loss.", textPt: "Perda total." },
      { letter: "C", text: "Grease.", textPt: "Graxa." },
      { letter: "D", text: "Sea water.", textPt: "Água do mar." },
    ],
  },
  {
    id: 64,
    question: "The purpose of the thrust block is to:",
    questionPt: "A finalidade do bloco de impulso é:",
    answer: "A - Transmit the propeller thrust to the hull.",
    answerPt: "Transmitir o impulso do hélice ao casco.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Transmit the propeller thrust to the hull.", textPt: "Transmitir o impulso do hélice ao casco." },
      { letter: "B", text: "Support the crankshaft.", textPt: "Suportar o virabrequim." },
      { letter: "C", text: "Lubricate the shaft.", textPt: "Lubrificar o eixo." },
      { letter: "D", text: "Cool the shaft.", textPt: "Resfriar o eixo." },
    ],
  },
  {
    id: 65,
    question: "The propeller shaft is supported by:",
    questionPt: "O eixo do hélice é suportado por:",
    answer: "A - The stern tube bearing and the thrust block.",
    answerPt: "O mancal do tubo de popa e o bloco de impulso.",
    correctOption: "A",
    options: [
      { letter: "A", text: "The stern tube bearing and the thrust block.", textPt: "O mancal do tubo de popa e o bloco de impulso." },
      { letter: "B", text: "The main engine only.", textPt: "Apenas o motor principal." },
      { letter: "C", text: "The gearbox only.", textPt: "Apenas a caixa de engrenagens." },
      { letter: "D", text: "The rudder.", textPt: "O leme." },
    ],
  },
  {
    id: 66,
    question: "The purpose of the rudder is to:",
    questionPt: "A finalidade do leme é:",
    answer: "A - Control the direction of the vessel.",
    answerPt: "Controlar a direção da embarcação.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Control the direction of the vessel.", textPt: "Controlar a direção da embarcação." },
      { letter: "B", text: "Propel the vessel.", textPt: "Propulsionar a embarcação." },
      { letter: "C", text: "Stabilize the vessel.", textPt: "Estabilizar a embarcação." },
      { letter: "D", text: "Anchor the vessel.", textPt: "Ancorar a embarcação." },
    ],
  },
  {
    id: 67,
    question: "The steering gear must be capable of turning the rudder from 35° port to 35° starboard within:",
    questionPt: "O aparelho de governo deve ser capaz de girar o leme de 35° bombordo a 35° estibordo em:",
    answer: "A - 28 seconds.",
    answerPt: "28 segundos.",
    correctOption: "A",
    options: [
      { letter: "A", text: "28 seconds.", textPt: "28 segundos." },
      { letter: "B", text: "60 seconds.", textPt: "60 segundos." },
      { letter: "C", text: "10 seconds.", textPt: "10 segundos." },
      { letter: "D", text: "5 seconds.", textPt: "5 segundos." },
    ],
  },
  {
    id: 68,
    question: "The emergency steering position is provided:",
    questionPt: "A posição de governo de emergência é fornecida:",
    answer: "A - In case of failure of the main steering control.",
    answerPt: "Em caso de falha do controle de governo principal.",
    correctOption: "A",
    options: [
      { letter: "A", text: "In case of failure of the main steering control.", textPt: "Em caso de falha do controle de governo principal." },
      { letter: "B", text: "For normal steering.", textPt: "Para governo normal." },
      { letter: "C", text: "For docking only.", textPt: "Apenas para atracação." },
      { letter: "D", text: "For anchoring.", textPt: "Para ancoragem." },
    ],
  },
  {
    id: 69,
    question: "The purpose of the bilge pump is to:",
    questionPt: "A finalidade da bomba de porão é:",
    answer: "A - Remove water from the bilges.",
    answerPt: "Remover água dos porões.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Remove water from the bilges.", textPt: "Remover água dos porões." },
      { letter: "B", text: "Supply cooling water.", textPt: "Fornecer água de resfriamento." },
      { letter: "C", text: "Transfer fuel.", textPt: "Transferir combustível." },
      { letter: "D", text: "Fill ballast.", textPt: "Encher lastro." },
    ],
  },
  {
    id: 70,
    question: "The purpose of the oily water separator alarm is to:",
    questionPt: "A finalidade do alarme do separador de água oleosa é:",
    answer: "A - Warn when the oil content exceeds 15 ppm.",
    answerPt: "Alertar quando o teor de óleo excede 15 ppm.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Warn when the oil content exceeds 15 ppm.", textPt: "Alertar quando o teor de óleo excede 15 ppm." },
      { letter: "B", text: "Warn when the pump is running.", textPt: "Alertar quando a bomba está funcionando." },
      { letter: "C", text: "Warn when the tank is empty.", textPt: "Alertar quando o tanque está vazio." },
      { letter: "D", text: "Warn when the filter is clean.", textPt: "Alertar quando o filtro está limpo." },
    ],
  },
  {
    id: 71,
    question: "The purpose of the sludge tank is to:",
    questionPt: "A finalidade do tanque de lodo é:",
    answer: "A - Store sludge from the purifier and fuel system.",
    answerPt: "Armazenar lodo do purificador e do sistema de combustível.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Store sludge from the purifier and fuel system.", textPt: "Armazenar lodo do purificador e do sistema de combustível." },
      { letter: "B", text: "Store fresh water.", textPt: "Armazenar água doce." },
      { letter: "C", text: "Store fuel oil.", textPt: "Armazenar óleo combustível." },
      { letter: "D", text: "Store lubricating oil.", textPt: "Armazenar óleo lubrificante." },
    ],
  },
  {
    id: 72,
    question: "The purpose of the fuel oil settling tank is to:",
    questionPt: "A finalidade do tanque de decantação de óleo combustível é:",
    answer: "A - Allow water and impurities to settle before the fuel is used.",
    answerPt: "Permitir que a água e as impurezas se depositem antes de o combustível ser usado.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Allow water and impurities to settle before the fuel is used.", textPt: "Permitir que a água e as impurezas se depositem antes de o combustível ser usado." },
      { letter: "B", text: "Store fuel for long periods.", textPt: "Armazenar combustível por longos períodos." },
      { letter: "C", text: "Heat the fuel.", textPt: "Aquecer o combustível." },
      { letter: "D", text: "Filter the fuel.", textPt: "Filtrar o combustível." },
    ],
  },
  {
    id: 73,
    question: "The fuel oil service tank supplies:",
    questionPt: "O tanque de serviço de óleo combustível fornece:",
    answer: "A - Fuel to the engine.",
    answerPt: "Combustível para o motor.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Fuel to the engine.", textPt: "Combustível para o motor." },
      { letter: "B", text: "Fuel to the settling tank.", textPt: "Combustível para o tanque de decantação." },
      { letter: "C", text: "Fuel to the sludge tank.", textPt: "Combustível para o tanque de lodo." },
      { letter: "D", text: "Fuel to the boiler only.", textPt: "Apenas combustível para a caldeira." },
    ],
  },
  {
    id: 74,
    question: "The purpose of the lubricating oil purifier is to:",
    questionPt: "A finalidade do purificador de óleo lubrificante é:",
    answer: "A - Remove water and impurities from the lubricating oil.",
    answerPt: "Remover água e impurezas do óleo lubrificante.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Remove water and impurities from the lubricating oil.", textPt: "Remover água e impurezas do óleo lubrificante." },
      { letter: "B", text: "Increase the oil pressure.", textPt: "Aumentar a pressão do óleo." },
      { letter: "C", text: "Cool the oil.", textPt: "Resfriar o óleo." },
      { letter: "D", text: "Add additives to the oil.", textPt: "Adicionar aditivos ao óleo." },
    ],
  },
  {
    id: 75,
    question: "The purpose of the crankcase oil mist detector is to:",
    questionPt: "A finalidade do detector de névoa de óleo do cárter é:",
    answer: "A - Detect oil mist and prevent crankcase explosion.",
    answerPt: "Detectar névoa de óleo e prevenir explosão no cárter.",
    correctOption: "A",
    options: [
      { letter: "A", text: "Detect oil mist and prevent crankcase explosion.", textPt: "Detectar névoa de óleo e prevenir explosão no cárter." },
      { letter: "B", text: "Detect fuel leaks.", textPt: "Detectar vazamentos de combustível." },
      { letter: "C", text: "Detect water in oil.", textPt: "Detectar água no óleo." },
      { letter: "D", text: "Measure oil viscosity.", textPt: "Medir a viscosidade do óleo." },
    ],
  },
];

// ============================================
// MAIN COMPONENT
// ============================================

export default function MachineryCoursePage() {
  const [openSections, setOpenSections] = useState({ definitions: true, questions: false });
  const [noteModal, setNoteModal] = useState({ isOpen: false, sectionTitle: "", noteContent: "" });
  const [savedNotes, setSavedNotes] = useState<Record<string, string>>({});

  const toggleSection = (section: "definitions" | "questions") => {
    setOpenSections({ ...openSections, [section]: !openSections[section] });
  };

  const openNoteModal = (sectionTitle: string) => {
    setNoteModal({ isOpen: true, sectionTitle, noteContent: savedNotes[sectionTitle] || "" });
  };

  const saveNote = (note: string) => {
    setSavedNotes((prev) => ({ ...prev, [noteModal.sectionTitle]: note }));
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.speechSynthesis.getVoices();
    }
  }, []);

  return (
    <div
      className="min-h-screen rounded-2xl py-16 px-6 bg-fixed"
      style={{
        backgroundImage: `url("/images/lesson1-86.jpg")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="max-w-6xl mx-auto bg-[#fff8f0] bg-opacity-95 rounded-[40px] p-10 shadow-lg">
        <div className="text-center mb-10">
          <h1 className="text-5xl font-bold text-[#7c2d12] mb-4">
            ⚙️Marine Machinery⚙️(Máquinas)
          </h1>
          <SpeakSentence
            text="Marine machinery definitions and exam questions for engine room operators."
            className="text-xl text-gray-700 max-w-3xl mx-auto"
          >
            📚 Marine machinery definitions and exam questions for engine room operators.
          </SpeakSentence>
        </div>

        {/* DEFINIÇÕES */}
        <div className="bg-white border-2 border-orange-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 KEY DEFINITIONS!</h2>
              <PencilIcon onClick={() => openNoteModal("Definitions")} />
            </div>
            <button
              onClick={() => toggleSection("definitions")}
              className="inline-block rounded-full bg-white/20 hover:bg-white/30 text-white px-6 py-2 text-sm transition-all duration-300"
            >
              {openSections.definitions ? "Ocultar" : "Mostrar"}
            </button>
          </div>

          {openSections.definitions && (
            <div className="p-8">
              <SpeakSentence
                text="Click on any term to hear its pronunciation in English."
                className="text-md text-gray-600 mb-4 italic"
              >
                🎧 Click on any term to hear its pronunciation in English.
              </SpeakSentence>

              <div className="space-y-6">
                {definitions.map((def, idx) => (
                  <div key={idx} className="bg-orange-50 rounded-xl p-5 border border-orange-200">
                    <div className="flex items-start gap-3">
                      <span className="text-orange-600 font-bold text-lg">#{idx + 1}</span>
                      <div className="flex-1">
                        <SpeakText
                          text={def.term}
                          className="text-orange-700 font-bold text-lg cursor-pointer block"
                        >
                          {def.term}
                        </SpeakText>
                        <div className="mt-2 text-gray-700">
                          <p className="font-medium">🇺🇸 English:</p>
                          <p className="text-sm italic">{def.english}</p>
                        </div>
                        <div className="mt-1 text-gray-700">
                          <p className="font-medium">🇧🇷 Português:</p>
                          <p className="text-sm italic">{def.portuguese}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* QUESTÕES */}
        <div className="bg-white border-2 border-orange-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white py-4 px-8 flex justify-between items-center">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold">🔹 EXAM QUESTIONS ({questions.length})</h2>
              <PencilIcon onClick={() => openNoteModal("All Questions")} />
            </div>
            <button
              onClick={() => toggleSection("questions")}
              className="inline-block rounded-full bg-white/20 hover:bg-white/30 text-white px-6 py-2 text-sm transition-all duration-300"
            >
              {openSections.questions ? "Ocultar" : "Mostrar todas"}
            </button>
          </div>

          {openSections.questions && (
            <div className="p-8">
              <SpeakSentence
                text="Click on each question to hear it spoken. Use the options or type your answer."
                className="text-md text-gray-600 mb-4 italic"
              >
                🎧 Click on each question to hear it spoken. Use the options or type your answer.
              </SpeakSentence>

              <div className="space-y-4">
                {questions.map((q, idx) => (
                  <QuestionItem key={q.id} q={q} index={idx} />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="text-center text-gray-500 text-sm mt-8">
          <p>⚙️ Marine Machinery Course - {questions.length} exam questions</p>
        </div>
      </div>

      <NoteModal
        isOpen={noteModal.isOpen}
        onClose={() => setNoteModal({ ...noteModal, isOpen: false })}
        sectionTitle={noteModal.sectionTitle}
        initialNote={noteModal.noteContent}
        onSave={saveNote}
      />
    </div>
  );
}