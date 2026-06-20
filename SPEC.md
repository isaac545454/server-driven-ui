# Server Drive UI (SDUI) — Especificação Técnica

> Monorepo NX · Backend Node · Frontend React (Vite) · SQLite  
> Exemplo de referência: interface estilo Spotify com seções configuráveis (anúncios, álbuns, playlists, etc.)

---

## 1. Visão Geral

### 1.1 Objetivo

Construir uma plataforma **Server-Driven UI (SDUI)** onde:

1. **Dashboard (Admin)** — o operador configura telas, seções, componentes e textos sem deploy de frontend.
2. **Home (App)** — o frontend React consome um JSON de layout vindo da API e renderiza a interface dinamicamente.
3. **Persistência** — toda configuração fica no **SQLite**, versionada e editável via API REST.

### 1.2 Princípios SDUI

| Princípio | Descrição |
|-----------|-----------|
| **Schema-first** | Todo componente tem um `type` registrado no servidor e um renderer correspondente no cliente. |
| **Config ≠ Code** | Textos, imagens, ordem e visibilidade vivem no banco; o código só sabe *como* renderizar cada `type`. |
| **Fail-safe** | Componente desconhecido ou inválido → fallback visual + log, sem quebrar a página inteira. |
| **Preview** | Dashboard mostra preview em tempo real da Home antes de publicar. |

### 1.3 Escopo do MVP

- [x] Monorepo NX com apps `api` e `web`
- [x] CRUD de telas e seções no Dashboard
- [x] Home montada via config do banco
- [x] Exemplo Spotify: hero/banner, carrossel de álbuns, lista de playlists, anúncio promocional
- [ ] Auth multi-usuário (fase 2)
- [ ] i18n (fase 2)
- [ ] CDN para assets (fase 2 — MVP usa URLs externas)

---

## 2. Arquitetura

```
┌─────────────────────────────────────────────────────────────────┐
│                        NX Monorepo                              │
├─────────────────┬───────────────────────┬───────────────────────┤
│  apps/web       │  apps/api             │  libs/                │
│  React + Vite   │  Node + Fastify       │  shared-types         │
│  SDUI Renderer  │  REST API             │  sdui-schema          │
│  Dashboard UI   │  SQLite (better-sqlite│  ui-components        │
│                 │  ou Drizzle ORM)      │  (opcional)           │
└────────┬────────┴───────────┬───────────┴───────────┬─────────┘
         │                    │                       │
         │  GET /screens/:slug│                       │
         │  (published JSON)  │                       │
         └────────────────────┘                       │
                              ┌────────────────────────┘
                              │ tipos compartilhados
                              ▼
                    ScreenConfig (JSON validado por Zod)
```

### 2.1 Fluxo de dados

```mermaid
sequenceDiagram
    participant Admin as Dashboard (web/admin)
    participant API as API (Node)
    participant DB as SQLite
    participant App as Home (web)

    Admin->>API: POST /screens (draft)
    API->>DB: INSERT screen + sections
    Admin->>API: PATCH /screens/:id/sections
    Admin->>API: POST /screens/:id/publish
    API->>DB: UPDATE status = published, snapshot JSON

    App->>API: GET /screens/home
    API->>DB: SELECT published snapshot
    API-->>App: ScreenConfig JSON
    App->>App: SDUI Renderer monta UI
```

---

## 3. Estrutura do Monorepo (NX)

