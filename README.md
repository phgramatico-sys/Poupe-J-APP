# Poupe Já · App de vendas e painel administrativo

App de pedidos e painel de gestão da **Drogaria Poupe Já**, uma farmácia de bairro em São Bernardo do Campo (SP).
É um projeto real, feito para um cliente, e complementa o [site institucional](https://github.com/phgramatico-sys/drogaria-poupe-j-).

| Peça | Arquivo | No ar |
|---|---|---|
| **App de vendas** (cliente) | `index.html` | https://poupeja-app.vercel.app |
| **Painel administrativo** (equipe) | `admin.html` | https://poupeja-app.vercel.app/admin.html |

> **Status:** em fase de implantação. Enquanto o banco não é ligado, as duas telas rodam em **modo demonstração**, com dados fictícios guardados no navegador. Assim dá para testar tudo sem login real.

<p>
  <img src="docs/img/app-home.jpg" alt="Tela inicial do app" width="24%">
  <img src="docs/img/painel-inicio.jpg" alt="Visão geral do painel" width="73%">
</p>

## App de vendas (no estilo iFood)

- Catálogo com busca por nome, ativo ou sintoma, categorias, favoritos e ofertas relâmpago com prazo.
- Sacola com cupom, taxa de entrega por bairro, entrega ou retirada na loja.
- Envio da foto da receita para o farmacêutico validar antes da separação.
- Acompanhamento do pedido em tempo real e agendamento de serviços (aferição de pressão, glicemia, injetáveis).
- Lembrete de remédio de uso contínuo.
- **Medicamentos controlados (tarja preta) não são vendidos pelo app**, por regra no front-end e no banco.
- PWA instalável (manifest + service worker) e empacotável para Android e iOS com Capacitor.

## Painel administrativo

- **Login com 4 cargos**: administrador, farmacêutico, atendente e financeiro. Cada um vê só as telas e ações do seu cargo, e o banco confere o cargo de novo em cada operação.
- **Operação**: fila de pedidos com status e separação, validação de receitas e agenda de serviços.
- **Catálogo e estoque**: produtos, lotes com validade, estoque mínimo e importação por planilha.
- **CRM**: funil em kanban com arrastar e soltar, ficha do cliente com histórico, tarefas com prazo, segmentos e campanhas de WhatsApp que só vão para quem autorizou (LGPD).
- **Gestão**: financeiro, relatórios, cupons, lojas e logística, equipe com convites e histórico de alterações (auditoria).
- **Alertas** na tela inicial: pedidos parados, receitas para validar, estoque baixo e lotes vencendo.

<p>
  <img src="docs/img/painel-crm.jpg" alt="CRM com funil em kanban" width="49%">
  <img src="docs/img/painel-pedidos.jpg" alt="Fila de pedidos" width="49%">
</p>

## Arquitetura

```
 Cliente (app/PWA)  ─┐
                      ├──►  Supabase (PostgreSQL + Auth + Storage + Realtime)
 Equipe (painel)    ─┘            ▲
                                  │ upsert por EAN (service_role, só no servidor)
 Sistema da farmácia (NAPP) ──►  api/sync.js  (função serverless na Vercel, com cron)
```

- **Front-end**: HTML, CSS e JavaScript puro, sem framework, para carregar rápido em celulares simples.
- **Banco**: Supabase (PostgreSQL) com 14 tabelas, 16 funções e 8 gatilhos.
  - **RLS** (segurança por linha) em todas as tabelas: o cliente só lê o catálogo visível e os próprios pedidos; a equipe só acessa o que o cargo permite.
  - **Gatilhos** que validam as regras do pedido, criam o contato no CRM a partir de cada pedido ou agendamento, promovem o cliente a "fiel" a partir de 3 compras e registram auditoria.
  - **Funções RPC** com `security definer` para cadastro pelo site, validação de cupom e acompanhamento de pedido sem expor a tabela.
- **Integração (`api/sync.js`)**: lê o feed de estoque e preços do sistema da farmácia em JSON, CSV ou XML, mapeia os campos automaticamente e atualiza os produtos pelo código de barras. Produtos novos entram ocultos até a equipe revisar a tarja.
- **Hospedagem**: Vercel, com deploy contínuo a cada push no GitHub.

## Estrutura

```
index.html              app do cliente
admin.html              painel da equipe
config.js               URL e chave pública (anon) do Supabase; vazio = modo demonstração
dados.js                categorias e conversão entre banco e tela
sw.js, manifest.*       PWA
api/sync.js             integração com o sistema da farmácia
docs/supabase-setup.sql banco completo (tabelas, RLS, funções, gatilhos); pode rodar de novo sem erro
docs/GUIA-PAINEL.md     guia de implantação e uso do painel
docs/CONECTOR-NAPP.md   guia da integração de estoque
```

## Rodar localmente

```bash
npx serve .
```

Abra `http://localhost:3000` (app) e `http://localhost:3000/admin.html` (painel). Com o `config.js` vazio, tudo roda em modo demonstração. No painel, escolha o cargo em "Entrar como" para ver o que cada pessoa enxerga.

Para usar um banco de verdade, siga o [guia do painel](docs/GUIA-PAINEL.md): crie um projeto no Supabase, rode `docs/supabase-setup.sql` e preencha o `config.js`.

## Testes

O script do banco (`docs/supabase-setup.sql`) foi executado duas vezes seguidas num PostgreSQL 16, com uma réplica mínima dos esquemas do Supabase (`auth`, `storage`, papéis `anon`/`authenticated`), para conferir:

- pedido com item tarja preta é recusado pelo banco; pedido comum é aceito;
- visitante anônimo não lê pedidos nem contatos, mas consegue se cadastrar pelo site;
- o primeiro administrador entra com o código de instalação; atendente não vê campanhas nem consegue se promover;
- o último administrador não pode ser removido;
- cada pedido cria ou atualiza o contato no CRM, que vira "fiel" na 3ª compra;
- alterações de preço ficam registradas na auditoria.

As telas foram testadas com Playwright (Chrome), no celular e no computador.

## Segurança

- Só a chave pública (**anon**) vai no `config.js`. A chave `service_role` fica apenas nas variáveis de ambiente da Vercel, usada pela função de integração.
- A função de sincronização exige chave própria, segredo do cron ou login de um membro da equipe.
- Campanhas de WhatsApp não são disparadas em massa: cada mensagem é aberta uma a uma e só para contatos com consentimento.

---

Desenvolvido por [@phgramatico-sys](https://github.com/phgramatico-sys)
