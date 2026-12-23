// Dados de exemplo da Benevo. Tudo fica em memória: ao recarregar a página, volta ao começo.

export const CATS = {
  roupa: { label: "Roupa", plural: "Roupas", icon: "t-shirt", color: "#1f365c", sizes: ["PP", "P", "M", "G", "GG"] },
  calcado: { label: "Calçado", plural: "Calçados", icon: "sneaker", color: "#1f365c", sizes: ["18", "20", "22", "24", "26", "28", "30", "32", "34", "36", "38", "40", "42"] },
  brinquedo: { label: "Brinquedo", plural: "Brinquedos", icon: "puzzle-piece", color: "#1f365c", sizes: ["Pequeno", "Médio", "Grande"] },
  outro: { label: "Outro", plural: "Outros", icon: "backpack", color: "#1f365c", sizes: ["Único"] },
};
export const CONDICOES = ["Precisa de reparo", "Desgastado", "Bom estado", "Muito bom", "Como novo"];

export const state = {
  session: null,
  profile: { nome: "Ana Souza", email: "ana@exemplo.com", telefone: "(81) 99999-0000", bairro: "Boa Viagem", cidade: "Recife", desde: "março de 2026", foto: "" },
  // peças da Ana
  items: [
    { id: 9, nome: "Cardigã de tricô", cat: "roupa", tam: "M", cond: 5, status: "Disponível", dias: 1, img: "cardiga-nordico", corTxt: "Vermelho, preto e branco", desc: "Botões inteiros, tricô grosso." },
    { id: 1, nome: "Jaqueta jeans", cat: "roupa", tam: "M", cond: 4, status: "Disponível", dias: 2, img: "jaqueta-jeans", corTxt: "Azul claro", desc: "Quase sem uso." },
    { id: 2, nome: "Tênis de corrida", cat: "calcado", tam: "38", cond: 3, status: "Reservado", dias: 5, img: "tenis-corrida", corTxt: "Azul e verde", desc: "Solado ainda firme." },
    { id: 15, nome: "Tênis esportivo lilás", cat: "calcado", tam: "40", cond: 5, status: "Reservado", dias: 9, img: "tenis-lilas", desc: "Usado duas vezes." },
    { id: 3, nome: "Urso de pelúcia", cat: "brinquedo", tam: "Médio", cond: 5, status: "Doado", dias: 12, resgate: 4, img: "urso-cachecol", desc: "Lavado, sem costuras soltas." },
    { id: 4, nome: "Casaco de lã", cat: "roupa", tam: "G", cond: 4, status: "Doado", dias: 21, resgate: 6, img: "casaco-trancado", corTxt: "Cru", desc: "Tricô trançado, bem quente." },
    { id: 5, nome: "Mochila vermelha", cat: "outro", tam: "Único", cond: 3, status: "Disponível", dias: 33, img: "mochila-vermelha", desc: "Zíperes funcionando." },
    { id: 6, nome: "Camiseta branca de algodão", cat: "roupa", tam: "P", cond: 5, status: "Doado", dias: 40, resgate: 3, img: "camiseta-branca", desc: "" },
    { id: 7, nome: "Galocha amarela", cat: "calcado", tam: "32", cond: 4, status: "Doado", dias: 52, resgate: 9, img: "galocha-amarela", desc: "" },
    { id: 8, nome: "Blocos de letras", cat: "brinquedo", tam: "Pequeno", cond: 4, status: "Doado", dias: 64, resgate: 5, img: "blocos-letras", desc: "" },
    { id: 16, nome: "Mochila escolar", cat: "outro", tam: "Único", cond: 4, status: "Doado", dias: 75, resgate: 6, img: "mochila-vinho", desc: "Com estojo e cadernos dentro." },
    { id: 10, nome: "Jaqueta jeans clara", cat: "roupa", tam: "G", cond: 3, status: "Doado", dias: 85, resgate: 7, img: "jaqueta-clara", desc: "" },
    { id: 11, nome: "Botas de borracha", cat: "calcado", tam: "36", cond: 3, status: "Doado", dias: 98, resgate: 12, img: "botas-borracha", desc: "" },
    { id: 12, nome: "Quebra-cabeça do elefante", cat: "brinquedo", tam: "Grande", cond: 4, status: "Doado", dias: 120, resgate: 8, img: "quebra-cabeca-jumbo", desc: "" },
    { id: 13, nome: "Bola de futebol", cat: "brinquedo", tam: "Médio", cond: 5, status: "Doado", dias: 140, resgate: 4, img: "bola", desc: "" },
    { id: 14, nome: "Camiseta estampada", cat: "roupa", tam: "M", cond: 4, status: "Doado", dias: 160, resgate: 5, img: "camiseta-estampada", desc: "" },
  ],
  // peças de outras pessoas
  others: [
    { id: 202, nome: "Urso de pelúcia com cachecol", cat: "brinquedo", tam: "Médio", cond: 5, status: "Disponível", dias: 0, img: "urso-cachecol", doador: "Júlia", bairro: "Graças", desc: "Lavado e cheiroso, cachecol de tricô." },
    { id: 306, nome: "Bola de futebol", cat: "brinquedo", tam: "Médio", cond: 4, status: "Disponível", dias: 0, img: "bola", doador: "Bruno", bairro: "Tamarineira", desc: "Calibrada, sem furos." },
    { id: 201, nome: "Carrinho de pedal amarelo", cat: "brinquedo", tam: "Grande", cond: 4, status: "Disponível", dias: 2, img: "carrinho-pedal", doador: "Marcos", bairro: "Casa Forte", desc: "Pedais e volante funcionando. Para 3 a 6 anos." },
    { id: 312, nome: "Coelho de pano", cat: "brinquedo", tam: "Médio", cond: 4, status: "Disponível", dias: 4, img: "coelho-pano", doador: "Sofia", bairro: "Parnamirim", desc: "Lavado, costuras firmes." },
    { id: 303, nome: "Tênis de cano alto", cat: "calcado", tam: "32", cond: 5, status: "Disponível", dias: 3, img: "tenis-cano-alto", doador: "Sofia", bairro: "Parnamirim", desc: "Cadarço novo." },
    { id: 211, nome: "Carrinho azul", cat: "brinquedo", tam: "Pequeno", cond: 4, status: "Disponível", dias: 1, img: "carrinho-azul", doador: "Lucas", bairro: "Várzea", desc: "" },
    { id: 302, nome: "Camisa polo vermelha", cat: "roupa", tam: "P", cond: 4, status: "Disponível", dias: 9, img: "camisa-polo", doador: "Gabriel", bairro: "Jaqueira", desc: "" },
    { id: 205, nome: "Sandália infantil rosa", cat: "calcado", tam: "28", cond: 3, status: "Disponível", dias: 2, img: "sandalia-rosa", doador: "Paulo", bairro: "Torre", desc: "Velcro firme, sola com algum desgaste." },
    { id: 208, nome: "Caminhão de brinquedo", cat: "brinquedo", tam: "Médio", cond: 4, status: "Disponível", dias: 2, img: "caminhao", doador: "Marcos", bairro: "Casa Forte", desc: "A caçamba levanta e as rodas giram." },
    { id: 203, nome: "Cardigã vermelho", cat: "roupa", tam: "M", cond: 4, status: "Disponível", dias: 16, img: "cardiga-vermelho", doador: "Renata", bairro: "Espinheiro", corTxt: "Vermelho", desc: "Quentinho, sem bolinhas." },
    { id: 307, nome: "Cavalinho de balanço", cat: "brinquedo", tam: "Grande", cond: 5, status: "Disponível", dias: 3, img: "cavalinho", doador: "Fernanda", bairro: "Madalena", desc: "Aguenta até 30 kg." },
    { id: 310, nome: "Mochila vinho e azul", cat: "outro", tam: "Único", cond: 4, status: "Disponível", dias: 8, img: "mochila-vinho", doador: "Renata", bairro: "Espinheiro", desc: "Dois bolsos, zíperes inteiros." },
    { id: 206, nome: "Vestido amarelo de bolinhas", cat: "roupa", tam: "P", cond: 5, status: "Disponível", dias: 4, img: "vestido-amarelo", doador: "Fernanda", bairro: "Madalena", corTxt: "Amarelo", desc: "Usado uma vez, numa festa." },
    { id: 301, nome: "Calça jeans infantil", cat: "roupa", tam: "M", cond: 3, status: "Disponível", dias: 4, img: "calca-jeans", doador: "Paulo", bairro: "Torre", desc: "Joelhos com remendo, bem firme." },
    { id: 305, nome: "Chinelo infantil", cat: "calcado", tam: "28", cond: 4, status: "Disponível", dias: 12, img: "chinelo", doador: "Lucas", bairro: "Várzea", desc: "" },
    { id: 304, nome: "Tênis vermelho", cat: "calcado", tam: "38", cond: 4, status: "Disponível", dias: 5, img: "tenis-vermelho", doador: "Beatriz", bairro: "Aflitos", desc: "Pouco usado." },
    { id: 207, nome: "Vestido rosa de festa", cat: "roupa", tam: "P", cond: 4, status: "Disponível", dias: 6, img: "vestido-rosa", doador: "Beatriz", bairro: "Aflitos", corTxt: "Rosa e preto", desc: "" },
    { id: 311, nome: "Luvas de lã", cat: "roupa", tam: "P", cond: 5, status: "Disponível", dias: 6, img: "luvas-la", doador: "Helena", bairro: "Derby", desc: "Tricô feito à mão." },
    { id: 204, nome: "Sapatinho de tricô", cat: "calcado", tam: "18", cond: 5, status: "Reservado", dias: 7, img: "botinha-coral", doador: "Júlia", bairro: "Graças", corTxt: "Coral", desc: "Feito à mão, nunca usado." },
    { id: 209, nome: "Patinho de borracha", cat: "brinquedo", tam: "Pequeno", cond: 5, status: "Disponível", dias: 8, img: "patinho", doador: "Helena", bairro: "Derby", desc: "Boia direitinho." },
    { id: 308, nome: "Triciclo vermelho", cat: "brinquedo", tam: "Grande", cond: 3, status: "Disponível", dias: 8, img: "triciclo", doador: "Marcos", bairro: "Casa Forte", desc: "Antigo, rodas girando bem." },
    { id: 309, nome: "Livro de aventura", cat: "outro", tam: "Único", cond: 3, status: "Disponível", dias: 9, img: "livro", doador: "Tiago", bairro: "Pina", desc: "Capa gasta, páginas completas." },
    { id: 210, nome: "Quebra-cabeça do elefante", cat: "brinquedo", tam: "Médio", cond: 3, status: "Disponível", dias: 10, img: "quebra-cabeca-jumbo", doador: "Tiago", bairro: "Pina", desc: "Caixa antiga, todas as peças." },
  ],
  bProfile: { nome: "Carla Mendes", email: "carla@exemplo.com", telefone: "(81) 98888-1111", bairro: "Ibura", cidade: "Recife", desde: "janeiro de 2026", foto: "",
    familia: [{ nome: "Lia", idade: 6, roupa: "P", calcado: "28" }, { nome: "Davi", idade: 9, roupa: "M", calcado: "32" }] },
  pedidos: [
    { id: 2, code: "BNV-4821", ha: 2, ativo: true },
    { id: 7, code: "BNV-3307", ha: 40, ativo: false },
    { id: 8, code: "BNV-2954", ha: 52, ativo: false },
    { id: 6, code: "BNV-2210", ha: 38, ativo: false },
    { id: 204, code: "BNV-5120", ha: 1, ativo: true },
    { id: 12, code: "BNV-1876", ha: 120, ativo: false },
    { id: 14, code: "BNV-1432", ha: 160, ativo: false },
    { id: 15, code: "BNV-6032", ha: 3, ativo: true, quem: "Rosana Lima" },
    { id: 4, code: "BNV-2678", ha: 21, ativo: false, quem: "Joana Pereira" },
    { id: 3, code: "BNV-2433", ha: 12, ativo: false, quem: "Joana Pereira" },
  ],
  filter: { cat: "todas", status: "todos", q: "" },
  bFilter: { cat: "todas", tm: "todos", ord: "novos", q: "" },
  prefs: { email: true, bairro: true, resumo: false },
  bPrefs: { tamanho: true, prazo: true },
  period: 90, goal: 10, editProfile: false,
  ong: { doador: "esperanca", beneficiario: "esperanca", ong: "esperanca" },
  // painel da ONG
  oMap: { q: "", sort: "perto" },
  oCad: { tab: "Pendente", q: "" }, oFilter: { cat: "todas", status: "estoque", q: "" }, oSort: { k: "dias", dir: 1 }, oLimit: 30, oPeriod: 84,
  oEdit: false, oStaffEdit: false, oLog: [],
  oStaff: { nome: "Renata Alves", cargo: "Coordenadora", email: "renata@casaesperanca.org", telefone: "(81) 99654-2210", desde: "março de 2024", foto: "", notif: { cad: true, venc: true, parada: false, resumo: true } },
  oTeam: [
    { nome: "Renata Alves", email: "renata@casaesperanca.org", funcao: "Coordenadora", acesso: "Tudo", ativo: "agora" },
    { nome: "Aline Freitas", email: "aline@casaesperanca.org", funcao: "Assistente social", acesso: "Cadastros", ativo: "há 2 horas" },
    { nome: "Pedro Nunes", email: "pedro.n@exemplo.com", funcao: "Voluntário", acesso: "Estoque e retiradas", ativo: "ontem" },
    { nome: "Jorge Lima", email: "jorge.lima@exemplo.com", funcao: "Voluntário", acesso: "Retiradas", ativo: "há 5 dias" },
  ],
  cadastros: [],
};

