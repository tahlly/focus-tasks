# ADR-0006 · Comportamento: GTD com pacing mindfulness

- **Status**: Aceito
- **Data**: 2026-10-06
- **Contexto**: Definir microinterações e microcopy.
- **Decisão**: Fluxo core GTD (adicionar → categorizar → concluir → filtrar → limpar) embrulhado em reforço positivo: checkbox circular com check branco e spring (scale 1.1→1.0), estado concluído com strikethrough + fade 0.6s, chip "Prioritária" pulsante, pill de afirmação motivacional no rodapé e contadores textuais suaves ("3 tarefas restantes para um dia realizado").
- **Consequências**: (+ ) Reduz atrito e reforça hábito; (+ ) microcopy em pt-BR humaniza. (-) Texto dinâmico de restantes precisa de plural correto (implementado); animações devem respeitar `prefers-reduced-motion`.