```
server-drive-ui/
├── apps/
│   ├── api/                    # Backend Node
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── routes/
│   │   │   │   ├── screens.ts
│   │   │   │   ├── sections.ts
│   │   │   │   └── assets.ts
│   │   │   ├── db/
│   │   │   │   ├── schema.ts
│   │   │   │   ├── migrations/
│   │   │   │   └── seed.ts       # dados exemplo Spotify
│   │   │   └── services/
│   │   │       └── screen-builder.ts
│   │   ├── project.json
│   │   └── tsconfig.json
│   │
│   └── web/                    # Frontend React + Vite
│       ├── src/
│       │   ├── main.tsx
│       │   ├── app/
│       │   │   ├── routes/
│       │   │   │   ├── HomePage.tsx
│       │   │   │   └── admin/
│       │   │   │       ├── DashboardLayout.tsx
│       │   │   │       ├── ScreenList.tsx
│       │   │   │       ├── ScreenEditor.tsx
│       │   │   │       └── SectionEditor.tsx
│       │   ├── sdui/
│       │   │   ├── registry.ts       # map type → component
│       │   │   ├── ScreenRenderer.tsx
│       │   │   ├── SectionRenderer.tsx
│       │   │   └── components/       # renderers Spotify-like
│       │   │       ├── HeroBanner.tsx
│       │   │       ├── AlbumCarousel.tsx
│       │   │       ├── PlaylistGrid.tsx
│       │   │       ├── PromoCard.tsx
│       │   │       ├── TextBlock.tsx
│       │   │       └── UnknownFallback.tsx
│       │   └── lib/
│       │       └── api.ts
│       ├── index.html
│       ├── vite.config.ts
│       └── project.json
│
├── libs/
│   └── shared/
│       ├── src/
│       │   ├── index.ts
│       │   ├── sdui-schema.ts        # Zod schemas
│       │   └── types.ts
│       └── project.json
│
├── data/
│   └── sdui.db                      # SQLite (gitignored)
│
├── nx.json
├── package.json
├── tsconfig.base.json
└── SPEC.md
```

### 3.1 Comandos NX (targets)

| Target | Comando | Descrição |
|--------|---------|-----------|
| `api:serve` | `nx serve api` | API em `http://localhost:3333` |
| `web:serve` | `nx serve web` | Vite em `http://localhost:4200` |
| `api:seed` | `nx run api:seed` | Popula DB com exemplo Spotify |
| `dev` | `nx run-many -t serve -p api,web` | Sobe tudo junto |

### 3.2 Stack técnica

| Camada | Tecnologia | Motivo |
|--------|------------|--------|
| Monorepo | **NX 20+** | Cache, graph de dependências, generators |
| Backend | **Node 20+**, **Fastify**, **Drizzle ORM** | Leve, tipado, migrations simples |
| DB | **SQLite** (`better-sqlite3`) | Zero infra, arquivo local, ideal para MVP |
| Validação | **Zod** (lib `shared`) | Schema único API + frontend |
| Frontend | **React 18**, **Vite**, **React Router**, **TanStack Query** | SDUI + cache de config |
| Estilo | **Tailwind CSS** | Layout Spotify-like rápido |
| Drag & drop (admin) | **@dnd-kit** | Reordenar seções no dashboard |

---

## 4. Modelo de Dados (SQLite)

### 4.1 Diagrama ER

```
screens ─────┬───── screen_versions (snapshot publicado)
             │
             └───── sections (ordem, type, props JSON, enabled)

assets (opcional MVP) — imagens upload local
```

### 4.2 Tabelas

```sql
-- Telas (ex: home, browse, profile)
CREATE TABLE screens (
  id            TEXT PRIMARY KEY,          -- uuid
  slug          TEXT UNIQUE NOT NULL,      -- 'home'
  title         TEXT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'draft',  -- draft | published
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);

-- Seções editáveis (draft)
CREATE TABLE sections (
  id            TEXT PRIMARY KEY,
  screen_id     TEXT NOT NULL REFERENCES screens(id) ON DELETE CASCADE,
  type          TEXT NOT NULL,             -- 'hero_banner', 'album_carousel', etc.
  sort_order    INTEGER NOT NULL DEFAULT 0,
  enabled       INTEGER NOT NULL DEFAULT 1,  -- 0 | 1
  props         TEXT NOT NULL,             -- JSON string
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);

-- Snapshot imutável ao publicar (SDUI consome isto)
CREATE TABLE screen_versions (
  id            TEXT PRIMARY KEY,
  screen_id     TEXT NOT NULL REFERENCES screens(id) ON DELETE CASCADE,
  version       INTEGER NOT NULL,
  config        TEXT NOT NULL,             -- ScreenConfig JSON completo
  published_at  TEXT NOT NULL,
  UNIQUE(screen_id, version)
);

CREATE INDEX idx_sections_screen ON sections(screen_id, sort_order);
CREATE INDEX idx_versions_screen ON screen_versions(screen_id, version DESC);
```

