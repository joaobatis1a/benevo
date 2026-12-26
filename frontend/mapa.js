// Motor do mapa: ruas do OpenStreetMap pintadas com as cores da Benevo, só a Região Metropolitana do Recife e sempre em 2D.
import { calmo, aoSair } from "./movimento.js?v=90";

export const RMR = { n: -7.72, s: -8.42, w: -35.24, e: -34.8 };
export const RECIFE = [-8.075, -34.905];
export const BAIRROS = { "Boa Viagem": [-8.1195, -34.9015], "Ibura": [-8.1235, -34.9375] };
const ESTILO = "https://tiles.openfreemap.org/styles/positron";
const TEMAS = {
  sol: { terra: "#f5b93c", bairro: "#f3b332", agua: "#9cc8f0", verde: "#e8aa2b", rua: "#fbd37a", via: "#fde3a4", predio: "#efad2c", texto: "#1f365c", rio: "#33507f", fio: "#1f365c" },
  noite: { terra: "#1f365c", bairro: "#223b64", agua: "#9cc8f0", verde: "#28456f", rua: "#36528180", via: "#46659a", predio: "#294370", texto: "#ffffff", rio: "#1f365c", fio: "#f5b93c" },
  ceu: { terra: "#dfeefc", bairro: "#d6e8fa", agua: "#9cc8f0", verde: "#cfe3f6", rua: "#ffffff", via: "#ffffff", predio: "#cfe1f4", texto: "#1f365c", rio: "#33507f", fio: "#1f365c" },
};
const rad = (d) => (d * Math.PI) / 180;
export const naRMR = (p) => p[0] <= RMR.n && p[0] >= RMR.s && p[1] >= RMR.w && p[1] <= RMR.e;
export function distKm(a, b) {
  const y = rad(b[0] - a[0]), x = rad(b[1] - a[1]), h = Math.sin(y / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(x / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
export const fmtKm = (v) => (v < 10 ? v.toFixed(1) : String(Math.round(v))).replace(".", ",") + " km";

/* o estilo do OpenFreeMap chega em cinza: cada camada ganha a cor da Benevo antes de aparecer */
let pedido = null;
const baixa = () => (pedido ||= fetch(ESTILO).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch((e) => { pedido = null; throw e; }));
function pinta(estilo, K) {
  const s = structuredClone(estilo);
  const pequeno = innerWidth <= 860; // no celular, os nomes das cidades disputam lugar com as peças
  s.layers = s.layers.filter((l) => !(pequeno && /label_(city|town|village)/.test(l.id)) && !/^boundary|glacier|ice_shelf|shield|airport|label_(state|country)|highway-name|dashline|^aeroway|highway_path|railway|road_pier|waterway_line_label/.test(l.id));
  s.layers.forEach((l) => {
    if (/label_(city|town)/.test(l.id)) l.maxzoom = 13.4; // de perto, o nome da cidade só atrapalha a peça
    const p = (l.paint ||= {}), f = l["source-layer"], so = { highway_minor: 12.7, label_other: 13, building: 14 }[l.id]; // de longe, só o que orienta
    if (so) l.minzoom = Math.max(so, l.minzoom || 0);
    if (l.type === "symbol") {
      const rio = f === "water_name" || f === "waterway";
      Object.assign(p, { "text-color": rio ? K.rio : K.texto, "text-halo-color": rio ? K.agua : K.terra, "text-halo-width": 2, "text-opacity": /label_(other|village)/.test(l.id) ? 0.78 : 1 });
      l.layout = { ...l.layout, "text-transform": "none", "text-letter-spacing": 0, "text-font": [/city|town/.test(l.id) ? "Noto Sans Bold" : "Noto Sans Regular"] }; delete p["icon-color"];
    } else if (l.id === "background") p["background-color"] = K.terra;
    else if (f === "water") p["fill-color"] = K.agua;
    else if (f === "waterway") p["line-color"] = K.agua;
    else if (l.id === "park" || l.id === "landcover_wood") Object.assign(p, { "fill-color": K.verde, "fill-opacity": 1 });
    else if (f === "landuse") Object.assign(p, { "fill-color": K.bairro, "fill-opacity": 1 });
    else if (f === "building") Object.assign(p, { "fill-color": K.predio, "fill-outline-color": K.predio });
    else if (f === "transportation") p[l.type === "fill" ? "fill-color" : "line-color"] = /casing/.test(l.id) ? K.terra : /major|motorway/.test(l.id) ? K.via : K.rua;
  });
  return s;
}
/* a linha entre duas casas pende como um varal */
function corda(a, b, n = 60) {
  const A = [a[1], a[0]], B = [b[1], b[0]], dx = B[0] - A[0], dy = B[1] - A[1];
  let nx = dy, ny = -dx; if (ny > 0 || (Math.abs(ny) < Math.abs(nx) * 0.25 && nx > 0)) { nx = -nx; ny = -ny; }
  const C = [(A[0] + B[0]) / 2 + nx * 0.2, (A[1] + B[1]) / 2 + ny * 0.2];
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * A[0] + 2 * u * t * C[0] + t * t * B[0], u * u * A[1] + 2 * u * t * C[1] + t * t * B[1]]; });
}

