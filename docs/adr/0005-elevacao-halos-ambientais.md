# ADR-0005 · Elevação por halos ambientais, sem drop shadows pesados

- **Status**: Aceito
- **Data**: 2026-10-06
- **Contexto**: Profundidade sem poluir a superfície creme.
- **Decisão**: Sombras blush difusas (`rgba(224,98,119,0.06-0.08)`, radii 16–40px, offset quase zero) + camadas translúcidas com `backdrop-blur(12px)`. Glows radiais `blur-3xl` no fundo reforçam o clima sem elevar blocos.
- **Consequências**: (+ ) Sensação de "estúdio suave" e tátil; (+ ) contraste hierárquico por tom, não por sombra. (-) Blur/glow custam GPU em mobile e podem granular em telas de baixa densidade.