### 4.3 Regras de negócio

- **Draft**: edições em `sections` não afetam usuários finais.
- **Publish**: API monta `ScreenConfig`, incrementa `version`, grava em `screen_versions`, seta `screens.status = published`.
- **Rollback (fase 2)**: republicar versão anterior.
- **Slug único**: `GET /screens/:slug` retorna sempre a última versão publicada.

---

## 5. Contrato SDUI (JSON Schema)

### 5.1 `ScreenConfig` — payload principal

```typescript
// libs/shared/src/sdui-schema.ts

interface ScreenConfig {
  version: number;
  slug: string;
  title: string;
  theme?: {
    primaryColor?: string;   // ex: '#1DB954' (verde Spotify)
    backgroundColor?: string;
  };
  sections: SectionConfig[];
}

interface SectionConfig {
  id: string;
  type: SectionType;
  enabled: boolean;
  props: SectionProps;  // union discriminada por type
}

type SectionType =
  | 'hero_banner'
  | 'album_carousel'
  | 'playlist_grid'
  | 'promo_card'
  | 'text_block';
```

### 5.2 Props por componente (exemplo Spotify)

#### `hero_banner`
```json
{
  "type": "hero_banner",
  "props": {
    "headline": "Bem-vindo de volta",
    "subheadline": "Ouça suas playlists favoritas",
    "backgroundImage": "https://...",
    "cta": { "label": "Explorar", "href": "/browse" }
  }
}
```

#### `album_carousel`
```json
{
  "type": "album_carousel",
  "props": {
    "title": "Álbuns em destaque",
    "subtitle": "Lançamentos da semana",
    "items": [
      {
        "id": "alb-1",
        "title": "Midnights",
        "artist": "Taylor Swift",
        "coverUrl": "https://...",
        "href": "/album/midnights"
      }
    ]
  }
}
```

#### `playlist_grid`
```json
{
  "type": "playlist_grid",
  "props": {
    "title": "Feito para você",
    "columns": 4,
    "items": [
      {
        "id": "pl-1",
        "name": "Daily Mix 1",
        "description": "The Weeknd, Dua Lipa e mais",
        "coverUrl": "https://..."
      }
    ]
  }
}
```

#### `promo_card` (anúncio)
```json
{
  "type": "promo_card",
  "props": {
    "badge": "Premium",
    "title": "3 meses de Premium por R$ 0",
    "description": "Cancele quando quiser.",
    "imageUrl": "https://...",
    "cta": { "label": "Assinar", "href": "/premium" }
  }
}
```

#### `text_block`
```json
{
  "type": "text_block",
  "props": {
    "content": "Texto livre em markdown leve",
    "align": "left"
  }
}
```

### 5.3 Validação

- Zod valida no **backend** ao salvar/publicar.
- Frontend revalida ao receber (defesa em profundidade).
- `props` inválidos → erro 422 com detalhes por campo.

---

## 6. API REST

Base URL: `http://localhost:3333/api`

