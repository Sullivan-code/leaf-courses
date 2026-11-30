"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

type SectionKey = 'pinpoint' | 'assessment';

// Hook para gerenciamento de salvamento (Mantido e otimizado)
const useReviewSave = (lessonKey: string, initialRatings: number[]) => {
  const [ratings, setRatings] = useState<number[]>(initialRatings);

  useEffect(() => {
    const savedData = localStorage.getItem(lessonKey);
    if (savedData) {
      try {
        const data = JSON.parse(savedData);
        if (data.ratings && Array.isArray(data.ratings)) {
          setRatings(data.ratings);
        }
      } catch (error) {
        console.error("Error loading saved data:", error);
      }
    }
  }, [lessonKey]);

  const saveProgress = () => {
    const data = {
      ratings,
      lastSaved: new Date().toISOString(),
      progress: calculateProgress(ratings)
    };
    localStorage.setItem(lessonKey, JSON.stringify(data));
    return data;
  };

  const clearProgress = () => {
    localStorage.removeItem(lessonKey);
    setRatings(initialRatings);
  };

  const updateRating = (index: number, rating: number) => {
    const newRatings = [...ratings];
    newRatings[index] = rating;
    setRatings(newRatings);
    
    const data = {
      ratings: newRatings,
      lastSaved: new Date().toISOString(),
      progress: calculateProgress(newRatings)
    };
    localStorage.setItem(lessonKey, JSON.stringify(data));
    
    return newRatings;
  };

  const calculateProgress = (currentRatings: number[]) => {
    if (currentRatings.length === 0) return 0;
    const total = currentRatings.reduce((sum, rating) => sum + rating, 0);
    const maxPossible = currentRatings.length * 3; 
    return Math.round((total / maxPossible) * 100);
  };

  const getMasteryLevel = () => {
    const progress = calculateProgress(ratings);
    if (progress >= 90) return "Advanced";
    if (progress >= 70) return "Intermediate";
    if (progress >= 50) return "Basic";
    return "Beginner";
  };

  return {
    ratings,
    setRatings,
    updateRating,
    saveProgress,
    clearProgress,
    progress: calculateProgress(ratings),
    masteryLevel: getMasteryLevel()
  };
};

