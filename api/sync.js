/* =====================================================================
   Conector de catálogo: NAPP (ou qualquer sistema que entregue um arquivo de produtos)
   Lê o arquivo/API de produtos (JSON, CSV ou XML), compara pelo código de barras (EAN)
   e atualiza preço e estoque no banco do app. Produtos novos entram OCULTOS até revisão.

   Variáveis de ambiente (Vercel → Project → Settings → Environment Variables):
     SUPABASE_URL                 ex.: https://xxxx.supabase.co
     SUPABASE_SERVICE_ROLE_KEY    chave "service_role" (secreta! só aqui, nunca no app)
     FEED_URL                     endereço da API/arquivo de produtos fornecido pela NAPP
     FEED_TOKEN      (opcional)   token: vai como "Authorization: Bearer <token>"
     FEED_HEADERS    (opcional)   cabeçalhos extras em JSON, ex.: {"x-api-key":"abc"}
     FEED_FORMAT     (opcional)   json | csv | xml  (sem isso, descobre sozinho)
     FEED_PATH       (opcional)   onde está a lista no JSON, ex.: data.produtos
     FEED_MAP        (opcional)   nomes dos campos, ex.: {"ean":"codbarras","preco":"vlr_venda"}
     FEED_CATEGORIA  (opcional)   categoria dos produtos novos (padrão: med)
     FEED_NOVOS_VISIVEIS (opc.)   "1" para novos já aparecerem no app (não recomendado)
     FEED_ZERAR_AUSENTES (opc.)   "1" para zerar o estoque de quem não veio no arquivo
     SYNC_KEY                     senha para rodar pelo agendador: /api/sync?key=SYNC_KEY
     CRON_SECRET     (opcional)   usado pelo agendador da própria Vercel

   Rodar:  GET /api/sync?key=SYNC_KEY            (agendador, ex.: cron-job.org a cada 10 min)
           GET /api/sync?key=SYNC_KEY&dry=1      (só simula, não grava)
           Painel → Configurações → "Sincronizar agora" (usa o login de administrador)
   ===================================================================== */

const DEFAULT_MAP = {
  ean: ["ean", "gtin", "g:gtin", "ean13", "codigo_barras", "codigodebarras", "cod_barras", "codbarras", "barcode", "codigo_de_barras", "cod_barra"],
  nome: ["nome", "descricao", "descrição", "title", "g:title", "name", "produto", "description"],
  preco: ["preco", "preço", "preco_venda", "precovenda", "vlr_venda", "valor_venda", "price", "g:price", "sale_price_regular", "pmc_venda"],
  preco_promo: ["preco_promocional", "preco_promo", "promocao", "sale_price", "g:sale_price", "preco_oferta", "valor_promocional"],
  estoque: ["estoque", "saldo", "quantidade", "qtd", "qtde", "stock", "quantity", "disponivel", "estoque_atual"],
  disponibilidade: ["availability", "g:availability", "disponibilidade", "status_estoque"],
  apresentacao: ["apresentacao", "apresentação", "embalagem", "unidade"],
  fabricante: ["fabricante", "laboratorio", "laboratório", "brand", "g:brand", "marca"],
  codigo_erp: ["codigo", "código", "cod", "id_produto", "sku", "id", "g:id", "codigo_interno"],
  imagem: ["imagem", "image", "image_link", "g:image_link", "foto", "url_imagem"],
};

const norm = s => String(s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "_");
const num = v => {
  if (v == null) return null;
  if (typeof v === "number") return isFinite(v) ? v : null;
  let s = String(v).replace(/R\$|BRL|\s/gi, "");
  if (s === "") return null;
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, "").replace(",", ".");
  else if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  const n = parseFloat(s);
  return isNaN(n) ? null : Math.round(n * 100) / 100;
};

/* ---------- leitura do arquivo ---------- */
function parseCSV(text) {
  text = text.replace(/^﻿/, "");
  const first = text.split(/\r?\n/)[0] || "";
  const sep = [";", "\t", ","].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++ } else q = false } else cell += c }
    else if (c === '"') q = true; else if (c === sep) { row.push(cell); cell = "" }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = "" } else if (c !== "\r") cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row) }
  const data = rows.filter(r => r.some(c => c.trim() !== ""));
  const head = (data.shift() || []).map(h => h.trim());
  return data.map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? "").trim()])));
}
function parseXML(text) {
  const dec = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, "&").trim();
  let blocks = text.match(/<(item|entry|produto|product)\b[\s\S]*?<\/\1>/gi) || [];
  return blocks.map(b => {
    const o = {}, inner = b.replace(/^<[^>]+>/, "").replace(/<\/[^>]+>$/, "");
    for (const m of inner.matchAll(/<([\w:.-]+)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/g)) if (!(m[1] in o)) o[m[1]] = dec(m[2]);
    return o;
  });
}
function getPath(obj, path) { return String(path || "").split(".").filter(Boolean).reduce((o, k) => (o == null ? o : o[k]), obj) }
function findArray(obj) {
  if (Array.isArray(obj)) return obj;
  if (obj && typeof obj === "object") for (const k of ["produtos", "products", "items", "data", "result", "results", "itens", "rows", "catalogo"]) {
    const v = obj[k]; if (Array.isArray(v)) return v; if (v && typeof v === "object") { const a = findArray(v); if (a) return a }
  }
  return null;
}
function parseFeed(text, contentType, fmt, path) {
  fmt = (fmt || "").toLowerCase();
  const t = text.trim();
  if (!fmt) fmt = /json/i.test(contentType) || t.startsWith("{") || t.startsWith("[") ? "json" : /xml/i.test(contentType) || t.startsWith("<") ? "xml" : "csv";
  if (fmt === "json") { const j = JSON.parse(t); const arr = path ? getPath(j, path) : findArray(j); if (!Array.isArray(arr)) throw new Error("Não achei a lista de produtos no JSON. Informe FEED_PATH."); return arr }
  if (fmt === "xml") return parseXML(t);
  return parseCSV(t);
}