export function fazMapa(el, { tema = "sol", folga = () => 60, esquerda = () => 0, teto = () => 0, evita = () => null, aoTocar, embutido = false } = {}) {
  const K = TEMAS[tema], lib = window.maplibregl, marcos = [], gl = document.createElement("div"), ll = (p) => [p[1], p[0]];
  gl.className = "mapk__gl"; gl.setAttribute("aria-hidden", "true"); el.classList.add("mapk"); el.style.setProperty("--terra", K.terra); el.style.setProperty("--texto", K.texto); el.prepend(gl);
  const falha = () => { if (!el.querySelector(".mapk__falha")) el.insertAdjacentHTML("beforeend", `<p class="mapk__falha">As ruas não carregaram. Confira sua conexão e recarregue a página.</p>`); };
  let map, vivo = true, fio = null, passo = 0;
  try {
    if (!lib) throw new Error("sem maplibre");
    map = new lib.Map({ container: gl, style: { version: 8, sources: {}, layers: [{ id: "fundo", type: "background", paint: { "background-color": K.terra } }] }, center: ll(RECIFE), zoom: 11, minZoom: 8.6, maxZoom: 17.4, maxPitch: 0, maxBounds: [[RMR.w, RMR.s], [RMR.e, RMR.n]], attributionControl: false, fadeDuration: 260, dragRotate: false, pitchWithRotate: false, touchPitch: false });
  } catch { falha(); return null; }
  aoSair(() => { vivo = false; cancelAnimationFrame(passo); try { map.remove(); } catch { /* já se foi */ } });
  map.touchZoomRotate.disableRotation(); map.keyboard.disableRotation();
  if (embutido) { map.scrollZoom.disable(); if (matchMedia("(pointer: coarse)").matches) map.dragPan.disable(); } // dentro de uma página, rolar é da página
  const liga = () => {
    if (map.getSource("fio")) return;
    map.addSource("fio", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    map.addLayer({ id: "fio", type: "line", source: "fio", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": K.fio, "line-width": 4 } });
    if (fio) poe(fio);
  };
  const poe = (pts) => { fio = pts; map.getSource("fio")?.setData({ type: "FeatureCollection", features: pts ? [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: pts } }] : [] }); };
  map.on("style.load", liga);
  baixa().then((e) => { if (!vivo) return; map.setStyle(pinta(e, K), { diff: false }); map.once("idle", () => el.classList.add("tem-ruas")); }).catch(() => vivo && falha());

  /* o nome fica embaixo da peça; sobe se fosse cobrir o "você", e nunca passa da borda do mapa */
  let q = 0;
  /* peças vizinhas se afastam até caberem lado a lado; quem saiu do lugar fica preso por um fio ao ponto certo */
  const afasta = (eu, pe, x0, x1) => {
    const y0 = teto(), cx = marcos.filter((m) => m.t && !m.el.classList.contains("is-fora")).map((m) => {
      const g = m.el.querySelector(".peca"), sel = m.el.classList.contains("is-sel"), z = sel ? 1.45 : m.el.classList.contains("is-longe") ? 0.78 : 1, p = map.project(ll(m.p)), w = g.offsetWidth * z, h = g.offsetHeight * z, lw = m.t.offsetWidth / 2;
      m.cima = !!pe && Math.abs(pe.x - p.x) < lw + eu.eu.offsetWidth / 2 && pe.y > p.y - 10 && pe.y < p.y + 80; // o nome sobe se fosse cobrir o "você"
      return { m, p, w, h, sel, x: p.x, y: p.y - h / 2, vista: p.x > x0 && p.x < x1 && p.y > y0 && p.y < gl.clientHeight };
    });
    // sem espaço entre os dois pontos, a distância fica só na ficha
    const alvo = cx.find((c) => c.sel);
    marcos.filter((m) => m.km).forEach((m) => {
      const p = map.project(ll(m.p)), w = m.km.offsetWidth / 2 + 6, h = m.km.offsetHeight / 2 + 4, bate = (x, y, lw, lh) => Math.abs(p.x - x) < w + lw / 2 && Math.abs(p.y - y) < h + lh / 2;
      m.some = (!!pe && bate(pe.x, pe.y, eu.eu.offsetWidth, eu.eu.offsetHeight * 0.8)) || (!!alvo && (bate(alvo.x, alvo.y, alvo.w, alvo.h) || bate(Math.min(Math.max(alvo.x, x0 + alvo.m.t.offsetWidth / 2), x1 - alvo.m.t.offsetWidth / 2), alvo.p.y + (alvo.m.cima ? -alvo.h - 14 : 14), alvo.m.t.offsetWidth, alvo.m.t.offsetHeight)));
      m.el.style.visibility = m.some ? "hidden" : "";
    });
    // a escolhida fica no ponto certo com o nome, e as outras é que abrem espaço
    const s = cx.find((c) => c.sel); if (s) { const lh = s.m.t.offsetHeight; cx.push({ fixo: true, nome: true, x: s.x, y: s.m.cima ? s.y - s.h / 2 - lh / 2 : s.p.y + lh / 2, w: s.m.t.offsetWidth, h: lh }); }
    marcos.filter((m) => m.km && !m.some).forEach((m) => { const p = map.project(ll(m.p)); cx.push({ fixo: true, nome: true, x: p.x, y: p.y, w: m.km.offsetWidth, h: m.km.offsetHeight }); });
    const bt = evita(), cx0 = gl.getBoundingClientRect(), rb = bt?.getBoundingClientRect(); // o botão por cima do mapa também ocupa lugar
    if (rb?.width) cx.push({ fixo: true, x: rb.left - cx0.left + rb.width / 2, y: rb.top - cx0.top + rb.height / 2, w: rb.width, h: rb.height });
    if (pe) cx.push({ fixo: true, p: pe, x: pe.x, y: pe.y, w: eu.eu.offsetWidth, h: eu.eu.offsetHeight * 0.8 });
    for (let n = 0; n < 60; n++) {
      let mexeu = false;
      for (let i = 0; i < cx.length; i++) for (let j = i + 1; j < cx.length; j++) {
        const a = cx[i], b = cx[j]; if ((a.fixo && b.fixo) || (a.sel && b.nome) || (b.sel && a.nome)) continue;
        const fx = (a.w + b.w) / 2 + 4 - Math.abs(a.x - b.x), fy = (a.h + b.h) / 2 + 4 - Math.abs(a.y - b.y);
        if (fx <= 0.5 || fy <= 0.5) continue;
        mexeu = true; const eixo = fx < fy || n > 24 ? "x" : "y", f = ((eixo === "x" ? fx : fy) + 0.5) * (a[eixo] <= b[eixo] ? 1 : -1), pa = a.fixo || (a.sel && !b.fixo) ? 0 : b.fixo || b.sel ? 1 : 0.5;
        a[eixo] -= f * pa; b[eixo] += f * (1 - pa);
      }
      cx.forEach((c) => { if (c.vista) { c.x = Math.min(Math.max(c.x, x0 + c.w / 2), x1 - c.w / 2); c.y = Math.max(c.y, y0 + c.h / 2); } });
      if (!mexeu) break;
    }
    cx.forEach((c) => {
      if (c.fixo) return;
      const dx = c.x - c.p.x, dy = c.y + c.h / 2 - c.p.y, s = c.m.el.style, longe = Math.hypot(dx, dy);
      c.m.dx = dx; c.m.dy = dy; s.setProperty("--sx", `${dx.toFixed(1)}px`); s.setProperty("--sy", `${dy.toFixed(1)}px`);
      const my = dy - c.h * 0.35; s.setProperty("--fio", `${Math.hypot(dx, my).toFixed(1)}px`); s.setProperty("--ang", `${Math.atan2(my, dx).toFixed(3)}rad`);
      c.m.el.classList.toggle("is-preso", longe > 14 && !c.sel && !(pe && Math.abs(pe.x - c.p.x) < eu.eu.offsetWidth / 2 + 6 && Math.abs(pe.y - c.p.y) < 30));
    });
  };
  const arruma = () => {
    const eu = marcos.find((m) => m.eu), pe = eu && map.project(ll(eu.p)), x0 = esquerda() + 10, x1 = gl.clientWidth - 10;
    afasta(eu, pe, x0, x1);
    marcos.forEach((m) => {
      if (!m.t) return;
      const p = map.project(ll(m.p)), l = (m.t.offsetWidth || 0) / 2; p.x += m.dx || 0;
      m.t.style.setProperty("--dx", `${Math.max(x0 - (p.x - l), 0) - Math.max(p.x + l - x1, 0)}px`);
      m.t.classList.toggle("is-cima", !!m.cima);
    });
  };
  const fila = () => { cancelAnimationFrame(q); q = requestAnimationFrame(() => vivo && arruma()); };
  map.on("move", fila); map.on("resize", fila);
  const mx = (g) => (g + 180) / 360, my = (a) => (1 - Math.log(Math.tan(rad(a)) + 1 / Math.cos(rad(a))) / Math.PI) / 2;
  const minimo = () => { const W = gl.clientWidth, H = gl.clientHeight; if (W && H) map.setMinZoom(Math.max(7, Math.log2(Math.max(W / (512 * (mx(RMR.e) - mx(RMR.w))), H / (512 * (my(RMR.s) - my(RMR.n))))))); };
  minimo(); map.on("resize", minimo);
  if (aoTocar) map.on("click", (e) => { if (!e.originalEvent.target.closest?.(".pino")) aoTocar([e.lngLat.lat, e.lngLat.lng]); });
  const ms = (v) => (calmo ? 0 : v);
  return {
    map, tema: K,
    poe(p, html, { cls = "", ancora = "bottom", desvio = [0, 0] } = {}) {
      const d = document.createElement("div"); d.className = "pino " + cls; d.innerHTML = html;
      const mk = new lib.Marker({ element: d, anchor: ancora, offset: desvio }).setLngLat(ll(p)).addTo(map);
      const m = { el: d, p, dy: desvio[1], eu: cls.includes("--eu") && d.querySelector("b"), t: d.querySelector(".pino__t"), km: d.querySelector(".pino__km"), move(n) { m.p = n; mk.setLngLat(ll(n)); fila(); }, tira() { mk.remove(); marcos.splice(marcos.indexOf(m), 1); } };
      marcos.push(m); fila(); return m;
    },
    arruma: () => fila(),
    enquadra(ps, anima = true, max = 13.4) { const b = new lib.LngLatBounds(); ps.forEach((p) => b.extend(ll(p))); map.fitBounds(b, { padding: folga(), maxZoom: max, duration: anima ? ms(1500) : 0, essential: true, easing: (t) => 1 - (1 - t) ** 4 }); },
    vai(p, z, folgas = {}) { map.jumpTo({ center: ll(p), zoom: z, padding: { top: 0, right: 0, bottom: 0, left: 0, ...folgas } }); },
    voa(p, z = map.getZoom()) { map.easeTo({ center: ll(p), zoom: z, duration: ms(900), essential: true }); },
    zoom(d) { map.zoomTo(map.getZoom() + d, { duration: ms(420) }); },
    /* estica a corda de um ponto ao outro e devolve o meio dela */
    fio(a, b, fim) {
      cancelAnimationFrame(passo);
      if (!a) { poe(null); return null; }
      const pts = corda(a, b), meio = pts[30];
      if (calmo) { poe(pts); fim?.(); return [meio[1], meio[0]]; }
      const t0 = performance.now() + 350, f = (t) => { if (!vivo) return; const u = Math.max(0, Math.min(1, (t - t0) / 1100)), n = Math.round((1 - (1 - u) ** 3) * 60); poe(n > 1 ? pts.slice(0, n + 1) : null); if (u < 1) passo = requestAnimationFrame(f); else fim?.(); };
      passo = requestAnimationFrame(f); return [meio[1], meio[0]];
    },
  };
}
