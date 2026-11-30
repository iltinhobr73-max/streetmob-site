# Streetmob: site para clientes

Site da **Streetmob** (bicicletas, scooters e motinhas elétricas em Pedro Leopoldo / MG).
Catálogo com filtros, página de cada modelo, favoritos e contato direto pelo WhatsApp.

O **painel administrativo é outro projeto**. Este site apenas **lê** o catálogo.
Hoje ele roda com dados de exemplo. Para ligar ao banco do painel, veja
**[COMO-CONECTAR-O-BANCO.md](./COMO-CONECTAR-O-BANCO.md)**.

**Tecnologias:** Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS 4,
Motion (animações), Lenis (scroll suave), Embla (carrosséis) e lucide-react (ícones).

---

## Painel administrativo (`/admin`)

O dono da loja cadastra produtos, fotos, preços e banners em **`/admin`** (ex.:
`https://seu-site.vercel.app/admin`). O que ele salva aparece no site na hora.
O painel usa o **Supabase** (banco, login e fotos).

**Ligar o banco (uma vez):**
1. Supabase → **SQL Editor** → cole todo o `supabase/schema.sql` → **Run**.
2. Na Vercel/Netlify, cadastre as variáveis `CATALOG_SOURCE=supabase`,
   `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` e faça um novo deploy.

**Dar acesso a alguém:** Supabase → **Authentication → Users → Add user → Create new user**
(marque *Auto Confirm User*) e depois, no **SQL Editor**:

```sql
update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb where email = 'EMAIL@DA-PESSOA';
```

Só quem tem esse acesso consegue entrar e alterar dados (a regra fica no próprio banco).

## Rodar no computador

Requer **Node.js 20.9 ou mais recente**.

```bash
npm install
npm run dev          # desenvolvimento: http://localhost:3000
```

Versão de produção:

```bash
npm run build
npm start
```

Verificações de código:

```bash
npm run lint
npx tsc --noEmit
```

## Variáveis de ambiente

Nenhuma é obrigatória: sem elas, o site usa os dados de exemplo.
Veja todas, explicadas, em [`.env.example`](./.env.example).

| Variável                               | Para quê                                                                  |
| -------------------------------------- | ------------------------------------------------------------------------- |
| `CATALOG_SOURCE`                       | `mock` (exemplo, padrão) ou `supabase` (banco do painel)                  |
| `NEXT_PUBLIC_SUPABASE_URL`             | URL do projeto Supabase                                                   |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Chave **pública** do Supabase (ou `NEXT_PUBLIC_SUPABASE_ANON_KEY`)        |
| `NEXT_PUBLIC_SITE_URL`                 | Domínio próprio (ex.: `https://www.streetmob.com.br`). Opcional na Vercel/Netlify |

## Como trocar textos, logo, vídeo e fotos

| O que                                               | Onde                                                     |
| --------------------------------------------------- | -------------------------------------------------------- |
| WhatsApp, Instagram, mapa, horários, slogans, diferenciais | **`src/config/store.ts`** (tudo da loja fica aqui)  |
| Logo                                                | `public/img/logo.png` (quadrado, fundo transparente, ideal ≥ 512 px) |
| Foto da loja                                        | `public/img/loja.jpg` (paisagem, ideal ≥ 1600 px de largura) |
| Imagem de compartilhamento (WhatsApp/Facebook)      | `public/img/og.jpg` (1200 × 630)                         |
| Ícone da aba do navegador                           | `src/app/icon.png` e `src/app/apple-icon.png`            |
| Scooter da abertura (foto recortada, fundo transparente) | `public/img/gts.webp`                               |
| Cores e fontes                                      | `src/app/globals.css` (bloco `@theme`) e `src/app/layout.tsx` |
| Produtos e banners de exemplo                       | `src/lib/catalog/mockSource.ts` (só enquanto não houver banco) |

### Trocando a scooter da abertura

A abertura usa uma **foto real** da scooter, recortada (fundo transparente), e a animação é
feita em código: o holofote acende, a scooter entra, o farol acende e um reflexo de luz passa
pela carenagem. Para trocar a moto:

1. Tire a foto de frente/3/4, com a moto inteira, de preferência com fundo liso.
2. Remova o fundo (ex.: remove.bg ou `rembg`) e salve como `public/img/gts.webp` (WebP com
   transparência, ~800 px de largura, até ~150 KB). Se a proporção mudar, ajuste
   `aspect-ratio` em `.hero-stage` (globals.css).
3. Se o farol ficar em outro lugar da foto, ajuste `left`/`top` de `.scooter-headlight`
   (bloco "Cena da scooter na abertura" em `src/app/globals.css`).

## Publicar

### Vercel

1. Suba este projeto para um repositório no GitHub.
2. Em [vercel.com](https://vercel.com), **Add New → Project** e importe o repositório
   (Next.js é detectado sozinho).
3. Em **Settings → Environment Variables**, adicione as variáveis que for usar.
4. **Deploy**. O domínio de produção é detectado sozinho para os links do WhatsApp.

> Atenção: o plano grátis (Hobby) da Vercel é só para uso **não comercial**. Para o site
> de uma loja, use o plano Pro ou a Netlify.

### Netlify

1. Em [netlify.com](https://netlify.com), **Add new site → Import an existing project** e
   escolha o repositório. O Next.js é detectado e configurado sozinho.
2. Em **Site configuration → Environment variables**, adicione as variáveis.
3. **Deploy**. O endereço do site (`URL`) é detectado sozinho.

Usando domínio próprio, defina `NEXT_PUBLIC_SITE_URL` com ele.

## Estrutura

```
src/
├── app/                 páginas (/, /modelos, /modelos/[slug], /contato, /favoritos), SEO
├── components/
│   ├── catalog/         catálogo com filtros e favoritos
│   ├── home/            seções da página inicial (abertura com vídeo, categorias…)
│   ├── layout/          cabeçalho, rodapé, WhatsApp flutuante, scroll suave
│   ├── product/         card, galeria, preço, ficha técnica, compartilhar
│   ├── seo/             dados estruturados (schema.org)
│   ├── store/           horário de funcionamento e selo aberto/fechado
│   └── ui/              animações de entrada, linhas de LED, títulos
├── config/store.ts      TODOS os dados da loja
└── lib/
    ├── catalog/         acesso aos dados (ver COMO-CONECTAR-O-BANCO.md)
    ├── favorites.ts     favoritos salvos no navegador
    ├── format.ts        preço em R$ e links do WhatsApp
    ├── hours.ts         aberto/fechado no fuso de São Paulo
    └── seo.ts           dados estruturados para o Google
```

## Acessibilidade e movimento

O site respeita a opção **"reduzir movimento"** do celular ou computador. Com ela ativada,
o vídeo dá lugar à imagem estática e o scroll suave, o parallax, a inclinação dos cards e
a troca automática de banners são desligados.
