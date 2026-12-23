// Benevo: rotas, barra do topo e troca de telas. Tudo roda em memória, sem servidor.
import { $, $$, esc, ph, state, ong, iniciais, minhas, disponiveis, ligaRender, ligaDD, ligaTrilha, adianta } from "./comum.js?v=88";
import { recolhe, revela, conta, cena, varal, capsula, lateral, transicao } from "./movimento.js?v=88";
import { entrada, ligaEntrada } from "./entrada.js?v=88";
import * as doador from "./doador.js?v=88";
import * as familia from "./familia.js?v=88";
import * as ongs from "./ongs.js?v=88";
import * as painel from "./painel.js?v=88";

const AREAS = {
  doador: {
    base: "#/doador", papel: "Doadora", pessoa: () => state.profile, acao: ["/doar", "Doar uma peça"],
    nav: [["", "Início", "inicio"], ["/doacoes", "Minhas doações", "doacoes", () => minhas().length], ["/impacto", "Impacto", "impacto"], ["/ongs", "ONGs", "ongs"]],
    abas: [["", "Início", "inicio", "house"], ["/doacoes", "Doações", "doacoes", "squares-four"], ["/doar", "Doar", "doar", "gift"], ["/impacto", "Impacto", "impacto", "chart-bar"], ["/ongs", "ONGs", "ongs", "map-pin"]],
  },
  beneficiario: {
    base: "#/beneficiario", papel: "Beneficiária", pessoa: () => state.bProfile,
    nav: [["", "Início", "inicio"], ["/catalogo", "Catálogo", "catalogo", () => disponiveis().length], ["/pedidos", "Meus pedidos", "pedidos", () => familia.ativos().length], ["/ongs", "ONGs", "ongs"]],
    abas: [["", "Início", "inicio", "house"], ["/catalogo", "Catálogo", "catalogo", "magnifying-glass"], ["/pedidos", "Pedidos", "pedidos", "package"], ["/ongs", "ONGs", "ongs", "map-pin"]],
  },
};
const aqui = (sim) => (sim ? 'aria-current="page"' : "");
export const abas = (base, itens, ativa) => `<nav class="abas" aria-label="Navegação">
  ${itens.map(([h, l, k, ic]) => `<a href="${base}${h}" ${aqui(ativa === k)}>${ph(ic, 24)}<span>${l}</span></a>`).join("")}<i class="abas__t" aria-hidden="true"></i></nav>`;

function casca({ ativa, abre = "", folha, cls = "" }) {
  const A = AREAS[state.session], p = A.pessoa();
  return `<header class="topo"><div class="cap">
      <a class="marca" href="${A.base}" aria-label="Benevo, início">benevo</a><i class="cap__vao"></i>
      <nav class="cap__nav" aria-label="Principal"><i class="cap__tinta" aria-hidden="true"></i>${A.nav.map(([h, l, k, n]) => `<a href="${A.base}${h}" ${aqui(ativa === k)}><span><b>${l}${n?.() ? `<small>${n()}</small>` : ""}</b></span></a>`).join("")}</nav><i class="cap__vao"></i>
      ${A.acao ? `<a class="btn cap__acao" href="${A.base}${A.acao[0]}" ${aqui(ativa === "doar")}>${A.acao[1]}</a>` : ""}
      <div class="eu"><button class="eu__b" type="button" aria-haspopup="true" aria-expanded="false" aria-label="${esc(p.nome)}, ${A.papel}. Abrir menu"><span class="rosto">${p.foto ? `<img src="${esc(p.foto)}" alt="">` : iniciais(p.nome)}</span></button>
        <div class="menu" role="menu"><p><b>${esc(p.nome)}</b><small>${A.papel} na ${esc(ong().nome)}</small></p>
          <a role="menuitem" href="${A.base}/perfil">${ph("user-circle", 20)}Meu perfil</a><button role="menuitem" type="button" data-sair>${ph("sign-out", 20)}Sair</button></div></div>
    </div></header>
    ${abre}
    <main class="folha ${cls}">${folha}</main>
    ${abas(A.base, A.abas, ativa)}`;
}

