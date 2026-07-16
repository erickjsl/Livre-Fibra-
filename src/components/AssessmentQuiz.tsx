import React, { useState } from 'react';
import { QuizQuestion, InternetPlan } from '../types';
import { ChevronRight, RotateCcw, CheckCircle, Flame, Gamepad2, Laptop, Users, HelpCircle } from 'lucide-react';

interface AssessmentQuizProps {
  plans: InternetPlan[];
  onSelectPlan: (plan: InternetPlan, addOns: string[], totalPrice: number) => void;
}

const quizQuestions: QuizQuestion[] = [
  {
    id: 'usage',
    question: 'Para que o cliente mais utiliza a internet no dia a dia?',
    options: [
      {
        value: 'basic',
        label: 'Redes sociais, Netflix em HD e navegação comum.',
        points: { 'plan-200': 3, 'plan-400': 1, 'plan-600': 0, 'plan-1000-gamer': 0 }
      },
      {
        value: 'games',
        label: 'Jogos online competitivos, downloads gigantes e lives.',
        points: { 'plan-200': 0, 'plan-400': 3, 'plan-600': 2, 'plan-1000-gamer': 1 }
      },
      {
        value: 'work',
        label: 'Home Office constante, videochamadas e envio de arquivos pesados.',
        points: { 'plan-200': 0, 'plan-400': 1, 'plan-600': 3, 'plan-1000-gamer': 1 }
      },
      {
        value: 'heavy',
        label: 'Casa Inteligente (automação), streaming 4K em várias telas e download extremo.',
        points: { 'plan-200': 0, 'plan-400': 0, 'plan-600': 2, 'plan-1000-gamer': 3 }
      }
    ]
  },
  {
    id: 'devices',
    question: 'Quantos dispositivos (celulares, TVs, PCs) ficam conectados simultaneamente?',
    options: [
      {
        value: 'few',
        label: 'Até 3 dispositivos conectados ao mesmo tempo.',
        points: { 'plan-200': 3, 'plan-400': 2, 'plan-600': 0, 'plan-1000-gamer': 0 }
      },
      {
        value: 'medium',
        label: 'De 4 a 7 dispositivos simultâneos.',
        points: { 'plan-200': 1, 'plan-400': 3, 'plan-600': 2, 'plan-1000-gamer': 0 }
      },
      {
        value: 'many',
        label: 'De 8 a 12 dispositivos ativos.',
        points: { 'plan-200': 0, 'plan-400': 1, 'plan-600': 3, 'plan-1000-gamer': 2 }
      },
      {
        value: 'ultra',
        label: 'Mais de 12 dispositivos conectados na mesma rede.',
        points: { 'plan-200': 0, 'plan-400': 0, 'plan-600': 1, 'plan-1000-gamer': 3 }
      }
    ]
  },
  {
    id: 'pain_point',
    question: 'Qual é a maior reclamação do cliente com o provedor de internet atual dele?',
    options: [
      {
        value: 'instability',
        label: 'Fica caindo e travando, principalmente em reuniões e lives.',
        points: { 'plan-200': 1, 'plan-400': 2, 'plan-600': 3, 'plan-1000-gamer': 2 }
      },
      {
        value: 'slowness',
        label: 'Muito lento para baixar arquivos, jogos e carregar vídeos.',
        points: { 'plan-200': 0, 'plan-400': 3, 'plan-600': 2, 'plan-1000-gamer': 3 }
      },
      {
        value: 'dead_zones',
        label: 'O sinal do Wi-Fi é fraco e não chega em certos cômodos da casa.',
        points: { 'plan-200': 1, 'plan-400': 2, 'plan-600': 2, 'plan-1000-gamer': 2 }
      },
      {
        value: 'price',
        label: 'Preço muito alto cobrado por uma internet de má qualidade.',
        points: { 'plan-200': 3, 'plan-400': 2, 'plan-600': 0, 'plan-1000-gamer': 0 }
      }
    ]
  }
];

