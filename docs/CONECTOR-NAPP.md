# Conector NAPP → App e Painel Poupe Já

O conector lê os produtos que a NAPP já sincroniza com o sistema do caixa e atualiza o banco do app:
**preço, preço promocional e estoque**, comparando pelo **código de barras (EAN)**.

- Produtos que já existem no painel: só preço e estoque mudam. Nome, foto, tarja e textos continuam como a farmácia deixou.
- Produtos novos: entram **ocultos**. Alguém da equipe confere a tarja e libera no painel (Catálogo → filtro "Ocultos").
- Aceita **JSON, CSV ou XML**, inclusive o formato de feed do Google. Descobre as colunas sozinho; se não achar, você informa os nomes.
- Tudo fica registrado na **Auditoria** como "integração automática (NAPP)".

---

## 1. O que pedir à NAPP

- Endereço (URL) da API ou do arquivo de produtos da loja Poupe Já SBC.
- Forma de acesso: token, chave de API ou usuário e senha.
- Um exemplo da resposta (alguns produtos), para conferir os nomes das colunas.

## 2. Colocar o conector no GitHub

No repositório **poupeja-app**:
1. **Add file → Create new file** → no nome, digite `api/.keep` → **Commit changes**.
2. Abra a pasta **api** → **Add file → Upload files** → envie o `sync.js` → **Commit changes**.

Fica assim: `poupeja-app/api/sync.js`.

## 3. Configurar na Vercel

Projeto **poupeja-app → Settings → Environment Variables**. Adicione:

| Nome | Valor |
|---|---|
| `SUPABASE_URL` | a Project URL do Supabase (a mesma do `config.js`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API → chave **service_role** (secreta) |
| `FEED_URL` | o endereço que a NAPP passar |
| `FEED_TOKEN` | o token da NAPP (se for do tipo "Bearer") |
| `SYNC_KEY` | uma senha longa inventada por você (ex.: 24 letras e números) |

Só se precisar:
- `FEED_HEADERS`: outro tipo de chave, em JSON. Ex.: `{"x-api-key":"CHAVE"}`
- `FEED_PATH`: onde está a lista no JSON. Ex.: `data.produtos`
- `FEED_MAP`: nomes das colunas, se o conector não achar sozinho. Ex.: `{"ean":"cod_barras","preco":"vlr_venda","estoque":"saldo"}`
- `FEED_ZERAR_AUSENTES`: `1` para zerar o estoque de produtos que sumirem do arquivo.

Depois de salvar as variáveis: **Deployments → ⋯ → Redeploy**.

> A chave **service_role** dá acesso total ao banco. Ela fica **só na Vercel**, nunca no `config.js`, no app ou no GitHub.

## 4. Testar

No painel: **Configurações → Integrações → Testar conexão**.
Aparece quantos produtos foram lidos, quantos mudariam e quantos são novos, **sem gravar nada**.
Se estiver certo, toque em **Sincronizar agora**.

## 5. Deixar automático

Crie uma conta grátis em **cron-job.org** e um agendamento:
- URL: `https://poupeja-app.vercel.app/api/sync?key=SUA_SYNC_KEY`
- Frequência: **a cada 10 minutos**

Pronto: preço e estoque do app acompanham o sistema do caixa sozinhos. O painel mostra a última sincronização em **Configurações → Integrações**.

## Se der erro

| Mensagem | O que fazer |
|---|---|
| O conector ainda não foi enviado | Confira se o arquivo está em `api/sync.js` no GitHub |
| SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY não configurados | Faltam variáveis na Vercel, ou falta o Redeploy |
| O sistema de origem respondeu 401/403 | Token ou chave da NAPP errados |
| Não achei a coluna do código de barras | Informe `FEED_MAP` com o nome da coluna |
| Não achei a lista de produtos no JSON | Informe `FEED_PATH` |

## Pedidos para o sistema do caixa

Se a NAPP permitir **receber pedidos**, dá para enviar os pedidos do app direto para o sistema da loja. Isso depende da documentação dela e é a próxima etapa.