const TELAS = {
  "/doador": doador.inicio, "/doador/doacoes": doador.doacoes, "/doador/impacto": doador.impacto, "/doador/doar": doador.doar, "/doador/perfil": doador.perfil, "/doador/ongs": ongs.mapa,
  "/beneficiario": familia.inicio, "/beneficiario/catalogo": familia.catalogo, "/beneficiario/pedidos": familia.pedidos, "/beneficiario/perfil": familia.perfil, "/beneficiario/ongs": ongs.mapa,
  "/ong": painel.inicio, "/ong/cadastros": painel.cadastros, "/ong/estoque": painel.estoque, "/ong/retiradas": painel.retiradas, "/ong/relatorios": painel.relatorios, "/ong/perfil": painel.perfil, "/ong/conta": painel.conta,
};
const COR = { "": "#f5b93c", doador: "#f5b93c", ong: "#ffffff", beneficiario: "#1f365c" };
const root = $("#root");
let rotaAtual = null, abaAntes = null;

function pinta(tela, mudou) {
  const y = scrollY;
  recolhe();
  if (mudou) { $$("[data-janela]").forEach((j) => j.remove()); document.documentElement.classList.remove("trava"); root.inert = false; }
  document.body.dataset.area = tela ? state.session : "";
  document.body.dataset.tela = tela?.nome || "";
  root.classList.toggle("quieto", !mudou); // redesenho na mesma tela: nada entra de novo
  root.innerHTML = !tela ? entrada() : state.session === "ong" ? painel.casca(tela.html(), abas) : casca(tela.html());
  $('meta[name="theme-color"]').content = COR[document.body.dataset.area];
  window.scrollTo(0, mudou ? 0 : y);
  if (tela) liga(tela); else ligaEntrada();
}
function liga(tela) {
  const topo = $(".topo"), eu = $(".eu"), b = $(".eu__b", eu), m = $(".menu", eu);
  if (topo) capsula(topo, { sempre: !!tela.semCena }); else lateral($(".lado"));
  $$(".cena").forEach(cena); $$(".varal").forEach(varal); ligaTrilha(); ligaDD(); conta(); revela();
  const abre = (o) => { m.classList.toggle("is-open", o); b.setAttribute("aria-expanded", o); if (o) document.addEventListener("click", () => abre(false), { once: true }); };
  b.addEventListener("click", (e) => { e.stopPropagation(); abre(!m.classList.contains("is-open")); });
  eu.addEventListener("keydown", (e) => { if (e.key === "Escape") { abre(false); b.focus(); } });
  $("[data-sair]").addEventListener("click", () => { state.session = null; location.hash = "#/"; });
  tela.liga?.();
  deslizaAba();
}
/* barrinha da navegação do celular: corre da aba anterior até a atual */
function deslizaAba() {
  const n = $(".abas"), t = $(".abas__t"); if (!n?.offsetWidth) return;
  const as = $$("a", n), i = as.findIndex((a) => a.hasAttribute("aria-current")), x = (k) => as[k].offsetLeft + as[k].offsetWidth / 2;
  if (i < 0) { t.style.opacity = "0"; return; }
  t.style.transition = "none"; t.style.translate = `${x(abaAntes ?? i)}px 0`; void t.offsetWidth;
  t.style.transition = ""; t.style.translate = `${x(i)}px 0`; abaAntes = i;
}
function vai(_, forma) {
  const rota = location.hash.replace(/^#/, "").split("?")[0] || "/";
  const tela = state.session && rota.startsWith("/" + state.session) ? TELAS[rota] : null;
  if (!tela && rota !== "/") { location.replace("#/"); return; }
  const mudou = rota !== rotaAtual, tipo = !mudou ? forma || "mesma" : rotaAtual === null ? null : rotaAtual === "/" ? "entra" : "tela";
  if (rota === "/") abaAntes = null;
  rotaAtual = rota;
  if (tipo) transicao(() => pinta(tela, mudou), tipo); else pinta(tela, mudou);
}
ligaRender((forma) => vai(null, forma));
addEventListener("hashchange", vai);
vai();
(window.requestIdleCallback || setTimeout)(adianta, { timeout: 2500 });