/* ---------- mapeamento dos campos ---------- */
function makeMapper(sample, custom) {
  const tight = k => norm(k).replace(/[^a-z0-9:]/g, "");
  const keys = Object.keys(sample || {}), byNorm = Object.fromEntries(keys.map(k => [tight(k), k]));
  const map = {};
  for (const [field, opts] of Object.entries(DEFAULT_MAP)) {
    const want = custom && custom[field] ? [custom[field]] : opts;
    for (const o of want) { const k = byNorm[tight(o)]; if (k && !Object.values(map).includes(k)) { map[field] = k; break } }
  }
  return map;
}
function toRow(item, map) {
  const g = f => (map[f] ? item[map[f]] : undefined);
  const ean = String(g("ean") ?? "").replace(/\D/g, "");
  if (ean.length < 8 || ean.length > 14) return null;
  let preco = num(g("preco")), promo = num(g("preco_promo"));
  let estoque = g("estoque") !== undefined && String(g("estoque")).trim() !== "" ? Math.max(0, Math.floor(num(g("estoque")) ?? 0)) : undefined;
  const disp = norm(g("disponibilidade"));
  if (estoque === undefined && disp) estoque = /out|sem|indispon|esgot|0/.test(disp) ? 0 : undefined;
  return {
    ean, nome: String(g("nome") ?? "").trim() || null,
    preco: promo && preco && promo < preco ? promo : preco,
    preco_de: promo && preco && promo < preco ? preco : undefined,
    estoque,
    apresentacao: g("apresentacao") ? String(g("apresentacao")).trim() : undefined,
    fabricante: g("fabricante") ? String(g("fabricante")).trim() : undefined,
    codigo_erp: g("codigo_erp") != null ? String(g("codigo_erp")).trim() : undefined,
    foto_url: /^https?:\/\//.test(String(g("imagem") || "")) ? String(g("imagem")).trim() : undefined,
  };
}

/* ---------- Supabase (chave de serviço: só no servidor) ---------- */
function sbClient(env) {
  const base = String(env.SUPABASE_URL || "").replace(/\/$/, ""), key = env.SUPABASE_SERVICE_ROLE_KEY;
  const call = async (path, opt = {}) => {
    const r = await fetch(base + path, { ...opt, headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json", ...(opt.headers || {}) } });
    if (!r.ok) throw new Error(`Banco respondeu ${r.status}: ${(await r.text()).slice(0, 200)}`);
    return r;
  };
  return {
    base, call,
    async allProducts() { let all = [], from = 0; for (;;) { const d = await (await call(`/rest/v1/produtos?select=id,ean,nome,preco,preco_de,estoque,foto_url&order=id`, { headers: { Range: `${from}-${from + 999}` } })).json(); all = all.concat(d); if (d.length < 1000) break; from += 1000 } return all },
    async upsert(rows) { for (let i = 0; i < rows.length; i += 500) await call(`/rest/v1/produtos?on_conflict=ean`, { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(rows.slice(i, i + 500)) }) },
    async zero(ids) { for (let i = 0; i < ids.length; i += 200) await call(`/rest/v1/produtos?id=in.(${ids.slice(i, i + 200).join(",")})`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ estoque: 0 }) }) },
    async saveStatus(st) { const c = await (await call(`/rest/v1/config?id=eq.1&select=dados`)).json(); const dados = { ...((c[0] && c[0].dados) || {}), sync: st }; await call(`/rest/v1/config?id=eq.1`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ dados }) }) },
    async isStaff(jwt) {
      const u = await fetch(base + "/auth/v1/user", { headers: { apikey: key, Authorization: "Bearer " + jwt } }); if (!u.ok) return false;
      const user = await u.json(); if (!user || !user.id) return false;
      const a = await (await call(`/rest/v1/admins?user_id=eq.${encodeURIComponent(user.id)}&ativo=eq.true&papel=in.(admin,atendente)&select=user_id`)).json();
      return a.length > 0;
    },
  };
}

