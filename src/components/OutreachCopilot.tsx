import React, { useState } from 'react';
import { InternetPlan } from '../types';
import { Sparkles, Copy, Check, Send, Smartphone, MessageSquare, Flame, Lightbulb, Users, Target } from 'lucide-react';

interface OutreachCopilotProps {
  plans: InternetPlan[];
  selectedPlan: InternetPlan;
}

interface GeneratedCopy {
  hook: string;
  text: string;
  benefits: string[];
  cta: string;
}

const AUDIENCES = [
  { value: 'gamer', label: '🎮 Gamer & Jovem (Foco em Ping & Latência)' },
  { value: 'familia', label: '👨‍👩‍👧‍👦 Família Grande (Foco em Vários Aparelhos)' },
  { value: 'home_office', label: '💼 Home Office / Autônomo (Foco em Upload & Reuniões)' },
  { value: 'empresa', label: '🏢 Empresas & Comércios (Foco em Links Robustos)' },
  { value: 'insatisfeito', label: '⚡ Insatisfeito com Concorrência (Foco em Estabilidade)' }
];

const CHANNELS = [
  { value: 'whatsapp', label: '📱 WhatsApp (Parágrafos curtos, emojis, amigável)' },
  { value: 'instagram', label: '📸 Legenda do Instagram (Atraente, hashtags, moderno)' },
  { value: 'flyer', label: '📄 Panfleto / Flyer (Slogans e frases de impacto)' },
  { value: 'cold_call', label: '📞 Roteiro de Ligação / Abordagem de rua' }
];

const BENEFITS_OPTIONS = [
  "Instalação Grátis em até 24h",
  "Sem taxa de adesão",
  "Roteador Wi-Fi Gigabit Incluso",
  "Suporte local humanizado",
  "Primeira mensalidade com 50% OFF",
  "Sem franquia ou limite de dados",
  "Dobro de velocidade nos primeiros 3 meses"
];

