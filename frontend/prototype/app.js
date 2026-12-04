// Benevo · protótipo: entrada por conta + área do doador. Tudo em memória.
import { ph } from "./icons.js?v=28";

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
  filter: { cat: "todas", status: "todos", q: "" },
  period: 90, goal: 5, editProfile: false, prefs: { email: true, bairro: true, resumo: false },
};
let nextId = 100;
const since = (d) => (d < 1 ? "agora" : d === 1 ? "ontem" : d < 7 ? `há ${d} dias` : d < 30 ? `há ${Math.round(d / 7)} sem.` : `há ${Math.round(d / 30)} ${Math.round(d / 30) === 1 ? "mês" : "meses"}`);
const statusClass = (s) => (s === "Disponível" ? "ok" : s === "Reservado" ? "warn" : "done");
const initials = (n) => n.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
const count = (f) => state.items.filter(f).length;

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
function modal(html, onMount) {
  const el = document.createElement("div");
  el.className = "modal"; el.innerHTML = `<div class="modal__box" role="dialog" aria-modal="true">${html}</div>`;
  document.body.append(el);
  document.body.style.overflow = "hidden";
  requestAnimationFrame(() => el.classList.add("is-open"));
  const close = () => { el.classList.remove("is-open"); document.body.style.overflow = ""; setTimeout(() => el.remove(), 300); document.removeEventListener("keydown", key); };
  const key = (e) => e.key === "Escape" && close();
  document.addEventListener("keydown", key);
  el.addEventListener("click", (e) => { if (e.target === el || e.target.closest("[data-close]")) close(); });
  onMount?.(el, close);
  $("[data-close]", el)?.focus();
  return close;
}

