// Benevo: entrada por conta e áreas de doador, beneficiário e ONG. Tudo em memória.
import { ph } from "./icons.js?v=70";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = $("#root");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Dados (memória) ---------- */
const CATS = {
  roupa: { label: "Roupa", icon: "t-shirt", color: "#1f365c", sizes: ["PP", "P", "M", "G", "GG"] },
  calcado: { label: "Calçado", icon: "sneaker", color: "#d9b38c", sizes: ["28", "32", "36", "38", "40", "42"] },
  brinquedo: { label: "Brinquedo", icon: "puzzle-piece", color: "#f3b73a", sizes: ["Pequeno", "Médio", "Grande"] },
  outro: { label: "Outro", icon: "backpack", color: "#1d9a6c", sizes: ["Único"] },
};
const CONDICOES = ["Precisa de reparo", "Desgastado", "Bom estado", "Muito bom", "Como novo"];
const BG = { roupa: ["#dfe8f5", "#c3d3ea"], calcado: ["#f6e8d6", "#ebd1b0"], brinquedo: ["#fdf0c9", "#f8dd93"], outro: ["#d9f0e6", "#b4e0cc"] };
const state = {
  session: null,
  profile: { nome: "Ana Souza", email: "ana@exemplo.com", telefone: "(81) 99999-0000", bairro: "Boa Viagem", cidade: "Recife", desde: "março de 2026", foto: "" },
  items: [
    { id: 9, nome: "Blusa de moletom amarela", cat: "roupa", tam: "M", cond: 4, status: "Disponível", dias: 1, img: "img/moletom-amarelo.jpg", marca: "", corTxt: "Amarelo", desc: "Gola alta, tecido grosso." },
    { id: 1, nome: "Jaqueta jeans", cat: "roupa", tam: "M", cond: 4, status: "Disponível", dias: 2, img: "img/jaqueta-jeans.jpg", corTxt: "Azul claro", desc: "Quase sem uso." },
    { id: 2, nome: "Tênis de corrida", cat: "calcado", tam: "38", cond: 3, status: "Reservado", dias: 5, img: "img/tenis-corrida.jpg", corTxt: "Azul e verde", desc: "Solado ainda firme." },
    { id: 15, nome: "Tênis esportivo lilás", cat: "calcado", tam: "40", cond: 5, status: "Reservado", dias: 9, img: "img/tenis-lilas.jpg", desc: "Usado duas vezes." },
    { id: 3, nome: "Quebra-cabeça ilustrado", cat: "brinquedo", tam: "Médio", cond: 5, status: "Doado", dias: 12, resgate: 4, img: "img/quebra-cabeca.jpg", desc: "Todas as peças conferidas." },
    { id: 4, nome: "Casaco de lã", cat: "roupa", tam: "G", cond: 4, status: "Doado", dias: 21, resgate: 6, img: "img/casaco-la.jpg", corTxt: "Cinza", desc: "" },
    { id: 5, nome: "Mochila vermelha", cat: "outro", tam: "Único", cond: 3, status: "Disponível", dias: 33, img: "img/mochila-vermelha.jpg", desc: "Zíperes funcionando." },
    { id: 6, nome: "Camiseta branca de algodão", cat: "roupa", tam: "P", cond: 5, status: "Doado", dias: 40, resgate: 3, img: "img/camiseta-branca.jpg", desc: "" },
    { id: 7, nome: "Galocha amarela", cat: "calcado", tam: "32", cond: 4, status: "Doado", dias: 52, resgate: 9, img: "img/galocha-amarela.jpg", desc: "" },
    { id: 8, nome: "Blocos de letras", cat: "brinquedo", tam: "Pequeno", cond: 4, status: "Doado", dias: 64, resgate: 5, img: "img/blocos-letras.jpg", desc: "" },
    { id: 16, nome: "Kit escolar com estojo", cat: "outro", tam: "Único", cond: 4, status: "Doado", dias: 75, resgate: 6, img: "img/kit-escolar.jpg", desc: "Mochila, estojo e cadernos." },
    { id: 10, nome: "Jaqueta jeans clara", cat: "roupa", tam: "G", cond: 3, status: "Doado", dias: 85, resgate: 7, img: "img/jaqueta-clara.jpg", desc: "" },
    { id: 11, nome: "Botas de borracha", cat: "calcado", tam: "36", cond: 3, status: "Doado", dias: 98, resgate: 12, img: "img/botas-borracha.jpg", desc: "" },
    { id: 12, nome: "Quebra-cabeça Mapa da Europa", cat: "brinquedo", tam: "Grande", cond: 4, status: "Doado", dias: 120, resgate: 8, img: "img/quebra-cabeca-europa.jpg", desc: "" },
    { id: 13, nome: "Blocos de madeira", cat: "brinquedo", tam: "Grande", cond: 5, status: "Doado", dias: 140, resgate: 4, img: "img/blocos-madeira.jpg", desc: "" },
    { id: 14, nome: "Camiseta preta estampada", cat: "roupa", tam: "M", cond: 4, status: "Doado", dias: 160, resgate: 5, img: "img/camiseta-estampada.jpg", desc: "" },
  ],
  others: [
    { id: 202, nome: "Urso de pelúcia com cachecol", cat: "brinquedo", tam: "Médio", cond: 5, status: "Disponível", dias: 0, img: "img/urso-cachecol.jpg", doador: "Júlia", bairro: "Graças", desc: "Lavado e cheiroso, cachecol de tricô." },
    { id: 201, nome: "Carrinho de pedal amarelo", cat: "brinquedo", tam: "Grande", cond: 4, status: "Disponível", dias: 1, img: "img/carrinho-pedal.jpg", doador: "Marcos", bairro: "Casa Forte", desc: "Pedais e volante funcionando. Para 3 a 6 anos." },
    { id: 211, nome: "Carrinho azul de brinquedo", cat: "brinquedo", tam: "Pequeno", cond: 4, status: "Disponível", dias: 1, img: "img/carrinho-azul.jpg", doador: "Lucas", bairro: "Várzea", desc: "" },
    { id: 205, nome: "Sandália infantil rosa", cat: "calcado", tam: "28", cond: 3, status: "Disponível", dias: 2, img: "img/sandalia-rosa.jpg", doador: "Paulo", bairro: "Torre", desc: "Velcro firme, sola com algum desgaste." },
    { id: 208, nome: "Castelo de madeira", cat: "brinquedo", tam: "Grande", cond: 4, status: "Disponível", dias: 2, img: "img/castelo-madeira.jpg", doador: "Marcos", bairro: "Casa Forte", desc: "Ponte levadiça e torres encaixáveis." },
    { id: 203, nome: "Suéter listrado de tricô", cat: "roupa", tam: "M", cond: 4, status: "Disponível", dias: 3, img: "img/sueter-listrado.jpg", doador: "Renata", bairro: "Espinheiro", corTxt: "Bege e marrom", desc: "Quentinho, sem bolinhas." },
    { id: 206, nome: "Vestido branco infantil", cat: "roupa", tam: "P", cond: 5, status: "Disponível", dias: 4, img: "img/vestido-branco.jpg", doador: "Fernanda", bairro: "Madalena", corTxt: "Branco", desc: "Usado uma vez, numa festa." },
    { id: 207, nome: "Vestido rosa de festa", cat: "roupa", tam: "P", cond: 4, status: "Disponível", dias: 6, img: "img/vestido-rosa.jpg", doador: "Beatriz", bairro: "Aflitos", corTxt: "Rosa e preto", desc: "" },
    { id: 204, nome: "Sapatinho de tricô", cat: "calcado", tam: "18", cond: 5, status: "Disponível", dias: 7, img: "img/sapatinho-trico.jpg", doador: "Júlia", bairro: "Graças", desc: "Feito à mão, nunca usado." },
    { id: 209, nome: "Blocos de montar", cat: "brinquedo", tam: "Médio", cond: 5, status: "Disponível", dias: 8, img: "img/blocos-montar.jpg", doador: "Helena", bairro: "Derby", desc: "Caixa completa, com tampa." },
    { id: 210, nome: "Quebra-cabeça Jumbo", cat: "brinquedo", tam: "Médio", cond: 3, status: "Disponível", dias: 10, img: "img/quebra-cabeca-jumbo.jpg", doador: "Tiago", bairro: "Pina", desc: "Caixa antiga, todas as peças." },
  ],
  bProfile: { nome: "Carla Mendes", email: "carla@exemplo.com", telefone: "(81) 98888-1111", bairro: "Ibura", cidade: "Recife", desde: "janeiro de 2026", foto: "",
    familia: [{ nome: "Lia", idade: 6, roupa: "P", calcado: "28" }, { nome: "Davi", idade: 9, roupa: "M", calcado: "32" }] },
  pedidos: [
    { id: 2, code: "BNV-4821", ha: 2, ativo: true },
    { id: 7, code: "BNV-3307", ha: 40, ativo: false },
    { id: 8, code: "BNV-2954", ha: 52, ativo: false },
    { id: 6, code: "BNV-2210", ha: 38, ativo: false },
  ],
  bFilter: { cat: "todas", tm: "todos", ord: "novos", q: "" },
  bPrefs: { tamanho: true, prazo: true },
  filter: { cat: "todas", status: "todos", q: "" },
  period: 90, goal: 5, editProfile: false, prefs: { email: true, bairro: true, resumo: false },
};
const ONGS = [
  { id: "esperanca", nome: "Casa Esperança", bairro: "Boa Vista", end: "Rua da Aurora, 120 · Boa Vista", horario: "Seg. a sex., das 9h às 17h", lat: -8.0589, lng: -34.8834 },
  { id: "vestir", nome: "Vestir Recife", bairro: "Várzea", end: "Av. Caxangá, 2300 · Várzea", horario: "Ter. a sáb., das 10h às 16h", lat: -8.0412, lng: -34.9531 },
  { id: "abraco", nome: "Projeto Abraço", bairro: "Recife Antigo", end: "Rua do Bom Jesus, 45 · Recife Antigo", horario: "Seg. a qui., das 8h às 14h", lat: -8.0631, lng: -34.8713 },
  { id: "acolhem", nome: "Mãos que Acolhem", bairro: "Boa Viagem", end: "Rua dos Navegantes, 410 · Boa Viagem", horario: "Seg. a sex., das 8h às 16h", lat: -8.1189, lng: -34.9004 },
  { id: "cuidar", nome: "Rede Cuidar", bairro: "Torre", end: "Rua Real da Torre, 880 · Torre", horario: "Seg. a sáb., das 9h às 15h", lat: -8.0478, lng: -34.9086 },
  { id: "amarela", nome: "Armário Solidário", bairro: "Casa Amarela", end: "Estrada do Arraial, 1500 · Casa Amarela", horario: "Qua. a dom., das 10h às 17h", lat: -8.0264, lng: -34.9182 },
  { id: "recomeco", nome: "Recomeço Infantil", bairro: "Ibura", end: "Av. Dois Rios, 300 · Ibura", horario: "Seg. a sex., das 8h às 12h", lat: -8.1236, lng: -34.9432 },
];
const ONG_EXTRA = {
  esperanca: ["(81) 3221-4410", "contato@casaesperanca.org", "março de 2024", "Recebemos roupas, calçados e brinquedos e entregamos a famílias do centro e da zona norte do Recife."],
  vestir: ["(81) 3454-1200", "ola@vestirrecife.org", "agosto de 2024", "Brechó solidário que veste crianças e adolescentes da zona oeste."],
  abraco: ["(81) 3224-7781", "abraco@projetoabraco.org", "janeiro de 2025", "Brinquedos e material escolar para crianças do Recife Antigo e Coque."],
  acolhem: ["(81) 3341-9087", "contato@maosqueacolhem.org", "maio de 2025", "Atendimento a famílias de Boa Viagem, Pina e Imbiribeira."],
  cuidar: ["(81) 3227-5530", "rede@redecuidar.org", "outubro de 2024", "Rede de voluntários que distribui roupas e enxovais na zona oeste."],
  amarela: ["(81) 3268-0140", "armario@armariosolidario.org", "fevereiro de 2025", "Armário comunitário aberto também aos fins de semana."],
  recomeco: ["(81) 3471-6622", "recomeco@recomecoinfantil.org", "junho de 2025", "Roupas e calçados infantis para famílias do Ibura e Jordão."],
};
ONGS.forEach((o) => { const [telefone, email, desde, desc] = ONG_EXTRA[o.id]; Object.assign(o, { telefone, email, desde, desc, prazo: 5, limite: 3, exigeDoc: true, meta: 15 }); });
const ONG_OF = { 9: "esperanca", 1: "esperanca", 2: "esperanca", 15: "esperanca", 4: "esperanca", 6: "esperanca", 7: "esperanca", 8: "esperanca",
  5: "vestir", 10: "vestir", 11: "vestir", 12: "vestir", 13: "vestir", 3: "abraco", 14: "abraco", 16: "abraco",
  202: "acolhem", 201: "recomeco", 205: "cuidar", 203: "esperanca", 206: "acolhem", 208: "vestir", 207: "amarela", 204: "vestir", 209: "abraco", 210: "abraco", 211: "abraco" };
[...state.items, ...state.others].forEach((i) => { i.ong = ONG_OF[i.id]; });
state.others.find((i) => i.id === 204).status = "Reservado";
state.pedidos.push({ id: 204, code: "BNV-5120", ha: 1, ativo: true }, { id: 12, code: "BNV-1876", ha: 120, ativo: false }, { id: 14, code: "BNV-1432", ha: 160, ativo: false });
state.ong = { doador: "esperanca", beneficiario: "esperanca", ong: "esperanca" };
state.pedidos.push(
  { id: 15, code: "BNV-6032", ha: 3, ativo: true, quem: "Rosana Lima" },
  { id: 4, code: "BNV-2678", ha: 21, ativo: false, quem: "Joana Pereira" },
  { id: 3, code: "BNV-2433", ha: 12, ativo: false, quem: "Joana Pereira" },
);
const fam = (...m) => m.map(([nome, idade, roupa, calcado]) => ({ nome, idade, roupa, calcado }));
Object.assign(state, {
  oCad: { tab: "Pendente", q: "" }, oFilter: { cat: "todas", status: "estoque", q: "" }, oSort: { k: "dias", dir: 1 }, oLimit: 30, oPeriod: 84, oEdit: false, oLog: [],
  oStaffEdit: false,
  oStaff: { nome: "Renata Alves", cargo: "Coordenadora", email: "renata@casaesperanca.org", telefone: "(81) 99654-2210", desde: "março de 2024", foto: "", notif: { cad: true, venc: true, parada: false, resumo: true } },
  oTeam: [
    { nome: "Renata Alves", email: "renata@casaesperanca.org", funcao: "Coordenadora", acesso: "Tudo", ativo: "agora" },
    { nome: "Aline Freitas", email: "aline@casaesperanca.org", funcao: "Assistente social", acesso: "Cadastros", ativo: "há 2 horas" },
    { nome: "Pedro Nunes", email: "pedro.n@exemplo.com", funcao: "Voluntário", acesso: "Estoque e retiradas", ativo: "ontem" },
    { nome: "Jorge Lima", email: "jorge.lima@exemplo.com", funcao: "Voluntário", acesso: "Retiradas", ativo: "há 5 dias" },
  ], oMap: { q: "", sort: "perto", stock: false },
  cadastros: [
    { id: 1, nome: "Marta Oliveira", email: "marta.o@exemplo.com", telefone: "(81) 99712-4400", bairro: "Alto José do Pinho", cidade: "Recife", dias: 0, status: "Pendente", familia: fam(["Pedro", 7, "P", "30"], ["Alice", 4, "P", "24"]) },
    { id: 2, nome: "Paulo Henrique Souza", email: "paulo.hs@exemplo.com", telefone: "(81) 98833-1020", bairro: "Ibura", cidade: "Recife", dias: 1, status: "Pendente", familia: fam(["Bruna", 11, "M", "34"]) },
    { id: 3, nome: "Elaine Ferreira", email: "elaine.f@exemplo.com", telefone: "(81) 99645-7788", bairro: "Cordeiro", cidade: "Recife", dias: 2, status: "Pendente", familia: fam(["Caio", 8, "M", "32"], ["Luana", 13, "M", "36"], ["Davi", 3, "P", "22"]) },
    { id: 4, nome: "Davi Santos", email: "davi.santos@exemplo.com", telefone: "(81) 98701-3345", bairro: "Jordão", cidade: "Recife", dias: 3, status: "Pendente", familia: [] },
    { id: 5, nome: "Carla Mendes", email: "carla@exemplo.com", telefone: "(81) 98888-1111", bairro: "Ibura", cidade: "Recife", dias: 30, status: "Aprovado", familia: fam(["Lia", 6, "P", "28"], ["Davi", 9, "M", "32"]) },
    { id: 6, nome: "Rosana Lima", email: "rosana.lima@exemplo.com", telefone: "(81) 99120-5566", bairro: "Água Fria", cidade: "Recife", dias: 18, status: "Aprovado", familia: fam(["Mateus", 10, "M", "33"]) },
    { id: 7, nome: "Joana Pereira", email: "joana.p@exemplo.com", telefone: "(81) 98456-9021", bairro: "Brasília Teimosa", cidade: "Recife", dias: 45, status: "Aprovado", familia: fam(["Sofia", 5, "P", "26"], ["Enzo", 12, "G", "36"]) },
    { id: 8, nome: "Cláudio Ramos", email: "claudio.r@exemplo.com", telefone: "(81) 99001-2233", bairro: "Campo Grande", cidade: "Recife", dias: 9, status: "Recusado", motivo: "Documento ilegível", familia: [] },
  ],
});
const ong = () => ONGS.find((o) => o.id === state.ong[state.session || "doador"]);
const mine = () => state.items.filter((i) => i.ong === ong().id);
let nextId = 100;
const since = (d) => (d < 1 ? "agora" : d === 1 ? "ontem" : d < 7 ? `há ${d} dias` : d < 30 ? `há ${Math.round(d / 7)} sem.` : `há ${Math.round(d / 30)} ${Math.round(d / 30) === 1 ? "mês" : "meses"}`);
const statusClass = (s) => (s === "Disponível" ? "ok" : s === "Reservado" ? "warn" : "done");
const initials = (n) => n.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
const count = (f) => mine().filter(f).length;

/* ---------- Fotos (ilustrações geradas; o upload do doador substitui) ---------- */
function shape(cat, c) {
  if (cat === "roupa") return `<path d="M62 52 L88 42 Q100 62 112 42 L138 52 L176 92 L152 114 L138 100 L138 206 L62 206 L62 100 L48 114 L24 92 Z" fill="${c}"/><path d="M88 42 Q100 62 112 42" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="5" stroke-linecap="round"/><path d="M100 70 V206" stroke="rgba(255,255,255,.18)" stroke-width="3"/>`;
  if (cat === "calcado") return `<path d="M26 150 Q30 96 74 92 L96 120 Q130 118 150 138 Q184 146 184 170 L184 182 L26 182 Z" fill="${c}"/><path d="M26 170 H184 V184 Q184 190 176 190 H34 Q26 190 26 184Z" fill="rgba(255,255,255,.55)"/><path d="M82 100 L96 120 M92 108 L104 126" stroke="rgba(255,255,255,.5)" stroke-width="4" stroke-linecap="round"/>`;
  if (cat === "brinquedo") return `<path d="M44 74 H88 a16 16 0 1 1 30 0 H162 V118 a16 16 0 1 1 0 30 V192 H44 V148 a16 16 0 1 0 0 -30 Z" fill="${c}"/><circle cx="66" cy="96" r="5" fill="rgba(255,255,255,.4)"/>`;
  return `<rect x="52" y="64" width="96" height="140" rx="30" fill="${c}"/><path d="M80 64 V54 a20 20 0 0 1 40 0 V64" fill="none" stroke="${c}" stroke-width="9"/><rect x="72" y="136" width="56" height="42" rx="12" fill="rgba(255,255,255,.28)"/><path d="M52 112 H148" stroke="rgba(255,255,255,.3)" stroke-width="4"/>`;
}
function photo(it) {
  const [a, b] = BG[it.cat], id = "g" + String(it.id).replace(/\W/g, "") + Math.random().toString(36).slice(2, 6);
  const art = `<svg class="photo photo--art" viewBox="0 0 200 240" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(it.nome)}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="200" height="240" fill="url(#${id})"/><ellipse cx="100" cy="212" rx="62" ry="9" fill="rgba(20,35,60,.16)"/><g class="photo__obj">${shape(it.cat, it.cor || CATS[it.cat].color)}</g></svg>`;
  const src = it.foto || it.img;
  return `<span class="pic">${art}${src ? `<img class="photo" src="${esc(src)}" alt="${esc(it.nome)}" loading="lazy" onerror="this.remove()">` : ""}</span>`;
}
const stars = (n, cls = "") => `<span class="stars ${cls}" role="img" aria-label="Condição ${n} de 5">${[1, 2, 3, 4, 5].map((i) => ph(i <= n ? "star-fill" : "star", 16, i <= n ? "on" : "")).join("")}</span>`;

function card(it, i = 0, extra = "") {
  const c = CATS[it.cat];
  return `<article class="gcard gcard--${statusClass(it.status)} reveal ${extra}" style="--i:${i}" data-id="${it.id}" tabindex="0" role="button" aria-label="Ver ${esc(it.nome)}">
    <div class="gcard__media">${photo(it)}<span class="gcard__see">${ph("eye", 20)}<b>Ver detalhes</b></span></div>
    <div class="gcard__body"><span class="gcard__state gcard__state--${statusClass(it.status)}">${it.status}</span><h3 class="gcard__name">${esc(it.nome)}</h3>
      <p class="gcard__meta">${c.label} · ${esc(it.tam)} · ${since(it.dias)}</p>${stars(it.cond)}</div>
  </article>`;
}

/* Menu suspenso próprio (no lugar do select nativo) */
const ddItems = (opts, cur) => opts.map((o) => `<li role="option" tabindex="-1" data-v="${esc(o.v)}" aria-selected="${o.v === cur.v}"><span>${esc(o.l)}</span>${ph("check", 18)}</li>`).join("");
function dd(name, opts, val, aria) {
  const cur = opts.find((o) => o.v === val) || opts[0];
  return `<div class="dd" data-dd><input type="hidden" name="${name}" value="${esc(cur.v)}"><button type="button" class="dd__btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${esc(aria || name)}"><span class="dd__val">${esc(cur.l)}</span><span class="dd__chev" aria-hidden="true"></span></button><ul class="dd__list" role="listbox">${ddItems(opts, cur)}</ul></div>`;
}
function fillDD(el, opts, val) {
  const cur = opts.find((o) => o.v === val) || opts[0];
  $("input", el).value = cur.v; $(".dd__val", el).textContent = cur.l; $(".dd__list", el).innerHTML = ddItems(opts, cur);
}
function bindDD(scope) {
  $$("[data-dd]", scope).forEach((el) => {
    if (el._b) return; el._b = 1;
    const btn = $(".dd__btn", el), list = $(".dd__list", el), input = $("input", el);
    const open = (o) => { el.classList.toggle("is-open", o); btn.setAttribute("aria-expanded", o); };
    btn.addEventListener("click", (e) => { e.stopPropagation(); $$("[data-dd].is-open").forEach((x) => x !== el && x.classList.remove("is-open")); open(!el.classList.contains("is-open")); });
    list.addEventListener("click", (e) => {
      const li = e.target.closest("li"); if (!li) return;
      input.value = li.dataset.v; $(".dd__val", el).textContent = $("span", li).textContent;
      $$("li", list).forEach((x) => x.setAttribute("aria-selected", x === li));
      open(false); btn.focus(); input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    el.addEventListener("keydown", (e) => {
      if (e.key === "Escape") open(false);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); open(true); const lis = $$("li", list), i = lis.indexOf(document.activeElement); lis[(i + (e.key === "ArrowDown" ? 1 : -1) + lis.length) % lis.length].focus(); }
      if ((e.key === "Enter" || e.key === " ") && document.activeElement.tagName === "LI") { e.preventDefault(); document.activeElement.click(); }
    });
  });
}
document.addEventListener("click", () => $$("[data-dd].is-open").forEach((x) => x.classList.remove("is-open")));

