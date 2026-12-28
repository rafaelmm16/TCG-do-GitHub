# GitHub TCG — Gerador de Cartas Colecionáveis Holográficas

Transforme qualquer perfil público do GitHub em uma **carta colecionável holográfica 3D estilo RPG/TCG** gerada dinamicamente com base nas linguagens, repositórios, estrelas, seguidores e commits recentes da conta.

![Preview do GitHub TCG](./docs/preview.png)

> **Demo online (GitHub Pages):** `https://rafaelmm16.github.io/TCG-do-GitHub/`

---

## Funcionalidades

- **Motor RPG/TCG Dinâmico**: calcula automaticamente a **classe RPG** (*Titã do Kernel*, *Arquimago do Frontend*, *Mago do Backend*, *Necromante de Legado*, *Forjador de Sistemas*, *Oráculo dos Dados*, *Alquimista Mobile*, *Guardião da Nuvem*, *Paladino Full-Stack*, *Bardo Poliglota* ou *Aprendiz do Código*), **elemento**, **raridade** (`Comum`, `Rara`, `Épica`, `Lendária` e `Mítica`), nível, custo de mana, `HP`, `ATK`, `DEF`, 2 habilidades exclusivas e frase de lore.
- **Shaders Holográficos 3D & Acabamentos Foil**:
  - Inclinação 3D em perspectiva acompanhando o ponteiro + paralaxe interna no retrato e nos anéis rúnicos.
  - Stack de 4 camadas CSS (`color-dodge`, *etched foil* em contramovimento, brilho metálico rotativo nas bordas, feixe especular duplo e partículas cintilantes).
  - Seletor de acabamento: **`AUTO`**, **`PRISMA`**, **`COSMOS`**, **`OURO`** (*Secret Rare*) e **`OFF`**.
  - Verso clicável (*Grimório do Perfil*) com o detalhamento real das métricas do GitHub e índice de poder (`0–100`).
- **Exportação PNG em Alta Resolução (2x)**: gera e baixa a carta em `1200×1720` diretamente no navegador via Canvas 2D, funcionando 100% em hospedagem estática.
- **Compartilhamento & Deck Local**: compartilhe qualquer perfil pela URL (`?user=<username>`) e mantenha seu histórico de cartas invocadas salvo no `localStorage`.

## Stack

- **Next.js 16** (App Router + Static Export)
- **React 19** & **TypeScript**
- **Tailwind CSS v4**
- **Lucide React**
- **GitHub REST API** (consumida diretamente no cliente com cache em memória e fallback para perfis de demonstração)

## Como rodar localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador.

## Build estático e Deploy no GitHub Pages

O repositório já inclui o workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) que gera a pasta `out/` e publica automaticamente no GitHub Pages a cada push na branch `main`.

1. No GitHub, acesse **Settings → Pages**.
2. Em **Build and deployment → Source**, selecione **GitHub Actions**.
3. Faça `git push` para a branch `main` (ou execute o workflow manualmente na aba **Actions**).
