import React, { useState } from 'react';
import { Lead, InternetPlan } from '../types';
import { Users, Phone, MapPin, Trash2, CheckCircle, ArrowRight, RefreshCw, Search, PlusCircle, UserPlus } from 'lucide-react';

interface LeadBoardProps {
  leads: Lead[];
  plans: InternetPlan[];
  onUpdateLeadStatus: (leadId: string, newStatus: Lead['status']) => void;
  onDeleteLead: (leadId: string) => void;
  onAddLead: (lead: Omit<Lead, 'id' | 'createdAt'>) => void;
}

const SECTIONS: { value: Lead['status']; label: string; color: string; border: string; bg: string }[] = [
  { value: 'novo', label: 'Novo Contato', color: 'text-blue-600', border: 'border-blue-200', bg: 'bg-blue-50/50' },
  { value: 'negociando', label: 'Em Negociação', color: 'text-amber-600', border: 'border-amber-200', bg: 'bg-amber-50/50' },
  { value: 'agendado', label: 'Instalação Agendada', color: 'text-purple-600', border: 'border-purple-200', bg: 'bg-purple-50/50' },
  { value: 'concluido', label: 'Venda Concluída', color: 'text-emerald-600', border: 'border-emerald-200', bg: 'bg-emerald-50/50' }
];

