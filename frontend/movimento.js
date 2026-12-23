// Movimento da Benevo. Um relógio só para tudo, e cada parte trabalha apenas enquanto está na tela.

export const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r) => r.querySelector(s);
const $$ = (s, r) => [...r.querySelectorAll(s)];
const limite = (v, a, b) => Math.min(b, Math.max(a, v));
// aproxima a de b na mesma velocidade em telas de 60 ou 144 quadros
const chega = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

/* ---------- Relógio ---------- */
const vivos = new Set(), sobras = [];
let quadro = 0, antes = 0, rolo = scrollY, vRolo = 0;
function tique(agora) {
  const dt = limite((agora - antes) / 1000, 0.001, 0.034); antes = agora;
  vRolo = vRolo * 0.7 + ((scrollY - rolo) / dt) * 0.3; rolo = scrollY;
  vivos.forEach((f) => f(dt, agora / 1000));
  quadro = vivos.size ? requestAnimationFrame(tique) : 0;
}
function acorda(f) {
  vivos.add(f);
  if (!quadro) { antes = performance.now(); rolo = scrollY; quadro = requestAnimationFrame(tique); }
}
const ouve = (alvo, ev, f, op) => { alvo.addEventListener(ev, f, op); sobras.push(() => alvo.removeEventListener(ev, f, op)); };
function enquantoVisivel(el, f) {
  const o = new IntersectionObserver(([e]) => (e.isIntersecting ? acorda(f) : vivos.delete(f)), { rootMargin: "120px" });
  o.observe(el); sobras.push(() => o.disconnect());
}
/* chamada a cada troca de tela: solta tudo o que a tela anterior ligou */
export function recolhe() { vivos.clear(); cancelAnimationFrame(quadro); quadro = 0; sobras.splice(0).forEach((f) => f()); }

/* o que uma tela ligou por conta própria e precisa desligar ao sair */
export const aoSair = (f) => sobras.push(f);

const rato = { x: -1e4, y: -1e4, vx: 0, t: 0 };
addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return;
  const dt = Math.max(8, e.timeStamp - rato.t);
  rato.vx = rato.vx * 0.6 + ((e.clientX - rato.x) / dt) * 400; rato.x = e.clientX; rato.y = e.clientY; rato.t = e.timeStamp;
}, { passive: true });
document.addEventListener("pointerleave", () => { rato.x = rato.y = -1e4; });

/* ---------- Troca de tela e abertura de peça ---------- */
export function transicao(fn, tipo = "tela") {
  const raiz = document.documentElement;
  if (calmo || !document.startViewTransition || document.hidden) { fn(); return Promise.resolve(); }
  raiz.dataset.vt = tipo;
  const t = document.startViewTransition(fn);
  t.ready.catch(() => {});
  return t.finished.catch(() => {}).finally(() => { if (raiz.dataset.vt === tipo) delete raiz.dataset.vt; });
}

/* ---------- Aparecer ao rolar ---------- */
export function revela(escopo = document) {
  const els = $$("[data-rv]:not(.on)", escopo);
  if (calmo) { els.forEach((e) => e.classList.add("on")); return; }
  const o = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("on"); o.unobserve(x.target); } }), { rootMargin: "0px 0px -8% 0px" });
  els.forEach((e) => o.observe(e)); sobras.push(() => o.disconnect());
}

/* ---------- Números que contam ---------- */
export function conta(escopo = document) {
  $$("[data-conta]", escopo).forEach((el) => {
    const ate = +el.dataset.conta;
    if (calmo || !ate) { el.textContent = ate; return; }
    let t0 = 0;
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      const f = (_, t) => { t0 ||= t; const p = Math.min(1, (t - t0) / 1.1); el.textContent = Math.round(ate * (1 - (1 - p) ** 4)); if (p === 1) vivos.delete(f); };
      acorda(f);
    });
    o.observe(el); sobras.push(() => o.disconnect());
  });
}

