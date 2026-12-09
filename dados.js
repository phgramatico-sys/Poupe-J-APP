/* ================== CONFIGURAÇÃO (edite aqui) ================== */
const CFG = {
  whatsapp: "5511988821494",
  saudacao: "Olá! Vim pelo site da Drogaria Poupe Já SBC.",
  pedidoMinimo: 20,          // R$ mínimo para entrega
  taxaEntrega: null,         // número (ex.: 5) ou null = "a combinar"
  freteGratisAcima: null,    // ex.: 80 => entrega grátis acima de R$ 80 (null = desligado)
  tempoEntrega: "até 60 min",// texto mostrado no topo para entrega expressa
  descontoPix: 5,            // % de desconto pagando no Pix (0 = desligado) — EXEMPLO
  pixChave: "",              // ex.: CNPJ ou e-mail da chave Pix. Vazio = a loja envia depois
  catalogoURL: "",           // opcional: URL de um produtos.json para carregar o catálogo de fora
  catalogoDemo: true,        // mude para false quando preços e estoques forem reais
};
const HOURS={0:[8,17],1:[7,21],2:[7,21],3:[7,21],4:[7,21],5:[7,21],6:[8,20]}; // dom..sáb

/* ================== CATEGORIAS ================== */
const CATS=[
 {id:"med",n:"Medicamentos",e:"💊",bg:"#FFE9E9",subs:[["dor","Dor e febre"],["gripe","Gripe e alergia"],["estom","Estômago e intestino"],["cont","Uso contínuo"]]},
 {id:"saude",n:"Saúde",e:"🩺",bg:"#E6F7EE",subs:[["vit","Vitaminas"],["socorro","Primeiros socorros"],["aparelhos","Aparelhos"]]},
 {id:"dermo",n:"Dermocosméticos",e:"🧴",bg:"#FFE8F1",subs:[["solar","Proteção solar"],["rosto","Rosto"],["corpo","Corpo"]]},
 {id:"beleza",n:"Beleza",e:"💄",bg:"#F3E8FF",subs:[["make","Maquiagem"],["unhas","Unhas"]]},
 {id:"hig",n:"Higiene",e:"🪥",bg:"#E5F3FF",subs:[["bucal","Higiene bucal"],["banho","Banho"],["intima","Higiene íntima"]]},
 {id:"bebe",n:"Mamãe & Bebê",e:"🍼",bg:"#FFF4D6",subs:[["fraldas","Fraldas e lenços"],["cuidados","Cuidados"]]},
 {id:"conv",n:"Conveniência",e:"🥤",bg:"#EAF6FF",subs:[["bebidas","Bebidas"],["snacks","Snacks"]]},
];

/* ================== BULAS RESUMIDAS ================== */
const USO_MIP="Siga a bula ou a orientação do farmacêutico. Respeite o intervalo entre as doses e não ultrapasse a dose máxima diária.";
const USO_RX="Siga exatamente a receita do seu médico. Não interrompa nem altere o tratamento por conta própria.";

/* ================== PRODUTOS (preços e estoques de EXEMPLO) ==================
   tarja: "mip" (isento de prescrição) | "vermelha" (venda sob prescrição) | "preta" (controle especial, só na loja)
   promo: "3x2" (leve 3, pague 2) | "2a50" (50% na 2ª unidade)
   flash: unidades restantes na oferta relâmpago · ean: código de barras (para o scanner)
   sint: sintomas/palavras para a busca · cont: uso contínuo · gen: genérico */