export default function LeadBoard({
  leads,
  plans,
  onUpdateLeadStatus,
  onDeleteLead,
  onAddLead
}: LeadBoardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Quick lead add form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newPlanId, setNewPlanId] = useState(plans[0]?.id || '');
  const [newNotes, setNewNotes] = useState('');

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newPhone) return;

    onAddLead({
      name: newName,
      phone: newPhone,
      address: newAddress,
      email: '',
      status: 'novo',
      planId: newPlanId,
      notes: newNotes
    });

    // Clear and hide
    setNewName('');
    setNewPhone('');
    setNewAddress('');
    setNewNotes('');
    setShowAddForm(false);
  };

  const filteredLeads = leads.filter(lead => 
    lead.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    lead.phone.includes(searchTerm) || 
    (lead.address && lead.address.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div id="crm-lead-board-section" className="space-y-6">
      
      {/* CRM Actions Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-neutral-200 shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3.5 text-neutral-400" size={16} />
          <input
            id="input-crm-search"
            type="text"
            placeholder="Buscar leads por nome, telefone ou endereço..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs pl-9 pr-4 py-3 border border-neutral-200 rounded-xl focus:border-orange-500 outline-none font-medium"
          />
        </div>

        <button
          id="btn-crm-toggle-add-form"
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs py-3 px-5 rounded-xl transition-all flex items-center justify-center gap-2"
        >
          <UserPlus size={14} />
          {showAddForm ? 'Cancelar Cadastro' : 'Cadastrar Novo Lead'}
        </button>
      </div>

      {/* Quick Add Form Dropdown */}
      {showAddForm && (
        <form onSubmit={handleQuickAdd} className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block">Nome do Lead</label>
            <input
              id="crm-add-name"
              type="text"
              required
              placeholder="Ex: Amanda Lima"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full text-xs border border-neutral-200 rounded-xl px-4 py-2.5 outline-none focus:border-orange-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block">Telefone (WhatsApp)</label>
            <input
              id="crm-add-phone"
              type="text"
              required
              placeholder="Ex: (11) 98888-7777"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              className="w-full text-xs border border-neutral-200 rounded-xl px-4 py-2.5 outline-none focus:border-orange-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block">Plano Desejado</label>
            <select
              id="crm-add-plan"
              value={newPlanId}
              onChange={(e) => setNewPlanId(e.target.value)}
              className="w-full text-xs border border-neutral-200 rounded-xl px-4 py-2.5 bg-white text-neutral-800 outline-none focus:border-orange-500 font-semibold"
            >
              {plans.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 space-y-1.5">
            <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block">Endereço de Instalação</label>
            <input
              id="crm-add-address"
              type="text"
              placeholder="Rua, Número, Bairro, Cidade"
              value={newAddress}
              onChange={(e) => setNewAddress(e.target.value)}
              className="w-full text-xs border border-neutral-200 rounded-xl px-4 py-2.5 outline-none focus:border-orange-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block">Observações Iniciais</label>
            <input
              id="crm-add-notes"
              type="text"
              placeholder="Ex: Entrar em contato após o dia 10..."
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              className="w-full text-xs border border-neutral-200 rounded-xl px-4 py-2.5 outline-none focus:border-orange-500"
            />
          </div>

          <div className="md:col-span-3 pt-2 text-right">
            <button
              id="btn-crm-submit-add"
              type="submit"
              className="bg-neutral-900 hover:bg-black text-white font-extrabold text-xs py-2.5 px-6 rounded-xl transition-all"
            >
              Confirmar Cadastro de Lead
            </button>
          </div>
        </form>
      )}

      {/* Kanban Board / Pipeline Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {SECTIONS.map((section) => {
          const sectionLeads = filteredLeads.filter(l => l.status === section.value);

          return (
            <div
              key={section.value}
              id={`crm-column-${section.value}`}
              className={`rounded-2xl border ${section.border} ${section.bg} p-4 flex flex-col min-h-[450px] shadow-sm`}
            >
              {/* Column Title */}
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-neutral-200/55">
                <span className={`text-xs font-extrabold uppercase tracking-widest ${section.color}`}>
                  {section.label}
                </span>
                <span className="bg-white px-2.5 py-0.5 rounded-full text-[10px] font-bold text-neutral-500 border border-neutral-200">
                  {sectionLeads.length}
                </span>
              </div>

              {/* Column Leads List */}
              <div className="space-y-3 flex-1 overflow-y-auto max-h-[500px] pr-1">
                {sectionLeads.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12 text-neutral-400">
                    <p className="text-xs italic font-medium">Nenhum lead nesta etapa</p>
                  </div>
                ) : (
                  sectionLeads.map((lead) => {
                    const leadPlan = plans.find(p => p.id === lead.planId);

                    return (
                      <div
                        key={lead.id}
                        id={`crm-lead-card-${lead.id}`}
                        className="bg-white border border-neutral-200/80 rounded-xl p-3.5 shadow-sm space-y-3 relative group hover:border-neutral-300 transition-colors"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h5 className="font-extrabold text-neutral-900 text-xs tracking-tight">{lead.name}</h5>
                            <span className="text-[10px] text-neutral-400 font-bold block mt-0.5">Cadastrado {new Date(lead.createdAt).toLocaleDateString('pt-BR')}</span>
                          </div>
                          <button
                            id={`crm-lead-delete-${lead.id}`}
                            onClick={() => onDeleteLead(lead.id)}
                            className="text-neutral-300 hover:text-red-500 transition-colors p-1 rounded-md"
                            title="Remover Lead"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>

                        {/* Connection Specs */}
                        {leadPlan && (
                          <div className="bg-neutral-50 rounded-lg p-2 flex justify-between items-center text-[10px]">
                            <span className="font-bold text-neutral-700">{leadPlan.name.split(' ')[2] || leadPlan.name}</span>
                            <span className="font-extrabold text-orange-600">R$ {leadPlan.price.toFixed(2)}/mês</span>
                          </div>
                        )}

                        {/* Contacts */}
                        <div className="text-[10px] text-neutral-500 space-y-1">
                          <div className="flex items-center gap-1.5 font-semibold text-neutral-600">
                            <Phone size={11} className="text-orange-500 flex-shrink-0" />
                            <span>{leadPhoneFormatter(lead.phone)}</span>
                          </div>
                          {lead.address && (
                            <div className="flex items-start gap-1.5 text-neutral-500 leading-tight">
                              <MapPin size={11} className="text-orange-500 flex-shrink-0 mt-0.5" />
                              <span>{lead.address}</span>
                            </div>
                          )}
                        </div>

                        {lead.notes && (
                          <div className="text-[9px] bg-yellow-50 text-yellow-800 border border-yellow-200/50 p-2 rounded-lg font-medium leading-relaxed">
                            {lead.notes}
                          </div>
                        )}

                        {/* Status Advancement Quick Tools */}
                        <div className="pt-2 border-t border-neutral-100 flex gap-2 justify-end">
                          {section.value === 'novo' && (
                            <button
                              id={`crm-lead-advance-negoc-${lead.id}`}
                              onClick={() => onUpdateLeadStatus(lead.id, 'negociando')}
                              className="text-[10px] font-extrabold text-amber-600 hover:bg-amber-50 px-2 py-1 rounded-md flex items-center gap-1 border border-amber-200"
                            >
                              <span>Negociar</span>
                              <ArrowRight size={10} />
                            </button>
                          )}
                          {section.value === 'negociando' && (
                            <button
                              id={`crm-lead-advance-agenda-${lead.id}`}
                              onClick={() => onUpdateLeadStatus(lead.id, 'agendado')}
                              className="text-[10px] font-extrabold text-purple-600 hover:bg-purple-50 px-2 py-1 rounded-md flex items-center gap-1 border border-purple-200"
                            >
                              <span>Agendar</span>
                              <ArrowRight size={10} />
                            </button>
                          )}
                          {section.value === 'agendado' && (
                            <button
                              id={`crm-lead-advance-concl-${lead.id}`}
                              onClick={() => onUpdateLeadStatus(lead.id, 'concluido')}
                              className="w-full text-[10px] font-extrabold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 py-1.5 rounded-lg flex items-center justify-center gap-1 border border-emerald-200"
                            >
                              <CheckCircle size={11} />
                              <span>Concluir Venda!</span>
                            </button>
                          )}
                          {section.value === 'concluido' && (
                            <span className="text-[9px] text-emerald-600 font-extrabold uppercase tracking-wide bg-emerald-50 px-2 py-1 rounded-md border border-emerald-100 flex items-center gap-1">
                              ✓ Venda Ativa
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}

// Phone formatter helper to display nicely
function leadPhoneFormatter(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 11) {
    return `(${cleaned.substring(0, 2)}) ${cleaned.substring(2, 7)}-${cleaned.substring(7)}`;
  } else if (cleaned.length === 10) {
    return `(${cleaned.substring(0, 2)}) ${cleaned.substring(2, 6)}-${cleaned.substring(6)}`;
  }
  return phone;
}