const fam = (...m) => m.map(([nome, idade, roupa, calcado]) => ({ nome, idade, roupa, calcado }));
state.cadastros = [
  { id: 1, nome: "Marta Oliveira", email: "marta.o@exemplo.com", telefone: "(81) 99712-4400", bairro: "Alto José do Pinho", dias: 0, status: "Pendente", int: ["roupa", "calcado"], familia: fam(["Pedro", 7, "P", "30"], ["Alice", 4, "P", "24"]) },
  { id: 2, nome: "Paulo Henrique Souza", email: "paulo.hs@exemplo.com", telefone: "(81) 98833-1020", bairro: "Ibura", dias: 1, status: "Pendente", int: ["calcado", "outro"], familia: fam(["Bruna", 11, "M", "34"]) },
  { id: 3, nome: "Elaine Ferreira", email: "elaine.f@exemplo.com", telefone: "(81) 99645-7788", bairro: "Cordeiro", dias: 2, status: "Pendente", int: ["roupa", "brinquedo"], familia: fam(["Caio", 8, "M", "32"], ["Luana", 13, "M", "36"], ["Davi", 3, "P", "22"]) },
  { id: 4, nome: "Davi Santos", email: "davi.santos@exemplo.com", telefone: "(81) 98701-3345", bairro: "Jordão", dias: 3, status: "Pendente", int: ["roupa"], familia: [] },
  { id: 5, nome: "Carla Mendes", email: "carla@exemplo.com", telefone: "(81) 98888-1111", bairro: "Ibura", dias: 30, status: "Aprovado", int: ["roupa", "calcado", "brinquedo"], familia: fam(["Lia", 6, "P", "28"], ["Davi", 9, "M", "32"]) },
  { id: 6, nome: "Rosana Lima", email: "rosana.lima@exemplo.com", telefone: "(81) 99120-5566", bairro: "Água Fria", dias: 18, status: "Aprovado", int: ["calcado"], familia: fam(["Mateus", 10, "M", "33"]) },
  { id: 7, nome: "Joana Pereira", email: "joana.p@exemplo.com", telefone: "(81) 98456-9021", bairro: "Brasília Teimosa", dias: 45, status: "Aprovado", int: ["roupa", "brinquedo"], familia: fam(["Sofia", 5, "P", "26"], ["Enzo", 12, "G", "36"]) },
  { id: 8, nome: "Cláudio Ramos", email: "claudio.r@exemplo.com", telefone: "(81) 99001-2233", bairro: "Campo Grande", dias: 9, status: "Recusado", int: ["outro"], motivo: "Documento ilegível", familia: [] },
].map((c) => ({ cidade: "Recife", idBenevo: "BNV-B" + (2310 + c.id * 37), ...c }));

