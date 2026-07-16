import React, { useState, useEffect } from 'react';
import { InternetPlan, Lead } from '../types';
import { Copy, Check, Send, User, MapPin, Phone, Mail, FileText, BadgeCheck, AlertCircle, BookmarkPlus } from 'lucide-react';

interface ProposalGeneratorProps {
  selectedPlan: InternetPlan;
  selectedAddOns: string[];
  totalPrice: number;
  onSaveLead: (lead: Omit<Lead, 'id' | 'createdAt'>) => void;
}

export default function ProposalGenerator({
  selectedPlan,
  selectedAddOns,
  totalPrice,
  onSaveLead
}: ProposalGeneratorProps) {
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [clientNotes, setClientNotes] = useState('');
  
  const [copied, setCopied] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showValidationWarning, setShowValidationWarning] = useState(false);

  const getProposalMessage = () => {
    const addOnsText = selectedAddOns.length > 0 
      ? `\n➕ Serviços Adicionais:\n${selectedAddOns.map(a => `  • ${a}`).join('\n')}`
      : '';

    const basePrice = selectedPlan.price;
    const additionalCost = totalPrice - basePrice;

    let priceDetails = '';
    if (selectedPlan.promoPrice) {
      const finalPromo = selectedPlan.promoPrice + additionalCost;
      const finalPrice = selectedPlan.price + additionalCost;
      priceDetails = `R$ ${finalPromo.toFixed(2).replace('.', ',')}/mês nos primeiros ${selectedPlan.promoDuration} (depois R$ ${finalPrice.toFixed(2).replace('.', ',')}/mês)`;
    } else {
      priceDetails = `R$ ${totalPrice.toFixed(2).replace('.', ',')}/mês`;
    }

    return `🌐 *PROPOSTA COMERCIAL EXCLUSIVA - LIVRE FIBRA* 🌐
Olá, *${clientName || 'Cliente'}*! Segue abaixo a sua proposta personalizada de Internet Fibra Óptica de ultra-velocidade:

📋 *DETALHES DO SEU PLANO:*
━━━━━━━━━━━━━━━━━━━━
🚀 *Plano:* ${selectedPlan.name}
⚡ *Velocidade:* ${selectedPlan.speed} de Download
📤 *Upload:* ${selectedPlan.upload}
💰 *Valor Mensal:* ${priceDetails}${addOnsText}

💡 *BENEFÍCIOS EXCLUSIVOS INCLUSOS:*
• Tecnologia FTTH (Fibra Óptica de ponta a ponta pura)
• Instalação 100% Grátis com a fidelidade de 12 meses
• Roteador Wi-Fi de alta performance incluso em comodato
• Conexão sem franquia de consumo (ilimitada)
• Suporte local ágil e humanizado

📍 *Endereço de Instalação:* ${clientAddress || 'A confirmar'}

Para garantir estes valores promocionais e agendar a instalação da sua Livre Fibra, basta responder a esta mensagem! 😉

*LIVRE FIBRA* - _Liberdade em Internet_`;
  };

  const handleCopyProposal = () => {
    if (!clientName) {
      setShowValidationWarning(true);
      setTimeout(() => setShowValidationWarning(false), 3000);
    }
    navigator.clipboard.writeText(getProposalMessage());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveLead = () => {
    if (!clientName || !clientPhone) {
      setShowValidationWarning(true);
      setTimeout(() => setShowValidationWarning(false), 3000);
      return;
    }

    onSaveLead({
      name: clientName,
      phone: clientPhone,
      email: clientEmail,
      address: clientAddress,
      status: 'negociando',
      planId: selectedPlan.id,
      notes: `${clientNotes ? clientNotes + ' | ' : ''}Adicionais: ${selectedAddOns.join(', ') || 'Nenhum'}`
    });

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);

    // Clear form except name/address if needed
    setClientName('');
    setClientPhone('');
    setClientEmail('');
    setClientAddress('');
    setClientNotes('');
  };

  const handleSendWhatsApp = () => {
    if (!clientName) {
      setShowValidationWarning(true);
      setTimeout(() => setShowValidationWarning(false), 3000);
    }
    const text = encodeURIComponent(getProposalMessage());
    window.open(`https://api.whatsapp.com/send?phone=${clientPhone.replace(/\D/g, '')}&text=${text}`, '_blank');
  };

  return (
    <div id="proposal-generator-section" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      
      {/* Information Input Form (Left, 5 cols) */}
      <div className="lg:col-span-5 bg-white border border-neutral-200 rounded-2xl p-6 shadow-sm space-y-5">
        <div>
          <h4 className="text-lg font-bold text-neutral-900 font-sans tracking-tight font-bold">Gerador de Proposta Digital</h4>
          <p className="text-xs text-neutral-500 mt-1">Preencha os dados do cliente para formatar a proposta comercial e registrar no CRM.</p>
        </div>

        {showValidationWarning && (
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-3 rounded-xl flex items-center gap-2 text-xs">
            <AlertCircle size={14} className="flex-shrink-0" />
            <span>Nome e Telefone do cliente são recomendados para envio completo!</span>
          </div>
        )}

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-700 block uppercase tracking-wider flex items-center gap-1.5">
              <User size={13} className="text-orange-500" />
              Nome Completo do Cliente
            </label>
            <input
              id="input-client-name"
              type="text"
              placeholder="Ex: Carlos Silva"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full text-sm border border-neutral-200 focus:border-orange-500 rounded-xl px-4 py-3 outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-700 block uppercase tracking-wider flex items-center gap-1.5">
              <Phone size={13} className="text-orange-500" />
              Telefone (WhatsApp)
            </label>
            <input
              id="input-client-phone"
              type="text"
              placeholder="Ex: (11) 99999-9999"
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
              className="w-full text-sm border border-neutral-200 focus:border-orange-500 rounded-xl px-4 py-3 outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-700 block uppercase tracking-wider flex items-center gap-1.5">
              <MapPin size={13} className="text-orange-500" />
              Endereço de Instalação
            </label>
            <input
              id="input-client-address"
              type="text"
              placeholder="Rua, Número, Bairro, Cidade"
              value={clientAddress}
              onChange={(e) => setClientAddress(e.target.value)}
              className="w-full text-sm border border-neutral-200 focus:border-orange-500 rounded-xl px-4 py-3 outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-700 block uppercase tracking-wider flex items-center gap-1.5">
              <Mail size={13} className="text-orange-500" />
              E-mail do Cliente (Opcional)
            </label>
            <input
              id="input-client-email"
              type="email"
              placeholder="Ex: carlos@email.com"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              className="w-full text-sm border border-neutral-200 focus:border-orange-500 rounded-xl px-4 py-3 outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-700 block uppercase tracking-wider">
              Observações / Negociações Especiais
            </label>
            <textarea
              id="textarea-client-notes"
              rows={2}
              placeholder="Ex: Tem interesse em agendar para sábado de manhã..."
              value={clientNotes}
              onChange={(e) => setClientNotes(e.target.value)}
              className="w-full text-sm border border-neutral-200 focus:border-orange-500 rounded-xl px-4 py-3 outline-none resize-none"
            ></textarea>
          </div>
        </div>

        <div className="pt-2">
          <button
            id="btn-save-lead-crm"
            onClick={handleSaveLead}
            className="w-full bg-neutral-900 hover:bg-black text-white font-extrabold text-xs py-3.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2 active:scale-95 shadow-sm"
          >
            <BookmarkPlus size={14} className="text-orange-400" />
            {saveSuccess ? 'Lead Salvo com Sucesso!' : 'Salvar Lead no CRM Livre'}
          </button>
        </div>
      </div>

      {/* Visual Quote Sheet Preview (Right, 7 cols) */}
      <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-2xl p-6 md:p-8 shadow-sm space-y-6 relative overflow-hidden flex flex-col justify-between">
        
        {/* Decorative Pure-CSS Livre Fibra Branding Loop */}
        <div className="absolute right-0 top-0 -mr-16 -mt-16 w-44 h-44 bg-gradient-to-br from-orange-500/10 to-orange-600/5 rounded-full blur-2xl"></div>

        <div className="space-y-6 relative z-10">
          {/* Header */}
          <div className="flex justify-between items-start pb-4 border-b border-neutral-100">
            <div>
              {/* CSS Brand Logo inspired by original PDF */}
              <div className="flex items-center gap-2 mb-1.5">
                <div className="relative w-8 h-5 flex items-center justify-center bg-transparent">
                  {/* Infinity loops */}
                  <div className="absolute left-0 w-4 h-4 border-3 border-orange-500 rounded-full"></div>
                  <div className="absolute right-0 w-4 h-4 border-3 border-orange-500 rounded-full"></div>
                  <div className="absolute w-2 h-2 bg-orange-600 rounded-full z-10 left-[12px] top-[6px]"></div>
                </div>
                <span className="font-sans font-black text-lg tracking-tight text-neutral-900 leading-none">
                  LIVRE<span className="text-orange-500">FIBRA</span>
                </span>
              </div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-400">Liberdade em Internet</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-black uppercase text-orange-600 tracking-wider block bg-orange-50 px-2.5 py-1 rounded-md">
                Orçamento de Vendas
              </span>
              <span className="text-[10px] text-neutral-400 font-bold block mt-1">Data: {new Date().toLocaleDateString('pt-BR')}</span>
            </div>
          </div>

          {/* Customer info preview */}
          <div className="bg-neutral-50 rounded-xl p-4 border border-neutral-100 space-y-2">
            <span className="text-[10px] font-black uppercase text-neutral-400 tracking-wider block">Dados do Cliente</span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
              <div>
                <strong className="text-neutral-500">Nome:</strong>{' '}
                <span className="text-neutral-800 font-bold">{clientName || 'Carlos Silva (Exemplo)'}</span>
              </div>
              <div>
                <strong className="text-neutral-500">WhatsApp:</strong>{' '}
                <span className="text-neutral-800 font-bold">{clientPhone || '(11) 99999-9999 (Exemplo)'}</span>
              </div>
              <div className="md:col-span-2">
                <strong className="text-neutral-500">Endereço:</strong>{' '}
                <span className="text-neutral-800 font-bold">{clientAddress || 'Rua das Flores, 123 - Centro (Exemplo)'}</span>
              </div>
            </div>
          </div>

          {/* Plan specs preview */}
          <div className="space-y-3">
            <span className="text-[10px] font-black uppercase text-neutral-400 tracking-wider block">Solução de Fibra Proposta</span>
            
            <div className="border border-neutral-200/80 rounded-xl p-4 flex justify-between items-center bg-white shadow-sm">
              <div>
                <span className="text-xs text-orange-600 font-bold uppercase tracking-wider block">Plano Selecionado</span>
                <h5 className="text-lg font-extrabold text-neutral-900 mt-0.5">{selectedPlan.name}</h5>
                <span className="text-xs font-semibold text-neutral-500">
                  Velocidade: {selectedPlan.speed} de Download | {selectedPlan.upload} Upload
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-neutral-400 block uppercase font-bold tracking-wider">Mensalidade</span>
                <span className="text-xl font-black text-neutral-900">R$ {selectedPlan.price.toFixed(2).replace('.', ',')}</span>
              </div>
            </div>

            {/* Selected Addons breakdown */}
            {selectedAddOns.length > 0 && (
              <div className="bg-orange-500/5 border border-orange-200/50 rounded-xl p-4 text-xs space-y-2">
                <strong className="text-orange-950 font-bold block">Serviços Adicionais Inclusos:</strong>
                <ul className="space-y-1">
                  {selectedAddOns.map((addon, idx) => (
                    <li key={idx} className="text-orange-900 flex items-center gap-1.5 font-medium">
                      <span className="text-orange-500 font-bold">✓</span>
                      {addon}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Pricing Terms & Total */}
          <div className="border-t border-b border-neutral-100 py-4 flex justify-between items-center bg-neutral-50/50 -mx-6 md:-mx-8 px-6 md:px-8">
            <div className="text-xs text-neutral-500 space-y-1">
              <span className="flex items-center gap-1 text-emerald-600 font-bold">
                <BadgeCheck size={14} /> Taxa de Instalação: Grátis (FTTH)
              </span>
              <span>Comodato de Equipamentos Gigabit Wifi incluso</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 block">Total Geral Promocional</span>
              {selectedPlan.promoPrice ? (
                <>
                  <span className="text-3xl font-black text-orange-500">
                    R$ {(selectedPlan.promoPrice + (totalPrice - selectedPlan.price)).toFixed(2).replace('.', ',')}
                  </span>
                  <span className="text-[10px] text-neutral-500 block mt-0.5 font-bold">
                    nos {selectedPlan.promoDuration} (depois R$ {totalPrice.toFixed(2).replace('.', ',')})
                  </span>
                </>
              ) : (
                <span className="text-3xl font-black text-orange-500">R$ {totalPrice.toFixed(2).replace('.', ',')}</span>
              )}
              <span className="text-[9px] text-neutral-400 block mt-1 font-bold">Fidelidade 12 meses (Instalação Grátis)</span>
            </div>
          </div>
        </div>

        {/* Action Panel */}
        <div className="pt-6 space-y-3">
          <div className="text-xs text-center text-neutral-400 flex items-center justify-center gap-1">
            <FileText size={12} />
            <span>Copie a proposta no formato ideal para enviar no WhatsApp ou Messenger</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              id="btn-copy-proposal-msg"
              onClick={handleCopyProposal}
              className="flex-1 px-4 py-3.5 border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-700 font-bold text-xs rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all shadow-sm"
            >
              {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
              {copied ? 'Copiado para Clipboard!' : 'Copiar Mensagem Formatada'}
            </button>
            <button
              id="btn-send-whatsapp-proposal"
              onClick={handleSendWhatsApp}
              className="flex-1 px-4 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-md shadow-emerald-500/10 flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
            >
              <Send size={14} />
              Enviar Proposta Comercial
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