/* ---------- Utilitários de movimento ---------- */
function countUp(el) {
  const to = +el.dataset.count;
  if (reduce) { el.textContent = to; return; }
  const t0 = performance.now(), d = 900;
  const tick = (t) => { const p = Math.min(1, (t - t0) / d); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
function toast(msg) {
  const el = document.createElement("div");
  el.className = "toast"; el.textContent = msg;
  $("#toasts").append(el);
  setTimeout(() => { el.classList.add("is-leaving"); setTimeout(() => el.remove(), 320); }, 3200);
}
function moveInk() {
  const nav = $(".nav"); if (!nav) return;
  const cur = $('a[aria-current="page"]', nav), ink = $(".nav__ink", nav);
  if (!cur) { ink.style.width = "0"; return; }
  ink.style.width = cur.offsetWidth + "px";
  ink.style.transform = `translateX(${cur.offsetLeft}px)`;
}

/* Modal */
function modal(html, onMount, opts = {}) {
  const el = document.createElement("div");
  el.className = "modal" + (opts.full ? " modal--full" : "");
  el.innerHTML = `<div class="modal__box" role="dialog" aria-modal="true" tabindex="-1">${opts.full ? `<button class="x" type="button" data-close aria-label="Fechar">${ph("x", 24)}</button>` : ""}${html}</div>`;
  document.body.append(el);
  document.body.style.overflow = "hidden";
  requestAnimationFrame(() => el.classList.add("is-open"));
  const close = () => { el.classList.remove("is-open"); document.body.style.overflow = ""; setTimeout(() => el.remove(), 300); document.removeEventListener("keydown", key); };
  const key = (e) => e.key === "Escape" && close();
  document.addEventListener("keydown", key);
  el.addEventListener("click", (e) => { if (e.target === el || e.target.closest("[data-close]")) close(); });
  onMount?.(el, close);
  (opts.full ? $(".modal__box", el) : $("[data-close]", el))?.focus({ preventScroll: true });
  return close;
}

function openItem(id) {
  const it = state.items.find((x) => x.id === +id); if (!it) return;
  const c = CATS[it.cat];
  modal(`
    <div class="detail">
      <div class="detail__media">${photo(it)}</div>
      <div class="detail__body">
        <span class="status status--${statusClass(it.status)}">${it.status}</span>
        <h2>${esc(it.nome)}</h2>
        <dl class="facts">
          <div><dt>Tipo</dt><dd>${c.label}</dd></div><div><dt>Tamanho</dt><dd>${esc(it.tam)}</dd></div>
          <div><dt>Condição</dt><dd>${stars(it.cond)} <small>${CONDICOES[it.cond - 1]}</small></dd></div><div><dt>Registrado</dt><dd>${since(it.dias)}</dd></div><div><dt>ONG</dt><dd>${esc(ONGS.find((o) => o.id === it.ong)?.nome || "")}</dd></div>${it.marca ? `<div><dt>Marca</dt><dd>${esc(it.marca)}</dd></div>` : ""}${it.corTxt ? `<div><dt>Cor</dt><dd>${esc(it.corTxt)}</dd></div>` : ""}
        </dl>
        ${it.desc ? `<p class="detail__desc">${esc(it.desc)}</p>` : ""}
        <div class="detail__actions">
          <button class="btn btn--ghost" data-act="edit">${ph("pencil-simple", 20)}Editar</button>
          <button class="btn btn--danger" data-act="del">${ph("trash", 20)}Excluir</button>
        </div>
      </div>
    </div>`, (el, close) => {
    $('[data-act="del"]', el).addEventListener("click", () => {
      if (it.status === "Reservado") { toast("Item reservado não pode ser excluído."); return; }
      close(); confirmDelete(it);
    });
    $('[data-act="edit"]', el).addEventListener("click", () => { close(); editItem(it); });
  }, { full: true });
}
function confirmDelete(it) {
  modal(`<div class="confirm"><h2>Excluir “${esc(it.nome)}”?</h2><p>O item sai da sua lista e do catálogo. Isso não pode ser desfeito.</p>
    <div class="detail__actions"><button class="btn btn--ghost" data-close>Cancelar</button><button class="btn btn--danger" data-act="ok">Excluir item</button></div></div>`, (el, close) => {
    $('[data-act="ok"]', el).addEventListener("click", () => { state.items = state.items.filter((x) => x.id !== it.id); close(); toast("Item excluído."); render(); });
  });
}
function editItem(it) {
  const cur = { foto: it.foto || "", img: it.img || "" };
  modal(`<form class="editor" novalidate>
    <div class="editor__left">
      <div class="editor__pic" id="ep"></div>
      <div class="editor__btns">
        <label class="btn btn--ghost btn--sm">${ph("camera", 18)}Trocar foto<input type="file" id="ef" accept="image/*" hidden></label>
        <button type="button" class="btn btn--ghost btn--sm" id="erm">${ph("trash", 18)}Remover foto</button>
      </div>
      <p class="editor__note">Sem foto, o item aparece com uma ilustração do tipo escolhido.</p>
    </div>
    <div class="editor__right">
      <h2>Editar item</h2>
      <div class="field"><label class="field__label" for="en">Nome do item</label><input class="input" id="en" name="nome" value="${esc(it.nome)}" maxlength="60"><span class="field__line"></span><span class="field__err">Dê um nome ao item.</span></div>
      <div class="field"><span class="field__label">Tipo</span><div class="seg seg--sm">${Object.entries(CATS).map(([k, c]) => `<label><input type="radio" name="cat" value="${k}" ${k === it.cat ? "checked" : ""}><span>${ph(c.icon, 22)}${c.label}</span></label>`).join("")}</div></div>
      <div class="form2"><div class="field"><span class="field__label">Tamanho</span>${dd("tam", CATS[it.cat].sizes.map((s) => ({ v: s, l: s })), it.tam, "Tamanho")}</div>
        <div class="field"><label class="field__label" for="em">Marca <span class="opt">(opcional)</span></label><input class="input" id="em" name="marca" value="${esc(it.marca || "")}" maxlength="40"><span class="field__line"></span></div></div>
      <div class="field"><label class="field__label" for="ecor">Cor <span class="opt">(opcional)</span></label><input class="input" id="ecor" name="corTxt" value="${esc(it.corTxt || "")}" maxlength="30" placeholder="Ex.: azul-marinho"><span class="field__line"></span></div>
      <div class="field"><span class="field__label">Condição</span>${ratingInput("cond", it.cond)}</div>
      <div class="field"><label class="field__label" for="ed">Observações</label><textarea class="textarea" id="ed" name="desc" maxlength="200" placeholder="Marca, defeitos, detalhes que ajudem.">${esc(it.desc || "")}</textarea><span class="field__line"></span></div>
      <div class="detail__actions"><button type="button" class="btn btn--ghost" data-close>Cancelar</button><button class="btn" type="submit">Salvar alterações</button></div>
    </div></form>`, (el, close) => {
    const f = $("form", el), ep = $("#ep", el);
    const draw = () => { ep.innerHTML = photo({ ...it, id: "e" + it.id, cat: f.cat.value, cor: it.cor, foto: cur.foto, img: cur.img }); $("#erm", el).disabled = !(cur.foto || cur.img); };
    bindRating(el); bindDD(el); draw();
    $$('input[name="cat"]', f).forEach((r) => r.addEventListener("change", () => { const s = CATS[f.cat.value].sizes; fillDD($("[data-dd]", el), s.map((x) => ({ v: x, l: x })), s[0]); draw(); }));
    $("#ef", el).addEventListener("change", (e) => { const file = e.target.files[0]; if (!file) return; cur.foto = URL.createObjectURL(file); cur.img = ""; draw(); });
    $("#erm", el).addEventListener("click", () => { cur.foto = ""; cur.img = ""; draw(); toast("Foto removida. Salve para confirmar."); });
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const n = f.nome.value.trim();
      if (!n) { f.nome.closest(".field").classList.add("is-invalid"); f.nome.focus(); return; }
      Object.assign(it, { nome: n, cat: f.cat.value, tam: f.tam.value, marca: f.marca.value.trim(), corTxt: f.corTxt.value.trim(), desc: f.desc.value.trim(), cond: +f.cond.value, foto: cur.foto, img: cur.img });
      close(); toast("Alterações salvas."); render();
    });
  }, { full: true });
}

/* Estrelas interativas */
function ratingInput(name, val) {
  return `<div class="rate" data-rate><div class="rate__stars">${[1, 2, 3, 4, 5].map((i) => `<label><input type="radio" name="${name}" value="${i}" ${i === val ? "checked" : ""}><span class="rate__star">${ph("star-fill", 34)}</span></label>`).join("")}</div><p class="rate__hint"></p></div>`;
}
function bindRating(scope) {
  $$("[data-rate]", scope).forEach((r) => {
    const labels = $$("label", r), hint = $(".rate__hint", r);
    const paint = (n) => labels.forEach((l, i) => l.classList.toggle("is-on", i < n));
    const cur = () => +($("input:checked", r)?.value || 0);
    const say = (n) => (hint.textContent = n ? `${n} de 5 · ${CONDICOES[n - 1]}` : "");
    labels.forEach((l, i) => {
      l.addEventListener("mouseenter", () => { paint(i + 1); say(i + 1); });
      $("input", l).addEventListener("change", () => { paint(cur()); say(cur()); l.classList.add("pop"); setTimeout(() => l.classList.remove("pop"), 300); });
    });
    r.addEventListener("mouseleave", () => { paint(cur()); say(cur()); });
    paint(cur()); say(cur());
  });
}

/* ---------- Entrada ---------- */
function entry() {
  const accts = [
    { id: "doador", role: "Doador", who: "Registra o que quer doar", icon: "gift" },
    { id: "beneficiario", role: "Beneficiário", who: "Encontra e resgata o que precisa", icon: "hand-heart" },
    { id: "ong", role: "ONG", who: "Cuida do estoque e dos cadastros", icon: "shield-check" },
  ];
  return `
  <main class="entry">
    <section class="entry__left">
      <a class="logo entry__logo" href="#/">benevo</a>
      <div class="entry__main">
        <h1 class="reveal" style="--i:0">Quem você quer ser hoje?</h1>
        <p class="entry__lede reveal" style="--i:1">Escolha uma conta para entrar.</p>
        <div class="accts reveal" style="--i:2">
          ${accts.map((a) => `
            <button class="acct" type="button" data-acct="${a.id}">
              <span class="acct__icon">${ph(a.icon, 28)}</span>
              <span class="acct__text"><span class="acct__role">${a.role}</span><span class="acct__who">${a.who}</span></span>
              <span class="acct__enter">Entrar</span>
            </button>`).join("")}
        </div>
      </div>
    </section>
    <aside class="entry__panel" aria-hidden="true">
      <div class="panel__art">
        <svg class="threads" viewBox="0 0 800 900" preserveAspectRatio="xMidYMid slice" fill="none" stroke-linecap="round">
          <path d="M-40 760 C 140 640, 260 860, 430 720 S 700 560, 860 640"/><path d="M-40 840 C 160 720, 300 930, 470 800 S 720 650, 860 730"/>
          <path d="M-40 680 C 120 560, 240 780, 400 640 S 680 480, 860 560"/><path d="M-40 150 C 120 60, 260 240, 420 130 S 700 20, 860 90"/>
          <path d="M-40 230 C 140 150, 280 320, 440 210 S 720 110, 860 170"/>
        </svg>
        <span class="blob blob--a">${ph("t-shirt", 200)}</span><span class="blob blob--b">${ph("sneaker", 120)}</span><span class="blob blob--c">${ph("puzzle-piece", 90)}</span>
      </div>
      <h2 class="panel__quote">O que sobra aí, serve aqui.</h2>
      <p class="panel__caption">Roupas, calçados e brinquedos indo de quem doa para quem precisa.</p>
    </aside>
  </main>`;
}

/* ---------- Estrutura da área do doador ---------- */
const ROLES = {
  doador: { base: "#/doador", label: "Doadora", prof: () => state.profile, cta: ["/doar", "Doar um item"],
    nav: [["", "Resumo", "home"], ["/doacoes", "Minhas doações", "doacoes"], ["/impacto", "Impacto", "impacto"], ["/ongs", "ONGs", "ongs"]],
    tabs: [["", "Resumo", "home", "house"], ["/doacoes", "Doações", "doacoes", "squares-four"], ["/doar", "Doar", "doar", "gift"], ["/impacto", "Impacto", "impacto", "chart-bar"], ["/ongs", "ONGs", "ongs", "map-pin"]] },
  beneficiario: { base: "#/beneficiario", label: "Beneficiária", prof: () => state.bProfile, cta: null,
    nav: [["", "Início", "bhome"], ["/catalogo", "Catálogo", "catalogo"], ["/pedidos", "Meus pedidos", "pedidos"], ["/ongs", "ONGs", "ongs"]],
    tabs: [["", "Início", "bhome", "house"], ["/catalogo", "Catálogo", "catalogo", "magnifying-glass"], ["/pedidos", "Pedidos", "pedidos", "package"], ["/ongs", "ONGs", "ongs", "map-pin"]] },
  ong: { base: "#/ong", label: "ONG", prof: () => ({ nome: ong().nome, foto: "" }), cta: null, noProfile: true,
    nav: [["", "Início", "ohome"], ["/cadastros", "Cadastros", "ocadastros"], ["/estoque", "Estoque", "oestoque"], ["/retiradas", "Retiradas", "oretiradas"]],
    tabs: [["", "Início", "ohome", "house"], ["/cadastros", "Cadastros", "ocadastros", "users"], ["/estoque", "Estoque", "oestoque", "squares-four"], ["/retiradas", "Retiradas", "oretiradas", "hand-heart"]] },
};
const me = () => ROLES[state.session || "doador"].prof();
const mobileMQ = matchMedia("(max-width: 760px)");
function pickOng(id) {
  if (id === state.ong[state.session]) return;
  state.ong[state.session] = id;
  state.filter = { cat: "todas", status: "todos", q: "" };
  state.bFilter = { cat: "todas", tm: "todos", ord: "novos", q: "" };
  toast("Agora você está na " + ong().nome + ".");
  render();
}
function shell(active, body) {
  const R = ROLES[state.session || "doador"], p = R.prof();
  const cur = (k) => (active === k ? 'aria-current="page"' : "");
  return `
  <header class="top">
    <a class="logo top__logo" href="${R.base}">benevo</a>
    <nav class="nav" aria-label="Principal"><span class="nav__ink"></span>
      ${R.nav.map(([h, l, k]) => `<a href="${R.base}${h}" ${cur(k)}>${l}</a>`).join("")}
    </nav>
    ${R.cta ? `<a class="btn btn--sun top__cta" href="${R.base}${R.cta[0]}">${R.cta[1]}</a>` : ""}
    <div class="me">
      <button class="me__btn ${active === "perfil" ? "is-here" : ""}" type="button" aria-haspopup="true" aria-expanded="false">
        <span class="me__avatar">${p.foto ? `<img src="${esc(p.foto)}" alt="">` : initials(p.nome)}</span>
        <span class="me__text"><strong>${esc(p.nome)}</strong><small>${R.label}</small></span>
      </button>
      <div class="menu" role="menu">
        ${R.noProfile ? "" : `<a class="menu__item" role="menuitem" href="${R.base}/perfil">${ph("user-circle", 20)}Meu perfil</a>`}
        <button class="menu__item menu__item--out" role="menuitem" data-act="switch">${ph("sign-out", 20)}Sair</button>
      </div>
    </div>
  </header>
  <main class="page">${body}</main>
  <nav class="tabbar tabbar--${R.tabs.length}" aria-label="Navegação">
    ${R.tabs.map(([h, l, k, ic]) => `<a class="tabbar__i" href="${R.base}${h}" ${cur(k)}><span class="tabbar__ico">${ph(ic, 24)}</span>${l}</a>`).join("")}
    <span class="tabbar__ind" aria-hidden="true"></span>
  </nav>`;
}

/* Posições dos círculos do hero: centro x, centro y e diâmetro, em % do quadro */
const BUBS = [[30, 30, 34], [68, 22, 24], [72, 55, 28], [36, 70, 22], [12, 58, 16], [56, 85, 14], [88, 82, 15], [8, 14, 13], [52, 8, 11], [90, 36, 11], [20, 88, 12], [50, 50, 10]];

function home() {
  const disp = count((i) => i.status === "Disponível"), res = count((i) => i.status === "Reservado"), doado = count((i) => i.status === "Doado");
  const recent = mine().slice().sort((a, b) => a.dias - b.dias);
  const m = recent.slice(0, BUBS.length);
  return shell("home", `
    <section class="welcome reveal">
      <div class="welcome__text">
        <p class="kicker">Olá, ${esc(state.profile.nome.split(" ")[0])}</p>
        <h1>Seu guarda-roupa já vestiu ${doado} ${doado === 1 ? "pessoa" : "pessoas"}.</h1>
        <p class="welcome__lede">${disp ? `${disp} ${disp === 1 ? "item espera" : "itens esperam"} por quem precisa.` : "Nenhum item esperando agora."} Quer mandar mais algum?</p>
        <div class="welcome__cta"><a class="btn btn--lg" href="#/doador/doar">Doar um item</a><a class="btn btn--lg btn--ghost" href="#/doador/impacto">Ver meu impacto</a></div>
      </div>
      ${m.length ? `<div class="bubwrap">
        <div class="bubbles">${BUBS.map(([x, y, s], k) => {
          const it = m[k]; if (!it) return "";
          return `<button class="bub bub--${statusClass(it.status)}" data-id="${it.id}" style="left:${x}%;top:${y}%;width:${s}%;--d:${((k * 0.9) % 6).toFixed(1)}s;--i:${k}" aria-label="${esc(it.nome)}, ${it.status}"><span class="bub__ph">${photo({ ...it, id: "b" + it.id })}</span><span class="bub__tip"><b>${esc(it.nome)}</b>${it.status}</span></button>`;
        }).join("")}</div>
      </div>` : ""}
    </section>
    <section class="figures reveal" style="--i:2" aria-label="Seus números">
      <div class="figure"><span class="figure__n" data-count="${disp}">0</span><span class="figure__l">disponíveis para resgate</span></div>
      <div class="figure"><span class="figure__n" data-count="${res}">0</span><span class="figure__l">reservados, aguardando retirada</span></div>
      <div class="figure"><span class="figure__n" data-count="${doado}">0</span><span class="figure__l">já chegaram a quem precisava</span></div>
    </section>
    <section class="sect">
      <div class="sect__head"><h2>Doações recentes</h2><a class="link" href="#/doador/doacoes">Ver todas</a></div>
      <div class="gallery gallery--4">${recent.slice(0, 4).map((it, i) => card(it, i)).join("")}</div>
    </section>`);
}

function doacoes() {
  const f = state.filter;
  const list = mine().filter((i) => (f.cat === "todas" || i.cat === f.cat) && (f.status === "todos" || i.status === f.status) && i.nome.toLowerCase().includes(f.q.toLowerCase()));
  const stOpts = [{ v: "todos", l: "Todas as situações" }, ...["Disponível", "Reservado", "Doado"].map((s) => ({ v: s, l: s }))];
  return shell("doacoes", `
    <section class="head reveal"><div><p class="kicker">${mine().length} ${mine().length === 1 ? "item registrado" : "itens registrados"}</p><h1>Minhas doações</h1></div></section>
    <section class="filters reveal" style="--i:1">
      <div class="pills" role="group" aria-label="Filtrar por tipo">
        ${[["todas", "Todas"], ...Object.entries(CATS).map(([k, c]) => [k, c.label])].map(([k, l]) => `<button class="pill" data-cat="${k}" aria-pressed="${f.cat === k}">${l}<span>${k === "todas" ? mine().length : count((i) => i.cat === k)}</span></button>`).join("")}
      </div>
      <div class="filters__end">
        <label class="searchbox">${ph("magnifying-glass", 20)}<input id="q" type="search" placeholder="Buscar pelo nome" value="${esc(f.q)}" autocomplete="off"></label>
        ${dd("st", stOpts, f.status, "Filtrar por situação")}
      </div>
    </section>
    <section id="grid">${gridHtml(list)}</section>`);
}

function gridHtml(list) {
  return list.length
    ? `<div class="gallery">${list.map((it, i) => card(it, Math.min(i, 8))).join("")}</div>`
    : `<div class="empty"><h3>Nenhum item com esses filtros</h3><p>Tente outro tipo ou limpe a busca.</p><button class="btn btn--ghost" data-act="clear">Limpar filtros</button></div>`;
}

