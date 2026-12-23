// Motor do mapa: ruas do OpenStreetMap pintadas com as cores da Benevo, só a Região Metropolitana do Recife e sempre em 2D.
import { calmo, aoSair } from "./movimento.js?v=87";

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

export function fazMapa(el, { tema = "sol", folga = () => 60, esquerda = () => 0, aoTocar, embutido = false } = {}) {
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

  /* etiquetas: embaixo da peça; se não couber, vai para um dos lados; em último caso, some */
  const bate = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
  let q = 0;
  const arruma = () => {
    const vis = marcos.filter((m) => (m.t || m.eu) && !m.el.classList.contains("is-fora"));
    vis.forEach((m) => { const p = map.project(ll(m.p)); if (m.eu) { const l = m.eu.offsetWidth, a = m.eu.offsetHeight; m.corpo = [p.x - l / 2 - 4, p.y - a * .55, l + 8, a]; return; } m.x = p.x; m.y = p.y + m.dy; m.lt ||= m.t.offsetWidth; m.corpo = [m.x - m.la / 2, m.y - m.al, m.la, m.al]; });
    const x0 = esquerda() + 6, x1 = gl.clientWidth - 6;
    const postas = [];
    vis.filter((m) => m.t).sort((a, b) => (b.ordem?.() || 0) - (a.ordem?.() || 0)).forEach((m) => {
      const meio = m.y - m.al * 0.5 - 13, op = [["", [m.x - m.lt / 2 - 4, m.y + 2, m.lt + 8, 26]], ["is-dir", [m.x + m.lg / 2 + 6, meio, m.lt + 8, 26]], ["is-esq", [m.x - m.lg / 2 - m.lt - 14, meio, m.lt + 8, 26]]];
      const cabe = op.find(([, r]) => r[0] > x0 && r[0] + r[2] < x1 && !postas.some((o) => bate(o, r)) && !vis.some((o) => o !== m && bate(o.corpo, r)));
      m.t.classList.toggle("is-off", !cabe); m.t.classList.toggle("is-dir", cabe?.[0] === "is-dir"); m.t.classList.toggle("is-esq", cabe?.[0] === "is-esq"); if (cabe) postas.push(cabe[1]);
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
    poe(p, html, { cls = "", ancora = "bottom", ordem, desvio = [0, 0] } = {}) {
      const d = document.createElement("div"); d.className = "pino " + cls; d.innerHTML = html;
      const mk = new lib.Marker({ element: d, anchor: ancora, offset: desvio }).setLngLat(ll(p)).addTo(map), corpo = d.querySelector(".peca") || d;
      const m = { el: d, p, ordem, dy: desvio[1], eu: cls.includes("--eu") && d.querySelector("b"), t: d.querySelector(".pino__t"), lt: 0, lg: corpo.offsetWidth, la: Math.min(corpo.offsetWidth, 90), al: corpo.offsetHeight, x: 0, y: 0, move(n) { m.p = n; mk.setLngLat(ll(n)); fila(); }, tira() { mk.remove(); marcos.splice(marcos.indexOf(m), 1); } };
      marcos.push(m); fila(); return m;
    },
    arruma: () => { marcos.forEach((m) => { m.lt = 0; }); fila(); },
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