const P=[
 {id:101,c:"med",s:"dor",e:"💊",n:"Dipirona monoidratada 500 mg – genérico",p:"10 comprimidos",price:4.99,old:6.49,tarja:"mip",gen:true,ativo:"Dipirona monoidratada",dose:"500 mg",qtd:"10 comprimidos",sint:["dor","febre","dor de cabeça","cólica","enxaqueca"],flash:14,
  bula:{serve:"Analgésico e antitérmico: alívio de dores e redução da febre.",uso:USO_MIP,contra:"Alergia à dipirona ou a outros derivados pirazolônicos; histórico de alterações no sangue (como agranulocitose); deficiência de G6PD. Na gravidez e na amamentação, use apenas com orientação médica."}},
 {id:102,c:"med",s:"dor",e:"💊",n:"Dipirona monoidratada 500 mg – marca",p:"10 comprimidos",price:12.90,tarja:"mip",ativo:"Dipirona monoidratada",dose:"500 mg",qtd:"10 comprimidos",sint:["dor","febre","dor de cabeça"],
  bula:{serve:"Analgésico e antitérmico: alívio de dores e redução da febre.",uso:USO_MIP,contra:"Alergia à dipirona ou a outros derivados pirazolônicos; histórico de alterações no sangue; deficiência de G6PD. Na gravidez e na amamentação, use apenas com orientação médica."}},
 {id:103,c:"med",s:"dor",e:"💊",n:"Paracetamol 750 mg – genérico",p:"20 comprimidos",price:7.90,tarja:"mip",gen:true,ativo:"Paracetamol",dose:"750 mg",qtd:"20 comprimidos",sint:["dor","febre","dor de cabeça","gripe"],promo:"2a50",
  bula:{serve:"Alívio de dores leves a moderadas e redução da febre.",uso:USO_MIP,contra:"Alergia ao paracetamol; doença grave do fígado. Não use junto com outros remédios que contenham paracetamol nem com bebida alcoólica."}},
 {id:104,c:"med",s:"dor",e:"💊",n:"Ibuprofeno 400 mg – genérico",p:"10 cápsulas",price:11.90,tarja:"mip",gen:true,ativo:"Ibuprofeno",dose:"400 mg",qtd:"10 cápsulas",sint:["dor","febre","inflamação","dor muscular","dor de dente","cólica menstrual"],
  bula:{serve:"Anti-inflamatório: alívio de dor, febre e inflamação (dor de dente, muscular, cólica menstrual).",uso:USO_MIP,contra:"Alergia ao ibuprofeno, ao ácido acetilsalicílico ou a outros anti-inflamatórios; úlcera ou sangramento no estômago; insuficiência grave dos rins, fígado ou coração; último trimestre da gravidez."}},
 {id:105,c:"med",s:"gripe",e:"🤧",n:"Loratadina 10 mg – genérico",p:"12 comprimidos",price:9.90,old:12.90,tarja:"mip",gen:true,ativo:"Loratadina",dose:"10 mg",qtd:"12 comprimidos",sint:["alergia","rinite","coriza","espirro","coceira","urticária"],flash:9,
  bula:{serve:"Antialérgico: alívio da rinite alérgica (espirros, coriza, coceira no nariz e nos olhos) e da urticária.",uso:USO_MIP,contra:"Alergia à loratadina. Gestantes, lactantes e crianças: use apenas com orientação médica."}},
 {id:106,c:"med",s:"gripe",e:"🍵",n:"Antigripal sem cafeína",p:"10 cápsulas",price:14.90,tarja:"mip",ativo:"Paracetamol + cloridrato de fenilefrina + maleato de clorfeniramina",dose:"Conforme embalagem",qtd:"10 cápsulas",sint:["gripe","resfriado","nariz entupido","congestão","coriza","febre"],
  bula:{serve:"Alívio dos sintomas da gripe e do resfriado: dor, febre, congestão nasal e coriza.",uso:USO_MIP,contra:"Alergia aos componentes. Quem tem pressão alta, doença do coração, glaucoma, hipertireoidismo ou aumento da próstata deve consultar o médico. Pode causar sonolência. Não use com outros remédios que contenham paracetamol."}},
 {id:107,c:"med",s:"estom",e:"💧",n:"Simeticona 75 mg/mL gotas",p:"Frasco 15 mL",price:9.90,tarja:"mip",gen:true,ativo:"Simeticona",dose:"75 mg/mL",qtd:"15 mL",sint:["gases","estufamento","barriga inchada","cólica"],
  bula:{serve:"Alívio de gases e da sensação de estufamento.",uso:USO_MIP,contra:"Alergia à simeticona."}},
 {id:108,c:"med",s:"cont",e:"❤️",n:"Losartana potássica 50 mg – genérico",p:"30 comprimidos",price:9.90,tarja:"vermelha",gen:true,cont:true,ativo:"Losartana potássica",dose:"50 mg",qtd:"30 comprimidos",sint:["pressão alta","hipertensão","pressão"],
  bula:{serve:"Tratamento da pressão alta (hipertensão) e outras indicações conforme prescrição médica.",uso:USO_RX,contra:"Alergia à losartana; gravidez (pode prejudicar o bebê); uso com alisquireno em pessoas com diabetes."}},
 {id:109,c:"med",s:"cont",e:"❤️",n:"Losartana potássica 50 mg – referência",p:"30 comprimidos",price:39.90,tarja:"vermelha",cont:true,ativo:"Losartana potássica",dose:"50 mg",qtd:"30 comprimidos",sint:["pressão alta","hipertensão"],
  bula:{serve:"Tratamento da pressão alta (hipertensão) e outras indicações conforme prescrição médica.",uso:USO_RX,contra:"Alergia à losartana; gravidez (pode prejudicar o bebê); uso com alisquireno em pessoas com diabetes."}},
 {id:110,c:"med",s:"cont",e:"🩸",n:"Metformina 850 mg – genérico",p:"30 comprimidos",price:8.90,tarja:"vermelha",gen:true,cont:true,ativo:"Cloridrato de metformina",dose:"850 mg",qtd:"30 comprimidos",sint:["diabetes","glicose","açúcar no sangue"],
  bula:{serve:"Controle da glicose no sangue no diabetes tipo 2.",uso:USO_RX,contra:"Alergia à metformina; insuficiência grave dos rins; acidose metabólica; consumo excessivo de álcool. Avise o médico antes de exames com contraste iodado."}},
 {id:111,c:"med",s:"cont",e:"🫀",n:"Sinvastatina 20 mg – genérico",p:"30 comprimidos",price:9.90,tarja:"vermelha",gen:true,cont:true,ativo:"Sinvastatina",dose:"20 mg",qtd:"30 comprimidos",sint:["colesterol","triglicerídeos"],
  bula:{serve:"Redução do colesterol e dos triglicerídeos no sangue.",uso:USO_RX,contra:"Alergia à sinvastatina; doença ativa do fígado; gravidez e amamentação; uso junto com alguns antifúngicos e antibióticos sem orientação médica."}},
 {id:112,c:"med",s:"cont",e:"⬛",n:"Medicamentos controlados (tarja preta)",p:"Somente na loja física",price:null,tarja:"preta",ativo:"Diversos",dose:"—",qtd:"—",sint:["controlado","tarja preta","receita azul","receita amarela"],
  b:"Medicamentos sujeitos a controle especial (Portaria 344/98) não podem ser vendidos pelo app. Compre na loja, apresentando a receita original, que fica retida."},

 {id:1,c:"dermo",s:"solar",e:"☀️",n:"Protetor solar facial FPS 50",p:"50 g",price:59.90,old:69.90,flash:8,sint:["sol","protetor","pele","mancha"],b:"Toque seco e alta proteção UVA/UVB. Ideal para o dia a dia."},
 {id:2,c:"dermo",s:"solar",e:"🏖️",n:"Protetor solar corporal FPS 30",p:"200 mL",price:49.90,promo:"2a50",sint:["sol","praia","protetor"],b:"Resistente à água. Reaplique a cada 2 horas e após o banho de mar ou piscina."},
 {id:3,c:"dermo",s:"rosto",e:"💧",n:"Água micelar",p:"200 mL",price:29.90,old:34.90,flash:12,sint:["maquiagem","limpeza"],b:"Remove maquiagem e impurezas sem enxágue."},
 {id:4,c:"dermo",s:"rosto",e:"🫧",n:"Gel de limpeza facial",p:"150 mL",price:39.90,sint:["oleosidade","espinha","acne"],b:"Limpeza suave para pele oleosa ou mista."},
 {id:5,c:"dermo",s:"corpo",e:"🧴",n:"Hidratante corporal",p:"400 mL",price:24.90,promo:"3x2",sint:["pele seca","ressecamento"],b:"Hidratação prolongada para pele seca."},
 {id:6,c:"saude",s:"vit",e:"🍊",n:"Vitamina C 1 g efervescente",p:"10 comprimidos",price:12.90,old:16.90,flash:15,sint:["imunidade","gripe","vitamina"],b:"Auxilia no funcionamento do sistema imunológico."},
 {id:7,c:"saude",s:"vit",e:"🌞",n:"Vitamina D3 2.000 UI",p:"30 cápsulas",price:29.90,promo:"2a50",sint:["ossos","imunidade","vitamina"],b:"Auxilia na saúde dos ossos e na imunidade."},
 {id:8,c:"saude",s:"vit",e:"⚡",n:"Polivitamínico A-Z",p:"60 comprimidos",price:44.90,sint:["cansaço","vitamina"],b:"Vitaminas e minerais para o dia a dia."},
 {id:9,c:"saude",s:"vit",e:"🐟",n:"Ômega 3",p:"60 cápsulas",price:39.90,old:49.90,flash:6,sint:["coração","colesterol"],b:"Fonte de EPA e DHA."},
 {id:10,c:"saude",s:"socorro",e:"🩹",n:"Curativos adesivos",p:"40 unidades",price:9.90,sint:["corte","machucado","ferida"],b:"Para pequenos cortes e ferimentos."},
 {id:11,c:"saude",s:"socorro",e:"🧪",n:"Álcool 70%",p:"1 litro",price:11.90,sint:["limpeza","higienização"],b:"Antissepsia de superfícies e das mãos."},
 {id:12,c:"saude",s:"socorro",e:"🦟",n:"Repelente spray",p:"100 mL",price:22.90,old:26.90,flash:10,sint:["mosquito","dengue","picada"],b:"Proteção contra mosquitos. Reaplique conforme a embalagem."},
 {id:13,c:"saude",s:"aparelhos",e:"🌡️",n:"Termômetro digital",p:"1 unidade",price:24.90,old:29.90,flash:4,sint:["febre","temperatura"],b:"Leitura rápida e precisa."},
 {id:14,c:"saude",s:"aparelhos",e:"🩺",n:"Medidor de pressão de pulso",p:"1 unidade",price:129.90,sint:["pressão","hipertensão"],b:"Aparelho digital automático. Use sentado, com o braço apoiado na altura do coração."},
 {id:15,c:"beleza",s:"make",e:"💄",n:"Batom hidratante",p:"3,6 g",price:19.90,sint:["boca","lábios"],b:"Cor e hidratação."},
 {id:16,c:"beleza",s:"unhas",e:"💅",n:"Esmalte",p:"Diversas cores",price:7.90,promo:"3x2",sint:["unha"],b:"Secagem rápida. Informe a cor nas observações."},
 {id:17,c:"hig",s:"bucal",e:"🪥",n:"Creme dental",p:"90 g",price:4.99,promo:"3x2",sint:["dente","boca"],b:"Proteção anticáries e hálito fresco."},
 {id:18,c:"hig",s:"bucal",e:"🦷",n:"Escova de dente macia",p:"1 unidade",price:9.90,sint:["dente"],b:"Cerdas macias para gengivas sensíveis."},
 {id:19,c:"hig",s:"banho",e:"🧼",n:"Sabonete líquido",p:"250 mL",price:14.90,sint:["banho"],b:"Limpeza suave para o dia a dia."},
 {id:20,c:"hig",s:"banho",e:"🌸",n:"Desodorante aerosol",p:"150 mL",price:16.90,old:19.90,promo:"2a50",sint:["suor","axila"],b:"Proteção prolongada."},
 {id:21,c:"hig",s:"intima",e:"🌷",n:"Absorvente com abas",p:"8 unidades",price:6.90,promo:"3x2",sint:["menstruação"],b:"Proteção e conforto."},
 {id:22,c:"bebe",s:"fraldas",e:"👶",n:"Fralda infantil",p:"Pacote – tamanhos P ao XXG",price:54.90,promo:"2a50",sint:["bebê","fralda"],b:"Absorção prolongada e conforto. Informe o tamanho nas observações."},
 {id:23,c:"bebe",s:"fraldas",e:"🧻",n:"Lenço umedecido",p:"100 unidades",price:12.90,old:15.90,promo:"3x2",sint:["bebê"],b:"Sem álcool, para pele sensível."},
 {id:24,c:"bebe",s:"cuidados",e:"🧸",n:"Pomada para assaduras",p:"45 g",price:19.90,sint:["assadura","bebê"],b:"Proteção contra assaduras."},
 {id:25,c:"conv",s:"bebidas",e:"🥤",n:"Isotônico",p:"500 mL",price:6.90,promo:"3x2",sint:["hidratação","bebida"],b:"Repõe líquidos e sais minerais."},
 {id:26,c:"conv",s:"bebidas",e:"💦",n:"Água mineral sem gás",p:"500 mL",price:2.50,promo:"3x2",sint:["água"],b:"Água mineral natural."},
 {id:27,c:"conv",s:"snacks",e:"🍫",n:"Barra de cereal",p:"25 g",price:2.99,promo:"3x2",sint:["lanche"],b:"Lanche prático."},
];
const PROMO_TXT={"3x2":"Leve 3, pague 2","2a50":"50% na 2ª unidade"};

