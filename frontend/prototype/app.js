// Benevo · protótipo: entrada por conta + área do doador. Tudo em memória.
import { ph } from "./icons.js?v=40";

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
  { id: "esperanca", nome: "Casa Esperança", bairro: "Boa Vista", end: "Rua da Aurora, 120 · Boa Vista", horario: "Seg. a sex., das 9h às 17h" },
  { id: "vestir", nome: "Vestir Recife", bairro: "Várzea", end: "Av. Caxangá, 2300 · Várzea", horario: "Ter. a sáb., das 10h às 16h" },
  { id: "abraco", nome: "Projeto Abraço", bairro: "Recife Antigo", end: "Rua do Bom Jesus, 45 · Recife Antigo", horario: "Seg. a qui., das 8h às 14h" },
];
const ONG_OF = { 9: "esperanca", 1: "esperanca", 2: "esperanca", 15: "esperanca", 4: "esperanca", 6: "esperanca", 7: "esperanca", 8: "esperanca",
  5: "vestir", 10: "vestir", 11: "vestir", 12: "vestir", 13: "vestir", 3: "abraco", 14: "abraco", 16: "abraco",
  202: "esperanca", 201: "esperanca", 205: "esperanca", 203: "esperanca", 206: "esperanca", 208: "vestir", 207: "vestir", 204: "vestir", 209: "abraco", 210: "abraco", 211: "abraco" };
[...state.items, ...state.others].forEach((i) => { i.ong = ONG_OF[i.id]; });
state.others.find((i) => i.id === 204).status = "Reservado";
state.pedidos.push({ id: 204, code: "BNV-5120", ha: 1, ativo: true }, { id: 12, code: "BNV-1876", ha: 120, ativo: false }, { id: 14, code: "BNV-1432", ha: 160, ativo: false });
state.ong = { doador: "esperanca", beneficiario: "esperanca" };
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
    nav: [["", "Resumo", "home"], ["/doacoes", "Minhas doações", "doacoes"], ["/impacto", "Impacto", "impacto"]],
    tabs: [["", "Resumo", "home", "house"], ["/doacoes", "Doações", "doacoes", "squares-four"], ["/doar", "Doar", "doar", "gift"], ["/impacto", "Impacto", "impacto", "chart-bar"]] },
  beneficiario: { base: "#/beneficiario", label: "Beneficiária", prof: () => state.bProfile, cta: null,
    nav: [["", "Início", "bhome"], ["/catalogo", "Catálogo", "catalogo"], ["/pedidos", "Meus pedidos", "pedidos"]],
    tabs: [["", "Início", "bhome", "house"], ["/catalogo", "Catálogo", "catalogo", "magnifying-glass"], ["/pedidos", "Pedidos", "pedidos", "package"]] },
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
function openOngSheet() {
  const cur = ong().id;
  const el = document.createElement("div");
  el.className = "sheet";
  el.innerHTML = `<div class="sheet__panel" role="dialog" aria-modal="true" aria-label="Escolher ONG">
    <button class="sheet__grab" type="button" aria-label="Fechar"><i></i></button>
    <div class="sheet__head"><h2>Escolher ONG</h2><button class="x" type="button" data-sheet-x aria-label="Fechar">${ph("x", 24)}</button></div>
    <label class="sheet__search">${ph("magnifying-glass", 22)}<input type="search" placeholder="Buscar ONG" autocomplete="off" aria-label="Buscar ONG"></label>
    <ul class="sheet__list"></ul></div>`;
  document.body.append(el);
  document.body.style.overflow = "hidden";
  const panel = $(".sheet__panel", el), list = $(".sheet__list", el), grab = $(".sheet__grab", el);
  const rows = (q = "") => {
    const l = ONGS.filter((o) => (o.nome + " " + o.bairro).toLowerCase().includes(q.trim().toLowerCase()));
    list.innerHTML = l.length
      ? l.map((o) => `<li><button class="sheet__row ${o.id === cur ? "is-current" : ""}" type="button" data-pick="${o.id}">${ph("map-pin", 24)}<span><b>${esc(o.nome)}</b><small>${esc(o.bairro)}, Recife</small></span>${o.id === cur ? ph("check", 22) : ""}</button></li>`).join("")
      : `<li class="sheet__empty">Nenhuma ONG encontrada.</li>`;
  };
  rows();
  let closed = false;
  const key = (e) => e.key === "Escape" && close();
  const close = () => {
    if (closed) return; closed = true;
    el.classList.remove("is-open"); document.body.style.overflow = "";
    document.removeEventListener("keydown", key);
    setTimeout(() => el.remove(), reduce ? 0 : 460);
  };
  document.addEventListener("keydown", key);
  $("input", el).addEventListener("input", (e) => rows(e.target.value));
  list.addEventListener("click", (e) => { const b = e.target.closest("[data-pick]"); if (b) { pickOng(b.dataset.pick); close(); } });
  el.addEventListener("click", (e) => { if (e.target === el || e.target.closest("[data-sheet-x]")) close(); });
  /* arrastar a alça para baixo fecha a folha */
  let y0 = null, dy = 0;
  grab.addEventListener("pointerdown", (e) => { y0 = e.clientY; dy = 0; grab.setPointerCapture(e.pointerId); panel.classList.add("is-drag"); });
  grab.addEventListener("pointermove", (e) => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); panel.style.transform = `translateY(${dy}px)`; });
  const end = () => { if (y0 === null) return; y0 = null; panel.classList.remove("is-drag"); panel.style.transform = ""; if (dy > 110) close(); };
  grab.addEventListener("pointerup", end); grab.addEventListener("pointercancel", end);
  grab.addEventListener("click", () => { if (dy < 6) close(); });
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-open")));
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
    <div class="ongsw">
      <button class="ongsw__btn" type="button" aria-haspopup="true" aria-expanded="false" aria-label="Trocar de ONG. Atual: ${esc(ong().nome)}">
        <span class="ongsw__ico">${ph("buildings", 20)}</span><span class="ongsw__txt"><small>ONG</small><b>${esc(ong().nome)}</b></span><span class="ongsw__chev" aria-hidden="true"></span>
      </button>
      <div class="menu ongmenu" role="menu">
        ${ONGS.map((o) => `<button class="menu__item ongopt" role="menuitemradio" aria-checked="${o.id === ong().id}" data-ong="${o.id}"><span class="ongopt__t"><b>${esc(o.nome)}</b><small>${esc(o.bairro)}</small></span>${ph("check", 18)}</button>`).join("")}
      </div>
    </div>
    <div class="me">
      <button class="me__btn ${active === "perfil" ? "is-here" : ""}" type="button" aria-haspopup="true" aria-expanded="false">
        <span class="me__avatar">${p.foto ? `<img src="${esc(p.foto)}" alt="">` : initials(p.nome)}</span>
        <span class="me__text"><strong>${esc(p.nome)}</strong><small>${R.label}</small></span>
      </button>
      <div class="menu" role="menu">
        <a class="menu__item" role="menuitem" href="${R.base}/perfil">${ph("user-circle", 20)}Meu perfil</a>
        <button class="menu__item" role="menuitem" data-act="switch">${ph("swap", 20)}Trocar de conta</button>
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
const PICKUP = { get lugar() { return ong().nome; }, get end() { return ong().end; }, get horario() { return ong().horario; }, prazo: 5 };
const SHOE_SIZES = ["18", "20", "22", "24", "26", "28", "30", "32", "34", "36", "38", "40", "42"];
const allItems = () => [...state.items, ...state.others];
const findItem = (id) => allItems().find((x) => String(x.id) === String(id));
const donorOf = (it) => (it.doador ? `${it.doador}, ${it.bairro}` : `${state.profile.nome.split(" ")[0]}, ${state.profile.bairro}`);
const dateIn = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString("pt-BR", { weekday: "short", day: "numeric", month: "short" });
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const ativos = () => state.pedidos.filter((p) => p.ativo).map((p) => ({ ...p, it: findItem(p.id) })).filter((p) => p.it && p.it.ong === ong().id);
const retirados = () => state.pedidos.filter((p) => !p.ativo).map((p) => ({ ...p, it: findItem(p.id) })).filter((p) => p.it && p.it.ong === ong().id);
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
  const mine = state.pedidos.find((p) => String(p.id) === String(it.id));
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

