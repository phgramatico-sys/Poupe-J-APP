# Painel administrativo Poupe Já – guia

O painel (`admin.html`) e o app (`index.html`) usam o mesmo banco de dados no **Supabase**.
Com o `config.js` vazio, os dois funcionam em **modo demonstração**, com dados fictícios guardados só no navegador.

## O que o painel tem

| Área | Para quê | Quem acessa |
|---|---|---|
| Visão geral | Faturamento, ticket médio, pedidos do dia, alertas (pedido parado, receita, estoque, validade), gráficos | Todos |
| Pedidos | Fila em tempo real, filtros, separação com checklist e lote FEFO, entregador, romaneio para imprimir, aviso ao cliente | Todos (financeiro só vê) |
| Validação de receitas | Visualizador com zoom, giro, contraste; checklist clínico; aprovar, pedir ajuste ou recusar com motivo | Admin, farmacêutico |
| Serviços farmacêuticos | Agenda do dia, pedidos de agendamento do app, confirmar, reagendar, registrar atendimento | Admin, farmacêutico, atendente |
| Catálogo e estoque | Preço, custo, margem, estoque, estoque mínimo, tarja, retenção de receita, equivalentes, lotes e validade | Admin, farmacêutico, atendente |
| Importar do sistema | Planilha do caixa (CSV/Excel) atualiza preço, estoque e custo pelo código de barras | Admin, atendente |
| Promoções e fidelidade | Cupons, ofertas relâmpago com início e fim, leve mais pague menos, convênios/PBM, pontos | Admin |
| **CRM** | Funil de atendimento, ficha completa do cliente com linha do tempo, tarefas da equipe e campanhas pelo WhatsApp | Admin, farmacêutico, atendente (campanhas: só admin) |
| Clientes e recorrência | Base de clientes do app, histórico, previsão de recompra de uso contínuo com lembrete no WhatsApp | Admin, farmacêutico, atendente |
| Financeiro e fiscal | Faturamento por forma de pagamento, conciliação (pago), número da NFC-e, estornos | Admin, financeiro |
| Relatórios | Mais vendidos, curva ABC, margem, ruptura, produtos parados, cupons, tempos de preparo e entrega | Admin, financeiro |
| Lojas e logística | Horários, bairros com taxa, entrega grátis, entregadores, alerta de pedido parado | Admin |
| Equipe e permissões | Pessoas e papéis, tabela de permissões, **auditoria** de quem alterou o quê | Admin |
| Configurações | Dados da farmácia, regras do app, situação das integrações | Admin |

Também tem: busca global (tecla `/`), sino de alertas, modo escuro e alerta sonoro de pedido novo.

## 1. Criar ou atualizar o banco

1. Entre em **supabase.com** e crie o projeto (região **São Paulo**). Se já criou antes, use o mesmo projeto.
2. **SQL Editor → New query** → cole todo o `supabase-setup.sql` → **Run**.
   O script instala do zero ou atualiza a versão anterior, sem apagar dados.
3. Embaixo do script aparece o **Código de instalação do painel** (8 letras e números). **Anote.**
4. Em **Project Settings → API**, copie a **Project URL** e a chave **anon public** para o `config.js`.
5. Recomendado: em **Authentication → URL Configuration**, coloque em *Site URL* o endereço do painel
   (`https://poupeja-app.vercel.app/admin.html`). Assim os links de confirmação e de nova senha voltam para o painel.

## 2. Publicar

Envie para o repositório **poupeja-app** no GitHub, substituindo os antigos:
`index.html`, `admin.html`, `config.js`, `dados.js`, `sw.js`, `manifest.webmanifest` e os ícones.

## 3. Cadastrar o administrador (primeiro acesso)

1. Abra **https://poupeja-app.vercel.app/admin.html** e toque em **Criar conta**.
2. Digite seu nome, e-mail e uma senha (mínimo 8 caracteres).
3. Se o Supabase mandar um e-mail de confirmação, abra o link e depois **Entre**.
4. O painel pede o **código de instalação** do passo 1.3. Com ele, a sua conta vira **Administrador**, com acesso a tudo.
   O código só vale uma vez.

> Prefere não depender do e-mail de confirmação? No Supabase, em **Authentication → Sign In / Providers → Email**, desligue *Confirm email*.