const BANNERS=[
 {t:"Dezembro Laranja",d:"Proteja sua pele: protetores solares para toda a família",e:"☀️",bg:"linear-gradient(120deg,#C2410C,#F97316)",go:"sub:solar",tag:"Campanha",cta:"Ver protetores"},
 {t:"Envie sua receita",d:"O farmacêutico confere e monta sua sacola",e:"🧾",bg:"linear-gradient(120deg,#B5020A,#FF3B3B)",go:"tab:rx",tag:"Mais prático",cta:"Enviar agora"},
 {t:"Ofertas relâmpago",d:"Descontos que acabam hoje à meia-noite",e:"⚡",bg:"linear-gradient(120deg,#1B1B1F,#4A4A55)",go:"list:flash",tag:"Só hoje",cta:"Aproveitar"},
 {t:"Ganhe pontos",d:"Cada R$ 1,00 vira 1 ponto para trocar por brindes",e:"⭐",bg:"linear-gradient(120deg,#0E7A3E,#22B35E)",go:"page:fid",tag:"Fidelidade",cta:"Saiba mais"},
 {t:"Mamãe & Bebê",d:"Fraldas e lenços com 50% na 2ª unidade",e:"🍼",bg:"linear-gradient(120deg,#1E5BD8,#5EA2FF)",go:"cat:bebe",tag:"Leve mais",cta:"Ver ofertas"},
];
const QA=[
 {n:"Enviar receita",e:"🧾",go:"tab:rx",hl:1},{n:"Convênios e PBM",e:"💳",go:"page:conv"},{n:"Dermo",e:"🧴",go:"cat:dermo"},
 {n:"Infantil",e:"🍼",go:"cat:bebe"},{n:"Genéricos",e:"🅶",go:"list:gen"},{n:"Serviços",e:"🩺",go:"page:svc"},{n:"Lembretes",e:"⏰",go:"page:rem"},
];
const SERVICOS=[
 {e:"❤️",n:"Aferição de pressão arterial",d:"Medição rápida com orientação do farmacêutico."},
 {e:"🩸",n:"Teste de glicemia",d:"Glicose capilar com resultado na hora."},
 {e:"💉",n:"Aplicação de injetáveis",d:"Feita por profissional, mediante receita médica."},
 {e:"🗣️",n:"Orientação farmacêutica",d:"Dúvidas sobre uso, horários e interações de medicamentos."},
 {e:"✨",n:"Colocação de brincos",d:"Procedimento higiênico e seguro."},
 {e:"🧪",n:"Testes rápidos",d:"Quando disponíveis. Consulte a equipe antes de vir."},
];
const PBMS=["Vidalink","Funcional Card","e-Pharma","Orizon","Programa do laboratório (outro)"];

