# Streetmob — ativação do painel e do catálogo em produção

> O código já contém a integração Supabase, mas a aplicação **não grava em produção**
> até a configuração externa ser concluída. A instalação do banco não é feita por
> alterações no GitHub.

## Ativação obrigatória na ordem correta

1. Crie um projeto Supabase da loja (ou utilize o projeto existente).
2. No **SQL Editor**, execute `supabase/schema.sql`.
3. No mesmo SQL Editor, execute `supabase/vendas.sql` para o controle de vendas.
4. Execute **`supabase/configuracoes.sql`**, que habilita a edição persistente de
   WhatsApp, logo, endereço, horários e textos da loja.
5. Em **Authentication > Users**, crie o funcionário ou dono que poderá editar o site.
   Para autorizar esse usuário como administrador, use as instruções finais de
   `supabase/schema.sql`. Nunca dê `service_role` ao navegador.
6. Na Vercel, projeto Streetmob > **Settings > Environment Variables**, configure
   exatamente:
   - `CATALOG_SOURCE=supabase`
   - `NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...` (chave pública **publishable**)
7. Faça **Redeploy** do projeto Vercel e acesse `/admin/login`.
8. Vá em **Loja**, personalize e salve os contatos. Em seguida cadastre
   um veículo com uma foto de teste autorizada e confira `/modelos`
   em uma janela anônima, em outro navegador e no celular.
9. Confirme que um usuário sem `app_metadata.role=admin` não consegue
   acessar o painel nem alterar dados; teste também a ordem e a troca das fotos.

**Observação:** nunca altere o banco ou faça testes de exclusão usando produtos
reais sem cópia de segurança. A exclusão do produto não apaga os arquivos de foto
para evitar perda de fotos utilizadas por mais de um cadastro.

## O que é administrável

- Produtos: preços, status, destaque, categoria atual, detalhes técnicos,
  imagens, reordenação, duplicação e exclusão.
- Banners: imagem, título, texto, link, ordem e visibilidade.
- Loja: nome, apresentação, WhatsApp, telefone, endereço, Instagram,
  link do Maps, avaliações, logo, textos da home e horários.
- Vendas: controle administrativo de entradas registradas pela equipe.

**Limitações ainda existentes:** as categorias permitidas são as três categorias
fixas do projeto (bicicleta, scooter e motinha). Os banners e as configurações
dependem das tabelas SQL correspondentes; alterações não serão persistidas sem
elas. Não existem depoimentos publicados sem dados reais. Os textos de rodapé,
alguns metadados e informações institucionais secundárias ainda têm trechos fixos.

## Verificação antes de publicar

- O pull request executa `npm ci`, `npm run lint`,
  `npx next typegen`, `npx tsc --noEmit` e `npm run build`.
- O CI usa `CATALOG_SOURCE=mock`: ele **não** valida o banco de produção.
- Faça também testes manuais com uma conta administradora real no ambiente de
  homologação, incluindo login/logout, upload, persistência, exclusão,
  estados de erro, site público e celular.

---

# Como conectar o site ao banco do painel administrativo

Hoje o site roda com **dados de exemplo** (`CATALOG_SOURCE=mock`). Este guia explica
como ligá-lo ao banco onde o painel administrativo grava os produtos.

> Resumo: o site só **lê** o catálogo. Todo o acesso a dados passa por
> `src/lib/catalog/index.ts`. Para trocar de banco, só os arquivos de
> `src/lib/catalog/` mudam. Nenhuma página ou componente precisa ser alterado.

---

## 1. Como os dados estão organizados no código

```
src/lib/catalog/
├── index.ts           ← ÚNICO ponto de acesso usado pelas páginas (cache de 60 s + regras do site)
├── source.ts          ← contrato (interface CatalogSource) que toda fonte cumpre
├── types.ts           ← formato interno do Produto e do Banner (abaixo)
├── filters.ts         ← filtros/ordenação (funções puras, sem acesso a dados)
├── mockSource.ts      ← fonte de EXEMPLO (ativa hoje)
└── supabaseSource.ts  ← fonte Supabase PREPARADA (desligada)
```

