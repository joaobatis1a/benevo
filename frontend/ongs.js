// ONGs no mapa: uma peça de verdade marca cada uma, e um varal liga a sua casa até a escolhida.
import { $, $$, esc, ph, state, ONGS, render, plural, ong, todas, peca, abertaAgora, trilha, busca, varalDe, aviso, espera } from "./comum.js?v=90";
import { calmo, varal, transicao } from "./movimento.js?v=90";
import { fazMapa, BAIRROS, RECIFE, distKm, fmtKm, naRMR } from "./mapa.js?v=90";

const MARCO = { esperanca: "urso-cachecol", vestir: "caminhao", abraco: "patinho", cuidar: "triciclo", acolhem: "vestido-amarelo", amarela: "vestido-rosa", recomeco: "carrinho-azul" };
const TOM = { esperanca: "s", vestir: "m", abraco: "s", cuidar: "c", acolhem: "s", amarela: "m", recomeco: "y" };
export const marco = (o) => ({ img: MARCO[o.id], cat: "brinquedo", nome: o.nome });
const eu = () => (state.session === "beneficiario" ? state.bProfile : state.profile);
const origem = () => { const p = eu(), l = BAIRROS[p.bairro]; return state.loc || { p: l || RECIFE, nome: l ? p.bairro : "Recife" }; };
const pecasDe = (o) => todas().filter((i) => i.ong === o.id && i.status === "Disponível").sort((a, b) => a.dias - b.dias);
const lugares = () => { const org = origem(); return ONGS.map((o) => ({ o, d: distKm(org.p, [o.lat, o.lng]), n: pecasDe(o).length })); };
const visiveis = () => { const f = state.oMap, q = f.q.trim().toLowerCase(); return lugares().filter(({ o }) => (o.nome + " " + o.bairro).toLowerCase().includes(q)).sort((a, b) => (f.sort === "itens" ? b.n - a.n || a.d - b.d : a.d - b.d)); };

const linha = ({ o, d, n }) => `<li><button class="lugar t-${TOM[o.id]} ${o.id === ong().id ? "is-minha" : ""}" type="button" data-oid="${o.id}">
  <span class="lugar__t"><b>${esc(o.nome)}</b><small>${esc(o.bairro)}, a ${fmtKm(d)}</small><small class="lugar__n">${o.id === ong().id ? "Sua ONG. " : ""}${n ? plural(n, "peça agora", "peças agora") : "Sem peças agora"}</small></span>
  <span class="lugar__p" aria-hidden="true">${peca(marco(o), { chao: true })}</span></button></li>`;