function openItem(id) {
  const it = state.items.find((x) => x.id === +id); if (!it) return;
  const c = CATS[it.cat];
  modal(`
    <div class="detail">
      <div class="detail__media">${photo(it)}</div>
      <div class="detail__body">
        <button class="x" data-close aria-label="Fechar">${ph("x", 22)}</button>
        <span class="status status--${statusClass(it.status)}">${it.status}</span>
        <h2>${esc(it.nome)}</h2>
        <dl class="facts">
          <div><dt>Tipo</dt><dd>${c.label}</dd></div><div><dt>Tamanho</dt><dd>${esc(it.tam)}</dd></div>
          <div><dt>Condição</dt><dd>${stars(it.cond)} <small>${CONDICOES[it.cond - 1]}</small></dd></div><div><dt>Registrado</dt><dd>${since(it.dias)}</dd></div>${it.marca ? `<div><dt>Marca</dt><dd>${esc(it.marca)}</dd></div>` : ""}${it.corTxt ? `<div><dt>Cor</dt><dd>${esc(it.corTxt)}</dd></div>` : ""}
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
  });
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
    <button type="button" class="x" data-close aria-label="Fechar">${ph("x", 22)}</button>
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
  });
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
function shell(active, body) {
  const p = state.profile;
  const link = (h, label, key) => `<a href="${h}" ${active === key ? 'aria-current="page"' : ""}>${label}</a>`;
  return `
  <header class="top">
    <a class="logo top__logo" href="#/doador">benevo</a>
    <nav class="nav" aria-label="Principal"><span class="nav__ink"></span>
      ${link("#/doador", "Resumo", "home")}${link("#/doador/doacoes", "Minhas doações", "doacoes")}${link("#/doador/impacto", "Impacto", "impacto")}
    </nav>
    <a class="btn btn--sun top__cta" href="#/doador/doar">Doar um item</a>
    <div class="me">
      <button class="me__btn ${active === "perfil" ? "is-here" : ""}" type="button" aria-haspopup="true" aria-expanded="false">
        <span class="me__avatar">${initials(p.nome)}</span>
        <span class="me__text"><strong>${esc(p.nome)}</strong><small>Doadora</small></span>
      </button>
      <div class="menu" role="menu">
        <a class="menu__item" role="menuitem" href="#/doador/perfil">${ph("user-circle", 20)}Meu perfil</a>
        <button class="menu__item" role="menuitem" data-act="switch">${ph("swap", 20)}Trocar de conta</button>
      </div>
    </div>
  </header>
  <main class="page">${body}</main>
  <nav class="tabbar" aria-label="Navegação">
    ${[["#/doador", "Resumo", "home", "house"], ["#/doador/doacoes", "Doações", "doacoes", "squares-four"], ["#/doador/doar", "Doar", "doar", "gift"], ["#/doador/impacto", "Impacto", "impacto", "chart-bar"], ["#/doador/perfil", "Perfil", "perfil", "user-circle"]]
      .map(([h, l, k, ic]) => `<a class="tabbar__i" href="${h}" ${active === k ? 'aria-current="page"' : ""}><span class="tabbar__ico">${ph(ic, 24)}</span>${l}</a>`).join("")}
    <span class="tabbar__ind" aria-hidden="true"></span>
  </nav>`;
}

/* Posições dos círculos do hero: centro x, centro y e diâmetro, em % do quadro */
const BUBS = [[30, 30, 34], [68, 22, 24], [72, 55, 28], [36, 70, 22], [12, 58, 16], [56, 85, 14], [88, 82, 15], [8, 14, 13], [52, 8, 11], [90, 36, 11], [20, 88, 12], [50, 50, 10]];

function home() {
  const disp = count((i) => i.status === "Disponível"), res = count((i) => i.status === "Reservado"), doado = count((i) => i.status === "Doado");
  const recent = state.items.slice().sort((a, b) => a.dias - b.dias);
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
  const list = state.items.filter((i) => (f.cat === "todas" || i.cat === f.cat) && (f.status === "todos" || i.status === f.status) && i.nome.toLowerCase().includes(f.q.toLowerCase()));
  const stOpts = [{ v: "todos", l: "Todas as situações" }, ...["Disponível", "Reservado", "Doado"].map((s) => ({ v: s, l: s }))];
  return shell("doacoes", `
    <section class="head reveal"><div><p class="kicker">${state.items.length} ${state.items.length === 1 ? "item registrado" : "itens registrados"}</p><h1>Minhas doações</h1></div></section>
    <section class="filters reveal" style="--i:1">
      <div class="pills" role="group" aria-label="Filtrar por tipo">
        ${[["todas", "Todas"], ...Object.entries(CATS).map(([k, c]) => [k, c.label])].map(([k, l]) => `<button class="pill" data-cat="${k}" aria-pressed="${f.cat === k}">${l}<span>${k === "todas" ? state.items.length : count((i) => i.cat === k)}</span></button>`).join("")}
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
  const inP = state.items.filter((i) => i.dias <= days);
  const doados = inP.filter((i) => i.status === "Doado");
  const total = inP.length, helped = doados.length;
  const prev = state.items.filter((i) => i.dias > days && i.dias <= days * 2).length;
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
        <div class="given__grid">${mural.slice(0, 6).map((i, n) => `<span class="given__p given__p--${n}" style="--i:${n}">${photo({ ...i, id: "mu" + i.id })}<em>${esc(i.nome)}</em></span>`).join("")}</div>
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
  const vitrine = state.items.slice().sort((a, b) => a.dias - b.dias).slice(0, 4);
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
      <ul class="who__stats"><li><b>${state.items.length}</b>itens doados</li><li><b>${doado}</b>pessoas ajudadas</li></ul>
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
    <section class="head reveal"><div><p class="kicker">Leva um minuto</p><h1>O que você quer doar?</h1></div></section>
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

/* ---------- Roteamento ---------- */
const routes = { "/": entry, "/doador": home, "/doador/doacoes": doacoes, "/doador/impacto": impacto, "/doador/perfil": perfil, "/doador/doar": doar };
function paint() {
  const path = location.hash.replace(/^#/, "").split("?")[0] || "/";
  let view = routes[path];
  if (!view || (path !== "/" && !state.session)) { if (path !== "/") { location.hash = "#/"; return; } view = entry; }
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
      if (b.dataset.acct !== "doador") { toast("Esta área ainda está sendo montada."); return; }
      b.setAttribute("aria-busy", "true");
      $(".acct__enter", b).textContent = "Entrando...";
      setTimeout(() => { state.session = "doador"; location.hash = "#/doador"; }, 650);
    }));
    return;
  }

  const btn = $(".me__btn"), menu = $(".menu");
  const close = () => { menu.classList.remove("is-open"); btn.setAttribute("aria-expanded", "false"); };
  btn.addEventListener("click", (e) => { e.stopPropagation(); const o = menu.classList.toggle("is-open"); btn.setAttribute("aria-expanded", o); });
  document.addEventListener("click", close, { once: true });
  $('[data-act="switch"]').addEventListener("click", () => { state.session = null; location.hash = "#/"; });

  const wireCards = (scope) => {
    $$(".gcard, .tl, .bub", scope).forEach((c) => {
      if (c.classList.contains("is-static")) return;
      c.addEventListener("click", () => openItem(c.dataset.id));
      c.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), openItem(c.dataset.id)));
    });
  };
  wireCards(document); bindDD(document);

  if (view === doacoes) {
    const f = state.filter;
    const redo = () => {
      $("#grid").innerHTML = gridHtml(state.items.filter((i) => (f.cat === "todas" || i.cat === f.cat) && (f.status === "todos" || i.status === f.status) && i.nome.toLowerCase().includes(f.q.toLowerCase())));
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

  if (view === perfil) {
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
        Object.assign(state.profile, vals); state.editProfile = false;
        toast("Perfil atualizado."); render();
      });
    }
    $("#pfoto").addEventListener("change", (e) => { const file = e.target.files[0]; if (!file) return; state.profile.foto = URL.createObjectURL(file); toast("Foto do perfil atualizada."); render(); });
    $$("[data-pref]").forEach((c) => c.addEventListener("change", () => { state.prefs[c.dataset.pref] = c.checked; toast("Preferência salva."); }));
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
      state.items.unshift({ id: nextId++, nome, cat, tam: f.tam.value, marca: f.marca.value.trim(), corTxt: f.corTxt.value.trim(), cond: +f.cond.value, status: "Disponível", dias: 0, cor: CATS[cat].color, desc: $("#desc").value.trim(), foto });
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
