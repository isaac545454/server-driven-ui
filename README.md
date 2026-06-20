# Server Drive UI (SDUI)

Plataforma Server-Driven UI com monorepo NX — backend Node/Fastify + frontend React/Vite + SQLite.

## Requisitos

- Node.js 20+
- pnpm

## Setup

```bash
pnpm install
pnpm seed        # popula SQLite com exemplo estilo Spotify
pnpm dev         # sobe API (:3333) e Web (:4200)
```

## Comandos

| Comando | Descrição |
|---------|-----------|
| `pnpm dev` | API + Web em paralelo |
| `pnpm seed` | Seed do banco (tela `home` Spotify) |
| `nx serve api` | Apenas API |
| `nx serve web` | Apenas frontend |

## URLs

- **Home (App):** http://localhost:4200/
- **Dashboard:** http://localhost:4200/admin
- **API:** http://localhost:3333/api
- **Health:** http://localhost:3333/api/health

## Arquitetura

- `apps/api` — Fastify + Drizzle ORM + SQLite
- `apps/web` — React + Vite + SDUI Renderer + Dashboard
- `libs/shared` — Schemas Zod e tipos compartilhados

Consulte [SPEC.md](./SPEC.md) para a especificação completa.
