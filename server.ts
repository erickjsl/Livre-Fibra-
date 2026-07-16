import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize the Gemini Client on the server as per the gemini-api skill rules.
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Helper function to call Gemini with retries on 503/transient errors
async function generateContentWithRetry(options: any, maxRetries = 3, initialDelayMs = 1500) {
  let lastError: any = null;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await ai.models.generateContent(options);
    } catch (error: any) {
      lastError = error;
      const errorMessage = error.message || "";
      const isTransient = error.status === 503 || 
                          errorMessage.includes("503") || 
                          errorMessage.includes("high demand") || 
                          errorMessage.includes("UNAVAILABLE") ||
                          errorMessage.includes("Resource exhausted");
      
      if (isTransient && attempt < maxRetries) {
        console.warn(`Gemini API returned transient error (503/high demand) on attempt ${attempt}. Retrying in ${initialDelayMs * attempt}ms...`);
        await new Promise(resolve => setTimeout(resolve, initialDelayMs * attempt));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

app.post("/api/generate-marketing", async (req, res) => {
  try {
    const { category, channel, plan, price, customBenefits } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.status(400).json({ 
        error: "A chave API do Gemini (GEMINI_API_KEY) não está configurada nos segredos do AI Studio." 
      });
    }

    const prompt = `Você é o Copiloto de Vendas da LIVRE FIBRA (Slogan: "Liberdade em Internet"), uma empresa de internet de fibra óptica de altíssima velocidade, estabilidade e atendimento local humanizado.
Gere um material publicitário ou pitch de vendas para o seguinte canal e público-alvo:
- Canal: ${channel} (Exemplos: "whatsapp" para mensagens diretas com emojis, "instagram" para legenda de posts com hashtags, "flyer" para panfletos/folhetos rápidos e "cold_call" para roteiro de ligação telefônica rápida)
- Público-Alvo: ${category} (Exemplos: "gamer" focado em ping baixo e download rápido, "familia" focado em múltiplos aparelhos sem travar, "home_office" focado em estabilidade para reuniões e upload simétrico, "empresa" para alta demanda de links, "insatisfeito" focado em pessoas frustradas com quedas constantes da concorrência)
- Plano Ofertado: ${plan} por R$ ${price}/mês
- Benefícios Adicionais incluídos: ${customBenefits && customBenefits.length > 0 ? customBenefits.join(", ") : "Instalação grátis e suporte técnico prioritário"}

A mensagem gerada deve ser em português do Brasil (pt-BR), escrita de forma natural, envolvente, sem soar como robô ou spam, transmitindo credibilidade, liberdade de escolha, velocidade e economia. Adapte a linguagem de acordo com o canal e público. Por exemplo, use mais emojis e parágrafos curtos para WhatsApp, e hashtags modernas para Instagram.`;

    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hook: {
              type: Type.STRING,
              description: "Uma frase chamativa de impacto / slogan personalizado."
            },
            text: {
              type: Type.STRING,
              description: "O corpo do texto persuasivo ou roteiro de vendas adaptado."
            },
            benefits: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 ou 4 benefícios em formato de lista rápida."
            },
            cta: {
              type: Type.STRING,
              description: "A chamada para ação (Call to Action) ideal."
            }
          },
          required: ["hook", "text", "benefits", "cta"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Resposta vazia do Gemini");
    }

    const marketingData = JSON.parse(resultText);
    res.json(marketingData);
  } catch (error: any) {
    console.error("Erro na rota de geração:", error);
    const errorMessage = error.message || "";
    if (error.status === 503 || errorMessage.includes("503") || errorMessage.includes("high demand") || errorMessage.includes("UNAVAILABLE")) {
      return res.status(503).json({
        error: "O servidor de inteligência artificial (Gemini) está sob altíssima demanda neste momento de pico. Por favor, aguarde de 3 a 5 segundos e tente novamente. Suas informações não foram perdidas."
      });
    }
    res.status(500).json({ error: errorMessage || "Erro interno ao gerar conteúdo publicitário." });
  }
});

// Endpoint for static plans
app.get("/api/plans", (req, res) => {
  res.json([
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
    },
    {
      id: "plan-200-tv",
      name: "Plano Ultra 200 Mega + TV",
      speed: "200 Mega",
      upload: "100 Mega",
      price: 129.90,
      promoPrice: 89.90,
      promoDuration: "3 meses",
      hasTv: true,
      description: "O melhor da internet 100% fibra somado a canais de TV com filmes, desenhos, notícias e séries.",
      commission: 80.00,
      details: ["Grade completa de canais HD", "Roteador Wi-Fi dual-band incluído", "Instalação grátis (fidelidade 12 meses)", "Assista também no celular ou tablet"]
    },
    {
      id: "plan-400-tv",
      name: "Plano Turbo 400 Mega + TV",
      speed: "400 Mega",
      upload: "200 Mega",
      price: 139.90,
      hasTv: true,
      description: "Conexão de altíssima velocidade e entretenimento completo em alta definição para toda a família.",
      commission: 100.00,
      details: ["TV Box inclusa", "Wi-Fi de Alta Performance", "Instalação grátis (fidelidade 12 meses)", "Suporte técnico local rápido"]
    },
    {
      id: "plan-600-tv",
      name: "Plano Power 600 Mega + TV",
      speed: "600 Mega",
      upload: "300 Mega",
      price: 159.90,
      hasTv: true,
      description: "Super combo de velocidade extrema e TV Digital premium. Ideal para casas inteligentes.",
      commission: 110.00,
      details: ["Acesso a canais esportivos e filmes", "Roteador Wi-Fi de alta potência", "Suporte prioritário 24/7", "Instalação rápida grátis"]
    },
    {
      id: "plan-1000-tv",
      name: "Plano Gamer 1 Giga + TV",
      speed: "1 Giga (1000 Mega)",
      upload: "500 Mega",
      price: 209.90,
      hasTv: true,
      description: "A potência máxima de 1 Giga com TV Digital ultra integrada. O pacote definitivo de lazer e velocidade.",
      commission: 150.00,
      details: ["Wi-Fi 6 de última geração", "Suporte VIP", "Grade de TV Completa em 4K", "Instalação grátis em até 24h"]
    }
  ]);
});

// Setup Vite Dev Server / Prod Static files
async function initServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

initServer();