export default function AssessmentQuiz({ plans, onSelectPlan }: AssessmentQuizProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [scores, setScores] = useState<Record<string, number>>({
    'plan-200': 0,
    'plan-400': 0,
    'plan-600': 0,
    'plan-1000-gamer': 0
  });
  const [showResult, setShowResult] = useState(false);

  const handleSelectOption = (questionId: string, value: string, points: Record<string, number>) => {
    // Save answer
    const newAnswers = { ...answers, [questionId]: value };
    setAnswers(newAnswers);

    // Update scores
    const newScores = { ...scores };
    Object.keys(points).forEach(planId => {
      newScores[planId] = (newScores[planId] || 0) + points[planId];
    });
    setScores(newScores);

    // Go to next step or show results
    if (currentStep < quizQuestions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setShowResult(true);
    }
  };

  const getRecommendedPlan = (): InternetPlan => {
    let highestScore = -1;
    let recommendedId = 'plan-400'; // Default fallback

    Object.keys(scores).forEach(planId => {
      if (scores[planId] > highestScore) {
        highestScore = scores[planId];
        recommendedId = planId;
      }
    });

    return plans.find(p => p.id === recommendedId) || plans[1] || plans[0];
  };

  const resetQuiz = () => {
    setCurrentStep(0);
    setAnswers({});
    setScores({
      'plan-200': 0,
      'plan-400': 0,
      'plan-600': 0,
      'plan-1000-gamer': 0
    });
    setShowResult(false);
  };

  const recommendedPlan = getRecommendedPlan();

  // Detect if Mesh Wifi is strongly recommended based on dead zones
  const isMeshRecommended = answers['pain_point'] === 'dead_zones';
  const selectedAddOns = isMeshRecommended ? ["Wi-Fi Mesh Ultra (+R$15/mês)"] : [];
  const totalPrice = recommendedPlan.price + (isMeshRecommended ? 15.00 : 0);

  const handleApplyRecommendation = () => {
    onSelectPlan(recommendedPlan, selectedAddOns, totalPrice);
  };

  return (
    <div id="assessment-quiz-section" className="bg-white border border-neutral-200 rounded-2xl p-6 md:p-8 shadow-sm">
      {!showResult ? (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-orange-600 uppercase tracking-widest bg-orange-50 px-2.5 py-1 rounded-md">
              Diagnóstico Consultivo
            </span>
            <span className="text-xs text-neutral-400 font-semibold">
              Pergunta {currentStep + 1} de {quizQuestions.length}
            </span>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-neutral-100 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-orange-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${((currentStep + 1) / quizQuestions.length) * 100}%` }}
            ></div>
          </div>

          <div className="space-y-4">
            <h4 className="text-xl font-bold text-neutral-900 font-sans tracking-tight leading-snug">
              {quizQuestions[currentStep].question}
            </h4>
            <p className="text-xs text-neutral-500">
              Selecione a resposta que mais se aproxima da realidade descrita pelo cliente na conversa.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 pt-2">
            {quizQuestions[currentStep].options.map((option, idx) => (
              <button
                key={option.value}
                id={`quiz-option-${currentStep}-${idx}`}
                onClick={() => handleSelectOption(quizQuestions[currentStep].id, option.value, option.points)}
                className="w-full text-left p-4 rounded-xl border border-neutral-200 hover:border-orange-500 hover:bg-orange-500/5 transition-all duration-150 flex items-center justify-between group active:scale-[0.99]"
              >
                <span className="text-sm font-semibold text-neutral-800 group-hover:text-orange-950">
                  {option.label}
                </span>
                <ChevronRight className="text-neutral-400 group-hover:text-orange-500 group-hover:translate-x-1 transition-all" size={18} />
              </button>
            ))}
          </div>
        </div>
      ) : (
        // Results Screen
        <div className="max-w-3xl mx-auto text-center space-y-6 py-4">
          <div className="inline-flex items-center justify-center p-3.5 bg-emerald-100 text-emerald-600 rounded-full mb-2">
            <CheckCircle size={36} />
          </div>

          <div className="space-y-2">
            <h4 className="text-2xl font-extrabold text-neutral-900 font-sans tracking-tight">
              Análise Concluída com Sucesso!
            </h4>
            <p className="text-sm text-neutral-500 max-w-lg mx-auto">
              Com base no perfil de uso informado, identificamos a combinação perfeita para garantir a máxima liberdade e estabilidade do seu cliente.
            </p>
          </div>

          {/* Recommended Card */}
          <div className="bg-neutral-900 text-white rounded-2xl p-6 md:p-8 border border-neutral-800 text-left relative overflow-hidden max-w-xl mx-auto my-6 shadow-lg">
            <div className="absolute right-0 top-0 bg-orange-500 text-neutral-900 text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-bl-xl flex items-center gap-1.5">
              <Flame size={12} fill="currentColor" />
              Recomendação Ideal
            </div>

            <div className="space-y-4">
              <div>
                <span className="text-xs text-orange-400 font-bold uppercase tracking-wider">LIVRE FIBRA APRESENTA:</span>
                <h5 className="text-2xl font-black text-white mt-1">{recommendedPlan.name}</h5>
                <p className="text-xs text-neutral-400 mt-1.5">{recommendedPlan.description}</p>
              </div>

              <div className="border-t border-neutral-800/80 pt-4 flex flex-wrap justify-between items-center gap-4">
                <div>
                  <span className="text-[10px] text-neutral-400 block uppercase font-bold tracking-wider">Download / Upload</span>
                  <span className="text-lg font-bold text-white">
                    {recommendedPlan.speed} / {recommendedPlan.upload}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-neutral-400 block uppercase font-bold tracking-wider">Investimento Mensal</span>
                  <span className="text-2xl font-black text-orange-400">
                    R$ {totalPrice.toFixed(2).replace('.', ',')}
                  </span>
                </div>
              </div>

              {isMeshRecommended && (
                <div className="bg-orange-500/10 border border-orange-500/20 p-3 rounded-xl mt-3 flex items-start gap-2.5 text-orange-300">
                  <span className="w-2 h-2 rounded-full bg-orange-400 mt-1.5 flex-shrink-0"></span>
                  <p className="text-xs">
                    <strong>Bônus Wi-Fi Mesh Sugerido:</strong> Como o cliente reclama de pontos cegos na casa, incluímos o Wi-Fi Mesh na proposta para zerar os problemas de sinal nos quartos!
                  </p>
                </div>
              )}
              
              <div className="bg-neutral-800/50 p-3.5 rounded-xl border border-neutral-700/30">
                <span className="text-xs text-neutral-400 block font-bold mb-1.5 uppercase tracking-wider">Argumentos de Vendas Livre:</span>
                <ul className="space-y-1">
                  {answers['usage'] === 'games' && (
                    <li className="text-xs text-neutral-300 flex items-center gap-2">
                      <Gamepad2 size={12} className="text-orange-400" /> Ping ultra-baixo garantido para subir de elo sem lag.
                    </li>
                  )}
                  {answers['usage'] === 'work' && (
                    <li className="text-xs text-neutral-300 flex items-center gap-2">
                      <Laptop size={12} className="text-orange-400" /> Upload simétrico gigante para subir arquivos e reuniões HD sem congelamentos.
                    </li>
                  )}
                  {answers['devices'] === 'ultra' && (
                    <li className="text-xs text-neutral-300 flex items-center gap-2">
                      <Users size={12} className="text-orange-400" /> Suporte robusto para múltiplos roteadores inteligentes e Smart TVs conectados.
                    </li>
                  )}
                  <li className="text-xs text-neutral-300 flex items-center gap-2">
                    <CheckCircle size={12} className="text-emerald-500" /> Fibra de ponta a ponta sem interferência externa ou lentidão.
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-xl mx-auto pt-2">
            <button
              id="btn-quiz-reset"
              onClick={resetQuiz}
              className="px-5 py-3 border border-neutral-300 rounded-xl hover:bg-neutral-50 font-bold text-xs text-neutral-700 flex items-center justify-center gap-1.5 active:scale-95 transition-all"
            >
              <RotateCcw size={14} />
              Refazer Diagnóstico
            </button>
            <button
              id="btn-quiz-apply"
              onClick={handleApplyRecommendation}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-700 hover:to-orange-600 text-white font-extrabold text-xs rounded-xl shadow-md shadow-orange-500/10 flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all"
            >
              Adotar Recomendação e Avançar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
