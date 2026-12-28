# GitHub TCG — Gerador de Cartas Colecionáveis Holográficas

Aplicação web feita com **Next.js (App Router — Static Export)**, **TypeScript** e **Tailwind CSS v4** que transforma qualquer perfil público do GitHub em uma carta holográfica 3D estilo RPG/TCG, pronta para rodar no **GitHub Pages**.

## Funcionalidades

- **Motor RPG/TCG dinâmico**: calcula automaticamente classe (ex.: *Titã do Kernel*, *Arquimago do Frontend*, *Mago do Backend*, *Necromante de Legado*, *Forjador de Sistemas*, *Oráculo dos Dados*, *Paladino Full-Stack*), elemento, raridade (`Comum`, `Rara`, `Épica`, `Lendária`, `Mítica`), nível, custo de mana, `HP`, `ATK`, `DEF` e habilidades especiais a partir dos dados reais da API pública do GitHub.
- **Carta Holográfica 3D Interativa**: inclinação 3D acompanhando o mouse (`perspective` + `rotateX/Y`), camadas CSS de foil arco-íris (`mix-blend-mode: color-dodge`), micro-linhas prismáticas, brilho especular dinâmico e verso clicável com o grimório de métricas reais.
- **Exportação PNG em Alta Resolução (Client-side)**: gera e baixa o PNG da carta (`1200×1720` / 2x) diretamente no navegador via Canvas 2D — funciona 100% estático no GitHub Pages.
- **Links Compartilháveis & Deck Local**: compartilhe qualquer carta via `?user=<username>` e mantenha seu histórico recente salvo no `localStorage`.

## Como rodar localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Deploy no GitHub Pages

O workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) publica automaticamente a pasta estática `out/` no GitHub Pages a cada push na branch `main`.

1. No repositório do GitHub, acesse **Settings → Pages**.
2. Em **Build and deployment → Source**, selecione **GitHub Actions**.
3. Faça `git push` para a branch `main` (ou dispare manualmente na aba **Actions**).
4. O site ficará disponível em `https://rafaelmm16.github.io/TCG-do-GitHub/`.
