// Gráficos da Benevo: as quantidades ficam penduradas na corda, como toalhas. Quanto mais comprida, maior o número.
import { $, $$, esc } from "./comum.js?v=87";

const redondo = (m) => { const p = [4, 6, 8, 10, 12, 14, 16, 20, 24, 30, 40, 50, 60, 80, 100]; return p.find((x) => x >= m) || Math.ceil(m / 50) * 50; };
/* series: [{ k, nome, cor }]; corte marca um limite no eixo (ex.: o prazo) */
export function toalhas(l, series, titulo, { corte, corteTxt } = {}) {
  const topo = redondo(Math.max(1, ...l.flatMap((r) => series.map((s) => r[s.k])))), uma = series.length === 1, passo = l.length > 16 ? 4 : l.length > 8 ? 2 : 1;
  return `<figure class="toa toa--p${passo} ${uma ? "toa--uma" : ""}" style="--n:${l.length}">
    ${uma ? "" : `<figcaption>${series.map((s) => `<span><i style="background:${s.cor}"></i>${s.nome} <b>${l.reduce((a, r) => a + r[s.k], 0)}</b></span>`).join("")}</figcaption>`}
    <div class="toa__g"><div class="toa__eixo" aria-hidden="true">${(uma ? [] : [0.5, 1]).map((v) => `<span style="top:${v * 100}%">${topo * v}</span>`).join("")}</div>
      <div class="toa__p">${l.map((r, i) => `<div class="toa__s" tabindex="0" data-i="${i}" style="--i:${i}" aria-label="${esc(r.dica)}: ${series.map((s) => `${s.nome.toLowerCase()} ${r[s.k]}`).join(", ")}" data-dica="${esc(r.dica)}" data-v="${esc(JSON.stringify(series.map((s) => [s.nome, r[s.k], s.cor])))}">${series.map((s) => `<i class="toa__b ${corte && i >= corte ? "toa__b--fora" : ""}" style="--h:${(r[s.k] / topo).toFixed(4)};--c:${s.cor}">${uma ? `<b>${r[s.k]}</b>` : ""}</i>`).join("")}</div>`).join("")}</div>
      ${corte ? `<span class="toa__corte" style="left:${(corte / l.length) * 100}%"><em>${esc(corteTxt)}</em></span>` : ""}<div class="toa__d" hidden></div></div>
    <div class="toa__x" aria-hidden="true">${l.map((r, i) => `<span>${(l.length - 1 - i) % passo === 0 ? esc(r.x) : ""}</span>`).join("")}</div>
    <table class="sr"><caption>${esc(titulo)}</caption><tr><th>Período</th>${series.map((s) => `<th>${s.nome}</th>`).join("")}</tr>${l.map((r) => `<tr><td>${esc(r.dica)}</td>${series.map((s) => `<td>${r[s.k]}</td>`).join("")}</tr>`).join("")}</table></figure>`;
}
export const barras = (l, cor) => { const m = Math.max(1, ...l.map((r) => r.n)); return l.length ? `<ul class="barras" style="--c:${cor}">${l.map((r, i) => `<li style="--w:${(r.n / m).toFixed(4)};--i:${i}"><span>${esc(r.nome)}${r.sub ? `<small>${r.sub}</small>` : ""}</span><p><i></i><b>${r.n}</b></p></li>`).join("")}</ul>` : `<p class="nota">Nada neste período.</p>`; };
const uma = (f) => f.classList.contains("toa--uma");
/* a toalha sob o mouse balança e mostra a semana dela */
export function ligaToalhas() {
  $$(".toa").forEach((f) => {
    const g = $(".toa__g", f), d = $(".toa__d", f);
    const mostra = (s) => {
      g.classList.toggle("is-viva", !!s); $$(".toa__s", g).forEach((x) => x.classList.toggle("is-on", x === s));
      if (!s || uma(f)) { d.hidden = true; return; } // com uma série só, o número já está escrito embaixo da toalha
      d.replaceChildren(Object.assign(document.createElement("b"), { textContent: s.dataset.dica }), ...JSON.parse(s.dataset.v).map(([n, v, c]) => { const p = document.createElement("span"), i = document.createElement("i"), b = document.createElement("b"); i.style.background = c; b.textContent = v; p.append(i, b, ` ${n.toLowerCase()}`); return p; }));
      d.hidden = false;
      const x = s.offsetLeft + s.offsetWidth / 2, meia = d.offsetWidth / 2, base = $(".toa__p", g).offsetLeft; d.style.left = Math.max(meia, Math.min(g.clientWidth - meia, base + x)) + "px";
      d.style.top = Math.max(...$$(".toa__b", s).map((b) => b.offsetHeight)) + 20 + "px"; // logo abaixo da toalha
    };
    $$(".toa__s", g).forEach((s) => { s.addEventListener("pointerenter", () => mostra(s)); s.addEventListener("focus", () => mostra(s)); s.addEventListener("click", () => mostra(s)); });
    g.addEventListener("pointerleave", () => mostra(null)); g.addEventListener("focusout", () => mostra(null));
  });
}
