# ADR-0007 · Implementação: tokens nativos em Tailwind (sem build)

- **Status**: Aceito
- **Data**: 2026-10-06
- **Contexto**: Entregar o artefato executável de forma simples, sem toolchain.
- **Decisão**: HTML + CDN Tailwind (`cdn.tailwindcss.com`) com `tailwind.config` inline que traduz 1:1 os tokens do design system (cores, `fontSize`, `spacing`, `borderRadius`), fontes via Google Fonts (Plus Jakarta Sans + Material Symbols Outlined) e lógica em JS vanilla embutido, com `escapeHtml` para inputs.
- **Consequências**: (+ ) Zero setup, abre direto no browser; (+ ) tokens visíveis/auditáveis no HTML. (-) CDN Tailwind é para protótipo (alta latência/CPM em produção); migrar para build (Vite/Tailwind local) antes de produção.