/* Impacto */
const fmtN = (n) => String(n).replace(".", ",");
function smooth(p) {
  let d = `M${p[0][0]},${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const [x0, y0] = p[i - 1] || p[i], [x1, y1] = p[i], [x2, y2] = p[i + 1], [x3, y3] = p[i + 2] || p[i + 1];
    d += ` C${(x1 + (x2 - x0) / 6).toFixed(1)},${(y1 + (y2 - y0) / 6).toFixed(1)} ${(x2 - (x3 - x1) / 6).toFixed(1)},${(y2 - (y3 - y1) / 6).toFixed(1)} ${x2},${y2}`;
  }
  return d;
}
function monthOf(daysAgo, opt = "short") {
  const d = new Date(Date.now() - daysAgo * 864e5);
  return d.toLocaleDateString("pt-BR", { month: opt }).replace(".", "");
}

function impacto() {
  const days = state.period;
  const inP = mine().filter((i) => i.dias <= days);
  const doados = inP.filter((i) => i.status === "Doado");
  const total = inP.length, helped = doados.length;
  const prev = mine().filter((i) => i.dias > days && i.dias <= days * 2).length;
  const delta = total - prev;
  const waits = doados.filter((i) => i.resgate);
  const avgWait = waits.length ? Math.round(waits.reduce((a, i) => a + i.resgate, 0) / waits.length) : null;
  const avgCond = total ? (inP.reduce((a, i) => a + i.cond, 0) / total).toFixed(1) : null;
  const perLabel = { 30: "nos últimos 30 dias", 90: "nos últimos 3 meses", 180: "nos últimos 6 meses" }[days];

  // Série da linha
  const nb = days === 30 ? 5 : 6, size = days / nb;
  const serie = Array.from({ length: nb }, (_, b) => {
    const from = b * size, to = (b + 1) * size;
    const n = inP.filter((i) => i.dias >= from && i.dias < to).length;
    const label = days === 180 ? monthOf(from + 1, "long") : from === 0 ? `últimos ${Math.round(to)} dias` : `de ${Math.round(to)} a ${Math.round(from)} dias atrás`;
    const short = days === 180 ? monthOf(from + 1) : from === 0 ? "agora" : `${Math.round(from)}d`;
    return { n, label, short };
  }).reverse();
  const W = 720, H = 300, maxN = Math.max(2, ...serie.map((s) => s.n));
  const pts = serie.map((s, i) => [Math.round(24 + (i * (W - 48)) / (nb - 1)), Math.round(H - 28 - (s.n / maxN) * (H - 72))]);
  const line = smooth(pts), area = `${line} L${pts[nb - 1][0]},${H} L${pts[0][0]},${H} Z`;
  const best = serie.reduce((a, s) => (s.n > a.n ? s : a), serie[0]);

  // Caminho dos itens
  const nDisp = inP.filter((i) => i.status === "Disponível").length, nRes = inP.filter((i) => i.status === "Reservado").length;
  const stops = [
    { n: total, l: "registrados", d: "entraram no catálogo", items: inP },
    { n: nRes + helped, l: "escolhidos", d: "alguém pediu o item", items: inP.filter((i) => i.status !== "Disponível") },
    { n: helped, l: "entregues", d: "já estão com a pessoa", items: doados },
  ];

  // Categorias
  const cats = Object.entries(CATS).map(([k, c]) => ({ k, c, items: inP.filter((i) => i.cat === k) })).sort((a, b) => b.items.length - a.items.length);
  const maxCat = Math.max(1, ...cats.map((c) => c.items.length));

  const goal = state.goal, done = count((i) => i.dias <= 30), pct = Math.min(1, done / goal), GR = 64, GC = 2 * Math.PI * GR;
  const mural = (doados.length ? doados : inP).slice(0, 8);
  const events = inP.slice().sort((a, b) => a.dias - b.dias).slice(0, 5).map((i) => ({ i, t: i.status === "Doado" ? "foi entregue a quem precisava" : i.status === "Reservado" ? "foi escolhido e aguarda retirada" : "entrou no catálogo" }));
  const thumbs = (list, n = 4) => list.slice(0, n).map((i) => `<span class="th">${photo({ ...i, id: "th" + i.id + n })}</span>`).join("");

  return shell("impacto", `
    <section class="head reveal"><div><p class="kicker">Seu impacto</p><h1>O que suas doações fizeram</h1></div>
      <div class="seg2" role="group" aria-label="Período">${[[30, "30 dias"], [90, "3 meses"], [180, "6 meses"]].map(([d, l]) => `<button data-p="${d}" aria-pressed="${days === d}">${l}</button>`).join("")}</div></section>

    <section class="story reveal" style="--i:1">
      <svg class="threads" viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" fill="none" stroke-linecap="round"><path d="M-20 360 C 140 260, 280 420, 440 320 S 700 240, 820 300"/><path d="M-20 60 C 120 0, 260 140, 420 60 S 700 -10, 820 50"/></svg>
      <div class="story__text">
        <h2><span class="story__n" data-count="${helped}">0</span> ${helped === 1 ? "pessoa recebeu" : "pessoas receberam"} algo que era seu ${perLabel}.</h2>
        <p>${total ? `Você registrou ${total} ${total === 1 ? "item" : "itens"} nesse período${delta ? `, ${Math.abs(delta)} a ${delta > 0 ? "mais" : "menos"} que no período anterior` : ""}.` : "Nenhum item registrado nesse período."} ${nDisp ? `${nDisp} ainda ${nDisp === 1 ? "espera" : "esperam"} por alguém.` : ""}</p>
        <dl class="story__facts">
          <div><dt>Tempo até a retirada</dt><dd>${avgWait ? `${avgWait} dias` : "—"}<small>em média</small></dd></div>
          <div><dt>Condição dos itens</dt><dd>${avgCond ? fmtN(avgCond) : "—"}<small>de 5 estrelas</small></dd></div>
          <div><dt>Melhor momento</dt><dd>${best.n ? best.short : "—"}<small>${best.n ? `${best.n} ${best.n === 1 ? "item" : "itens"}` : "sem itens"}</small></dd></div>
        </dl>
      </div>
      <figure class="given" aria-hidden="true">
        <div class="given__grid given__grid--${Math.min(mural.length, 6)}">${mural.slice(0, 6).map((i, n) => `<span class="given__p given__p--${n}" style="--i:${n}">${photo({ ...i, id: "mu" + i.id })}<em>${esc(i.nome)}</em></span>`).join("")}</div>
      </figure>
    </section>

    <div class="dash">
      <section class="panel panel--line reveal" style="--i:2">
        <div class="panel__head"><div><h2>Ritmo das doações</h2><p class="panel__sub">Itens registrados ${perLabel}</p></div></div>
        <div class="lc" style="aspect-ratio:${W}/${H}">
          <svg class="lc__svg" viewBox="0 0 ${W} ${H}" aria-hidden="true">
            <defs>
              <linearGradient id="lcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3b73a" stop-opacity=".42"/><stop offset="1" stop-color="#f3b73a" stop-opacity="0"/></linearGradient>
              <linearGradient id="lcs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2b4a7c"/><stop offset="1" stop-color="#1f365c"/></linearGradient>
            </defs>
            ${[0, 0.25, 0.5, 0.75, 1].map((g) => `<line x1="0" x2="${W}" y1="${Math.round(H - 28 - g * (H - 72))}" y2="${Math.round(H - 28 - g * (H - 72))}" class="lc__grid"/>`).join("")}
            <path class="lc__area" d="${area}" fill="url(#lcg)"/>
            <path class="lc__line" d="${line}" stroke="url(#lcs)"/>
          </svg>
          ${serie.map((s, i) => `<button class="lc__pt ${i === nb - 1 ? "is-last" : ""}" style="left:${(pts[i][0] / W) * 100}%;top:${(pts[i][1] / H) * 100}%" aria-label="${esc(s.label)}: ${s.n} ${s.n === 1 ? "item" : "itens"}"><i></i><em class="lc__val">${s.n}</em><span class="lc__tip"><b>${s.n} ${s.n === 1 ? "item" : "itens"}</b>${esc(s.label)}</span></button>`).join("")}
          <div class="lc__x">${serie.map((s, i) => `<span style="left:${(pts[i][0] / W) * 100}%">${s.short}</span>`).join("")}</div>
        </div>
      </section>

      <section class="panel panel--goal reveal" style="--i:3">
        <div class="panel__head"><div><h2>Meta do mês</h2><p class="panel__sub">Itens registrados nos últimos 30 dias</p></div></div>
        <div class="ring"><svg viewBox="0 0 160 160"><circle cx="80" cy="80" r="${GR}" fill="none" stroke="rgba(14,29,52,.12)" stroke-width="14"/><circle class="ring__v" cx="80" cy="80" r="${GR}" fill="none" stroke="var(--navy)" stroke-width="14" stroke-linecap="round" stroke-dasharray="0 ${GC}" data-len="${GC * pct}" transform="rotate(-90 80 80)"/></svg>
          <div class="ring__mid"><strong>${done}</strong><span>de ${goal}</span></div></div>
        <p class="goal__txt">${done >= goal ? "Meta batida. Quer subir a aposta?" : `Faltam ${goal - done} ${goal - done === 1 ? "item" : "itens"}.`}</p>
        <div class="seg2 seg2--sm" role="group" aria-label="Meta mensal">${[3, 5, 10].map((g) => `<button data-goal="${g}" aria-pressed="${goal === g}">${g} itens</button>`).join("")}</div>
      </section>

      <section class="panel panel--path reveal" style="--i:4">
        <div class="panel__head"><div><h2>Caminho dos itens</h2><p class="panel__sub">Do seu armário até quem precisa</p></div></div>
        <ol class="path">${stops.map((s, n) => `<li class="path__stop" style="--i:${n}"><span class="path__n" data-count="${s.n}">0</span><span class="path__l">${s.l}</span><span class="path__d">${s.d}</span><span class="path__th">${thumbs(s.items, 3)}</span></li>`).join("")}</ol>
      </section>

      <section class="panel panel--cats reveal" style="--i:5">
        <div class="panel__head"><div><h2>O que você mais doa</h2><p class="panel__sub">Clique para ver os itens</p></div></div>
        <ul class="cats">${cats.map(({ k, c, items }) => `<li><a class="cat" href="#/doador/doacoes" data-cat="${k}" style="--c:${c.color}">
          <span class="cat__top"><b>${c.label}</b><span>${items.length} ${items.length === 1 ? "item" : "itens"}</span></span>
          <span class="cat__bar"><i data-w="${(items.length / maxCat) * 100}"></i></span>
          <span class="cat__th">${items.length ? thumbs(items, 4) : `<em>Nenhum ainda</em>`}</span></a></li>`).join("")}</ul>
      </section>

      <section class="panel panel--time reveal" style="--i:6">
        <div class="panel__head"><div><h2>Últimas movimentações</h2></div><a class="link" href="#/doador/doacoes">Ver todas</a></div>
        <ul class="timeline">${events.length ? events.map(({ i, t }) => `<li class="tl" data-id="${i.id}" tabindex="0"><span class="tl__pic">${photo({ ...i, id: "t" + i.id })}</span><span class="tl__txt"><b>${esc(i.nome)}</b>${t}</span><span class="tl__when">${since(i.dias)}</span></li>`).join("") : `<li class="empty"><p>Nada nesse período.</p></li>`}</ul>
      </section>
    </div>`);
}

function perfil() {
  const p = state.profile, pr = state.prefs, ed = state.editProfile;
  const doado = count((i) => i.status === "Doado");
  const vitrine = mine().slice().sort((a, b) => a.dias - b.dias).slice(0, 4);
  const rows = [["email", "E-mail", "envelope-simple"], ["telefone", "Telefone", "phone"], ["bairro", "Bairro", "map-pin"], ["cidade", "Cidade", "map-pin"]];
  const sw = (k, t, d) => `<label class="pref"><span><b>${t}</b><small>${d}</small></span><span class="switch"><input type="checkbox" data-pref="${k}" ${pr[k] ? "checked" : ""}><i></i></span></label>`;
  return shell("perfil", `
    <section class="cover reveal">
      <svg class="threads" viewBox="0 0 800 220" preserveAspectRatio="xMidYMid slice" fill="none" stroke-linecap="round"><path d="M-20 150 C 120 60, 240 220, 400 120 S 700 40, 820 120"/><path d="M-20 190 C 140 110, 260 250, 420 160 S 720 80, 820 160"/><path d="M-20 100 C 100 20, 260 170, 420 80 S 700 0, 820 70"/></svg>
    </section>
    <section class="who reveal" style="--i:1">
      <label class="who__avatar" title="Trocar foto do perfil">
        ${p.foto ? `<img src="${esc(p.foto)}" alt="">` : `<span>${initials(p.nome)}</span>`}<input type="file" id="pfoto" accept="image/*" hidden><span class="who__cam">${ph("camera", 24)}</span>
      </label>
      <div class="who__text"><h1>${esc(p.nome)}</h1><p>${ph("map-pin", 18)}${esc(p.bairro)}, ${esc(p.cidade)} <span class="dot"></span> Doadora desde ${p.desde}</p></div>
      <ul class="who__stats"><li><b>${mine().length}</b>itens doados</li><li><b>${doado}</b>pessoas ajudadas</li></ul>
    </section>
    <div class="pgrid">
      <section class="panel reveal" style="--i:2">
        <div class="panel__head"><div><h2>Seus dados</h2><p class="panel__sub">Só a ONG vê seu e-mail e telefone.</p></div>${ed ? "" : `<button class="btn btn--ghost btn--sm" data-act="edit-profile">${ph("pencil-simple", 18)}Editar</button>`}</div>
        ${ed ? `<form id="pf" class="pform" novalidate><div class="grid2">
          ${[["nome", "Nome completo"], ...rows.map(([k, l]) => [k, l])].map(([k, l]) => `
          <div class="field"><label class="field__label" for="p-${k}">${l}</label><input class="input" id="p-${k}" name="${k}" value="${esc(p[k])}" ${k === "email" ? 'type="email"' : ""} autocomplete="off"><span class="field__line"></span><span class="field__err">${k === "email" ? "Informe um e-mail válido." : "Preencha este campo."}</span></div>`).join("")}
          </div><div class="compose__actions"><button class="btn" type="submit">Salvar alterações</button><button type="button" class="link" data-act="cancel-profile">Cancelar</button></div></form>`
        : `<dl class="info">${rows.map(([k, l, ic]) => `<div class="info__row"><span class="info__ico">${ph(ic, 22)}</span><dt>${l}</dt><dd>${esc(p[k])}</dd></div>`).join("")}</dl>`}
      </section>
      <section class="panel reveal" style="--i:3">
        <div class="panel__head"><div><h2>Notificações</h2><p class="panel__sub">Escolha o que chega até você.</p></div></div>
        ${sw("email", "Quando um item for escolhido", "Aviso por e-mail assim que alguém pedir")}${sw("bairro", "Mostrar meu bairro", "Quem recebe vê de onde veio a doação")}${sw("resumo", "Resumo do mês", "Um e-mail mensal com o seu impacto")}
      </section>
    </div>
    <section class="sect reveal" style="--i:4">
      <div class="sect__head"><h2>Suas últimas doações</h2><a class="link" href="#/doador/doacoes">Ver todas</a></div>
      <div class="gallery gallery--4">${vitrine.map((it, i) => card(it, i)).join("")}</div>
    </section>`);
}

function doar() {
  const draft = { id: "draft", nome: "Seu item", cat: "roupa", tam: "M", cond: 4, status: "Disponível", dias: 0, cor: CATS.roupa.color };
  return shell("doar", `
    <section class="head reveal"><div><p class="kicker">Leva um minuto · vai para ${esc(ong().nome)}</p><h1>O que você quer doar?</h1></div></section>
    <div class="compose">
      <form class="compose__form" id="f" novalidate>
        <section class="fsec reveal" style="--i:1"><div class="fsec__head"><h2>Foto</h2><p>Fotos reais ajudam quem vai escolher a confiar no item.</p></div>
          <label class="drop" id="drop"><input type="file" id="foto" accept="image/*"><span class="drop__in">${ph("camera", 36)}<b>Adicionar foto</b><small>Arraste uma imagem ou clique para escolher</small></span><span class="drop__done"><img alt="" id="fotoPrev"><span><b>Foto adicionada</b><small>Clique para trocar</small></span></span></label></section>
        <section class="fsec reveal" style="--i:2"><div class="fsec__head"><h2>Sobre o item</h2></div>
          <div class="field"><span class="field__label">Tipo</span><div class="seg">${Object.entries(CATS).map(([k, c], n) => `<label><input type="radio" name="cat" value="${k}" ${n === 0 ? "checked" : ""}><span>${ph(c.icon, 30)}${c.label}</span></label>`).join("")}</div></div>
          <div class="form2"><div class="field"><label class="field__label" for="nome">Nome do item</label>
            <input class="input" id="nome" name="nome" maxlength="60" placeholder="Ex.: Jaqueta jeans infantil" autocomplete="off"><span class="field__line"></span>
            <span class="field__err">Dê um nome ao item para a ONG reconhecer.</span></div>
            <div class="field"><span class="field__label">Tamanho</span>${dd("tam", CATS.roupa.sizes.map((s) => ({ v: s, l: s })), "M", "Tamanho")}</div></div>
          <div class="form2 form2--eq"><div class="field"><label class="field__label" for="marca">Marca <span class="opt">(opcional)</span></label><input class="input" id="marca" name="marca" maxlength="40" placeholder="Ex.: Hering" autocomplete="off"><span class="field__line"></span></div>
            <div class="field"><label class="field__label" for="corTxt">Cor <span class="opt">(opcional)</span></label><input class="input" id="corTxt" name="corTxt" maxlength="30" placeholder="Ex.: azul-marinho" autocomplete="off"><span class="field__line"></span></div></div></section>
        <section class="fsec reveal" style="--i:3"><div class="fsec__head"><h2>Estado</h2><p>Seja sincero. É assim que a pessoa sabe o que vai receber.</p></div>
          <div class="field"><span class="field__label">Condição</span>${ratingInput("cond", 4)}</div>
          <div class="field"><label class="field__label" for="desc">Observações <span class="opt">(opcional)</span></label>
          <textarea class="textarea" id="desc" maxlength="200" placeholder="Defeitos, detalhes, como foi usado."></textarea><span class="field__line"></span></div></section>
        <div class="compose__actions reveal" style="--i:4"><button class="btn btn--sun btn--lg" type="submit">Registrar doação</button><a class="link" href="#/doador">Cancelar</a></div>
      </form>
      <aside class="compose__aside reveal" style="--i:2"><p class="kicker">Assim ele aparece no catálogo</p><div id="pv" class="pv">${card(draft, 0, "is-static")}</div>
        <ul class="tips"><li>${ph("check-circle", 24)}<span>Doe só o que você daria a um amigo: limpo e inteiro.</span></li><li>${ph("camera", 24)}<span>Luz natural e fundo liso deixam o item mais fácil de escolher.</span></li><li>${ph("clock", 24)}<span>Depois de registrado, o item fica disponível na hora.</span></li></ul></aside>
    </div>`);
}

/* ---------- Área do beneficiário ---------- */
const PICKUP = { get lugar() { return ong().nome; }, get end() { return ong().end; }, get horario() { return ong().horario; }, get prazo() { return ong().prazo || 5; } };
const SHOE_SIZES = ["18", "20", "22", "24", "26", "28", "30", "32", "34", "36", "38", "40", "42"];
const allItems = () => [...state.items, ...state.others];
const findItem = (id) => allItems().find((x) => String(x.id) === String(id));
const donorOf = (it) => (it.doador ? `${it.doador}, ${it.bairro}` : `${state.profile.nome.split(" ")[0]}, ${state.profile.bairro}`);
const dateIn = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString("pt-BR", { weekday: "short", day: "numeric", month: "short" });
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
{
  const INT = { 1: ["roupa", "calcado"], 2: ["calcado", "outro"], 3: ["roupa", "brinquedo"], 4: ["roupa"], 5: ["roupa", "calcado", "brinquedo"], 6: ["calcado"], 7: ["roupa", "brinquedo"], 8: ["outro"] };
  state.cadastros.forEach((c) => { c.idBenevo = "BNV-B" + (2310 + c.id * 37); c.int = INT[c.id]; });
}
const ativos = () => state.pedidos.filter((p) => p.ativo && !p.quem).map((p) => ({ ...p, it: findItem(p.id) })).filter((p) => p.it && p.it.ong === ong().id);
const retirados = () => state.pedidos.filter((p) => !p.ativo && !p.quem).map((p) => ({ ...p, it: findItem(p.id) })).filter((p) => p.it && p.it.ong === ong().id);
const left = (p) => PICKUP.prazo - p.ha;
function fits(it) {
  return state.bProfile.familia.filter((m) => (it.cat === "roupa" && it.tam === m.roupa) || (it.cat === "calcado" && it.tam === m.calcado)).map((m) => m.nome);
}
const andList = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " e " + a[a.length - 1]);
const disponiveis = () => allItems().filter((i) => i.status === "Disponível" && i.ong === ong().id);

function ocard(it, i = 0, showFit = true) {
  const c = CATS[it.cat], f = showFit ? fits(it) : [];
  return `<article class="gcard ocard reveal" style="--i:${i}" data-id="${it.id}" tabindex="0" role="button" aria-label="Ver ${esc(it.nome)}">
    <div class="gcard__media">${photo(it)}<span class="gcard__see">${ph("eye", 20)}<b>Ver detalhes</b></span></div>
    <div class="gcard__body">${f.length ? `<span class="ocard__fit">Serve para ${esc(andList(f))}</span>` : ""}<h3 class="gcard__name">${esc(it.nome)}</h3>
      <p class="gcard__meta">${c.label} · ${esc(it.tam)} · ${since(it.dias)}</p>${stars(it.cond)}</div>
  </article>`;
}

function bhome() {
  const p = state.bProfile, at = ativos(), disp = disponiveis();
  const novos = disp.slice().sort((a, b) => a.dias - b.dias).slice(0, 4);
  const pick = (m) => {
    const mine = disp.filter((it) => (it.cat === "roupa" && it.tam === m.roupa) || (it.cat === "calcado" && it.tam === m.calcado));
    const toys = disp.filter((it) => it.cat === "brinquedo" && !mine.includes(it)).sort((a, b) => b.cond - a.cond);
    return [...mine, ...toys].slice(0, 4);
  };
  const a = at[0];
  return shell("bhome", `
    <section class="welcome bwelcome reveal">
      <div class="welcome__text">
        <p class="kicker">Olá, ${esc(p.nome.split(" ")[0])}</p>
        <h1>O que a sua família precisa hoje?</h1>
        <form class="bsearch" id="bs" role="search"><span class="bsearch__ico">${ph("magnifying-glass", 22)}</span><input name="q" placeholder="Jaqueta, tênis, brinquedo..." autocomplete="off" aria-label="Buscar no catálogo"><button class="btn" type="submit">Buscar</button></form>
        <div class="quick">${Object.entries(CATS).map(([k, c]) => `<a class="quick__i" href="#/beneficiario/catalogo" data-cat="${k}">${ph(c.icon, 22)}${c.label}<span>${disp.filter((i) => i.cat === k).length}</span></a>`).join("")}</div>
      </div>
      ${a ? `<aside class="pickup">
        <p class="pickup__k">Para retirar</p>
        <button class="pickup__item" data-id="${a.it.id}"><span class="pickup__pic">${photo({ ...a.it, id: "pk" + a.it.id })}</span><span><b>${esc(a.it.nome)}</b><small>${CATS[a.it.cat].label} · ${esc(a.it.tam)}</small></span></button>
        <div class="pickup__code"><span>Código de retirada</span><strong>${a.code}</strong></div>
        <ul class="pickup__info"><li>${ph("calendar-blank", 20)}<span>Até ${dateIn(left(a))} <em>· ${left(a) <= 1 ? "último dia" : `faltam ${left(a)} dias`}</em></span></li><li>${ph("map-pin", 20)}<span>${PICKUP.end}</span></li></ul>
        <a class="link" href="#/beneficiario/pedidos">${at.length > 1 ? `Ver os ${at.length} pedidos` : "Ver pedido"}</a>
      </aside>` : `<div class="given bgiven" aria-hidden="true"><div class="given__grid given__grid--${Math.min(disp.length, 6)}">${disp.slice().sort((a, b) => a.dias - b.dias).slice(0, 6).map((i, n) => `<span class="given__p given__p--${n}" style="--i:${n}">${photo({ ...i, id: "bg" + i.id })}</span>`).join("")}</div></div>`}
    </section>
    ${p.familia.map((m, k) => `
    <section class="sect reveal" style="--i:${k + 1}">
      <div class="sect__head"><div><h2>Para ${esc(m.nome)}</h2><p class="sect__sub">${m.idade} anos · roupa ${esc(m.roupa)} · calçado ${esc(m.calcado)}</p></div><a class="link" href="#/beneficiario/catalogo" data-fam>Ver tudo</a></div>
      <div class="gallery gallery--4">${pick(m).map((it, i) => ocard(it, i, false)).join("") || `<p class="sect__empty">Nada no tamanho agora. Avisamos quando chegar.</p>`}</div>
    </section>`).join("")}
    <section class="sect reveal" style="--i:${p.familia.length + 1}">
      <div class="sect__head"><h2>Chegaram esta semana</h2><a class="link" href="#/beneficiario/catalogo">Ver catálogo</a></div>
      <div class="gallery gallery--4">${novos.map((it, i) => ocard(it, i)).join("")}</div>
    </section>`);
}

function catList() {
  const f = state.bFilter;
  const l = disponiveis().filter((i) => (f.cat === "todas" || i.cat === f.cat) && (f.tm === "todos" || fits(i).length) && i.nome.toLowerCase().includes(f.q.toLowerCase()));
  return l.sort((a, b) => (f.ord === "estado" ? b.cond - a.cond || a.dias - b.dias : a.dias - b.dias));
}
function ogridHtml(list) {
  return list.length
    ? `<div class="gallery">${list.map((it, i) => ocard(it, Math.min(i, 8))).join("")}</div>`
    : `<div class="empty"><h3>Nada com esses filtros</h3><p>Tente outro tipo ou limpe a busca.</p><button class="btn btn--ghost" data-act="clear">Limpar filtros</button></div>`;
}
function catalogo() {
  const f = state.bFilter, disp = disponiveis();
  return shell("catalogo", `
    <section class="head reveal"><div><p class="kicker">${plural(disp.length, "item disponível", "itens disponíveis")} agora</p><h1>Catálogo</h1></div></section>
    <section class="filters filters--wide reveal" style="--i:1">
      <div class="pills" role="group" aria-label="Filtrar por tipo">
        ${[["todas", "Todos"], ...Object.entries(CATS).map(([k, c]) => [k, c.label])].map(([k, l]) => `<button class="pill" data-cat="${k}" aria-pressed="${f.cat === k}">${l}<span>${k === "todas" ? disp.length : disp.filter((i) => i.cat === k).length}</span></button>`).join("")}
      </div>
      <div class="filters__end">
        <label class="searchbox">${ph("magnifying-glass", 20)}<input id="q" type="search" placeholder="Buscar pelo nome" value="${esc(f.q)}" autocomplete="off"></label>
        ${dd("tm", [{ v: "todos", l: "Todos os tamanhos" }, { v: "familia", l: "Do tamanho da família" }], f.tm, "Filtrar por tamanho")}
        ${dd("ord", [{ v: "novos", l: "Mais recentes" }, { v: "estado", l: "Melhor estado" }], f.ord, "Ordenar")}
      </div>
    </section>
    <section id="grid">${ogridHtml(catList())}</section>`);
}

function steps(p) {
  return `<ol class="steps">
    <li class="is-done"><i>${ph("check", 14)}</i><b>Reservado</b><small>${dateIn(-p.ha)}</small></li>
    <li class="is-now"><i></i><b>Retirar na ONG</b><small>até ${dateIn(left(p))}</small></li>
    <li><i></i><b>Retirado</b><small>com o código</small></li>
  </ol>`;
}
function pedidos() {
  const at = ativos(), rt = retirados();
  return shell("pedidos", `
    <section class="head reveal"><div><p class="kicker">${at.length ? plural(at.length, "item para retirar", "itens para retirar") : "Nada para retirar agora"}</p><h1>Meus pedidos</h1></div></section>
    ${at.length ? `<div class="orders">${at.map((p, n) => `
      <article class="order reveal" style="--i:${n + 1}">
        <button class="order__pic" data-id="${p.it.id}" aria-label="Ver ${esc(p.it.nome)}">${photo({ ...p.it, id: "od" + p.it.id })}</button>
        <div class="order__main">
          <p class="order__meta">${CATS[p.it.cat].label} · ${esc(p.it.tam)} · doado por ${esc(donorOf(p.it))}</p>
          <h2>${esc(p.it.nome)}</h2>
          ${steps(p)}
        </div>
        <div class="order__side">
          <span class="order__label">Código de retirada</span>
          <strong class="order__code">${p.code}</strong>
          <p class="order__left ${left(p) <= 1 ? "is-late" : ""}">${left(p) <= 1 ? "Último dia para retirar" : `Faltam ${left(p)} dias`}</p>
          <button class="link link--muted" data-cancel="${p.it.id}">Cancelar reserva</button>
        </div>
      </article>`).join("")}</div>
      <section class="where reveal" style="--i:${at.length + 1}">
        <span class="where__ico">${ph("map-pin", 26)}</span>
        <div><h3>${PICKUP.lugar}</h3><p>${PICKUP.end}</p></div>
        <div><h3>${PICKUP.horario}</h3><p>Leve um documento com foto e o código.</p></div>
      </section>`
    : `<div class="empty reveal" style="--i:1"><h3>Você não tem reservas abertas</h3><p>Quando reservar um item, o código de retirada aparece aqui.</p><a class="btn" href="#/beneficiario/catalogo">Ver catálogo</a></div>`}
    ${rt.length ? `<section class="sect reveal" style="--i:${at.length + 2}">
      <div class="sect__head"><h2>Já estão com vocês</h2><span class="sect__count">${plural(rt.length, "item", "itens")}</span></div>
      <div class="gallery gallery--4">${rt.map((p, i) => `<article class="gcard hcard reveal" style="--i:${i}" data-id="${p.it.id}" tabindex="0" role="button" aria-label="Ver ${esc(p.it.nome)}">
        <div class="gcard__media">${photo({ ...p.it, id: "h" + p.it.id })}</div>
        <div class="gcard__body"><span class="hcard__when">Retirado em ${dateIn(-p.ha)}</span><h3 class="gcard__name">${esc(p.it.nome)}</h3><p class="gcard__meta">${CATS[p.it.cat].label} · ${esc(p.it.tam)}</p></div>
      </article>`).join("")}</div>
    </section>` : ""}`);
}

function dadosPanel(p, ed) {
  const rows = [["email", "E-mail", "envelope-simple"], ["telefone", "Telefone", "phone"], ["bairro", "Bairro", "map-pin"], ["cidade", "Cidade", "map-pin"]];
  return `<section class="panel reveal" style="--i:2">
    <div class="panel__head"><div><h2>Seus dados</h2><p class="panel__sub">Só a ONG vê seu e-mail e telefone.</p></div>${ed ? "" : `<button class="btn btn--ghost btn--sm" data-act="edit-profile">${ph("pencil-simple", 18)}Editar</button>`}</div>
    ${ed ? `<form id="pf" class="pform" novalidate><div class="grid2">
      ${[["nome", "Nome completo"], ...rows].map(([k, l]) => `
      <div class="field"><label class="field__label" for="p-${k}">${l}</label><input class="input" id="p-${k}" name="${k}" value="${esc(p[k])}" ${k === "email" ? 'type="email"' : ""} autocomplete="off"><span class="field__line"></span><span class="field__err">${k === "email" ? "Informe um e-mail válido." : "Preencha este campo."}</span></div>`).join("")}
      </div><div class="compose__actions"><button class="btn" type="submit">Salvar alterações</button><button type="button" class="link" data-act="cancel-profile">Cancelar</button></div></form>`
    : `<dl class="info">${rows.map(([k, l, ic]) => `<div class="info__row"><span class="info__ico">${ph(ic, 22)}</span><dt>${l}</dt><dd>${esc(p[k])}</dd></div>`).join("")}</dl>`}
  </section>`;
}
const sw = (k, t, d, on) => `<label class="pref"><span><b>${t}</b><small>${d}</small></span><span class="switch"><input type="checkbox" data-pref="${k}" ${on ? "checked" : ""}><i></i></span></label>`;
function bperfil() {
  const p = state.bProfile, pr = state.bPrefs;
  return shell("perfil", `
    <section class="cover reveal">
      <svg class="threads" viewBox="0 0 800 220" preserveAspectRatio="xMidYMid slice" fill="none" stroke-linecap="round"><path d="M-20 150 C 120 60, 240 220, 400 120 S 700 40, 820 120"/><path d="M-20 190 C 140 110, 260 250, 420 160 S 720 80, 820 160"/><path d="M-20 100 C 100 20, 260 170, 420 80 S 700 0, 820 70"/></svg>
    </section>
    <section class="who reveal" style="--i:1">
      <label class="who__avatar" title="Trocar foto do perfil">
        ${p.foto ? `<img src="${esc(p.foto)}" alt="">` : `<span>${initials(p.nome)}</span>`}<input type="file" id="pfoto" accept="image/*" hidden><span class="who__cam">${ph("camera", 24)}</span>
      </label>
      <div class="who__text"><h1>${esc(p.nome)}</h1><p>${ph("map-pin", 18)}${esc(p.bairro)}, ${esc(p.cidade)} <span class="dot"></span> ${ph("shield-check", 18)}Cadastro aprovado pela ${esc(ong().nome)} em ${p.desde}</p></div>
      <ul class="who__stats"><li><b>${retirados().length}</b>itens recebidos</li><li><b>${ativos().length}</b>para retirar</li></ul>
    </section>
    <div class="pgrid">
      <div class="pcol">
      ${dadosPanel(p, state.editProfile)}
      <section class="panel reveal" style="--i:4">
        <div class="panel__head"><div><h2>Notificações</h2><p class="panel__sub">Escolha o que chega até você.</p></div></div>
        ${sw("tamanho", "Chegou algo do tamanho", "Aviso quando entrar um item que serve na família", pr.tamanho)}${sw("prazo", "Lembrete de retirada", "Um dia antes do prazo acabar", pr.prazo)}
      </section>
      </div>
      <div class="pcol">
      <section class="panel reveal" style="--i:3">
        <div class="panel__head"><div><h2>Sua família</h2><p class="panel__sub">Os tamanhos separam o que serve em vocês.</p></div><button class="btn btn--ghost btn--sm" data-act="fam-add">${ph("plus", 18)}Adicionar</button></div>
        <ul class="fam">${p.familia.map((m, i) => `<li class="fam__row"><span class="fam__av">${initials(m.nome)}</span><span class="fam__txt"><b>${esc(m.nome)}</b><small>${m.idade} anos · roupa ${esc(m.roupa)} · calçado ${esc(m.calcado)}</small></span>
          <button class="icon-btn" data-fam-edit="${i}" aria-label="Editar ${esc(m.nome)}">${ph("pencil-simple", 20)}</button><button class="icon-btn" data-fam-del="${i}" aria-label="Remover ${esc(m.nome)}">${ph("trash", 20)}</button></li>`).join("") || `<li class="fam__empty">Adicione quem mora com você para ver o que serve em cada um.</li>`}</ul>
      </section>
      <section class="panel reveal" style="--i:5">
        <div class="panel__head"><div><h2>Onde retirar</h2><p class="panel__sub">Os itens ficam na sede de ${esc(ong().nome)}.</p></div></div>
        <dl class="info"><div class="info__row"><span class="info__ico">${ph("map-pin", 22)}</span><dt>Endereço</dt><dd>${PICKUP.end}</dd></div><div class="info__row"><span class="info__ico">${ph("clock", 22)}</span><dt>Horário</dt><dd>${PICKUP.horario}</dd></div><div class="info__row"><span class="info__ico">${ph("calendar-blank", 22)}</span><dt>Prazo</dt><dd>${PICKUP.prazo} dias depois da reserva</dd></div></dl>
      </section>
      </div>
    </div>`);
}

function famForm(m, i) {
  const isNew = i == null;
  m = m || { nome: "", idade: "", roupa: "M", calcado: "32" };
  modal(`<form class="confirm famform" novalidate>
    <button type="button" class="x" data-close aria-label="Fechar">${ph("x", 22)}</button>
    <h2>${isNew ? "Adicionar pessoa" : "Editar " + esc(m.nome)}</h2>
    <div class="form2"><div class="field"><label class="field__label" for="fn">Nome</label><input class="input" id="fn" name="nome" value="${esc(m.nome)}" maxlength="30" autocomplete="off"><span class="field__line"></span><span class="field__err">Informe o nome.</span></div>
      <div class="field"><label class="field__label" for="fi">Idade</label><input class="input" id="fi" name="idade" type="number" min="0" max="110" value="${esc(m.idade)}"><span class="field__line"></span><span class="field__err">Informe a idade.</span></div></div>
    <div class="form2 form2--eq"><div class="field"><span class="field__label">Roupa</span>${dd("roupa", CATS.roupa.sizes.map((s) => ({ v: s, l: s })), m.roupa, "Tamanho de roupa")}</div>
      <div class="field"><span class="field__label">Calçado</span>${dd("calcado", SHOE_SIZES.map((s) => ({ v: s, l: s })), m.calcado, "Tamanho de calçado")}</div></div>
    <div class="detail__actions"><button type="button" class="btn btn--ghost" data-close>Cancelar</button><button class="btn" type="submit">${isNew ? "Adicionar" : "Salvar"}</button></div>
  </form>`, (el, close) => {
    const f = $("form", el); bindDD(el);
    f.addEventListener("input", (e) => e.target.closest(".field")?.classList.remove("is-invalid"));
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const nome = f.nome.value.trim(), idade = f.idade.value.trim();
      f.nome.closest(".field").classList.toggle("is-invalid", !nome);
      f.idade.closest(".field").classList.toggle("is-invalid", !idade);
      if (!nome || !idade) return;
      const v = { nome, idade: +idade, roupa: f.roupa.value, calcado: f.calcado.value };
      if (isNew) state.bProfile.familia.push(v); else state.bProfile.familia[i] = v;
      close(); toast(isNew ? `${nome} foi adicionado à família.` : "Alterações salvas."); render();
    });
  });
}

/* Detalhe do item no catálogo, com reserva em três passos */
function openOffer(id) {
  const it = findItem(id); if (!it) return;
  const c = CATS[it.cat], f = fits(it);
  const mine = state.pedidos.find((p) => String(p.id) === String(it.id) && !p.quem);
  const action = () => it.status === "Disponível"
    ? `<button class="btn btn--lg" data-act="reserve">Reservar este item</button>`
    : mine?.ativo ? `<p class="detail__note">${ph("check-circle", 20)}Reservado por você. Código ${mine.code}.</p>`
    : mine ? `<p class="detail__note">${ph("check-circle", 20)}Este item já está com vocês.</p>`
    : `<p class="detail__note">Outra pessoa reservou este item.</p>`;
  const flow = (n) => `<ol class="flow">${["Item", "Retirada", "Código"].map((t, i) => `<li class="${i < n ? "is-done" : i === n ? "is-now" : ""}">${t}</li>`).join("")}</ol>`;
  const info = () => `${flow(0)}
    ${f.length ? `<span class="ocard__fit">Serve para ${esc(andList(f))}</span>` : ""}
    <h2>${esc(it.nome)}</h2>
    <dl class="facts">
      <div><dt>Tipo</dt><dd>${c.label}</dd></div><div><dt>Tamanho</dt><dd>${esc(it.tam)}</dd></div>
      <div><dt>Condição</dt><dd>${stars(it.cond)} <small>${CONDICOES[it.cond - 1]}</small></dd></div><div><dt>Doado por</dt><dd>${esc(donorOf(it))}</dd></div>${it.marca ? `<div><dt>Marca</dt><dd>${esc(it.marca)}</dd></div>` : ""}${it.corTxt ? `<div><dt>Cor</dt><dd>${esc(it.corTxt)}</dd></div>` : ""}
    </dl>
    ${it.desc ? `<p class="detail__desc">${esc(it.desc)}</p>` : ""}
    <div class="detail__actions">${action()}</div>`;
  const how = () => `${flow(1)}
    <p class="kicker">Antes de confirmar</p>
    <h2>Você retira na ONG</h2>
    <ul class="howto">
      <li>${ph("map-pin", 24)}<span><b>${PICKUP.lugar}</b>${PICKUP.end}</span></li>
      <li>${ph("clock", 24)}<span><b>${PICKUP.horario}</b>Leve um documento com foto.</span></li>
      <li>${ph("calendar-blank", 24)}<span><b>Até ${dateIn(PICKUP.prazo)}</b>Depois disso, o item volta para o catálogo.</span></li>
    </ul>
    <div class="detail__actions"><button class="btn btn--ghost" data-act="back">Voltar</button><button class="btn btn--lg" data-act="confirm">Confirmar reserva</button></div>`;
  const done = (code) => `${flow(2)}
    <div class="done"><span class="done__check">${ph("check", 32)}</span><h2>Reservado</h2><p>Mostre este código na retirada.</p>
      <strong class="order__code order__code--lg">${code}</strong>
      <p class="done__when">${ph("calendar-blank", 18)}Retire até ${dateIn(PICKUP.prazo)}</p></div>
    <div class="detail__actions"><button class="btn btn--ghost" data-close>Continuar olhando</button><a class="btn" href="#/beneficiario/pedidos" data-close>Ver meus pedidos</a></div>`;
  modal(`<div class="detail"><div class="detail__media">${photo(it)}</div><div class="detail__body" id="ob">${info()}</div></div>`, (el) => {
    const body = $("#ob", el);
    const swap = (html, bind) => {
      body.classList.add("is-swapping");
      setTimeout(() => { body.innerHTML = html; body.classList.remove("is-swapping"); bind?.(); body.setAttribute("tabindex", "-1"); body.focus({ preventScroll: true }); }, reduce ? 0 : 180);
    };
    const bindInfo = () => $('[data-act="reserve"]', body)?.addEventListener("click", () => swap(how(), bindHow));
    const bindHow = () => {
      $('[data-act="back"]', body).addEventListener("click", () => swap(info(), bindInfo));
      $('[data-act="confirm"]', body).addEventListener("click", () => {
        if (it.status !== "Disponível") { toast("Este item acabou de ser reservado por outra pessoa."); return; }
        const code = "BNV-" + String(1000 + Math.floor(Math.random() * 9000));
        it.status = "Reservado";
        state.pedidos.unshift({ id: it.id, code, ha: 0, ativo: true });
        swap(done(code));
        render();
      });
    };
    bindInfo();
  }, { full: true });
}
function confirmCancel(it) {
  modal(`<div class="confirm"><h2>Cancelar a reserva de “${esc(it.nome)}”?</h2><p>O item volta para o catálogo e outra família pode reservá-lo.</p>
    <div class="detail__actions"><button class="btn btn--ghost" data-close>Manter reserva</button><button class="btn btn--danger" data-act="ok">Cancelar reserva</button></div></div>`, (el, close) => {
    $('[data-act="ok"]', el).addEventListener("click", () => {
      it.status = "Disponível";
      state.pedidos = state.pedidos.filter((p) => String(p.id) !== String(it.id));
      close(); toast("Reserva cancelada."); render();
    });
  });
}

/* ---------- Mapa (MapLibre, limitado à Região Metropolitana do Recife) ---------- */
const RMR = { n: -7.72, s: -8.42, w: -35.24, e: -34.80 };
const BAIRRO_LL = { "Boa Viagem": [-8.1195, -34.9015], "Ibura": [-8.1235, -34.9375] };
const RECIFE_LL = [-8.0750, -34.9050];
const rad = (d) => (d * Math.PI) / 180;
const inRMR = (ll) => ll[0] <= RMR.n && ll[0] >= RMR.s && ll[1] >= RMR.w && ll[1] <= RMR.e;
function distKm(a, b) {
  const dLat = rad(b[0] - a[0]), dLng = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
const fmtKm = (v) => (v < 10 ? v.toFixed(1) : String(Math.round(v))).replace(".", ",") + " km";
/* Mapa vetorial (MapLibre GL JS + OpenFreeMap), limitado à Região Metropolitana do Recife.
   A interface (add, flyTo, fit, set, zoomAnim, zoom, size, draw) segue a do motor anterior;
   o zoom continua na escala antiga (MapLibre = antigo - 1). */
const MAP_STYLE = "https://tiles.openfreemap.org/styles/positron";
const MAP_INK = { land: "#edf0f5", res: "#e6eaf1", water: "#b7cfee", park: "#d9e7d8", edge: "#d6dce8", road: "#ffffff", major: "#f8ead2", majorEdge: "#e4d3b5", bld: "#e1e6ef", bldLine: "#d3dae6", bld3d: "#e8dcc9", rail: "#c9d0de", text: "#34496e", water_t: "#5a82b8" };
let LIVE_MAP = null;

/* repinta o estilo minimalista do OpenFreeMap com a paleta da Benevo e acrescenta prédios em 3D */
function paintBase(map) {
  const K = MAP_INK, style = map.getStyle();
  for (const l of style.layers) {
    const id = l.id, sl = l["source-layer"] || "";
    const P = (k, v) => { try { map.setPaintProperty(id, k, v); } catch { /* camada sem essa propriedade */ } };
    const hide = () => map.setLayoutProperty(id, "visibility", "none");
    if (l.type === "symbol") {
      if (/airport|shield/.test(id)) { hide(); continue; }
      const wat = sl === "water_name" || sl === "waterway";
      P("text-color", wat ? K.water_t : K.text); P("text-halo-color", "rgba(255,255,255,.92)"); P("text-halo-width", 1.4);
      continue;
    }
    if (id === "background") P("background-color", K.land);
    else if (/^boundary|landcover_(ice|glacier)/.test(id)) hide();
    else if (id === "water") P("fill-color", K.water);
    else if (sl === "waterway" && l.type === "line") P("line-color", K.water);
    else if (id === "park" || id === "landcover_wood") P("fill-color", K.park);
    else if (id === "landuse_residential") P("fill-color", K.res);
    else if (/^aeroway/.test(id)) { if (l.type === "fill") P("fill-color", K.res); else P("line-color", K.edge); }
    else if (id === "building") { P("fill-color", K.bld); P("fill-outline-color", K.bldLine); }
    else if (sl === "transportation" && l.type === "line") {
      const major = /major|motorway/.test(id);
      if (/rail|transit|service/.test(id)) P("line-color", /dash/.test(id) ? K.land : K.rail);
      else if (/casing/.test(id)) P("line-color", major ? K.majorEdge : K.edge);
      else P("line-color", major ? K.major : K.road);
    }
  }
}

function makeMap(el, opt = {}) {
  el.classList.add("mapk");
  el.insertAdjacentHTML("afterbegin", `<div class="mapk__gl" aria-hidden="true"></div>`);
  const gl = $(".mapk__gl", el), marks = [];
  try { LIVE_MAP?.remove(); } catch { /* instância anterior já destruída */ }
  const lib = window.maplibregl;
  const none = { el, map: null, add: ({ ll }) => ({ el: document.createElement("div"), ll, move() {} }), draw() {}, flyTo() {}, fit() {}, zoomAnim() {}, route() {}, set() {}, zoom: 12, size: [el.clientWidth, el.clientHeight], pitch: 0 };
  let map;
  try {
    if (!lib) throw new Error("maplibre ausente");
    map = new lib.Map({
      container: gl, style: MAP_STYLE, center: [RECIFE_LL[1], RECIFE_LL[0]], zoom: 11, minZoom: 8.6, maxZoom: 18.4, maxPitch: 0,
      maxBounds: [[RMR.w, RMR.s], [RMR.e, RMR.n]], attributionControl: false, fadeDuration: 160, dragRotate: false, pitchWithRotate: false,
    });
  } catch {
    el.insertAdjacentHTML("beforeend", `<p class="mapk__fail">O mapa não carregou. Confira sua conexão e recarregue a página.</p>`);
    return none;
  }
  LIVE_MAP = map;
  map.touchZoomRotate.enable({ around: "center" }); map.touchZoomRotate.disableRotation(); map.keyboard.disableRotation();
  let routePending = null, styled = false;
  const showSoon = setTimeout(() => el.classList.add("is-ready"), 4000);
  map.on("style.load", () => {
    paintBase(map);
    map.addSource("route", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    map.addLayer({ id: "route-line", type: "line", source: "route", layout: { "line-cap": "round" }, paint: { "line-color": "#1f365c", "line-width": 2.5, "line-opacity": 0.55, "line-dasharray": [1.2, 2.2] } });
    styled = true;
    if (routePending) api.route(...routePending);
  });
  map.once("load", () => { clearTimeout(showSoon); el.classList.add("is-ready"); });

  /* rótulos dos pinos: esconde os que batem com outros pinos ou rótulos */
  const hit = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
  let rafD = 0;
  const declutter = () => {
    const W = gl.clientWidth, H = gl.clientHeight;
    const vis = marks.filter((m) => !m.el.classList.contains("is-hidden"));
    vis.forEach((m) => { const p = map.project([m.ll[1], m.ll[0]]); m.x = p.x; m.y = p.y; });
    const dots = vis.map((m) => [m.x - 20, m.y - 52, 40, 52]);
    const placed = [];
    vis.slice().sort((a, b) => (b.prio?.() || 0) - (a.prio?.() || 0)).forEach((m) => {
      const t = $(".pin__t", m.el); if (!t) return;
      if (!m.tw) { t.classList.remove("is-off"); m.tw = t.offsetWidth || 110; }
      const r = [m.x + 24, m.y - 42, m.tw + 6, 28];
      const ok = r[0] + r[2] < W - 64 && r[1] > 0 && r[1] + r[3] < H && !placed.some((p) => hit(p, r)) && !dots.some((d) => hit(d, r));
      t.classList.toggle("is-off", !ok);
      if (ok) placed.push(r);
    });
  };
  const queueD = () => { cancelAnimationFrame(rafD); rafD = requestAnimationFrame(declutter); };
  map.on("move", queueD); map.on("resize", () => { marks.forEach((m) => (m.tw = 0)); queueD(); });

  const mx = (g) => (g + 180) / 360, my = (a) => (1 - Math.log(Math.tan(rad(a)) + 1 / Math.cos(rad(a))) / Math.PI) / 2;
  const fitMinZoom = () => {
    const W = gl.clientWidth, H = gl.clientHeight; if (!W || !H) return;
    const bw = mx(RMR.e) - mx(RMR.w), bh = my(RMR.s) - my(RMR.n);
    map.setMinZoom(Math.max(7, Math.log2(Math.max(W / (512 * bw), H / (512 * bh)))));
  };
  fitMinZoom(); map.on("resize", fitMinZoom);
  const dur = (ms) => (reduce ? 0 : ms);
  const ll2 = (ll) => [ll[1], ll[0]];
  const api = {
    el, map,
    add({ ll, html, cls = "", prio }) {
      const d = document.createElement("div");
      d.className = "pin " + cls; d.innerHTML = html;
      const mk = new lib.Marker({ element: d, anchor: "center" }).setLngLat(ll2(ll)).addTo(map);
      const m = { el: d, ll, prio, x: 0, y: 0, tw: 0, move(p) { m.ll = p; mk.setLngLat(ll2(p)); queueD(); } };
      marks.push(m); queueD(); return m;
    },
    draw: queueD,
    flyTo(ll, z = api.zoom, offY = 0, extra = {}) {
      map.flyTo({ center: ll2(ll), zoom: z - 1, offset: [0, -offY], duration: dur(1300), curve: 1.35, essential: true, ...extra });
    },
    fit(lls, anim = true, offY = 0) {
      const b = new lib.LngLatBounds();
      lls.forEach((p) => b.extend(ll2(p)));
      map.fitBounds(b, { padding: { top: 80, left: 80, right: 80, bottom: 80 + Math.abs(offY) }, maxZoom: 13.6, duration: anim ? dur(1000) : 0, pitch: 0, bearing: 0, essential: true });
    },
    zoomAnim(z) { map.zoomTo(z - 1, { duration: dur(380) }); },
    set(c, z) { map.jumpTo({ center: ll2(c), zoom: z - 1 }); },
    route(a, b) {
      if (!styled) { routePending = [a, b]; return; }
      map.getSource("route")?.setData({ type: "FeatureCollection", features: a && b ? [{ type: "Feature", geometry: { type: "LineString", coordinates: [ll2(a), ll2(b)] }, properties: {} }] : [] });
    },
    get zoom() { return map.getZoom() + 1; },
    get size() { return [gl.clientWidth, gl.clientHeight]; },
  };
  if (opt.onTap) map.on("click", (e) => { if (e.originalEvent.target.closest?.(".pin")) return; opt.onTap([e.lngLat.lat, e.lngLat.lng]); });
  return api;
}
/* ---------- ONGs no mapa ---------- */
const PIN_SVG = `<svg viewBox="0 0 40 52" width="40" height="52" aria-hidden="true"><path class="pin__shape" d="M20 50 C12 41 4 31 4 20 A16 16 0 0 1 36 20 C36 31 28 41 20 50 Z"/><path class="pin__heart" transform="translate(10.5 10.5) scale(.8)" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;

const origin = () => {
  const p = me(), ll = BAIRRO_LL[p.bairro];
  return state.loc || { ll: ll || RECIFE_LL, label: ll ? "Perto de " + p.bairro : "Recife" };
};
const ongStock = (o) => allItems().filter((i) => i.ong === o.id && i.status === "Disponível");
function ongsView() {
  const org = origin();
  return ONGS.map((o) => ({ o, d: distKm(org.ll, [o.lat, o.lng]), n: ongStock(o).length }));
}
function ongRows(rows, sel) {
  const near = ongsView().sort((a, b) => a.d - b.d)[0]?.o.id;
  return rows.length ? rows.map(({ o, d, n }, i) => `<li class="reveal" style="--i:${Math.min(i, 8)}"><button class="orow ${o.id === sel ? "is-sel" : ""}" type="button" data-oid="${o.id}" aria-pressed="${o.id === sel}">
    <span class="orow__ico">${ph("buildings", 22)}</span>
    <span class="orow__main"><b>${esc(o.nome)}</b><small>${esc(o.bairro)}, Recife</small>
      <span class="orow__meta"><em>${fmtKm(d)}</em>${n ? plural(n, "item disponível", "itens disponíveis") : "sem itens agora"}</span></span>
    ${o.id === ong().id ? `<span class="orow__cur" aria-label="Sua ONG">${ph("check", 20)}</span>` : o.id === near ? `<span class="orow__tag orow__tag--near">Mais perto</span>` : ""}
  </button></li>`).join("") : `<li class="orow__empty">Nenhuma ONG encontrada.</li>`;
}
function ongs() {
  const org = origin(), f = state.oMap, cur = ongsView().find((x) => x.o.id === ong().id);
  return shell("ongs", `
    <section class="head head--compact reveal"><div><p class="kicker">${plural(ONGS.length, "ONG", "ONGs")} na Região Metropolitana do Recife</p><h1>ONGs perto de você</h1></div>
      <div class="head__side"><span class="head__origin">${ph("map-pin", 18)}${esc(org.label)}</span><button class="btn btn--ghost btn--sm" type="button" data-act="locate">Usar minha localização</button></div></section>
    <section class="mapx reveal" style="--i:1">
      <aside class="mapx__list">
        <button class="mycur" type="button" aria-label="Ver ${esc(cur.o.nome)} no mapa">
          <span class="mycur__k">Sua ONG</span>
          <b>${esc(cur.o.nome)}</b>
          <span class="mycur__s">${esc(cur.o.bairro)} · ${fmtKm(cur.d)} de você</span>
          <span class="mycur__go">Ver no mapa</span>
        </button>
        <label class="searchbox mapx__search">${ph("magnifying-glass", 20)}<input id="oq" type="search" placeholder="Buscar ONG ou bairro" value="${esc(f.q)}" autocomplete="off"></label>
        <div class="pills" role="group" aria-label="Ordenar e filtrar">
          <button class="pill" type="button" data-sort="perto" aria-pressed="${f.sort === "perto"}">Mais perto</button>
          <button class="pill" type="button" data-sort="itens" aria-pressed="${f.sort === "itens"}">Mais itens</button>
          <button class="pill" type="button" data-only aria-pressed="${f.stock}">Só com itens</button>
        </div>
        <ul id="olist" class="olist"></ul>
      </aside>
      <div class="map" id="map" tabindex="0" aria-label="Mapa das ONGs. Arraste para mover, use a rodinha ou os botões para aproximar.">
        <div class="mapk__ui map__tools"><button type="button" data-fit>Ver todas</button><button type="button" data-me>Perto de mim</button></div>
        <div class="mapk__ui map__zoom"><button type="button" data-zoom="1" aria-label="Aproximar">${ph("plus", 22)}</button><button type="button" data-zoom="-1" aria-label="Afastar">${ph("minus", 22)}</button></div>
        <div class="map__card" id="mcard" aria-live="polite"></div>
        <span class="map__attr"><a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> · dados <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></span>
      </div>
    </section>`);
}
function mountOngs() {
  const mapEl = $("#map"), list = $("#olist"), card = $("#mcard"), f = state.oMap, org = origin();
  let sel = ONGS.some((o) => o.id === state.mapSel) ? state.mapSel : null;
  const M = makeMap(mapEl);
  /* no computador o cartão do mapa ocupa exatamente o que sobra da janela, sem rolar a página */
  const box = $(".mapx"), fitH = () => {
    if (!box.isConnected) { removeEventListener("resize", fitH); return; }
    if (innerWidth <= 860) { box.style.height = ""; return; }
    const t = box.getBoundingClientRect().top + scrollY;
    box.style.height = Math.max(420, innerHeight - t - 28) + "px";
  };
  addEventListener("resize", fitH); fitH(); document.fonts?.ready.then(fitH); requestAnimationFrame(fitH);
  const offY = () => (sel ? Math.min(150, M.size[1] * 0.2) : 0);
  const pins = new Map();
  ONGS.forEach((o) => pins.set(o.id, M.add({
    ll: [o.lat, o.lng],
    html: `<button type="button" class="pin__b" data-oid="${o.id}" aria-label="${esc(o.nome)}">${PIN_SVG}</button><span class="pin__t">${esc(o.nome)}</span>`,
    prio: () => (o.id === sel ? 4 : o.id === ong().id ? 3 : ongStock(o).length ? 1 : 0),
  })));
  const meIn = inRMR(org.ll);
  if (meIn) M.add({ ll: org.ll, cls: "pin--me", html: `<span class="pin__me"></span><span class="pin__t">Você</span>`, prio: () => 2 });
  const allLL = () => [...ONGS.filter((o) => !pins.get(o.id).el.classList.contains("is-hidden")).map((o) => [o.lat, o.lng]), ...(meIn ? [org.ll] : [])];
  const rows = () => ongsView()
    .filter(({ o, n }) => (o.nome + " " + o.bairro).toLowerCase().includes(f.q.trim().toLowerCase()) && (!f.stock || n > 0))
    .sort((a, b) => (f.sort === "itens" ? b.n - a.n || a.d - b.d : a.d - b.d));
  const paintCard = () => {
    const r = ongsView().find((x) => x.o.id === sel);
    card.classList.toggle("is-open", !!r);
    if (!r) return;
    const { o, d } = r, items = ongStock(o), cur = o.id === ong().id;
    card.innerHTML = `<button class="x map__cardx" type="button" data-unsel aria-label="Fechar">${ph("x", 20)}</button>
      <p class="map__card-k">${esc(o.bairro)} · ${fmtKm(d)} de você</p>
      <h3>${esc(o.nome)}</h3>
      <dl class="map__dl"><div><dt>Endereço</dt><dd>${esc(o.end)}</dd></div><div><dt>Funciona</dt><dd>${esc(o.horario)}</dd></div></dl>
      ${items.length ? `<div class="map__stock"><span>${plural(items.length, "item disponível", "itens disponíveis")}</span><div class="map__thumbs">${items.slice(0, 5).map((i) => `<span class="map__thumb">${photo(i)}</span>`).join("")}</div></div>` : `<p class="map__none">Sem itens disponíveis agora.</p>`}
      <div class="map__acts"><button class="btn btn--sm" type="button" data-choose="${o.id}" ${cur ? "disabled" : ""}>${cur ? "Esta é a sua ONG" : "Escolher esta ONG"}</button>
      <a class="btn btn--ghost btn--sm" href="https://www.google.com/maps/dir/?api=1&destination=${o.lat},${o.lng}" target="_blank" rel="noopener">Como chegar</a></div>`;
    $("[data-choose]", card)?.addEventListener("click", () => pickOng(o.id));
    $("[data-unsel]", card).addEventListener("click", () => select(null));
  };
  const paintList = () => {
    const r = rows(), ids = new Set(r.map((x) => x.o.id));
    list.innerHTML = ongRows(r, sel);
    ONGS.forEach((o) => {
      const p = pins.get(o.id).el;
      p.classList.toggle("is-hidden", !ids.has(o.id));
      p.classList.toggle("is-sel", o.id === sel);
      p.classList.toggle("is-cur", o.id === ong().id);
      p.classList.toggle("has-n", ongStock(o).length > 0);
      p.style.zIndex = o.id === sel ? 5 : 1;
    });
    M.draw();
  };
  const select = (id, scroll) => {
    sel = id; state.mapSel = id;
    paintList(); paintCard();
    if (!id) { M.route(null); return; }
    const o = ONGS.find((x) => x.id === id);
    M.flyTo([o.lat, o.lng], 15, offY());
    M.route(meIn ? org.ll : null, [o.lat, o.lng]);
    if (scroll && mobileMQ.matches) mapEl.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  };
  list.addEventListener("click", (e) => { const b = e.target.closest("[data-oid]"); if (b) select(b.dataset.oid, true); });
  mapEl.addEventListener("click", (e) => { const b = e.target.closest(".pin__b"); if (b) select(b.dataset.oid); });
  $(".mycur").addEventListener("click", () => select(ong().id, true));
  $("#oq").addEventListener("input", (e) => { f.q = e.target.value; paintList(); });
  $$("[data-sort]").forEach((b) => b.addEventListener("click", () => { f.sort = b.dataset.sort; $$("[data-sort]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); paintList(); }));
  $("[data-only]").addEventListener("click", (e) => { f.stock = !f.stock; e.currentTarget.setAttribute("aria-pressed", String(f.stock)); paintList(); });
  $$("[data-zoom]").forEach((b) => b.addEventListener("click", () => M.zoomAnim(Math.round(M.zoom) + +b.dataset.zoom)));
  $("[data-fit]").addEventListener("click", () => { select(null); M.fit(allLL()); });
  $("[data-me]").addEventListener("click", () => M.flyTo(org.ll, 14.6));
  $('[data-act="locate"]').addEventListener("click", () => {
    if (!navigator.geolocation) { toast("Seu navegador não permite localização."); return; }
    navigator.geolocation.getCurrentPosition((p) => {
      const ll = [p.coords.latitude, p.coords.longitude];
      if (!inRMR(ll)) { toast("Sua localização está fora da Região Metropolitana do Recife."); return; }
      state.loc = { ll, label: "Sua localização" }; render();
    }, () => toast("Não deu para usar sua localização. Libere a permissão no navegador."), { timeout: 8000 });
  });
  paintList(); paintCard();
  if (sel) { const o = ONGS.find((x) => x.id === sel); M.set([o.lat, o.lng], 14); M.flyTo([o.lat, o.lng], 15, offY()); M.route(meIn ? org.ll : null, [o.lat, o.lng]); }
  else M.fit(allLL(), false);
}

/* ---------- Painel da ONG ---------- */
const SERIES = { in: "#3d68b0", out: "#c4893a" };
const DAY = 864e5;
const dateAgo = (d, o = { day: "numeric", month: "short" }) => new Date(Date.now() - d * DAY).toLocaleDateString("pt-BR", o).replace(".", "");
const whoOf = (p) => p.quem || state.bProfile.nome;
const when = (d) => (d < 1 ? "hoje" : d === 1 ? "ontem" : `há ${d} dias`);
const cadById = (id) => state.cadastros.find((c) => c.id === +id);
const pendCount = () => state.cadastros.filter((c) => c.status === "Pendente").length;
const stockItems = () => allItems().filter((i) => i.ong === ong().id);
const reservasOng = () => state.pedidos.filter((p) => p.ativo).map((p) => ({ ...p, it: findItem(p.id) })).filter((p) => p.it && p.it.ong === ong().id).sort((a, b) => b.ha - a.ha);
const leftOf = (r) => PICKUP.prazo - r.ha;
const leftTxt = (r) => { const l = leftOf(r); return l <= 0 ? "Vence hoje" : l === 1 ? "Vence amanhã" : `Faltam ${l} dias`; };
const donorName = (it) => it.doador ? (it.doadorNome || it.doador) : state.profile.nome;
const fmt1 = (n) => n.toFixed(1).replace(".", ",");
const logAct = (txt, icon = "check") => state.oLog.unshift({ ong: ong().id, t: Date.now(), txt, icon });

/* Histórico arquivado de cada ONG: peças já entregues (dados de exemplo, gerados de forma fixa) */
function seeded(str) {
  let h = 2166136261; for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}
const ARCH_NAMES = { roupa: ["Camiseta infantil", "Calça jeans", "Moletom", "Vestido", "Bermuda", "Casaco", "Blusa de frio", "Pijama", "Saia rodada"], calcado: ["Tênis", "Sandália", "Chinelo", "Sapatilha", "Bota", "Sapato social"], brinquedo: ["Boneca de pano", "Carrinho", "Quebra-cabeça", "Jogo da memória", "Bola", "Livro infantil", "Blocos de montar"], outro: ["Mochila", "Estojo", "Lancheira", "Cobertor", "Toalha de banho"] };
const ARCH_DONORS = [["Júlia Rocha", "Graças"], ["Marcos Lima", "Casa Forte"], ["Renata Dias", "Espinheiro"], ["Helena Costa", "Derby"], ["Tiago Melo", "Pina"], ["Paulo Freitas", "Torre"], ["Beatriz Nunes", "Aflitos"], ["Fernanda Alves", "Madalena"], ["Lucas Moura", "Várzea"], ["Patrícia Gomes", "Boa Viagem"]];
const ARCH_PEOPLE = [["Carla Mendes", "Ibura"], ["Rosana Lima", "Água Fria"], ["Joana Pereira", "Brasília Teimosa"], ["Sandra Vieira", "Coque"], ["Edna Batista", "Ibura"], ["Mônica Silva", "Jordão"], ["Raimundo Costa", "Campo Grande"], ["Luciana Barros", "Alto do Mandu"], ["Severina Alves", "Beberibe"], ["Gilvan Souza", "Peixinhos"]];
const ARCH_PICS = {
  roupa: [["camiseta-branca", "Camiseta branca"], ["camiseta-estampada", "Camiseta estampada"], ["casaco-la", "Casaco de lã"], ["jaqueta-clara", "Jaqueta clara"], ["jaqueta-jeans", "Jaqueta jeans"], ["moletom-amarelo", "Blusa de moletom amarela"], ["sueter-listrado", "Suéter listrado"], ["vestido-branco", "Vestido branco"], ["vestido-rosa", "Vestido rosa"]],
  calcado: [["botas-borracha", "Botas de borracha"], ["galocha-amarela", "Galocha amarela"], ["sandalia-rosa", "Sandália rosa"], ["sapatinho-trico", "Sapatinho de tricô"], ["tenis-corrida", "Tênis de corrida"], ["tenis-lilas", "Tênis esportivo lilás"]],
  brinquedo: [["blocos-letras", "Blocos de letras"], ["blocos-madeira", "Blocos de madeira"], ["blocos-montar", "Blocos de montar"], ["carrinho-azul", "Carrinho azul"], ["carrinho-pedal", "Carrinho de pedal"], ["castelo-madeira", "Castelo de madeira"], ["quebra-cabeca", "Quebra-cabeça ilustrado"], ["quebra-cabeca-europa", "Quebra-cabeça da Europa"], ["quebra-cabeca-jumbo", "Quebra-cabeça gigante"], ["urso-cachecol", "Urso de pelúcia com cachecol"]],
  outro: [["kit-escolar", "Kit escolar"], ["mochila-vermelha", "Mochila vermelha"]],
};
const ARCH = {};
function archive(o = ong()) {
  if (ARCH[o.id]) return ARCH[o.id];
  const r = seeded(o.id), pick = (a) => a[Math.floor(r() * a.length)], cats = ["roupa", "roupa", "roupa", "calcado", "calcado", "brinquedo", "brinquedo", "outro"];
  ARCH[o.id] = Array.from({ length: 56 + Math.floor(r() * 24) }, (_, i) => {
    const cat = pick(cats), dias = 12 + Math.floor(r() * 170), wait = 2 + Math.floor(r() * 9), resgate = 1 + Math.floor(r() * 7);
    const [doador, bairro] = pick(ARCH_DONORS), [quem, quemBairro] = pick(ARCH_PEOPLE), pk = pick(ARCH_PICS[cat]);
    return { id: `${o.id.slice(0, 2).toUpperCase()}${4100 + i}`, arch: true, ong: o.id, nome: pk[1], img: "img/" + pk[0] + ".jpg", cat, tam: pick(CATS[cat].sizes), cond: Math.min(5, 2 + Math.floor(r() * 3.6)), status: "Doado", dias, ent: Math.max(0, dias - wait - resgate), resgate, doador, doadorNome: doador, bairro, quem, quemBairro };
  });
  return ARCH[o.id];
}
const ongAll = () => [...stockItems(), ...archive()];
function delivAgo(it) {
  if (it.ent != null) return it.ent;
  const p = state.pedidos.find((x) => String(x.id) === String(it.id) && !x.ativo);
  return p ? p.ha : Math.max(0, it.dias - (it.resgate || 3) * 2);
}
const receiverOf = (it) => { if (it.quem) return it.quem; const p = state.pedidos.find((x) => String(x.id) === String(it.id) && !x.ativo); return p ? whoOf(p) : "Família atendida"; };
const avgCond = (list) => (list.length ? list.reduce((s, i) => s + i.cond, 0) / list.length : 0);
function weekly(nw) {
  const all = ongAll(), out = [];
  for (let w = nw - 1; w >= 0; w--) {
    const a = w * 7, b = a + 7;
    out.push({ label: dateAgo(a + 6), end: dateAgo(a), in: all.filter((i) => i.dias >= a && i.dias < b).length, out: all.filter((i) => i.status === "Doado" && delivAgo(i) >= a && delivAgo(i) < b).length });
  }
  return out;
}
function periodStats(days) {
  const all = ongAll(), got = all.filter((i) => i.dias < days), gone = all.filter((i) => i.status === "Doado" && delivAgo(i) < days);
  const withPick = gone.filter((i) => i.resgate);
  return {
    in: got.length, out: gone.length,
    onTime: withPick.length ? Math.round((withPick.filter((i) => i.resgate <= PICKUP.prazo).length / withPick.length) * 100) : 100,
    pick: withPick.length ? withPick.reduce((s, i) => s + i.resgate, 0) / withPick.length : 0,
    families: new Set(gone.map(receiverOf)).size,
  };
}

/* Gráficos do painel: cores validadas para daltonismo, sempre com legenda, rótulos e tabela acessível */
const CAT_COLOR = { roupa: "#3d68b0", calcado: "#c4893a", brinquedo: "#7a5cc7", outro: "#2b9c88" };
const niceTop = (m) => { const s = m <= 5 ? 1 : m <= 12 ? 2 : m <= 30 ? 5 : 10; return Math.max(s * 2, Math.ceil(m / s) * s); };
function curve(p) {
  const n = p.length;
  if (n < 2) return "M" + p[0][0] + "," + p[0][1];
  const dx = [], m = [], t = [];
  for (let i = 0; i < n - 1; i++) { dx[i] = p[i + 1][0] - p[i][0]; m[i] = (p[i + 1][1] - p[i][1]) / dx[i]; }
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
  const f = (v) => v.toFixed(1);
  let d = "M" + f(p[0][0]) + "," + f(p[0][1]);
  for (let i = 0; i < n - 1; i++) { const h = dx[i] / 3; d += " C" + f(p[i][0] + h) + "," + f(p[i][1] + t[i] * h) + " " + f(p[i + 1][0] - h) + "," + f(p[i + 1][1] - t[i + 1] * h) + " " + f(p[i + 1][0]) + "," + f(p[i + 1][1]); }
  return d;
}
function spark(vals, color = SERIES.in) {
  const W = 120, H = 36, max = Math.max(1, ...vals), n = vals.length;
  const p = vals.map((v, i) => [(i / Math.max(1, n - 1)) * W, H - 2 - (v / max) * (H - 6)]);
  const d = curve(p);
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d} L${W},${H} L0,${H}Z" fill="${color}" opacity=".13"/><path d="${d}" fill="none" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
}
const pctDelta = (cur, prev) => (prev ? Math.round(((cur - prev) / prev) * 100) : null);
function kpiTile({ l, n, unit = "", c = "", vals, color = SERIES.in, href, delta = null, good = 1 }) {
  const tag = href ? `a href="${href}"` : "div", num = typeof n === "number" && !unit;
  return `<${tag} class="akpi">
    <span class="akpi__l">${l}</span>
    <span class="akpi__row"><b class="akpi__n"${num ? ` data-count="${n}"` : ""}>${num ? 0 : n}${unit ? `<small>${unit}</small>` : ""}</b>${vals ? spark(vals, color) : ""}</span>
    <span class="akpi__c">${delta != null ? `<em class="${delta * good >= 0 ? "is-up" : "is-down"}">${delta > 0 ? "+" : delta < 0 ? "−" : ""}${Math.abs(delta)}%</em>` : ""}${delta == null && c.startsWith(" vs.") ? "Sem base de comparação" : c}</span>
  </${href ? "a" : "div"}>`;
}
function lineChart(rows, series, caption) {
  const W = 600, H = 200, n = rows.length, top = Math.ceil(niceTop(Math.max(1, ...rows.flatMap((r) => series.map((s) => r[s.k])))) / 4) * 4, step = n > 14 ? 4 : n > 8 ? 2 : 1;
  const X = (i) => (n === 1 ? W / 2 : (i / (n - 1)) * W), Y = (v) => H - (v / top) * H;
  const data = esc(JSON.stringify({ l: rows.map((r) => `${r.label} a ${r.end}`), s: series.map((s) => ({ label: s.label, color: s.color, v: rows.map((r) => r[s.k]) })) }));
  return `<figure class="lc2" data-lc="${data}">
    <div class="lc2__legend">${series.map((s) => `<span><i style="background:${s.color}"></i>${s.label}<b>${rows.reduce((a, r) => a + r[s.k], 0)}</b></span>`).join("")}</div>
    <div class="lc2__plot">
      <div class="lc2__grid" aria-hidden="true">${[top, top * 0.75, top / 2, top / 4, 0].map((v) => `<span><em>${Math.round(v)}</em></span>`).join("")}</div>
      <svg class="lc2__svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
        ${series.map((s) => { const d = curve(rows.map((r, i) => [X(i), Y(r[s.k])])); return `${series.length === 1 ? `<path class="lc2__area" d="${d} L${W},${H} L0,${H}Z" fill="${s.color}"/>` : ""}<path class="lc2__line" d="${d}" stroke="${s.color}" vector-effect="non-scaling-stroke"/>`; }).join("")}
      </svg>
      <div class="lc2__dots" aria-hidden="true">${rows.map((r, i) => series.map((s) => `<i data-i="${i}" style="left:${(X(i) / W) * 100}%;top:${(Y(r[s.k]) / H) * 100}%;background:${s.color}"></i>`).join("")).join("")}</div>
      <div class="lc2__cross" hidden></div>
      <div class="lc2__hit">${rows.map((r, i) => `<span data-i="${i}" style="left:${(X(i) / W) * 100}%;width:${100 / Math.max(1, n - 1)}%"></span>`).join("")}</div>
      <div class="lc2__tip" hidden></div>
    </div>
    <div class="lc2__x" aria-hidden="true">${rows.map((r, i) => `<span style="left:${(X(i) / W) * 100}%">${(n - 1 - i) % step === 0 ? r.label : ""}</span>`).join("")}</div>
    <table class="sr"><caption>${caption}</caption><tr><th>Semana</th>${series.map((s) => `<th>${s.label}</th>`).join("")}</tr>${rows.map((r) => `<tr><td>${r.label} a ${r.end}</td>${series.map((s) => `<td>${r[s.k]}</td>`).join("")}</tr>`).join("")}</table>
  </figure>`;
}
function donut(rows, label) {
  const sum = rows.reduce((s, r) => s + r.n, 0), R = 62, C = 2 * Math.PI * R, gap = sum && rows.filter((r) => r.n).length > 1 ? 3 : 0;
  let off = 0;
  const segs = rows.map((r) => { const len = sum ? (r.n / sum) * C : 0, s = len ? `<circle class="dn__seg" data-k="${r.k}" r="${R}" cx="80" cy="80" stroke="${r.color}" stroke-dasharray="${Math.max(0, len - gap).toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}"><title>${r.label}: ${r.n}</title></circle>` : ""; off += len; return s; }).join("");
  return `<figure class="dn">
    <div class="dn__ring"><svg viewBox="0 0 160 160" aria-hidden="true"><circle r="${R}" cx="80" cy="80" class="dn__bg"/><g transform="rotate(-90 80 80)">${segs}</g></svg><div class="dn__c"><b>${sum}</b><small>${label}</small></div></div>
    <ul class="dn__legend">${rows.map((r) => `<li data-k="${r.k}"><i style="background:${r.color}"></i><span>${r.label}</span><b>${r.n}</b><em>${sum ? Math.round((r.n / sum) * 100) : 0}%</em></li>`).join("")}</ul>
  </figure>`;
}
function colChart(rows, opts = {}) {
  const max = niceTop(Math.max(1, ...rows.map((r) => r.n)));
  return `<figure class="cc">
    <div class="cc__plot">${rows.map((r, i) => `<div class="cc__col ${opts.mark != null && i >= opts.mark ? "is-over" : ""}" title="${r.tip || r.label}: ${r.n}"><b>${r.n}</b><i style="--h:${(r.n / max) * 100}%"></i><small>${r.label}</small></div>`).join("")}
      ${opts.mark != null ? `<span class="cc__mark" style="left:${(opts.mark / rows.length) * 100}%"><em>${opts.markLabel}</em></span>` : ""}</div>
    <table class="sr"><tr>${rows.map((r) => `<th>${r.tip || r.label}</th>`).join("")}</tr><tr>${rows.map((r) => `<td>${r.n}</td>`).join("")}</tr></table>
  </figure>`;
}
function hbars(rows, unit = "") {
  const max = Math.max(1, ...rows.map((r) => r.n));
  return `<ul class="hb">${rows.map((r) => `<li><span class="hb__l">${r.label}</span><span class="hb__t"><i style="--w:${(r.n / max) * 100}%${r.color ? `;background:${r.color}` : ""}"></i></span><b class="hb__n">${r.n}${unit}</b></li>`).join("")}</ul>`;
}
function ring(v, max, label) {
  const R = 52, C = 2 * Math.PI * R, p = Math.min(1, max ? v / max : 0);
  return `<div class="gring" role="img" aria-label="${label}: ${v} de ${max}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle r="${R}" cx="60" cy="60" class="gring__bg"/><circle r="${R}" cx="60" cy="60" class="gring__fg" stroke-dasharray="${(C * p).toFixed(1)} ${C.toFixed(1)}" style="--c:${C.toFixed(1)}" transform="rotate(-90 60 60)"/></svg><span><b>${Math.round(p * 100)}%</b><small>${label}</small></span></div>`;
}

/* Estrutura: barra lateral no computador, barra superior e abas no celular */
const ANAV = [
  ["Operação", [["", "Visão geral", "ohome", "squares-four"], ["/cadastros", "Cadastros", "ocadastros", "users"], ["/estoque", "Estoque", "oestoque", "package"], ["/retiradas", "Retiradas", "oretiradas", "hand-heart"]]],
  ["Análise", [["/relatorios", "Relatórios", "orelatorios", "chart-bar"]]],
  ["Organização", [["/perfil", "Perfil da ONG", "operfil", "buildings"]]],
];
const ongInitials = (o) => initials(o.nome);
function openNow(o) {
  const m = o.horario.match(/das (\d+)h às (\d+)h/), h = new Date().getHours(), d = new Date().getDay();
  if (!m) return { on: false, txt: o.horario };
  const on = d > 0 && d < 6 && h >= +m[1] && h < +m[2];
  return { on, txt: on ? `Aberta agora · fecha às ${m[2]}h` : `Fechada agora · abre às ${m[1]}h` };
}
function ashell(active, head, body) {
  const o = ong(), s = state.oStaff, cnt = { ocadastros: pendCount(), oretiradas: reservasOng().length }, op = openNow(o);
  const today = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  const av = s.foto ? `<img src="${esc(s.foto)}" alt="">` : initials(s.nome);
  return `<div class="adm">
  <aside class="adm__side">
    <div class="adm__brand"><a class="logo adm__logo" href="#/ong">benevo</a><span class="adm__for">para ONGs</span></div>
    <a class="adm__org" href="#/ong/perfil" aria-label="Perfil da ${esc(o.nome)}"><b>${esc(o.nome)}</b><small>${esc(o.bairro)}, Recife</small></a>
    <nav class="adm__nav" aria-label="Painel da ONG">${ANAV.map(([g, items]) => `<div class="adm__grp"><span class="adm__gl">${g}</span>${items.map(([h, l, k, ic]) => `<a href="#/ong${h}" ${active === k ? 'aria-current="page"' : ""}><span class="adm__ic">${ph(ic, 20)}</span><span class="adm__lb">${l}</span>${cnt[k] ? `<em aria-label="${cnt[k]} pendentes">${cnt[k]}</em>` : ""}</a>`).join("")}</div>`).join("")}</nav>
    <div class="me me--side">
      <button class="me__btn" type="button" aria-haspopup="true" aria-expanded="false"><span class="me__avatar">${av}</span><span class="me__text"><strong>${esc(s.nome)}</strong><small>${esc(s.cargo)}</small></span><span class="me__dots" aria-hidden="true"><i></i><i></i><i></i></span></button>
      <div class="menu" role="menu">
        <a class="menu__item" role="menuitem" href="#/ong/conta">${ph("user-circle", 20)}Minha conta</a>
        <a class="menu__item menu__item--dup" role="menuitem" href="#/ong/perfil">${ph("buildings", 20)}Perfil da ONG</a>
        <button class="menu__item menu__item--out" role="menuitem" data-act="switch">${ph("sign-out", 20)}Sair</button>
      </div>
    </div>
  </aside>
  <main class="adm__main">
    <header class="adm__head reveal"><div><p class="adm__date">${today}</p><h1>${head.t}</h1>${head.s ? `<p class="adm__sub">${head.s}</p>` : ""}</div>${head.a ? `<div class="adm__acts">${head.a}</div>` : ""}</header>
    ${body}
  </main>
  </div>
  <nav class="tabbar tabbar--5" aria-label="Navegação">
    ${ANAV.flatMap((g) => g[1]).slice(0, 5).map(([h, l, k, ic]) => `<a class="tabbar__i" href="#/ong${h}" ${active === k ? 'aria-current="page"' : ""}><span class="tabbar__ico">${ph(ic, 24)}</span>${l === "Visão geral" ? "Início" : l}</a>`).join("")}
    <span class="tabbar__ind" aria-hidden="true"></span>
  </nav>`;
}
const newBtn = `<button class="btn btn--sm" type="button" data-act="new-item">${ph("plus", 18)}Registrar entrada</button>`;
const series2 = [{ k: "in", label: "Entradas", color: SERIES.in }, { k: "out", label: "Entregas", color: SERIES.out }];
const hello = () => { const h = new Date().getHours(); return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"; };

/* Visão geral */
function ohome() {
  const o = ong(), st = stockItems(), disp = st.filter((i) => i.status === "Disponível"), res = reservasOng(), pend = state.cadastros.filter((c) => c.status === "Pendente");
  const wk = weekly(12), m = periodStats(30), prevOut = periodStats(60).out - m.out, prevIn = periodStats(60).in - m.in;
  const soon = res.filter((r) => leftOf(r) <= 1), stale = disp.filter((i) => i.dias > 30), op = openNow(o);
  const monthDone = ongAll().filter((i) => i.status === "Doado" && delivAgo(i) < new Date().getDate()).length;
  const monthName = new Date().toLocaleDateString("pt-BR", { month: "long" });
  const tasks = [
    ...soon.map((r) => ({ ic: "clock", t: `Retirada de ${r.it.nome} ${leftTxt(r).toLowerCase()}`, s: `${whoOf(r)} · código ${r.code}`, a: `<button class="btn btn--sm" type="button" data-deliver="${r.it.id}">Confirmar entrega</button><button class="btn btn--ghost btn--sm" type="button" data-release="${r.it.id}">Liberar</button>` })),
    ...pend.slice().sort((a, b) => b.dias - a.dias).map((c) => ({ ic: "user", t: `${c.nome} pediu cadastro`, s: `${when(c.dias).replace(/^h/, "H")} · ${c.bairro} · ${c.familia.length ? plural(c.familia.length + 1, "pessoa", "pessoas") : "1 pessoa"}`, a: `<button class="btn btn--sm" type="button" data-approve="${c.id}">Aprovar</button><button class="btn btn--ghost btn--sm" type="button" data-person="${c.id}">Analisar</button>` })),
    ...stale.map((i) => ({ ic: "package", t: `${i.nome} está parada há ${i.dias} dias`, s: `${CATS[i.cat].label} ${i.tam} · ninguém reservou ainda`, a: `<button class="btn btn--ghost btn--sm" type="button" data-item="${i.id}">Ver peça</button>` })),
  ];
  const feed = [
    ...state.oLog.filter((l) => l.ong === o.id).map((l) => ({ ago: 0, now: true, t: Date.now() - l.t - 1e12, ic: l.icon, txt: l.txt })),
    ...ongAll().map((i) => ({ it: i, ago: i.dias, t: i.dias * DAY + 1, ic: "gift", txt: i.doador === "Balcão" ? `Entrada no balcão: <b>${esc(i.nome)}</b>` : `<b>${esc(donorName(i))}</b> doou ${esc(i.nome)}` })),
    ...ongAll().filter((i) => i.status === "Doado").map((i) => ({ it: i, ago: delivAgo(i), t: delivAgo(i) * DAY + 2, ic: "hand-heart", txt: `${esc(i.nome)} entregue a <b>${esc(receiverOf(i))}</b>` })),
    ...res.map((r) => ({ it: r.it, ago: r.ha, t: r.ha * DAY + 3, ic: "tag", txt: `<b>${esc(whoOf(r))}</b> reservou ${esc(r.it.nome)}` })),
  ].sort((a, b) => a.t - b.t).slice(0, 6);
  const byCat = Object.entries(CATS).map(([k, c]) => ({ k, label: c.label, n: disp.filter((i) => i.cat === k).length, color: CAT_COLOR[k] }));
  const summary = [res.length ? plural(res.length, "retirada marcada", "retiradas marcadas") : "nenhuma retirada marcada", pend.length ? plural(pend.length, "cadastro para analisar", "cadastros para analisar") : "nenhum cadastro pendente", plural(disp.length, "peça disponível", "peças disponíveis")];
  return ashell("ohome", { t: "Visão geral", a: `<a class="btn btn--ghost btn--sm" href="#/ong/relatorios">Ver relatórios</a>${newBtn}` }, `
    <div class="hrow reveal" style="--i:1">
      <section class="hello">
        <div class="hello__txt">
          <p class="hello__k">${esc(o.nome)}</p>
          <h2>${hello()}, ${esc(state.oStaff.nome.split(" ")[0])}.</h2>
          <p>Hoje você tem ${andList(summary)}.</p>
          <div class="hello__acts"><a class="btn btn--sun btn--sm" href="#/ong/retiradas">Conferir código</a><a class="btn btn--glass btn--sm" href="#/ong/cadastros">Analisar cadastros</a></div>
        </div>
        <div class="hello__goal">${ring(monthDone, o.meta, `meta de ${monthName}`)}<p><b>${monthDone}</b> de ${o.meta} entregas</p></div>
      </section>
      <section class="today">
        <div class="today__st ${op.on ? "is-on" : ""}">${op.txt}</div>
        <h3>Retiradas para acompanhar</h3>
        ${res.length ? `<ul class="today__list">${res.slice(0, 3).map((r) => `<li data-item="${r.it.id}" tabindex="0"><span class="piece__pic">${photo(r.it)}</span><span><b>${esc(r.it.nome)}</b><small>${esc(whoOf(r))} · ${r.code}</small></span><em class="${leftOf(r) <= 1 ? "is-late" : ""}">${leftTxt(r)}</em></li>`).join("")}</ul>` : `<p class="today__none">Nenhuma retirada marcada.</p>`}
        <a class="link today__more" href="#/ong/retiradas">Abrir retiradas</a>
      </section>
    </div>
    <section class="akpis reveal" style="--i:2">
      ${kpiTile({ l: "Disponíveis no estoque", n: disp.length, href: "#/ong/estoque", c: plural(st.filter((i) => i.status !== "Doado").length, "peça guardada", "peças guardadas"), vals: wk.map((w) => w.in), color: SERIES.in })}
      ${kpiTile({ l: "Entradas em 30 dias", n: m.in, href: "#/ong/relatorios", delta: pctDelta(m.in, prevIn), c: " vs. 30 dias antes", vals: wk.map((w) => w.in), color: SERIES.in })}
      ${kpiTile({ l: "Entregas em 30 dias", n: m.out, href: "#/ong/relatorios", delta: pctDelta(m.out, prevOut), c: " vs. 30 dias antes", vals: wk.map((w) => w.out), color: SERIES.out })}
      ${kpiTile({ l: "Cadastros pendentes", n: pend.length, href: "#/ong/cadastros", c: pend.length ? `O mais antigo pediu ${when(Math.max(...pend.map((c) => c.dias)))}` : "Nenhum esperando" })}
    </section>
    <div class="agrid agrid--wide reveal" style="--i:3">
      <section class="panel"><div class="panel__head"><h2>Entradas e entregas</h2><span class="panel__sub">Últimas 12 semanas</span></div>${lineChart(wk, series2, "Entradas e entregas por semana")}</section>
      <section class="panel"><div class="panel__head"><h2>Estoque disponível</h2><a class="link" href="#/ong/estoque">Ver estoque</a></div>${donut(byCat, disp.length === 1 ? "peça" : "peças")}</section>
    </div>
    <div class="agrid agrid--even reveal" style="--i:4">
      <section class="panel">
        <div class="panel__head"><h2>Precisa de atenção</h2><span class="panel__count">${tasks.length || ""}</span></div>
        ${tasks.length ? `<ul class="tasks">${tasks.slice(0, 5).map((k) => `<li class="task"><span class="task__ic">${ph(k.ic, 20)}</span><span class="task__txt"><b>${esc(k.t)}</b><small>${esc(k.s)}</small></span><span class="task__act">${k.a}</span></li>`).join("")}</ul>` : `<p class="panel__empty">Nada pendente agora.</p>`}
      </section>
      <section class="panel">
        <div class="panel__head"><h2>Atividade recente</h2></div>
        <ul class="feed">${feed.map((e) => `<li><span class="feed__ic ${e.it ? "feed__ic--pic" : ""}">${e.it ? photo(e.it) : ph(e.ic, 18)}</span><span class="feed__txt">${e.txt}</span><time>${e.now ? "agora" : when(e.ago)}</time></li>`).join("")}</ul>
      </section>
    </div>`);
}

/* Cadastros */
const INTERESSE = { roupa: "Roupas", calcado: "Calçados", brinquedo: "Brinquedos", outro: "Outros" };
function cadRows() {
  const f = state.oCad, q = f.q.trim().toLowerCase();
  return state.cadastros.filter((c) => (f.tab === "Todos" || c.status === f.tab) && (c.nome + " " + c.bairro + " " + c.idBenevo).toLowerCase().includes(q)).sort((a, b) => a.dias - b.dias);
}
function cadTable(rows) {
  const pendTab = state.oCad.tab === "Pendente";
  if (!rows.length) return `<div class="tempty"><b>${pendTab ? "Nenhum cadastro esperando resposta" : "Nenhum cadastro encontrado"}</b><span>${pendTab ? "Novos pedidos aparecem aqui assim que chegarem." : "Tente outra busca ou situação."}</span></div>`;
  return `<div class="tblwrap"><table class="tbl">
    <thead><tr>${pendTab ? `<th class="c-chk"><input type="checkbox" data-all aria-label="Selecionar todos"></th>` : ""}<th>Pessoa</th><th class="c-opt">Bairro</th><th>Família</th><th class="c-opt">Interesses</th><th>Pedido</th><th>Situação</th><th class="c-act"><span class="sr">Ações</span></th></tr></thead>
    <tbody>${rows.map((c) => `<tr data-person="${c.id}" tabindex="0">
      ${pendTab ? `<td class="c-chk"><input type="checkbox" data-pick="${c.id}" aria-label="Selecionar ${esc(c.nome)}"></td>` : ""}
      <td><span class="pwho"><span class="pwho__av">${initials(c.nome)}</span><span><b>${esc(c.nome)}</b><small>${c.idBenevo}</small></span></span></td>
      <td class="c-opt">${esc(c.bairro)}</td>
      <td>${c.familia.length ? plural(c.familia.length, "pessoa", "pessoas") : "—"}</td>
      <td class="c-opt">${c.int.map((k) => INTERESSE[k]).join(", ")}</td>
      <td class="c-num">${dateAgo(c.dias)}</td>
      <td><span class="st st--${c.status}">${c.status}</span></td>
      <td class="c-act">${c.status === "Pendente" ? `<button class="btn btn--sm" type="button" data-approve="${c.id}">Aprovar</button><button class="btn btn--ghost btn--sm" type="button" data-refuse="${c.id}">Recusar</button>` : ""}</td>
    </tr>`).join("")}</tbody></table></div>`;
}
function ocadastros() {
  const f = state.oCad, n = (s) => (s === "Todos" ? state.cadastros.length : state.cadastros.filter((c) => c.status === s).length);
  return ashell("ocadastros", { t: "Cadastros", s: `${plural(n("Pendente"), "pedido aguarda", "pedidos aguardam")} análise. Aprovados podem reservar itens.` }, `
    <section class="panel panel--flush reveal" style="--i:1">
      <div class="toolbar">
        <div class="tabs" role="tablist">${[["Pendente", "Pendentes"], ["Aprovado", "Aprovados"], ["Recusado", "Recusados"], ["Todos", "Todos"]].map(([k, l]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${f.tab === k}">${l}<span>${n(k)}</span></button>`).join("")}</div>
        <label class="searchbox toolbar__search">${ph("magnifying-glass", 18)}<input id="cq" type="search" placeholder="Buscar por nome, bairro ou ID" value="${esc(f.q)}" autocomplete="off"></label>
      </div>
      <div class="bulk" id="bulk" hidden><span id="bulkn"></span><button class="btn btn--sm" type="button" data-bulk="approve">Aprovar selecionados</button><button class="btn btn--ghost btn--sm" type="button" data-bulk="clear">Limpar seleção</button></div>
      <div id="ctbl">${cadTable(cadRows())}</div>
    </section>`);
}
function approve(ids) {
  const list = [].concat(ids).map(cadById).filter(Boolean);
  list.forEach((c) => { c.status = "Aprovado"; c.dias = 0; c.motivo = ""; logAct(`Você aprovou o cadastro de <b>${esc(c.nome)}</b>`, "check-circle"); });
  toast(list.length === 1 ? `Cadastro de ${list[0].nome} aprovado.` : `${list.length} cadastros aprovados.`);
  render();
}
function confirmRefuse(id) {
  const c = cadById(id); if (!c) return;
  modal(`<div class="confirm"><h2>Recusar o cadastro de ${esc(c.nome)}?</h2><p>A pessoa não poderá reservar itens. Você pode aprovar depois, se mudar de ideia.</p>
    <div class="field"><label class="field__label" for="mot">Motivo <span class="opt">(a pessoa verá esta mensagem)</span></label><textarea class="textarea" id="mot" maxlength="140" placeholder="Ex.: o documento enviado está ilegível"></textarea><span class="field__line"></span></div>
    <div class="detail__actions"><button class="btn btn--ghost" data-close>Voltar</button><button class="btn btn--danger" data-act="ok">Recusar cadastro</button></div></div>`, (el, close) => {
    $('[data-act="ok"]', el).addEventListener("click", () => { c.status = "Recusado"; c.dias = 0; c.motivo = $("#mot", el).value.trim(); logAct(`Você recusou o cadastro de <b>${esc(c.nome)}</b>`, "x"); close(); toast("Cadastro recusado."); render(); });
  });
}

/* Painel lateral (detalhes sem sair da lista) */
function drawer(html, onMount) {
  const el = document.createElement("div");
  el.className = "drawer";
  el.innerHTML = `<div class="drawer__panel" role="dialog" aria-modal="true" tabindex="-1"><button class="x drawer__x" type="button" data-close aria-label="Fechar">${ph("x", 22)}</button>${html}</div>`;
  document.body.append(el); document.body.style.overflow = "hidden";
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-open")));
  const key = (e) => e.key === "Escape" && !$(".modal") && close();
  const close = () => { el.classList.remove("is-open"); document.body.style.overflow = ""; document.removeEventListener("keydown", key); setTimeout(() => el.remove(), reduce ? 0 : 380); };
  document.addEventListener("keydown", key);
  el.addEventListener("click", (e) => { if (e.target === el || e.target.closest("[data-close]")) close(); });
  onMount?.(el, close);
  $(".drawer__panel", el).focus({ preventScroll: true });
  return close;
}
function openPerson(id) {
  const c = cadById(id); if (!c) return;
  const got = ongAll().filter((i) => i.status === "Doado" && receiverOf(i) === c.nome).sort((a, b) => delivAgo(a) - delivAgo(b));
  drawer(`<div class="dw">
    <header class="dw__head"><span class="pwho__av pwho__av--lg">${initials(c.nome)}</span><div><span class="st st--${c.status}">${c.status === "Pendente" ? "Aguardando análise" : c.status}</span><h2>${esc(c.nome)}</h2><p>${c.idBenevo} · ${esc(c.bairro)}, ${esc(c.cidade)}</p></div></header>
    <div class="dw__body">
      <dl class="dl"><div><dt>E-mail</dt><dd>${esc(c.email)}</dd></div><div><dt>Telefone</dt><dd>${esc(c.telefone)}</dd></div>
        <div><dt>${c.status === "Pendente" ? "Pedido em" : c.status + " em"}</dt><dd>${dateAgo(c.dias, { day: "numeric", month: "long" })}</dd></div><div><dt>Interesses</dt><dd>${c.int.map((k) => INTERESSE[k]).join(", ")}</dd></div></dl>
      ${c.status === "Recusado" && c.motivo ? `<p class="dw__note">Motivo da recusa: ${esc(c.motivo)}</p>` : ""}
      <h3 class="dw__h">Família</h3>
      ${c.familia.length ? `<table class="tbl tbl--mini"><thead><tr><th>Nome</th><th>Idade</th><th>Roupa</th><th>Calçado</th></tr></thead><tbody>${c.familia.map((m) => `<tr><td>${esc(m.nome)}</td><td>${m.idade} anos</td><td>${esc(m.roupa)}</td><td>${esc(m.calcado)}</td></tr>`).join("")}</tbody></table>` : `<p class="dw__muted">Nenhuma pessoa informada além do titular.</p>`}
      <h3 class="dw__h">Itens retirados nesta ONG</h3>
      ${got.length ? `<ul class="dw__list">${got.slice(0, 6).map((i) => `<li><b>${esc(i.nome)}</b><span>${CATS[i.cat].label} ${esc(i.tam)} · ${dateAgo(delivAgo(i))}</span></li>`).join("")}</ul>` : `<p class="dw__muted">Ainda não retirou itens aqui.</p>`}
    </div>
    <footer class="dw__foot">${c.status === "Pendente" ? `<button class="btn btn--ghost" data-act="no">Recusar</button><button class="btn" data-act="ok">Aprovar cadastro</button>` : c.status === "Recusado" ? `<button class="btn" data-act="ok">Aprovar mesmo assim</button>` : `<button class="btn btn--ghost" data-close>Fechar</button>`}</footer>
  </div>`, (el, close) => {
    $('[data-act="ok"]', el)?.addEventListener("click", () => { close(); approve(c.id); });
    $('[data-act="no"]', el)?.addEventListener("click", () => { close(); confirmRefuse(c.id); });
  });
}

/* Estoque */
const ST_OPTS = [{ v: "estoque", l: "Em estoque" }, { v: "Disponível", l: "Disponíveis" }, { v: "Reservado", l: "Reservados" }, { v: "Doado", l: "Entregues" }, { v: "todos", l: "Todas as situações" }];
function stockRows() {
  const f = state.oFilter, q = f.q.trim().toLowerCase(), s = state.oSort;
  const val = { nome: (i) => i.nome.toLowerCase(), cond: (i) => i.cond, dias: (i) => i.dias };
  return ongAll().filter((i) => (f.cat === "todas" || i.cat === f.cat)
      && (f.status === "todos" || (f.status === "estoque" ? i.status !== "Doado" : i.status === f.status))
      && (i.nome + " " + donorName(i) + " " + i.id).toLowerCase().includes(q))
    .sort((a, b) => { const x = val[s.k](a), y = val[s.k](b); return (x < y ? -1 : x > y ? 1 : 0) * s.dir; });
}
function stockTable(rows) {
  if (!rows.length) return `<div class="tempty"><b>Nenhuma peça com esses filtros</b><span>Mude a situação, o tipo ou a busca.</span><button class="btn btn--ghost btn--sm" type="button" data-act="clear">Limpar filtros</button></div>`;
  const s = state.oSort, th = (k, l, cls = "") => `<th class="${cls}" aria-sort="${s.k === k ? (s.dir > 0 ? "ascending" : "descending") : "none"}"><button type="button" class="sortb" data-sortk="${k}">${l}${ph("caret-down", 12)}</button></th>`;
  const shown = rows.slice(0, state.oLimit);
  return `<div class="tblwrap"><table class="tbl tbl--stock">
    <thead><tr>${th("nome", "Peça")}<th class="c-opt">Tipo</th><th>Tam.</th>${th("cond", "Condição", "c-opt")}<th class="c-opt">Doador</th>${th("dias", "Entrada")}<th>Situação</th></tr></thead>
    <tbody>${shown.map((i) => `<tr data-item="${i.id}" tabindex="0">
      <td><span class="piece"><span class="piece__pic">${photo(i)}</span><span><b>${esc(i.nome)}</b><small>#${i.id}</small></span></span></td>
      <td class="c-opt">${CATS[i.cat].label}</td><td>${esc(i.tam)}</td>
      <td class="c-opt">${stars(i.cond, "stars--sm")}</td>
      <td class="c-opt">${esc(donorName(i))}</td>
      <td class="c-num">${dateAgo(i.dias)}</td>
      <td><span class="st st--${statusClass(i.status)}">${i.status === "Doado" ? "Entregue" : i.status}</span></td>
    </tr>`).join("")}</tbody></table></div>
    ${rows.length > shown.length ? `<div class="tmore"><span>Mostrando ${shown.length} de ${rows.length}</span><button class="btn btn--ghost btn--sm" type="button" data-more>Mostrar mais</button></div>` : `<div class="tmore"><span>${plural(rows.length, "peça", "peças")}</span></div>`}`;
}
function oestoque() {
  const f = state.oFilter, all = ongAll(), inSt = all.filter((i) => i.status !== "Doado");
  const c = (k) => inSt.filter((i) => i.cat === k).length;
  return ashell("oestoque", { t: "Estoque", s: `${plural(inSt.length, "peça guardada", "peças guardadas")} · ${all.filter((i) => i.status === "Disponível").length} disponíveis para reserva`, a: `<button class="btn btn--ghost btn--sm" type="button" data-act="csv">Exportar CSV</button>${newBtn}` }, `
    <section class="panel panel--flush reveal" style="--i:1">
      <div class="toolbar">
        <div class="tabs" role="tablist">${[["todas", "Todos"], ...Object.entries(CATS).map(([k, x]) => [k, x.label])].map(([k, l]) => `<button type="button" role="tab" data-cat="${k}" aria-selected="${f.cat === k}">${l}<span>${k === "todas" ? inSt.length : c(k)}</span></button>`).join("")}</div>
        <div class="toolbar__end"><label class="searchbox toolbar__search">${ph("magnifying-glass", 18)}<input id="q" type="search" placeholder="Buscar peça, doador ou nº" value="${esc(f.q)}" autocomplete="off"></label>${dd("st", ST_OPTS, f.status, "Filtrar por situação")}</div>
      </div>
      <div id="stbl">${stockTable(stockRows())}</div>
    </section>`);
}
function exportCsv() {
  const rows = stockRows(), q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = ["Número;Peça;Tipo;Tamanho;Condição;Doador;Entrada;Situação", ...rows.map((i) => [i.id, i.nome, CATS[i.cat].label, i.tam, CONDICOES[i.cond - 1], donorName(i), dateAgo(i.dias, { day: "2-digit", month: "2-digit", year: "numeric" }), i.status].map(q).join(";"))].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  a.download = `estoque-${ong().id}.csv`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast(`${plural(rows.length, "linha exportada", "linhas exportadas")}.`);
}
function findAny(id) { return findItem(id) || archive().find((i) => String(i.id) === String(id)); }
function openStock(id) {
  const it = findAny(id); if (!it) return;
  const p = state.pedidos.find((x) => String(x.id) === String(it.id) && x.ativo);
  drawer(`<div class="dw">
    <div class="dw__media">${photo(it)}</div>
    <header class="dw__head dw__head--item"><div><span class="st st--${statusClass(it.status)}">${it.status === "Doado" ? "Entregue" : it.status}</span><h2>${esc(it.nome)}</h2><p>#${it.id} · ${CATS[it.cat].label} · tamanho ${esc(it.tam)}</p></div></header>
    <div class="dw__body">
      <dl class="dl"><div><dt>Condição</dt><dd>${stars(it.cond, "stars--sm")} ${CONDICOES[it.cond - 1]}</dd></div><div><dt>Doador</dt><dd>${esc(donorName(it))}${it.bairro ? `, ${esc(it.bairro)}` : ""}</dd></div>
        <div><dt>Entrada</dt><dd>${dateAgo(it.dias, { day: "numeric", month: "long" })}</dd></div>${it.corTxt ? `<div><dt>Cor</dt><dd>${esc(it.corTxt)}</dd></div>` : ""}${it.marca ? `<div><dt>Marca</dt><dd>${esc(it.marca)}</dd></div>` : ""}</dl>
      ${it.desc ? `<p class="dw__desc">${esc(it.desc)}</p>` : ""}
      ${p ? `<div class="dw__box"><span>Reservado por</span><b>${esc(whoOf(p))}</b><small>Código ${p.code} · reservado ${when(p.ha)} · ${leftTxt(p).toLowerCase()}</small></div>` : ""}
      ${it.status === "Doado" ? `<div class="dw__box dw__box--done"><span>Entregue a</span><b>${esc(receiverOf(it))}</b><small>${dateAgo(delivAgo(it), { day: "numeric", month: "long" })}${it.resgate ? ` · retirado ${plural(it.resgate, "dia", "dias")} após a reserva` : ""}</small></div>` : ""}
    </div>
    <footer class="dw__foot">
      ${p ? `<button class="btn btn--ghost" data-act="release">Liberar reserva</button><button class="btn" data-act="deliver">Confirmar entrega</button>` : ""}
      ${it.status === "Disponível" && !it.arch ? `<button class="btn btn--ghost btn--danger-text" data-act="remove">Remover do estoque</button>` : ""}
      ${!p && it.status !== "Disponível" ? `<button class="btn btn--ghost" data-close>Fechar</button>` : ""}
    </footer>
  </div>`, (el, close) => {
    $('[data-act="deliver"]', el)?.addEventListener("click", () => { close(); confirmDeliver(it.id); });
    $('[data-act="release"]', el)?.addEventListener("click", () => { close(); releaseRes(it.id); });
    $('[data-act="remove"]', el)?.addEventListener("click", () => { close(); confirmRemove(it); });
  });
}
function releaseRes(id) {
  const it = findItem(id), p = state.pedidos.find((x) => String(x.id) === String(id) && x.ativo); if (!it || !p) return;
  modal(`<div class="confirm"><h2>Liberar a reserva de “${esc(it.nome)}”?</h2><p>${esc(whoOf(p))} perde o código ${p.code} e a peça volta ao catálogo na hora.</p>
    <div class="detail__actions"><button class="btn btn--ghost" data-close>Manter reserva</button><button class="btn btn--danger" data-act="ok">Liberar reserva</button></div></div>`, (el, close) => {
    $('[data-act="ok"]', el).addEventListener("click", () => { it.status = "Disponível"; state.pedidos = state.pedidos.filter((x) => x !== p); logAct(`Você liberou a reserva de ${esc(it.nome)}`, "swap"); close(); toast("Reserva liberada. A peça voltou ao catálogo."); render(); });
  });
}
function confirmRemove(it) {
  modal(`<div class="confirm"><h2>Remover “${esc(it.nome)}” do estoque?</h2><p>A peça sai do catálogo e da lista do doador. Isso não pode ser desfeito.</p>
    <div class="detail__actions"><button class="btn btn--ghost" data-close>Manter peça</button><button class="btn btn--danger" data-act="ok">Remover peça</button></div></div>`, (el, close) => {
    $('[data-act="ok"]', el).addEventListener("click", () => { state.items = state.items.filter((x) => x !== it); state.others = state.others.filter((x) => x !== it); logAct(`Você removeu ${esc(it.nome)} do estoque`, "trash"); close(); toast("Peça removida do estoque."); render(); });
  });
}
function confirmDeliver(id) {
  const p = state.pedidos.find((x) => String(x.id) === String(id) && x.ativo), it = findItem(id); if (!p || !it) return;
  modal(`<div class="confirm"><h2>Confirmar a entrega de “${esc(it.nome)}”?</h2><p>Confira se ${esc(whoOf(p))} apresentou o código ${p.code} e um documento com foto.</p>
    <div class="detail__actions"><button class="btn btn--ghost" data-close>Voltar</button><button class="btn" data-act="ok">Confirmar entrega</button></div></div>`, (el, close) => {
    $('[data-act="ok"]', el).addEventListener("click", () => {
      it.resgate = Math.max(1, p.ha); it.ent = 0; p.ativo = false; p.ha = 0; it.status = "Doado";
      close(); toast("Entrega registrada."); render();
    });
  });
}
function newItem() {
  drawer(`<form class="dw" novalidate>
    <header class="dw__head"><div><h2>Registrar entrada</h2><p>Peça recebida diretamente na ${esc(ong().nome)}.</p></div></header>
    <div class="dw__body dw__form">
      <div class="field"><label class="field__label" for="nn">Nome da peça</label><input class="input" id="nn" name="nome" maxlength="60" placeholder="Ex.: Casaco de moletom azul"><span class="field__line"></span><span class="field__err">Dê um nome à peça.</span></div>
      <div class="field"><span class="field__label">Tipo</span><div class="seg seg--sm">${Object.entries(CATS).map(([k, c], i) => `<label><input type="radio" name="cat" value="${k}" ${i === 0 ? "checked" : ""}><span>${ph(c.icon, 22)}${c.label}</span></label>`).join("")}</div></div>
      <div class="form2"><div class="field"><span class="field__label">Tamanho</span>${dd("tam", CATS.roupa.sizes.map((s) => ({ v: s, l: s })), "M", "Tamanho")}</div>
        <div class="field"><label class="field__label" for="nd">Doador <span class="opt">(opcional)</span></label><input class="input" id="nd" name="doador" maxlength="40" placeholder="Doação no balcão"><span class="field__line"></span></div></div>
      <div class="field"><span class="field__label">Condição</span>${ratingInput("cond", 4)}</div>
      <div class="field"><label class="field__label" for="nds">Observações <span class="opt">(opcional)</span></label><textarea class="textarea" id="nds" name="desc" maxlength="200" placeholder="Defeitos, detalhes, marca."></textarea><span class="field__line"></span></div>
      <label class="check"><input type="checkbox" name="pub" checked><span>Publicar no catálogo agora</span></label>
    </div>
    <footer class="dw__foot"><button type="button" class="btn btn--ghost" data-close>Cancelar</button><button class="btn" type="submit">Registrar peça</button></footer>
  </form>`, (el, close) => {
    const f = $("form", el);
    bindRating(el); bindDD(el);
    $$('input[name="cat"]', f).forEach((r) => r.addEventListener("change", () => { const s = CATS[f.cat.value].sizes; fillDD($("[data-dd]", el), s.map((x) => ({ v: x, l: x })), s[Math.floor(s.length / 2)]); }));
    f.nome.addEventListener("input", () => f.nome.closest(".field").classList.remove("is-invalid"));
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const nome = f.nome.value.trim();
      if (!nome) { f.nome.closest(".field").classList.add("is-invalid"); f.nome.focus(); return; }
      const doador = f.doador.value.trim() || "Balcão";
      state.others.unshift({ id: nextId++, ong: ong().id, nome, cat: f.cat.value, tam: f.tam.value, cond: +f.cond.value, status: f.pub.checked ? "Disponível" : "Em triagem", dias: 0, doador, bairro: doador === "Balcão" ? "" : ong().bairro, desc: f.desc.value.trim(), img: "" });
      close(); toast("Peça registrada no estoque."); render();
    });
  });
}

/* Retiradas */
function oretiradas() {
  const res = reservasOng(), done = ongAll().filter((i) => i.status === "Doado").sort((a, b) => delivAgo(a) - delivAgo(b));
  return ashell("oretiradas", { t: "Retiradas", s: `${plural(res.length, "peça aguarda", "peças aguardam")} retirada · prazo de ${PICKUP.prazo} dias após a reserva` }, `
    <section class="verify reveal" style="--i:1">
      <div><h2>Conferir código</h2><p>Peça o código de retirada e um documento com foto.</p></div>
      <form id="vf" class="verify__form" novalidate><label class="verify__in"><span class="sr">Código de retirada</span><input name="codigo" placeholder="BNV-0000" maxlength="8" autocomplete="off" spellcheck="false"></label><button class="btn" type="submit">Conferir</button></form>
      <div id="vres" class="verify__res" aria-live="polite"></div>
    </section>
    <section class="panel panel--flush reveal" style="--i:2">
      <div class="panel__head panel__head--pad"><h2>Aguardando retirada</h2><span class="panel__count">${res.length || ""}</span></div>
      ${res.length ? `<div class="tblwrap"><table class="tbl">
        <thead><tr><th>Peça</th><th>Beneficiário</th><th>Código</th><th class="c-opt">Reservado</th><th>Prazo</th><th class="c-act"><span class="sr">Ações</span></th></tr></thead>
        <tbody>${res.map((r) => `<tr data-item="${r.it.id}" tabindex="0">
          <td><span class="piece"><span class="piece__pic">${photo(r.it)}</span><span><b>${esc(r.it.nome)}</b><small>${CATS[r.it.cat].label} ${esc(r.it.tam)}</small></span></span></td>
          <td>${esc(whoOf(r))}</td><td><span class="code">${r.code}</span></td><td class="c-opt c-num">${dateAgo(r.ha)}</td>
          <td><span class="due ${leftOf(r) <= 1 ? "is-late" : ""}">${leftTxt(r)}</span><small class="due__d">até ${dateAgo(-leftOf(r))}</small></td>
          <td class="c-act"><button class="btn btn--sm" type="button" data-deliver="${r.it.id}">Confirmar entrega</button><button class="btn btn--ghost btn--sm" type="button" data-release="${r.it.id}">Liberar</button></td>
        </tr>`).join("")}</tbody></table></div>` : `<div class="tempty"><b>Nenhuma peça reservada agora</b><span>As reservas feitas pelos beneficiários aparecem aqui.</span></div>`}
    </section>
    <section class="panel panel--flush reveal" style="--i:3">
      <div class="panel__head panel__head--pad"><h2>Entregas recentes</h2><span class="panel__sub">${plural(done.length, "entrega", "entregas")} no histórico</span></div>
      <div class="tblwrap"><table class="tbl">
        <thead><tr><th>Peça</th><th>Entregue a</th><th class="c-opt">Retirada</th><th>Data</th></tr></thead>
        <tbody>${done.slice(0, 8).map((i) => `<tr data-item="${i.id}" tabindex="0"><td><span class="piece"><span class="piece__pic">${photo(i)}</span><span><b>${esc(i.nome)}</b><small>#${i.id}</small></span></span></td><td>${esc(receiverOf(i))}</td><td class="c-opt">${i.resgate ? plural(i.resgate, "dia após reservar", "dias após reservar") : "—"}</td><td class="c-num">${dateAgo(delivAgo(i))}</td></tr>`).join("")}</tbody></table></div>
    </section>`);
}
function verifyCode(raw) {
  const v = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!v) return `<p class="vres vres--no">Digite o código que a pessoa recebeu.</p>`;
  const code = "BNV-" + v.replace(/^BNV/, "");
  const r = reservasOng().find((x) => x.code === code);
  if (r) return `<div class="vres vres--ok"><span class="vres__pic">${photo(r.it)}</span><div class="vres__txt"><b>${esc(r.it.nome)}</b><small>Reservado por ${esc(whoOf(r))} · ${CATS[r.it.cat].label} ${esc(r.it.tam)}</small><em class="${leftOf(r) <= 1 ? "is-late" : ""}">${leftTxt(r)}</em></div><button class="btn" type="button" data-deliver="${r.it.id}">Confirmar entrega</button></div>`;
  const used = state.pedidos.find((x) => x.code === code && !x.ativo);
  return used ? `<p class="vres vres--no">O código ${code} já foi usado. A peça foi entregue a ${esc(whoOf(used))}.</p>` : `<p class="vres vres--no">Nenhuma reserva com o código ${esc(code)} nesta ONG. Confira os números com a pessoa.</p>`;
}

/* Relatórios */
const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const receiverBairro = (it) => it.quemBairro || state.cadastros.find((c) => c.nome === receiverOf(it))?.bairro || "Outros";
function orelatorios() {
  const days = state.oPeriod, nw = days / 7, all = ongAll();
  const s = periodStats(days), p2 = periodStats(days * 2), prev = { in: p2.in - s.in, out: p2.out - s.out, families: Math.max(0, p2.families - s.families) };
  const wk = weekly(nw), got = all.filter((i) => i.dias < days), gone = all.filter((i) => i.status === "Doado" && delivAgo(i) < days);
  const avg = avgCond(got);
  const byCat = Object.entries(CATS).map(([k, c]) => ({ k, label: c.label, n: got.filter((i) => i.cat === k).length, color: CAT_COLOR[k] }));
  const byCond = [5, 4, 3, 2, 1].map((n) => ({ label: CONDICOES[n - 1], n: got.filter((i) => i.cond === n).length }));
  const pick = [1, 2, 3, 4, 5, 6, 7].map((d) => ({ label: d === 7 ? "7+" : String(d), tip: d === 7 ? "7 dias ou mais" : plural(d, "dia", "dias"), n: gone.filter((i) => i.resgate && (d === 7 ? i.resgate >= 7 : i.resgate === d)).length }));
  const wday = [1, 2, 3, 4, 5, 6, 0].map((d) => ({ label: WEEKDAYS[d], n: gone.filter((i) => new Date(Date.now() - delivAgo(i) * DAY).getDay() === d).length }));
  const bairros = Object.entries(gone.reduce((m, i) => { const b = receiverBairro(i); m[b] = (m[b] || 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([label, n]) => ({ label, n }));
  const donors = Object.values(got.reduce((m, i) => { const k = donorName(i); (m[k] ||= { nome: k, bairro: i.bairro || state.profile.bairro, n: 0, last: 1e9 }); m[k].n++; m[k].last = Math.min(m[k].last, i.dias); return m; }, {})).sort((a, b) => b.n - a.n || a.last - b.last).slice(0, 5);
  const people = Object.values(gone.reduce((m, i) => { const k = receiverOf(i); (m[k] ||= { nome: k, bairro: receiverBairro(i), n: 0, last: 1e9 }); m[k].n++; m[k].last = Math.min(m[k].last, delivAgo(i)); return m; }, {})).sort((a, b) => b.n - a.n || a.last - b.last).slice(0, 5);
  const topD = Math.max(1, ...donors.map((d) => d.n)), topP = Math.max(1, ...people.map((d) => d.n));
  const rank = (list, top, extra) => `<ol class="rank">${list.map((d, i) => `<li><span class="rank__n">${i + 1}</span><span class="pwho__av">${initials(d.nome)}</span><span class="rank__t"><b>${esc(d.nome)}</b><small>${esc(d.bairro)} · ${extra(d)}</small></span><span class="rank__bar"><i style="--w:${(d.n / top) * 100}%"></i></span><b class="rank__v">${d.n}</b></li>`).join("") || `<li class="rank__none">Sem registros neste período.</li>`}</ol>`;
  return ashell("orelatorios", { t: "Relatórios", s: `Movimento da ${esc(ong().nome)} nas últimas ${nw} semanas, comparado ao período anterior.`, a: `<div class="segc" role="group" aria-label="Período">${[28, 84, 182].map((d) => `<button type="button" data-period="${d}" aria-pressed="${days === d}">${d / 7} semanas</button>`).join("")}</div><button class="btn btn--ghost btn--sm" type="button" data-act="csv">Exportar CSV</button>` }, `
    <section class="akpis akpis--5 reveal" style="--i:1">
      ${kpiTile({ l: "Peças recebidas", n: s.in, delta: pctDelta(s.in, prev.in), c: " vs. anterior", vals: wk.map((w) => w.in), color: SERIES.in })}
      ${kpiTile({ l: "Peças entregues", n: s.out, delta: pctDelta(s.out, prev.out), c: " vs. anterior", vals: wk.map((w) => w.out), color: SERIES.out })}
      ${kpiTile({ l: "Famílias atendidas", n: s.families, delta: pctDelta(s.families, prev.families), c: " vs. anterior" })}
      ${kpiTile({ l: "Retiradas no prazo", n: `${s.onTime}`, unit: "%", c: `Prazo atual de ${PICKUP.prazo} dias` })}
      ${kpiTile({ l: "Tempo até a retirada", n: fmt1(s.pick), unit: " dias", c: "Média entre reservar e retirar" })}
    </section>
    <section class="panel reveal" style="--i:2">
      <div class="panel__head"><h2>Entradas e entregas por semana</h2><span class="panel__sub">Passe o mouse para ver cada semana</span></div>
      ${lineChart(wk, series2, "Entradas e entregas por semana")}
    </section>
    <div class="agrid agrid--3 reveal" style="--i:3">
      <section class="panel"><div class="panel__head"><h2>Recebido por tipo</h2></div>${donut(byCat, "recebidas")}</section>
      <section class="panel"><div class="panel__head"><h2>Condição das peças</h2><span class="panel__sub">Média ${fmt1(avg)} de 5</span></div>${hbars(byCond)}</section>
      <section class="panel"><div class="panel__head"><h2>Dias até a retirada</h2></div>${colChart(pick, { mark: PICKUP.prazo, markLabel: `prazo de ${PICKUP.prazo} dias` })}</section>
    </div>
    <div class="agrid agrid--even reveal" style="--i:4">
      <section class="panel"><div class="panel__head"><h2>Entregas por dia da semana</h2></div>${colChart(wday)}</section>
      <section class="panel"><div class="panel__head"><h2>Bairros atendidos</h2><span class="panel__sub">${plural(gone.length, "entrega", "entregas")}</span></div>${hbars(bairros)}</section>
    </div>
    <div class="agrid agrid--even reveal" style="--i:5">
      <section class="panel"><div class="panel__head"><h2>Doadores que mais ajudaram</h2></div>${rank(donors, topD, (d) => `última ${dateAgo(d.last)}`)}</section>
      <section class="panel"><div class="panel__head"><h2>Famílias mais atendidas</h2></div>${rank(people, topP, (d) => `última ${dateAgo(d.last)}`)}</section>
    </div>`);
}

/* Perfil da ONG */
function operfil() {
  const o = ong(), all = ongAll(), ed = state.oEdit, avg = avgCond(all), op = openNow(o);
  const gone = all.filter((i) => i.status === "Doado"), disp = stockItems().filter((i) => i.status === "Disponível");
  const donors = new Set(all.map(donorName)).size, fams = new Set(gone.map(receiverOf)).size;
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, c: all.filter((i) => i.cond === n).length }));
  const fld = (k, l, v) => `<div class="field"><label class="field__label" for="p${k}">${l}</label><input class="input" id="p${k}" name="${k}" value="${esc(v)}"><span class="field__line"></span><span class="field__err">Preencha este campo.</span></div>`;
  return ashell("operfil", { t: "Perfil da ONG", a: ed ? "" : `<button class="btn btn--sm" type="button" data-act="oedit">${ph("pencil-simple", 18)}Editar perfil</button>` }, `
    <section class="ocover reveal" style="--i:1">
      <div class="map ocover__map" id="omap" tabindex="0" aria-label="Localização da ONG no mapa">
        <div class="mapk__ui map__zoom"><button type="button" data-zoom="1" aria-label="Aproximar">${ph("plus", 20)}</button><button type="button" data-zoom="-1" aria-label="Afastar">${ph("minus", 20)}</button></div>
        ${ed ? `<p class="ocover__hint">${ph("map-pin", 18)}Toque no mapa para mudar o ponto de retirada</p>` : ""}
        <span class="map__attr"><a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> · dados <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></span>
      </div>
      <div class="ocover__id">
        <span class="ocover__logo">${ongInitials(o)}</span>
        <div class="ocover__name"><h2>${esc(o.nome)}</h2><p>${esc(o.bairro)}, Recife · na Benevo desde ${esc(o.desde)}</p><span class="today__st ${op.on ? "is-on" : ""}">${op.txt}</span></div>
        <div class="ocover__score"><span class="ocover__avg">${fmt1(avg)}</span><div>${stars(Math.round(avg))}<small>Média das peças · ${plural(all.length, "avaliação", "avaliações")}</small></div></div>
      </div>
    </section>
    <section class="akpis reveal" style="--i:2">
      ${kpiTile({ l: "Peças recebidas", n: all.length, c: "desde a entrada na Benevo" })}
      ${kpiTile({ l: "Peças entregues", n: gone.length, c: `${Math.round((gone.length / Math.max(1, all.length)) * 100)}% do que chegou` })}
      ${kpiTile({ l: "Famílias atendidas", n: fams, c: "com pelo menos uma retirada" })}
      ${kpiTile({ l: "Doadores", n: donors, c: "pessoas que doaram aqui" })}
    </section>
    <div class="agrid agrid--even reveal" style="--i:3">
      <section class="panel">
        <div class="panel__head"><h2>${ed ? "Editar informações" : "Informações"}</h2></div>
        ${ed ? `<form id="of" class="oform" novalidate>
          ${fld("nome", "Nome da ONG", o.nome)}
          <div class="form2">${fld("end", "Endereço", o.end)}${fld("bairro", "Bairro", o.bairro)}</div>
          ${fld("horario", "Horário de atendimento", o.horario)}
          <div class="form2">${fld("telefone", "Telefone", o.telefone)}${fld("email", "E-mail", o.email)}</div>
          <div class="field"><label class="field__label" for="pdesc">Sobre a ONG</label><textarea class="textarea" id="pdesc" name="desc" maxlength="280">${esc(o.desc)}</textarea><span class="field__line"></span></div>
          <div class="detail__actions"><button class="btn btn--ghost" type="button" data-act="ocancel">Cancelar</button><button class="btn" type="submit">Salvar alterações</button></div>
        </form>` : `<p class="oabout">${esc(o.desc)}</p><dl class="dl dl--rows">
          <div><dt>${ph("map-pin", 18)}Endereço</dt><dd>${esc(o.end)}</dd></div><div><dt>${ph("clock", 18)}Horário</dt><dd>${esc(o.horario)}</dd></div>
          <div><dt>${ph("phone", 18)}Telefone</dt><dd>${esc(o.telefone)}</dd></div><div><dt>${ph("envelope-simple", 18)}E-mail</dt><dd>${esc(o.email)}</dd></div>
          <div><dt>${ph("user", 18)}Responsável</dt><dd><a class="link" href="#/ong/conta">${esc(state.oStaff.nome)}</a> · ${esc(state.oStaff.cargo)}</dd></div></dl>`}
      </section>
      <section class="panel">
        <div class="panel__head"><h2>Como as famílias veem a ONG</h2></div>
        <div class="opub">
          <p class="map__card-k">${esc(o.bairro)} · 2,4 km de você</p>
          <h3>${esc(o.nome)}</h3>
          <dl class="map__dl"><div><dt>Endereço</dt><dd>${esc(o.end)}</dd></div><div><dt>Funciona</dt><dd>${esc(o.horario)}</dd></div></dl>
          ${disp.length ? `<div class="map__stock"><span>${plural(disp.length, "item disponível", "itens disponíveis")}</span><div class="map__thumbs">${disp.slice(0, 5).map((i) => `<span class="map__thumb">${photo(i)}</span>`).join("")}</div></div>` : `<p class="map__none">Sem itens disponíveis agora.</p>`}
          <div class="map__acts"><span class="btn btn--sm is-fake">Escolher esta ONG</span><span class="btn btn--ghost btn--sm is-fake">Como chegar</span></div>
        </div>
        <h3 class="oqual">Qualidade das peças recebidas</h3>
        <ul class="oqual__list">${dist.map((d) => `<li><span>${stars(d.n, "stars--sm")}</span><span class="hb__t"><i style="--w:${(d.c / Math.max(1, ...dist.map((x) => x.c))) * 100}%"></i></span><b>${d.c}</b></li>`).join("")}</ul>
      </section>
    </div>
    <section class="panel reveal" style="--i:4">
      <div class="panel__head"><h2>Peças disponíveis agora</h2><a class="link" href="#/ong/estoque">Ver estoque</a></div>
      ${disp.length ? `<div class="oshelf">${disp.slice(0, 6).map((i) => `<button class="oshelf__i" type="button" data-item="${i.id}"><span class="oshelf__pic">${photo(i)}</span><b>${esc(i.nome)}</b><small>${CATS[i.cat].label} · ${esc(i.tam)}</small></button>`).join("")}</div>` : `<p class="panel__empty">Nenhuma peça disponível no momento.</p>`}
    </section>
    <section class="panel reveal" style="--i:5">
      <div class="panel__head"><h2>Regras de retirada</h2></div>
      <div class="rules">
        <div class="rule"><span><b>Prazo para retirar</b><small>Depois disso a reserva é liberada para outra família.</small></span>
          <div class="segc" role="group" aria-label="Prazo">${[3, 5, 7].map((d) => `<button type="button" data-prazo="${d}" aria-pressed="${o.prazo === d}">${d} dias</button>`).join("")}</div></div>
        <div class="rule"><span><b>Reservas por família</b><small>Quantas peças cada família pode ter reservadas ao mesmo tempo.</small></span>
          <div class="segc" role="group" aria-label="Limite">${[2, 3, 5].map((d) => `<button type="button" data-limite="${d}" aria-pressed="${o.limite === d}">${d} peças</button>`).join("")}</div></div>
        <div class="rule"><span><b>Meta de entregas por mês</b><small>Aparece na visão geral para acompanhar o ritmo da equipe.</small></span>
          <div class="segc" role="group" aria-label="Meta">${[10, 15, 25].map((d) => `<button type="button" data-meta="${d}" aria-pressed="${o.meta === d}">${d} peças</button>`).join("")}</div></div>
        <label class="rule"><span><b>Exigir documento com foto</b><small>A equipe confere o documento junto com o código.</small></span><span class="switch"><input type="checkbox" data-doc ${o.exigeDoc ? "checked" : ""}><i></i></span></label>
      </div>
    </section>`);
}
function mountOperfil() {
  const o = ong(), ed = state.oEdit, draft = { ll: [o.lat, o.lng] };
  const M = makeMap($("#omap"), { onTap: ed ? (ll) => { draft.ll = ll; pin.move(ll); } : null });
  const pin = M.add({ ll: draft.ll, cls: "is-cur has-n", html: `<span class="pin__b pin__b--static">${PIN_SVG}</span>` });
  M.set(draft.ll, 15.2);
  $$("[data-zoom]", $("#omap")).forEach((b) => b.addEventListener("click", () => M.zoomAnim(Math.round(M.zoom) + +b.dataset.zoom)));
  $('[data-act="oedit"]')?.addEventListener("click", () => { state.oEdit = true; render(); });
  $('[data-act="ocancel"]')?.addEventListener("click", () => { state.oEdit = false; render(); });
  const f = $("#of");
  f?.addEventListener("input", (e) => e.target.closest(".field")?.classList.remove("is-invalid"));
  f?.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = {}; let ok = true;
    ["nome", "end", "bairro", "horario", "telefone", "email"].forEach((k) => { const x = f[k].value.trim(); f[k].closest(".field").classList.toggle("is-invalid", !x); if (!x) ok = false; v[k] = x; });
    if (!ok) return;
    Object.assign(o, v, { desc: f.desc.value.trim(), lat: draft.ll[0], lng: draft.ll[1] });
    state.oEdit = false; logAct("Você atualizou o perfil da ONG", "pencil-simple"); toast("Perfil da ONG atualizado."); render();
  });
  const seg = (attr, key, msg) => $$(`[data-${attr}]`).forEach((b) => b.addEventListener("click", () => { o[key] = +b.dataset[attr]; $$(`[data-${attr}]`).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); toast(msg(o[key])); }));
  seg("prazo", "prazo", (v) => `Prazo de retirada: ${v} dias.`);
  seg("limite", "limite", (v) => `Limite: ${v} reservas por família.`);
  seg("meta", "meta", (v) => `Meta: ${v} entregas por mês.`);
  $("[data-doc]").addEventListener("change", (e) => { o.exigeDoc = e.target.checked; toast(o.exigeDoc ? "Documento com foto passa a ser exigido." : "Documento com foto deixa de ser exigido."); });
}

/* Minha conta (coordenadora) */
function oconta() {
  const s = state.oStaff, ed = state.oStaffEdit, o = ong();
  const mine = state.oLog.filter((l) => l.ong === o.id);
  const fld = (k, l, v, type = "text") => `<div class="field"><label class="field__label" for="s${k}">${l}</label><input class="input" id="s${k}" name="${k}" type="${type}" value="${esc(v)}"><span class="field__line"></span><span class="field__err">Preencha este campo.</span></div>`;
  return ashell("oconta", { t: "Minha conta", a: ed ? "" : `<button class="btn btn--sm" type="button" data-act="sedit">${ph("pencil-simple", 18)}Editar dados</button>` }, `
    <section class="acct2 reveal" style="--i:1">
      <label class="acct2__av" title="Trocar foto">${s.foto ? `<img src="${esc(s.foto)}" alt="">` : initials(s.nome)}<span class="acct2__cam">${ph("camera", 22)}</span><input type="file" id="sfoto" accept="image/*" hidden></label>
      <div class="acct2__txt"><h2>${esc(s.nome)}</h2><p>${esc(s.cargo)} na ${esc(o.nome)}</p><small>Na equipe desde ${esc(s.desde)} · acesso completo ao painel</small></div>
      <div class="acct2__stats"><div><b>${mine.length}</b><small>ações hoje</small></div><div><b>${state.cadastros.filter((c) => c.status === "Aprovado").length}</b><small>cadastros aprovados</small></div><div><b>${state.oTeam.length}</b><small>pessoas na equipe</small></div></div>
    </section>
    <div class="agrid agrid--even reveal" style="--i:2">
      <section class="panel">
        <div class="panel__head"><h2>Dados pessoais</h2></div>
        ${ed ? `<form id="sf" class="oform" novalidate>${fld("nome", "Nome completo", s.nome)}<div class="form2">${fld("cargo", "Cargo", s.cargo)}${fld("telefone", "Telefone", s.telefone, "tel")}</div>${fld("email", "E-mail", s.email, "email")}
          <div class="detail__actions"><button class="btn btn--ghost" type="button" data-act="scancel">Cancelar</button><button class="btn" type="submit">Salvar dados</button></div></form>`
        : `<dl class="dl dl--rows"><div><dt>${ph("user", 18)}Nome</dt><dd>${esc(s.nome)}</dd></div><div><dt>${ph("shield-check", 18)}Cargo</dt><dd>${esc(s.cargo)}</dd></div><div><dt>${ph("envelope-simple", 18)}E-mail</dt><dd>${esc(s.email)}</dd></div><div><dt>${ph("phone", 18)}Telefone</dt><dd>${esc(s.telefone)}</dd></div></dl>`}
      </section>
      <section class="panel">
        <div class="panel__head"><h2>Avisos</h2></div>
        <div class="rules">
          ${[["cad", "Novos cadastros", "Quando uma família pedir para entrar na ONG."], ["venc", "Reservas vencendo", "Um dia antes de o prazo de retirada acabar."], ["parada", "Peças paradas", "Peças sem reserva há mais de 30 dias."], ["resumo", "Resumo semanal por e-mail", "Toda segunda, com os números da semana."]].map(([k, t, d]) => `<label class="rule"><span><b>${t}</b><small>${d}</small></span><span class="switch"><input type="checkbox" data-notif="${k}" ${s.notif[k] ? "checked" : ""}><i></i></span></label>`).join("")}
        </div>
      </section>
    </div>
    <section class="panel panel--flush reveal" style="--i:3">
      <div class="panel__head panel__head--pad"><h2>Equipe da ONG</h2><button class="btn btn--sm panel__btn" type="button" data-act="invite">${ph("plus", 18)}Convidar pessoa</button></div>
      <div class="tblwrap"><table class="tbl"><thead><tr><th>Pessoa</th><th>Função</th><th class="c-opt">Pode acessar</th><th>Último acesso</th></tr></thead>
        <tbody>${state.oTeam.map((m) => `<tr><td><span class="pwho"><span class="pwho__av">${initials(m.nome)}</span><span><b>${esc(m.nome)}</b><small>${esc(m.email)}</small></span></span></td><td>${esc(m.funcao)}</td><td class="c-opt">${esc(m.acesso)}</td><td class="c-num">${m.convite ? `<span class="st st--Pendente">Convite enviado</span>` : esc(m.ativo)}</td></tr>`).join("")}</tbody></table></div>
    </section>
    <div class="agrid agrid--even reveal" style="--i:4">
      <section class="panel">
        <div class="panel__head"><h2>Suas ações de hoje</h2></div>
        ${mine.length ? `<ul class="feed">${mine.slice(0, 6).map((l) => `<li><span class="feed__ic">${ph(l.icon, 18)}</span><span class="feed__txt">${l.txt}</span><time>${new Date(l.t).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</time></li>`).join("")}</ul>` : `<p class="panel__empty">Quando você aprovar cadastros, liberar reservas ou mudar o perfil, as ações aparecem aqui.</p>`}
      </section>
      <section class="panel">
        <div class="panel__head"><h2>Acesso e segurança</h2></div>
        <div class="rules">
          <div class="rule"><span><b>Senha</b><small>Alterada há 3 meses.</small></span><button class="btn btn--ghost btn--sm" type="button" data-act="pwd">Alterar senha</button></div>
          <div class="rule"><span><b>Aparelhos conectados</b><small>Este computador e um celular Android.</small></span><button class="btn btn--ghost btn--sm" type="button" data-act="out">Sair dos outros</button></div>
        </div>
      </section>
    </div>`);
}
function inviteForm() {
  modal(`<form class="confirm" novalidate><h2>Convidar para a equipe</h2><p>A pessoa recebe um e-mail para criar o acesso ao painel da ${esc(ong().nome)}.</p>
    <div class="field"><label class="field__label" for="inm">Nome</label><input class="input" id="inm" name="nome" maxlength="50"><span class="field__line"></span><span class="field__err">Informe o nome.</span></div>
    <div class="field"><label class="field__label" for="iem">E-mail</label><input class="input" id="iem" name="email" type="email" maxlength="60"><span class="field__line"></span><span class="field__err">Informe um e-mail válido.</span></div>
    <div class="field"><span class="field__label">Função</span>${dd("funcao", [{ v: "Voluntário", l: "Voluntário · estoque e retiradas" }, { v: "Assistente social", l: "Assistente social · cadastros" }, { v: "Coordenação", l: "Coordenação · tudo" }], "Voluntário", "Função")}</div>
    <div class="detail__actions"><button class="btn btn--ghost" type="button" data-close>Cancelar</button><button class="btn" type="submit">Enviar convite</button></div></form>`, (el, close) => {
    const f = $("form", el); bindDD(el);
    f.addEventListener("input", (e) => e.target.closest(".field")?.classList.remove("is-invalid"));
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const nome = f.nome.value.trim(), email = f.email.value.trim(), okE = /^\S+@\S+\.\S+$/.test(email);
      f.nome.closest(".field").classList.toggle("is-invalid", !nome); f.email.closest(".field").classList.toggle("is-invalid", !okE);
      if (!nome || !okE) return;
      const fn = f.funcao.value;
      state.oTeam.push({ nome, email, funcao: fn, acesso: { "Voluntário": "Estoque e retiradas", "Assistente social": "Cadastros", "Coordenação": "Tudo" }[fn], convite: true });
      logAct(`Você convidou <b>${esc(nome)}</b> para a equipe`, "envelope-simple");
      close(); toast("Convite enviado para " + email + "."); render();
    });
  });
}
function mountOconta() {
  const s = state.oStaff;
  $('[data-act="sedit"]')?.addEventListener("click", () => { state.oStaffEdit = true; render(); });
  $('[data-act="scancel"]')?.addEventListener("click", () => { state.oStaffEdit = false; render(); });
  const f = $("#sf");
  f?.addEventListener("input", (e) => e.target.closest(".field")?.classList.remove("is-invalid"));
  f?.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = {}; let ok = true;
    ["nome", "cargo", "telefone", "email"].forEach((k) => { const x = f[k].value.trim(), bad = !x || (k === "email" && !/^\S+@\S+\.\S+$/.test(x)); f[k].closest(".field").classList.toggle("is-invalid", bad); if (bad) ok = false; v[k] = x; });
    if (!ok) return;
    const me0 = state.oTeam.find((m) => m.nome === s.nome); Object.assign(s, v); if (me0) Object.assign(me0, { nome: v.nome, email: v.email, funcao: v.cargo });
    state.oStaffEdit = false; toast("Dados atualizados."); render();
  });
  $("#sfoto").addEventListener("change", (e) => { const file = e.target.files[0]; if (!file) return; s.foto = URL.createObjectURL(file); toast("Foto atualizada."); render(); });
  $$("[data-notif]").forEach((c) => c.addEventListener("change", () => { s.notif[c.dataset.notif] = c.checked; toast(c.checked ? "Aviso ligado." : "Aviso desligado."); }));
  $('[data-act="invite"]').addEventListener("click", inviteForm);
  $('[data-act="pwd"]').addEventListener("click", () => toast(`Enviamos um link para alterar a senha em ${s.email}.`));
  $('[data-act="out"]').addEventListener("click", () => toast("Os outros aparelhos foram desconectados."));
}

/* Ligações de cada tela do painel */
function bindAdm(scope = document) {
  $$("[data-person]", scope).forEach((r) => {
    const go = () => openPerson(r.dataset.person);
    r.addEventListener("click", (e) => { if (!e.target.closest("button, input") || e.target.closest("[data-person]") === e.target) go(); });
    if (r.tagName === "TR") r.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target === r) go(); });
  });
  $$("[data-item]", scope).forEach((r) => {
    r.addEventListener("click", (e) => { if (!e.target.closest("button") || e.target === r) openStock(r.dataset.item); });
    if (r.tagName === "TR") r.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target === r) openStock(r.dataset.item); });
  });
  $$("[data-approve]", scope).forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); approve(+b.dataset.approve); }));
  $$("[data-refuse]", scope).forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); confirmRefuse(b.dataset.refuse); }));
  $$("[data-deliver]", scope).forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); confirmDeliver(b.dataset.deliver); }));
  $$("[data-release]", scope).forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); releaseRes(b.dataset.release); }));
  $$("tr [data-pick], [data-all]", scope).forEach((c) => c.addEventListener("click", (e) => e.stopPropagation()));
}
function bindChart(scope = document) {
  const later = (fn) => requestAnimationFrame(() => requestAnimationFrame(fn));
  $$(".lc2", scope).forEach((ch) => {
    const D = JSON.parse(ch.dataset.lc), tip = $(".lc2__tip", ch), cross = $(".lc2__cross", ch), plot = $(".lc2__plot", ch);
    const show = (i) => {
      $$(".lc2__dots i", ch).forEach((d) => d.classList.toggle("is-on", +d.dataset.i === i));
      const x = parseFloat($(`.lc2__hit [data-i="${i}"]`, ch).style.left);
      cross.style.left = x + "%"; cross.hidden = false;
      tip.innerHTML = `<b>${D.l[i]}</b>` + D.s.map((s) => `<span><i style="background:${s.color}"></i>${s.label}<em>${s.v[i]}</em></span>`).join("");
      tip.hidden = false;
      const pw = plot.clientWidth, px = (x / 100) * pw, tw = tip.offsetWidth;
      tip.style.left = (px + 16 + tw > pw ? Math.max(0, px - tw - 16) : px + 16) + "px";
    };
    const hide = () => { tip.hidden = true; cross.hidden = true; $$(".lc2__dots i", ch).forEach((d) => d.classList.remove("is-on")); };
    $$(".lc2__hit span", ch).forEach((s) => { s.addEventListener("mouseenter", () => show(+s.dataset.i)); s.addEventListener("click", () => show(+s.dataset.i)); });
    $(".lc2__hit", ch).addEventListener("mouseleave", hide);
    later(() => ch.classList.add("is-drawn"));
  });
  $$(".dn", scope).forEach((dn) => {
    const hl = (k) => $$(".dn__seg, .dn__legend li", dn).forEach((s) => s.classList.toggle("is-dim", !!k && s.dataset.k !== k));
    $$(".dn__seg, .dn__legend li", dn).forEach((e) => { e.addEventListener("mouseenter", () => hl(e.dataset.k)); e.addEventListener("mouseleave", () => hl(null)); });
    later(() => dn.classList.add("is-drawn"));
  });
  $$(".hb, .cc, .oqual__list, .rank, .gring", scope).forEach((h) => later(() => h.classList.add("is-drawn")));
}
function mountAdm(view) {
  bindAdm(); bindChart();
  $$('[data-act="new-item"]').forEach((b) => b.addEventListener("click", newItem));
  $$('[data-act="csv"]').forEach((b) => b.addEventListener("click", exportCsv));

  if (view === ocadastros) {
    const f = state.oCad, sel = new Set();
    const bulk = () => { $("#bulk").hidden = !sel.size; $("#bulkn").textContent = plural(sel.size, "selecionado", "selecionados"); };
    const redo = () => {
      sel.clear(); bulk();
      const box = $("#ctbl"); box.innerHTML = cadTable(cadRows()); bindAdm(box);
      $$("[data-pick]", box).forEach((c) => c.addEventListener("change", () => { c.checked ? sel.add(+c.dataset.pick) : sel.delete(+c.dataset.pick); c.closest("tr").classList.toggle("is-sel", c.checked); bulk(); }));
      $("[data-all]", box)?.addEventListener("change", (e) => { $$("[data-pick]", box).forEach((c) => { c.checked = e.target.checked; c.dispatchEvent(new Event("change")); }); });
    };
    redo();
    $$("[data-tab]").forEach((b) => b.addEventListener("click", () => { f.tab = b.dataset.tab; $$("[data-tab]").forEach((x) => x.setAttribute("aria-selected", String(x === b))); redo(); }));
    $("#cq").addEventListener("input", (e) => { f.q = e.target.value; redo(); });
    $('[data-bulk="approve"]').addEventListener("click", () => approve([...sel]));
    $('[data-bulk="clear"]').addEventListener("click", redo);
  }

  if (view === oestoque) {
    const f = state.oFilter;
    const redo = () => {
      const box = $("#stbl"); box.innerHTML = stockTable(stockRows()); bindAdm(box);
      $$("[data-sortk]", box).forEach((b) => b.addEventListener("click", () => { const k = b.dataset.sortk; state.oSort = { k, dir: state.oSort.k === k ? -state.oSort.dir : k === "nome" ? 1 : k === "dias" ? 1 : -1 }; redo(); }));
      $("[data-more]", box)?.addEventListener("click", () => { state.oLimit += 30; redo(); });
      $('[data-act="clear"]', box)?.addEventListener("click", () => { Object.assign(f, { cat: "todas", status: "estoque", q: "" }); render(); });
    };
    redo();
    $$("[data-cat]").forEach((b) => b.addEventListener("click", () => { f.cat = b.dataset.cat; state.oLimit = 30; $$("[data-cat]").forEach((x) => x.setAttribute("aria-selected", String(x === b))); redo(); }));
    $("#q").addEventListener("input", (e) => { f.q = e.target.value; state.oLimit = 30; redo(); });
    $('input[name="st"]').addEventListener("change", (e) => { f.status = e.target.value; state.oLimit = 30; redo(); });
  }

  if (view === oretiradas) {
    const vf = $("#vf"), inp = vf.codigo;
    inp.addEventListener("input", () => { const v = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^BNV/, "").slice(0, 4); inp.value = v ? "BNV-" + v : ""; });
    vf.addEventListener("submit", (e) => { e.preventDefault(); const box = $("#vres"); box.innerHTML = verifyCode(inp.value); bindAdm(box); });
  }

  if (view === orelatorios) $$("[data-period]").forEach((b) => b.addEventListener("click", () => { state.oPeriod = +b.dataset.period; render(); }));
  if (view === operfil) mountOperfil();
  if (view === oconta) mountOconta();
}

/* ---------- Roteamento ---------- */
const routes = { "/": entry, "/doador": home, "/doador/doacoes": doacoes, "/doador/impacto": impacto, "/doador/perfil": perfil, "/doador/doar": doar,
  "/beneficiario": bhome, "/beneficiario/catalogo": catalogo, "/beneficiario/pedidos": pedidos, "/beneficiario/perfil": bperfil, "/doador/ongs": ongs, "/beneficiario/ongs": ongs,
  "/ong": ohome, "/ong/cadastros": ocadastros, "/ong/estoque": oestoque, "/ong/retiradas": oretiradas, "/ong/relatorios": orelatorios, "/ong/perfil": operfil, "/ong/conta": oconta };
function paint() {
  const path = location.hash.replace(/^#/, "").split("?")[0] || "/";
  let view = routes[path];
  if (!view || (path !== "/" && (!state.session || !path.startsWith("/" + state.session)))) { if (path !== "/") { location.hash = "#/"; return; } view = entry; }
  root.innerHTML = view();
  document.body.classList.toggle("in-app", view !== entry);
  window.scrollTo(0, 0);
  after(view);
  slideTabIndicator();
}

/* Barrinha da barra inferior: desliza da aba anterior até a atual */
let lastTab = null;
function slideTabIndicator() {
  const tb = document.querySelector(".tabbar"), ind = tb?.querySelector(".tabbar__ind");
  if (!ind || !tb.offsetWidth) return;
  const items = [...tb.querySelectorAll(".tabbar__i")];
  const cur = items.findIndex((a) => a.hasAttribute("aria-current"));
  const x = (i) => items[i].offsetLeft + items[i].offsetWidth / 2;
  if (cur < 0) { ind.style.opacity = "0"; return; }
  ind.style.opacity = "";
  const from = lastTab ?? cur;
  ind.style.transition = "none";
  ind.style.transform = `translateX(${x(from)}px)`;
  ind.getBoundingClientRect();
  ind.style.transition = "";
  requestAnimationFrame(() => { ind.style.transform = `translateX(${x(cur)}px)`; });
  lastTab = cur;
}
function render() {
  if (document.startViewTransition && !reduce) document.startViewTransition(paint);
  else paint();
}

function after(view) {
  $$("[data-count]").forEach(countUp);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    $$(".chart__bar").forEach((b) => (b.style.height = Math.max(b.dataset.h, 5) + "%"));
    $$("[data-len]").forEach((c) => c.setAttribute("stroke-dasharray", `${c.dataset.len} 999`));
  }));
  moveInk();

  if (view === entry) {
    $$(".acct").forEach((b) => b.addEventListener("click", () => {
      b.setAttribute("aria-busy", "true");
      $(".acct__enter", b).textContent = "Entrando...";
      setTimeout(() => { state.session = b.dataset.acct; state.editProfile = false; location.hash = "#/" + b.dataset.acct; }, 650);
    }));
    return;
  }

  const pairs = [[".me__btn", ".me .menu"]];
  const closeAll = () => pairs.forEach(([b, m]) => { $(m)?.classList.remove("is-open"); $(b)?.setAttribute("aria-expanded", "false"); });
  pairs.forEach(([b, m]) => {
    const btn = $(b), menu = $(m); if (!btn) return;
    btn.addEventListener("click", (e) => { e.stopPropagation(); const was = menu.classList.contains("is-open"); closeAll(); if (!was) { menu.classList.add("is-open"); btn.setAttribute("aria-expanded", "true"); } });
  });
  document.addEventListener("click", closeAll, { once: true });
  $('[data-act="switch"]').addEventListener("click", () => { state.session = null; location.hash = "#/"; });

  const wireCards = (scope) => {
    $$(".gcard, .tl, .bub, .pickup__item, .order__pic", scope).forEach((c) => {
      if (c.classList.contains("is-static")) return;
      const open = () => ({ beneficiario: openOffer, ong: openStock }[state.session] || openItem)(c.dataset.id);
      c.addEventListener("click", open);
      c.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), open()));
    });
  };
  wireCards(document); bindDD(document);

  if (view === doacoes) {
    const f = state.filter;
    const redo = () => {
      $("#grid").innerHTML = gridHtml(mine().filter((i) => (f.cat === "todas" || i.cat === f.cat) && (f.status === "todos" || i.status === f.status) && i.nome.toLowerCase().includes(f.q.toLowerCase())));
      wireCards($("#grid"));
      $('[data-act="clear"]')?.addEventListener("click", () => { Object.assign(f, { cat: "todas", status: "todos", q: "" }); render(); });
    };
    redo();
    $$(".pill").forEach((p) => p.addEventListener("click", () => { f.cat = p.dataset.cat; $$(".pill").forEach((x) => x.setAttribute("aria-pressed", String(x === p))); redo(); }));
    $("#q").addEventListener("input", (e) => { f.q = e.target.value; redo(); });
    $('input[name="st"]').addEventListener("change", (e) => { f.status = e.target.value; redo(); });
  }

  if (view === impacto) {
    $$("[data-p]").forEach((b) => b.addEventListener("click", () => { state.period = +b.dataset.p; render(); }));
    $$("[data-goal]").forEach((b) => b.addEventListener("click", () => { state.goal = +b.dataset.goal; render(); }));
    $$(".cat").forEach((a) => a.addEventListener("click", () => { state.filter = { cat: a.dataset.cat, status: "todos", q: "" }; }));
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const ln = $(".lc__line"); if (ln) { const L = Math.ceil(ln.getTotalLength()); ln.style.strokeDasharray = L; ln.style.strokeDashoffset = L; ln.getBoundingClientRect(); }
      $(".lc")?.classList.add("is-drawn");
      $$(".cat__bar i").forEach((b) => (b.style.width = Math.max(b.dataset.w, 3) + "%"));
    }));
  }

  if (view === perfil || view === bperfil) {
    $('[data-act="edit-profile"]')?.addEventListener("click", () => { state.editProfile = true; render(); });
    $('[data-act="cancel-profile"]')?.addEventListener("click", () => { state.editProfile = false; render(); });
    const f = $("#pf");
    if (f) {
      f.addEventListener("input", (e) => e.target.closest(".field")?.classList.remove("is-invalid"));
      f.addEventListener("submit", (e) => {
        e.preventDefault();
        let ok = true;
        const vals = {};
        ["nome", "email", "telefone", "bairro", "cidade"].forEach((k) => {
          const v = f[k].value.trim();
          const bad = !v || (k === "email" && !/^\S+@\S+\.\S+$/.test(v));
          f[k].closest(".field").classList.toggle("is-invalid", bad);
          if (bad) ok = false; else vals[k] = v;
        });
        if (!ok) return;
        Object.assign(me(), vals); state.editProfile = false;
        toast("Perfil atualizado."); render();
      });
    }
    $("#pfoto").addEventListener("change", (e) => { const file = e.target.files[0]; if (!file) return; me().foto = URL.createObjectURL(file); toast("Foto do perfil atualizada."); render(); });
    $$("[data-pref]").forEach((c) => c.addEventListener("change", () => { (state.session === "beneficiario" ? state.bPrefs : state.prefs)[c.dataset.pref] = c.checked; toast("Preferência salva."); }));
  }

  if (view === bhome) {
    $("#bs").addEventListener("submit", (e) => { e.preventDefault(); state.bFilter = { cat: "todas", tm: "todos", ord: "novos", q: e.target.q.value.trim() }; location.hash = "#/beneficiario/catalogo"; });
    $$(".quick__i").forEach((a) => a.addEventListener("click", () => { state.bFilter = { cat: a.dataset.cat, tm: "todos", ord: "novos", q: "" }; }));
    $$("[data-fam]").forEach((a) => a.addEventListener("click", () => { state.bFilter = { cat: "todas", tm: "familia", ord: "novos", q: "" }; }));
  }

  if (view === catalogo) {
    const f = state.bFilter;
    const redo = () => {
      $("#grid").innerHTML = ogridHtml(catList());
      wireCards($("#grid"));
      $('[data-act="clear"]')?.addEventListener("click", () => { state.bFilter = { cat: "todas", tm: "todos", ord: "novos", q: "" }; render(); });
    };
    redo();
    $$(".pill").forEach((p) => p.addEventListener("click", () => { f.cat = p.dataset.cat; $$(".pill").forEach((x) => x.setAttribute("aria-pressed", String(x === p))); redo(); }));
    $("#q").addEventListener("input", (e) => { f.q = e.target.value; redo(); });
    $('input[name="tm"]').addEventListener("change", (e) => { f.tm = e.target.value; redo(); });
    $('input[name="ord"]').addEventListener("change", (e) => { f.ord = e.target.value; redo(); });
  }

  if (view === pedidos) {
    $$("[data-cancel]").forEach((b) => b.addEventListener("click", () => confirmCancel(findItem(b.dataset.cancel))));
  }

  if (view === bperfil) {
    $('[data-act="fam-add"]').addEventListener("click", () => famForm(null));
    $$("[data-fam-edit]").forEach((b) => b.addEventListener("click", () => famForm({ ...state.bProfile.familia[+b.dataset.famEdit] }, +b.dataset.famEdit)));
    $$("[data-fam-del]").forEach((b) => b.addEventListener("click", () => {
      const i = +b.dataset.famDel, m = state.bProfile.familia[i];
      b.closest(".fam__row").classList.add("is-leaving");
      setTimeout(() => { state.bProfile.familia.splice(i, 1); toast(m.nome + " saiu da lista da família."); render(); }, reduce ? 0 : 260);
    }));
  }

  if (view === ongs) mountOngs();
  if (state.session === "ong") mountAdm(view);

  if (view === doar) {
    const f = $("#f"), pv = $("#pv"), tamDD = $("[data-dd]", f);
    let foto = "";
    const draw = () => {
      const cat = f.cat.value;
      pv.innerHTML = card({ id: "draft", nome: f.nome.value.trim() || "Seu item", cat, tam: f.tam.value, cond: +(f.cond.value || 0), status: "Disponível", dias: 0, cor: CATS[cat].color, foto }, 0, "is-static");
    };
    bindRating(f); draw();
    $$('input[name="cat"]', f).forEach((r) => r.addEventListener("change", () => { const s = CATS[f.cat.value].sizes; fillDD(tamDD, s.map((x) => ({ v: x, l: x })), s[0]); draw(); }));
    f.tam.addEventListener("change", draw);
    $$('input[name="cond"]', f).forEach((r) => r.addEventListener("change", draw));
    f.nome.addEventListener("input", () => { f.nome.closest(".field").classList.remove("is-invalid"); draw(); });
    const drop = $("#drop");
    $("#foto").addEventListener("change", (e) => {
      const file = e.target.files[0]; if (!file) return;
      foto = URL.createObjectURL(file); $("#fotoPrev").src = foto; drop.classList.add("has-photo"); draw();
    });
    ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("is-over"); }));
    ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove("is-over")));
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const nome = f.nome.value.trim();
      if (!nome) { f.nome.closest(".field").classList.add("is-invalid"); f.nome.focus(); return; }
      const cat = f.cat.value;
      state.items.unshift({ id: nextId++, ong: ong().id, nome, cat, tam: f.tam.value, marca: f.marca.value.trim(), corTxt: f.corTxt.value.trim(), cond: +f.cond.value, status: "Disponível", dias: 0, cor: CATS[cat].color, desc: $("#desc").value.trim(), foto });
      state.filter = { cat: "todas", status: "todos", q: "" };
      toast("Doação registrada. Obrigado, " + state.profile.nome.split(" ")[0] + "!");
      location.hash = "#/doador/doacoes";
    });
  }
}

addEventListener("hashchange", render);
addEventListener("resize", moveInk);
document.fonts?.ready.then(moveInk);
paint();
