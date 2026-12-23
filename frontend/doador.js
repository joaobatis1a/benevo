// Área de quem doa.
import { imagem, $, $$, esc, ph, state, CATS, CONDICOES, render, plural, lista, primeiro, iniciais, maiuscula, data, diaSemana, faz, tamanho, ong, minhas, codigoDe, faltam, novoId, peca, pendura, ficha, tom, letra, bloco, fileiras, varalDe, abertura, estrelas, trilha, dd, tamanhosDD, encheDD, ligaDD, campo, texto, tipos, chave, busca, confere, limpaErro, notas, ligaNotas, aviso, dialogo, pergunta, palco, ligaPecas, ligaTrilha } from "./comum.js?v=88";
import { transicao, revela, varal } from "./movimento.js?v=88";
import { DADOS, dados, ligaDados, avisos, ligaAvisos, placar, rostoGrande, ligaFoto } from "./perfil.js?v=88";

/* as três etapas da Benevo organizam tudo: o que sobra, o que segue e o que serve */
export const ETAPAS = [
  { k: "sobra", st: "Disponível", t: "y", curto: "sobrando", resumo: "Esperando alguém escolher", txt: (n) => `${plural(n, "peça esperando", "peças esperando")} alguém escolher` },
  { k: "segue", st: "Reservado", t: "s", curto: "a caminho", resumo: "Aguardando retirada", txt: (n) => `${plural(n, "peça escolhida, aguardando", "peças escolhidas, aguardando")} retirada na ONG` },
  { k: "serve", st: "Doado", t: "n", curto: "servindo", resumo: "Já com quem precisava", txt: (n) => `${plural(n, "peça já está", "peças já estão")} com quem precisava` },
];
const recentes = () => minhas().slice().sort((a, b) => a.dias - b.dias);
const entregueHa = (it) => { const p = state.pedidos.find((x) => x.id === it.id && !x.ativo); return p ? Math.min(p.ha, it.dias) : Math.max(0, it.dias - (it.resgate || 3)); };
const linhaDe = (it) => {
  if (it.status === "Disponível") return `${tamanho(it)}, ${it.dias ? "desde " + (it.dias === 1 ? "ontem" : data(it.dias)) : "chegou agora"}`;
  if (it.status === "Reservado") { const p = codigoDe(it); return p ? `Retirada até ${data(-faltam(p))}` : "Aguardando retirada"; }
  return `Entregue em ${data(entregueHa(it))}`;
};
const cartao = (it, o) => bloco(it, { ...o, linha: linhaDe(it) });
const abre = (id, el) => {
  const it = state.items.find((x) => x.id === +id); if (!it) return;
  const ids = [...new Set($$("#root [data-id]").map((e) => +e.dataset.id))], grupo = ids.map((n) => state.items.find((x) => x.id === n)).filter(Boolean);
  palco(it, { grupo, origem: el.classList.contains("bloco") ? el : null, corpo: fichaDe, liga: ligaFicha });
};

