// Peças, cartões, campos e janelas usados em todas as áreas da Benevo.
import { ph } from "./icons.js?v=87";
import { state, CATS, CONDICOES, ONGS } from "./dados.js?v=87";
import { PECAS } from "./pecas.js?v=87";
import { calmo, transicao } from "./movimento.js?v=87";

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
   Pendurada na corda pelos prendedores ou de pé no chão, conforme a ficha dela em pecas.js. */
const PONTO = 'fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.4" stroke-dasharray="7 5" stroke-linecap="round"';
const SEM = {
  roupa: { w: 300, h: 310, m: "veste", t: "y s c", e: 0.94, p: [[0.27, 0.085], [0.73, 0.085]], a: 0, v: "0 0 300 310", d: `
    <path d="M100 22C112 8 188 8 200 22C188 58 112 58 100 22Z" fill="#234579"/>
    <path d="M100 22C112 54 188 54 200 22C222 27 241 35 255 46C274 67 289 98 297 124C285 138 263 148 246 150C240 139 235 128 231 117C230 172 232 240 236 293C200 305 100 305 64 293C68 240 70 172 69 117C65 128 60 139 54 150C37 148 15 138 3 124C11 98 26 67 45 46C59 35 78 27 100 22Z" fill="#416bb0"/>
    <path d="M231 117C213 152 210 226 222 296L236 293C232 240 230 172 231 117ZM69 117C90 131 104 152 110 184C93 160 79 147 69 143ZM126 128C137 176 131 240 116 301C140 302 148 246 144 196C142 166 136 144 126 128Z" fill="#31578f" opacity=".62"/>
    <path d="M97 23C108 61 192 61 203 23" fill="none" stroke="#6c93d3" stroke-width="10"/>
    <path d="M9 115C24 129 41 137 58 140M291 115C276 129 259 137 242 140M66 281C104 293 196 293 234 281" ${PONTO}/>
    <path d="M67 246L89 249L88 268L66 265Z" fill="#fff"/>` },
  calcado: { w: 330, h: 168, m: "pula", t: "s y m", e: 0.5, v: "4 18 324 164", d: `
    <path d="M126 58C137 40 150 28 166 22C176 34 186 48 196 62L158 82Z" fill="#6c93d3"/>
    <path d="M33 40C45 30 63 28 79 32C84 56 106 68 130 60C139 54 147 50 155 49C176 76 204 92 236 101C276 109 308 117 316 152H18C16 112 21 74 33 40Z" fill="#416bb0"/>
    <path d="M25 78C43 80 56 90 60 106L57 152H18C16 124 19 100 25 78Z" fill="#31578f"/>
    <path d="M262 106C295 112 313 124 316 152H243C241 130 248 114 262 106Z" fill="#fff"/>
    <path d="M94 152C112 120 144 104 182 108L197 122C164 119 138 129 123 152Z" fill="#f5b93c"/>
    <path d="M147 70L176 55M163 85L193 69M181 98L211 82M202 108L229 94" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
    <path d="M12 149H320C325 149 327 154 326 160C324 174 314 180 301 180H31C16 180 7 172 8 158C8 152 9 149 12 149Z" fill="#fff"/><path d="M10 163H325" stroke="#bccde4" stroke-width="3"/>` },
  brinquedo: { w: 220, h: 220, m: "rola", t: "m s y", e: 0.58, v: "0 0 220 220", d: `
    <g transform="rotate(24 110 110)"><circle cx="110" cy="110" r="106" fill="#416bb0"/>
      <path d="M110 4A74 106 0 0 0 110 216A30 106 0 0 1 110 4Z" fill="#fff"/><path d="M110 4A30 106 0 0 0 110 216A24 106 0 0 0 110 4Z" fill="#f5b93c"/><path d="M110 4A72 106 0 0 1 110 216A106 106 0 0 0 110 4Z" fill="#fff"/><circle cx="110" cy="14" r="11" fill="#234579"/></g>
    <path d="M196.8 49.2A106 106 0 0 1 49.2 196.8A150 150 0 0 0 196.8 49.2Z" fill="#1f365c" opacity=".2"/>` },
  outro: { w: 224, h: 290, m: "salta", t: "c y s", e: 0.86, p: [[0.5, 0.02]], a: 0, v: "3 5 224 290", d: `
    <path d="M90 34C88 2 142 2 140 34" fill="none" stroke="#234579" stroke-width="11"/>
    <path d="M38 186C14 188 6 204 6 226C6 250 14 264 34 266ZM192 186C216 188 224 204 224 226C224 250 216 264 196 266Z" fill="#31578f"/>
    <path d="M36 112C36 54 66 26 115 26C164 26 194 54 194 112L200 264C200 284 188 294 170 294H60C42 294 30 284 30 264Z" fill="#416bb0"/>
    <path d="M164 39.6C183.2 53.2 194 77.2 194 112L200 264C200 284 188 294 170 294H150C176 220 180 120 164 39.6Z" fill="#31578f" opacity=".5"/>
    <path d="M52 132C52 78 76 48 115 48C154 48 178 78 178 132" ${PONTO}/>
    <path d="M60 172H170C180 172 185 178 185 187V256C185 270 176 277 165 277H65C54 277 45 270 45 256V187C45 178 50 172 60 172Z" fill="#6c93d3"/>
    <path d="M56 194H174" ${PONTO}/><rect x="152" y="188" width="15" height="27" rx="5" fill="#f5b93c"/><rect x="92" y="92" width="46" height="27" rx="7" fill="#fff"/>` },
};
export const ficha = (it) => (it.foto ? null : PECAS[it.img] || SEM[it.cat]);
const media = (p, k) => p.reduce((s, q) => s + q[k], 0) / p.length;
export const pendura = (it) => !!ficha(it)?.p;
export function peca(it, { chao = false, grande = false, alt = "", varal = false, adia = false, cls = "" } = {}) {
  const f = ficha(it);
  if (!f) return `<span class="peca peca--foto ${cls}"><span class="peca__g"><img src="${esc(it.foto)}" alt="${esc(alt)}" draggable="false"></span></span>`;
  const p = !chao && f.p, ox = p ? media(p, 0) : 0.5, oy = p ? media(p, 1) : 1, b = f.b || [0.08, 0.92];
  const img = f.v ? `<svg viewBox="${f.v}" role="img" aria-label="${esc(alt)}">${f.d}</svg>`
    : `<img ${adia ? "data-" : ""}src="img/recortes/${it.img}${grande ? "" : "-p"}.webp" alt="${esc(alt)}" width="${f.w}" height="${f.h}" decoding="async" draggable="false">`;
  return `<span class="peca m-${f.m} ${p ? "no-varal" : "no-chao"} ${cls}" style="--w:${f.w};--h:${f.h};--e:${f.e};--ox:${+ox.toFixed(3)};--oy:${+oy.toFixed(3)};--a:${p ? f.a : 0}deg;--b0:${b[0]};--b1:${b[1]}"${varal && p ? ` data-p='${JSON.stringify(p)}' data-a="${f.a}" data-e="${f.e}"` : ""}><span class="peca__g">${img}${p ? p.map(([x, y]) => `<i class="peg" style="left:${(x * 100).toFixed(1)}%;top:${(y * 100).toFixed(1)}%"></i>`).join("") : ""}</span></span>`;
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
export const PRENDEDOR = `<i class="peg"></i>`;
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
