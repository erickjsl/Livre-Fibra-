export interface InternetPlan {
  id: string;
  name: string;
  speed: string; // e.g. "200 Mega"
  upload: string; // e.g. "100 Mega"
  price: number; // monthly price in R$
  promoPrice?: number; // promotional price
  promoDuration?: string; // e.g. "3 meses"
  hasTv?: boolean;
  isBusiness?: boolean;
  description: string;
  popular?: boolean;
  commission: number; // salesperson commission in R$
  details: string[];
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  status: 'novo' | 'negociando' | 'agendado' | 'concluido';
  planId?: string;
  notes?: string;
  createdAt: string;
}

export interface AdProfile {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: {
    value: string;
    label: string;
    points: Record<string, number>; // Maps planId to points
  }[];
}