/* ---------- Início ---------- */
export const inicio = {
  nome: "inicio",
  html() {
    const r = recentes(), doadas = r.filter((i) => i.status === "Doado").length;
    return {
      ativa: "inicio",
      abre: abertura({ palavra: "sobra", h1: "O que mais sobra aí?", cls: "cena--casa",
        dentro: varalDe(r.slice(0, 11), { rotulo: "Suas últimas doações", legenda: (i) => `<b>${esc(i.nome)}</b>${linhaDe(i)}`,
          antes: `<span class="varal__i varal__i--acao"><a class="btn btn--g" href="#/doador/doar" data-p="[[0.14,0.1],[0.86,0.1]]" data-a="0" data-e="0.7">Doar uma peça</a></span>` }) }),
      folha: `
        <div class="frase"><h2>${doadas ? `Seu guarda-roupa já vestiu <b>${plural(doadas, "pessoa", "pessoas")}</b>.` : "Sua primeira peça vai vestir alguém daqui de perto."}</h2></div>
        <div class="etapas">${ETAPAS.map((e) => { const l = r.filter((i) => i.status === e.st), pend = l.filter(pendura), chao = l.filter((i) => ficha(i) && !pendura(i));
          return `<a class="etapa t-${e.t}" href="#/doador/doacoes" data-etapa="${e.k}" data-rv>
            ${pend.length ? `<span class="etapa__p" aria-hidden="true"><svg class="bloco__fio" viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M0 1Q50 19 100 1"/></svg>${pend.slice(0, 5).map((i) => peca(i)).join("")}</span>` : ""}<span class="etapa__c" aria-hidden="true">${chao.slice(0, 1).map((i) => peca(i)).join("")}</span>
            <span class="etapa__n" data-conta="${l.length}">${l.length}</span><span class="etapa__t"><b>${e.curto}</b><small>${e.resumo}</small></span></a>`; }).join("")}</div>
        ${metaHtml()}`,
    };
  },
  liga() { ligaPecas(document, abre); ligaEtapas(); ligaMeta(); },
};
const ligaEtapas = () => $$("[data-etapa]").forEach((a) => a.addEventListener("click", () => { state.filter = { cat: "todas", q: "" }; state.vaiPara = a.dataset.etapa; }));

/* A meta do mês na corda: cada lugar tem uma peça ou espera uma */
function metaHtml() {
  const g = state.goal, l = recentes().filter((i) => i.dias < new Date().getDate()), n = l.length, mes = new Date().toLocaleDateString("pt-BR", { month: "long" });
  return `<section class="meta" data-rv>
    <div class="meta__t"><h2>${n >= g ? `Meta de ${mes} batida.` : `Faltam ${plural(g - n, "peça", "peças")} para a sua meta de ${mes}.`}</h2>
      ${trilha("goal", [5, 10, 15].map((x) => [x, `${x} peças`]), g, "Meta do mês")}</div>
    <div class="meta__fio"><svg class="bloco__fio" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1Q50 19 100 1"/></svg>
      ${Array.from({ length: Math.max(g, 1) }, (_, i) => { const it = l[i], y = (4 * (i + 0.5)) / g * (1 - (i + 0.5) / g); return it
        ? `<button class="vaga" type="button" data-id="${it.id}" style="--y:${y.toFixed(3)};--i:${i}" aria-label="Ver ${esc(it.nome)}">${pendura(it) ? peca(it) : `${peca(it, { chao: true, cls: "peca--solta" })}`}</button>`
        : `<a class="vaga vaga--livre" href="#/doador/doar" style="--y:${y.toFixed(3)};--i:${i}" aria-label="Doar uma peça"></a>`; }).join("")}</div>
  </section>`;
}
const ligaMeta = () => $$("[data-goal]").forEach((b) => b.addEventListener("click", () => { state.goal = +b.dataset.goal; setTimeout(render, 260); }));

