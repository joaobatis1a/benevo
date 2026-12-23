// Área de quem recebe: o que serve em cada pessoa da casa, a reserva e a retirada.
import { $, $$, esc, ph, state, CATS, CONDICOES, render, plural, lista, primeiro, data, diaSemana, faz, tamanho, ong, disponiveis, deQuem, acha, prazo, faltam, serveEm, peca, tom, letra, bloco, fileiras, varalDe, abertura, trilha, dd, busca, campo, chave, confere, limpaErro, ligaDD, aviso, dialogo, pergunta, palco, ligaPecas } from "./comum.js?v=87";
import { fatos, ligaPerfil } from "./doador.js?v=87";
import { DADOS, dados, avisos, placar, rostoGrande, fita, ligaFita } from "./perfil.js?v=87";
import { marco } from "./ongs.js?v=87";
import { calmo, transicao } from "./movimento.js?v=87";

const daCasa = (p) => !p.quem && p.it && p.it.ong === ong().id;
export const ativos = () => state.pedidos.filter((p) => p.ativo).map((p) => ({ ...p, it: acha(p.id) })).filter(daCasa);
export const retirados = () => state.pedidos.filter((p) => !p.ativo).map((p) => ({ ...p, it: acha(p.id) })).filter(daCasa);
const novos = () => disponiveis().sort((a, b) => a.dias - b.dias);
const cabeEm = (it, m) => (it.cat === "roupa" && it.tam === m.roupa) || (it.cat === "calcado" && it.tam === m.calcado);
const quando = (n) => (n <= 0 ? "até hoje" : n === 1 ? "até amanhã" : `até ${diaSemana(n)}`);
const resta = (n) => (n <= 0 ? "Último dia" : n === 1 ? "Falta 1 dia" : `Faltam ${n} dias`);

const cartao = (it, o) => { const s = serveEm(it); return bloco(it, { ...o, linha: s.length ? `Serve em ${esc(lista(s))}` : `${tamanho(it)}, ${CONDICOES[it.cond - 1].toLowerCase()}`, acao: it.status === "Disponível" ? "Reservar" : "Ver" }); };
const abre = (id, el) => {
  const it = acha(id); if (!it) return;
  const ids = [...new Set($$("#root [data-id]").map((e) => e.dataset.id))], grupo = ids.map(acha).filter((x) => x && x.status === it.status);
  palco(it, { grupo: grupo.length ? grupo : [it], origem: el.classList.contains("bloco") ? el : null, corpo: fichaDe, liga: ligaFicha });
};

const verNoMapa = () => $$('.onde a[href$="/ongs"]').forEach((a) => a.addEventListener("click", () => { state.mapSel = ong().id; }));