/* vitrine: a mesma ficha, mostrada no perfil da ONG como a família vê */
export function fichaOng(o, vitrine = false) {
  const l = pecasDe(o), a = abertaAgora(o), minha = !vitrine && o.id === ong().id, d = distKm(vitrine ? BAIRROS[state.bProfile.bairro] || RECIFE : origem().p, [o.lat, o.lng]), quem = vitrine || state.session === "beneficiario";
  return `<div class="lugar-f">
    <div class="lugar-f__c t-${TOM[o.id]}">${l.length ? varalDe(l.slice(0, 9), { rotulo: `Peças na ${o.nome}`, fixo: true, legenda: (i) => `<b>${esc(i.nome)}</b>` }) : `<svg class="bloco__fio" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1Q50 19 100 1"/></svg><p>O varal está vazio agora.</p>`}
      <button class="redondo lugar-f__v" type="button" data-volta aria-label="Voltar para a lista">${ph("caret-left", 22)}</button></div>
    <div class="lugar-f__t">
      <h2 tabindex="-1">${esc(o.nome)}</h2><p>${esc(o.desc)}</p>
      <dl><div><dt>Onde</dt><dd>${esc(o.end.replace(" · ", ", "))}<small>a ${fmtKm(d)} de você, em linha reta</small></dd></div>
        <div><dt>Quando</dt><dd>${a.txt.replace(/às /g, "às\u00a0")}<small>${esc(o.horario)}</small></dd></div>
        <div><dt>No varal</dt><dd>${l.length ? plural(l.length, "peça disponível", "peças disponíveis") : "Nada disponível agora"}</dd></div></dl>
      <div class="acoes">${minha ? `<a class="btn" href="${quem ? "#/beneficiario/catalogo" : "#/doador/doar"}">${quem ? "Ver as peças" : "Doar para ela"}</a>` : `<button class="btn" type="button" data-escolhe>${quem ? "Quero retirar aqui" : "Quero doar aqui"}</button>`}
        <a class="btn btn--linha" href="https://www.google.com/maps/dir/?api=1&destination=${o.lat},${o.lng}" target="_blank" rel="noopener">Como chegar</a></div>
      ${minha ? `<p class="nota">Esta é a sua ONG.</p>` : ""}</div></div>`;
}

export const mapa = {
  nome: "ongs", semCena: true,
  html() {
    const f = state.oMap, org = origem();
    return { ativa: "ongs", cls: "folha--mapa", folha: `<section class="mapa">
      <h1 class="sr">ONGs perto de você</h1>
      <div class="mapa__m" id="mapa" role="application" aria-label="Mapa das ONGs. Arraste para mover e use a rodinha ou os botões para aproximar."></div>
      <aside class="mapa__p">
        <div class="mapa__l"><h2>Perto de você</h2><p>${ONGS.length} ONGs, contando a partir de ${esc(org.nome)}.</p>
          ${busca("oq", "Buscar ONG ou bairro", f.q)}${trilha("sort", [["perto", "Mais perto"], ["itens", "Mais peças"]], f.sort, "Ordenar")}
          <ul class="lugares" id="lugares"></ul></div>
        <div class="mapa__f" id="ficha"></div>
      </aside>
      <div class="mapa__z"><button class="redondo" type="button" data-zoom="1" aria-label="Aproximar">${ph("plus", 22)}</button><button class="redondo" type="button" data-zoom="-1" aria-label="Afastar">${ph("minus", 22)}</button><button class="btn btn--p" type="button" data-aqui>${ph("map-pin", 18)}Usar onde estou</button></div>
      <p class="mapa__cred">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>, <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a>, <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a></p>
    </section>` };
  },
  liga() {
    const caixa = $(".mapa"), painel = $(".mapa__p"), lista = $("#lugares"), ficha = $("#ficha"), f = state.oMap, org = origem(), celular = () => innerWidth <= 860;
    let sel = null, rolado = 0, etiqueta = null, vez = 0, eu = null;
    const M = fazMapa($("#mapa"), { tema: state.session === "beneficiario" ? "noite" : "sol", teto: () => (celular() ? 82 : 92), evita: () => (celular() ? $("[data-aqui]") : null), esquerda: () => (celular() ? 0 : painel.offsetLeft + painel.offsetWidth), folga: () => (celular() ? { top: sel ? 168 : 146, bottom: sel ? 78 : 66, left: 48, right: 48 } : { top: sel ? 278 : 232, bottom: 134, left: painel.offsetWidth + 116, right: 96 }) });
    const pinos = new Map();
    if (M) {
      ONGS.slice().sort((a, b) => b.lat - a.lat).forEach((o, i) => { const p = M.poe([o.lat, o.lng], `<button type="button" class="pino__b" data-oid="${o.id}" aria-label="${esc(o.nome)}" style="--i:${i}">${peca(marco(o), { chao: true })}<span class="pino__t">${esc(o.nome)}</span></button>`); p.el.style.zIndex = 10 + i; p.base = 10 + i; pinos.set(o.id, p); });
      if (naRMR(org.p)) { eu = M.poe(org.p, `<span class="eu-m" role="img" aria-label="Você está aqui">${`<b aria-hidden="true">${[..."você"].map((l, k) => `<i style="--k:${k}">${l}</i>`).join("")}</b>`.repeat(2)}</span>`, { cls: "pino--eu", ancora: "center" }).el; eu.style.zIndex = 9; }
      M.enquadra([...ONGS.map((o) => [o.lat, o.lng]), org.p], false);
    }
    const todosNoMapa = () => [...visiveis().map(({ o }) => [o.lat, o.lng]), org.p];
    const pintaLista = () => {
      const v = visiveis(), ids = new Set(v.map((x) => x.o.id));
      lista.innerHTML = v.length ? v.map(linha).join("") : `<li class="lugares__nada">Nenhuma ONG com esse nome ou bairro.</li>`;
      pinos.forEach((p, id) => p.el.classList.toggle("is-fora", !ids.has(id))); M?.arruma();
    };
    const viva = (id) => { pinos.forEach((p, k) => { p.el.classList.toggle("is-viva", k === id); p.el.style.zIndex = k === id ? 60 : p.base; }); $$(".lugar", lista).forEach((b) => b.classList.toggle("is-viva", b.dataset.oid === id)); };
    const abre = (id, foco = true) => {
      const o = ONGS.find((x) => x.id === id), n = ++vez; if (!sel) rolado = scrollY; sel = id; state.mapSel = id;
      viva(null); pinos.forEach((p, k) => { p.el.classList.toggle("is-sel", k === id); p.el.classList.toggle("is-longe", k !== id); if (k === id) p.el.style.zIndex = 61; });
      const poe = () => { ficha.innerHTML = fichaOng(o); painel.classList.add("tem-ficha"); $(".mapa__l").inert = true; ficha.inert = false; const v = $(".varal", ficha); if (v) varal(v);
        $("[data-volta]", ficha).addEventListener("click", fecha);
        $("[data-escolhe]", ficha)?.addEventListener("click", () => { state.ong[state.session] = id; state.filter = { cat: "todas", q: "" }; Object.assign(state.bFilter, { cat: "todas", tm: "todos", q: "" }); aviso(state.session === "beneficiario" ? `Agora você retira na ${o.nome}.` : `Agora você doa para a ${o.nome}.`); render(); });
        if (foco) $("h2", ficha).focus({ preventScroll: true }); };
      if (painel.classList.contains("tem-ficha") && !calmo) { ficha.classList.add("is-troca"); setTimeout(() => { if (n !== vez) return; poe(); ficha.classList.remove("is-troca"); }, espera(220)); } else poe();
      if (celular()) window.scrollTo({ top: 0, behavior: calmo ? "auto" : "smooth" });
      if (!M) return;
      etiqueta?.tira(); etiqueta = null;
      const lugar = [o.lat, o.lng]; M.map.resize(); M.enquadra([lugar, org.p]);
      if (!calmo) eu?.firstElementChild.animate([{ rotate: "0deg" }, { rotate: "-13deg" }, { rotate: "9deg" }, { rotate: "-5deg" }, { rotate: "0deg" }], { duration: 1700, delay: 260, easing: "ease-out" }); // a corda puxa a palavra
      const meio = M.fio(org.p, lugar, () => { if (n === vez && distKm(org.p, lugar) >= 1) etiqueta = M.poe(meio, `<span class="pino__km">${fmtKm(distKm(org.p, lugar))}</span>`, { cls: "pino--km", ancora: "center" }); if (etiqueta) etiqueta.el.style.zIndex = 62; });
    };
    const fecha = () => {
      vez++; const era = sel; sel = null; state.mapSel = null; painel.classList.remove("tem-ficha"); $(".mapa__l").inert = false; ficha.inert = true;
      pinos.forEach((p) => { p.el.classList.remove("is-sel", "is-longe"); p.el.style.zIndex = p.base; });
      etiqueta?.tira(); etiqueta = null; M?.fio(null); M?.map.resize(); M?.enquadra(todosNoMapa());
      if (celular()) window.scrollTo({ top: rolado, behavior: "instant" });
      $(`[data-oid="${era}"]`, lista)?.focus({ preventScroll: true });
    };
    ficha.inert = true; pintaLista();
    caixa.addEventListener("click", (e) => { const b = e.target.closest("[data-oid]"); if (b) abre(b.dataset.oid); });
    caixa.addEventListener("pointerover", (e) => { if (e.pointerType !== "mouse" || sel) return; viva(e.target.closest("[data-oid]")?.dataset.oid || null); });
    lista.addEventListener("focusin", (e) => { if (!sel) viva(e.target.closest("[data-oid]")?.dataset.oid || null); });
    caixa.addEventListener("keydown", (e) => { if (e.key === "Escape" && sel) fecha(); });
    $("#oq").addEventListener("input", (e) => { f.q = e.target.value; pintaLista(); clearTimeout(f.t); f.t = setTimeout(() => M && visiveis().length && caixa.isConnected && M.enquadra(todosNoMapa()), 450); });
    $$("[data-sort]").forEach((b) => b.addEventListener("click", () => { f.sort = b.dataset.sort; transicao(pintaLista, "lista"); }));
    $$("[data-zoom]").forEach((b) => b.addEventListener("click", () => M?.zoom(+b.dataset.zoom)));
    $("[data-aqui]").addEventListener("click", () => {
      if (!navigator.geolocation) return aviso("Seu navegador não informa a localização.");
      navigator.geolocation.getCurrentPosition((g) => { const p = [g.coords.latitude, g.coords.longitude]; if (!naRMR(p)) return aviso("Você está fora do Grande Recife, onde ficam estas ONGs."); state.loc = { p, nome: "onde você está" }; render(); }, () => aviso("Libere a localização no navegador para usar este botão."), { timeout: 8000 });
    });
    if (ONGS.some((o) => o.id === state.mapSel)) abre(state.mapSel, false);
  },
};