/* ---------- Minhas doações ---------- */
const filtradas = () => { const f = state.filter; return recentes().filter((i) => (f.cat === "todas" || i.cat === f.cat) && i.nome.toLowerCase().includes(f.q.trim().toLowerCase())); };
function capitulos() {
  const l = filtradas();
  if (!l.length) return `<div class="vazio"><h3>Nenhuma peça com esse nome</h3><p>Tente outra palavra ou veja todos os tipos.</p><button class="btn btn--linha" type="button" data-limpa>Ver todas</button></div>`;
  return ETAPAS.map((e) => { const x = l.filter((i) => i.status === e.st); return x.length ? `<section class="capitulo" id="c-${e.k}"><header><h2>${e.k}</h2><p>${maiuscula(e.txt(x.length))}</p></header>${fileiras(x, cartao)}</section>` : ""; }).join("");
}
export const doacoes = {
  nome: "doacoes",
  html() {
    const n = (k) => (k === "todas" ? minhas() : minhas().filter((i) => i.cat === k)).length;
    return {
      ativa: "doacoes", abre: abertura({ palavra: "doei", h1: "Minhas doações" }),
      folha: `<div class="filtros">${trilha("cat", [["todas", "Todas", n("todas")], ...Object.entries(CATS).filter(([k]) => n(k)).map(([k, c]) => [k, c.plural, n(k)])], state.filter.cat, "Filtrar por tipo")}${busca("q", "Buscar pelo nome", state.filter.q)}</div>
        <div id="grade">${capitulos()}</div>`,
    };
  },
  liga() {
    const f = state.filter, grade = $("#grade");
    const refaz = (suave) => {
      const troca = () => { grade.innerHTML = capitulos(); $$("[data-rv]", grade).forEach((x) => x.classList.add("on")); ligaPecas(grade, abre); $("[data-limpa]", grade)?.addEventListener("click", () => { Object.assign(f, { cat: "todas", q: "" }); render(); }); };
      suave ? transicao(troca, "lista") : troca();
    };
    ligaPecas(grade, abre);
    $$("[data-cat]").forEach((b) => b.addEventListener("click", () => { f.cat = b.dataset.cat; refaz(true); }));
    $("#q").addEventListener("input", (e) => { f.q = e.target.value; refaz(false); });
    if (state.vaiPara) { const alvo = $("#c-" + state.vaiPara); state.vaiPara = null; if (alvo && alvo.previousElementSibling) setTimeout(() => window.scrollTo({ top: alvo.getBoundingClientRect().top + scrollY - 110, behavior: "smooth" }), 500); }
  },
};

/* ---------- A peça aberta ---------- */
function caminho(it) {
  const p = codigoDe(it), em = { sobra: data(it.dias), segue: it.status === "Reservado" ? data(p?.ha ?? 0) : it.status === "Doado" ? data(Math.min(it.dias, entregueHa(it) + (it.resgate ? Math.min(it.resgate, 4) : 1))) : "", serve: it.status === "Doado" ? data(entregueHa(it)) : "" };
  const txt = { sobra: "Você registrou", segue: "Alguém escolheu", serve: "Entregue" }, prox = { segue: "Ainda não escolheram", serve: it.status === "Reservado" ? `Retirada até ${p ? data(-faltam(p)) : "breve"}` : "Depois da retirada" };
  return `<ol class="caminho">${ETAPAS.map(({ k }) => `<li class="${em[k] ? "is-feito" : ""}"><b>${k}</b><span>${em[k] ? `${txt[k]}<br>${em[k]}` : prox[k]}</span></li>`).join("")}</ol>`;
}
export const fatos = (it, mais = []) => `<dl class="fatos">${[["Tipo", CATS[it.cat].label], ["Tamanho", esc(it.tam)], ["Condição", `${estrelas(it.cond)}<small>${CONDICOES[it.cond - 1]}</small>`], ...(it.corTxt ? [["Cor", esc(it.corTxt)]] : []), ...(it.marca ? [["Marca", esc(it.marca)]] : []), ...mais].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>`;
const fichaDe = (it) => `
  <h2>${esc(it.nome)}</h2>
  ${it.desc ? `<p class="palco__desc">${esc(it.desc)}</p>` : ""}
  ${caminho(it)}
  ${fatos(it, [["Onde está", it.status === "Doado" ? "Com a família" : esc(ong().nome)]])}
  <div class="acoes"><button class="btn" type="button" data-edita>${ph("pencil-simple", 18)}Editar</button><button class="btn btn--linha" type="button" data-exclui>${ph("trash", 18)}Excluir</button></div>`;