/* ---------- Início ---------- */
export const inicio = {
  nome: "inicio",
  html() {
    const p = state.bProfile, at = ativos(), disp = novos(), servem = disp.filter((i) => serveEm(i).length), a = at.slice().sort((x, y) => faltam(x) - faltam(y))[0];
    const visto = new Set(), noVaral = [...servem, ...disp.filter((i) => !servem.includes(i) && i.cat !== "brinquedo"), ...disp.filter((i) => i.cat === "brinquedo")].slice(0, 12);
    return {
      ativa: "inicio",
      abre: abertura({ palavra: "serve", h1: "O que serve na sua família hoje?", cls: "cena--casa",
        dentro: varalDe(noVaral, { rotulo: "O que chegou para a sua família", legenda: (i) => { const s = serveEm(i); return `<b>${esc(i.nome)}</b>${s.length ? `Serve em ${esc(lista(s))}` : tamanho(i)}`; } }) }),
      folha: `
        <div class="frase frase--busca"><h2>${servem.length ? `${plural(servem.length, "peça", "peças")} do tamanho ${p.familia.length > 1 ? `de <b>${p.familia.map((m) => esc(m.nome)).join("</b> e <b>")}</b>` : `de <b>${esc(p.familia[0]?.nome || "vocês")}</b>`}.` : "O que vocês precisam hoje?"}</h2>
          <form id="bs" role="search">${busca("bq", "Jaqueta, tênis, bola")}<button class="btn" type="submit">Buscar</button></form></div>
        ${a ? retirada(a, at.length) : ""}
        ${p.familia.map((m, k) => { const l = disp.filter((i) => cabeEm(i, m) && !visto.has(i.id)).slice(0, 3); l.forEach((i) => visto.add(i.id)); const t = ["y", "s", "c"][k % 3];
          return `<section class="pessoa" data-rv>
            <a class="pessoa__q t-${t}" href="#/beneficiario/catalogo" data-quem="${esc(m.nome)}"><b>${esc(m.nome)}</b><span>${m.idade} anos</span><span class="membro__t"><span><b>${esc(m.roupa)}</b>roupa</span><span><b>${esc(m.calcado)}</b>calçado</span></span><small>Ver tudo que serve</small></a>
            ${l.length ? l.map((it, i) => cartao(it, { i, t: ["n", "c", "m"][(i + k) % 3] === tom(it) ? tom(it) : ["n", "c", "m"][(i + k) % 3] })).join("") : `<div class="pessoa__nada"><p>Nada no tamanho ${m.nome ? "de " + esc(m.nome) : ""} agora. A gente avisa quando chegar.</p></div>`}</section>`; }).join("")}
        ${(() => { const l = disp.filter((i) => !visto.has(i.id)).slice(0, 7); return l.length ? `<section class="chegou"><h2 class="titulo">Chegou esta semana</h2>${fileiras(l, cartao)}</section>` : ""; })()}`,
    };
  },
  liga() {
    ligaPecas(document, abre);
    $("#bs").addEventListener("submit", (e) => { e.preventDefault(); Object.assign(state.bFilter, { q: $("#bq").value.trim(), cat: "todas", tm: "todos" }); location.hash = "#/beneficiario/catalogo"; });
    $$("[data-quem]").forEach((a) => a.addEventListener("click", () => Object.assign(state.bFilter, { q: "", cat: "todas", tm: a.dataset.quem })));
  },
};
/* o que já está separado e espera na ONG */
const retirada = (p, n) => `<section class="retira t-${tom(p.it)}" data-rv>
  <button class="retira__p" type="button" data-id="${p.it.id}" aria-label="Ver ${esc(p.it.nome)}"><svg class="bloco__fio" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1Q50 19 100 1"/></svg>${peca(p.it)}</button>
  <div class="retira__t"><h2>${esc(p.it.nome)} já tem o nome de vocês.</h2><p>Busque ${quando(faltam(p))}, na ${esc(ong().nome)}.</p><a class="elo" href="#/beneficiario/pedidos">${n > 1 ? `Ver os ${n} pedidos` : "Ver o pedido"}</a></div>
  <div class="retira__c"><span>Código</span><b>${p.code.replace("BNV-", "")}</b></div></section>`;

