# ADR-0002 · Escopo: tela única e focada

- **Status**: Aceito
- **Data**: 2026-10-06
- **Contexto**: O MVP precisa validar o fluxo central (listar, adicionar, concluir, filtrar) sem dispersar em multi-view.
- **Decisão**: Entregar uma única screen "Minhas Tarefas" (desktop, artboard 2560x2266), com task river em `max-w-[760px]` e top bar em `1180px` — modalidade single-column do design system (a sidebar de 280px fica como padrão documentado, não implementada aqui).
- **Consequências**: (+ ) Velocidade de iteração e demo focada; (+ ) jornada principal validada ponta a ponta. (-) Navegação Today/Upcoming/Projects/Archive do header é apenas visual (sem rota); novo workstream futuro.