import React, { useState, useEffect } from 'react';
import { InternetPlan, Lead } from './types';
import CommissionCalculator from './components/CommissionCalculator';
import AssessmentQuiz from './components/AssessmentQuiz';
import OutreachCopilot from './components/OutreachCopilot';
import ProposalGenerator from './components/ProposalGenerator';
import LeadBoard from './components/LeadBoard';
import { Sparkles, Calculator, HelpCircle, FileText, Users, Award, ShieldAlert, Cpu } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const INITIAL_PLANS: InternetPlan[] = [
  {
    id: "plan-200",
    name: "Plano Ultra 200 Mega",
    speed: "200 Mega",
    upload: "100 Mega",
    price: 89.90,
    promoPrice: 59.90,
    promoDuration: "3 meses",
    description: "Navegação estável para redes sociais, estudos e Netflix em Full HD. Ótimo custo-benefício.",
    commission: 50.00,
    details: ["Wi-Fi de Alta Performance", "Instalação grátis (fidelidade 12 meses)", "Suporte local humanizado", "Tecnologia 100% Fibra Óptica"]
  },
  {
    id: "plan-400",
    name: "Plano Turbo 400 Mega",
    speed: "400 Mega",
    upload: "200 Mega",
    price: 119.90,
    description: "Excelente para múltiplos celulares e Smart TVs transmitindo simultaneamente em alta qualidade.",
    popular: true,
    commission: 75.00,
    details: ["Roteador Wi-Fi Gigabit dual-band", "Instalação grátis (fidelidade 12 meses)", "Sem limites de dados", "Ideal para famílias ativas"]
  },
  {
    id: "plan-600",
    name: "Plano Power 600 Mega",
    speed: "600 Mega",
    upload: "300 Mega",
    price: 139.90,
    description: "Super conexão ideal para residências com múltiplos usuários conectados, downloads rápidos e home office.",
    commission: 90.00,
    details: ["Roteador Wi-Fi Premium", "Instalação grátis (fidelidade 12 meses)", "Prioridade para vídeo chamadas e uploads", "Suporte prioritário"]
  },
  {
    id: "plan-1000-gamer",
    name: "Plano Gamer 1 Giga",
    speed: "1 Giga (1000 Mega)",
    upload: "500 Mega",
    price: 179.90,
    description: "O plano definitivo para gamers exigentes. Latência ultra-baixa (ping mínimo) e download instantâneo.",
    commission: 120.00,
    details: ["Roteador Wi-Fi Gamer de alta performance", "Instalação grátis (fidelidade 12 meses)", "Rota otimizada para servidores de jogos", "Suporte VIP dedicado"]
  },
  {
    id: "plan-1000-corp",
    name: "Plano Livre 1 Giga Corp",
    speed: "1 Giga (1000 Mega)",
    upload: "1 Giga Simétrico",
    price: 299.90,
    isBusiness: true,
    description: "Link dedicado de alta performance para empresas, comércios e escritórios com tráfego massivo.",
    commission: 200.00,
    details: ["Suporte técnico empresarial 24h", "Prazo de atendimento (SLA) de 4 horas", "Garantia de IP Público e fixação", "Upload simétrico de 1000 Mega"]
  }
];