/* ================== CONVERSÃO banco <-> app ================== */
function rowToProd(r){
  const p={id:r.id,c:r.categoria||"saude",s:r.subcategoria||"",e:r.emoji||"💊",img:r.foto_url||"",n:r.nome,p:r.apresentacao||"",
    price:r.preco==null?null:+r.preco,ean:r.ean||"",estoque:r.estoque==null?null:+r.estoque,b:r.descricao||"",sint:r.sintomas||[]};
  if(r.preco_de!=null&&+r.preco_de>0)p.old=+r.preco_de;
  if(r.promo)p.promo=r.promo;
  if(r.tarja)p.tarja=r.tarja;
  if(r.generico)p.gen=true;
  if(r.uso_continuo)p.cont=true;
  if(r.principio_ativo){p.ativo=r.principio_ativo;p.dose=r.dosagem||"";p.qtd=r.quantidade||""}
  if(r.fabricante)p.fab=r.fabricante;
  if(r.bula_serve||r.bula_uso||r.bula_contra)p.bula={serve:r.bula_serve||"",uso:r.bula_uso||(r.tarja==="vermelha"||r.tarja==="preta"?USO_RX:USO_MIP),contra:r.bula_contra||""};
  if(r.bula_url)p.bulaPDF=r.bula_url;
  const agora=Date.now(),naJanela=(!r.oferta_inicio||new Date(r.oferta_inicio)<=agora)&&(!r.oferta_fim||new Date(r.oferta_fim)>agora);
  if(r.oferta_relampago&&p.old){if(naJanela){p.flash=p.estoque!=null?p.estoque:true;if(r.oferta_fim)p.flashFim=r.oferta_fim}else{p.price=p.old;delete p.old}}
  if(r.retencao_receita)p.ret=true;
  if(r.destaque)p.top=true;
  return p;
}
function prodToRow(p){
  return{id:p.id,ean:p.ean||null,nome:p.n,apresentacao:p.p||null,categoria:p.c,subcategoria:p.s||null,emoji:p.e||"💊",foto_url:p.img||null,
    preco:p.price,preco_de:p.old||null,estoque:p.estoque!=null?p.estoque:(typeof p.flash==="number"?p.flash:null),oferta_relampago:!!p.flash,promo:p.promo||null,tarja:p.tarja||null,
    generico:!!p.gen,uso_continuo:!!p.cont,principio_ativo:p.ativo||null,dosagem:p.dose||null,quantidade:p.qtd||null,fabricante:p.fab||null,sintomas:p.sint||[],
    bula_serve:p.bula?.serve||null,bula_uso:p.bula?.uso||null,bula_contra:p.bula?.contra||null,bula_url:p.bulaPDF||null,descricao:p.b||null,
    destaque:[1,6,101,3,22,105,9,17,13,103,12,2].includes(p.id),ativo:true,atualizado_em:new Date().toISOString()};
}