A variável `CATALOG_SOURCE` escolhe a fonte: `mock` (padrão) ou `supabase`.

Uma fonte só precisa entregar os **dados crus**, já no formato da seção 2:
`listProducts()`, `getProductBySlug(slug)` e `listBanners()`. As regras do site
(filtros, ordenação, destaques, contagem por categoria e ordem dos banners) ficam
em `index.ts` e `filters.ts` e valem para qualquer fonte.

**Atualização:** o que o dono cadastrar no painel aparece no site em até ~60 segundos
(cache com `cacheLife({ revalidate: 60 })` em `index.ts`).

---

## 2. Formato interno do Produto (`types.ts`)

É isso que o site espera receber, venha de onde vier.

| Campo              | Tipo                                              | Obrigatório | Se faltar…                                   |
| ------------------ | ------------------------------------------------- | ----------- | -------------------------------------------- |
| `id`               | texto                                             | sim         | –                                            |
| `slug`             | texto único (ex.: `neon-gts-2000`)                | sim         | – (vira o endereço `/modelos/neon-gts-2000`) |
| `nome`             | texto                                             | sim         | –                                            |
| `categoria`        | `"bicicleta"` \| `"scooter"` \| `"motinha"`       | sim         | produto não é exibido                        |
| `marca`            | texto                                             | não         | não aparece                                  |
| `preco`            | número (reais)                                    | não         | mostra **"Consulte"**                        |
| `precoPromocional` | número (reais)                                    | não         | sem promoção                                 |
| `fotos`            | lista de URLs (a 1ª é a capa)                     | não*        | mostra imagem padrão "Foto em breve"         |
| `descricao`        | texto                                             | não         | seção "Sobre o modelo" some                  |
| `destaque`         | sim/não                                           | sim         | aparece na home quando `true`                |
| `status`           | `"disponivel"` \| `"vendido"` \| `"sob_encomenda"` | sim         | assume `disponivel`                          |
| `cores`            | lista de textos                                   | não         | não aparece                                  |
| `specs`            | ver abaixo                                        | não         | "Ficha técnica" some                         |
| `criadoEm`         | data ISO (ex.: `2026-11-30T10:00:00Z`)            | sim         | usado em "Mais recentes"                     |

`specs` (todos opcionais; cada um só aparece se existir): `potenciaW`, `autonomiaKm`,
`velocidadeMaxKmh`, `bateria` (texto), `tempoRecargaH`, `pesoKg`, `aro` (texto).

**Banner:** `id`, `imagemUrl`, `titulo`, `subtitulo?`, `link?`, `ordem`.
Sem banners cadastrados, o carrossel da home usa os produtos em destaque.

---

## 3. Ligando ao Supabase (caminho já preparado)

### 3.1 Estrutura PROVISÓRIA esperada

`supabaseSource.ts` foi escrito para esta estrutura. **Ela ainda não foi confirmada com o
painel.** Se o painel usar nomes diferentes, veja o item 3.4.

```sql
-- Tabela de produtos
create table public.produtos (
  id                  uuid primary key default gen_random_uuid(),
  slug                text not null unique,
  nome                text not null,
  categoria           text not null check (categoria in ('bicicleta', 'scooter', 'motinha')),
  marca               text,
  preco               numeric(10, 2),
  preco_promocional   numeric(10, 2),
  descricao           text,
  fotos               text[] not null default '{}',  -- URLs completas OU caminhos no bucket "produtos"
  destaque            boolean not null default false,
  status              text not null default 'disponivel'
                      check (status in ('disponivel', 'vendido', 'sob_encomenda')),
  cores               text[],
  potencia_w          integer,
  autonomia_km        integer,
  velocidade_max_kmh  integer,
  bateria             text,
  tempo_recarga_h     numeric(4, 1),
  peso_kg             numeric(5, 1),
  aro                 text,
  criado_em           timestamptz not null default now()
);

-- Tabela de banners
create table public.banners (
  id          uuid primary key default gen_random_uuid(),
  imagem_url  text not null,
  titulo      text not null,
  subtitulo   text,
  link        text,
  ordem       integer not null default 0,
  ativo       boolean not null default true
);
```

