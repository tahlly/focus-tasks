# ADR-0003 · Linguagem cromática semântica

- **Status**: Aceito
- **Data**: 2026-10-06
- **Contexto**: Tokens precisam ser mapeáveis para estados e componentes de tarefas (prioridade, categoria, progresso).
- **Decisão**: Usar escala tipo Material 3 (`primary/secondary/tertiary`, `-container`, `-fixed`, `on-*`, `surface-*`) mas com paleta própria: primary `#A3334A`/hover `#E06277`, secondary `#71547C`/`#D8B4E2`, tertiary `#A12E70`/`#F472B6`. Categorias viram pastéis semânticos (`primary-fixed`, `secondary-fixed`, `tertiary-fixed`); prioridade Alta usa `error-container` + dot pulsing.
- **Consequências**: (+ ) Consistência com ferramentas de design (lexicons Material); (+ ) estados expressos por token, não por cor hard-coded. (-) Amplitude de tokens elevada (30+ cores) exige governança.