/* ---------- Roteamento ---------- */
const routes = { "/": entry, "/doador": home, "/doador/doacoes": doacoes, "/doador/impacto": impacto, "/doador/perfil": perfil, "/doador/doar": doar,
  "/beneficiario": bhome, "/beneficiario/catalogo": catalogo, "/beneficiario/pedidos": pedidos, "/beneficiario/perfil": bperfil };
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
      if (b.dataset.acct === "ong") { toast("Esta área ainda está sendo montada."); return; }
      b.setAttribute("aria-busy", "true");
      $(".acct__enter", b).textContent = "Entrando...";
      setTimeout(() => { state.session = b.dataset.acct; state.editProfile = false; location.hash = "#/" + b.dataset.acct; }, 650);
    }));
    return;
  }

  const pairs = [[".me__btn", ".me .menu"], [".ongsw__btn", ".ongsw .menu"]];
  const closeAll = () => pairs.forEach(([b, m]) => { $(m)?.classList.remove("is-open"); $(b)?.setAttribute("aria-expanded", "false"); });
  pairs.forEach(([b, m]) => {
    const btn = $(b), menu = $(m); if (!btn) return;
    btn.addEventListener("click", (e) => { e.stopPropagation(); if (b === ".ongsw__btn") { closeAll(); openOngSheet(); return; } const was = menu.classList.contains("is-open"); closeAll(); if (!was) { menu.classList.add("is-open"); btn.setAttribute("aria-expanded", "true"); } });
  });
  document.addEventListener("click", closeAll, { once: true });
  $$("[data-ong]").forEach((b) => b.addEventListener("click", () => { closeAll(); pickOng(b.dataset.ong); }));
  $('[data-act="switch"]').addEventListener("click", () => { state.session = null; location.hash = "#/"; });

  const wireCards = (scope) => {
    $$(".gcard, .tl, .bub, .pickup__item, .order__pic", scope).forEach((c) => {
      if (c.classList.contains("is-static")) return;
      const open = () => (state.session === "beneficiario" ? openOffer : openItem)(c.dataset.id);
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
