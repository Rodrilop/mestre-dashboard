# Mestre Dashboard

Dashboard mobile-first para gestão financeira de obras.

## Stack
- Next.js 14 (App Router)
- Supabase (banco de dados + RLS)
- Recharts (gráficos)
- Vercel (deploy)

## Deploy no Vercel (5 minutos)

### 1. Subir o código no GitHub
```bash
git init
git add .
git commit -m "feat: dashboard inicial"
gh repo create mestre-dashboard --private --push --source=.
```

### 2. Conectar ao Vercel
- Acessa vercel.com → New Project → Import do GitHub
- Seleciona o repositório `mestre-dashboard`
- Framework Preset: **Next.js** (detectado automaticamente)

### 3. Configurar variáveis de ambiente no Vercel
Settings → Environment Variables → adicionar:

| Nome | Valor |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://jcpxwmjoheuhsbiktrei.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | sua anon/publishable key |

### 4. Deploy
Clica em **Deploy** — em ~2 minutos o dashboard estará no ar.

## Desenvolvimento local
```bash
cp .env.example .env.local
npm install
npm run dev
```

Acessa: http://localhost:3000

## Estrutura
```
app/
  page.tsx          # Lista de obras
  obra/[id]/
    page.tsx        # Detalhe da obra (gráficos + lançamentos + alertas)
lib/
  supabase.ts       # Client + types
```