function ligaFicha(p, it) {
  $("[data-exclui]", p.ficha).addEventListener("click", () => {
    if (it.status === "Reservado") return aviso("Alguém já escolheu esta peça. Ela não pode ser excluída agora.");
    pergunta(`Excluir “${esc(it.nome)}”?`, "A peça sai da sua lista e do catálogo. Isso não pode ser desfeito.", "Manter peça", "Excluir peça", () => { state.items = state.items.filter((x) => x.id !== it.id); p.fecha(); setTimeout(() => { aviso("Peça excluída."); render(); }, 60); }, { perigo: true });
  });
  $("[data-edita]", p.ficha).addEventListener("click", () => editar(it, p));
}
function editar(it, p) {
  const cur = { foto: it.foto || "", img: it.img || "" };
  p.troca(`<form class="ficha-edita" novalidate><h2>Editar peça</h2>
    ${campo("en", "nome", "Nome", it.nome, { erro: "Dê um nome à peça." })}
    <div class="campo"><span class="rotulo">Tipo</span>${tipos(it.cat)}</div>
    <div class="par"><div class="campo"><span class="rotulo">Tamanho</span>${tamanhosDD(it.cat, it.tam)}</div>${campo("em", "marca", "Marca", it.marca, { opcional: true, max: 40 })}</div>
    ${campo("ec", "corTxt", "Cor", it.corTxt, { opcional: true, max: 30, exemplo: "Ex.: azul-marinho" })}
    <div class="campo"><span class="rotulo">Condição</span>${notas("cond", it.cond)}</div>
    ${texto("ed", "desc", "Observações", it.desc, "Defeitos e detalhes que ajudem a escolher")}
    <div class="acoes acoes--foto"><label class="btn btn--linha btn--p">${ph("camera", 18)}Trocar foto<input type="file" accept="image/*" class="sr" data-foto></label><button class="btn btn--linha btn--p" type="button" data-semfoto>Remover foto</button></div>
    <div class="acoes"><button class="btn" type="submit">Salvar alterações</button><button class="btn btn--linha" type="button" data-volta>Cancelar</button></div></form>`, (el) => {
    const f = $("form", el), palcoP = $(".palco__p", p.el), tamP = () => $(".palco__tam", p.el);
    const mostra = () => { const x = { ...it, ...cur, cat: f.cat.value, tam: f.tam.value }; $(".peca", palcoP).outerHTML = peca(x, { grande: true, alt: it.nome }); tamP().textContent = letra(x); tamP().dataset.n = letra(x).length; const c = $(".palco__cena", p.el); c.classList.toggle("tem-foto", !ficha(x)); c.classList.toggle("tem-fio", !!ficha(x)?.p); c.classList.toggle("tem-chao", !!ficha(x) && !ficha(x).p); $("[data-semfoto]", el).disabled = !(cur.foto || cur.img); };
    ligaDD(el); ligaNotas(el); limpaErro(f); mostra();
    $$('[name="cat"]', f).forEach((r) => r.addEventListener("change", () => { const s = CATS[f.cat.value].sizes; encheDD($("[data-dd]", el), s.map((v) => ({ v, l: v })), s[Math.floor(s.length / 2)]); mostra(); }));
    f.tam.addEventListener("change", mostra);
    $("[data-foto]", el).addEventListener("change", (e) => { const a = e.target.files[0]; if (!a) return; Object.assign(cur, { foto: URL.createObjectURL(a), img: "" }); mostra(); });
    $("[data-semfoto]", el).addEventListener("click", () => { Object.assign(cur, { foto: "", img: "" }); mostra(); });
    const volta = () => { Object.assign(cur, { foto: it.foto || "", img: it.img || "" }); f.cat.value = it.cat; encheDD($("[data-dd]", el), CATS[it.cat].sizes.map((v) => ({ v, l: v })), it.tam); mostra(); p.troca(fichaDe(it), () => ligaFicha(p, it)); };
    $("[data-volta]", el).addEventListener("click", volta);
    f.addEventListener("submit", (e) => {
      e.preventDefault(); const v = confere(f, ["nome"]); if (!v) return;
      Object.assign(it, { nome: v.nome, cat: f.cat.value, tam: f.tam.value, marca: f.marca.value.trim(), corTxt: f.corTxt.value.trim(), desc: f.desc.value.trim(), cond: +f.cond.value, ...cur });
      p.fecha(); setTimeout(() => { aviso("Alterações salvas."); render(); }, 60);
    });
  });
}