export default function OutreachCopilot({ plans, selectedPlan }: OutreachCopilotProps) {
  const [category, setCategory] = useState('gamer');
  const [channel, setChannel] = useState('whatsapp');
  const [planId, setPlanId] = useState(selectedPlan?.id || plans[1]?.id || plans[0]?.id || '');
  const [customBenefits, setCustomBenefits] = useState<string[]>([
    "Instalação Grátis em até 24h",
    "Suporte local humanizado"
  ]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState<GeneratedCopy | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activePlan = plans.find(p => p.id === planId) || selectedPlan || plans[0];

  const handleBenefitToggle = (benefit: string) => {
    if (customBenefits.includes(benefit)) {
      setCustomBenefits(customBenefits.filter(b => b !== benefit));
    } else {
      setCustomBenefits([...customBenefits, benefit]);
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/generate-marketing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          channel,
          plan: activePlan.name,
          price: activePlan.price.toFixed(2),
          customBenefits
        })
      });

      const textResponse = await response.text();
      let data: any;
      try {
        data = JSON.parse(textResponse);
      } catch (e) {
        if (!response.ok) {
          throw new Error(`Erro de Instabilidade do Servidor (Código ${response.status}): O sistema do Gemini está com alta demanda neste momento. Por favor, aguarde alguns segundos e clique em 'Gerar Roteiro / Material' novamente.`);
        }
        throw new Error("Não foi possível processar a resposta do servidor. Resposta inválida.");
      }

      if (!response.ok) {
        throw new Error(data.error || 'Erro desconhecido ao gerar o anúncio.');
      }

      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Erro de rede ou falha na API do Gemini. Verifique a chave API.');
    } finally {
      setLoading(false);
    }
  };

  const getFullCopyText = () => {
    if (!result) return '';
    return `🔥 ${result.hook}\n\n${result.text}\n\n💡 NOSSAS VANTAGENS:\n${result.benefits.map(b => `✅ ${b}`).join('\n')}\n\n👉 ${result.cta}`;
  };

  const handleCopy = () => {
    const text = getFullCopyText();
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(getFullCopyText());
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  return (
    <div id="outreach-copilot-section" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Configuration Panel (Left side) */}
      <div className="lg:col-span-5 bg-white border border-neutral-200 rounded-2xl p-6 shadow-sm space-y-6">
        <div>
          <h4 className="text-lg font-bold text-neutral-900 font-sans tracking-tight">Copiloto de Marketing Livre</h4>
          <p className="text-xs text-neutral-500 mt-1">Crie posts, mensagens de abordagem e panfletos com IA personalizados para seu cliente.</p>
        </div>

        {/* Target Audience */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-neutral-700 block uppercase tracking-wider">Qual o perfil do cliente?</label>
          <select
            id="select-audience"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full text-sm border border-neutral-200 hover:border-neutral-300 rounded-xl px-4 py-3 bg-white text-neutral-800 font-semibold focus:outline-none focus:border-orange-500 cursor-pointer"
          >
            {AUDIENCES.map((aud) => (
              <option key={aud.value} value={aud.value}>{aud.label}</option>
            ))}
          </select>
        </div>

        {/* Channel Selector */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-neutral-700 block uppercase tracking-wider">Onde você vai divulgar?</label>
          <select
            id="select-channel"
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
            className="w-full text-sm border border-neutral-200 hover:border-neutral-300 rounded-xl px-4 py-3 bg-white text-neutral-800 font-semibold focus:outline-none focus:border-orange-500 cursor-pointer"
          >
            {CHANNELS.map((chan) => (
              <option key={chan.value} value={chan.value}>{chan.label}</option>
            ))}
          </select>
        </div>

        {/* Plan context */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-neutral-700 block uppercase tracking-wider">Plano Oferecido na Campanha</label>
          <select
            id="select-campaign-plan"
            value={planId}
            onChange={(e) => setPlanId(e.target.value)}
            className="w-full text-sm border border-neutral-200 hover:border-neutral-300 rounded-xl px-4 py-3 bg-white text-neutral-800 font-semibold focus:outline-none focus:border-orange-500 cursor-pointer"
          >
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} - {p.promoPrice ? `Promo R$ ${p.promoPrice.toFixed(2).replace('.', ',')}/mês (${p.promoDuration})` : `R$ ${p.price.toFixed(2).replace('.', ',')}/mês`}
              </option>
            ))}
          </select>
        </div>

        {/* Extra Benefits Options */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-neutral-700 block uppercase tracking-wider">Benefícios e Gatilhos Mentais</label>
          <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-1">
            {BENEFITS_OPTIONS.map((benefit, i) => {
              const isChecked = customBenefits.includes(benefit);
              return (
                <button
                  key={i}
                  id={`benefit-btn-${i}`}
                  type="button"
                  onClick={() => handleBenefitToggle(benefit)}
                  className={`text-left p-2.5 rounded-xl text-xs border transition-colors flex items-center justify-between ${
                    isChecked
                      ? 'border-orange-500 bg-orange-500/5 text-orange-950 font-bold'
                      : 'border-neutral-100 bg-neutral-50/50 hover:bg-neutral-50 text-neutral-600'
                  }`}
                >
                  <span>{benefit}</span>
                  {isChecked ? (
                    <span className="w-4 h-4 bg-orange-500 text-white rounded-full flex items-center justify-center text-[10px]">✓</span>
                  ) : (
                    <span className="w-4 h-4 border border-neutral-300 rounded-full"></span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Generate Button */}
        <button
          id="btn-generate-marketing"
          onClick={handleGenerate}
          disabled={loading}
          className="w-full bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-700 hover:to-orange-600 disabled:from-neutral-300 disabled:to-neutral-300 text-white font-extrabold text-sm py-4 px-4 rounded-xl transition-all shadow-md shadow-orange-500/10 flex items-center justify-center gap-2 active:scale-[0.98]"
        >
          <Sparkles size={16} />
          {loading ? 'Redigindo Propaganda Livre...' : 'Gerar Propaganda de Impacto'}
        </button>
      </div>

      {/* Results Showcase (Right side) */}
      <div className="lg:col-span-7 bg-neutral-50 border border-neutral-200 rounded-2xl p-6 shadow-inner min-h-[400px] flex flex-col justify-between">
        
        {loading && (
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 py-12">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin"></div>
              <Sparkles className="absolute inset-0 m-auto text-orange-500 animate-pulse" size={24} />
            </div>
            <div className="space-y-1 max-w-sm">
              <h5 className="font-bold text-neutral-800 text-sm">Consultando o Copiloto Livre...</h5>
              <p className="text-xs text-neutral-500">Escrevendo um argumento infalível baseado no perfil do cliente para que você possa fechar essa venda!</p>
            </div>
          </div>
        )}

        {!loading && error && (
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-3 py-12">
            <div className="p-3 bg-red-100 text-red-600 rounded-full">
              <Smartphone size={28} />
            </div>
            <div className="space-y-1.5 max-w-md">
              <h5 className="font-extrabold text-neutral-800 text-sm">Chave API Ausente</h5>
              <p className="text-xs text-neutral-500 leading-relaxed">
                {error}
              </p>
              <div className="bg-yellow-50 border border-yellow-200/50 rounded-lg p-3 text-left text-yellow-800 text-xs mt-3">
                <strong>Dica de Vendedor:</strong> Você pode simular as campanhas abrindo a barra lateral esquerda em segredos de desenvolvimento, ou configurando sua chave GEMINI_API_KEY.
              </div>
            </div>
          </div>
        )}

        {!loading && !result && !error && (
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 py-12">
            <div className="p-4 bg-orange-100 text-orange-600 rounded-full">
              <MessageSquare size={32} />
            </div>
            <div className="space-y-1.5 max-w-sm">
              <h5 className="font-extrabold text-neutral-800 text-sm">Pronto para Redigir</h5>
              <p className="text-xs text-neutral-500 leading-relaxed">
                Selecione o perfil do seu cliente, escolha os benefícios de maior interesse e clique em <strong>Gerar Propaganda</strong> para receber pitches inteligentes sob medida para a sua venda!
              </p>
            </div>
          </div>
        )}

        {!loading && result && (
          <div className="flex-1 flex flex-col justify-between h-full space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest bg-emerald-50 px-2.5 py-1 rounded-md flex items-center gap-1.5">
                  <Flame size={12} fill="currentColor" />
                  Pronto para Fechamento
                </span>
                <span className="text-xs text-neutral-400 font-bold uppercase tracking-wider">
                  Estilo: {CHANNELS.find(c => c.value === channel)?.label.split(' ')[1]}
                </span>
              </div>

              {/* Hook Card */}
              <div className="bg-orange-500/5 border border-orange-200 rounded-xl p-4">
                <span className="text-[9px] font-black uppercase text-orange-600 tracking-wider block mb-1">Título de Impacto</span>
                <h5 className="text-base font-extrabold text-neutral-900 leading-snug">
                  {result.hook}
                </h5>
              </div>

              {/* Text Body Card */}
              <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm">
                <span className="text-[9px] font-black uppercase text-neutral-400 tracking-wider block mb-1">Texto Principal / Argumento</span>
                <p className="text-xs text-neutral-700 whitespace-pre-line leading-relaxed">
                  {result.text}
                </p>
              </div>

              {/* Benefits Highlights */}
              <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-sm">
                <span className="text-[9px] font-black uppercase text-neutral-400 tracking-wider block mb-1">Destaques Criados</span>
                <ul className="space-y-1.5 mt-2">
                  {result.benefits.map((b, idx) => (
                    <li key={idx} className="text-xs text-neutral-600 flex items-start gap-1.5">
                      <span className="text-emerald-500 font-bold">✓</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* CTA Card */}
              <div className="bg-neutral-900 text-white border border-neutral-800 rounded-xl p-4">
                <span className="text-[9px] font-black uppercase text-orange-400 tracking-wider block mb-1">Sugestão de CTA (Chamada de Ação)</span>
                <p className="text-xs font-bold text-neutral-100">
                  {result.cta}
                </p>
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="border-t border-neutral-200 pt-5 flex flex-col sm:flex-row gap-3">
              <button
                id="btn-copy-marketing"
                onClick={handleCopy}
                className="flex-1 px-4 py-3 border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-700 font-bold text-xs rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                {copied ? 'Copiado para Clipboard!' : 'Copiar Texto Completo'}
              </button>
              
              <button
                id="btn-whatsapp-marketing"
                onClick={handleShareWhatsApp}
                className="flex-1 px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-md shadow-emerald-500/10 flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
              >
                <Send size={14} />
                Enviar por WhatsApp
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