const INITIAL_LEADS: Lead[] = [
  {
    id: "lead-1",
    name: "Guilherme Santos",
    phone: "11987654321",
    email: "gui.santos@email.com",
    address: "Av. Paulista, 1000 - Bela Vista, São Paulo - SP",
    status: "novo",
    planId: "plan-400",
    notes: "Gamer fanático, joga Counter-Strike e quer menor latência (ping).",
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "lead-2",
    name: "Mariana Costa",
    phone: "11977778888",
    email: "mari.costa@gmail.com",
    address: "Rua Augusta, 450 - Consolação, São Paulo - SP",
    status: "negociando",
    planId: "plan-600",
    notes: "Trabalha com Design Gráfico (Home Office) e envia arquivos pesados.",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "lead-3",
    name: "Roberto Oliveira",
    phone: "11966665555",
    email: "roberto.ol@uol.com.br",
    address: "Rua Pamplona, 1200 - Jardim Paulista, São Paulo - SP",
    status: "agendado",
    planId: "plan-1000-gamer",
    notes: "Casa de 3 andares com 15 aparelhos. Agendou instalação para sábado às 10h.",
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'copilot' | 'quiz' | 'catalog' | 'proposal' | 'crm'>('copilot');
  const [plans, setPlans] = useState<InternetPlan[]>(INITIAL_PLANS);
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);
  const [selectedPlan, setSelectedPlan] = useState<InternetPlan>(INITIAL_PLANS[1]);
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [totalPrice, setTotalPrice] = useState<number>(INITIAL_PLANS[1].price);

  // Load plans from API on mount
  useEffect(() => {
    fetch('/api/plans')
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('Fallback static plans used');
      })
      .then(data => {
        if (data && data.length > 0) {
          setPlans(data);
          // Sync default selected plan
          const defaultPlan = data.find((p: InternetPlan) => p.popular) || data[1] || data[0];
          setSelectedPlan(defaultPlan);
          setTotalPrice(defaultPlan.price);
        }
      })
      .catch(err => console.log("Using static initial plans fallback", err));
  }, []);

  const handlePlanSelection = (plan: InternetPlan, addOns: string[], computedPrice: number) => {
    setSelectedPlan(plan);
    setSelectedAddOns(addOns);
    setTotalPrice(computedPrice);
    
    // Auto shift tab to Proposal Generator for quick pitch!
    setActiveTab('proposal');
  };

  const handleUpdateLeadStatus = (leadId: string, newStatus: Lead['status']) => {
    setLeads(prevLeads =>
      prevLeads.map(lead =>
        lead.id === leadId ? { ...lead, status: newStatus } : lead
      )
    );
  };

  const handleDeleteLead = (leadId: string) => {
    setLeads(prevLeads => prevLeads.filter(lead => lead.id !== leadId));
  };

  const handleAddLead = (newLeadData: Omit<Lead, 'id' | 'createdAt'>) => {
    const newLead: Lead = {
      ...newLeadData,
      id: `lead-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    
    setLeads(prevLeads => [newLead, ...prevLeads]);
    
    // Switch to CRM tab automatically to review newly added client
    setActiveTab('crm');
  };

  return (
    <div className="min-h-screen bg-[#fafafc] flex flex-col text-neutral-900 selection:bg-orange-500/10 selection:text-orange-950">
      
      {/* Visual Header & Brand Bar */}
      <header className="bg-neutral-950 text-white shadow-xl border-b border-neutral-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo inspired by PDF original */}
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-7 flex items-center justify-center bg-transparent">
              {/* Infinity loops in orange gradient */}
              <div className="absolute left-0 w-6 h-6 border-4 border-gradient border-orange-500 rounded-full"></div>
              <div className="absolute right-0 w-6 h-6 border-4 border-gradient border-orange-500 rounded-full"></div>
              <div className="absolute w-3 h-3 bg-orange-600 rounded-full z-10 left-[18px] top-[9px]"></div>
            </div>
            <div className="flex flex-col">
              <span className="font-display font-black text-2xl tracking-tighter text-white leading-none">
                LIVRE<span className="text-orange-500">FIBRA</span>
              </span>
              <span className="text-[10px] uppercase font-black tracking-widest text-neutral-400 mt-1 leading-none">
                Liberdade em Internet
              </span>
            </div>
          </div>

          {/* Salesperson Identification & Indicator (No simulated metrics) */}
          <div className="flex items-center gap-3 bg-neutral-900 border border-neutral-800 px-4 py-2 rounded-xl text-xs">
            <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></span>
            <div className="text-left leading-tight">
              <span className="text-[10px] text-neutral-500 block uppercase font-bold tracking-wider">Agente Credenciado</span>
              <span className="font-extrabold text-neutral-200">assisteq@gmail.com</span>
            </div>
          </div>

        </div>
      </header>

      {/* Main Container Content */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Navigation Tabs Bar */}
        <div className="bg-white border border-neutral-200 p-2 rounded-2xl shadow-sm flex flex-wrap gap-1 md:gap-1.5">
          
          <button
            id="tab-copilot"
            onClick={() => setActiveTab('copilot')}
            className={`flex-grow md:flex-none flex items-center justify-center gap-2 px-5 py-3 text-xs font-extrabold rounded-xl transition-all cursor-pointer ${
              activeTab === 'copilot'
                ? 'bg-orange-500 text-white shadow-md shadow-orange-500/15'
                : 'text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50'
            }`}
          >
            <Sparkles size={14} />
            <span>Copiloto de IA</span>
          </button>

          <button
            id="tab-quiz"
            onClick={() => setActiveTab('quiz')}
            className={`flex-grow md:flex-none flex items-center justify-center gap-2 px-5 py-3 text-xs font-extrabold rounded-xl transition-all cursor-pointer ${
              activeTab === 'quiz'
                ? 'bg-orange-500 text-white shadow-md shadow-orange-500/15'
                : 'text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50'
            }`}
          >
            <HelpCircle size={14} />
            <span>Diagnóstico Consultivo</span>
          </button>

          <button
            id="tab-catalog"
            onClick={() => setActiveTab('catalog')}
            className={`flex-grow md:flex-none flex items-center justify-center gap-2 px-5 py-3 text-xs font-extrabold rounded-xl transition-all cursor-pointer ${
              activeTab === 'catalog'
                ? 'bg-orange-500 text-white shadow-md shadow-orange-500/15'
                : 'text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50'
            }`}
          >
            <Calculator size={14} />
            <span>Simulador de Planos</span>
          </button>

          <button
            id="tab-proposal"
            onClick={() => setActiveTab('proposal')}
            className={`flex-grow md:flex-none flex items-center justify-center gap-2 px-5 py-3 text-xs font-extrabold rounded-xl transition-all cursor-pointer ${
              activeTab === 'proposal'
                ? 'bg-orange-500 text-white shadow-md shadow-orange-500/15'
                : 'text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50'
            }`}
          >
            <FileText size={14} />
            <span>Ficha de Proposta</span>
          </button>

          <button
            id="tab-crm"
            onClick={() => setActiveTab('crm')}
            className={`flex-grow md:flex-none flex items-center justify-center gap-2 px-5 py-3 text-xs font-extrabold rounded-xl transition-all cursor-pointer relative ${
              activeTab === 'crm'
                ? 'bg-orange-500 text-white shadow-md shadow-orange-500/15'
                : 'text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50'
            }`}
          >
            <Users size={14} />
            <span>CRM de Vendas</span>
            {leads.length > 0 && (
              <span className={`absolute -top-1.5 -right-1 px-1.5 py-0.5 rounded-full text-[9px] font-black leading-none ${
                activeTab === 'crm' ? 'bg-white text-orange-600' : 'bg-orange-500 text-white'
              }`}>
                {leads.length}
              </span>
            )}
          </button>

        </div>

        {/* Dynamic Tab Switchboard with Smooth Animations */}
        <div className="relative min-h-[500px]">
          <AnimatePresence mode="wait">
            {activeTab === 'copilot' && (
              <motion.div
                key="copilot"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
              >
                <OutreachCopilot plans={plans} selectedPlan={selectedPlan} />
              </motion.div>
            )}

            {activeTab === 'quiz' && (
              <motion.div
                key="quiz"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
              >
                <AssessmentQuiz plans={plans} onSelectPlan={handlePlanSelection} />
              </motion.div>
            )}

            {activeTab === 'catalog' && (
              <motion.div
                key="catalog"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
              >
                <CommissionCalculator plans={plans} onSelectPlan={handlePlanSelection} />
              </motion.div>
            )}

            {activeTab === 'proposal' && (
              <motion.div
                key="proposal"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
              >
                <ProposalGenerator
                  selectedPlan={selectedPlan}
                  selectedAddOns={selectedAddOns}
                  totalPrice={totalPrice}
                  onSaveLead={handleAddLead}
                />
              </motion.div>
            )}

            {activeTab === 'crm' && (
              <motion.div
                key="crm"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
              >
                <LeadBoard
                  leads={leads}
                  plans={plans}
                  onUpdateLeadStatus={handleUpdateLeadStatus}
                  onDeleteLead={handleDeleteLead}
                  onAddLead={handleAddLead}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </main>

      {/* Humble, literal footer without unrequested copyright names or simulated stats */}
      <footer className="bg-white border-t border-neutral-200 py-6 mt-12 text-center text-xs text-neutral-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>LIVRE FIBRA - Plataforma Oficial de Venda Credenciada</p>
          <div className="flex items-center gap-1">
            <Cpu size={12} className="text-orange-500" />
            <span>Integrado com Google Gemini AI</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