/* ---------- Cena: a palavra gigante reage ao mouse e as peças têm profundidade ---------- */
export function cena(el) {
  if (calmo) return;
  const pecas = $$("[data-fundo]", el).map((e) => ({ e, d: +e.dataset.fundo }));
  const letras = $$("[data-l]", el).map((e) => ({ e, y: 0, x0: 0, y0: 0 }));
  let tx = 0, ty = 0, raio = 200, alto = 1;
  const medir = () => {
    alto = el.offsetHeight || 1;
    letras.forEach((l) => { const r = l.e.getBoundingClientRect(); l.x0 = r.left + r.width / 2; l.y0 = r.top + scrollY - l.y + r.height / 2; raio = Math.max(90, r.height * 0.62); });
  };
  medir(); setTimeout(medir, 1300); ouve(window, "resize", medir);
  el.addEventListener("benevo:medir", medir);
  enquantoVisivel(el, (dt) => {
    const fora = rato.x < -1e3, mx = fora ? 0 : rato.x / innerWidth - 0.5, my = fora ? 0 : rato.y / innerHeight - 0.5;
    tx = chega(tx, mx, 4, dt); ty = chega(ty, my, 4, dt);
    // no fim da página a folha sobe e devolve a cena: o avanço conta dos dois lados
    const p = limite(Math.min(scrollY, document.documentElement.scrollHeight - innerHeight - scrollY + (el.dataset.volta ? 0 : 1e5)) / alto, 0, 1);
    el.style.setProperty("--p", p.toFixed(4));
    pecas.forEach(({ e, d }) => { e.style.translate = `${(-tx * d * 46).toFixed(1)}px ${(-ty * d * 16 - p * d * 90).toFixed(1)}px`; });
    letras.forEach((l) => {
      const d = Math.hypot(rato.x - l.x0, (rato.y + scrollY - l.y0) * 1.15), a = Math.max(0, 1 - d / (raio * 1.7));
      l.y = chega(l.y, -a * a * raio * 0.34, 9, dt);
      l.e.style.translate = `0 ${l.y.toFixed(1)}px`;
    });
  });
}

/* ---------- Corda ----------
   Cada peça é um pêndulo preso na corda: quem empurra é o arrasto, a rolagem ou a viagem; o peso faz o resto. */
