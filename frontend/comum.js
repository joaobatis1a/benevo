// Peças, cartões, campos e janelas usados em todas as áreas da Benevo.
import { ph } from "./icons.js?v=90";
import { state, CATS, CONDICOES, ONGS } from "./dados.js?v=90";
import { PECAS } from "./pecas.js?v=90";
import { calmo, transicao } from "./movimento.js?v=90";

export { ph, state, CATS, CONDICOES, ONGS };
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const espera = (ms) => (calmo ? 0 : ms);

/* a rota atual redesenha a tela; quem liga é o app.js. Com "lista", os cartões deslizam até o lugar novo */
export let render = () => {};
export const ligaRender = (f) => { render = f; };

/* ---------- Textos e contas ---------- */
export const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
export const lista = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " e " + a[a.length - 1]);
export const maiuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const iniciais = (n) => n.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
export const primeiro = (n) => n.split(" ")[0];
const DIA = 864e5;
/* dia e mês por extenso: "3 de dez." */
export const data = (diasAtras, o = { day: "numeric", month: "short" }) => new Date(Date.now() - diasAtras * DIA).toLocaleDateString("pt-BR", o);
export const diaSemana = (daqui) => new Date(Date.now() + daqui * DIA).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }).replace("-feira", "");
export const faz = (d) => (d < 1 ? "hoje" : d === 1 ? "ontem" : d < 30 ? `há ${d} dias` : `há ${plural(Math.round(d / 30), "mês", "meses")}`);
export const tamanho = (it) => (it.tam === "Único" ? "Tamanho único" : it.cat === "brinquedo" ? it.tam : "Tamanho " + esc(it.tam));

/* ---------- Quem está usando ---------- */
export const ong = () => ONGS.find((o) => o.id === state.ong[state.session || "doador"]);
export const minhas = () => state.items.filter((i) => i.ong === ong().id);
export const todas = () => [...state.items, ...state.others];
export const acha = (id) => todas().find((x) => String(x.id) === String(id));
export const disponiveis = () => todas().filter((i) => i.status === "Disponível" && i.ong === ong().id);
export const deQuem = (it) => (it.doador ? `${it.doador}, ${it.bairro}` : `${primeiro(state.profile.nome)}, ${state.profile.bairro}`);
export const codigoDe = (it) => state.pedidos.find((p) => String(p.id) === String(it.id));
export const prazo = () => ong().prazo;
export const faltam = (p) => prazo() - p.ha;
/* aberta ou fechada agora, pelos dias e horas da própria ONG */
export function abertaAgora(o) {
  const m = o.horario.match(/das (\d+)h às (\d+)h/), t = new Date(), h = t.getHours(), d = t.getDay(), dias = o.abre || [1, 2, 3, 4, 5];
  if (!m) return { on: false, txt: esc(o.horario) };
  if (dias.includes(d) && h >= +m[1] && h < +m[2]) return { on: true, txt: `Aberta agora, fecha às ${m[2]}h` };
  let k = dias.includes(d) && h < +m[1] ? 0 : 1; while (!dias.includes((d + k) % 7)) k++;
  return { on: false, txt: `Fechada agora, abre ${k === 0 ? "hoje" : k === 1 ? "amanhã" : ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"][(d + k) % 7]} às ${m[1]}h` };
}
/* em quem da família a peça serve */
export const serveEm = (it) => state.bProfile.familia.filter((m) => (it.cat === "roupa" && it.tam === m.roupa) || (it.cat === "calcado" && it.tam === m.calcado)).map((m) => m.nome);
let proximo = 400;
export const novoId = () => proximo++;

/* ---------- Peça ----------
   Pendurada na corda, que passa por trás dela, ou de pé no chão, conforme a ficha dela em pecas.js. */