export default function ReviewLessonClothesShopping() {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState<SectionKey>('pinpoint');
  
  // Hook de salvamento com nova chave para a Review 9
  const {
    ratings,
    updateRating,
    saveProgress,
    clearProgress,
    progress,
    masteryLevel
  } = useReviewSave("review9ClothesShopping", [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2]);

  const playAudio = (word: string) => {
    console.log("Tentando reproduzir áudio para:", word);
    
    // Mapeamento de áudios (simulado, você pode adicionar as URLs reais depois)
    const audioMap: { [key: string]: string } = {
      // Exemplo: "I was looking for a blue shirt.": "https://...",
    };

    const audioUrl = audioMap[word];
    
    if (audioUrl) {
      const uniqueUrl = audioUrl + '?t=' + Date.now();
      const audio = new Audio(uniqueUrl);
      audio.play().catch(e => console.error("Erro ao reproduzir áudio:", e));
      return;
    }

    // Fallback para TTS ou arquivo padrão (aqui apenas loga, pois não temos os arquivos)
    console.log("Áudio não encontrado para:", word);
  };

  const handleRatingClick = (index: number, rating: number) => {
    updateRating(index, rating);
  };

  const getRatingColor = (rating: number) => {
    switch (rating) {
      case 1: return 'bg-red-400';
      case 2: return 'bg-yellow-400';
      case 3: return 'bg-green-400';
      default: return 'bg-gray-300';
    }
  };

  const handleSaveProgress = () => {
    const savedData = saveProgress();
    alert(`Progress saved successfully!\n\nProgress: ${savedData.progress}%\nMastery Level: ${masteryLevel}\nLast saved: ${new Date(savedData.lastSaved).toLocaleString()}`);
  };

  const handleClearProgress = () => {
    if (confirm("Are you sure you want to clear all your progress? This action cannot be undone.")) {
      clearProgress();
      alert("All progress has been cleared!");
    }
  };

  // CONTEÚDO TUNADO PARA A2+/B1 (Contexto: Roupas, Compras, Tamanhos, Passado, Could, Wanna, Gonna)
  const sections = {
    pinpoint: {
      title: "📖 PINPOINT - Shopping & Clothes",
      content: [
        // Frases originais tunadas com passado, could, future
        { english: "I was looking for a blue shirt, but I couldn't find my size.", portuguese: "Eu estava procurando uma camisa azul, mas não consegui encontrar meu tamanho." },
        { english: "Did you try on those shoes before you bought them?", portuguese: "Você experimentou aqueles sapatos antes de comprá-los?" },
        { english: "She wanted to buy a dress, but it was too expensive.", portuguese: "Ela queria comprar um vestido, mas era muito caro." },
        { english: "We were at the mall yesterday, and there was a huge sale.", portuguese: "Nós estávamos no shopping ontem, e havia uma liquidação enorme." },
        { english: "How much did you pay for that jacket?", portuguese: "Quanto você pagou por aquela jaqueta?" },
        { english: "I wanna go to the store because I need some new sneakers.", portuguese: "Eu quero ir à loja porque preciso de tênis novos." },
        { english: "Are you gonna buy that coat? It looks great on you.", portuguese: "Você vai comprar aquele casaco? Fica ótimo em você." },
        { english: "There were many people at the shopping center, it was crowded.", portuguese: "Havia muitas pessoas no shopping, estava lotado." },
        { english: "Could you help me find a smaller size for this t-shirt?", portuguese: "Você poderia me ajudar a encontrar um tamanho menor para esta camiseta?" },
        { english: "I didn't like the color of those pants, so I didn't buy them.", portuguese: "Eu não gostei da cor daquelas calças, então não as comprei." },
        { english: "He said he was going to the gym, but he went shopping instead.", portuguese: "Ele disse que ia para a academia, mas foi fazer compras em vez disso." },
        { english: "What time did the mall close last night?", portuguese: "Que horas o shopping fechou ontem à noite?" },
        { english: "We couldn't find any parking spots near the entrance.", portuguese: "Nós não conseguimos encontrar nenhuma vaga de estacionamento perto da entrada." },
        { english: "She was trying on a pair of boots when I called her.", portuguese: "Ela estava experimentando um par de botas quando eu liguei para ela." },
        { english: "I wanna try these jeans on, but there is no fitting room available.", portuguese: "Eu quero experimentar estas calças jeans, mas não há provador disponível." },
        { english: "Did she pay for the clothes with cash or credit card?", portuguese: "Ela pagou pelas roupas em dinheiro ou cartão de crédito?" },
        { english: "There is a new store downtown that sells cheap shoes.", portuguese: "Há uma loja nova no centro que vende sapatos baratos." },
        { english: "I was going to buy that hat, but it was too small.", portuguese: "Eu ia comprar aquele chapéu, mas era muito pequeno." },
        { english: "Could you show me that bag in the window, please?", portuguese: "Você poderia me mostrar aquela bolsa na vitrine, por favor?" },
        { english: "We were walking around the mall when we saw the sale.", portuguese: "Nós estávamos andando pelo shopping quando vimos a promoção." },
        { english: "They didn't have the sneakers I wanted, so I left.", portuguese: "Eles não tinham os tênis que eu queria, então eu fui embora." },
        { english: "I'm gonna need a bigger size for this jacket.", portuguese: "Eu vou precisar de um tamanho maior para esta jaqueta." },
        { english: "Was there a discount on those shoes you bought?", portuguese: "Havia um desconto naqueles sapatos que você comprou?" },
        { english: "He couldn't decide between the red shirt and the blue one.", portuguese: "Ele não conseguia decidir entre a camisa vermelha e a azul." },
        { english: "I wanna know if this dress is on sale.", portuguese: "Eu quero saber se este vestido está em promoção." },
        { english: "Did you go to the shopping center last weekend?", portuguese: "Você foi ao shopping no fim de semana passado?" },
        { english: "There were no fitting rooms open on the second floor.", portuguese: "Não havia provadores abertos no segundo andar." },
        { english: "She was looking for a gift for her brother at the mall.", portuguese: "Ela estava procurando um presente para o irmão dela no shopping." },
        { english: "I could buy it now, but I wanna wait for the sale.", portuguese: "Eu poderia comprar agora, mas quero esperar pela promoção." }
      ]
    },
    assessment: {
      title: "📊 Self-assessment",
      content: [
        "I can talk about clothes, shoes, and sizes using the past tense (was/were).",
        "I can use 'could' to ask for help or make polite requests in a store.",
        "I can use 'wanna' and 'gonna' in informal conversations about shopping.",
        "I can ask questions using 'did' about past shopping experiences.",
        "I can describe a shopping trip using 'there was' and 'there were'.",
        "I can talk about prices and ask how much things cost in the past.",
        "I can use verbs like 'try on', 'buy', 'pay', and 'look for' correctly.",
        "I can understand and use vocabulary related to shopping centers and stores.",
        "I can talk about what I was doing when something else happened.",
        "I can express preferences and decisions about clothes and prices.",
        "I can understand the difference between present and past shopping situations.",
        "I can have a simple conversation about shopping, clothes, and daily routines."
      ]
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-12">
          <div className="bg-white rounded-3xl p-8 shadow-2xl border-4 border-orange-400 mb-6 transition-all duration-300 hover:shadow-orange-200/50">
            <h1 className="text-5xl font-bold text-gray-800 mb-4">
              📘 REVIEW 9 – Full Lesson (Shopping & Clothes)
            </h1>
            <p className="text-2xl text-gray-600 mb-6">
              Practice and reinforce what you've learned about clothes, sizes, shopping, and past experiences!
            </p>
            <div className="w-48 h-48 mx-auto relative group">
              <Image
                src="https://i.ibb.co/k2V9LcM/eating-out-review.jpg" // Substitua pela imagem de compras se tiver
                alt="Shopping Review"
                fill
                className="rounded-2xl object-cover shadow-lg transition-transform duration-500 group-hover:scale-105"
                unoptimized
              />
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          {Object.entries(sections).map(([key, section]) => (
            <button
              key={key}
              onClick={() => setActiveSection(key as SectionKey)}
              className={`py-4 px-2 rounded-2xl font-bold text-lg transition-all duration-300 transform hover:-translate-y-1 ${
                activeSection === key
                  ? 'bg-orange-500 text-white shadow-lg scale-105'
                  : 'bg-white text-gray-700 hover:bg-gray-100 shadow-md'
              }`}
            >
              {section.title}
            </button>
          ))}
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-8 border-4 border-orange-200">
          
          {/* PINPOINT Section */}
          {activeSection === 'pinpoint' && (
            <div className="space-y-6 animate-fadeIn">
              <h2 className="text-3xl font-bold text-orange-600 mb-6 text-center">
                📖 Sentences and Examples
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {sections.pinpoint.content.map((item, index) => (
                  <div 
                    key={index} 
                    className="bg-gradient-to-br from-amber-100 to-orange-100 p-6 rounded-2xl shadow-lg border-2 border-orange-200 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group"
                  >
                    <div className="flex items-start space-x-4">
                      <button 
                        onClick={() => playAudio(item.english)}
                        className="flex-shrink-0 text-orange-600 hover:text-orange-800 transition-colors mt-1 transform group-hover:scale-110"
                        aria-label="Play audio"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                        </svg>
                      </button>
                      <div>
                        <div className="text-xl font-bold text-orange-700 mb-2 group-hover:text-orange-800 transition-colors">{item.english}</div>
                        <div className="text-lg text-gray-600">{item.portuguese}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Assessment Section */}
          {activeSection === 'assessment' && (
            <div className="space-y-6 animate-fadeIn">
              <h2 className="text-3xl font-bold text-purple-600 mb-6 text-center">
                📊 Self-assessment
              </h2>
              
              <div className="bg-purple-50 rounded-2xl p-6 border-2 border-purple-200">
                <div className="flex justify-between items-center mb-6">
                  <p className="text-lg text-purple-700">
                    <strong>I can... (Eu consigo...)</strong>
                  </p>
                  <div className="text-sm text-purple-600 bg-purple-100 px-3 py-1 rounded-full animate-pulse">
                    Auto-save enabled
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {sections.assessment.content.map((item, index) => (
                    <div key={index} className="bg-white p-6 rounded-xl border-2 border-purple-100 shadow-sm transition-all duration-300 hover:shadow-md">
                      <div className="flex flex-col space-y-4">
                        <div className="flex items-center space-x-3">
                          <div className="flex-shrink-0 w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center font-bold">
                            {index + 1}
                          </div>
                          <span className="text-purple-800 font-medium">{item}</span>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex space-x-2">
                            {[1, 2, 3].map((rating) => (
                              <button
                                key={rating}
                                onClick={() => handleRatingClick(index, rating)}
                                className={`w-8 h-8 rounded-full transition-all duration-200 transform hover:scale-110 ${
                                  ratings[index] === rating 
                                    ? getRatingColor(rating) + ' scale-110 shadow-md'
                                    : 'bg-gray-200 hover:bg-gray-300'
                                }`}
                                aria-label={`Rate ${rating} for "${item}"`}
                              >
                                {ratings[index] === rating && (
                                  <div className="w-full h-full flex items-center justify-center text-white font-bold">
                                    {rating === 1 ? 'N' : rating === 2 ? 'G' : 'E'}
                                  </div>
                                )}
                              </button>
                            ))}
                          </div>
                          
                          <div className="text-sm text-gray-500 font-medium">
                            {ratings[index] === 1 && 'Needs Practice'}
                            {ratings[index] === 2 && 'Good'}
                            {ratings[index] === 3 && 'Excellent'}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-8 bg-gradient-to-r from-yellow-100 to-orange-100 border-2 border-yellow-400 rounded-xl p-6">
                  <div className="text-center mb-4">
                    <p className="text-yellow-800 font-bold text-lg">
                      🎯 Rating Guide
                    </p>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="bg-red-100 border border-red-300 rounded-lg p-3 transition-transform hover:scale-105">
                      <div className="w-4 h-4 bg-red-400 rounded-full mx-auto mb-2"></div>
                      <span className="text-red-700 font-medium text-sm">Needs Practice</span>
                    </div>
                    <div className="bg-yellow-100 border border-yellow-300 rounded-lg p-3 transition-transform hover:scale-105">
                      <div className="w-4 h-4 bg-yellow-400 rounded-full mx-auto mb-2"></div>
                      <span className="text-yellow-700 font-medium text-sm">Good</span>
                    </div>
                    <div className="bg-green-100 border border-green-300 rounded-lg p-3 transition-transform hover:scale-105">
                      <div className="w-4 h-4 bg-green-400 rounded-full mx-auto mb-2"></div>
                      <span className="text-green-700 font-medium text-sm">Excellent</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Progress Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-3xl p-6 shadow-lg border-4 border-orange-300 text-center transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
            <div className="text-4xl mb-2">📊</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Progress</h3>
            <div className="w-full bg-gray-200 rounded-full h-4 mb-2 overflow-hidden">
              <div 
                className="bg-green-500 h-4 rounded-full transition-all duration-1000 ease-out" 
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <p className="text-gray-600">{progress}% Complete</p>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-lg border-4 border-cyan-300 text-center transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
            <div className="text-4xl mb-2">⭐</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Mastery Level</h3>
            <div className="text-3xl font-bold text-cyan-600">{masteryLevel}</div>
            <p className="text-gray-600">Excellent progress!</p>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-lg border-4 border-green-300 text-center transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
            <div className="text-4xl mb-2">🎯</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Next Steps</h3>
            <p className="text-gray-600">Practice talking about past shopping trips and clothes you bought</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
          <button
            onClick={() => router.push("/cursos/lesson8")}
            className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-4 px-8 rounded-2xl transition-all duration-300 transform hover:scale-105 text-lg shadow-md"
          >
            ↞ Back to Lesson 8
          </button>
          <button
            onClick={() => router.push("/cursos/lesson10")} // Ajustado para próxima lição
            className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 px-8 rounded-2xl transition-all duration-300 transform hover:scale-105 text-lg shadow-md"
          >
            Next Lesson ↠
          </button>
          <div className="flex flex-col sm:flex-row gap-2">
            <button 
              onClick={handleSaveProgress}
              className="bg-green-500 hover:bg-green-600 text-white font-bold py-4 px-8 rounded-2xl transition-all duration-300 transform hover:scale-105 text-lg shadow-md"
            >
              Save Progress 💾
            </button>
            <button 
              onClick={handleClearProgress}
              className="bg-red-500 hover:bg-red-600 text-white font-bold py-4 px-4 rounded-2xl transition-all duration-300 transform hover:scale-105 text-sm shadow-md"
            >
              Clear All
            </button>
          </div>
        </div>

        {/* Celebration Message */}
        <div className="text-center">
          <div className="bg-gradient-to-r from-amber-100 to-orange-100 border-4 border-orange-400 rounded-3xl p-6 inline-block transition-all duration-500 hover:scale-105 shadow-lg">
            <p className="text-2xl font-bold text-orange-700">
              🛍️ Great job! You're getting fluent in Shopping and Clothes conversations! 👕
            </p>
            <p className="text-lg text-gray-600 mt-2">
              Keep practicing to master past tense, polite requests with 'could', and talking about sizes and prices!
            </p>
            <div className="mt-4 text-sm text-orange-600">
              <p>Your progress is automatically saved. You can continue anytime!</p>
            </div>
          </div>
        </div>

        {/* Vocabulary Review */}
        <div className="mt-8 bg-white rounded-3xl shadow-lg p-8 border-4 border-yellow-300 transition-all duration-300 hover:shadow-xl">
          <h2 className="text-3xl font-bold text-yellow-600 mb-6 text-center">
            📝 Key Vocabulary & Phrases
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-yellow-50 p-4 rounded-xl text-center transition-transform hover:scale-105">
              <span className="font-bold text-yellow-700">Past Actions:</span>
              <p className="text-gray-600">was/were, did, bought, tried on</p>
            </div>
            <div className="bg-blue-50 p-4 rounded-xl text-center transition-transform hover:scale-105">
              <span className="font-bold text-blue-700">Polite Requests:</span>
              <p className="text-gray-600">Could you...?, I was wondering...</p>
            </div>
            <div className="bg-green-50 p-4 rounded-xl text-center transition-transform hover:scale-105">
              <span className="font-bold text-green-700">Informal Future:</span>
              <p className="text-gray-600">wanna (want to), gonna (going to)</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-xl text-center transition-transform hover:scale-105">
              <span className="font-bold text-purple-700">Shopping Words:</span>
              <p className="text-gray-600">size, fitting room, sale, discount, mall</p>
            </div>
          </div>
        </div>

        {/* Saved Data Info */}
        <div className="mt-6 text-center text-sm text-gray-500">
          <p>Your ratings are automatically saved in your browser's local storage.</p>
          <p>You can continue your review anytime by coming back to this page.</p>
        </div>
      </div>
    </div>
  );
}