export const ONGS = [
  { id: "esperanca", nome: "Casa Esperança", bairro: "Boa Vista", end: "Rua da Aurora, 120 · Boa Vista", horario: "Seg. a sex., das 9h às 17h", abre: [1, 2, 3, 4, 5], lat: -8.0589, lng: -34.8834,
    telefone: "(81) 3221-4410", email: "contato@casaesperanca.org", desde: "março de 2024", desc: "Recebemos roupas, calçados e brinquedos e entregamos a famílias do centro e da zona norte do Recife." },
  { id: "vestir", nome: "Vestir Recife", bairro: "Várzea", end: "Av. Caxangá, 2300 · Várzea", horario: "Ter. a sáb., das 10h às 16h", abre: [2, 3, 4, 5, 6], lat: -8.0412, lng: -34.9531,
    telefone: "(81) 3454-1200", email: "ola@vestirrecife.org", desde: "agosto de 2024", desc: "Brechó solidário que veste crianças e adolescentes da zona oeste." },
  { id: "abraco", nome: "Projeto Abraço", bairro: "Recife Antigo", end: "Rua do Bom Jesus, 45 · Recife Antigo", horario: "Seg. a qui., das 8h às 14h", abre: [1, 2, 3, 4], lat: -8.0631, lng: -34.8713,
    telefone: "(81) 3224-7781", email: "abraco@projetoabraco.org", desde: "janeiro de 2025", desc: "Brinquedos e material escolar para crianças do Recife Antigo e Coque." },
  { id: "acolhem", nome: "Mãos que Acolhem", bairro: "Boa Viagem", end: "Rua dos Navegantes, 410 · Boa Viagem", horario: "Seg. a sex., das 8h às 16h", abre: [1, 2, 3, 4, 5], lat: -8.1189, lng: -34.9004,
    telefone: "(81) 3341-9087", email: "contato@maosqueacolhem.org", desde: "maio de 2025", desc: "Atendimento a famílias de Boa Viagem, Pina e Imbiribeira." },
  { id: "cuidar", nome: "Rede Cuidar", bairro: "Torre", end: "Rua Real da Torre, 880 · Torre", horario: "Seg. a sáb., das 9h às 15h", abre: [1, 2, 3, 4, 5, 6], lat: -8.0478, lng: -34.9086,
    telefone: "(81) 3227-5530", email: "rede@redecuidar.org", desde: "outubro de 2024", desc: "Rede de voluntários que distribui roupas e enxovais na zona oeste." },
  { id: "amarela", nome: "Armário Solidário", bairro: "Casa Amarela", end: "Estrada do Arraial, 1500 · Casa Amarela", horario: "Qua. a dom., das 10h às 17h", abre: [3, 4, 5, 6, 0], lat: -8.0264, lng: -34.9182,
    telefone: "(81) 3268-0140", email: "armario@armariosolidario.org", desde: "fevereiro de 2025", desc: "Armário comunitário aberto também aos fins de semana." },
  { id: "recomeco", nome: "Recomeço Infantil", bairro: "Ibura", end: "Av. Dois Rios, 300 · Ibura", horario: "Seg. a sex., das 8h às 12h", abre: [1, 2, 3, 4, 5], lat: -8.1236, lng: -34.9432,
    telefone: "(81) 3471-6622", email: "recomeco@recomecoinfantil.org", desde: "junho de 2025", desc: "Roupas e calçados infantis para famílias do Ibura e Jordão." },
].map((o) => ({ prazo: 5, limite: 3, exigeDoc: true, meta: 15, ...o }));