/* ---------- Impacto ---------- */
const mesDe = (d) => new Date(Date.now() - d * 864e5).toLocaleDateString("pt-BR", { month: "long" });
export const impacto = {
  nome: "impacto",
  html() {
    const d = state.period, l = recentes().filter((i) => i.dias <= d), entregues = l.filter((i) => i.status === "Doado"), antes = recentes().filter((i) => i.dias > d && i.dias <= d * 2).length;
    const espera = entregues.filter((i) => i.resgate), media = espera.length ? Math.round(espera.reduce((s, i) => s + i.resgate, 0) / espera.length) : 0, cond = l.length ? l.reduce((s, i) => s + i.cond, 0) / l.length : 0;
    const quando = { 30: "nos últimos 30 dias", 90: "nos últimos três meses", 180: "nos últimos seis meses" }[d], dif = l.length - antes;
    const cats = Object.entries(CATS).map(([k, c]) => ({ k, c, l: l.filter((i) => i.cat === k) })).filter((x) => x.l.length).sort((a, b) => b.l.length - a.l.length);
    let mes = "";
    return {
      ativa: "impacto", abre: abertura({ palavra: "valeu", h1: "Seu impacto" }),
      folha: `
        <section class="feito">
          <div class="feito__t"><p class="feito__n" data-conta="${entregues.length}">${entregues.length}</p>
            <div><h2>${entregues.length === 1 ? "pessoa recebeu" : "pessoas receberam"} algo que era seu ${quando}.</h2>
            <p>Você registrou ${plural(l.length, "peça", "peças")}${antes && dif ? `, ${Math.abs(dif)} a ${dif > 0 ? "mais" : "menos"} que no período anterior` : ""}. ${media ? `Quem escolheu buscou em ${plural(media, "dia", "dias")}, em média.` : ""}</p></div></div>
          ${trilha("p", [[30, "30 dias"], [90, "3 meses"], [180, "6 meses"]], d, "Período")}
        </section>
        <section class="historia t-s" data-rv>
          <header><h2>Tudo que já saiu do seu armário</h2><p>Arraste para voltar no tempo</p></header>
          ${varalDe(l, { rotulo: "Suas doações por data", cls: "varal--historia", legenda: (i) => { const m = mesDe(i.dias), novo = m !== mes; mes = m; return `${novo ? `<em>${m}</em>` : ""}<b>${esc(i.nome)}</b>${i.status === "Doado" ? "Entregue" : i.status} ${i.status === "Doado" ? faz(entregueHa(i)) : ""}`; } })}
        </section>
        <section class="caminhos" data-rv><h2>De cada peça que você deu</h2>
          <ol>${ETAPAS.map((e, n) => { const x = n === 0 ? l : l.filter((i) => (n === 1 ? i.status !== "Disponível" : i.status === "Doado")); return `<li class="t-${e.t}" style="--p:${l.length ? x.length / l.length : 0}"><b data-conta="${x.length}">${x.length}</b><span>${["entraram no catálogo", "foram escolhidas", "já estão com alguém"][n]}</span></li>`; }).join("")}</ol></section>
        ${metaHtml()}
        <section class="mais-doa" data-rv><h2>O que você mais doa</h2>
          <div class="etapas etapas--tipos">${cats.map(({ k, c, l: x }, n) => `<a class="etapa t-${["y", "n", "s", "m"][n]}" href="#/doador/doacoes" data-tipo="${k}" style="--g:${1 + x.length / l.length};--n:${Math.min(x.length, 2)}">
            <span class="etapa__chao" aria-hidden="true">${x.slice(0, 4).map((i) => peca(i, { chao: true })).join("")}</span>
            <span class="etapa__n" data-conta="${x.length}">${x.length}</span><span class="etapa__t"><b>${(x.length === 1 ? c.label : c.plural).toLowerCase()}</b><small>${Math.round((x.length / l.length) * 100)}% do que você deu</small></span></a>`).join("")}</div>
          <p class="nota">As peças chegam em estado ${cond >= 4.5 ? "de novas" : cond >= 3.5 ? "muito bom" : "bom"}: média de ${cond.toFixed(1).replace(".", ",")} em 5.</p></section>`,
    };
  },
  liga() {
    ligaPecas(document, abre); ligaMeta();
    $$("[data-p]").forEach((b) => b.tagName === "BUTTON" && b.closest("[data-trilha]") && b.addEventListener("click", () => { state.period = +b.dataset.p; setTimeout(render, 260); }));
    $$("[data-tipo]").forEach((a) => a.addEventListener("click", () => { state.filter = { cat: a.dataset.tipo, q: "" }; }));
  },
};

