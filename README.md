# CorreCRM_MVP

CRM simples para freelancers no Brasil, focado em fluxos via WhatsApp. Cole uma conversa e vire CRM em segundos.

## Push para GitHub (repositório privado)

O repositório já está com git inicializado e um commit inicial. Para enviar para um repositório privado no GitHub:

1. No GitHub: **New repository** → nome `CorreCRM` (ou outro) → **Private** → não marque "Add a README" → **Create repository**.
2. No terminal, na pasta do projeto:

```bash
git remote add origin https://github.com/SEU_USUARIO/CorreCRM.git
# ou com SSH: git remote add origin git@github.com:SEU_USUARIO/CorreCRM.git
git push -u origin main
```

Substitua `SEU_USUARIO` pelo seu usuário do GitHub.

## Stack

- **Monorepo**: pnpm + Turborepo
- **Web**: Next.js 15 (App Router) + Tailwind CSS
- **Mobile**: Expo (React Native) + Expo Router
- **Backend**: Next.js Route Handlers (TypeScript)
- **DB**: PostgreSQL 16 + Drizzle ORM
- **Auth**: Clerk
- **Shared**: types, Zod, extractor, API client em `packages/shared`

## Pré-requisitos

- Node 20+
- pnpm 9+
- Docker (para Postgres)

## Setup rápido

### 1. Instalar dependências

```bash
pnpm install
```

### 2. Banco de dados

```bash
# Subir Postgres
docker-compose up -d

# Rodar migrações
pnpm db:migrate

# (Opcional) Seed com dados de exemplo
pnpm db:seed
```

### 3. Variáveis de ambiente

Copie o exemplo e preencha:

```bash
cp .env.example .env
```

- `DATABASE_URL`: URL do Postgres (ex: `postgresql://correcrm:correcrm_local@localhost:5432/correcrm`)
- Clerk: crie um app em [clerk.com](https://clerk.com), pegue as chaves e o webhook secret para `user.created` apontando para `https://seu-dominio/api/webhooks/clerk`

Para **web** (`apps/web`), use o mesmo `.env` na raiz ou em `apps/web/.env.local` com:

- `CLERK_SECRET_KEY`
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_WEBHOOK_SECRET` (para provisionar workspace no primeiro login)

Para **mobile** (`apps/mobile`), crie `apps/mobile/.env` com:

- `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `EXPO_PUBLIC_API_URL` (ex: `http://localhost:3000` em dev; em dispositivo use o IP da máquina)

### 4. Rodar aplicações

**Web:**

```bash
pnpm --filter web dev
# ou na raiz (se configurado): pnpm dev
# Acesse http://localhost:3000
```

**Mobile:**

```bash
pnpm --filter mobile dev
# Escaneie o QR code com Expo Go (Android/iOS)
```

**Tudo (web em paralelo):**

```bash
pnpm dev
```

## Scripts principais

| Comando        | Descrição                    |
|----------------|------------------------------|
| `pnpm dev`     | Sobe web e mobile em dev      |
| `pnpm build`   | Build de todos os apps       |
| `pnpm test`    | Testes (shared + web)        |
| `pnpm db:migrate` | Aplica migrações Drizzle |
| `pnpm db:seed` | Popula banco com dados de exemplo |
| `pnpm db:generate` | Gera migrações a partir do schema |

## Estrutura do repositório

```
apps/
  web/          # Next.js (App Router, API, Tailwind)
  mobile/       # Expo + Expo Router
packages/
  db/           # Drizzle schema, client, migrations, seed
  shared/       # types, zod, extractor, phone/currency/whatsapp, API client, query keys
  config/       # tsconfig e eslint compartilhados
```

## Funcionalidades MVP-1

- **Hoje**: abas Hoje / Atrasados / Semana com próximas ações; Abrir WhatsApp, Copiar mensagem, Concluir, Reagendar
- **Colar**: colar conversa + origem → extração heurística (regex) → revisar e salvar contato + oportunidade + ação
- **Pipeline**: lista por estágio (Novo, Conversando, Proposta, Ganho, Perdido)
- **Contatos e Oportunidades**: CRUD, detalhe, link para WhatsApp
- **Templates**: mensagem/proposta com placeholders (ex: {NOME}, {SERVICO}, {VALOR})
- **Config**: conta (Clerk), plano placeholder (Free), exportar CSV

## Testes

- **Extractor** (packages/shared): `pnpm --filter @correcrm/shared test`
- **API** (apps/web): `pnpm --filter web test`

## Observações

- **Offline**: há fila local (localStorage na web, AsyncStorage no mobile) e hook `useOfflineQueue`; a integração em cada mutation pode ser feita checando `isOnline()` e enfileirando.
- **Export CSV**: o endpoint `/api/export` retorna um CSV com contatos, oportunidades e ações (requer autenticação).
- **Rate limit**: `/api/extract` usa limitador em memória (dev); em produção usar Redis ou similar (TODO no código).
