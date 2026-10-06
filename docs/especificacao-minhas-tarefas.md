# Especificação — Screen "Minhas Tarefas"

Projeto **Feminine Clean Todo App** (`projects/4925121472440031509`) · Design system **Serene Minimal Task** · origin: STITCH.

## Visão geral

Screen única em formato desktop (artboard `2560x2266`), fluida entre `max-w-[760px]` (task river) e `1180px` (top bar). Implementação em HTML/CSS (Tailwind `@layer base` + config de tokens inline) + JS vanilla embutido. Todo o conteúdo é em pt-BR.

Arquivos: `screens/minhas-tarefas.html`, `screens/minhas-tarefas.png`, `screens/logo.png`, `screens/profile.png`.

## Estrutura da tela (top → bottom)

| # | Bloco | Elementos | Detalhes |
|---|-------|-----------|----------|
| 1 | **Header fixo** (`sticky`, `bg-surface/80`, `backdrop-blur-xl`) | Logo "Serène Tasks"; pill de data "Quarta-feira, 24 de Outubro" com dot pulsante; nav pill (Today/Upcoming/Projects/Archive, Today ativo em `primary-container`); chip de progresso "4 / 7 concluídas"; avatar | Altura `h-16`; sombra `0 1px 8px rgba(224,98,119,0.06)`; nav oculta em `<lg` |
| 2 | **Glows ambientais** | 3 blur-3xl radiais (`secondary-container`, `primary-fixed`, `tertiary-fixed`) | `pointer-events-none`; criam profundidade sem sombras pesadas |
| 3 | **Card principal** (`rounded-3xl`, branco, sombra blush difusa) | Eyebrow pill "Ritmo Diário • Foco Consciente"; H1 "Minhas Tarefas"; subtítulo "Organize o seu dia com leveza, intenção e elegância."; card de progresso "Progresso Hoje" | Sombra `0 16px 40px -8px rgba(224,98,119,0.08)`; padding `p-6 sm:p-8 md:p-10` |
| 4 | **Card de progresso dinâmico** | Contador pill "3 pendentes" (`counter-pill`); barra `progress-bar-fill` (gradiente `tertiary→primary`, 50%); "3 de 6 concluídas" + "50%" | `min-w-[210px]`, `rounded-2xl`, `bg-surface-container-low/80` |
| 5 | **Form de nova tarefa** | Ícone `add_circle`; input "O que você deseja realizar hoje com serenidade?" (max 120); select de categoria (✨ Trabalho, 🌸 Bem-estar, 🏡 Casa, 📓 Projetos, 🌿 Autocuidado); botão "Adicionar" | `focus-within` desenha ring `#a3334a`; container `inset` shadow sutil; botão `bg-primary` com glow `rgba(163,51,74,0.32)` |
| 6 | **Tabs de filtro** | Todas (6) · Ativas (3) · Concluídas (3) + indicador "Sincronizado" (ícone spa) | Tab ativa: pill branca com `text-primary` e badge `primary-fixed`; contadores atualizados via JS |
| 7 | **Lista de tarefas** (`task-list`) | Rows com checkbox circular 24px, título, chip de categoria (mapeamento pastel), badge "Prioritária" (high priority com dot `animate-ping`), botão excluir (aparece no hover em desktop) | Vazio → `empty-state` ("Mente tranquila e sem pendências"); tarefas concluídas com `opacity-70` + `line-through text-outline` |
| 8 | **Rodapé da lista** | "3 tarefas restantes para um dia realizado" (dot `bg-primary`); botão "Limpar concluídas" (ícone `mop`, hover `text-error`) | Atualizado por `updateStats()` |
| 9 | **Pill de afirmação** | "O progresso calmo é mais sustentável que a pressa." (ícone `favorite` em `tertiary`) | `rounded-full`, `backdrop-blur-md` |
| 10 | **Footer global** | "Serène Tasks — Mindful personal pacing"; "© 2024 Serène Tasks. All peaceful intentions reserved." | `bg-surface-container-low/60` |

## Dados e comportamento (JS)

Estado inicial — 6 tarefas (modelo): `{id, title, category, completed, priority}` com prioridades Alta/Média/Normal e categorias Trabalho, Bem-estar, Casa, Projetos.

- **Filtros** (`all`/`active`/`completed`): re-render + sincroniza badge de contagem e estilo no tab ativo.
- **Toggle concluída**: checkbox circular → `bg-primary` + check branco; título ganha `line-through`.
- **Excluir**: botão `delete-task-btn` (visível no group-hover desktop, `focus:opacity-100`).
- **Adicionar**: `unshift` na lista, reseta input, força filtro `all` se estiver em `completed`.
- **Limpar concluídas**: remove tasks com `completed=true` (não-op se nenhuma).
- **Stats unificados**: `updateStats()` recalcula contagens, barra (largura %, gradiente), `counter-pill`, percentual e texto motivacional de restantes. **Nota**: header mostra "4 / 7 concluídas" (estático) enquanto o card calcula 3/6 — divergência de mock presente no artefato gerado.
- **Segurança**: `escapeHtml()` aplicado a título e categoria; `maxlength=120` no input.

## Categorias → cores (mapeamento)

| Categoria | Classes Tailwind |
|-----------|------------------|
| Trabalho | `bg-primary-fixed/50 text-on-primary-fixed-variant` |
| Bem-estar | `bg-secondary-fixed text-on-secondary-fixed` |
| Casa | `bg-tertiary-fixed text-on-tertiary-fixed-variant` |
| Projetos | `bg-surface-container-high text-on-surface-variant` |
| Autocuidado | `bg-secondary-container/60 text-on-secondary-container` |
| fallback | `bg-surface-container text-on-surface-variant` |

## Responsividade

- `<sm`: form empilha verticalmente, tabs mantêm, delete opaco em `sm:opacity-0 group-hover`.
- `<lg`: nav do header some; `<md`: pill de data some.
- Container: `max-w-[760px]` no card; `max-w-[1180px]` no header/footer.