## Cadastrar funcionários

1. No painel: **Equipe e permissões → Funcionários e acessos → Cadastrar funcionário**.
2. Informe nome, e-mail e cargo: **Administrador**, **Farmacêutico**, **Atendente / Separador** ou **Financeiro**.
3. O painel gera a mensagem com as instruções. Envie pelo WhatsApp ou copie.
4. O funcionário abre o painel, toca em **Criar conta** com **o mesmo e-mail** e cria a própria senha. O acesso é liberado na hora, com o cargo escolhido.

Na mesma tela você muda o cargo, bloqueia ou remove o acesso de alguém. O painel nunca deixa a farmácia sem um administrador ativo.
Cada pessoa troca a própria senha tocando no seu nome, no menu. Quem esqueceu a senha usa **Esqueci a senha** na tela de entrada.

## 5. Primeira carga de produtos

1. Exporte do sistema do caixa o relatório de produtos/estoque em CSV ou Excel. Formate a coluna do código de barras como **Texto**.
2. No painel: **Importar do sistema** → arquivo → confira as colunas → **Analisar** → **Importar**.
3. Os novos entram **ocultos**. Em **Catálogo**, use o filtro **Ocultos** ou **Medicamento sem tarja**, defina a tarja e ligue **No app**.

## O que depende de integração externa

Estes itens ainda não funcionam sozinhos e aparecem como "não ligado" em Configurações:

- **Pagamento online** (Pix automático, cartão no app, Apple/Google Pay): precisa de contrato com um gateway. Hoje o pagamento é na entrega e o painel marca "Pago".
- **NF-e / NFC-e:** é emitida no sistema do caixa; o painel registra o número.
- **Notificações push enviadas pela loja:** precisa do Firebase no app instalado. Lembretes de recompra são enviados pelo WhatsApp.
- **Estoque 100% automático:** precisa de um conector no computador do caixa. Hoje é por importação da planilha.
- **Várias filiais:** o banco está preparado para uma unidade; filiais exigem uma tabela de lojas e estoque por unidade.
- **Taxa de conversão:** precisa de uma ferramenta de análise de acessos no app.
- **Integração com PBM e logística parceira:** depende de contrato com cada operadora.


## CRM: como funciona

**De onde vêm os contatos**
- **Site:** o formulário "Cadastre-se e economize mais" (Fidelidade, ofertas e "Falar com a farmácia") cai direto no CRM como **Novo contato**. Quem manda uma mensagem gera uma tarefa "Responder mensagem do site".
- **App:** todo pedido, receita ou agendamento cria ou atualiza o contato. Com 3 pedidos ou mais, o cliente vira **Cliente fiel**.
- **Balcão:** cadastre pelo painel (CRM → Contatos → Novo contato).
- **Clientes antigos do app:** CRM → Contatos → **Trazer clientes dos pedidos**.

**Funil:** Novo contato → Em conversa → Cliente → Cliente fiel (ou Inativo). Arraste o cartão ou use o seletor do cartão.

**Ficha:** dados, autorização de WhatsApp, interesses, tags (ex.: Hipertenso), responsável, histórico de pedidos e conversas, remédios de uso contínuo, tarefas. Botões de WhatsApp e ligação registram o contato automaticamente.

**Campanhas (só administrador):** escolha o público (etapa, origem, interesse, tags, bairro, aniversariantes, sem contato há X dias, remédio acabando) e a mensagem (`{nome}` e `{produto}` são preenchidos sozinhos). Depois toque em **Enviar** em cada contato: o WhatsApp abre com o texto pronto e o envio fica registrado.
As campanhas vão **só para quem autorizou** receber mensagens (LGPD). Envie aos poucos: o WhatsApp pode bloquear números que disparam muitas mensagens iguais. Envio automático em massa exige a API oficial do WhatsApp Business.

**LGPD:** o cliente pode pedir para corrigir ou apagar os dados. O administrador apaga em Ficha → **Apagar dados (LGPD)**.

**Formulário do site:** ele lê o `config.js` do app (`poupeja-app.vercel.app/config.js`). Com o Supabase configurado lá, os cadastros entram no CRM. Sem ele, o cadastro é enviado pelo WhatsApp da loja. Se o app ficar em outro endereço, avise para trocar o link no site.