### 3.2 Segurança (obrigatório)

O site usa a **chave pública** do Supabase, que fica visível no navegador. A proteção
real é o **RLS** (Row Level Security): qualquer pessoa pode **ler**, mas só o
administrador pode **escrever**.

```sql
-- Liga o RLS nas duas tabelas
alter table public.produtos enable row level security;
alter table public.banners  enable row level security;

-- Garante que a API pública enxerga as tabelas (só leitura)
grant select on public.produtos, public.banners to anon, authenticated;

-- Leitura pública do catálogo
create policy "Catálogo: leitura pública"
  on public.produtos for select
  to anon, authenticated
  using (true);

create policy "Banners ativos: leitura pública"
  on public.banners for select
  to anon, authenticated
  using (ativo);
```

As regras de **escrita** são responsabilidade do painel administrativo. Dois cuidados:

- `to authenticated` sozinho **não basta**: qualquer conta logada conseguiria editar.
  Restrinja ao administrador, por exemplo com um papel em `app_metadata`
  (nunca em `user_metadata`, que o próprio usuário consegue alterar):

  ```sql
  create policy "Admin: escreve produtos"
    on public.produtos for all
    to authenticated
    using      ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
    with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
  ```

- Para o painel atualizar uma linha, ele também precisa conseguir **lê-la** (política de
  SELECT), o que a política pública acima já cobre.

### 3.3 Fotos (Storage)

- Crie um bucket **público** chamado `produtos` (Storage → New bucket → Public).
- No campo `fotos`, o painel pode gravar a **URL pública completa** ou só o **caminho**
  dentro do bucket (ex.: `scooters/gts-1.jpg`). O site aceita os dois.
- `next.config.ts` já libera imagens de `*.supabase.co/storage/v1/object/public/**`.
- Se o painel fizer upload substituindo arquivos (upsert), ele precisa das permissões de
  INSERT + SELECT + UPDATE no Storage.

### 3.4 Se o banco do painel for DIFERENTE da estrutura acima

Ajuste **somente** em `src/lib/catalog/supabaseSource.ts`:

1. As constantes `TABLE_PRODUCTS`, `TABLE_BANNERS` e `STORAGE_BUCKET`.
2. A interface `ProdutoRow` (o formato da linha como vem do banco).
3. A função **`mapRowToProduct()`**: é o único lugar que conhece os nomes das colunas.
   Ela converte cada linha para o formato interno da seção 2.
   Exemplo: se o painel chama o preço de `valor`, troque `num(row.preco)` por `num(row.valor)`.
4. O mesmo para `mapRowToBanner()`, se houver banners.

### 3.5 Ativar

Na Vercel/Netlify (Settings → Environment Variables) ou em `.env.local`:

```
CATALOG_SOURCE=supabase
NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Depois faça um novo deploy. **Nunca** use a chave `service_role`/`secret` no site.

### 3.6 Testar

1. `npm run build && npm start` com as variáveis acima.
2. Abra `/modelos`: os produtos do banco devem aparecer.
3. Cadastre ou edite um produto no painel e recarregue o site depois de ~1 minuto.
4. Teste um produto sem preço, um sem foto e um "vendido".

---

## 4. Usando outro banco (Firebase, API própria, planilha…)

1. Crie `src/lib/catalog/firebaseSource.ts` (por exemplo) exportando um objeto que
   implemente `CatalogSource` (veja `source.ts`): só as 3 leituras cruas, convertendo os
   dados para o formato da seção 2. Use `mockSource.ts` como modelo.
2. Registre a fonte em `src/lib/catalog/index.ts`:
   ```ts
   const sources = { mock: mockSource, supabase: supabaseSource, firebase: firebaseSource };
   ```
3. Defina `CATALOG_SOURCE=firebase`.
4. Se as fotos vierem de outro domínio, adicione-o em `images.remotePatterns` no `next.config.ts`.