/* ---------- Catálogo ---------- */
const listaCat = () => {
  const f = state.bFilter, m = state.bProfile.familia.find((x) => x.nome === f.tm);
  return novos().filter((i) => (f.cat === "todas" || i.cat === f.cat) && (!m || cabeEm(i, m)) && i.nome.toLowerCase().includes(f.q.trim().toLowerCase())).sort((a, b) => (f.ord === "estado" ? b.cond - a.cond || a.dias - b.dias : a.dias - b.dias));
};
const grade = () => { const l = listaCat(), f = state.bFilter; return l.length ? fileiras(l, cartao) : `<div class="vazio"><h3>${f.tm !== "todos" ? `Nada no tamanho de ${esc(f.tm)} com esses filtros` : "Nada com esses filtros"}</h3><p>${f.q ? "Tente outra palavra" : "Tente outro tipo"} ou veja tudo que chegou.</p><button class="btn" type="button" data-limpa>Ver tudo</button></div>`; };
export const catalogo = {
  nome: "catalogo",
  html() {
    const f = state.bFilter, d = disponiveis(), fam = state.bProfile.familia, n = (k) => (k === "todas" ? d : d.filter((i) => i.cat === k)).length;
    if (f.tm !== "todos" && !fam.some((m) => m.nome === f.tm)) f.tm = "todos";
    return {
      ativa: "catalogo", abre: abertura({ palavra: "escolha", h1: "Catálogo" }),
      folha: `<div class="para">
          <h2>Para quem é?</h2>
          <div class="para__l" role="group" aria-label="Para quem é">${[{ nome: "todos" }, ...fam].map((m) => { const todos = m.nome === "todos", q = todos ? d.length : d.filter((i) => cabeEm(i, m)).length; return `<button class="para__b" type="button" data-tm="${esc(m.nome)}" aria-pressed="${f.tm === m.nome}"><b>${todos ? "Todo mundo" : esc(m.nome)}</b><small>${todos ? plural(q, "peça", "peças") : `${esc(m.roupa)} e ${esc(m.calcado)}, ${q ? plural(q, "peça", "peças") : "nada agora"}`}</small></button>`; }).join("")}</div></div>
        <div class="filtros">${trilha("cat", [["todas", "Tudo", n("todas")], ...Object.entries(CATS).filter(([k]) => n(k)).map(([k, c]) => [k, c.plural, n(k)])], f.cat, "Filtrar por tipo")}
          ${dd("ord", [{ v: "novos", l: "Mais recentes" }, { v: "estado", l: "Melhor estado" }], f.ord, "Ordenar")}${busca("q", "Buscar pelo nome", f.q)}</div>
        <div id="grade">${grade()}</div>`,
    };
  },
  liga() {
    const f = state.bFilter, g = $("#grade");
    const refaz = (suave) => {
      const troca = () => { g.innerHTML = grade(); $$("[data-rv]", g).forEach((x) => x.classList.add("on")); ligaPecas(g, abre); $("[data-limpa]", g)?.addEventListener("click", () => { Object.assign(f, { cat: "todas", tm: "todos", q: "" }); render(); }); };
      suave ? transicao(troca, "lista") : troca();
    };
    ligaPecas(g, abre); $("[data-limpa]", g)?.addEventListener("click", () => { Object.assign(f, { cat: "todas", tm: "todos", q: "" }); render(); });
    $$("[data-cat]").forEach((b) => b.addEventListener("click", () => { f.cat = b.dataset.cat; refaz(true); }));
    $$("[data-tm]").forEach((b) => b.addEventListener("click", () => { f.tm = b.dataset.tm; $$("[data-tm]").forEach((x) => x.setAttribute("aria-pressed", x === b)); refaz(true); }));
    $('[name="ord"]').addEventListener("change", (e) => { f.ord = e.target.value; refaz(true); });
    $("#q").addEventListener("input", (e) => { f.q = e.target.value; refaz(false); });
  },
};

/* ---------- Reserva: a peça continua na cena enquanto a ficha avança ---------- */
const meuPedido = (it) => state.pedidos.find((p) => String(p.id) === String(it.id) && !p.quem);
const fichaDe = (it) => {
  const s = serveEm(it), m = meuPedido(it);
  return `${s.length ? `<p class="serve-em">Serve em <b>${s.map(esc).join("</b> e <b>")}</b></p>` : ""}
    <h2>${esc(it.nome)}</h2>${it.desc ? `<p class="palco__desc">${esc(it.desc)}</p>` : ""}
    ${fatos(it, [["Quem doou", esc(deQuem(it))]])}
    ${it.status === "Disponível" ? `<div class="acoes"><button class="btn btn--g" type="button" data-reserva>Reservar</button></div><p class="nota">Fica guardada por ${plural(prazo(), "dia", "dias")} na ${esc(ong().nome)}. É de graça.</p>`
    : m?.ativo ? `<div class="bilhete-m"><span>Código de retirada</span><b>${m.code}</b><p>Busque ${quando(faltam(m))}.</p></div>` : m ? `<p class="nota">Está com vocês desde ${data(m.ha, { day: "numeric", month: "long" })}.</p>` : `<p class="nota">Outra família reservou esta peça.</p>`}`;
};
const confirma = (it) => { const o = ong(); return `<h2>Você busca na ${esc(o.nome)}</h2>
  <dl class="passos-r"><div><dt>Onde</dt><dd>${esc(o.end.replace(" · ", ", "))}</dd></div><div><dt>Quando</dt><dd>${esc(o.horario)}</dd></div><div><dt>Prazo</dt><dd>${quando(o.prazo).replace("até", "Até")}. Depois disso a peça volta para o catálogo.</dd></div>${o.exigeDoc ? `<div><dt>Leve</dt><dd>Um documento com foto e o código que aparece a seguir.</dd></div>` : ""}</dl>
  <div class="acoes"><button class="btn btn--g" type="button" data-confirma>Confirmar reserva</button><button class="btn btn--linha btn--g" type="button" data-volta>Voltar</button></div>`; };