/* ---------- Doar ---------- */
export const doar = {
  nome: "doar",
  html() {
    return {
      ativa: "doar", cls: "folha--doar", abre: abertura({ palavra: "doar", h1: "O que você quer doar?" }),
      folha: `<form class="doar" id="f" novalidate>
        <div class="doar__f">
          <h2>O que sobra aí?</h2>
          <label class="solta" id="solta"><input type="file" id="foto" accept="image/*" class="sr"><span class="solta__v">${ph("camera", 30)}<span><b>Adicionar foto</b><small>Escolha ou arraste uma imagem</small></span></span><span class="solta__c"><img alt="" id="fotoPrev"><span><b>Foto adicionada</b><small>Clique para trocar</small></span></span></label>
          <div class="campo"><span class="rotulo">Tipo</span>${tipos("roupa")}</div>
          <div class="par par--21">${campo("nome", "nome", "Nome da peça", "", { exemplo: "Ex.: Jaqueta jeans infantil", erro: "Dê um nome para a ONG reconhecer a peça." })}<div class="campo"><span class="rotulo">Tamanho</span>${tamanhosDD("roupa", "M")}</div></div>
          <div class="par">${campo("marca", "marca", "Marca", "", { opcional: true, max: 40 })}${campo("corTxt", "corTxt", "Cor", "", { opcional: true, max: 30 })}</div>
          <div class="campo"><span class="rotulo">Condição</span>${notas("cond", 4)}</div>
          ${texto("desc", "desc", "Observações <small>(opcional)</small>", "", "Defeitos, detalhes, como foi usada")}
          <div class="acoes"><button class="btn btn--g" type="submit">Registrar doação</button><a class="btn btn--linha btn--g" href="#/doador">Cancelar</a></div>
        </div>
        <div class="doar__v" aria-live="polite"><div class="palco__cena t-y tem-fio" id="previa"></div><p>Assim ela aparece para as famílias da ${esc(ong().nome)}.</p></div>
      </form>`,
    };
  },
  liga() {
    const f = $("#f"), pv = $("#previa"), campoTam = $("[data-dd]", f), solta = $("#solta"); let foto = "";
    const x = () => ({ id: 0, nome: f.nome.value.trim() || "Sua peça", cat: f.cat.value, tam: f.tam.value, cond: +(f.cond.value || 0), foto });
    const mostra = (nova) => {
      const it = x(), fc = ficha(it), im = imagem(it); if (im !== pv.dataset.im) { nova = true; pv.dataset.im = im; }
      if (nova || !$(".peca", pv)) { pv.className = `palco__cena t-${{ roupa: "y", calcado: "s", brinquedo: "m", outro: "c" }[it.cat]} ${!fc ? "tem-foto" : fc.p ? "tem-fio" : "tem-chao"}`; pv.innerHTML = `<svg class="palco__fio" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1Q50 19 100 1"/></svg><div class="palco__p" data-vem="dir"><span class="palco__tam" aria-hidden="true"></span>${peca(it, { grande: true })}</div><div class="palco__leg"><b></b><span></span></div>`; }
      const t = $(".palco__tam", pv); if (t.textContent !== letra(it)) { t.textContent = letra(it); t.dataset.n = letra(it).length; t.classList.remove("pop"); void t.offsetWidth; t.classList.add("pop"); }
      $(".palco__leg b", pv).textContent = it.nome; $(".palco__leg span", pv).textContent = `${it.tam === "Único" ? "Tamanho único" : it.cat === "brinquedo" ? it.tam : "Tamanho " + it.tam}, ${CONDICOES[it.cond - 1].toLowerCase()}${it.foto ? "" : ". Imagem de exemplo, até você pôr a foto."}`;
    };
    ligaNotas(f); limpaErro(f); mostra(true);
    $$('[name="cat"]', f).forEach((r) => r.addEventListener("change", () => { const s = CATS[f.cat.value].sizes; encheDD(campoTam, s.map((v) => ({ v, l: v })), s[Math.floor(s.length / 2)]); mostra(true); }));
    f.tam.addEventListener("change", () => mostra()); f.nome.addEventListener("input", () => mostra()); $$('[name="cond"]', f).forEach((r) => r.addEventListener("change", () => mostra()));
    const recebe = (a) => { if (!a?.type.startsWith("image/")) return; foto = URL.createObjectURL(a); $("#fotoPrev").src = foto; solta.classList.add("tem-foto"); mostra(true); };
    $("#foto").addEventListener("change", (e) => recebe(e.target.files[0]));
    ["dragenter", "dragover"].forEach((ev) => solta.addEventListener(ev, (e) => { e.preventDefault(); solta.classList.add("is-sobre"); }));
    solta.addEventListener("dragleave", () => solta.classList.remove("is-sobre"));
    solta.addEventListener("drop", (e) => { e.preventDefault(); solta.classList.remove("is-sobre"); recebe(e.dataTransfer.files[0]); });
    f.addEventListener("submit", (e) => {
      e.preventDefault(); const v = confere(f, ["nome"]); if (!v) return;
      state.items.unshift({ id: novoId(), ong: ong().id, nome: v.nome, cat: f.cat.value, tam: f.tam.value, marca: f.marca.value.trim(), corTxt: f.corTxt.value.trim(), cond: +f.cond.value, status: "Disponível", dias: 0, desc: f.desc.value.trim(), foto });
      aviso(`Obrigado, ${primeiro(state.profile.nome)}. A peça já está no varal.`); location.hash = "#/doador";
    });
  },
};

