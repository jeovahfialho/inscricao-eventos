# 🌽 Festa Julina da Família Simões Mendes 2026

App de inscrição e rateio da festa julina da família. Responsivo, em português, feito para rodar de graça na Vercel.

## O que ele faz

- **Inscrição** — cada família se inscreve informando os participantes (nome + adulto/criança), podendo incluir quantos quiser.
- **QR code de acesso** — ao confirmar a inscrição, a família recebe um QR code e um link exclusivo para acessar/editar sua inscrição e ver quanto deve pagar.
- **Inscritos e rateio** — página pública com a lista de famílias, totais de adultos/crianças e a tabela do rateio.
- **Rateio inteligente** — divisão **por família**. Itens marcados como "apenas famílias com crianças" (ex: brinquedos) são divididos só entre quem tem criança; os demais entre todas as famílias.
- **Área do organizador** (`/admin`) — protegida por PIN. Cadastra os itens do rateio (nome, valor e regra de divisão) e permite excluir inscrições.

## Deploy na Vercel (grátis)

1. **Importar o projeto**: em [vercel.com/new](https://vercel.com/new), importe o repositório `jeovahfialho/inscricao-eventos` (framework Next.js é detectado automaticamente).
2. **Criar o banco (grátis)**: no painel do projeto na Vercel, vá em **Storage → Create Database → Neon (Postgres)** e escolha o plano **Free**. Ao conectar ao projeto, a Vercel injeta automaticamente a variável `DATABASE_URL` — não precisa configurar nada além disso. As tabelas são criadas automaticamente no primeiro acesso.
3. **Definir o PIN do organizador**: em **Settings → Environment Variables**, crie `ADMIN_PIN` com o PIN que você quiser (ex: `7391`). Sem essa variável, o PIN padrão é `2026`.
4. **Deploy** e pronto! Compartilhe o link com a família. 🎉

## Rodando localmente

```bash
npm install
cp .env.example .env   # ajuste DATABASE_URL para um Postgres seu
npm run dev
```

## Stack

- Next.js 15 (App Router) + TypeScript + Tailwind CSS 4
- Postgres (Neon na Vercel) via `pg` — schema criado automaticamente
- QR code gerado no servidor com `qrcode` (sem serviços externos)
