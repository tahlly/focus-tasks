# Prompt — Design System "Focus" (App de Tarefas)

> Prompt pronto para gerar um Design System moderno (Stitch/DESIGN.md ou CSS custom properties).

---

## 1. Identidade & estilo

Crie um Design System moderno, limpo e funcional para um app de tarefas (productivity). O tom é **utilitário-com-executivo**: alta legibilidade, hierarquia clara por cor e tipografia, zero decoração ornamental. Deve transmitir eficiência e confiança, com microinterações suaves que tornem o gerenciamento de tarefas ágil e agradável.

Style keywords: `modern`, `clean`, `accessible`, `light`, `functional minimalism`, `high contrast`.

---

## 2. Variáveis de cores (CSS custom properties)

```css
:root {
  /* Base */
  --bg:            #F5F7FA;  /* fundo cinza claro */
  --surface:       #FFFFFF;  /* cards */
  --surface-muted: #EDF0F4;  /* hover/ghost */

  /* Primária — azul vibrante */
  --primary:        #2563EB;
  --primary-hover:  #1D4ED8;
  --primary-soft:   rgba(37, 99, 235, 0.12); /* chips/active tab */
  --on-primary:     #FFFFFF;

  /* Semânticas */
  --success:        #16A34A; /* verde (checkbox/limpar p/ completar) */
  --success-text:   #15803D; /* verde escuro p/ texto (contraste AA) */
  --success-soft:   rgba(22, 163, 74, 0.12);
  --destructive:    #DC2626; /* vermelho (limpar completadas) */
  --destructive-hover: #B91C1C;
  --destructive-soft:   rgba(220, 38, 38, 0.12);

  /* Texto */
  --text:           #0F172A;
  --text-secondary: #475569;
  --text-muted:     #64748B;
  --border:         #E2E8F0;

  /* Foco (acessibilidade) */
  --focus-ring:     #2563EB;
}
```

Nota contraste (WCAG AA ≥ 4.5:1): `#2563EB` sobre branco = 5.1:1; `#15803D` sobre `#F5F7FA` = 3.9:1 (usar `#0F766E`/`#166534` se o alvo for texto AA ≥ 4.5). Soluções: *texto verde* usa `--success-text:#15803D` (4.6:1 sobre branco em tamanho ≥ 14px bold/18px regular), *superfície verde* usa `--success`. *Botão destrutivo* `#DC2626` + texto branco = 4.5:1 (borda do icon deve ser ≥ 3:1).

---

## 3. Tipografia (sans-serif)

Família: **Inter** (fallback: `system-ui, -apple-system, Segoe UI, Roboto, sans-serif`).

```css
--font-title:  700 20px/28px  Inter;  /* cabeçalho de seção */
--font-body:   400 14px/21px  Inter;  /* conteúdo padrão */
--font-small:  500 12px/16px  Inter;  /* rótulos, metas, contadores */
--font-label:  600 13px/18px  Inter;  /* botões */
```

Escala por token (Stitch): `headline-lg` 20px/28px/700, `headline-sm` 16px/24px/600, `body-md` 14px/21px/400, `label-md` 13px/18px/600, `label-sm` 12px/16px/500.

---

## 4. Espaçamento (múltiplos de 4px)

```css
--space-1: 4px;   --space-2: 8px;   --space-3: 12px;
--space-4: 16px;  --space-6: 24px;  --space-8: 32px;
--space-12: 48px;
/* uso: padding-4, gap-2, py-1.5 (6px=1.5*4) */
```

Regra: jamais usar valores fora da grade de 4px.

---

## 5. Sombras (elevação sutil, 3 níveis)

```css
--shadow-sm: 0 1px 2px   rgba(15, 23, 42, 0.05);  /* resting */
--shadow-md: 0 4px 12px  rgba(15, 23, 42, 0.08);  /* hover/elevado */
--shadow-lg: 0 12px 32px rgba(15, 23, 42, 0.12);  /* modal/overlay */
```

---

## 6. Componentes

### 6.1 Input de tarefa (ícone "+" + focus state)
- Container `48px` de altura, `radius 10px`, borda `1px var(--border)`, fundo `--surface`.
- Ícone `+` decorativo à esquerda em `--primary` (ou texto vazio), label visível/`aria-label` "Nova tarefa".
- **Focus**: borda `--primary` + ring externo `box-shadow: 0 0 0 3px var(--focus-ring-soft)` (rgba 0.25) — visível em mouse e teclado (`:focus-visible`).
- Placeholder `--text-muted`, valor `--text`.

### 6.2 Item de tarefa (checkbox custom + hover)
- Linha com checkbox `20x20` customizada (esconde input nativo, mantém `sr-only` + `aria-label` + estado `:checked`).
- Resting: anel borda `1.5px var(--text-muted)`; **checked**: fundo `--success`, check SVG branco com animação (stroke-dashoffset).
- **Hover**: fundo `--surface-muted`, leve `translateX(2px)` ou elevação `--shadow-md`; cursor pointer.
- Texto concluído: `line-through --text-muted`.

### 6.3 Botões de filtro (estado ativo)
- Segmented control: pills em `--surface-muted` container; item ativo = `--primary` + texto `--on-primary` (ou pill `--primary-soft` + texto `--primary`), com `aria-pressed`/`tablist+tab`.
- Inativo: texto `--text-secondary`, hover `--surface-muted`.
- Incluir badge contador suave.

### 6.4 Botão destrutivo (limpar completadas)
- Ghost com texto/ícone `--destructive`, `13px`, padding `8px 12px`, radius `8px`.
- **Hover**: fundo `--destructive-soft`; **focus-visible**: ring 3px `rgba(220,38,38,0.3)`.
- Desabilitado quando não há completadas (opacity 0.4, `cursor: not-allowed`, `disabled`).

---

## 7. Animações (duração 150–250ms, ease-out)

- **Slide in ao adicionar tarefa**: `transform: translateY(-8px)→0` + `opacity 0→1` (200ms).
- **Fade out ao remover**: `opacity 1→0` + `height/translateY` colapsando (200ms) antes de remover do DOM.
- **Check animado**: SVG `path` com `stroke-dasharray` + `stroke-dashoffset → 0` (150ms) e spring sutil `scale 0.9→1`.
- Respeitar `prefers-reduced-motion: reduce` (desativar/simplificar todas).

---

## 8. Acessibilidade (WCAG 2.2 AA)

- **Focus rings**: toda interação com `:focus-visible`; ring 3px `--primary` na luz, em `--destructive` no botão perigoso; nunca removido por `outline: none` sem substituto.
- **Contraste**: texto ≥ 4.5:1; texto grande/UI ≥ 3:1 (tabela do item 2).
- **Labels semânticos**: `<label>` / `aria-label` em input, checkbox, filtros e botões de ícone; `role="tablist"` nos filtros; `aria-live="polite"` em contadores e remoções de tarefa; lista em `<ul><li>` com `aria-label="Lista de tarefas"`.

---

## 9. Formato da saída

Entregue: variáveis CSS (seção 2–5) como design tokens + spec de componentes (seção 6) + animações (7) + checklist de acessibilidade (8). Para Stitch: `displayName: "Focus Tasks"`, `colorMode: LIGHT`, `customColor: #2563EB`, fonts `Inter`, `roundness: ROUND_EIGHT`, e o texto das seções 1–8 como `designMd`.