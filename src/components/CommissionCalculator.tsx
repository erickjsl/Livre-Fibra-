import React, { useState } from 'react';
import { InternetPlan } from '../types';
import { TrendingUp, ShieldCheck, Wifi, Award, Calculator, DollarSign, Target, Tv, Briefcase, Plus, Check } from 'lucide-react';
import { motion } from 'motion/react';

interface CommissionCalculatorProps {
  plans: InternetPlan[];
  onSelectPlan: (plan: InternetPlan, addOns: string[], totalPrice: number) => void;
}

export default function CommissionCalculator({ plans, onSelectPlan }: CommissionCalculatorProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<string>(plans[1]?.id || plans[0]?.id || '');
  const [meshWifi, setMeshWifi] = useState(false);
  const [fixedTelephone, setFixedTelephone] = useState(false);
  const [fixedIp, setFixedIp] = useState(false);
  const [filterTab, setFilterTab] = useState<'all' | 'internet' | 'tv' | 'business'>('all');

  // Sales Statistics State (localized for demo)
  const [salesCount, setSalesCount] = useState(8);
  const [salesGoal, setSalesGoal] = useState(15);
  const [commissionGoal, setCommissionGoal] = useState(1200);

  const activePlan = plans.find(p => p.id === selectedPlanId) || plans[0];

  const calculateTotalPrice = () => {
    let price = activePlan ? activePlan.price : 0;
    if (meshWifi) price += 14.90;
    if (fixedTelephone) price += 19.90;
    if (fixedIp) price += 30.00;
    return price;
  };

  const getAddOnsList = () => {
    const list: string[] = [];
    if (meshWifi) list.push("Wi-Fi Mesh Ultra (+R$14,90/mês)");
    if (fixedTelephone) list.push("Telefonia Fixa Livre (+R$19,90/mês)");
    if (fixedIp) list.push("IP Público Fixo (+R$30,00/mês)");
    return list;
  };

  const calculateCommission = () => {
    let comm = activePlan ? activePlan.commission : 0;
    if (meshWifi) comm += 5.00;
    if (fixedTelephone) comm += 10.00;
    if (fixedIp) comm += 15.00;
    return comm;
  };

  // Calculate salesperson's total earnings based on static sales + this hypothetical sale
  const currentSalesCommission = 680; // pre-computed for 8 sales
  const projectedCommission = currentSalesCommission + calculateCommission();

  const handleCreateProposal = () => {
    if (activePlan) {
      onSelectPlan(activePlan, getAddOnsList(), calculateTotalPrice());
    }
  };

  // Filter plans according to selected tab
  const filteredPlans = plans.filter(plan => {
    if (filterTab === 'all') return true;
    if (filterTab === 'internet') return !plan.hasTv && !plan.isBusiness;
    if (filterTab === 'tv') return !!plan.hasTv;
    if (filterTab === 'business') return !!plan.isBusiness;
    return true;
  });

  return (
    <div id="commission-calculator-section" className="space-y-8">
      {/* Sales Goal and Gamification Dashboard */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 -mr-12 -mt-12 w-48 h-48 bg-orange-500/10 rounded-full blur-3xl"></div>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-orange-400 text-sm font-semibold tracking-wider uppercase mb-1">
              <Award size={16} />
              <span>Painel do Corretor Livre</span>
            </div>
            <h3 className="text-2xl font-bold font-sans tracking-tight">Suas Metas & Comissões</h3>
            <p className="text-neutral-400 text-sm mt-1">Acompanhe seu desempenho e potencialize suas vendas Livre Fibra.</p>
          </div>
          
          <div className="flex items-center gap-4 bg-neutral-800/60 p-4 rounded-xl border border-neutral-700/50">
            <div className="p-3 bg-orange-500/10 rounded-lg text-orange-400">
              <DollarSign size={24} />
            </div>
            <div>
              <div className="text-xs text-neutral-400">Comissão Acumulada</div>
              <div className="text-2xl font-black font-sans text-white">R$ {currentSalesCommission.toFixed(2)}</div>
            </div>
          </div>
        </div>

        {/* Goals Progress Bars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 pt-6 border-t border-neutral-800">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="flex items-center gap-1.5 text-neutral-300 font-medium">
                <Target size={14} className="text-orange-400" />
                Meta de Ativações ({salesCount}/{salesGoal})
              </span>
              <span className="text-orange-400 font-bold">{Math.round((salesCount / salesGoal) * 100)}%</span>
            </div>
            <div className="w-full bg-neutral-800 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-orange-600 to-orange-400 h-full rounded-full transition-all duration-500" 
                style={{ width: `${(salesCount / salesGoal) * 100}%` }}
              ></div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="flex items-center gap-1.5 text-neutral-300 font-medium">
                <TrendingUp size={14} className="text-orange-400" />
                Meta Financeira (R$ {currentSalesCommission}/R$ {commissionGoal})
              </span>
              <span className="text-orange-400 font-bold">{Math.round((currentSalesCommission / commissionGoal) * 100)}%</span>
            </div>
            <div className="w-full bg-neutral-800 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-orange-600 to-orange-400 h-full rounded-full transition-all duration-500" 
                style={{ width: `${(currentSalesCommission / commissionGoal) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Calculator & Catalog Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Plans Picker (Left & Middle, 2 Cols on large screens) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h4 className="text-lg font-bold text-neutral-900 font-sans tracking-tight">Catálogo de Planos Oficial</h4>
              <p className="text-sm text-neutral-500">Selecione o plano ou combo com as novas tarifas de 2026.</p>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap gap-1 bg-neutral-100 p-1 rounded-xl self-start md:self-center border border-neutral-200">
              <button 
                onClick={() => setFilterTab('all')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  filterTab === 'all' 
                    ? 'bg-white text-neutral-950 shadow-sm' 
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                Todos
              </button>
              <button 
                onClick={() => setFilterTab('internet')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  filterTab === 'internet' 
                    ? 'bg-white text-neutral-950 shadow-sm' 
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                Só Internet
              </button>
              <button 
                onClick={() => setFilterTab('tv')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                  filterTab === 'tv' 
                    ? 'bg-white text-neutral-950 shadow-sm' 
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                <Tv size={12} />
                Com TV
              </button>
              <button 
                onClick={() => setFilterTab('business')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                  filterTab === 'business' 
                    ? 'bg-white text-neutral-950 shadow-sm' 
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                <Briefcase size={12} />
                Empresarial
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPlans.map((plan) => (
              <div
                key={plan.id}
                id={`plan-card-${plan.id}`}
                onClick={() => setSelectedPlanId(plan.id)}
                className={`relative cursor-pointer rounded-2xl border-2 p-5 transition-all duration-200 select-none flex flex-col justify-between ${
                  selectedPlanId === plan.id
                    ? 'border-orange-500 bg-orange-500/5 shadow-md'
                    : 'border-neutral-200 bg-white hover:border-neutral-300 hover:shadow-sm'
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-3 left-4 bg-orange-500 text-white text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full flex items-center gap-1">
                    <Wifi size={10} />
                    Mais Vendido
                  </span>
                )}

                {plan.hasTv && (
                  <span className="absolute -top-3 right-4 bg-orange-100 text-orange-800 text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full flex items-center gap-1">
                    <Tv size={10} />
                    Combo TV
                  </span>
                )}

                <div>
                  <div className="flex justify-between items-start mb-2">
                    <h5 className="font-extrabold text-neutral-900 text-lg leading-tight">{plan.name}</h5>
                    <div className="text-right">
                      <span className="text-xs text-neutral-400 block">Download</span>
                      <span className="text-sm font-bold text-neutral-700">{plan.speed}</span>
                    </div>
                  </div>
                  
                  <p className="text-xs text-neutral-500 mb-4 line-clamp-2">{plan.description}</p>
                  
                  <ul className="space-y-1.5 mb-6">
                    {plan.details.slice(0, 3).map((detail, index) => (
                      <li key={index} className="text-xs text-neutral-600 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-neutral-100 pt-4 mt-auto flex items-end justify-between">
                  <div>
                    {plan.promoPrice ? (
                      <div>
                        <span className="text-[10px] text-orange-600 font-extrabold block uppercase tracking-wider">Promo {plan.promoDuration}</span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-2xl font-black text-neutral-900">R$ {plan.promoPrice.toFixed(2).replace('.', ',')}</span>
                          <span className="text-xs text-neutral-400">/mês</span>
                        </div>
                        <span className="text-[10px] text-neutral-400 block mt-0.5">Depois R$ {plan.price.toFixed(2).replace('.', ',')}</span>
                      </div>
                    ) : (
                      <div>
                        <span className="text-xs text-neutral-400 block">Valor Mensal</span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-2xl font-black text-neutral-900">R$ {plan.price.toFixed(2).replace('.', ',')}</span>
                          <span className="text-xs text-neutral-400">/mês</span>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="bg-neutral-100 px-3 py-1.5 rounded-lg text-right">
                    <span className="text-[10px] text-neutral-500 block uppercase font-bold tracking-wider">Comissão</span>
                    <span className="text-xs font-bold text-emerald-600">+ R$ {plan.commission.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            ))}
            {filteredPlans.length === 0 && (
              <div className="col-span-2 text-center py-12 bg-white border border-neutral-200 rounded-2xl">
                <p className="text-neutral-500 text-sm font-semibold">Nenhum plano encontrado nesta categoria.</p>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Calculator & Commission Summary (Right, 1 Col on large screens) */}
        <div className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between h-full">
          <div>
            <div className="flex items-center gap-2 pb-4 border-b border-neutral-100">
              <Calculator className="text-orange-500" size={20} />
              <h4 className="text-base font-bold text-neutral-900 font-sans">Simulador de Proposta</h4>
            </div>

            {/* Custom Add-ons Checklist */}
            <div className="py-5 space-y-4">
              <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Serviços Adicionais</span>
              
              <label 
                id="checkbox-mesh"
                className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-colors ${
                  meshWifi ? 'border-orange-300 bg-orange-50/5' : 'border-neutral-100 bg-neutral-50/50 hover:bg-neutral-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input 
                    type="checkbox" 
                    checked={meshWifi}
                    onChange={(e) => setMeshWifi(e.target.checked)}
                    className="accent-orange-500 h-4.5 w-4.5 rounded"
                  />
                  <div>
                    <span className="text-xs font-bold text-neutral-800 block">Wi-Fi Mesh Ultra</span>
                    <span className="text-[10px] text-neutral-500">Mais cobertura de sinal</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-neutral-800 block">+ R$ 14,90/mês</span>
                  <span className="text-[10px] text-emerald-600 font-semibold">+ R$ 5 Comis.</span>
                </div>
              </label>

              <label 
                id="checkbox-telefonia"
                className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-colors ${
                  fixedTelephone ? 'border-orange-300 bg-orange-50/5' : 'border-neutral-100 bg-neutral-50/50 hover:bg-neutral-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input 
                    type="checkbox" 
                    checked={fixedTelephone}
                    onChange={(e) => setFixedTelephone(e.target.checked)}
                    className="accent-orange-500 h-4.5 w-4.5 rounded"
                  />
                  <div>
                    <span className="text-xs font-bold text-neutral-800 block">Telefonia Fixa Livre</span>
                    <span className="text-[10px] text-neutral-500">Chamadas locais ilimitadas</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-neutral-800 block">+ R$ 19,90/mês</span>
                  <span className="text-[10px] text-emerald-600 font-semibold">+ R$ 10 Comis.</span>
                </div>
              </label>

              <label 
                id="checkbox-ip-fixo"
                className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-colors ${
                  fixedIp ? 'border-orange-300 bg-orange-50/5' : 'border-neutral-100 bg-neutral-50/50 hover:bg-neutral-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input 
                    type="checkbox" 
                    checked={fixedIp}
                    onChange={(e) => setFixedIp(e.target.checked)}
                    className="accent-orange-500 h-4.5 w-4.5 rounded"
                  />
                  <div>
                    <span className="text-xs font-bold text-neutral-800 block">IP Fixo Adicional</span>
                    <span className="text-[10px] text-neutral-500">Para servidores e câmeras</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-neutral-800 block">+ R$ 30,00/mês</span>
                  <span className="text-[10px] text-emerald-600 font-semibold">+ R$ 15 Comis.</span>
                </div>
              </label>
            </div>
          </div>

          {/* Pricing & Commission Summary */}
          <div className="border-t border-neutral-100 pt-5 space-y-4">
            <div className="bg-neutral-50 p-4 rounded-xl space-y-2.5">
              <div className="flex justify-between items-center text-sm">
                <span className="text-neutral-500">Mensalidade Cliente:</span>
                <span className="font-extrabold text-neutral-900 text-lg">
                  R$ {calculateTotalPrice().toFixed(2).replace('.', ',')}
                </span>
              </div>
              
              <div className="flex justify-between items-center text-sm pt-2.5 border-t border-neutral-200/50">
                <span className="text-neutral-500 flex items-center gap-1">
                  Sua Comissão nesta venda:
                </span>
                <span className="font-extrabold text-emerald-600 text-base">
                  + R$ {calculateCommission().toFixed(2).replace('.', ',')}
                </span>
              </div>
            </div>

            <button
              id="btn-create-proposal-from-calc"
              onClick={handleCreateProposal}
              className="w-full bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-700 hover:to-orange-600 text-white font-extrabold text-sm py-3.5 px-4 rounded-xl transition-all shadow-md shadow-orange-500/10 flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              Montar Proposta Oficial
            </button>
            <p className="text-[10px] text-center text-neutral-400">
              Venda garantida pela Livre Fibra. Fidelidade de 12 meses garante instalação grátis!
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
