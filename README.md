# Omni IA

Chat de inteligência artificial em **Next.js 15** usando **Ollama** (IA local, gratuita e offline) como motor — respostas em **streaming**, **markdown** e blocos de **código copiáveis**. Tema escuro com gradientes (identidade da família Omni).

## Stack

- Next.js 15 (App Router) + React 19
- TypeScript + Tailwind CSS
- **Ollama** (modelo padrão: `llama3.2`) — roda no seu PC, sem chave de API
- `react-markdown` + `remark-gfm` + `rehype-highlight`

## Como rodar

1. Instale o **Ollama** (uma vez): https://ollama.com/download — depois de instalar, o app fica rodando em segundo plano na porta `11434`.

2. Baixe um modelo (uma vez):

   ```bash
   ollama pull llama3.2
   ```

   > Pode trocar por outros: `qwen2.5`, `gemma2`, `mistral`, `phi3`… Ajuste `OMNI_MODEL` no `.env`.

3. Instale as dependências do projeto:

   ```bash
   npm install --legacy-peer-deps
   ```

4. Suba o servidor de desenvolvimento (porta **3007**):

   ```bash
   npm run dev
   ```

   Acesse http://localhost:3007 — não precisa de chave nem internet.

## Estrutura

```
app/
  api/chat/route.ts   # rota de streaming que conversa com o Ollama (local)
  layout.tsx          # injeta cores de marca e estilos globais
  page.tsx            # monta o chat
components/
  Chat.tsx            # estado, streaming, input e sugestões
  MessageBubble.tsx   # balão de mensagem (usuário / IA)
  Markdown.tsx        # renderização de markdown + código
  CodeBlock.tsx       # bloco de código com botão "copiar"
config/site.ts        # nome, persona (system prompt), cores, sugestões
lib/                  # tipos e utilitários
```

## Personalização

Tudo o que é de marca/comportamento está em [`config/site.ts`](config/site.ts):

- `name`, `tagline`, `description` — identidade.
- `brand` — cores do gradiente (RGB).
- `systemPrompt` — persona/instruções da IA.
- `suggestions` — atalhos exibidos na tela inicial.

Para trocar o modelo, baixe outro com `ollama pull <modelo>` e ajuste `OMNI_MODEL` no `.env` (ex.: `qwen2.5`, `gemma2`, `mistral`).

## Build de produção

```bash
npm run build
npm run start
```