const ler = (p, i) => {
  const pegs = JSON.parse(p.dataset.p);
  return { p, pegs, base: +p.dataset.a, peso: +p.dataset.e || 1, th: 0, w: 0, dy: 0, vy: 0, k: 20 + ((i * 7) % 5) * 1.8, c: 1.5 + (i % 3) * 0.2, x: 0, y: 0, mx: 0, my: 0, meia: 0, incl: 0, g: null };
};
function medir1(o) {
  const w = o.p.offsetWidth, h = o.p.offsetHeight, n = o.pegs.length;
  o.larg = w; o.alt = h;
  o.mx = (o.pegs.reduce((s, q) => s + q[0], 0) / n) * w; o.my = (o.pegs.reduce((s, q) => s + q[1], 0) / n) * h;
  o.meia = n > 1 ? Math.hypot((o.pegs[1][0] - o.pegs[0][0]) * w, (o.pegs[1][1] - o.pegs[0][1]) * h) / 2 : 0;
  o.p.style.transformOrigin = `${o.mx}px ${o.my}px`;
}
function balanca(o, i, forca, dt, t) {
  const vento = Math.sin(t * 0.9 + i * 1.7) * 0.7 + Math.sin(t * 0.43 + i * 0.9) * 0.5;
  o.w += (-o.k * (o.th - vento) - o.c * o.w + forca) * dt; o.th = limite(o.th + o.w * dt, -30, 30);
  o.vy += (-210 * o.dy - 11 * o.vy) * dt; o.dy += o.vy * dt;
}
/* a corda passa por todas as peças e folga entre uma peça e outra */
function estica(itens, curva, x0, x1, linhas) {
  const pts = [[x0, curva(x0)]];
  itens.forEach((o, i) => {
    const y = o.y + o.dy, ant = itens[i - 1];
    const giro = o.incl + o.th * (o.meia ? 0.72 : 1), r = (giro * Math.PI) / 180, mx = o.meia * Math.cos(r), my = o.meia * Math.sin(r);
    const ini = ant ? ant.x + ant.meia : x0, xm = (ini + o.x - mx) / 2;
    if (o.x - mx - ini > 46) pts.push([xm, curva(xm)]);
    if (o.meia) pts.push([o.x - mx, y - my], [o.x + mx, y + my]); else pts.push([o.x, y]);
    const g = o.base + giro, tx = o.x - o.mx - (o.x0 || 0);
    if (g !== o.g || y !== o.py || tx !== o.ptx) { o.p.style.transform = `translate3d(${o.x0 == null ? tx.toFixed(1) : 0}px,${(y - o.my).toFixed(2)}px,0) rotate(${g.toFixed(2)}deg)`; o.g = g; o.py = y; o.ptx = tx; }
  });
  pts.push([x1, curva(x1)]);
  let d = `M${pts[0][0]},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] || c, t = 0.17;
    d += `C${(b[0] + (c[0] - a[0]) * t).toFixed(1)},${(b[1] + (c[1] - a[1]) * t).toFixed(1)} ${(c[0] - (e[0] - b[0]) * t).toFixed(1)},${(c[1] - (e[1] - b[1]) * t).toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}`;
  }
  linhas.forEach((l) => l.setAttribute("d", d));
}

/* ---------- Varal: a corda que se arrasta ---------- */
export function varal(el) {
  const trilho = $(".varal__trilho", el), pista = $(".varal__pista", el), fio = $(".varal__fio", el), linhas = $$("path", fio);
  const itens = $$("[data-p]", pista).filter((e) => e.offsetWidth).map(ler), rolam = $$("[data-rola]", pista).map((e) => ({ e, gira: e.dataset.rola === "gira" && $("img", e) }));
  itens.forEach((o) => { o.e = o.p.closest(".varal__i"); o.txt = $(".varal__txt", o.e); });
  let W = 1, topo = 40, barriga = 40;
  const curva = (x) => topo + barriga * 4 * (x / W) * (1 - x / W) - (x < 0 || x > W ? 6 : 0);
  const pinta = () => estica(itens, curva, -30, W + 30, linhas);
  const medir = () => {
    const cs = getComputedStyle(el);
    W = Math.max(pista.scrollWidth, trilho.clientWidth); topo = parseFloat(cs.getPropertyValue("--fio-y")) || 40;
    barriga = Math.min(parseFloat(cs.getPropertyValue("--barriga")) || 64, W * 0.034);
    fio.setAttribute("viewBox", `0 0 ${W} 400`); fio.style.width = W + "px";
    itens.forEach((o) => {
      medir1(o); o.x0 = o.e.offsetLeft + o.p.offsetLeft; o.x = o.x0 + o.mx; o.y = curva(o.x) + 4 + o.peso * 8;
      o.incl = o.meia ? (Math.atan((curva(o.x + 40) - curva(o.x - 40)) / 80) * 180) / Math.PI : 0; o.g = null;
      if (o.txt) o.txt.style.top = o.y + (o.alt - o.my) + 14 + "px";
    });
    pinta();
  };

  /* arrastar com o mouse; no toque, a rolagem é a do próprio aparelho */
  let pega = null, solto = 0, arrastou = false;
  trilho.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse" && !e.button) { pega = { x: e.clientX, s: trilho.scrollLeft, u: e.clientX, t: e.timeStamp, v: 0 }; solto = 0; arrastou = false; } });
  ouve(window, "pointermove", (e) => {
    if (!pega) return;
    if (!arrastou && Math.abs(e.clientX - pega.x) > 6) { arrastou = true; el.classList.add("is-arrasto"); }
    if (!arrastou) return;
    trilho.scrollLeft = pega.s - (e.clientX - pega.x);
    const dt = Math.max(6, e.timeStamp - pega.t); pega.v = pega.v * 0.5 - ((e.clientX - pega.u) / dt) * 500; pega.u = e.clientX; pega.t = e.timeStamp;
  });
  const larga = () => { if (!pega) return; solto = arrastou ? limite(pega.v, -2600, 2600) : 0; pega = null; el.classList.remove("is-arrasto"); };
  ouve(window, "pointerup", larga); ouve(window, "pointercancel", larga);
  trilho.addEventListener("click", (e) => { if (arrastou) { e.stopPropagation(); e.preventDefault(); arrastou = false; } }, true);
  trilho.addEventListener("dragstart", (e) => e.preventDefault());
  itens.forEach((o) => {
    o.e.addEventListener("pointerenter", (e) => { if (e.pointerType !== "mouse" || pega) return; o.w += limite(-rato.vx * 0.12, -70, 70) || 26; o.vy += 60; });
    o.e.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) o.w += 40; });
  });

  medir(); ouve(window, "resize", medir); document.fonts?.ready.then(() => el.isConnected && medir());
  const passa = () => { const max = trilho.scrollWidth - trilho.clientWidth; el.classList.toggle("tem-mais", max > 8 && trilho.scrollLeft < max - 8); };
  passa(); trilho.addEventListener("scroll", passa, { passive: true });
  if (calmo) return;

  itens.forEach((o, i) => { o.w = (i % 2 ? 1 : -1) * (46 + (i % 3) * 16); });
  let sl = trilho.scrollLeft, v = 0;
  enquantoVisivel(el, (dt, t) => {
    if (!pega && Math.abs(solto) > 6) { trilho.scrollLeft += solto * dt; solto *= Math.exp(-2.6 * dt); }
    const s = trilho.scrollLeft, vAntes = v; v = v * 0.55 + ((s - sl) / dt) * 0.45; sl = s;
    const f = -v * 0.085 - limite((v - vAntes) / dt, -7000, 7000) * 0.012;
    itens.forEach((o, i) => balanca(o, i, f + vRolo * 0.03 * (i % 2 ? 1 : -1), dt, t));
    rolam.forEach(({ e, gira }) => { const x = s * 0.22; e.style.translate = `${x.toFixed(1)}px 0`; if (gira) gira.style.rotate = ((x / (Math.PI * e.offsetWidth)) * 360).toFixed(1) + "deg"; });
    pinta();
  });
}

/* ---------- Viagem: grupos de peças que correm pela mesma corda, de casa em casa ---------- */
export function viagem(el, lugar) {
  const linhas = $$("path", el), grupos = $$(".viagem", el).map((g) => ({ g, x: -0.6, de: -0.6, ate: -0.6, t: 9, v: 0, a: 0, itens: $$("[data-p]", g).map(ler) }));
  const T = 1.55;
  let W = 1, topo = 40, barriga = 40;
  const curva = (x) => topo + barriga * 4 * (x / W) * (1 - x / W);
  const medir = () => {
    const cs = getComputedStyle(el);
    W = el.clientWidth; topo = parseFloat(cs.getPropertyValue("--fio-y")) || 40; barriga = parseFloat(cs.getPropertyValue("--barriga")) || 60;
    $("svg", el).setAttribute("viewBox", `0 0 ${W} 400`);
    grupos.forEach((g) => {
      let x = 0; const vao = parseFloat(cs.getPropertyValue("--vao")) || 20;
      g.itens.forEach((o) => { medir1(o); o.dx = x + o.mx; x += o.larg + vao; });
      g.meio = (x - vao) / 2; g.larg = x - vao; if (g.larg > W && g.itens[1]) g.meio = g.itens[1].dx - g.itens[1].mx + g.itens[1].larg / 2; // não cabe inteiro: centra a peça principal
    });
  };
  const pinta = () => {
    const vis = [];
    grupos.forEach((g) => {
      const fora = g.x < -0.3 || g.x > 1.3; g.g.style.visibility = fora ? "hidden" : "";
      if (!fora) g.itens.forEach((o) => { o.x = g.x * W + o.dx - g.meio; o.y = curva(o.x) + 5 + o.peso * 10; o.incl = o.meia ? (Math.atan((curva(o.x + 40) - curva(o.x - 40)) / 80) * 180) / Math.PI : 0; vis.push(o); });
    });
    estica(vis.sort((a, b) => a.x - b.x), curva, -40, W + 40, linhas);
  };
  medir(); ouve(window, "resize", () => { medir(); pinta(); });
  $$("img", el).forEach((im) => im.addEventListener("load", medir, { once: true }));
  if (!calmo) acorda((dt, t) => {
    grupos.forEach((g) => {
      if (g.t < T) {
        g.t = Math.min(T, g.t + dt);
        const u = g.t / T, s = u * u * u * (10 - 15 * u + 6 * u * u), x = g.de + (g.ate - g.de) * s, v = ((x - g.x) * W) / dt;
        g.a = g.a * 0.6 + ((v - g.v) / dt) * 0.4; g.v = v; g.x = x;
      } else { g.a *= 0.8; g.v = 0; }
      g.itens.forEach((o, i) => balanca(o, i, limite(-g.a * 0.2, -520, 520), dt, t));
    });
    pinta();
  });
  return {
    vai(n, passo, seco) {
      const g = grupos[n], ate = lugar(passo, g.larg / W);
      if (seco || calmo) { g.x = g.de = g.ate = ate; g.t = T; pinta(); return; }
      g.de = g.x; g.ate = ate; g.t = 0; g.v = 0;
    },
    /* de volta ao começo da corda, fora da tela */
    guarda(n) { const g = grupos[n]; g.x = g.de = g.ate = -0.6; g.t = T; },
    centro: (n) => [grupos[n].x * W, topo + barriga],
    pinta,
  };
}

/* ---------- Barra do topo ----------
   Solta no começo da página, vira cápsula ao rolar, encolhe ao descer e abre de novo ao subir ou passar o mouse. */
export function capsula(topo, { sempre = false } = {}) {
  const cap = $(".cap", topo), vaos = $$(".cap__vao", topo), nav = $(".cap__nav", topo), tinta = $(".cap__tinta", topo);
  const links = nav ? $$("a", nav) : [], atual = links.find((a) => a.hasAttribute("aria-current"));
  let ultimo = scrollY, acum = 0, mini = false, segue = 0;
  const pinta = (a, seco) => {
    if (!tinta) return;
    links.forEach((x) => x.classList.toggle("is-tinta", x === a));
    if (!a) { tinta.style.opacity = "0"; return; }
    const e = a.offsetLeft, d = nav.offsetWidth - e - a.offsetWidth, indo = e >= (parseFloat(tinta.style.left) || 0);
    // a borda da frente chega antes da de trás: a tinta estica e se recolhe
    tinta.style.transition = seco ? "none" : `left ${indo ? 0.55 : 0.3}s var(--suave), right ${indo ? 0.3 : 0.55}s var(--suave), opacity .3s`;
    tinta.style.left = e + "px"; tinta.style.right = d + "px"; tinta.style.opacity = "1";
  };
  const abre = () => {
    if (!nav || getComputedStyle(nav).display === "none") return;
    const cs = getComputedStyle(topo), livre = topo.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), ocupa = cap.scrollWidth - vaos.reduce((x, v) => x + v.offsetWidth, 0);
    vaos.forEach((v) => { v.style.width = (topo.classList.contains("is-cap") ? 14 : Math.max(14, (livre - ocupa) / vaos.length)) + "px"; });
  };
  const persegue = (ms) => { const fim = performance.now() + ms; cancelAnimationFrame(segue); const f = () => { pinta(atual, true); if (performance.now() < fim) segue = requestAnimationFrame(f); }; f(); };
  const muda = () => {
    const y = scrollY, d = y - ultimo; ultimo = y;
    const eraCap = topo.classList.contains("is-cap"), cp = sempre || y > 48;
    acum = Math.sign(d) === Math.sign(acum) ? acum + d : d;
    if (cp !== eraCap) { topo.classList.toggle("is-cap", cp); abre(); }
    const m = cp && !sempre && (acum > 36 ? true : acum < -24 ? false : mini) && y > 200;
    if (m !== mini) { mini = m; topo.classList.toggle("is-mini", m); persegue(700); }
  };
  topo.classList.toggle("is-cap", sempre || scrollY > 48);
  pinta(atual, true); abre();
  ouve(window, "scroll", muda, { passive: true });
  ouve(window, "resize", () => { abre(); pinta(atual, true); });
  document.fonts?.ready.then(() => { if (topo.isConnected) { abre(); pinta(atual, true); } });
  links.forEach((a) => a.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && pinta(a)));
  nav?.addEventListener("pointerleave", () => pinta(atual));
  cap.addEventListener("pointerenter", () => { if (mini) { topo.classList.add("is-aberta"); persegue(700); } });
  cap.addEventListener("pointerleave", () => { if (topo.classList.contains("is-aberta")) { topo.classList.remove("is-aberta"); persegue(700); } });
}

/* ---------- Menu lateral do painel: a mesma tinta, agora na vertical ---------- */
let tintaEm = null;
export function lateral(el) {
  const nav = $(".lado__nav", el), tinta = $(".lado__t", el), links = $$("a", nav), atual = links.find((a) => a.hasAttribute("aria-current"));
  const pinta = (a, seco) => {
    links.forEach((x) => x.classList.toggle("is-tinta", x === a));
    if (!a) { tinta.style.opacity = "0"; return; }
    const c = a.offsetTop, b = nav.offsetHeight - c - a.offsetHeight, desce = c >= (parseFloat(tinta.style.top) || 0);
    tinta.style.transition = seco ? "none" : `top ${desce ? 0.55 : 0.3}s var(--suave), bottom ${desce ? 0.3 : 0.55}s var(--suave), opacity .3s`;
    tinta.style.top = c + "px"; tinta.style.bottom = b + "px"; tinta.style.opacity = "1";
  };
  if (tintaEm != null && atual && links[tintaEm]) { pinta(links[tintaEm], true); void tinta.offsetWidth; pinta(atual, calmo); } else pinta(atual, true);
  tintaEm = atual ? links.indexOf(atual) : null;
  links.forEach((a) => a.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && pinta(a)));
  nav.addEventListener("pointerleave", () => pinta(atual));
}

/* ---------- Letras que trocam uma a uma ----------
   A letra velha sobe, a nova vem de baixo, e o espaço de cada uma se ajusta no caminho. */
export function trocaPalavra(el, nova, larg) {
  if (el.dataset.palavra === nova) return;
  el.dataset.palavra = nova;
  $$("[data-l]", el).forEach((s, n) => {
    $$("i", s).forEach((i) => { i.className = "troca__sai"; setTimeout(() => i.remove(), calmo ? 0 : 900); });
    const i = document.createElement("i"); i.className = "troca__entra"; i.textContent = nova[n] || ""; s.append(i);
    s.style.width = larg(nova[n] || "") + "em";
  });
  setTimeout(() => el.closest(".cena")?.dispatchEvent(new Event("benevo:medir")), 950);
}