const feito = (it, code) => `<div class="feito-r"><p>É de vocês. Mostre este código na retirada:</p><p class="feito-r__c" aria-label="${code}">${[...code.replace("BNV-", "")].map((c, i) => `<span style="--i:${i}">${c}</span>`).join("")}</p><p>Código completo: <b>${code}</b><br>Busque ${quando(prazo())}, na ${esc(ong().nome)}.</p></div>
  <div class="acoes"><a class="btn btn--g" href="#/beneficiario/pedidos">Ver meus pedidos</a><button class="btn btn--linha btn--g" type="button" data-fecha>Continuar olhando</button></div>`;
function ligaFicha(p, it) {
  $("[data-reserva]", p.ficha)?.addEventListener("click", () => {
    if (ativos().length >= ong().limite) { aviso(`A ${ong().nome} guarda até ${ong().limite} peças por família. Busque uma para reservar outra.`); return; }
    p.troca(confirma(it), (el) => {
      $("[data-volta]", el).addEventListener("click", () => p.troca(fichaDe(it), () => ligaFicha(p, it)));
      $("[data-confirma]", el).addEventListener("click", () => {
        if (it.status !== "Disponível") return aviso("Outra família acabou de reservar esta peça.");
        const code = "BNV-" + (1000 + Math.floor(Math.random() * 9000));
        it.status = "Reservado"; state.pedidos.unshift({ id: it.id, code, ha: 0, ativo: true });
        $$(".palco__ant, .palco__prox", p.el).forEach((b) => b.remove());
        const g = $(".palco__p .peca__g", p.el); g.classList.remove("festeja"); void g.offsetWidth; g.classList.add("festeja");
        p.troca(feito(it, code)); render();
      });
    });
  });
}

/* ---------- Pedidos ---------- */
export const pedidos = {
  nome: "pedidos",
  html() {
    const at = ativos().sort((a, b) => faltam(a) - faltam(b)), rt = retirados().sort((a, b) => a.ha - b.ha), o = ong();
    return {
      ativa: "pedidos", abre: abertura({ palavra: "retire", h1: "Meus pedidos" }),
      folha: `
        <div class="frase"><h2>${at.length ? `${plural(at.length, "peça esperando", "peças esperando")} por vocês na ${esc(o.nome)}.` : "Nada para retirar agora."}</h2></div>
        ${at.length ? `<div class="bilhetes">${at.map((p, i) => { const f = faltam(p), t = tom(p.it); return `<article class="bilhete t-${t}" data-rv style="--i:${i}">
            <button class="bilhete__p" type="button" data-id="${p.it.id}" aria-label="Ver ${esc(p.it.nome)}"><svg class="bloco__fio" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1Q50 19 100 1"/></svg>${letra(p.it) ? `<span class="bloco__tam" data-n="${letra(p.it).length}" aria-hidden="true">${letra(p.it)}</span>` : ""}${peca(p.it)}</button>
            <div class="bilhete__t"><h3>${esc(p.it.nome)}</h3><p>${tamanho(p.it)}. Doada por ${esc(deQuem(p.it))}.</p>
              <div class="prazo" style="--p:${Math.max(0, Math.min(1, p.ha / prazo()))}"><i></i><b>${resta(f)}</b><span>${quando(f).replace("até", "Até")}</span></div></div>
            <div class="bilhete__c"><span>Mostre este código</span><b>${p.code.replace("BNV-", "")}</b><small>${p.code}</small><button class="elo" type="button" data-cancela-r="${p.it.id}">Cancelar reserva</button></div></article>`; }).join("")}</div>
          <section class="onde" data-rv><h2>${esc(o.end.replace(" · ", ", "))}</h2><p>${esc(o.horario)}.${o.exigeDoc ? " Leve um documento com foto." : ""}</p><a class="btn" href="#/beneficiario/ongs">Ver no mapa</a></section>`
        : `<div class="vazio"><p>Quando você reservar uma peça, o código aparece aqui.</p><a class="btn btn--g" href="#/beneficiario/catalogo">Escolher uma peça</a></div>`}
        ${rt.length ? `<section class="chegou"><h2 class="titulo">Já está com vocês</h2>${fileiras(rt.map((p) => p.it), (it, x) => bloco(it, { ...x, linha: `Desde ${data(rt.find((p) => p.it === it).ha)}`, acao: "Ver" }))}</section>` : ""}`,
    };
  },
  liga() {
    ligaPecas(document, abre); verNoMapa();
    $$("[data-cancela-r]").forEach((b) => b.addEventListener("click", () => { const it = acha(b.dataset.cancelaR);
      pergunta(`Cancelar a reserva de “${esc(it.nome)}”?`, "A peça volta para o catálogo e outra família pode escolher.", "Manter reserva", "Cancelar reserva", () => { it.status = "Disponível"; state.pedidos = state.pedidos.filter((p) => String(p.id) !== String(it.id) || p.quem); aviso("Reserva cancelada."); render(); }, { perigo: true }); }));
  },
};

