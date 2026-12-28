# GitHub TCG — Gerador de Cartas Colecionáveis Holográficas

Aplicação web feita com **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4** e **`next/og` (Satori)** que transforma qualquer perfil público do GitHub em uma carta holográfica 3D estilo RPG/TCG.

## Funcionalidades

- **Motor RPG/TCG dinâmico**: calcula automaticamente classe (ex.: *Titã do Kernel*, *Arquimago do Frontend*, *Mago do Backend*, *Necromante de Legado*, *Forjador de Sistemas*, *Oráculo dos Dados*, *Paladino Full-Stack*), elemento, raridade (`Comum`, `Rara`, `Épica`, `Lendária`, `Mítica`), nível, custo de mana, `HP`, `ATK`, `DEF` e habilidades especiais com base nos repositórios, linguagens, estrelas, seguidores, commits recentes e tempo de conta.
- **Carta Holográfica 3D Interativa**: inclinação 3D acompanhando o mouse (`perspective` + `rotateX/Y`), camadas CSS de foil arco-íris (`mix-blend-mode: color-dodge`), micro-linhas prismáticas, brilho especular dinâmico e verso clicável com o grimório de métricas reais do GitHub.
- **Exportação em PNG e Compartilhamento**: geração dinâmica de imagem PNG da carta (`/api/card/[username]/image`) e banner OpenGraph (`/api/card/[username]/image?format=og`) via `ImageResponse` (`next/og`), além de rota dedicada `/card/[username]`.
- **Deck Local**: histórico recente de cartas invocadas salvo no `localStorage`.

## Como rodar localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

### Variável de ambiente opcional

Para evitar o limite de 60 requisições/hora da API pública do GitHub, você pode definir um Personal Access Token em `.env.local`:

```env
GITHUB_TOKEN=seu_token_aqui
```
