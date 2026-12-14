# Focus Tasks — Mini-Desafio: MVP Completo de Lista de Tarefas Agêntica

Projeto final do módulo **OpenCode** da **AlphaEdtech**.

> **Objetivo:** desenvolver um MVP funcional de lista de tarefas aplicando o **workflow agêntico completo** — do protótipo à implementação, conversando com a IA por prompts eficientes.

**Demo online:** [https://tahlly.github.io/focus-tasks/](https://tahlly.github.io/focus-tasks/)

## Contexto

Este é o projeto de conclusão do módulo. Todos os conceitos aprendidos foram aplicados:

- **Prototipagem com Google Stitch** — telas de referência em `screens/` e design system gerado a partir do Stitch (`docs/prompt-design-system.md`).
- **Separação de concerns** — marcação (`index.html`), estilos (`styles/`) e comportamento (`js/`) totalmente desacoplados.
- **Design System com variáveis CSS** — tokens de cor, tipografia, espaçamento, sombra, raio e movimento em `styles/design-system.css`, com tema claro/escuro.
- **Vanilla JS modular** — módulos IIFE sem frameworks, carregados em ordem de dependência (`storage → state → componentes → app`).
- **Prompts agênticos eficientes** — especificação e decisões registradas em `docs/` (especificação + 7 ADRs).

## Estrutura do projeto

```
index.html
styles/
  ├── design-system.css   # tokens, reset, btn, cabeçalho/rodapé, dark mode
  ├── components.css      # app-card, todo-input, filters, todo-item, aviso, toast
  └── animations.css      # keyframes, reveal, entrada/saída/pulso, reduced-motion
js/
  ├── core/
  │   ├── state.js        # estado + CRUD (TodoStore)
  │   └── storage.js      # wrapper de localStorage
  ├── components/
  │   ├── TodoInput.js    # campo de nova tarefa + validação
  │   ├── TodoItem.js     # templates do item e do estado vazio
  │   ├── TodoList.js     # delegation, edição inline, drag&drop, foco
  │   └── TodoFilters.js  # segmented control (padrão WAI-ARIA tabs)
  └── app.js              # inicialização e coordenação
docs/                     # especificação e ADRs do workflow agêntico
screens/                  # protótipos do Google Stitch
DESIGN.md                 # diretrizes de design
```

## Funcionalidades

- [x] Adicionar tarefa (Enter ou botão)
- [x] Toggle completa/incompleta
- [x] Deletar tarefa individual
- [x] Filtrar: Todas / Ativas / Completadas
- [x] Contador de tarefas ativas
- [x] "Limpar completadas"
- [x] Persistência no `localStorage`

**Bonus implementados**

- [x] Desfazer exclusão — aviso `Tarefa removida. Desfazer` (sem `confirm()`)
- [x] Edição inline (duplo clique ou botão)
- [x] Dark mode
- [x] Exportar/importar JSON
- [x] Atalhos de teclado (`/` focar input, `1` `2` `3` filtros, `T` tema)
- [x] Reordenar por drag & drop e por teclado (`Alt + ↑/↓`)

## Estado

```js
// Array de objetos
{ id, text, completed, createdAt }

// Métodos do TodoStore
addTodo, toggleTodo, deleteTodo, restoreTodo,
updateTodo, filterTodos, clearCompleted, reorder, setFilter
```

Mutações persistem no `localStorage` e notificam a UI via `subscribe()` (render agendado em microtask).

## Requisitos técnicos

| Requisito | Implementação |
|---|---|
| Zero frameworks | IIFEs + ES6+ puro, sem build |
| Event delegation | 1 listener por evento na `<ul>` da lista |
| Animações CSS via JS | classes `is-entering`, `is-completing`, `is-leaving`, `is-staggered`, `is-bumped` toggadas por JS |
| Validação | tarefa vazia recusada no input e na edição |
| Acessibilidade WCAG 2.2 AA | skip-link, `aria-live`, roles de tab/switch/status, foco restaurado, `prefers-reduced-motion` |
| Responsivo | breakpoints 860px e 560px |

## Como executar

Projeto estático — não há build.

```bash
# opção 1: servidor local
npx serve .

# opção 2
python -m http.server 8000
```

Ou abra `index.html` direto no navegador.

## Design System

Tokens em `styles/design-system.css` (camada 1), componentes em `components.css` (camada 2) e movimento em `animations.css` (camada 3). O tema escuro é aplicado por JS em `<html data-theme="dark">` e persiste no `localStorage`.

Decisões de design estão documentadas em `docs/adr/`:

1. Identidade *Serene Minimal Task*
2. Escopo de tela única
3. Linguagem cromática semântica
4. Tipografia
5. Elevação e halos ambientais
6. Comportamento GTD/mindfulness
7. Implementação de tokens sem build

---

Focus Tasks · JavaScript puro · WCAG 2.2 AA · AlphaEdtech — módulo OpenCode