/* ---------- Perfil ---------- */
const FIO = `<svg class="bloco__fio" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1Q50 19 100 1"/></svg>`;
const servemA = (m) => novos().filter((i) => cabeEm(i, m));
const noFio = (l) => l.slice(0, 3).map((i) => peca(i)).join("");
const quantas = (n) => (n ? `Ver ${n === 1 ? "a peça que serve" : `as ${n} que servem`}` : "Nada serve agora");
const membro = (m, i) => { const l = servemA(m); return `<article class="membro mini-x t-${["y", "s", "m", "c"][i % 4]}" data-membro="${i}">
  <span class="membro__v" aria-hidden="true">${FIO}<span class="membro__p">${noFio(l)}</span></span>
  <div class="membro__h"><h3>${esc(m.nome)}</h3><p>${m.idade} ${m.idade === 1 ? "ano" : "anos"}</p></div>
  ${fita(m.nome, "roupa", m.roupa)}${fita(m.nome, "calcado", m.calcado)}
  <div class="membro__a"><a class="btn btn--p" href="#/beneficiario/catalogo" data-quem="${esc(m.nome)}" ${l.length ? "" : 'aria-disabled="true"'}>${quantas(l.length)}</a><button class="elo" type="button" data-fam="${i}">Editar</button><button class="elo" type="button" data-fam-x="${i}">Remover</button></div></article>`; };