### 6.1 Público (Home / App)

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/screens/:slug` | Retorna `ScreenConfig` da versão publicada mais recente |
| `GET` | `/health` | Health check |

**Resposta `GET /screens/home`:**
```json
{
  "version": 3,
  "slug": "home",
  "title": "Home",
  "theme": { "primaryColor": "#1DB954", "backgroundColor": "#121212" },
  "sections": [ /* ... */ ]
}
```

### 6.2 Admin (Dashboard)

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/admin/screens` | Lista telas |
| `POST` | `/admin/screens` | Cria tela `{ slug, title }` |
| `GET` | `/admin/screens/:id` | Tela + sections (draft) |
| `PATCH` | `/admin/screens/:id` | Atualiza metadados |
| `POST` | `/admin/screens/:id/sections` | Adiciona seção |
| `PATCH` | `/admin/sections/:id` | Edita type/props/enabled |
| `DELETE` | `/admin/sections/:id` | Remove seção |
| `PUT` | `/admin/screens/:id/sections/reorder` | `{ orderedIds: string[] }` |
| `POST` | `/admin/screens/:id/publish` | Publica snapshot |
| `GET` | `/admin/screens/:id/preview` | Monta JSON draft (não publicado) |
| `GET` | `/admin/component-types` | Lista types + JSON Schema dos props |

### 6.3 Códigos de erro

| Status | Quando |
|--------|--------|
| `404` | Slug/ID inexistente ou tela sem versão publicada |
| `422` | Validação Zod falhou |
| `409` | Slug duplicado |

> **MVP**: Admin sem auth (localhost only). Fase 2: JWT + middleware.

---

## 7. Frontend — SDUI Renderer

### 7.1 Registry pattern

```typescript
// apps/web/src/sdui/registry.ts
const registry: Record<SectionType, React.ComponentType<SectionProps>> = {
  hero_banner: HeroBanner,
  album_carousel: AlbumCarousel,
  playlist_grid: PlaylistGrid,
  promo_card: PromoCard,
  text_block: TextBlock,
};
```

### 7.2 `ScreenRenderer`

1. Recebe `ScreenConfig`.
2. Aplica `theme` via CSS variables (`--color-primary`, etc.).
3. Filtra `sections` onde `enabled === true`.
4. Para cada seção: `registry[type]` ou `UnknownFallback`.
5. Keys estáveis: `section.id`.

### 7.3 Rotas

| Rota | Componente | Descrição |
|------|------------|-----------|
| `/` | `HomePage` | Busca `GET /screens/home`, renderiza SDUI |
| `/admin` | `ScreenList` | Lista de telas |
| `/admin/screens/:id` | `ScreenEditor` | Editor + preview split |
| `/admin/screens/:id/sections/:sectionId` | `SectionEditor` | Form dinâmico por `type` |

### 7.4 UI Spotify-like (Home)

Layout base:
```
┌──────────────────────────────────────────────────┐
│  Sidebar (fixa, não SDUI no MVP)                 │
│  ┌────────┐  ┌─────────────────────────────────┐ │
│  │ Home   │  │  [Hero Banner - SDUI]           │ │
│  │ Buscar │  │  [Album Carousel - SDUI]        │ │
│  │ Biblio │  │  [Promo Card - SDUI]            │ │
│  └────────┘  │  [Playlist Grid - SDUI]         │ │
│              └─────────────────────────────────┘ │
└──────────────────────────────────────────────────┘
```

- **Sidebar**: hardcoded no MVP (navegação estática).
- **Área principal**: 100% SDUI — configurável no Dashboard.

### 7.5 Dashboard — Editor de seção

Form **gerado a partir do schema** (`component-types`):

| Campo UI | Tipo schema | Widget |
|----------|-------------|--------|
| `headline` | `string` | Input text |
| `items` | `array` | Lista editável (add/remove/reorder) |
| `coverUrl` | `string` + format uri | Input URL + preview thumb |
| `enabled` | `boolean` | Toggle |

**Preview**: painel direito chama `GET /preview` e passa pelo mesmo `ScreenRenderer` da Home.

---

## 8. Seed — Exemplo Spotify

O comando `nx run api:seed` cria:

**Tela `home`** com 4 seções:

1. `hero_banner` — "Bem-vindo de volta" / imagem gradiente escuro
2. `album_carousel` — 6 álbuns fake (Midnights, Random Access Memories, etc.)
3. `promo_card` — anúncio Premium
4. `playlist_grid` — 8 playlists "Feito para você"

Tema: `primaryColor: #1DB954`, `backgroundColor: #121212`.

