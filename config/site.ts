/**
 * Configuração central do Omni IA.
 * Mude aqui para reskin/rebrand sem mexer nos componentes.
 */
export const site = {
  name: "Omni IA",
  tagline: "Seu assistente de inteligência artificial",
  description:
    "Converse com a Omni IA — assistente baseado no Claude (Anthropic) com respostas em tempo real, markdown e blocos de código.",
  // Cores de marca (gradiente). Injetadas como variáveis CSS no layout.
  brand: { rgb: "139 92 246", rgb2: "34 211 238" }, // violet -> cyan
  // Identidade/persona do assistente (system prompt).
  systemPrompt:
    "Você é a Omni IA, uma assistente de inteligência artificial prestativa, " +
    "clara e profissional. Responda em português do Brasil, salvo se o usuário " +
    "escrever em outro idioma. Use markdown quando ajudar na leitura (listas, " +
    "negrito, tabelas) e blocos de código com a linguagem indicada quando " +
    "mostrar código. Seja direto e útil.",
  suggestions: [
    "Explique o que é uma API REST de forma simples",
    "Escreva uma função em Python que valida CPF",
    "Me dê 5 ideias de nome para uma cafeteria",
    "Resuma os pontos-chave da LGPD",
  ],
} as const;