const ONG_DE = {
  esperanca: [9, 1, 2, 15, 4, 6, 7, 8, 202, 201, 203, 306, 303, 302, 307, 310, 301, 305, 312],
  vestir: [5, 10, 11, 12, 13, 208, 204, 304],
  abraco: [3, 14, 16, 209, 210, 309],
  cuidar: [205, 308], acolhem: [206], amarela: [207, 311], recomeco: [211],
};
Object.entries(ONG_DE).forEach(([o, ids]) => [...state.items, ...state.others].forEach((i) => { if (ids.includes(i.id)) i.ong = o; }));

/* Histórico arquivado de cada ONG: peças já entregues, sorteadas sempre do mesmo jeito para cada ONG */
const PESSOAS = {
  doadores: [["Júlia Rocha", "Graças"], ["Marcos Lima", "Casa Forte"], ["Renata Dias", "Espinheiro"], ["Helena Costa", "Derby"], ["Tiago Melo", "Pina"], ["Paulo Freitas", "Torre"], ["Beatriz Nunes", "Aflitos"], ["Fernanda Alves", "Madalena"], ["Lucas Moura", "Várzea"], ["Patrícia Gomes", "Boa Viagem"]],
  familias: [["Carla Mendes", "Ibura"], ["Rosana Lima", "Água Fria"], ["Joana Pereira", "Brasília Teimosa"], ["Sandra Vieira", "Coque"], ["Edna Batista", "Ibura"], ["Mônica Silva", "Jordão"], ["Raimundo Costa", "Campo Grande"], ["Luciana Barros", "Alto do Mandu"], ["Severina Alves", "Beberibe"], ["Gilvan Souza", "Peixinhos"]],
};
const ACERVO = {
  roupa: [["camiseta-branca", "Camiseta branca"], ["camiseta-estampada", "Camiseta estampada"], ["casaco-trancado", "Casaco de lã"], ["jaqueta-clara", "Jaqueta clara"], ["jaqueta-jeans", "Jaqueta jeans"], ["cardiga-nordico", "Cardigã de tricô"], ["cardiga-vermelho", "Cardigã vermelho"], ["vestido-amarelo", "Vestido de bolinhas"], ["vestido-rosa", "Vestido rosa"], ["calca-jeans", "Calça jeans"]],
  calcado: [["botas-borracha", "Botas de borracha"], ["galocha-amarela", "Galocha amarela"], ["sandalia-rosa", "Sandália rosa"], ["botinha-coral", "Sapatinho de tricô"], ["tenis-corrida", "Tênis de corrida"], ["tenis-lilas", "Tênis esportivo lilás"], ["tenis-vermelho", "Tênis vermelho"]],
  brinquedo: [["blocos-letras", "Blocos de letras"], ["carrinho-azul", "Carrinho azul"], ["carrinho-pedal", "Carrinho de pedal"], ["caminhao", "Caminhão de brinquedo"], ["quebra-cabeca-jumbo", "Quebra-cabeça do elefante"], ["patinho", "Patinho de borracha"], ["coelho-pano", "Coelho de pano"], ["urso-cachecol", "Urso de pelúcia"], ["bola", "Bola de futebol"]],
  outro: [["mochila-vermelha", "Mochila vermelha"], ["mochila-vinho", "Mochila vinho"], ["livro", "Livro de aventura"]],
};
function sorteio(str) {
  let h = 2166136261; for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}
const ARQUIVO = {};
export function arquivo(id) {
  if (ARQUIVO[id]) return ARQUIVO[id];
  const r = sorteio(id), pick = (a) => a[Math.floor(r() * a.length)], cats = ["roupa", "roupa", "roupa", "calcado", "calcado", "brinquedo", "brinquedo", "outro"];
  ARQUIVO[id] = Array.from({ length: 56 + Math.floor(r() * 24) }, (_, i) => {
    const cat = pick(cats), dias = 12 + Math.floor(r() * 170), wait = 2 + Math.floor(r() * 9), resgate = 1 + Math.floor(r() * 7);
    const [doador, bairro] = pick(PESSOAS.doadores), [quem, quemBairro] = pick(PESSOAS.familias), [img, nome] = pick(ACERVO[cat]);
    return { id: `${id.slice(0, 2).toUpperCase()}${4100 + i}`, arch: true, ong: id, nome, img, cat, tam: pick(CATS[cat].sizes), cond: Math.min(5, 2 + Math.floor(r() * 3.6)), status: "Doado", dias, ent: Math.max(0, dias - wait - resgate), resgate, doador, doadorNome: doador, bairro, quem, quemBairro };
  });
  return ARQUIVO[id];
}
