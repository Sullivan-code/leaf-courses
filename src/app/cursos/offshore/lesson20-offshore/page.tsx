"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Volume2 } from "lucide-react";

// ============================================
// SPEECH SYSTEM
// ============================================

interface SpeakTextProps {
  text: string;
  children?: React.ReactNode;
  className?: string;
}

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
          <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">
            Cancelar
          </button>
          <button
            onClick={() => { onSave(note); onClose(); }}
            className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full hover:from-purple-600 hover:to-purple-800 transition-all duration-300"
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
      className="ml-3 text-gray-400 hover:text-blue-500 transition-colors focus:outline-none"
      aria-label="Fazer anotações"
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
      </svg>
    </button>
  );
}

// ============================================
// MAIN COMPONENT
// ============================================

export default function DPCoursePage() {
  const router = useRouter();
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

  // ============================================
  // DEFINITIONS DATA
  // ============================================

  const definitions = [
    {
      term: "Dead Reckoning Mode (Model Control)",
      english:
        "A software function that maintains thruster output settings when there is a severe system failure, such as total loss of position or heading input to the system. The system continues to estimate the vessel's position based on the last known position, speed, and heading.",
      portuguese:
        "Uma função de software que mantém as configurações de saída do propulsor quando há uma falha grave do sistema, como a perda total da posição ou da entrada de rumo no sistema. O sistema continua estimando a posição da embarcação com base na última posição conhecida, velocidade e rumo.",
    },
    {
      term: "Provision of Redundancy",
      english:
        "The ability of a DP system to maintain position and heading subsequent to a single point failure. This is achieved by duplicating critical components (thrusters, power supplies, sensors, etc.) so that if one fails, another can take over.",
      portuguese:
        "A capacidade de um sistema DP de manter a posição e o rumo após uma falha de ponto único. Isso é alcançado duplicando componentes críticos (propulsores, fontes de alimentação, sensores, etc.) para que, se um falhar, outro possa assumir.",
    },
    {
      term: "DP Class 1 Vessel",
      english:
        "A vessel with a DP system that has no redundancy. If a single component in the DP system fails, the vessel may lose position and/or heading. No single failure is required to be withstood.",
      portuguese:
        "Uma embarcação com um sistema DP que não possui redundância. Se um único componente no sistema DP falhar, a embarcação pode perder posição e/ou rumo. Nenhuma falha única é necessária para ser suportada.",
    },
    {
      term: "Consequence Analysis (online)",
      english:
        "A software function that verifies continued thruster and power redundancy for DP Class 2 and 3 vessels. It performs calculations to verify that sufficient thrust is available to maintain position even after a single point failure.",
      portuguese:
        "Uma função de software que verifica a continuidade do propulsor e da redundância de energia para embarcações DP Classe 2 e 3. Ela realiza cálculos para verificar se há empuxo suficiente disponível para manter a posição mesmo após uma falha de ponto único.",
    },
    {
      term: "DGNSS / DGPS",
      english:
        "Differential Global Navigation Satellite System / Differential Global Positioning System. A position reference system that provides the DP system with a global position (latitude, longitude, or UTM coordinates). It uses ground-based reference stations to correct GPS signals, improving accuracy.",
      portuguese:
        "Sistema Global de Navegação por Satélite Diferencial / Sistema de Posicionamento Global Diferencial. Um sistema de referência de posição que fornece ao sistema DP uma posição global (latitude, longitude ou coordenadas UTM). Ele usa estações de referência terrestres para corrigir sinais GPS, melhorando a precisão.",
    },
    {
      term: "Severe System Failure / Total Loss",
      english:
        "A catastrophic failure in the DP system, such as total loss of position or heading input. When this occurs, the system enters Dead Reckoning mode, where the software maintains thruster output settings based on the mathematical model until the operator takes action.",
      portuguese:
        "Uma falha catastrófica no sistema DP, como a perda total da posição ou da entrada de rumo. Quando isso ocorre, o sistema entra no modo Dead Reckoning, onde o software mantém as configurações de saída do propulsor com base no modelo matemático até que o operador tome uma ação.",
    },
    {
      term: "FMEA (Failure Modes and Effects Analysis)",
      english:
        "A document which highlights failure modes of the DP system and their effects on operation. It is a systematic method for identifying potential failures in a system and assessing their impact. For DP vessels, it is used to design redundant systems and to train operators.",
      portuguese:
        "Um documento que destaca os modos de falha do sistema DP e seus efeitos na operação. É um método sistemático para identificar falhas potenciais em um sistema e avaliar seu impacto. Para embarcações DP, é usado para projetar sistemas redundantes e treinar operadores.",
    },
    {
      term: "Capability Diagram",
      english:
        "A tool for estimating the position-keeping capability of the ship under various environmental conditions (wind, waves, current). It shows the maximum environmental forces the vessel can withstand while maintaining position.",
      portuguese:
        "Uma ferramenta para estimar a capacidade de manutenção de posição do navio sob várias condições ambientais (vento, ondas, corrente). Mostra as forças ambientais máximas que a embarcação pode suportar enquanto mantém a posição.",
    },
    {
      term: "Power Management System (PMS)",
      english:
        "A system that manages the electrical power on a DP vessel. Its main function is to prevent blackouts by automatically starting and stopping generators, managing load, and shedding non-essential loads when necessary.",
      portuguese:
        "Um sistema que gerencia a energia elétrica em uma embarcação DP. Sua principal função é prevenir apagões iniciando e parando geradores automaticamente, gerenciando carga e descartando cargas não essenciais quando necessário.",
    },
    {
      term: "USBL (Ultra Short Baseline)",
      english:
        "An acoustic positioning system that determines position by measuring the range and bearing of a single transponder beacon from a vessel-mounted transducer array. The transducer array has a known geometry (short baseline) and measures the angle and distance to the beacon.",
      portuguese:
        "Um sistema de posicionamento acústico que determina a posição medindo o alcance e o rumo de um único transponder a partir de um conjunto de transdutores montado na embarcação. O conjunto de transdutores tem uma geometria conhecida (linha de base curta) e mede o ângulo e a distância até o beacon.",
    },
    {
      term: "LBL (Long Baseline)",
      english:
        "An acoustic positioning system that uses a single transducer on the vessel and a calibrated array of transponders located on the sea floor. The vessel measures distances to multiple transponders to determine its position relative to the array.",
      portuguese:
        "Um sistema de posicionamento acústico que utiliza um único transdutor na embarcação e um conjunto calibrado de transponders localizados no fundo do mar. A embarcação mede distâncias para múltiplos transponders para determinar sua posição em relação ao conjunto.",
    },
    {
      term: "HPR (Hydroacoustic Position Reference)",
      english:
        "An underwater acoustic positioning system that uses sound waves to determine the position of a vessel relative to a subsea beacon or transponder. Performance can be limited by acoustic conditions such as noise from thrusters, temperature layers, and bubbles.",
      portuguese:
        "Um sistema de posicionamento acústico subaquático que usa ondas sonoras para determinar a posição de uma embarcação em relação a um beacon ou transponder subaquático. O desempenho pode ser limitado por condições acústicas, como ruído de propulsores, camadas de temperatura e bolhas.",
    },
    {
      term: "Auto Position Mode",
      english:
        "A DP system mode where the system automatically controls the vessel's position and heading to maintain them as closely as possible to the set-point values. The system uses thrusters to counteract environmental forces and maintain the desired position.",
      portuguese:
        "Um modo do sistema DP onde o sistema controla automaticamente a posição e o rumo da embarcação para mantê-los o mais próximo possível dos valores de set-point. O sistema usa propulsores para neutralizar forças ambientais e manter a posição desejada.",
    },
    {
      term: "Control Gain",
      english:
        "A parameter in the DP control system that determines how aggressively the system responds to position errors. Increasing the gain makes the system respond faster but can cause instability. It is often increased when encountering higher wind or current conditions.",
      portuguese:
        "Um parâmetro no sistema de controle DP que determina quão agressivamente o sistema responde a erros de posição. Aumentar o ganho faz o sistema responder mais rapidamente, mas pode causar instabilidade. Geralmente é aumentado ao encontrar condições de vento ou corrente mais fortes.",
    },
    {
      term: "Sway, Surge, Yaw",
      english:
        "Three of the six degrees of freedom of a vessel. Sway is the lateral (side-to-side) movement. Surge is the longitudinal (forward-backward) movement. Yaw is the rotation around the vertical axis (heading). These three are controlled by the DP system.",
      portuguese:
        "Três dos seis graus de liberdade de uma embarcação. Sway é o movimento lateral (de um lado para o outro). Surge é o movimento longitudinal (para frente e para trás). Yaw é a rotação em torno do eixo vertical (rumo). Esses três são controlados pelo sistema DP.",
    },
  ];

  // ============================================
  // QUESTIONS DATA (all from the document)
  // ============================================

  interface Question {
    id: number | string;
    question: string;
    questionPt: string;
    answer: string;
    answerPt?: string;
    correctOption: string; // NOVO CAMPO: Define a letra correta de forma fixa
    options?: { letter: string; text: string; textPt?: string }[];
  }

  const questions: Question[] = [
    // Q1
    {
      id: 1,
      question: "Dynamic positioning can be defined as a system which?",
      questionPt: "O posicionamento dinâmico pode ser definido como um sistema que?",
      answer: "C - Automatically controls a vessel's position and heading exclusively by means of active thrust.",
      answerPt: "Controla automaticamente a posição e o rumo de uma embarcação exclusivamente por meio de thrust.",
      correctOption: "C",
      options: [
        { letter: "A", text: "Manually controls a vessel's position using anchors and complex mooring line deployments.", textPt: "Controla manualmente a posição de uma embarcação usando âncoras e implantações complexas de linhas de amarração." },
        { letter: "B", text: "Automatically controls a vessel's speed and course by adjusting the main propulsion engines.", textPt: "Controla automaticamente a velocidade e o curso de uma embarcação ajustando os motores de propulsão principais." },
        { letter: "C", text: "Automatically controls a vessel's position and heading exclusively by means of active thrust.", textPt: "Controla automaticamente a posição e o rumo de uma embarcação exclusivamente por meio de thrust." },
        { letter: "D", text: "Manually controls a vessel's thrusters for positioning by using a joystick interface and manual inputs.", textPt: "Controla manualmente os propulsores de uma embarcação para posicionamento usando uma interface de joystick e entradas manuais." },
      ],
    },
    // Q2
    {
      id: 2,
      question: "Which of the following include 4 of the 7 main elements of a DP system?",
      questionPt: "Qual dos seguintes inclui 4 dos 7 elementos principais de um sistema DP?",
      answer: "B - Thrusters, power supply, position reference system and sensors.",
      answerPt: "Thrusters, fonte de alimentação, sistema de referência de posição e sensores.",
      correctOption: "B",
      options: [
        { letter: "A", text: "Thrusters, power supply, gyro compass and a highly advanced DP computer system.", textPt: "Thrusters, fonte de alimentação, giroscópica e um sistema de computador DP altamente avançado." },
        { letter: "B", text: "Thrusters, power supply, position reference system and sensors.", textPt: "Thrusters, fonte de alimentação, sistema de referência de posição e sensores." },
        { letter: "C", text: "DP computer, sensors, thrusters and a manual joystick control panel for emergency use.", textPt: "Computador DP, sensores, thrusters e um painel de controle de joystick manual para uso de emergência." },
        { letter: "D", text: "Position reference, sensors, power supply and automated alarm systems for the bridge.", textPt: "Referência de posição, sensores, fonte de alimentação e sistemas de alarme automatizados para a ponte." },
      ],
    },
    // Q3
    {
      id: 3,
      question: "The Sway is determined from data from?",
      questionPt: "O SWAY é determinada a partir de dados de:",
      answer: "A - Position Reference systems (PRS).",
      answerPt: "Sistemas de referência de posição (PRS).",
      correctOption: "A",
      options: [
        { letter: "A", text: "Position Reference systems (PRS).", textPt: "Sistemas de referência de posição (PRS)." },
        { letter: "B", text: "Gyro Compass systems which provide the heading data to the DP system.", textPt: "Sistemas de bússola giroscópica que fornecem os dados de rumo para o sistema DP." },
        { letter: "C", text: "Wind sensors positioned high on the mast to measure environmental forces.", textPt: "Sensores de vento posicionados no alto do mastro para medir as forças ambientais." },
        { letter: "D", text: "Thruster feedback sensors that calculate the force applied to the hull.", textPt: "Sensores de feedback do propulsor que calculam a força aplicada ao casco." },
      ],
    },
    // Q4
    {
      id: 4,
      question: "Which of the '6 degrees of freedom' for movements of a ship are controlled by the DP system?",
      questionPt: "Quais dos '6 graus de liberdade' para movimentos de um navio são controlados pelo sistema DP?",
      answer: "D - Sway, Yaw and Surge.",
      answerPt: "Sway, Yaw e Surge.",
      correctOption: "D",
      options: [
        { letter: "A", text: "Surge, Heave and Sway are the three main axes controlled by the system.", textPt: "Surge, Heave e Sway são os três eixos principais controlados pelo sistema." },
        { letter: "B", text: "Sway, Pitch and Yaw are controlled to ensure the vessel remains completely stable.", textPt: "Sway, Pitch e Yaw são controlados para garantir que a embarcação permaneça completamente estável." },
        { letter: "C", text: "Surge, Roll and Yaw are monitored to prevent excessive rolling motion.", textPt: "Surge, Roll e Yaw são monitorados para evitar movimento excessivo de rolamento." },
        { letter: "D", text: "Sway, Yaw and Surge.", textPt: "Sway, Yaw e Surge." },
      ],
    },
    // Q5
    {
      id: 5,
      question: "With the DP system set to the 'Auto Position' mode, the system will?",
      questionPt: "Com o sistema DP configurado para o modo 'Posição Automática', o sistema irá?",
      answer: "B - Maintain the vessel's position and heading as closely as possible to the set-point values.",
      answerPt: "Manter a posição e o rumo da embarcação o mais próximo possível dos set-point de ajuste.",
      correctOption: "B",
      options: [
        { letter: "A", text: "Maintain the vessel's position only, while the heading must be manually controlled by the DPO.", textPt: "Manter apenas a posição da embarcação, enquanto o rumo deve ser controlado manualmente pelo DPO." },
        { letter: "B", text: "Maintain the vessel's position and heading as closely as possible to the set-point values.", textPt: "Manter a posição e o rumo da embarcação o mais próximo possível dos set-point de ajuste." },
        { letter: "C", text: "Allow the vessel to drift within a 10m radius to save fuel and reduce thruster wear.", textPt: "Permitir que a embarcação deriva dentro de um raio de 10m para economizar combustível e reduzir o desgaste do propulsor." },
        { letter: "D", text: "Follow a pre-defined track automatically without the need for position reference systems.", textPt: "Seguir uma trilha pré-definida automaticamente sem a necessidade de sistemas de referência de posição." },
      ],
    },
    // Q6
    {
      id: 6,
      question: "Under which of the following conditions may positioning be improved by increasing 'Control Gain'?",
      questionPt: "Sob quais das seguintes condições o posicionamento pode ser melhorado aumentando o 'Ganho de Controle'?",
      answer: "C - When encountering increased wind or current conditions.",
      answerPt: "Ao encontrar aumento de vento ou condições atuais.",
      correctOption: "C",
      options: [
        { letter: "A", text: "When the vessel is in calm conditions and experiencing minimal environmental forces.", textPt: "Quando a embarcação está em condições calmas e experimentando forças ambientais mínimas." },
        { letter: "B", text: "When the position reference system is unstable and providing erratic data to the computer.", textPt: "Quando o sistema de referência de posição está instável e fornecendo dados erráticos ao computador." },
        { letter: "C", text: "When encountering increased wind or current conditions.", textPt: "Ao encontrar aumento de vento ou condições atuais." },
        { letter: "D", text: "When the gyro compass has a significant heading error that needs immediate correction.", textPt: "Quando a giroscópica tem um erro de rumo significativo que precisa de correção imediata." },
      ],
    },
    // Q7
    {
      id: 7,
      question: "The DP current is determined by:",
      questionPt: "A corrente DP é determinada por:",
      answer: "A - Calculation using the mathematical model.",
      answerPt: "Cálculo utilizando o modelo matemático.",
      correctOption: "A",
      options: [
        { letter: "A", text: "Calculation using the mathematical model.", textPt: "Cálculo utilizando o modelo matemático." },
        { letter: "B", text: "The current meter physically installed on the hull of the vessel to measure water flow.", textPt: "O medidor de corrente fisicamente instalado no casco da embarcação para medir o fluxo de água." },
        { letter: "C", text: "The position reference system by measuring the drift over a specific period of time.", textPt: "O sistema de referência de posição medindo a deriva durante um período específico de tempo." },
        { letter: "D", text: "The wind sensor reading and calculating the aerodynamic drag on the superstructure.", textPt: "A leitura do sensor de vento e calculando o arrasto aerodinâmico na superestrutura." },
      ],
    },
    // Q8
    {
      id: 8,
      question: "A DP system is divided into seven major hardware elements. The user interface for the DPO is?",
      questionPt: "Um sistema DP é dividido em sete elementos principais de hardware. A interface do usuário para o DPO é?",
      answer: "A - DP Operator Station.",
      answerPt: "Estação Operação DP.",
      correctOption: "A",
      options: [
        { letter: "A", text: "DP Operator Station.", textPt: "Estação Operação DP." },
        { letter: "B", text: "DP Computer Console which processes all the mathematical algorithms.", textPt: "Console do Computador DP que processa todos os algoritmos matemáticos." },
        { letter: "C", text: "Joystick Control Panel used primarily for manual maneuvering operations.", textPt: "Painel de Controle Joystick usado principalmente para operações de manobra manual." },
        { letter: "D", text: "Thruster Control Interface that directly commands the propulsion units.", textPt: "Interface de Controle do Propulsor que comanda diretamente as unidades de propulsão." },
      ],
    },
    // Q9
    {
      id: 9,
      question: "A DP system is considered to have 'redundancy' when the vessel has?",
      questionPt: "Um sistema DP é considerado como tendo 'redundância' quando a embarcação possui?",
      answer: "D - The ability to maintain position and heading subsequent to a single point failure.",
      answerPt: "Capacidade de manter a posição e o rumo após uma falha de simples ponto.",
      correctOption: "D",
      options: [
        { letter: "A", text: "Two independent DP computers running identical software to cross-check calculations.", textPt: "Dois computadores DP independentes executando software idêntico para verificar cálculos cruzados." },
        { letter: "B", text: "Three gyro compasses providing highly accurate heading data to the control system.", textPt: "Três giroscópicas fornecendo dados de rumo altamente precisos para o sistema de controle." },
        { letter: "C", text: "Multiple position reference systems ensuring continuous and reliable position data.", textPt: "Múltiplos sistemas de referência de posição garantindo dados de posição contínuos e confiáveis." },
        { letter: "D", text: "The ability to maintain position and heading subsequent to a single point failure.", textPt: "Capacidade de manter a posição e o rumo após uma falha de simples ponto." },
      ],
    },
    // Q10
    {
      id: 10,
      question: "To understand the consequences of failure in any redundant part of a DP system onboard a DP 2 or 3 vessel, the DP operator should be familiar with?",
      questionPt: "Para compreender as consequências da falha em qualquer parte redundante de um sistema DP a bordo de uma embarcação DP 2 ou 3, o operador DP deve estar familiarizado com?",
      answer: "D - The failure modes and Effects Analysis (FMEA) document.",
      answerPt: "O documento de modos de falha e análise de efeitos (FMEA).",
      correctOption: "D",
      options: [
        { letter: "A", text: "The vessel's operational manual detailing standard procedures for normal operations.", textPt: "O manual operacional da embarcação detalhando procedimentos padrão para operações normais." },
        { letter: "B", text: "The DP system's user guide explaining how to navigate the software interface.", textPt: "O guia do usuário do sistema DP explicando como navegar na interface do software." },
        { letter: "C", text: "The thruster control manual providing instructions for maintenance and troubleshooting.", textPt: "O manual de controle do propulsor fornecendo instruções para manutenção e solução de problemas." },
        { letter: "D", text: "The failure modes and Effects Analysis (FMEA) document.", textPt: "O documento de modos de falha e análise de efeitos (FMEA)." },
      ],
    },
    // Q11
    {
      id: 11,
      question: "What is an FMEA with respect to a DP vessel?",
      questionPt: "O que é um FMEA em relação a uma embarcação DP?",
      answer: "B - A document which highlights failure modes of the DP system and their effects on operation.",
      answerPt: "Um documento que destaca os modos de falha do sistema DP e seus efeitos na operação.",
      correctOption: "B",
      options: [
        { letter: "A", text: "A comprehensive list of all spare parts for the DP system and their storage locations.", textPt: "Uma lista abrangente de todas as peças de reposição para o sistema DP e seus locais de armazenamento." },
        { letter: "B", text: "A document which highlights failure modes of the DP system and their effects on operation.", textPt: "Um documento que destaca os modos de falha do sistema DP e seus efeitos na operação." },
        { letter: "C", text: "The training manual provided to DP operators to learn how to handle emergency situations.", textPt: "O manual de treinamento fornecido aos operadores DP para aprender como lidar com situações de emergência." },
        { letter: "D", text: "The electrical schematic detailing the complex wiring of the DP system components.", textPt: "O esquema elétrico detalhando a fiação complexa dos componentes do sistema DP." },
      ],
    },
    // Q12
    {
      id: 12,
      question: "Should there be a severe system failure, such as the total loss of position or heading input to the system, a software function will maintain thruster output settings. This function is called?",
      questionPt: "Caso haja uma falha grave do sistema, como a perda total da posição ou da entrada de rumo no sistema, uma função do software manterá as configurações de saída do propulsor. Esta função é chamada:",
      answer: "B - Model control or Dead Reckoning mode.",
      answerPt: "Controle de modelo ou modo Dead Reckoning.",
      correctOption: "B",
      options: [
        { letter: "A", text: "Auto Position mode, which actively attempts to recover the vessel's previous position.", textPt: "Modo Posição Automática, que tenta ativamente recuperar a posição anterior da embarcação." },
        { letter: "B", text: "Model control or Dead Reckoning mode.", textPt: "Controle de modelo ou modo Dead Reckoning." },
        { letter: "C", text: "Emergency Stop mode, which immediately shuts down all thrusters to prevent accidents.", textPt: "Modo Parada de Emergência, que desliga imediatamente todos os propulsores para evitar acidentes." },
        { letter: "D", text: "Manual Override mode, allowing the operator to take direct joystick control of the vessel.", textPt: "Modo Substituição Manual, permitindo que o operador assuma o controle direto do joystick da embarcação." },
      ],
    },
    // Q13
    {
      id: 13,
      question: "If a DP system component fails, the loss of position and/or heading can be prevented by?",
      questionPt: "Se um componente do sistema DP falhar, a perda de posição e/ou rumo pode ser evitada por?",
      answer: "A - The provision of redundancy.",
      answerPt: "A provisão de redundância.",
      correctOption: "A",
      options: [
        { letter: "A", text: "The provision of redundancy.", textPt: "A provisão de redundância." },
        { letter: "B", text: "Switching immediately to manual control and using the joystick to compensate.", textPt: "Mudando imediatamente para controle manual e usando o joystick para compensar." },
        { letter: "C", text: "Reducing the environmental load by altering the vessel's heading into the wind.", textPt: "Reduzindo a carga ambiental alterando o rumo da embarcação contra o vento." },
        { letter: "D", text: "Increasing the control gain to force the remaining thrusters to work at maximum capacity.", textPt: "Aumentando o ganho de controle para forçar os propulsores restantes a trabalharem na capacidade máxima." },
      ],
    },
    // Q14
    {
      id: 14,
      question: "A DP Class 1 vessel?",
      questionPt: "Uma embarcação DP Classe 1?",
      answer: "D - May lose position and/or heading if a single component in the DP system fails.",
      answerPt: "Pode perder posição e/ou rumo se um único componente no sistema DP falhar.",
      correctOption: "D",
      options: [
        { letter: "A", text: "Has full redundancy for all components, ensuring complete safety during operations.", textPt: "Tem redundância total para todos os componentes, garantindo segurança completa durante as operações." },
        { letter: "B", text: "Can withstand any single point failure without losing its position or heading.", textPt: "Pode suportar qualquer falha de ponto único sem perder sua posição ou rumo." },
        { letter: "C", text: "Is not required to have a certified DP operator on the bridge at all times.", textPt: "Não é necessário ter um operador DP certificado na ponte o tempo todo." },
        { letter: "D", text: "May lose position and/or heading if a single component in the DP system fails.", textPt: "Pode perder posição e/ou rumo se um único componente no sistema DP falhar." },
      ],
    },
    // Q15
    {
      id: 15,
      question: "The online Consequence Analysis function?",
      questionPt: "A função on-line de Análise de Consequências:",
      answer: "B - Verifies continued thruster and power redundancy for DP Class 2 and 3 vessels.",
      answerPt: "Verifica a continuidade do propulsor e da redundância de energia para embarcações DP Classe 2 e 3.",
      correctOption: "B",
      options: [
        { letter: "A", text: "Calculates the optimum heading for maximum fuel efficiency during long DP operations.", textPt: "Calcula o melhor rumo para eficiência máxima de combustível durante longas operações de DP." },
        { letter: "B", text: "Verifies continued thruster and power redundancy for DP Class 2 and 3 vessels.", textPt: "Verifica a continuidade do propulsor e da redundância de energia para embarcações DP Classe 2 e 3." },
        { letter: "C", text: "Monitors the absolute position of the vessel at all times using satellite data.", textPt: "Monitora a posição absoluta da embarcação o tempo todo usando dados de satélite." },
        { letter: "D", text: "Controls the power management system to ensure generators are running efficiently.", textPt: "Controla o sistema de gerenciamento de energia para garantir que os geradores estejam funcionando de forma eficiente." },
      ],
    },
    // Q16
    {
      id: 16,
      question: "Under which DP vessel Equipment Class is it possible that loss of position may occur in the event of a single fault?",
      questionPt: "Sob qual classe de equipamento da embarcação DP é possível que ocorra perda de posição no caso de uma única falha?",
      answer: "A - Class 1.",
      answerPt: "Classe 1.",
      correctOption: "A",
      options: [
        { letter: "A", text: "Class 1.", textPt: "Classe 1." },
        { letter: "B", text: "Class 2, which features redundant systems to prevent this exact scenario.", textPt: "Classe 2, que apresenta sistemas redundantes para evitar este cenário exato." },
        { letter: "C", text: "Class 3, which is designed to withstand severe catastrophic failures.", textPt: "Classe 3, que é projetada para suportar falhas catastróficas graves." },
        { letter: "D", text: "All classes are equally susceptible to position loss during a single fault event.", textPt: "Todas as classes são igualmente suscetíveis à perda de posição durante um evento de falha única." },
      ],
    },
    // Q17
    {
      id: 17,
      question: "Which Position Reference System provides the DP system with a global position (i.e. Latitude and Longitude or UTM co-ordinates)?",
      questionPt: "Qual sistema de referência de posição fornece ao sistema DP uma posição global (ou seja, latitude e longitude ou coordenadas UTM)?",
      answer: "D - DGNSS / DGPS.",
      answerPt: "DGNSS / DGPS.",
      correctOption: "D",
      options: [
        { letter: "A", text: "Taut Wire system, which measures the angle and tension of a wire connected to the seabed.", textPt: "Sistema de fio tenso, que mede o ângulo e a tensão de um fio conectado ao fundo do mar." },
        { letter: "B", text: "Artemis system, which uses microwave radar to measure distance to a fixed platform.", textPt: "Sistema Artemis, que usa radar de micro-ondas para medir a distância até uma plataforma fixa." },
        { letter: "C", text: "HPR (Hydroacoustic) system, which uses sound waves to determine relative position.", textPt: "Sistema HPR (Hidroacústico), que usa ondas sonoras para determinar a posição relativa." },
        { letter: "D", text: "DGNSS / DGPS.", textPt: "DGNSS / DGPS." },
      ],
    },
    // Q18
    {
      id: 18,
      question: "What does the DP System use to calculate weighting (or confidence) for each Position Reference System?",
      questionPt: "O que o Sistema DP usa para calcular a ponderação (ou confiança) para cada Sistema de Referência de Posição?",
      answer: "D - Relative spread of fixes.",
      answerPt: "Distribuição relativa de correções.",
      correctOption: "D",
      options: [
        { letter: "A", text: "The age of the data, preferring older data for stability and filtering out new noise.", textPt: "A idade dos dados, preferindo dados mais antigos para estabilidade e filtrando novos ruídos." },
        { letter: "B", text: "The number of satellites visible to the receiver at any given time during the operation.", textPt: "O número de satélites visíveis para o receptor a qualquer momento durante a operação." },
        { letter: "C", text: "The absolute signal strength of the incoming data streams from the external sensors.", textPt: "A intensidade absoluta do sinal dos fluxos de dados de entrada dos sensores externos." },
        { letter: "D", text: "Relative spread of fixes.", textPt: "Distribuição relativa de correções." },
      ],
    },
    // Q19
    {
      id: 19,
      question: "A local Positioning Reference System is measuring from a local Reference Origin. Examples are?",
      questionPt: "Um Sistema de Referência de Posicionamento local está medindo a partir de uma Origem de Referência local. Exemplos são:",
      answer: "B - Artemis, Taut wire, Radius and Fanbeam.",
      answerPt: "Artemis, fio tenso, raio e fanbeam.",
      correctOption: "B",
      options: [
        { letter: "A", text: "DGPS, HPR and Gyro systems which provide global or heading references.", textPt: "DGPS, HPR e sistemas giroscópicos que fornecem referências globais ou de rumo." },
        { letter: "B", text: "Artemis, Taut wire, Radius and Fanbeam.", textPt: "Artemis, fio tenso, raio e fanbeam." },
        { letter: "C", text: "DGNSS, USBL and LBL which rely on satellite or acoustic triangulation.", textPt: "DGNSS, USBL e LBL que dependem de triangulação por satélite ou acústica." },
        { letter: "D", text: "GPS, Glonass and Galileo, which are all global navigation satellite systems.", textPt: "GPS, Glonass e Galileo, que são todos sistemas globais de navegação por satélite." },
      ],
    },
    // Q20
    {
      id: 20,
      question: "In a Hydroacoustic Position Reference (HPR) system, a response beacon is a device which?",
      questionPt: "Em um sistema de referência de posição hidroacústica (HPR), um sinalizador de resposta é um dispositivo que?",
      answer: "C - Is interrogated by electrical signal through cable, replying through-water.",
      answerPt: "É interrogado por sinal elétrico através de cabo, respondendo através da água.",
      correctOption: "C",
      options: [
        { letter: "A", text: "Transmits continuously without being interrogated, providing a constant acoustic signal.", textPt: "Transmite continuamente sem ser interrogado, fornecendo um sinal acústico constante." },
        { letter: "B", text: "Is interrogated acoustically and replies through a physical cable connected to the vessel.", textPt: "É interrogado acusticamente e responde através de um cabo físico conectado à embarcação." },
        { letter: "C", text: "Is interrogated by electrical signal through cable, replying through-water.", textPt: "É interrogado por sinal elétrico através de cabo, respondendo através da água." },
        { letter: "D", text: "Is a completely passive device that does not reply to any signals from the vessel.", textPt: "É um dispositivo completamente passivo que não responde a nenhum sinal da embarcação." },
      ],
    },
    // Q21
    {
      id: 21,
      question: "What has a major negative effect on sound propagation in water when using a Hydroacoustic Position Reference (HPR) system?",
      questionPt: "O que tem um grande efeito negativo na propagação do som na água quando se utiliza um sistema de referência de posição hidroacústica (HPR)?",
      answer: "C - Thruster noise.",
      answerPt: "Ruído do propulsor.",
      correctOption: "C",
      options: [
        { letter: "A", text: "Heavy rain falling on the surface of the water, creating surface agitation.", textPt: "Chuva forte caindo na superfície da água, criando agitação superficial." },
        { letter: "B", text: "Strong currents flowing rapidly beneath the vessel's hull.", textPt: "Correntes fortes fluindo rapidamente sob o casco da embarcação." },
        { letter: "C", text: "Thruster noise.", textPt: "Ruído do propulsor." },
        { letter: "D", text: "High waves causing the vessel to pitch and roll significantly.", textPt: "Ondas altas fazendo a embarcação jogar e rolar significativamente." },
      ],
    },
    // Q22
    {
      id: 22,
      question: "When using a Hydroacoustic Position Reference (HPR), acoustic reception is not adversely affected by?",
      questionPt: "Ao usar uma Referência de Posição Hidroacústica (HPR), a recepção acústica não é afetada negativamente por?",
      answer: "B - Heavy snowfall.",
      answerPt: "Forte chuvas / condições meteorológicas.",
      correctOption: "B",
      options: [
        { letter: "A", text: "Thruster noise generated by the dynamic positioning system maintaining station.", textPt: "Ruído do propulsor gerado pelo sistema de posicionamento dinâmico mantendo a estação." },
        { letter: "B", text: "Heavy snowfall.", textPt: "Forte chuvas / condições meteorológicas." },
        { letter: "C", text: "Bubbles from thrusters rising up and interfering with the acoustic path.", textPt: "Bolhas de propulsores subindo e interferindo no caminho acústico." },
        { letter: "D", text: "Temperature layers in the water causing refraction of the sound waves.", textPt: "Camadas de temperatura na água causando refração das ondas sonoras." },
      ],
    },
    // Q23
    {
      id: 23,
      question: "Ultra Short Baseline (USBL) Hydroacoustic positioning is determined by?",
      questionPt: "O posicionamento hidroacústico da linha de base ultra curta (USBL) é determinado por?",
      answer: "B - Range and bearing of a single transponder beacon.",
      answerPt: "Alcance e rumo de um único transponder.",
      correctOption: "B",
      options: [
        { letter: "A", text: "Distance to multiple transponders permanently installed on the sea floor.", textPt: "Distância para múltiplos transponders instalados permanentemente no fundo do mar." },
        { letter: "B", text: "Range and bearing of a single transponder beacon.", textPt: "Alcance e rumo de um único transponder." },
        { letter: "C", text: "GPS satellite signals corrected by a local ground-based reference station.", textPt: "Sinais de satélite GPS corrigidos por uma estação de referência local baseada em terra." },
        { letter: "D", text: "Wire angle and length measured by a taut wire deployed from the vessel.", textPt: "Ângulo e comprimento do fio medidos por um fio tenso implantado a partir da embarcação." },
      ],
    },
    // Q24
    {
      id: 24,
      question: "Which is the system that uses a single transducer and a calibrated array of transponders located on the sea floor?",
      questionPt: "Qual é o sistema que utiliza um único transdutor e um conjunto calibrado de transponders localizados no fundo do mar?",
      answer: "A - Long Baseline acoustic positioning (LBL).",
      answerPt: "Posicionamento acústico de linha de base longa (LBL).",
      correctOption: "A",
      options: [
        { letter: "A", text: "Long Baseline acoustic positioning (LBL).", textPt: "Posicionamento acústico de linha de base longa (LBL)." },
        { letter: "B", text: "Ultra Short Baseline (USBL) which uses a single transponder and a hull-mounted array.", textPt: "Linha de base ultra curta (USBL) que usa um único transponder e um conjunto montado no casco." },
        { letter: "C", text: "Short Baseline (SBL) which relies on multiple transducers mounted on the hull.", textPt: "Linha de base curta (SBL) que depende de múltiplos transdutores montados no casco." },
        { letter: "D", text: "DGPS which uses satellites to calculate the vessel's global position.", textPt: "DGPS que usa satélites para calcular a posição global da embarcação." },
      ],
    },
    // Q25
    {
      id: 25,
      question: "A DP system using the 'preferred' method of sensor allocation is fitted with two Gyro Compasses. Both are selected into the DP system and one is chosen as the 'preferred' Gyro. The system alerts you that there is a 'heading difference error' between the two Gyros. What would you do?",
      questionPt: "Um sistema DP usando o método 'preferencial' de alocação de sensores é equipado com duas giroscópicas. Ambas são selecionadas no sistema DP e uma é escolhida como o giro 'preferida'. O sistema alerta que há um erro de diferença de 'direção' entre as duas giros. O que você faria?",
      answer: "D - Investigate and correct as necessary.",
      answerPt: "Investigar e corrigir conforme necessário.",
      correctOption: "D",
      options: [
        { letter: "A", text: "Ignore the error and continue operations, as the system will automatically resolve it.", textPt: "Ignorar o erro e continuar as operações, pois o sistema o resolverá automaticamente." },
        { letter: "B", text: "Reset both gyros simultaneously to force them to align with each other.", textPt: "Reiniciar ambas as giroscópicas simultaneamente para forçá-las a se alinharem." },
        { letter: "C", text: "Switch immediately to manual heading control to avoid system failure.", textPt: "Mudar imediatamente para controle manual de rumo para evitar falha do sistema." },
        { letter: "D", text: "Investigate and correct as necessary.", textPt: "Investigar e corrigir conforme necessário." },
      ],
    },
    // Q26
    {
      id: 26,
      question: "What is a Capability Diagram?",
      questionPt: "O que é um diagrama de capacidade?",
      answer: "D - A tool for estimating the position-keeping capability of the ship.",
      answerPt: "Uma ferramenta para estimar a capacidade de manutenção de posição do navio.",
      correctOption: "D",
      options: [
        { letter: "A", text: "A detailed diagram showing the vessel's electrical system and power distribution.", textPt: "Um diagrama detalhado mostrando o sistema elétrico da embarcação e a distribuição de energia." },
        { letter: "B", text: "A chart displaying the vessel's maximum speed under various engine loads.", textPt: "Um gráfico exibindo a velocidade máxima da embarcação sob várias cargas do motor." },
        { letter: "C", text: "A map of the seabed around the vessel showing potential hazards and depths.", textPt: "Um mapa do fundo do mar ao redor da embarcação mostrando perigos potenciais e profundidades." },
        { letter: "D", text: "A tool for estimating the position-keeping capability of the ship.", textPt: "Uma ferramenta para estimar a capacidade de manutenção de posição do navio." },
      ],
    },
    // Q27
    {
      id: 27,
      question: "What is one disadvantage of a ship working using its DP system compared to being anchored?",
      questionPt: "Qual é a desvantagem de um navio trabalhar com seu sistema DP em comparação com estar ancorado?",
      answer: "C - Continually running thrusters are hazards for divers and ROV's.",
      answerPt: "Propulsores/Thrusters em funcionamento contínuo são perigos para mergulhadores e ROV's.",
      correctOption: "C",
      options: [
        { letter: "A", text: "Higher fuel consumption due to the need to run generators constantly.", textPt: "Maior consumo de combustível devido à necessidade de executar geradores constantemente." },
        { letter: "B", text: "More complex setup procedures requiring highly trained personnel.", textPt: "Procedimentos de configuração mais complexos que exigem pessoal altamente treinado." },
        { letter: "C", text: "Continually running thrusters are hazards for divers and ROV's.", textPt: "Propulsores em funcionamento contínuo são perigos para mergulhadores e ROV's." },
        { letter: "D", text: "Limited positioning accuracy compared to a traditional anchor spread.", textPt: "Precisão de posicionamento limitada em comparação com uma propagação de âncora tradicional." },
      ],
    },
    // Q28
    {
      id: 28,
      question: "For DP operations, how much setting time in Auto Position mode should normally be allowed before commencing work?",
      questionPt: "Para operações de DP, quanto tempo de configuração no modo de Posição Automática normalmente deve ser permitido antes de iniciar o trabalho?",
      answer: "B - 30 MINUTES.",
      answerPt: "30 MINUTOS.",
      correctOption: "B",
      options: [
        { letter: "A", text: "15 MINUTES, which is usually sufficient for the system to stabilize.", textPt: "15 MINUTOS, que geralmente é suficiente para o sistema estabilizar." },
        { letter: "B", text: "30 MINUTES.", textPt: "30 MINUTOS." },
        { letter: "C", text: "60 MINUTES, ensuring maximum safety and system acclimation.", textPt: "60 MINUTOS, garantindo segurança máxima e aclimatação do sistema." },
        { letter: "D", text: "10 MINUTES, allowing quick turnaround for time-critical operations.", textPt: "10 MINUTOS, permitindo uma rápida rotatividade para operações com tempo crítico." },
      ],
    },
    // Q29
    {
      id: 29,
      question: "In the Universal Transverse Mercator (UTM) system, how many Zones are there?",
      questionPt: "No sistema Universal Transverso de Mercator (UTM), quantas Zonas existem?",
      answer: "D - 60.",
      answerPt: "60.",
      correctOption: "D",
      options: [
        { letter: "A", text: "30, covering the globe from pole to pole.", textPt: "30, cobrindo o globo de pólo a pólo." },
        { letter: "B", text: "40, based on the latitudinal divisions.", textPt: "40, com base nas divisões latitudinais." },
        { letter: "C", text: "50, aligned with the major longitudinal lines.", textPt: "50, alinhados com as principais linhas longitudinais." },
        { letter: "D", text: "60.", textPt: "60." },
      ],
    },
    // Q30
    {
      id: 30,
      question: "On a Class I vessel, if the DP Console has a total loss of power while a vessel is on Auto DP, the DPO can control the vessel's thrusters by switching to?",
      questionPt: "Em uma embarcação Classe I, se o Console DP tem uma perda total de energia enquanto uma embarcação está no Auto DP, o DPO pode controlar os propulsores da embarcação alternando para:",
      answer: "B - Independent Joystick control.",
      answerPt: "Independent Joystick control.",
      correctOption: "B",
      options: [
        { letter: "A", text: "Manual control from the bridge using the main engine telegraph.", textPt: "Controle manual da ponte usando o telégrafo do motor principal." },
        { letter: "B", text: "Independent Joystick control.", textPt: "Independent Joystick control." },
        { letter: "C", text: "The backup DP computer located in the emergency switchboard room.", textPt: "O computador DP de backup localizado na sala do quadro de distribuição de emergência." },
        { letter: "D", text: "Emergency thrust control located on the local thruster panels.", textPt: "Controle de empuxo de emergência localizado nos painéis locais do propulsor." },
      ],
    },
    // Q31
    {
      id: 31,
      question: "When planning a DP operation for a location close to a fixed structure, one of the most important considerations is to:",
      questionPt: "Ao planejar uma operação de DP para um local próximo a uma estrutura fixa, uma das considerações mais importantes é:",
      answer: "C - Plan a reliable vessel escape route from the location.",
      answerPt: "Planeje uma rota de fuga confiável da embarcação.",
      correctOption: "C",
      options: [
        { letter: "A", text: "Ensure the vessel has enough fuel to maintain position for an extended period.", textPt: "Garantir que a embarcação tenha combustível suficiente para manter a posição por um período prolongado." },
        { letter: "B", text: "Confirm the position reference systems are working perfectly without any errors.", textPt: "Confirmar que os sistemas de referência de posição estão funcionando perfeitamente sem erros." },
        { letter: "C", text: "Plan a reliable vessel escape route from the location.", textPt: "Planeje uma rota de fuga confiável da embarcação." },
        { letter: "D", text: "Check the long-term weather forecast to ensure calm conditions prevail.", textPt: "Verificar a previsão do tempo de longo prazo para garantir que condições calmas prevaleçam." },
      ],
    },
    // Q33 (Note: Original skipped Q32)
    {
      id: 33,
      question: "The thruster on a DP vessel controls:",
      questionPt: "O propulsor em um controle de navio DP:",
      answer: "C - Surge, Sway and Yaw.",
      answerPt: "Surge, Sway e Yaw.",
      correctOption: "C",
      options: [
        { letter: "A", text: "Surge and Sway only, as Yaw is controlled by the rudders.", textPt: "Surge e Sway apenas, pois Yaw é controlado pelos lemes." },
        { letter: "B", text: "Heave and Pitch, compensating for wave motion.", textPt: "Heave e Pitch, compensando o movimento das ondas." },
        { letter: "C", text: "Surge, Sway and Yaw.", textPt: "Surge, Sway e Yaw." },
        { letter: "D", text: "Roll and Pitch to stabilize the vessel in rough seas.", textPt: "Roll e Pitch para estabilizar a embarcação em mares agitados." },
      ],
    },
    // Q34
    {
      id: 34,
      question: "If a Thruster (which is not connected to a shaft generator/alternator) fails to full force, the DPO should immediately:",
      questionPt: "Se um propulsor (que não está conectado a um gerador/alternador de eixo) falhar em força total, o DPO deve imediatamente:",
      answer: "B - Activate the Emergency stop for the failed thruster.",
      answerPt: "Ative a parada de emergência para o propulsor com falha.",
      correctOption: "B",
      options: [
        { letter: "A", text: "Increase the gain on the remaining thrusters to compensate for the loss.", textPt: "Aumentar o ganho nos propulsores restantes para compensar a perda." },
        { letter: "B", text: "Activate the Emergency stop for the failed thruster.", textPt: "Ative a parada de emergência para o propulsor com falha." },
        { letter: "C", text: "Switch to manual control and attempt to counter the thrust with a joystick.", textPt: "Mudar para controle manual e tentar contrariar o empuxo com um joystick." },
        { letter: "D", text: "Notify the captain and wait for further instructions before taking action.", textPt: "Notificar o capitão e aguardar mais instruções antes de tomar qualquer ação." },
      ],
    },
    // Q35
    {
      id: 35,
      question: "Why may 'Prohibited Azimuth Zones' or 'Azimuth Barring' still be required when only one Azimuth Thruster is fitted?",
      questionPt: "Por que 'Zonas de Azimute Proibidas' ou 'Azimute Barreira' ainda podem ser exigidas quando apenas um Propulsor de Azimute é instalado?",
      answer: "B - To prevent interference with acoustic devices on the hull such as Echo Sounder and Doppler Log transducers.",
      answerPt: "Para evitar interferência com dispositivos acústicos no casco, como sonda de eco e transdutores de log Doppler.",
      correctOption: "B",
      options: [
        { letter: "A", text: "To avoid collision with other vessels operating in the close vicinity.", textPt: "Para evitar colisão com outras embarcações operando nas proximidades." },
        { letter: "B", text: "To prevent interference with acoustic devices on the hull such as Echo Sounder and Doppler Log transducers.", textPt: "Para evitar interferência com dispositivos acústicos no casco, como sonda de eco e transdutores de log Doppler." },
        { letter: "C", text: "To improve fuel efficiency by restricting unnecessary thruster movements.", textPt: "Para melhorar a eficiência de combustível, restringindo movimentos desnecessários do propulsor." },
        { letter: "D", text: "To reduce thruster noise that could disturb marine life in the area.", textPt: "Para reduzir o ruído do propulsor que pode perturbar a vida marinha na área." },
      ],
    },
    // Q36
    {
      id: 36,
      question: "What determines the amount of thruster force used while operating in the joystick mode of operation?",
      questionPt: "O que determina a quantidade de força do propulsor usada durante a operação no modo joystick?",
      answer: "C - Joystick deflection and settings.",
      answerPt: "Deflexão do joystick e configurações.",
      correctOption: "C",
      options: [
        { letter: "A", text: "The environmental forces acting on the vessel calculated by the DP system.", textPt: "As forças ambientais que atuam na embarcação calculadas pelo sistema DP." },
        { letter: "B", text: "The position set-point entered into the system by the operator.", textPt: "O ponto de ajuste de posição inserido no sistema pelo operador." },
        { letter: "C", text: "Joystick deflection and settings.", textPt: "Deflexão do joystick e configurações." },
        { letter: "D", text: "The vessel's speed over ground and current drift parameters.", textPt: "A velocidade da embarcação sobre o solo e os parâmetros de deriva atual." },
      ],
    },
    // Q37
    {
      id: 37,
      question: "Which of the following affects the amount of thruster force used while maintaining station in the auto-position mode?",
      questionPt: "Qual dos itens a seguir afeta a quantidade de força do propulsor usada durante a manutenção da estação no modo auto-position?",
      answer: "A - Environmental forces acting on the vessel and excursion from set point, if any.",
      answerPt: "Forças ambientais atuando sobre a embarcação e excursão a partir de ponto fixo, se houver.",
      correctOption: "A",
      options: [
        { letter: "A", text: "Environmental forces acting on the vessel and excursion from set point, if any.", textPt: "Forças ambientais atuando sobre a embarcação e excursão a partir de ponto fixo, se houver." },
        { letter: "B", text: "The joystick deflection controlled manually by the DP operator.", textPt: "A deflexão do joystick controlada manualmente pelo operador de DP." },
        { letter: "C", text: "The heading set-point established prior to the operation.", textPt: "O ponto de ajuste de rumo estabelecido antes da operação." },
        { letter: "D", text: "The total number of thrusters available and their individual capacities.", textPt: "O número total de propulsores disponíveis e suas capacidades individuais." },
      ],
    },
    // Q38
    {
      id: 38,
      question: "A Thruster Bias mode can be selected:",
      questionPt: "Um modo Thruster Bias pode ser selecionado:",
      answer: "B - When azimuth thrusters continuously hunt for direction in low environmental conditions.",
      answerPt: "Quando os propulsores de azimute caçam continuamente a direção em baixas condições ambientais.",
      correctOption: "B",
      options: [
        { letter: "A", text: "When the vessel is in high wind conditions and needs maximum thrust.", textPt: "Quando a embarcação está em condições de vento forte e precisa de empuxo máximo." },
        { letter: "B", text: "When azimuth thrusters continuously hunt for direction in low environmental conditions.", textPt: "Quando os propulsores de azimute caçam continuamente a direção em baixas condições ambientais." },
        { letter: "C", text: "When the position reference system fails and the vessel must rely on backup.", textPt: "Quando o sistema de referência de posição falha e a embarcação deve confiar no backup." },
        { letter: "D", text: "When the vessel is in shallow water and thruster efficiency is reduced.", textPt: "Quando a embarcação está em águas rasas e a eficiência do propulsor é reduzida." },
      ],
    },
    // Q39
    {
      id: 39,
      question: "What is the minimum number of Thrusters required for a DP Class 2 vessel?",
      questionPt: "Qual é o número mínimo de propulsores necessários para uma embarcação DP Classe 2?",
      answer: "C - Two bow and two stern Thrusters.",
      answerPt: "Dois propulsores de proa e dois de popa.",
      correctOption: "C",
      options: [
        { letter: "A", text: "One bow and one stern Thruster, provided they are of high power.", textPt: "Um propulsor de proa e um de popa, desde que sejam de alta potência." },
        { letter: "B", text: "Two bow and one stern Thruster, arranged for redundancy.", textPt: "Dois propulsores de proa e um de popa, organizados para redundância." },
        { letter: "C", text: "Two bow and two stern Thrusters.", textPt: "Dois propulsores de proa e dois de popa." },
        { letter: "D", text: "Three thrusters total, distributed evenly across the hull.", textPt: "Três propulsores no total, distribuídos uniformemente pelo casco." },
      ],
    },
    // Q40
    {
      id: 40,
      question: "How do you increase thrust with a Fixed Pitch Propeller?",
      questionPt: "Como aumentar o empuxo com uma hélice de passo fixo?",
      answer: "A - By increasing the RPM.",
      answerPt: "Aumentando a RPM.",
      correctOption: "A",
      options: [
        { letter: "A", text: "By increasing the RPM.", textPt: "Aumentando a RPM." },
        { letter: "B", text: "By mechanically changing the propeller pitch using a hydraulic system.", textPt: "Alterando mecanicamente o passo da hélice usando um sistema hidráulico." },
        { letter: "C", text: "By changing the gear ratio in the transmission system.", textPt: "Alterando a relação de transmissão no sistema de transmissão." },
        { letter: "D", text: "By reducing the RPM to allow the propeller to bite more water.", textPt: "Reduzindo a RPM para permitir que a hélice morda mais água." },
      ],
    },
    // Q41
    {
      id: 41,
      question: "During DP operations, you receive a warning message which indicates that there will be insufficient thrust if you lose a certain thruster group. Which of the following options would be best in this situation?",
      questionPt: "Durante as operações de DP, você recebe uma mensagem de aviso que indica que haverá impulso insuficiente se você perder um determinado grupo de propulsores. Qual das seguintes opções seria melhor na situação?",
      answer: "B - Evaluate the prevailing environmental forces and change heading position if possible.",
      answerPt: "Avalie as forças ambientais predominantes e mude de posição se possível.",
      correctOption: "B",
      options: [
        { letter: "A", text: "Ignore the warning and continue operations, as it is likely just a software glitch.", textPt: "Ignorar o aviso e continuar as operações, pois provavelmente é apenas uma falha de software." },
        { letter: "B", text: "Evaluate the prevailing environmental forces and change heading position if possible.", textPt: "Avalie as forças ambientais predominantes e mude de posição se possível." },
        { letter: "C", text: "Increase the gain on all thrusters to force them to produce more power.", textPt: "Aumentar o ganho em todos os propulsores para forçá-los a produzir mais potência." },
        { letter: "D", text: "Stop operations immediately and abandon the station without hesitation.", textPt: "Parar as operações imediatamente e abandonar a estação sem hesitação." },
      ],
    },
    // Q42
    {
      id: 42,
      question: "During ROV operations, which of the DP Position Reference Systems could the ROV interact and possibly interfere with?",
      questionPt: "Durante as operações do ROV, qual dos Sistemas de Referência de Posição DP o ROV poderia interagir e possivelmente interferir?",
      answer: "C - HPR & Tautwire.",
      answerPt: "HPR e fio tensor.",
      correctOption: "C",
      options: [
        { letter: "A", text: "DGPS & DGNSS, which rely entirely on satellite signals.", textPt: "DGPS e DGNSS, que dependem inteiramente de sinais de satélite." },
        { letter: "B", text: "Artemis & Fanbeam, which use microwave and laser technology.", textPt: "Artemis e Fanbeam, que usam tecnologia de micro-ondas e laser." },
        { letter: "C", text: "HPR & Tautwire.", textPt: "HPR e fio tensor." },
        { letter: "D", text: "Gyro & Wind sensors, which are mounted high above the water.", textPt: "Sensores de giro e vento, que são montados bem acima da água." },
      ],
    },
    // Q43
    {
      id: 43,
      question: "Details of the vessel's DP system redundancy arrangements are contained in?",
      questionPt: "Os detalhes dos arranjos de redundância do sistema DP da embarcação estão contidos em?",
      answer: "C - The vessel's Failure Modes and Effects Analysis (FMEA) document.",
      answerPt: "Documento de Análise de Modos e Efeitos de Falha (FMEA) da embarcação.",
      correctOption: "C",
      options: [
        { letter: "A", text: "The vessel's operational manual, which covers standard operating procedures.", textPt: "O manual operacional da embarcação, que cobre os procedimentos operacionais padrão." },
        { letter: "B", text: "The DP system's user guide, which explains the software interface.", textPt: "O guia do usuário do sistema DP, que explica a interface do software." },
        { letter: "C", text: "The vessel's Failure Modes and Effects Analysis (FMEA) document.", textPt: "Documento de Análise de Modos e Efeitos de Falha (FMEA) da embarcação." },
        { letter: "D", text: "The thruster control manual, detailing maintenance and troubleshooting.", textPt: "O manual de controle do propulsor, detalhando manutenção e solução de problemas." },
      ],
    },
    // Q44
    {
      id: 44,
      question: "Before entering the 500m platform exclusion zone in order to conduct DP operations, it is important that?",
      questionPt: "Antes de entrar na zona de exclusão da plataforma de 500m para realizar operações de DP, é importante que:",
      answer: "A - Contingency planning to establish vessel escape routes has been completed.",
      answerPt: "O planejamento de contingência para estabelecer rotas de fuga das embarcações foi concluído.",
      correctOption: "A",
      options: [
        { letter: "A", text: "Contingency planning to establish vessel escape routes has been completed.", textPt: "O planejamento de contingência para estabelecer rotas de fuga das embarcações foi concluído." },
        { letter: "B", text: "The vessel's absolute position is verified by at least three separate systems.", textPt: "A posição absoluta da embarcação é verificada por pelo menos três sistemas separados." },
        { letter: "C", text: "All thrusters are fully operational and tested at maximum capacity.", textPt: "Todos os propulsores estão totalmente operacionais e testados na capacidade máxima." },
        { letter: "D", text: "The long-term weather forecast is highly favorable with no storms predicted.", textPt: "A previsão do tempo de longo prazo é altamente favorável, sem previsão de tempestades." },
      ],
    },
    // Q45
    {
      id: 45,
      question: "Performance of an HPR system is often limited by acoustic conditions in the water. What would be an example of such a condition?",
      questionPt: "O desempenho de um sistema HPR é frequentemente limitado por condições acústicas na água. O que seria um exemplo de tal condição?",
      answer: "D - Noise from vessel thrusters.",
      answerPt: "Ruído dos propulsores da embarcação.",
      correctOption: "D",
      options: [
        { letter: "A", text: "Strong wind on the surface creating large waves and vessel movement.", textPt: "Vento forte na superfície criando grandes ondas e movimento da embarcação." },
        { letter: "B", text: "Heavy rain causing surface agitation and reducing visibility.", textPt: "Chuva forte causando agitação superficial e reduzindo a visibilidade." },
        { letter: "C", text: "High waves causing the vessel to pitch and roll significantly.", textPt: "Ondas altas fazendo a embarcação jogar e rolar significativamente." },
        { letter: "D", text: "Noise from vessel thrusters.", textPt: "Ruído dos propulsores da embarcação." },
      ],
    },
    // Q46
    {
      id: 46,
      question: "Redundancy, with respect to vessel heading input can be achieved by fitting?",
      questionPt: "A redundância em relação à entrada do rumo da embarcação pode ser alcançada ajustando-se?",
      answer: "D - 3 or more gyro compasses.",
      answerPt: "3 ou mais giroscópicas.",
      correctOption: "D",
      options: [
        { letter: "A", text: "1 highly accurate gyro compass connected directly to the DP system.", textPt: "1 giroscópica altamente precisa conectada diretamente ao sistema DP." },
        { letter: "B", text: "2 gyro compasses that constantly cross-check each other's data.", textPt: "2 giroscópicas que verificam constantemente os dados uma da outra." },
        { letter: "C", text: "3 gyro compasses, providing a backup in case one fails.", textPt: "3 giroscópicas, fornecendo um backup caso uma falhe." },
        { letter: "D", text: "3 or more gyro compasses.", textPt: "3 ou mais giroscópicas." },
      ],
    },
    // Q47
    {
      id: 47,
      question: "One of the main functions of the Power Management System (PMS) is to?",
      questionPt: "Uma das principais funções do Sistema de Gerenciamento de Energia (PMS) é?",
      answer: "A - Prevent Blackouts.",
      answerPt: "Prevenir apagões.",
      correctOption: "A",
      options: [
        { letter: "A", text: "Prevent Blackouts.", textPt: "Prevenir apagões." },
        { letter: "B", text: "Control thrusters by adjusting their RPM and pitch directly.", textPt: "Controlar propulsores ajustando seu RPM e passo diretamente." },
        { letter: "C", text: "Manage the position reference systems and ensure they are calibrated.", textPt: "Gerenciar os sistemas de referência de posição e garantir que estejam calibrados." },
        { letter: "D", text: "Calculate the vessel's position using complex mathematical models.", textPt: "Calcular a posição da embarcação usando modelos matemáticos complexos." },
      ],
    },
    // Q48
    {
      id: 48,
      question: "Catastrophic failures within a DP system are avoided by?",
      questionPt: "Falhas catastróficas em um sistema DP são evitadas por?",
      answer: "A - Ensuring system redundancy to equipment Class 2 or 3.",
      answerPt: "Garantindo a redundância do sistema para equipamentos Classe 2 ou 3.",
      correctOption: "A",
      options: [
        { letter: "A", text: "Ensuring system redundancy to equipment Class 2 or 3.", textPt: "Garantindo a redundância do sistema para equipamentos Classe 2 ou 3." },
        { letter: "B", text: "Using only Class 1 equipment, which is simpler and less prone to complex errors.", textPt: "Usando apenas equipamentos Classe 1, que são mais simples e menos propensos a erros complexos." },
        { letter: "C", text: "Reducing the number of thrusters to minimize the points of failure.", textPt: "Reduzindo o número de propulsores para minimizar os pontos de falha." },
        { letter: "D", text: "Operating only in calm conditions where the vessel faces no environmental stress.", textPt: "Operando apenas em condições calmas, onde a embarcação não enfrenta estresse ambiental." },
      ],
    },
    // Q49
    {
      id: 49,
      question: "Catastrophic failures within a DP system are avoided through:",
      questionPt: "Falhas catastróficas em um sistema DP são evitadas através de:",
      answer: "A - The provision of redundancy.",
      answerPt: "A provisão de redundância.",
      correctOption: "A",
      options: [
        { letter: "A", text: "The provision of redundancy.", textPt: "A provisão de redundância." },
        { letter: "B", text: "Better maintenance schedules and frequent replacement of critical parts.", textPt: "Melhores cronogramas de manutenção e substituição frequente de peças críticas." },
        { letter: "C", text: "Using more powerful thrusters that can overcome any environmental condition.", textPt: "Usando propulsores mais potentes que podem superar qualquer condição ambiental." },
        { letter: "D", text: "Reducing the operation time to minimize the chance of system fatigue.", textPt: "Reduzindo o tempo de operação para minimizar a chance de fadiga do sistema." },
      ],
    },
    // Q50
    {
      id: 50,
      question: "Certain DP class notation require a program that monitors the directional necessary to maintain position under the prevailing environmental conditions, performing calculations to verify that sufficient thrust is available to maintain position in the event of a single point failure. This program is called:",
      questionPt: "Certas notações de classe DP requerem um programa que monitore o direcional necessário para manter a posição sob as condições ambientais predominantes, realizando cálculos para verificar se há empuxo suficiente disponível para manter a posição no evento de falha de um único ponto. O programa é chamado:",
      answer: "B - Consequence Analysis, and is required on class 2 or 3.",
      answerPt: "Análise de Consequências, e é obrigatório nas aulas 2 ou 3.",
      correctOption: "B",
      options: [
        { letter: "A", text: "Power Management System (PMS), which balances electrical loads on the vessel.", textPt: "Sistema de Gerenciamento de Energia (PMS), que equilibra as cargas elétricas na embarcação." },
        { letter: "B", text: "Consequence Analysis, and is required on class 2 or 3.", textPt: "Análise de Consequências, e é obrigatório nas aulas 2 ou 3." },
        { letter: "C", text: "Capability Diagram software, which predicts the vessel's limits in various weather.", textPt: "Software de Diagrama de Capacidade, que prevê os limites da embarcação em vários climas." },
        { letter: "D", text: "Dead Reckoning software, which estimates position when sensors fail completely.", textPt: "Software Dead Reckoning, que estima a posição quando os sensores falham completamente." },
      ],
    },
    // Q51
    {
      id: 51,
      question: "DP vessels are particularly vulnerable to power shortages and blackout conditions. To guard against these events resulting in a vessel drift-off, vessels of Equipment Class 2 and 3 must be fitted with:",
      questionPt: "As embarcações DP são particularmente vulneráveis a faltas de energia e condições de apagão. Para se proteger contra estes eventos que resultem no afastamento da embarcação, as embarcações das Classes de Equipamento 2 e 3 devem estar equipadas com:",
      answer: "C - Power Management systems (PMS).",
      answerPt: "Sistemas de gerenciamento de energia (PMS).",
      correctOption: "C",
      options: [
        { letter: "A", text: "Only extra generators that can automatically start up during a power dip.", textPt: "Apenas geradores extras que podem iniciar automaticamente durante uma queda de energia." },
        { letter: "B", text: "Only backup thrusters located in separate compartments to ensure survival.", textPt: "Apenas propulsores de backup localizados em compartimentos separados para garantir a sobrevivência." },
        { letter: "C", text: "Power Management systems (PMS).", textPt: "Sistemas de gerenciamento de energia (PMS)." },
        { letter: "D", text: "Consequence Analysis software integrated with the DP control system.", textPt: "Software de Análise de Consequências integrado ao sistema de controle DP." },
      ],
    },
    // Q52
    {
      id: 52,
      question: "A DP mode which allows a vessel to automatically follow an ROV is called:",
      questionPt: "Um modo DP que permite que uma embarcação siga automaticamente um ROV é chamado:",
      answer: "C - Follow-target or Follow-Sub.",
      answerPt: "Follow-target ou Follow-Sub.",
      correctOption: "C",
      options: [
        { letter: "A", text: "Auto-track mode, which guides the vessel along a pre-plotted survey line.", textPt: "Modo Auto-track, que guia a embarcação ao longo de uma linha de levantamento pré-traçada." },
        { letter: "B", text: "Position-hold mode, which locks the vessel into a specific coordinate.", textPt: "Modo Position-hold, que trava a embarcação em uma coordenada específica." },
        { letter: "C", text: "Follow-target or Follow-Sub.", textPt: "Follow-target ou Follow-Sub." },
        { letter: "D", text: "ROV-follow mode, utilizing the subsea acoustic positioning transponder.", textPt: "Modo ROV-follow, utilizando o transponder de posicionamento acústico subaquático." },
      ],
    },
    // Q53
    {
      id: 53,
      question: "When the DP system is in full automatic control of the vessel, the DP current is:",
      questionPt: "Quando o sistema DP está no controle automático total da embarcação, a corrente DP é:",
      answer: "A - Determined from the mathematical model.",
      answerPt: "Determinado a partir do modelo matemático.",
      correctOption: "A",
      options: [
        { letter: "A", text: "Determined from the mathematical model.", textPt: "Determinado a partir do modelo matemático." },
        { letter: "B", text: "Measured by a physical current meter located on the vessel's bow.", textPt: "Medido por um medidor de corrente físico localizado na proa da embarcação." },
        { letter: "C", text: "Calculated from wind data and the aerodynamic drag of the superstructure.", textPt: "Calculado a partir de dados de vento e do arrasto aerodinâmico da superestrutura." },
        { letter: "D", text: "Input manually by the DPO based on visual observations of the water.", textPt: "Inserido manualmente pelo DPO com base em observações visuais da água." },
      ],
    },
    // Q54
    {
      id: 54,
      question: "Which component is the most important part of a DP system?",
      questionPt: "Qual componente é a parte mais importante de um sistema de DP?",
      answer: "C - The Gyrocompass.",
      answerPt: "Giroscópica.",
      correctOption: "C",
      options: [
        { letter: "A", text: "The DP computer, which runs the complex mathematical algorithms.", textPt: "O computador DP, que executa os algoritmos matemáticos complexos." },
        { letter: "B", text: "The position reference system, which tells the vessel where it is.", textPt: "O sistema de referência de posição, que diz à embarcação onde ela está." },
        { letter: "C", text: "The Gyrocompass.", textPt: "Giroscópica." },
        { letter: "D", text: "The thrusters, which provide the physical force to move the vessel.", textPt: "Os propulsores, que fornecem a força física para mover a embarcação." },
      ],
    },
    // Q55
    {
      id: 55,
      question: "What information found on a DP system would a DPO use to determine the best heading to take to minimize power consumption and thruster loads?",
      questionPt: "Quais informações encontradas em um sistema de DP um DPO usaria para determinar o melhor título a ser tomado para minimizar consumo de energia e cargas do propulsor?",
      answer: "C - Wind/DP current speed and direction.",
      answerPt: "Velocidade e direção da corrente de vento/DP.",
      correctOption: "C",
      options: [
        { letter: "A", text: "The gyro heading and the vessel's rate of turn indicators.", textPt: "O rumo da giroscópica e os indicadores de taxa de giro da embarcação." },
        { letter: "B", text: "The vessel's speed over ground and the current position set-point.", textPt: "A velocidade da embarcação sobre o solo e o ponto de ajuste da posição atual." },
        { letter: "C", text: "Wind/DP current speed and direction.", textPt: "Velocidade e direção da corrente de vento/DP." },
        { letter: "D", text: "The position reference accuracy and the age of the position fixes.", textPt: "A precisão da referência de posição e a idade das correções de posição." },
      ],
    },
    // Q56
    {
      id: 56,
      question: "What is a vessel model?",
      questionPt: "O que é um modelo de embarcação?",
      answer: "C - A mathematical description of how the vessel reacts to the forces acting upon it.",
      answerPt: "Uma descrição matemática de como o navio reage às forças que agem sobre ele.",
      correctOption: "C",
      options: [
        { letter: "A", text: "A 3D representation of the vessel used for training and visualization.", textPt: "Uma representação 3D da embarcação usada para treinamento e visualização." },
        { letter: "B", text: "A physical scale model of the vessel used in towing tanks for testing.", textPt: "Um modelo físico em escala da embarcação usado em tanques de reboque para testes." },
        { letter: "C", text: "A mathematical description of how the vessel reacts to the forces acting upon it.", textPt: "Uma descrição matemática de como o navio reage às forças que agem sobre ele." },
        { letter: "D", text: "A diagram detailing the structural integrity and hull design of the vessel.", textPt: "Um diagrama detalhando a integridade estrutural e o projeto do casco da embarcação." },
      ],
    },
    // Q57
    {
      id: 57,
      question: "What is the purpose of the 'Wind Feed Forward' facility?",
      questionPt: "Qual é o objetivo da instalação 'Wind Feed Forward'?",
      answer: "B - Detecting rapid changes in wind force and providing an immediate opposing thrust.",
      answerPt: "Detectar mudanças rápidas na força do vento e fornecer um impulso oposto imediato.",
      correctOption: "B",
      options: [
        { letter: "A", text: "To measure wind speed and direction for accurate weather forecasting.", textPt: "Para medir a velocidade e direção do vento para previsão precisa do tempo." },
        { letter: "B", text: "Detecting rapid changes in wind force and providing an immediate opposing thrust.", textPt: "Detectar mudanças rápidas na força do vento e fornecer um impulso oposto imediato." },
        { letter: "C", text: "To reduce fuel consumption by optimizing the vessel's heading over time.", textPt: "Para reduzir o consumo de combustível otimizando o rumo da embarcação ao longo do tempo." },
        { letter: "D", text: "To calibrate the wind sensors and ensure they are reading accurately.", textPt: "Para calibrar os sensores de vento e garantir que eles estejam lendo com precisão." },
      ],
    },
    // Q58
    {
      id: 58,
      question: "As a general rule, control of what axis will receive priority for thrust allocation when in DP mode?",
      questionPt: "Como regra geral, o controle de qual eixo receberá prioridade para alocação de empuxo quando no modo DP?",
      answer: "C - Yaw.",
      answerPt: "Yaw.",
      correctOption: "C",
      options: [
        { letter: "A", text: "Surge, as it is the primary direction of movement for most vessels.", textPt: "Surge, pois é a direção principal de movimento para a maioria das embarcações." },
        { letter: "B", text: "Sway, to prevent the vessel from drifting sideways into structures.", textPt: "Sway, para evitar que a embarcação derive lateralmente para dentro de estruturas." },
        { letter: "C", text: "Yaw.", textPt: "Yaw." },
        { letter: "D", text: "All axes equally, ensuring a balanced distribution of thrust.", textPt: "Todos os eixos igualmente, garantindo uma distribuição equilibrada de empuxo." },
      ],
    },
    // Q59
    {
      id: 59,
      question: "Which of the following are sensors that may be used in a DP system?",
      questionPt: "Quais dos seguintes sensores podem ser usados em um sistema DP?",
      answer: "A - Gyro compass.",
      answerPt: "Giroscópica.",
      correctOption: "A",
      options: [
        { letter: "A", text: "Gyro compass.", textPt: "Giroscópica." },
        { letter: "B", text: "Barometer, used for measuring atmospheric pressure.", textPt: "Barômetro, usado para medir a pressão atmosférica." },
        { letter: "C", text: "Thermometer, used for measuring air and water temperature.", textPt: "Termômetro, usado para medir a temperatura do ar e da água." },
        { letter: "D", text: "Hygrometer, used for measuring the humidity of the air.", textPt: "Hidrômetro, usado para medir a umidade do ar." },
      ],
    },
    // Q60
    {
      id: 60,
      question: "Which of the following statements is correct with respect to a vessel under Auto-DP control?",
      questionPt: "Qual das afirmações a seguir está correta em relação a uma embarcação sob controle Auto-DP?",
      answer: "A - The DPO can use the DP system to achieve automatic change of position or heading.",
      answerPt: "O DPO pode usar o sistema DP para conseguir a mudança automática de posição ou cabeçalho.",
      correctOption: "A",
      options: [
        { letter: "A", text: "The DPO can use the DP system to achieve automatic change of position or heading.", textPt: "O DPO pode usar o sistema DP para conseguir a mudança automática de posição ou cabeçalho." },
        { letter: "B", text: "The DPO cannot change the heading in Auto-DP mode without switching to manual.", textPt: "O DPO não pode mudar o rumo no modo Auto-DP sem mudar para manual." },
        { letter: "C", text: "The vessel cannot change position automatically and must be driven manually.", textPt: "A embarcação não pode mudar de posição automaticamente e deve ser conduzida manualmente." },
        { letter: "D", text: "The system only maintains heading, not position, which requires manual input.", textPt: "O sistema mantém apenas o rumo, não a posição, o que requer entrada manual." },
      ],
    },
    // Q61
    {
      id: 61,
      question: "What is required to enable auto-heading control while in Joystick mode?",
      questionPt: "O que é necessário para ativar o controle de direção automática no modo Joystick?",
      answer: "C - Gyrocompass input.",
      answerPt: "Entrada da giroscópica.",
      correctOption: "C",
      options: [
        { letter: "A", text: "Wind sensor input to calculate the environmental forces on the hull.", textPt: "Entrada do sensor de vento para calcular as forças ambientais no casco." },
        { letter: "B", text: "Position reference input to determine the vessel's exact location.", textPt: "Entrada de referência de posição para determinar a localização exata da embarcação." },
        { letter: "C", text: "Gyrocompass input.", textPt: "Entrada da giroscópica." },
        { letter: "D", text: "Speed log input to measure the vessel's forward and lateral velocity.", textPt: "Entrada do speed log para medir a velocidade para frente e lateral da embarcação." },
      ],
    },
    // Q62
    {
      id: 62,
      question: "Which one of the following degrees of freedom is monitored (but NOT controlled) by the DP system?",
      questionPt: "Qual dos seguintes graus de liberdade é monitorado (mas NÃO controlado) pelo sistema DP?",
      answer: "A - Pitch.",
      answerPt: "Pitch.",
      correctOption: "A",
      options: [
        { letter: "A", text: "Pitch.", textPt: "Pitch." },
        { letter: "B", text: "Yaw, which is crucial for maintaining the vessel's heading.", textPt: "Yaw, que é crucial para manter o rumo da embarcação." },
        { letter: "C", text: "Sway, which prevents lateral drift during station keeping.", textPt: "Sway, que evita a deriva lateral durante a manutenção da estação." },
        { letter: "D", text: "Surge, which controls the forward and backward movement.", textPt: "Surge, que controla o movimento para frente e para trás." },
      ],
    },
    // Q63
    {
      id: 63,
      question: "When a vessel is operating in Auto-DP mode, how is the vessel's heading controlled?",
      questionPt: "Quando uma embarcação está operando no modo Auto-DP, como a direção da embarcação é controlada?",
      answer: "D - Automatically by the system.",
      answerPt: "Automaticamente pelo sistema.",
      correctOption: "D",
      options: [
        { letter: "A", text: "Manually by the DPO using the joystick or heading dial.", textPt: "Manualmente pelo DPO usando o joystick ou o botão de rumo." },
        { letter: "B", text: "By the wind sensor, which aligns the vessel to minimize wind resistance.", textPt: "Pelo sensor de vento, que alinha a embarcação para minimizar a resistência do vento." },
        { letter: "C", text: "By the position reference system, which calculates the optimal heading.", textPt: "Pelo sistema de referência de posição, que calcula o rumo ideal." },
        { letter: "D", text: "Automatically by the system.", textPt: "Automaticamente pelo sistema." },
      ],
    },
    // Q64
    {
      id: 64,
      question: "About what point does a DP vessel rotate when changing heading?",
      questionPt: "Em que ponto um navio DP gira ao mudar de direção?",
      answer: "C - The vessel's Centre of Rotation.",
      answerPt: "Centro de Rotação da embarcação.",
      correctOption: "C",
      options: [
        { letter: "A", text: "The vessel's centre of gravity, which is the balance point of the ship.", textPt: "O centro de gravidade da embarcação, que é o ponto de equilíbrio do navio." },
        { letter: "B", text: "The vessel's centre of buoyancy, determined by the submerged hull volume.", textPt: "O centro de flutuação da embarcação, determinado pelo volume do casco submerso." },
        { letter: "C", text: "The vessel's Centre of Rotation.", textPt: "Centro de Rotação da embarcação." },
        { letter: "D", text: "The DP reference point, which is usually located on the bridge.", textPt: "O ponto de referência DP, que geralmente está localizado na ponte." },
      ],
    },
    // Q65
    {
      id: 65,
      question: "The value of the DP Current as shown on the DP screen may be inaccurate. A possible reason for this is:",
      questionPt: "O valor da corrente DP conforme mostrado na tela DP pode ser impreciso. Uma possível razão para isso é:",
      answer: "B - An unknown external force acting on the vessel and/or an unmeasured error within the DP System.",
      answerPt: "Uma força externa desconhecida atuando sobre o navio e/ou um erro não medido dentro do sistema DP.",
      correctOption: "B",
      options: [
        { letter: "A", text: "The wind sensor is faulty and providing incorrect data to the control system.", textPt: "O sensor de vento está com defeito e fornecendo dados incorretos ao sistema de controle." },
        { letter: "B", text: "An unknown external force acting on the vessel and/or an unmeasured error within the DP System.", textPt: "Uma força externa desconhecida atuando sobre o navio e/ou um erro não medido dentro do sistema DP." },
        { letter: "C", text: "The gyro compass is drifting, causing the system to lose its heading reference.", textPt: "A giroscópica está derivando, fazendo o sistema perder sua referência de rumo." },
        { letter: "D", text: "The position reference system is inaccurate and providing false position data.", textPt: "O sistema de referência de posição está impreciso e fornecendo dados de posição falsos." },
      ],
    },
    // Q66
    {
      id: 66,
      question: "What is the main purpose of Dynamic Positioning?",
      questionPt: "Qual o principal objetivo do Posicionamento Dinâmico?",
      answer: "B - To allow a vessel to maintain a fixed position and heading exclusively by means of active thrust.",
      answerPt: "Permitir que uma embarcação mantenha uma posição e direção fixas exclusivamente por meio de thrust.",
      correctOption: "B",
      options: [
        { letter: "A", text: "To navigate the vessel safely from one point to another in open water.", textPt: "Para navegar a embarcação com segurança de um ponto a outro em águas abertas." },
        { letter: "B", text: "To allow a vessel to maintain a fixed position and heading exclusively by means of active thrust.", textPt: "Permitir que uma embarcação mantenha uma posição e direção fixas exclusivamente por meio de thrust." },
        { letter: "C", text: "To anchor the vessel securely in deep water where traditional anchors fail.", textPt: "Para ancorar a embarcação com segurança em águas profundas onde as âncoras tradicionais falham." },
        { letter: "D", text: "To avoid collisions with other vessels by automatically steering away.", textPt: "Para evitar colisões com outras embarcações, afastando-se automaticamente." },
      ],
    },
    // Q67
    {
      id: 67,
      question: "A floating vessel has six degrees of freedom, three of which can be controlled by a Dynamic Positioning system. One of these three does not depend on the input of a position reference system (PRS). Which is it?",
      questionPt: "Uma embarcação flutuante tem seis graus de liberdade, três dos quais podem ser controlados por um sistema de Posicionamento Dinâmico. Um desses três não depende da entrada de um sistema de referência de posição (PRS). Qual é?",
      answer: "C - Yaw.",
      answerPt: "Yaw.",
      correctOption: "C",
      options: [
        { letter: "A", text: "Surge, which requires PRS to know the forward position.", textPt: "Surge, que requer PRS para saber a posição para frente." },
        { letter: "B", text: "Sway, which requires PRS to know the lateral position.", textPt: "Sway, que requer PRS para saber a posição lateral." },
        { letter: "C", text: "Yaw.", textPt: "Yaw." },
        { letter: "D", text: "Heave, which is monitored but not controlled by the DP.", textPt: "Heave, que é monitorado, mas não controlado pelo DP." },
      ],
    },
    // Q68
    {
      id: 68,
      question: "What would be a disadvantage of a DP system over anchored vessel control?",
      questionPt: "Qual seria a desvantagem de um sistema de DP em relação ao controle de embarcações ancoradas?",
      answer: "C - Continually running thrusters are hazards for divers and ROVs.",
      answerPt: "Propulsores em funcionamento contínuo são perigos para mergulhadores e ROVs.",
      correctOption: "C",
      options: [
        { letter: "A", text: "Higher fuel consumption due to the constant need for power generation.", textPt: "Maior consumo de combustível devido à necessidade constante de geração de energia." },
        { letter: "B", text: "More complex setup procedures requiring highly trained DP operators.", textPt: "Procedimentos de configuração mais complexos que exigem operadores de DP altamente treinados." },
        { letter: "C", text: "Continually running thrusters are hazards for divers and ROVs.", textPt: "Propulsores em funcionamento contínuo são perigos para mergulhadores e ROVs." },
        { letter: "D", text: "Limited positioning accuracy compared to a well-set anchor spread.", textPt: "Precisão de posicionamento limitada em comparação com uma propagação de âncora bem definida." },
      ],
    },
    // Q69
    {
      id: 69,
      question: "Some DP vessels are fitted with draught sensors, enabling continuous draught feedback to the DP system. This is to allow:",
      questionPt: "Alguns navios DP são equipados com sensores de calado, permitindo o feedback contínuo do calado para o sistema DP. Isso é para permitir:",
      answer: "B - Continuous update of the vessel model regarding changes to vessel mass.",
      answerPt: "Atualização contínua do modelo do navio quanto às alterações na massa do navio.",
      correctOption: "B",
      options: [
        { letter: "A", text: "Accurate cargo loading calculations to prevent overloading the vessel.", textPt: "Cálculos precisos de carga para evitar a sobrecarga da embarcação." },
        { letter: "B", text: "Continuous update of the vessel model regarding changes to vessel mass.", textPt: "Atualização contínua do modelo do navio quanto às alterações na massa do navio." },
        { letter: "C", text: "Better fuel efficiency by optimizing the trim of the vessel.", textPt: "Melhor eficiência de combustível otimizando o trim da embarcação." },
        { letter: "D", text: "Improved position reference accuracy by correcting for antenna height.", textPt: "Precisão aprimorada da referência de posição corrigindo a altura da antena." },
      ],
    },
    // Q70
    {
      id: 70,
      question: "A vessel is preparing to commence DP operations in shallow water. A number of additional considerations arise. Which of the following is NOT a significant factor in shallow-water operations?",
      questionPt: "Uma embarcação se prepara para iniciar as operações do DP em águas rasas. Algumas considerações adicionais surgem. Qual dos seguintes fatores NÃO é significativo em operações em águas rasas?",
      answer: "A - Hydro acoustic Position references have increased horizontal range in shallow water.",
      answerPt: "As referências de posição hidroacústica têm alcance horizontal aumentado em águas rasas.",
      correctOption: "A",
      options: [
        { letter: "A", text: "Hydro acoustic Position references have increased horizontal range in shallow water.", textPt: "As referências de posição hidroacústica têm alcance horizontal aumentado em águas rasas." },
        { letter: "B", text: "Thruster efficiency may be reduced due to the interaction with the seabed.", textPt: "A eficiência do propulsor pode ser reduzida devido à interação com o fundo do mar." },
        { letter: "C", text: "There is an increased risk of the vessel grounding or touching bottom.", textPt: "Há um risco aumentado de a embarcação encalhar ou tocar o fundo." },
        { letter: "D", text: "Position reference systems may have limited accuracy due to signal reflection.", textPt: "Os sistemas de referência de posição podem ter precisão limitada devido à reflexão do sinal." },
      ],
    },
    // Q71
    {
      id: 71,
      question: "A DP-capable drilling rig is engaged in drilling operations in deep water. The DP system is selected into the 'Riser Angle Mode' for positioning. Position reference is from dual DGPS and an acoustic system. Riser angle data is provided:",
      questionPt: "Uma sonda de perfuração com capacidade de DP está envolvida em operações de perfuração em águas profundas. O sistema DP é selecionado no 'Modo de ângulo de riser' para posicionamento. A referência de posição é a partir de DGPS duplo e um sistema acústico. Dados de ângulo do riser são fornecidos:",
      answer: "B - By angle sensors located at the wellhead.",
      answerPt: "Por sensores angulares localizados na cabeça do poço.",
      correctOption: "B",
      options: [
        { letter: "A", text: "By the DP computer calculating the theoretical angle based on thrust.", textPt: "Pelo computador DP calculando o ângulo teórico com base no empuxo." },
        { letter: "B", text: "By angle sensors located at the wellhead.", textPt: "Por sensores angulares localizados na cabeça do poço." },
        { letter: "C", text: "By the acoustic positioning system measuring the distance to the riser.", textPt: "Pelo sistema de posicionamento acústico medindo a distância até o riser." },
        { letter: "D", text: "Manually by the DPO observing the riser tension on the monitors.", textPt: "Manualmente pelo DPO observando a tensão do riser nos monitores." },
      ],
    },
    // Q72
    {
      id: 72,
      question: "A vessel has completed her approach to a worksite which is close alongside a fixed platform. She is in her final working position. Before giving the 'green light' allowing commencement of ROV operations it is essential that:",
      questionPt: "Uma embarcação completou sua aproximação a um canteiro de obras que fica próximo a uma plataforma fixa. Ela está em sua posição final de trabalho. Antes de dar a 'luz verde' que permite o início das operações de ROV, é essencial que:",
      answer: "C - 30 minutes settling time be allowed.",
      answerPt: "Tempo de assentamento de 30 minutos.",
      correctOption: "C",
      options: [
        { letter: "A", text: "The thrusters are fully operational and tested at maximum capacity.", textPt: "Os propulsores estão totalmente operacionais e testados na capacidade máxima." },
        { letter: "B", text: "The position reference systems are calibrated against a known fixed point.", textPt: "Os sistemas de referência de posição estão calibrados em relação a um ponto fixo conhecido." },
        { letter: "C", text: "30 minutes settling time be allowed.", textPt: "Tempo de assentamento de 30 minutos." },
        { letter: "D", text: "The wind speed is steadily below 15 knots with no gusts expected.", textPt: "A velocidade do vento está constantemente abaixo de 15 nós, sem rajadas esperadas." },
      ],
    },
    // Q73
    {
      id: 73,
      question: "A cable vessel is engaged in ploughing operations, and is following a pre-determined track. The vessel under the control of the DP system is selected into 'Auto-track' mode. If feedback data from the plough hawser tension sensor becomes inaccurate, then the probable result will be:",
      questionPt: "Uma embarcação de cabo está envolvida em operações de aração e está seguindo uma trilha pré-determinada. O navio sob o controle do sistema DP é selecionado no modo 'Auto-track'. Se os dados de feedback do sensor de tensão do arado se tornarem imprecisos, o resultado provável será:",
      answer: "D - Plough tension will be displayed by the system as current.",
      answerPt: "A tensão do arado será exibida pelo sistema como corrente.",
      correctOption: "D",
      options: [
        { letter: "A", text: "The vessel will stop operations automatically to prevent damage.", textPt: "A embarcação parará as operações automaticamente para evitar danos." },
        { letter: "B", text: "The system will switch to manual mode, requiring the DPO to take control.", textPt: "O sistema mudará para o modo manual, exigindo que o DPO assuma o controle." },
        { letter: "C", text: "The plough will likely be damaged due to the uncontrolled thrust.", textPt: "O arado provavelmente será danificado devido ao empuxo descontrolado." },
        { letter: "D", text: "Plough tension will be displayed by the system as current.", textPt: "A tensão do arado será exibida pelo sistema como corrente." },
      ],
    },
    // Q74
    {
      id: 74,
      question: "When conducting diving operations from a vessel on DP, the lengths of the divers' umbilicals must be:",
      questionPt: "Ao realizar operações de mergulho a partir de uma embarcação em DP, os comprimentos dos umbilicais dos mergulhadores devem ser:",
      answer: "D - No greater than 5m less than the distance of the nearest thruster from the umbilical tending-point.",
      answerPt: "Não superior a 5m inferior à distância do propulsor mais próximo do ponto de tenda umbilical.",
      correctOption: "D",
      options: [
        { letter: "A", text: "As long as possible to allow the divers maximum freedom of movement.", textPt: "O mais longo possível para permitir aos mergulhadores a máxima liberdade de movimento." },
        { letter: "B", text: "At least 10m in length to ensure they reach the working depth safely.", textPt: "Pelo menos 10m de comprimento para garantir que atinjam a profundidade de trabalho com segurança." },
        { letter: "C", text: "No greater than 10m to ensure the divers stay close to the bell.", textPt: "Não superior a 10m para garantir que os mergulhadores permaneçam perto do sino." },
        { letter: "D", text: "No greater than 5m less than the distance of the nearest thruster from the umbilical tending-point.", textPt: "Não superior a 5m inferior à distância do propulsor mais próximo do ponto de tenda umbilical." },
      ],
    },
    // Q75
    {
      id: 75,
      question: "A vessel is on DP close to a platform structure. The Windsensor input is selected and wind compensation is active. How will the vessel react if the hull and superstructure is in wind shadow and the wind sensor is suddenly exposed to the full force of the wind?",
      questionPt: "Uma embarcação está na DP perto de uma estrutura de plataforma. A entrada do sensor de vento é selecionada e a compensação de vento está ativo. Como a embarcação reagirá se o casco e a superestrutura estiverem na sombra do vento e o sensor de vento estiver de repente exposto a toda a força do vento?",
      answer: "A - The system will apply thrust and move against the wind.",
      answerPt: "O sistema aplicará empuxo e se moverá contra o vento.",
      correctOption: "A",
      options: [
        { letter: "A", text: "The system will apply thrust and move against the wind.", textPt: "O sistema aplicará empuxo e se moverá contra o vento." },
        { letter: "B", text: "The system will ignore the wind reading as it knows the vessel is sheltered.", textPt: "O sistema ignorará a leitura do vento, pois sabe que a embarcação está abrigada." },
        { letter: "C", text: "The vessel will drift freely with the wind until the operator intervenes.", textPt: "A embarcação derivará livremente com o vento até que o operador intervenha." },
        { letter: "D", text: "The system will enter Dead Reckoning mode to protect against the sudden gust.", textPt: "O sistema entrará no modo Dead Reckoning para se proteger contra a rajada repentina." },
      ],
    },
  ];

  // ============================================
  // QUESTION ITEM COMPONENT
  // ============================================

  function QuestionItem({ q, index }: { q: Question; index: number }) {
    const [showOptions, setShowOptions] = useState(false);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [typedAnswer, setTypedAnswer] = useState("");
    const [showCorrect, setShowCorrect] = useState(false);
    const [showTranslation, setShowTranslation] = useState(false);

    // Agora usamos o campo fixo correctOption, em vez de tentar adivinhar a letra pela string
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

    // A verificação agora é 100% precisa
    const isCorrect = 
      (selectedOption && selectedOption === correctLetter) || 
      (typedAnswer.trim().toUpperCase() === correctLetter);

    return (
      <div className="bg-gray-50 rounded-xl p-5 border border-gray-200 hover:border-blue-300 transition-colors">
        <div className="flex items-start gap-2">
          <span className="text-blue-600 font-bold text-sm min-w-[30px]">Q{index+1}.</span>
          <div className="flex-1">
            {/* Pergunta em inglês com áudio */}
            <SpeakSentence text={q.question} className="text-gray-800 font-medium cursor-pointer block hover:text-blue-700">
              {q.question}
            </SpeakSentence>
            {/* Pergunta em português - condicional com base no estado local */}
            {showTranslation && q.questionPt && (
              <p className="text-gray-500 text-sm mt-0.5">{q.questionPt}</p>
            )}

            {/* Botões de ação: mostrar opções e tradução */}
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <button
                onClick={() => setShowOptions(!showOptions)}
                className="text-sm bg-blue-100 hover:bg-blue-200 text-blue-700 px-4 py-1 rounded-full transition-colors"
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
                        ? "bg-blue-100 border-blue-400 border"
                        : "hover:bg-gray-100 border border-transparent"
                    } ${
                      showCorrect && opt.letter === correctLetter
                        ? "bg-green-100 border-green-400 border"
                        : ""
                    }`}
                  >
                    <span className="font-bold text-gray-600 min-w-[20px]">{opt.letter}.</span>
                    <div>
                      <SpeakText text={opt.text} className="text-gray-700 cursor-pointer hover:text-blue-600">
                        {opt.text}
                      </SpeakText>
                      {/* Tradução da opção - condicional com base no estado local */}
                      {showTranslation && opt.textPt && (
                        <span className="text-gray-400 text-xs ml-2">({opt.textPt})</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Campo para digitar resposta */}
            <div className="mt-3 flex items-center gap-2">
              <input
                type="text"
                value={typedAnswer}
                onChange={handleTypedChange}
                placeholder="Digite sua resposta (A, B, C, D)..."
                className="border border-gray-300 rounded-lg px-3 py-1 text-sm w-48 focus:border-blue-500 focus:outline-none"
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

            {/* Exibição da resposta correta */}
            {showCorrect && (
              <div className="mt-3 pt-3 border-t border-gray-200">
                <div className="flex items-start gap-2">
                  <span className="text-green-600 font-bold text-sm">✓</span>
                  <div>
                    <SpeakSentence text={correctText} className="text-green-700 font-medium cursor-pointer hover:text-green-900">
                      {correctText}
                    </SpeakSentence>
                    {/* Tradução da resposta - condicional com base no estado local */}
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
  // RENDER
  // ============================================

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
      <div className="max-w-6xl mx-auto bg-[#f0f8ff] bg-opacity-95 rounded-[40px] p-10 shadow-lg">
        {/* Título */}
        <div className="text-center mb-10">
          <h1 className="text-5xl font-bold text-[#0c4a6e] mb-4">
            ⚓ Lesson 20 - Dynamic Positioning (DP)
          </h1>
          <SpeakSentence text="Dynamic Positioning system definitions and exam questions for DP operators." className="text-xl text-gray-700 max-w-3xl mx-auto">
            📚 Dynamic Positioning system definitions and exam questions for DP operators.
          </SpeakSentence>
        </div>

        {/* ===== SEÇÃO DEFINIÇÕES ===== */}
        <div className="bg-white border-2 border-blue-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-8 flex justify-between items-center">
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
            <div className="p-8" style={{ animation: "fadeIn 0.3s ease-out" }}>
              <SpeakSentence text="Click on any term to hear its pronunciation in English." className="text-md text-gray-600 mb-4 italic">
                🎧 Click on any term to hear its pronunciation in English.
              </SpeakSentence>

              <div className="space-y-6">
                {definitions.map((def, idx) => (
                  <div key={idx} className="bg-blue-50 rounded-xl p-5 border border-blue-200">
                    <div className="flex items-start gap-3">
                      <span className="text-blue-600 font-bold text-lg">#{idx + 1}</span>
                      <div className="flex-1">
                        <SpeakText text={def.term} className="text-blue-700 font-bold text-lg cursor-pointer block">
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

        {/* ===== SEÇÃO QUESTÕES ===== */}
        <div className="bg-white border-2 border-blue-200 rounded-[30px] shadow-lg mb-10 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-8 flex justify-between items-center">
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
            <div className="p-8" style={{ animation: "fadeIn 0.3s ease-out" }}>
              <SpeakSentence text="Click on each question to hear it spoken. Use the options or type your answer." className="text-md text-gray-600 mb-4 italic">
                🎧 Click on each question to hear it spoken. Use the options or type your answer.
              </SpeakSentence>

              <div className="space-y-6">
                {questions.map((q, idx) => (
                  <QuestionItem key={idx} q={q} index={idx} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Navegação */}
        <div className="flex justify-center gap-4 mt-8">
          <button
            onClick={() => router.push("/cursos/lesson14")}
            className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-8 rounded-full transition-colors"
          >
            &larr; Previous Lesson
          </button>
          <button
            onClick={() => router.push("/cursos/lesson16")}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-full transition-colors"
          >
            Next Lesson &rarr;
          </button>
        </div>
      </div>

      {/* Modal de anotações */}
      <NoteModal
        isOpen={noteModal.isOpen}
        onClose={() => setNoteModal((prev) => ({ ...prev, isOpen: false }))}
        sectionTitle={noteModal.sectionTitle}
        initialNote={noteModal.noteContent}
        onSave={saveNote}
      />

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