/* a fita mudou: as peças que não servem mais caem e as novas entram balançando */
function ligaMembro(el) {
  const m = state.bProfile.familia[+el.dataset.membro], p = $(".membro__p", el), b = $("[data-quem]", el); let era = servemA(m).slice(0, 3).map((i) => i.id).join();
  $$("[data-fita]", el).forEach((f) => ligaFita(f, (v) => {
    m[f.dataset.fita] = v; const l = servemA(m), ids = l.slice(0, 3).map((i) => i.id).join();
    b.textContent = quantas(l.length); if (l.length) b.removeAttribute("aria-disabled"); else b.setAttribute("aria-disabled", "true");
    if (ids !== era) { era = ids; const sai = document.createElement("span"); sai.className = "membro__p is-saindo"; sai.append(...p.childNodes); p.before(sai); setTimeout(() => sai.remove(), 700); p.innerHTML = noFio(l); }
  }));
  b.addEventListener("click", (e) => { if (b.getAttribute("aria-disabled")) return e.preventDefault(); Object.assign(state.bFilter, { q: "", cat: "todas", tm: m.nome }); });
}
export const perfil = {
  nome: "perfil",
  html() {
    const p = state.bProfile, pr = state.bPrefs, o = ong();
    return {
      ativa: "perfil", abre: abertura({ palavra: primeiro(p.nome).toLowerCase(), h1: esc(p.nome), cls: "cena--nome" }),
      folha: `
        <section class="quem">${rostoGrande(p)}<div><h2>${esc(p.nome)}</h2><p>${esc(p.bairro)}, ${esc(p.cidade)}. Na ${esc(o.nome)} desde ${esc(p.desde)}.</p></div>
        </section>
        ${placar([{ t: "m", n: retirados().length, nome: retirados().length === 1 ? "peça recebida" : "peças recebidas", resumo: "Ver as retiradas", href: "#/beneficiario/pedidos", pecas: retirados().map((x) => x.it) }, { t: "n", n: ativos().length, nome: "para retirar", resumo: ativos().length ? "Ver o código" : "Nada reservado", href: "#/beneficiario/pedidos", pecas: ativos().map((x) => x.it) }])}
        <section class="casa" data-rv><header><h2 class="titulo">Quem mora com você</h2><p>Puxe a fita quando alguém crescer: o varal mostra na hora o que serve.</p></header>
          <div class="casa__l">${p.familia.map(membro).join("")}
            <button class="membro membro--novo" type="button" data-fam="novo"><span class="membro__v" aria-hidden="true">${FIO}<i class="peg"></i></span>${ph("plus", 30)}<b>Adicionar pessoa</b></button></div></section>
        <div class="duas">${dados(p, DADOS, { nota: "Só a ONG vê seu e-mail e telefone." })}
          ${avisos("s", "patinho", `${chave("pref", "tamanho", "Quando chegar algo no tamanho", "Assim que entrar uma peça que serve em alguém da casa.", pr.tamanho)}${chave("pref", "prazo", "Lembrete da retirada", "Um dia antes de o prazo acabar.", pr.prazo)}`)}</div>
        <section class="onde onde--viva" data-rv><h2>${esc(o.nome)}</h2><p>${esc(o.end.replace(" · ", ", "))}. ${esc(o.horario)}.</p><span class="onde__p" aria-hidden="true">${peca(marco(o), { chao: true })}</span><a class="btn" href="#/beneficiario/ongs">Ver no mapa</a></section>`,
    };
  },
  liga() {
    ligaPerfil(state.bProfile, state.bPrefs); verNoMapa();
    $$("[data-membro]").forEach(ligaMembro);
    $$("[data-fam]").forEach((b) => b.addEventListener("click", () => pessoa(b.dataset.fam === "novo" ? null : +b.dataset.fam)));
    $$("[data-fam-x]").forEach((b) => b.addEventListener("click", () => { const i = +b.dataset.famX, m = state.bProfile.familia[i];
      pergunta(`Remover ${esc(m.nome)}?`, "As peças do tamanho dela deixam de aparecer em destaque.", "Manter", "Remover", () => { state.bProfile.familia.splice(i, 1); aviso(`${m.nome} saiu da lista.`); render(); }, { perigo: true }); }));
  },
};
function pessoa(i) {
  const m = i == null ? { nome: "", idade: "", roupa: "M", calcado: "32" } : state.bProfile.familia[i], ops = (a) => a.map((v) => ({ v, l: v }));
  dialogo(`<form novalidate><h2>${i == null ? "Quem mais mora com você?" : esc(m.nome)}</h2>
    <div class="par par--21">${campo("fn", "nome", "Nome", m.nome, { max: 30, erro: "Informe o nome." })}${campo("fi", "idade", "Idade", m.idade, { tipo: "number", erro: "Informe a idade.", extra: 'min="0" max="110" inputmode="numeric"' })}</div>
    <div class="par"><div class="campo"><span class="rotulo">Roupa</span>${dd("roupa", ops(CATS.roupa.sizes), m.roupa, "Tamanho de roupa")}</div><div class="campo"><span class="rotulo">Calçado</span>${dd("calcado", ops(CATS.calcado.sizes), m.calcado, "Tamanho de calçado")}</div></div>
    <div class="acoes"><button class="btn btn--linha" type="button" data-fecha>Cancelar</button><button class="btn" type="submit">${i == null ? "Adicionar" : "Salvar"}</button></div></form>`, (el, fecha) => {
    const f = $("form", el); ligaDD(el); limpaErro(f);
    f.addEventListener("submit", (e) => { e.preventDefault(); const v = confere(f, ["nome", "idade"]); if (!v) return;
      const x = { nome: v.nome, idade: +v.idade, roupa: f.roupa.value, calcado: f.calcado.value };
      if (i == null) state.bProfile.familia.push(x); else state.bProfile.familia[i] = x;
      fecha(); aviso(i == null ? `${x.nome} entrou na lista.` : "Alterações salvas."); render(); });
  });
}