/* ---------- Perfil ---------- */
export const ligaPerfil = (p, prefs) => { ligaFoto(p); ligaDados(p, DADOS, (k) => { if (k === "nome") { render(); $('[data-linha="nome"] button')?.focus({ preventScroll: true }); } }); ligaAvisos("pref", (k, v) => { prefs[k] = v; }); };
export const perfil = {
  nome: "perfil",
  html() {
    const p = state.profile, pr = state.prefs, l = recentes(), doadas = l.filter((i) => i.status === "Doado").length;
    return {
      ativa: "perfil", abre: abertura({ palavra: primeiro(p.nome).toLowerCase(), h1: esc(p.nome), cls: "cena--nome" }),
      folha: `
        <section class="quem">${rostoGrande(p)}<div><h2>${esc(p.nome)}</h2><p>${esc(p.bairro)}, ${esc(p.cidade)}. Doa desde ${esc(p.desde)}.</p></div>
        </section>
        ${placar([{ t: "y", n: l.length, nome: l.length === 1 ? "peça doada" : "peças doadas", resumo: "Ver todas", href: "#/doador/doacoes", pecas: l }, { t: "n", n: doadas, nome: doadas === 1 ? "pessoa vestida" : "pessoas vestidas", resumo: "Ver o impacto", href: "#/doador/impacto", pecas: l.filter((i) => i.status === "Doado") }])}
        <div class="duas">${dados(p, DADOS, { nota: "Só a ONG vê seu e-mail e telefone." })}
          ${avisos("m", "carrinho-azul", `${chave("pref", "email", "Quando escolherem uma peça", "Um e-mail assim que alguém pedir.", pr.email)}${chave("pref", "bairro", "Mostrar meu bairro", "Quem recebe vê de onde a peça veio.", pr.bairro)}${chave("pref", "resumo", "Resumo do mês", "Um e-mail com o que suas peças fizeram.", pr.resumo)}`)}</div>`,
    };
  },
  liga() { ligaPerfil(state.profile, state.prefs); },
};