---

## 9. Plano de Implementação (Fases)

### Fase 0 — Bootstrap (1–2 dias)
- [ ] `npx create-nx-workspace@latest` (preset: apps, package manager: pnpm)
- [ ] Gerar `api` (Node) e `web` (React-Vite)
- [ ] Criar lib `shared` com Zod schemas
- [ ] Configurar proxy Vite → API (`/api` → `:3333`)

### Fase 1 — Backend + DB (2–3 dias)
- [ ] Drizzle schema + migrations
- [ ] CRUD screens/sections
- [ ] `screen-builder` (monta `ScreenConfig` a partir das tabelas)
- [ ] Endpoint publish + `GET /screens/:slug`
- [ ] Seed Spotify

### Fase 2 — SDUI Renderer (2–3 dias)
- [ ] Registry + 5 componentes Spotify-like
- [ ] `HomePage` com TanStack Query
- [ ] Theme via CSS variables
- [ ] Fallback para type desconhecido

### Fase 3 — Dashboard (3–4 dias)
- [ ] Lista de telas
- [ ] Editor com drag-and-drop de seções
- [ ] Form dinâmico por `component-types`
- [ ] Preview split ao vivo
- [ ] Botão Publicar

### Fase 4 — Polish (1–2 dias)
- [ ] Loading/error states
- [ ] Responsivo (mobile: sidebar colapsável)
- [ ] README com setup
- [ ] Testes unitários: schema Zod + screen-builder

**Total estimado MVP: ~10–14 dias**

---

## 10. Decisões Técnicas

| Decisão | Escolha | Alternativa descartada |
|---------|---------|------------------------|
| ORM | Drizzle | Prisma (mais pesado para SQLite simples) |
| API framework | Fastify | Express (menos performance/schema nativo) |
| Onde validar | Zod em `shared` | JSON Schema separado (duplicação) |
| Versionamento | Tabela `screen_versions` | Sobrescrever JSON na tela |
| Admin forms | Forms manuais por type no MVP | JSON editor puro (UX ruim) |

---

## 11. Extensibilidade (pós-MVP)

### Adicionar novo componente SDUI

1. Adicionar `type` em `SectionType` + Zod schema em `shared`.
2. Criar renderer em `apps/web/src/sdui/components/`.
3. Registrar em `registry.ts`.
4. Adicionar definição em `GET /admin/component-types`.
5. Criar campos no `SectionEditor` (ou gerador automático de form).

### Novas telas

Criar screen com slug `browse`, publicar — Home continua em `/`, browse em rota futura `/:slug` genérica.

---

## 12. Critérios de Aceite (MVP)

- [ ] `nx run-many -t serve -p api,web` sobe sem erros
- [ ] Seed popula SQLite com exemplo Spotify
- [ ] `GET /api/screens/home` retorna JSON válido
- [ ] `/` renderiza interface escura estilo Spotify com seções do banco
- [ ] Dashboard permite: adicionar seção, editar textos/imagens, reordenar, desabilitar
- [ ] Preview no admin reflete draft sem publicar
- [ ] Publicar atualiza Home imediatamente (invalidate query)
- [ ] Componente com `enabled: false` não aparece na Home
- [ ] Type inválido mostra fallback, não crash

---

## 13. Variáveis de Ambiente

```env
# apps/api/.env
PORT=3333
DATABASE_URL=./data/sdui.db
NODE_ENV=development

# apps/web/.env
VITE_API_URL=http://localhost:3333/api
```

---

## 14. Referências

- [NX Monorepo Docs](https://nx.dev)
- [Server-Driven UI (Shopify / Airbnb pattern)](https://shopify.engineering/server-driven-ui-at-shopify)
- [Drizzle + SQLite](https://orm.drizzle.team/docs/get-started-sqlite)
- [Vite + React](https://vite.dev/guide/)

---

*Documento gerado para o projeto `server-drive-ui`. Próximo passo sugerido: executar Fase 0 (bootstrap do monorepo).*