/* ---------- sincronização ---------- */
async function runSync(env, { dry = false } = {}) {
  const t0 = Date.now(), sb = sbClient(env);
  if (!env.FEED_URL) throw new Error("FEED_URL não configurado na Vercel.");
  const headers = { Accept: "application/json, text/csv, application/xml, text/xml, */*" };
  if (env.FEED_TOKEN) headers.Authorization = "Bearer " + env.FEED_TOKEN;
  if (env.FEED_HEADERS) Object.assign(headers, JSON.parse(env.FEED_HEADERS));
  const r = await fetch(env.FEED_URL, { headers });
  if (!r.ok) throw new Error(`O sistema de origem respondeu ${r.status}. Confira FEED_URL e o token.`);
  const items = parseFeed(await r.text(), r.headers.get("content-type") || "", env.FEED_FORMAT, env.FEED_PATH);
  if (!items.length) throw new Error("O arquivo de produtos veio vazio.");
  const sample = Object.assign({}, ...items.slice(0, 200).map(x => (x && typeof x === "object" ? x : {})));
  const map = makeMapper(sample, env.FEED_MAP ? JSON.parse(env.FEED_MAP) : null);
  if (!map.ean) throw new Error("Não achei a coluna do código de barras. Informe FEED_MAP, ex.: {\"ean\":\"nome_da_coluna\"}.");

  const existing = await sb.allProducts(), byEan = new Map(existing.filter(p => p.ean).map(p => [p.ean, p]));
  const seen = new Set(), upd = [], novos = [];let ignorados = 0;
  for (const it of items) {
    const row = toRow(it, map); if (!row || seen.has(row.ean)) { ignorados++; continue } seen.add(row.ean);
    const ex = byEan.get(row.ean);
    if (ex) {
      const u = { ean: row.ean, nome: ex.nome, preco: row.preco ?? ex.preco, estoque: row.estoque !== undefined ? row.estoque : ex.estoque };
      if (row.preco_de !== undefined) u.preco_de = row.preco_de;
      if (u.preco !== ex.preco || u.estoque !== ex.estoque || (u.preco_de !== undefined && u.preco_de !== ex.preco_de)) upd.push(u);
    } else if (row.nome) {
      novos.push({ ean: row.ean, nome: row.nome, preco: row.preco ?? null, preco_de: row.preco_de ?? null, estoque: row.estoque ?? null,
        apresentacao: row.apresentacao ?? null, fabricante: row.fabricante ?? null, codigo_erp: row.codigo_erp ?? null, foto_url: row.foto_url ?? null,
        categoria: env.FEED_CATEGORIA || "med", ativo: env.FEED_NOVOS_VISIVEIS === "1", emoji: "💊", sintomas: [] });
    } else ignorados++;
  }
  // linhas de um mesmo envio precisam ter as mesmas colunas
  const comDe = upd.filter(u => "preco_de" in u), semDe = upd.filter(u => !("preco_de" in u));
  const zerar = env.FEED_ZERAR_AUSENTES === "1" ? existing.filter(p => p.ean && !seen.has(p.ean) && p.estoque !== 0).map(p => p.id) : [];
  const resumo = { ok: true, simulacao: dry, lidos: items.length, atualizados: upd.length, novos: novos.length, zerados: zerar.length, ignorados, campos: map, segundos: 0 };
  if (!dry) {
    if (comDe.length) await sb.upsert(comDe);
    if (semDe.length) await sb.upsert(semDe);
    if (novos.length) await sb.upsert(novos);
    if (zerar.length) await sb.zero(zerar);
  }
  resumo.segundos = Math.round((Date.now() - t0) / 100) / 10;
  if (!dry) await sb.saveStatus({ em: new Date().toISOString(), ok: true, lidos: resumo.lidos, atualizados: resumo.atualizados, novos: resumo.novos, zerados: resumo.zerados, ignorados });
  return resumo;
}

module.exports = async (req, res) => {
  const env = process.env, q = req.query || {}, auth = req.headers.authorization || "";
  try {
    if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) throw Object.assign(new Error("SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY não configurados na Vercel."), { status: 500 });
    let ok = (env.SYNC_KEY && q.key === env.SYNC_KEY) || (env.CRON_SECRET && auth === "Bearer " + env.CRON_SECRET);
    if (!ok && auth.startsWith("Bearer ")) ok = await sbClient(env).isStaff(auth.slice(7));
    if (!ok) { res.status(401).json({ ok: false, erro: "Sem permissão." }); return }
    res.status(200).json(await runSync(env, { dry: q.dry === "1" }));
  } catch (e) {
    try { if (q.dry !== "1" && env.SUPABASE_URL) await sbClient(env).saveStatus({ em: new Date().toISOString(), ok: false, erro: String(e.message).slice(0, 300) }) } catch (x) {}
    res.status(e.status || 502).json({ ok: false, erro: e.message });
  }
};
module.exports._test = { parseFeed, makeMapper, toRow, num, runSync };