/* Sem foto ainda: o nome que a pessoa escreveu diz qual peça serve de exemplo; se não disser, a da categoria. */
const EXEMPLOS = [
  [/jaqueta/, "jaqueta-jeans"], [/cardig|sueter|blusa de la/, "cardiga-vermelho"], [/casaco|moletom|agasalho|trico/, "casaco-trancado"], [/luva/, "luvas-la"],
  [/vestido|saia/, "vestido-amarelo"], [/calca|bermuda|short/, "calca-jeans"], [/polo/, "camisa-polo"], [/estampa/, "camiseta-estampada"],
  [/galocha/, "galocha-amarela"], [/bota/, "botas-borracha"], [/sandalia/, "sandalia-rosa"], [/chinelo/, "chinelo"], [/sapatinho/, "botinha-coral"],
  [/carrinho|carro/, "carrinho-azul"], [/caminhao/, "caminhao"], [/triciclo|bicicleta/, "triciclo"], [/cavalo|cavalinho/, "cavalinho"], [/coelho|boneca/, "coelho-pano"], [/urso|pelucia/, "urso-cachecol"], [/pato|patinho/, "patinho"], [/quebra/, "quebra-cabeca-jumbo"], [/bloco|letra/, "blocos-letras"], [/bola/, "bola"],
  [/livro|revista/, "livro"], [/mochila|bolsa/, "mochila-vermelha"],
];
const DA_CAT = { roupa: "camiseta-branca", calcado: "tenis-corrida", brinquedo: "urso-cachecol", outro: "mochila-vermelha" };
export const imagem = (it) => {
  if (PECAS[it.img]) return it.img;
  const n = (it.nome || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return EXEMPLOS.find(([r]) => r.test(n))?.[1] || DA_CAT[it.cat] || DA_CAT.outro;
};
export const ficha = (it) => (it.foto ? null : PECAS[imagem(it)]);
const media = (p, k) => p.reduce((s, q) => s + q[k], 0) / p.length;
export const pendura = (it) => !!ficha(it)?.p;
export function peca(it, { chao = false, grande = false, alt = "", varal = false, adia = false, cls = "" } = {}) {
  const f = ficha(it);
  if (!f) return `<span class="peca peca--foto ${cls}"><span class="peca__g"><img src="${esc(it.foto)}" alt="${esc(alt)}" draggable="false"></span></span>`;
  const p = !chao && f.p, ox = p ? media(p, 0) : 0.5, oy = p ? media(p, 1) : 1, b = f.b || [0.08, 0.92];
  const img = `<img ${adia ? "data-" : ""}src="img/recortes/${imagem(it)}${grande ? "" : "-p"}.webp" alt="${esc(alt)}" width="${f.w}" height="${f.h}" decoding="async" draggable="false">`;
  return `<span class="peca m-${f.m} ${p ? "no-varal" : "no-chao"} ${cls}" style="--w:${f.w};--h:${f.h};--e:${f.e};--ox:${+ox.toFixed(3)};--oy:${+oy.toFixed(3)};--a:${p ? f.a : 0}deg;--b0:${b[0]};--b1:${b[1]}"${varal && p ? ` data-p='${JSON.stringify(p)}' data-a="${f.a}" data-e="${f.e}"` : ""}><span class="peca__g">${img}</span></span>`;
}
/* recorte pequeno sobre um quadradinho de cor, para tabelas e listas */
export const mini = (it, cls = "") => `<span class="mini t-${tom(it)} ${cls}">${peca(it, { chao: true })}</span>`;

const TONS = ["y", "s", "n", "c", "m"];
export const tom = (it) => (ficha(it)?.t || "c").split(" ")[0];
/* cada peça na cor em que mais aparece, sem repetir a cor do lado nem a de cima */
export function tons(itens, colunas = 4) {
  const r = [];
  itens.forEach((it, i) => {
    const pref = [...(ficha(it)?.t || "c s m").split(" "), ...TONS], fora = [r[i - 1], r[i - colunas]];
    r.push(pref.find((t) => !fora.includes(t)) || pref[0]);
  });
  return r;
}

/* ---------- Cartão de peça ---------- */
export const letra = (it) => (it.cat === "roupa" || it.cat === "calcado" ? esc(it.tam) : "");
export function bloco(it, { t = tom(it), i = 0, g = 1, linha = "", acao = "", cls = "", fixo = false, prefixo = "b" } = {}) {
  const f = ficha(it), nome = esc(it.nome);
  return `<article class="bloco t-${t} ${!f ? "bloco--foto" : f.p ? "bloco--varal" : "bloco--chao"} ${cls}" style="--i:${i};--g:${g}${fixo ? "" : `;view-transition-name:${prefixo}${it.id}`}" ${fixo ? "" : `data-id="${it.id}" tabindex="0" role="button" aria-label="Ver ${nome}"`} data-rv>
    ${letra(it) ? `<span class="bloco__tam" aria-hidden="true" data-n="${letra(it).length}">${letra(it)}</span>` : ""}
    ${f?.p ? `<svg class="bloco__fio" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1Q50 19 100 1"/></svg>` : ""}
    ${peca(it)}
    <div class="bloco__pe"><h3>${nome}</h3><p>${linha}</p></div>
    ${acao ? `<span class="bloco__acao" aria-hidden="true">${acao}</span>` : ""}
  </article>`;
}
/* fileiras em que o cartão sob o mouse cresce e empurra os vizinhos */
const LARG = { 1: [[1]], 2: [[1.25, 1], [1, 1.25]], 3: [[1, 1.35, 1], [1.35, 1, 1], [1, 1, 1.35]], 4: [[1.3, 1, 1, 1], [1, 1, 1.3, 1], [1, 1.3, 1, 1]] };
export function fileiras(itens, f) {
  const partes = []; let n = itens.length, k = 4;
  while (n > 0) { const q = n === 5 ? 3 : n <= k ? n : n - k === 1 ? k - 1 : k; partes.push(q); n -= q; k = k === 4 ? 3 : 4; }
  const cores = tons(itens); let i = 0;
  return `<div class="fileiras">${partes.map((q, l) => { const larg = LARG[q][l % LARG[q].length]; return `<div class="fileira fileira--${q}">${itens.slice(i, i + q).map((it, c) => f(it, { t: cores[i], g: larg[c], i: i++ })).join("")}</div>`; }).join("")}</div>`;
}

/* ---------- Varal ---------- */
export function varalDe(itens, { rotulo, legenda, antes = "", cls = "", fixo = false } = {}) {
  const abre = (it) => (fixo ? "<span" : `<button type="button" data-id="${it.id}" aria-label="Ver ${esc(it.nome)}"`), fecha = fixo ? "</span>" : "</button>";
  return `<div class="varal ${cls}" role="group" aria-label="${esc(rotulo)}">
    <div class="varal__trilho"><div class="varal__pista"><svg class="varal__fio" aria-hidden="true" preserveAspectRatio="none"><path class="varal__sombra"/><path/></svg>
      ${antes}
      ${itens.map((it) => (pendura(it)
        ? `${abre(it)} class="varal__i"${Math.abs(ficha(it).a || 0) > 12 ? ` style="margin:0 ${Math.round(Math.abs(ficha(it).a) * 1.1)}px"` : ""}>${peca(it, { varal: true })}<span class="varal__txt">${legenda ? legenda(it) : `<b>${esc(it.nome)}</b>`}</span>${fecha}`
        : `${abre(it)} class="varal__i varal__i--chao" data-rola="${ficha(it)?.m === "rola" ? "gira" : ""}">${peca(it)}<span class="varal__txt">${legenda ? legenda(it) : `<b>${esc(it.nome)}</b>`}</span>${fecha}`)).join("")}
    </div></div></div>`;
}

/* ---------- Abertura das telas: a cor da área e a palavra gigante ---------- */
const regua = document.createElement("canvas").getContext("2d");
export const largura = (w) => { regua.font = "200px Shrikhand"; return [...w].reduce((s, c) => s + regua.measureText(c).width, 0) / 200; };
export const letras = (w) => [...w].map((c, n) => `<span data-l style="--n:${n}">${esc(c)}</span>`).join("");
export function abertura({ palavra, h1, dentro = "", cls = "" }) {
  return `<section class="cena ${cls} ${/[gjpqyç]/.test(palavra) ? "tem-perna" : ""}" style="--em:${largura(palavra).toFixed(3)}">
    <h1 class="sr">${h1}</h1>
    <p class="palavra" aria-hidden="true" data-palavra="${esc(palavra)}">${letras(palavra)}</p>
    ${dentro}
  </section>`;
}
/* a largura das letras só é certa com a fonte carregada: aí a palavra se ajusta de borda a borda */
export const fonte = document.fonts ? document.fonts.load("200px Shrikhand").catch(() => {}) : Promise.resolve();
const encaixa = () => $$("[data-palavra]").forEach((p) => p.closest(".cena").style.setProperty("--em", largura(p.dataset.palavra).toFixed(3)));
fonte.then(encaixa);

export const estrelas = (n) => `<span class="estrelas" role="img" aria-label="Condição ${n} de 5">${[1, 2, 3, 4, 5].map((i) => ph("star-fill", 16, i <= n ? "on" : "")).join("")}</span>`;

/* ---------- Grupo de opções com a tinta que corre até a escolhida ---------- */
export const trilha = (attr, opcoes, val, rotulo, cls = "") => `<div class="trilha ${cls}" role="group" aria-label="${esc(rotulo)}" data-trilha><i class="trilha__t" aria-hidden="true"></i>${opcoes.map(([k, l, n]) => `<button type="button" data-${attr}="${esc(k)}" aria-pressed="${String(k) === String(val)}">${l}${n != null ? `<small>${n}</small>` : ""}</button>`).join("")}</div>`;
export function ligaTrilha(escopo = document) {
  $$("[data-trilha]", escopo).forEach((g) => {
    if (g._l) return; g._l = 1;
    const t = $(".trilha__t", g), bs = $$("button", g);
    const poe = (seco) => {
      const b = bs.find((x) => x.getAttribute("aria-pressed") === "true"); if (!b || !g.offsetWidth) return;
      const e = b.offsetLeft, d = g.clientWidth - e - b.offsetWidth, indo = e >= (parseFloat(t.style.left) || 0);
      t.style.transition = seco ? "none" : `left ${indo ? 0.5 : 0.26}s var(--suave), right ${indo ? 0.26 : 0.5}s var(--suave)`;
      t.style.left = e + "px"; t.style.right = d + "px";
      if (!seco && g.scrollWidth > g.clientWidth) g.scrollTo({ left: e - (g.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
    };
    g.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; bs.forEach((x) => x.setAttribute("aria-pressed", String(x === b))); poe(); });
    poe(true); document.fonts?.ready.then(() => poe(true)); new ResizeObserver(() => poe(true)).observe(g);
  });
}

/* ---------- Menu suspenso próprio (no lugar do select nativo) ---------- */
const itensDD = (ops, cur) => ops.map((o) => `<li role="option" tabindex="-1" data-v="${esc(o.v)}" aria-selected="${o.v === cur.v}"><span>${esc(o.l)}</span>${ph("check", 18)}</li>`).join("");
export function dd(nome, ops, val, rotulo) {
  const cur = ops.find((o) => o.v === val) || ops[0];
  return `<div class="dd" data-dd><input type="hidden" name="${nome}" value="${esc(cur.v)}"><button type="button" class="dd__btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${esc(rotulo || nome)}"><span class="dd__val">${esc(cur.l)}</span><span class="dd__chev" aria-hidden="true"></span></button><ul class="dd__list" role="listbox">${itensDD(ops, cur)}</ul></div>`;
}
export const tamanhosDD = (cat, val) => dd("tam", CATS[cat].sizes.map((s) => ({ v: s, l: s })), val, "Tamanho");
export function encheDD(el, ops, val) {
  const cur = ops.find((o) => o.v === val) || ops[0];
  $("input", el).value = cur.v; $(".dd__val", el).textContent = cur.l; $(".dd__list", el).innerHTML = itensDD(ops, cur);
}
export function ligaDD(escopo = document) {
  $$("[data-dd]", escopo).forEach((el) => {
    if (el._l) return; el._l = 1;
    const btn = $(".dd__btn", el), ul = $(".dd__list", el), input = $("input", el);
    const abre = (o) => {
      el.classList.toggle("is-open", o); btn.setAttribute("aria-expanded", o);
      if (o) el.classList.toggle("dd--cima", btn.getBoundingClientRect().bottom + Math.min(300, ul.scrollHeight) + 16 > innerHeight && btn.getBoundingClientRect().top > 320);
    };
    btn.addEventListener("click", (e) => { e.stopPropagation(); $$("[data-dd].is-open").forEach((x) => x !== el && x.classList.remove("is-open")); abre(!el.classList.contains("is-open")); });
    ul.addEventListener("click", (e) => {
      const li = e.target.closest("li"); if (!li) return;
      input.value = li.dataset.v; $(".dd__val", el).textContent = $("span", li).textContent;
      $$("li", ul).forEach((x) => x.setAttribute("aria-selected", x === li));
      abre(false); btn.focus(); input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    el.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && el.classList.contains("is-open")) { e.stopPropagation(); abre(false); btn.focus(); }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); abre(true); const lis = $$("li", ul), i = lis.indexOf(document.activeElement); lis[(i + (e.key === "ArrowDown" ? 1 : -1) + lis.length) % lis.length].focus(); }
      if ((e.key === "Enter" || e.key === " ") && document.activeElement.tagName === "LI") { e.preventDefault(); document.activeElement.click(); }
    });
  });
}
document.addEventListener("click", () => $$("[data-dd].is-open").forEach((x) => { x.classList.remove("is-open"); $(".dd__btn", x).setAttribute("aria-expanded", "false"); }));

/* ---------- Campos ---------- */
export const campo = (id, nome, rotulo, val = "", { tipo = "text", erro = "", opcional = false, exemplo = "", max = 60, extra = "" } = {}) => `<div class="campo"><label for="${id}">${rotulo}${opcional ? " <small>(opcional)</small>" : ""}</label><input class="entra" id="${id}" name="${nome}" type="${tipo}" value="${esc(val)}" maxlength="${max}" placeholder="${esc(exemplo)}" autocomplete="off" ${extra}>${erro ? `<span class="campo__erro">${erro}</span>` : ""}</div>`;
export const texto = (id, nome, rotulo, val = "", exemplo = "", max = 200) => `<div class="campo"><label for="${id}">${rotulo}</label><textarea class="entra entra--alto" id="${id}" name="${nome}" maxlength="${max}" placeholder="${esc(exemplo)}">${esc(val)}</textarea></div>`;
export const tipos = (val) => `<div class="tipos" role="radiogroup" aria-label="Tipo">${Object.entries(CATS).map(([k, c]) => `<label><input type="radio" name="cat" value="${k}" ${k === val ? "checked" : ""}><span>${ph(c.icon, 26)}${c.label}</span></label>`).join("")}</div>`;
export const chave = (attr, k, t, d, on) => `<label class="chave"><span><b>${t}</b><small>${d}</small></span><span class="chave__b"><input type="checkbox" data-${attr}="${k}" ${on ? "checked" : ""}><i></i></span></label>`;
export const busca = (id, exemplo, val = "") => `<label class="busca">${ph("magnifying-glass", 20)}<input id="${id}" type="search" placeholder="${esc(exemplo)}" value="${esc(val)}" autocomplete="off" aria-label="${esc(exemplo)}"></label>`;
/* marca os campos com erro e devolve os valores, ou null */
export function confere(f, nomes) {
  const v = {}; let primeiroRuim = null;
  nomes.forEach((k) => {
    const x = f[k].value.trim(), ruim = !x || (k === "email" && !/^\S+@\S+\.\S+$/.test(x));
    f[k].closest(".campo").classList.toggle("is-erro", ruim); f[k].setAttribute("aria-invalid", ruim);
    if (ruim) primeiroRuim ||= f[k]; else v[k] = x;
  });
  primeiroRuim?.focus();
  return primeiroRuim ? null : v;
}
export const limpaErro = (f) => f.addEventListener("input", (e) => { e.target.closest(".campo")?.classList.remove("is-erro"); e.target.removeAttribute("aria-invalid"); });

/* estrelas que se escolhem */
export const notas = (nome, val) => `<div class="notas" data-notas><div class="notas__e">${[1, 2, 3, 4, 5].map((i) => `<label><input type="radio" name="${nome}" value="${i}" aria-label="${CONDICOES[i - 1]}" ${i === val ? "checked" : ""}><span>${ph("star-fill", 34)}</span></label>`).join("")}</div><p></p></div>`;
export function ligaNotas(escopo) {
  $$("[data-notas]", escopo).forEach((r) => {
    const ls = $$("label", r), p = $("p", r), cur = () => +($("input:checked", r)?.value || 0);
    const mostra = (n) => { ls.forEach((l, i) => l.classList.toggle("is-on", i < n)); p.textContent = n ? CONDICOES[n - 1] : ""; };
    ls.forEach((l, i) => { l.addEventListener("pointerenter", () => mostra(i + 1)); $("input", l).addEventListener("change", () => { mostra(cur()); l.classList.remove("pop"); void l.offsetWidth; l.classList.add("pop"); }); });
    r.addEventListener("pointerleave", () => mostra(cur())); mostra(cur());
  });
}

/* ---------- Avisos e janelas ---------- */
export function aviso(msg) {
  const el = document.createElement("div");
  el.className = "aviso"; el.textContent = msg; $("#avisos").append(el);
  setTimeout(() => { el.classList.add("is-indo"); setTimeout(() => el.remove(), espera(400)); }, 3400);
}
/* os recortes pequenos chegam antes de serem pedidos: nenhuma peça aparece atrasada */
const guardadas = [];
export const adianta = () => Object.keys(PECAS).forEach((k) => { const i = new Image(); i.src = `img/recortes/${k}-p.webp`; guardadas.push(i); });
let janelas = 0;
function trava(on) {
  janelas = Math.max(0, janelas + (on ? 1 : -1));
  const h = document.documentElement, w = innerWidth - h.clientWidth;
  if (janelas === 1 && on) h.style.setProperty("--barra", w + "px");
  h.classList.toggle("trava", janelas > 0); $("#root").inert = janelas > 0;
}
function janela(el, foco, tempo = 420) {
  const antes = document.activeElement;
  let aberta = true;
  const tecla = (e) => { if (e.key === "Escape" && el === $$("[data-janela]").pop()) fecha(); };
  const fecha = (seco) => {
    if (!aberta) return; aberta = false;
    document.removeEventListener("keydown", tecla); el.classList.remove("is-open"); trava(false);
    if (seco) el.remove(); else setTimeout(() => el.remove(), espera(tempo));
    if (antes?.isConnected) antes.focus({ preventScroll: true });
  };
  el.dataset.janela = ""; trava(true); document.addEventListener("keydown", tecla);
  el.addEventListener("click", (e) => { if (e.target === el || e.target.closest("[data-fecha]")) fecha(); });
  setTimeout(() => foco()?.focus({ preventScroll: true }), 20);
  return fecha;
}
export function dialogo(html, monta) {
  const el = document.createElement("div");
  el.className = "dialogo"; el.innerHTML = `<div class="dialogo__c" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`;
  document.body.append(el); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-open")));
  const fecha = janela(el, () => $(".dialogo__c", el));
  monta?.(el, fecha); return fecha;
}
export const pergunta = (h, p, nao, sim, acao, { perigo = false, extra = "" } = {}) => dialogo(`<h2>${h}</h2><p>${p}</p>${extra}<div class="acoes"><button class="btn btn--linha" type="button" data-fecha>${nao}</button><button class="btn ${perigo ? "btn--perigo" : ""}" type="button" data-sim>${sim}</button></div>`, (el, fecha) => $("[data-sim]", el).addEventListener("click", () => { fecha(); acao(el); }));
export function gaveta(html, monta) {
  const el = document.createElement("div");
  el.className = "gaveta"; el.innerHTML = `<div class="gaveta__c" role="dialog" aria-modal="true" tabindex="-1"><button class="redondo gaveta__x" type="button" data-fecha aria-label="Fechar">${ph("x", 20)}</button>${html}</div>`;
  document.body.append(el); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-open")));
  const fecha = janela(el, () => $(".gaveta__c", el), 560);
  monta?.(el, fecha); return fecha;
}

/* ---------- Palco: a peça escolhida toma a tela ----------
   O cartão cresce até virar o fundo; as setas puxam a corda e trazem a próxima peça. */
export function palco(it, { grupo = [it], corpo, liga, origem }) {
  const el = document.createElement("div");
  let atual = it, cores = "";
  el.className = "palco";
  const cenario = (x) => `<span class="palco__tam" data-n="${letra(x).length}" aria-hidden="true">${letra(x)}</span>${peca(x, { grande: true, alt: x.nome })}`;
  const seta = (d, r, ic) => (grupo.length > 1 ? `<button class="redondo palco__${d}" type="button" data-vai="${d === "ant" ? -1 : 1}" aria-label="${r}">${ph(ic, 22)}</button>` : "");
  el.innerHTML = `<div class="palco__c" role="dialog" aria-modal="true" tabindex="-1" aria-label="${esc(it.nome)}">
    <div class="palco__cena"><svg class="palco__fio" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1Q50 19 100 1"/></svg><div class="palco__p">${cenario(it)}</div>${seta("ant", "Peça anterior", "caret-left")}${seta("prox", "Próxima peça", "caret-right")}</div>
    <div class="palco__ficha"></div>
    <button class="redondo palco__x" type="button" data-fecha aria-label="Fechar">${ph("x", 22)}</button></div>`;
  const cena = $(".palco__cena", el), fichaEl = $(".palco__ficha", el);
  const veste = (x) => { cena.classList.remove(...(cores ? cores.split(" ") : [])); cores = `t-${tom(x)} ${ficha(x) ? (pendura(x) ? "tem-fio" : "tem-chao") : "tem-foto"}`; cena.classList.add(...cores.split(" ")); };
  const troca = (html, depois) => { fichaEl.classList.add("is-troca"); setTimeout(() => { fichaEl.innerHTML = html; fichaEl.classList.remove("is-troca"); depois?.(fichaEl); }, espera(200)); };
  const api = { el, ficha: fichaEl, troca, fecha: () => {} };
  const poe = (x) => { veste(x); $(".palco__c", el).setAttribute("aria-label", x.nome); };
  const vai = (d) => {
    const i = grupo.findIndex((g) => g.id === atual.id), x = grupo[(i + d + grupo.length) % grupo.length];
    if (x.id === atual.id) return;
    const velho = $(".palco__p", cena), novo = document.createElement("div");
    atual = x; novo.className = "palco__p"; novo.innerHTML = cenario(x); novo.dataset.vem = d > 0 ? "dir" : "esq"; velho.dataset.vai = d > 0 ? "esq" : "dir";
    velho.after(novo); setTimeout(() => velho.remove(), espera(900)); poe(x);
    troca(corpo(x), () => liga?.(api, x));
  };
  $$("[data-vai]", el).forEach((b) => b.addEventListener("click", () => vai(+b.dataset.vai)));
  const teclas = (e) => { if (grupo.length > 1 && !e.target.closest("input, textarea") && el === $$("[data-janela]").pop()) { if (e.key === "ArrowRight") vai(1); if (e.key === "ArrowLeft") vai(-1); } };
  document.addEventListener("keydown", teclas);
  /* a peça acompanha o mouse, só de leve */
  if (!calmo) cena.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { const r = cena.getBoundingClientRect(); cena.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3)); cena.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3)); } });
  poe(it); fichaEl.innerHTML = corpo(it);

  const liga1 = (alvo, on) => { if (!alvo) return; const p = $(".peca", alvo); alvo.style.viewTransitionName = on ? "bloco" : ""; if (p) p.style.viewTransitionName = on ? "peca" : ""; };
  const nome0 = origem?.style.viewTransitionName || "";
  const cartao = () => document.querySelector(`#root [data-id="${atual.id}"].bloco`);
  liga1(origem, true); let solta;
  transicao(() => { liga1(origem, false); if (origem) origem.style.viewTransitionName = nome0; liga1(cena, true); document.body.append(el); el.classList.add("is-open"); solta = janela(el, () => $(".palco__c", el), 0); }, "peca").then(() => liga1(cena, false));
  api.fecha = () => {
    document.removeEventListener("keydown", teclas);
    const alvo = cartao(), n0 = alvo?.style.viewTransitionName || "";
    liga1(cena, true);
    transicao(() => { liga1(cena, false); liga1(alvo, true); solta?.(true); }, "volta").then(() => { liga1(alvo, false); if (alvo) alvo.style.viewTransitionName = n0; });
  };
  /* fecha com a volta da peça ao lugar dela */
  el.addEventListener("click", (e) => { if (e.target.closest("[data-fecha]")) { e.stopImmediatePropagation(); api.fecha(); } }, true);
  document.addEventListener("keydown", function sai(e) { if (!el.isConnected) return document.removeEventListener("keydown", sai, true); if (e.key === "Escape" && el === $$("[data-janela]").pop()) { e.stopImmediatePropagation(); document.removeEventListener("keydown", sai, true); api.fecha(); } }, true);
  liga?.(api, it);
  return api;
}
/* qualquer coisa com data-id abre a peça dela */
export function ligaPecas(escopo, abre) {
  $$("[data-id]", escopo).forEach((c) => {
    if (c._l) return; c._l = 1;
    c.addEventListener("click", (e) => { if (!e.target.closest("[data-solto]")) abre(c.dataset.id, c, e); });
    if (c.tagName !== "BUTTON") c.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target === c) { e.preventDefault(); abre(c.dataset.id, c, e); } });
  });
}
