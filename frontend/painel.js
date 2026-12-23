// Painel da ONG: quem quer entrar, o que está no varal, quem vem buscar e o que tudo isso rendeu.
import { imagem, $, $$, esc, ph, state, CATS, CONDICOES, render, plural, lista, iniciais, primeiro, data, faz, tamanho, ong, todas, acha, disponiveis, novoId, prazo, faltam, abertaAgora, peca, mini, letra, pendura, ficha, tom, varalDe, abertura, largura, letras, estrelas, trilha, dd, encheDD, ligaDD, tamanhosDD, campo, texto, tipos, chave, busca, confere, limpaErro, notas, ligaNotas, aviso, dialogo, pergunta, gaveta, palco, ligaPecas, espera } from "./comum.js?v=88";
import { arquivo } from "./dados.js?v=88";
import { calmo, transicao } from "./movimento.js?v=88";
import { fatos } from "./doador.js?v=88";
import { dados, ligaDados, avisos, ligaAvisos, rostoGrande, ligaFoto } from "./perfil.js?v=88";
import { fazMapa } from "./mapa.js?v=88";
import { marco, fichaOng } from "./ongs.js?v=88";
import { toalhas, barras, ligaToalhas } from "./graficos.js?v=88";

/* ---------- O que a ONG tem agora ---------- */
const DIA = 864e5, daqui = () => ong().id;
const cad = (id) => state.cadastros.find((c) => c.id === +id);
const pendentes = () => state.cadastros.filter((c) => c.status === "Pendente").sort((a, b) => b.dias - a.dias);
const guardadas = () => todas().filter((i) => i.ong === daqui());
const tudo = () => [...guardadas(), ...arquivo(daqui())];
const achaAqui = (id) => acha(id) || arquivo(daqui()).find((i) => i.id === id);
const pedidoDe = (it, ativo = true) => state.pedidos.find((p) => String(p.id) === String(it.id) && p.ativo === ativo);
const reservas = () => state.pedidos.filter((p) => p.ativo).map((p) => ({ ...p, it: acha(p.id) })).filter((p) => p.it?.ong === daqui()).sort((a, b) => b.ha - a.ha);
const quemDe = (p) => p.quem || state.bProfile.nome;
const veioDe = (it) => (it.doador ? it.doadorNome || it.doador : state.profile.nome);
const saiuHa = (it) => it.ent ?? pedidoDe(it, false)?.ha ?? Math.max(0, it.dias - (it.resgate || 3) * 2);
const foiPara = (it) => it.quem || (pedidoDe(it, false) ? quemDe(pedidoDe(it, false)) : "Família atendida");
const vence = (p) => { const n = faltam(p); return n <= 0 ? "Vence hoje" : n === 1 ? "Vence amanhã" : `Faltam ${n} dias`; };
const minusc = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const registra = (txt, icone = "check") => state.oLog.unshift({ ong: daqui(), t: Date.now(), txt, icone });
const vir = (n) => n.toFixed(1).replace(".", ",");
const media = (l, f) => (l.length ? l.reduce((s, i) => s + f(i), 0) / l.length : 0);
const serve = (it, c) => (c.familia.length ? c.familia.some((m) => (it.cat === "roupa" && it.tam === m.roupa) || (it.cat === "calcado" && it.tam === m.calcado)) : c.int.includes(it.cat));
const servemPara = (c) => disponiveis().filter((i) => serve(i, c)).sort((a, b) => a.dias - b.dias);
const FIO = `<svg class="bloco__fio" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1Q50 19 100 1"/></svg>`;
const INTERESSE = { roupa: "Roupas", calcado: "Calçados", brinquedo: "Brinquedos", outro: "Outros" };

/* ---------- Casca: menu lateral e faixa de cada página ---------- */
const NAV = () => [["", "Visão geral", "inicio", "house"], ["/cadastros", "Cadastros", "cadastros", "users", pendentes().length], ["/estoque", "Estoque", "estoque", "package"], ["/retiradas", "Retiradas", "retiradas", "tag", reservas().length], ["/relatorios", "Relatórios", "relatorios", "chart-bar"]];
const ABAS = [["", "Início", "inicio", "house"], ["/cadastros", "Cadastros", "cadastros", "users"], ["/estoque", "Estoque", "estoque", "package"], ["/retiradas", "Retiradas", "retiradas", "tag"], ["/relatorios", "Relatórios", "relatorios", "chart-bar"]];
export function casca({ ativa, abre = "", folha, cls = "" }, abas) {
  const s = state.oStaff, o = ong(), atual = (k) => (ativa === k ? 'aria-current="page"' : "");
  return `<header class="lado">
      <a class="marca" href="#/ong" aria-label="Benevo, visão geral">benevo</a>
      <a class="lugar lado__casa t-c" href="#/ong/perfil" ${atual("perfil")} aria-label="Perfil da ${esc(o.nome)}"><span class="lugar__t"><b>${esc(o.nome)}</b><small>${abertaAgora(o).on ? "Aberta agora" : "Fechada agora"}</small></span><span class="lugar__p" aria-hidden="true">${peca(marco(o), { chao: true })}</span></a>
      <nav class="lado__nav" aria-label="Principal"><i class="lado__t" aria-hidden="true"></i>${NAV().map(([h, l, k, ic, n]) => `<a href="#/ong${h}" ${atual(k)} title="${l}">${ph(ic, 22)}<span>${l}</span>${n ? `<small>${n}</small>` : ""}</a>`).join("")}</nav>
      <button class="btn lado__acao" type="button" data-nova title="Registrar entrada">${ph("plus", 20)}<span>Registrar entrada</span></button>
      <div class="eu"><button class="eu__b" type="button" aria-haspopup="true" aria-expanded="false" aria-label="${esc(s.nome)}, ${esc(s.cargo)}. Abrir menu"><span class="rosto">${s.foto ? `<img src="${esc(s.foto)}" alt="">` : iniciais(s.nome)}</span><span class="eu__t"><b>${esc(s.nome)}</b><small>${esc(s.cargo)}</small></span></button>
        <div class="menu" role="menu"><p><b>${esc(s.nome)}</b><small>${esc(s.cargo)} na ${esc(o.nome)}</small></p>
          <a role="menuitem" href="#/ong/conta" ${atual("conta")}>${ph("user-circle", 20)}Minha conta</a><a role="menuitem" href="#/ong/perfil" ${atual("perfil")}>${ph("buildings", 20)}Perfil da ONG</a><button role="menuitem" type="button" data-sair>${ph("sign-out", 20)}Sair</button></div></div>
    </header>
    <div class="painel">${abre}<main class="folha ${cls}">${folha}</main></div>
    ${abas("#/ong", ABAS, ativa)}`;
}
/* pecas: as que ficam em pé no canto da faixa, na largura que a palavra deixa livre */
const faixa = ({ palavra, h1, acao = "", dentro = "", cls = "", pecas = [] }) => `<section class="cena cena--faixa ${cls} ${/[gjpqyç]/.test(palavra) ? "tem-perna" : ""}" style="--em:${largura(palavra).toFixed(3)}">
  <div class="faixa__t"><h1>${h1}</h1>${acao ? `<div class="acoes">${acao}</div>` : ""}</div>
  <p class="palavra" aria-hidden="true" data-palavra="${esc(palavra)}">${letras(palavra)}</p>${pecas.length ? `<div class="faixa__p" style="--q:${pecas.length}">${pecas.map((it, i) => `<button class="mini-x" type="button" data-id="${it.id}" style="--i:${i}" aria-label="Ver ${esc(it.nome)}">${peca(it, { chao: true })}</button>`).join("")}</div>` : ""}${dentro}</section>`;
const empe = (l, n = 2) => { const v = new Set(); return l.filter((i) => i.cat !== "roupa" && ficha(i) && !v.has(i.img) && v.add(i.img)).slice(0, n); };
const NOVA = `<button class="btn so-celular" type="button" data-nova>${ph("plus", 20)}Registrar entrada</button>`;
const tela = (t) => ({ ...t, liga() { $$("[data-nova]").forEach((b) => b.addEventListener("click", novaPeca)); ligaPecas(document, abrePeca); ligaToalhas(); t.liga?.(); } });

/* ---------- Ficha de uma família ---------- */
const TOM_CAD = ["m", "s", "c", "y"];
const acoesCad = (c) => (c.status === "Pendente" ? `<button class="btn btn--p" type="button" data-aprova="${c.id}">Aprovar</button><button class="btn btn--linha btn--p" type="button" data-recusa="${c.id}">Recusar</button>` : c.status === "Recusado" ? `<button class="btn btn--linha btn--p" type="button" data-aprova="${c.id}">Aprovar mesmo assim</button>` : `<span class="elo">Ver a ficha</span>`);
function fichaCad(c, i, marcavel) {
  const s = servemPara(c), v = s.filter(pendura).slice(0, 3), nome = c.nome.split(" ");
  return `<article class="fam mini-x t-${TOM_CAD[c.id % 4]}" data-cad="${c.id}" tabindex="0" role="button" aria-label="Abrir a ficha de ${esc(c.nome)}" style="view-transition-name:f${c.id};--i:${i}" data-rv>
    <div class="fam__v" style="--q:${Math.max(2, v.length)}" aria-hidden="true">${FIO}${v.map((it) => peca(it)).join("")}</div>
    <h3>${esc(nome[0])}</h3><p>${esc(nome.slice(1).join(" "))}, ${esc(c.bairro)}</p>
    ${c.familia.length ? `<ul class="fam__l"><li aria-hidden="true"><span></span><small>roupa</small><small>calçado</small></li>${c.familia.map((m) => `<li><span>${esc(m.nome)}, ${m.idade} anos</span><b>${esc(m.roupa)}</b><b>${esc(m.calcado)}</b></li>`).join("")}</ul>` : `<p class="fam__so">Pede só para si: ${esc(minusc(lista(c.int.map((k) => INTERESSE[k]))))}.</p>`}
    <p class="fam__s">${c.status === "Recusado" ? `Recusado: ${esc(minusc(c.motivo || "sem motivo informado"))}.` : s.length ? `${plural(s.length, "peça do varal já serve", "peças do varal já servem")}.` : "Nada no tamanho agora."}</p>
    <div class="fam__a"><span data-solto>${acoesCad(c)}</span><small>${c.status === "Pendente" ? `Pediu ${faz(c.dias)}` : faz(c.dias)}</small></div>
    ${marcavel && c.status === "Pendente" ? `<label class="fam__m" data-solto><input type="checkbox" data-marca="${c.id}" aria-label="Selecionar ${esc(c.nome)}"><i>${ph("check", 20)}</i></label>` : ""}
  </article>`;
}
function ligaFichas(escopo = document) {
  $$("[data-cad]", escopo).forEach((f) => {
    f.addEventListener("click", (e) => { if (!e.target.closest("[data-solto] button, .fam__m")) abreFicha(f.dataset.cad); });
    f.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target === f) { e.preventDefault(); abreFicha(f.dataset.cad); } });
  });
  $$("[data-aprova]", escopo).forEach((b) => b.addEventListener("click", () => aprova([b.dataset.aprova])));
  $$("[data-recusa]", escopo).forEach((b) => b.addEventListener("click", () => recusa(b.dataset.recusa)));
}
function aprova(ids) {
  const l = ids.map(cad).filter(Boolean);
  l.forEach((c) => { Object.assign(c, { status: "Aprovado", dias: 0, motivo: "" }); registra(`Você aprovou <b>${esc(c.nome)}</b>`, "check-circle"); });
  aviso(l.length === 1 ? `${primeiro(l[0].nome)} já pode reservar peças.` : `${l.length} famílias já podem reservar peças.`); render("lista");
}
function recusa(id) {
  const c = cad(id);
  pergunta(`Recusar o cadastro de ${esc(c.nome)}?`, "A pessoa não poderá reservar peças. Você pode aprovar depois.", "Voltar", "Recusar cadastro", (j) => {
    Object.assign(c, { status: "Recusado", dias: 0, motivo: $("#mot", j).value.trim() }); registra(`Você recusou <b>${esc(c.nome)}</b>`, "x"); aviso("Cadastro recusado."); render("lista");
  }, { perigo: true, extra: texto("mot", "motivo", "Motivo <small>(a pessoa lê esta mensagem)</small>", "", "Ex.: o documento enviado está ilegível", 140) });
}
function abreFicha(id) {
  const c = cad(id), s = servemPara(c), levou = tudo().filter((i) => i.status === "Doado" && foiPara(i) === c.nome).sort((a, b) => saiuHa(a) - saiuHa(b)), nome = c.nome.split(" ");
  gaveta(`<div class="gaveta__m"><header class="gaveta__h mini-x t-${TOM_CAD[c.id % 4]}"><div class="fam__v" style="--q:3" aria-hidden="true">${FIO}${s.filter(pendura).slice(0, 3).map((i) => peca(i)).join("")}</div><h2>${esc(nome[0])}</h2><p>${esc(nome.slice(1).join(" "))}</p></header>
      <div class="gaveta__t">
        ${c.status === "Recusado" ? `<p>Recusado ${faz(c.dias)}: ${esc(minusc(c.motivo || "sem motivo informado"))}.</p>` : ""}
        <dl class="fatos">${[["Telefone", esc(c.telefone)], ["E-mail", esc(c.email)], ["Bairro", esc(c.bairro)], [{ Pendente: "Pediu em", Aprovado: "Aprovado em", Recusado: "Recusado em" }[c.status], data(c.dias, { day: "numeric", month: "long" })], ["Procura", c.int.map((k) => INTERESSE[k]).join(", ")], ["Número", c.idBenevo]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>
        <section><h3>Em casa</h3>${c.familia.length ? `<ul class="fam__l"><li aria-hidden="true"><span></span><small>roupa</small><small>calçado</small></li>${c.familia.map((m) => `<li><span>${esc(m.nome)}, ${m.idade} anos</span><b>${esc(m.roupa)}</b><b>${esc(m.calcado)}</b></li>`).join("")}</ul>` : `<p class="nota">Nenhuma outra pessoa na ficha.</p>`}</section>
        ${s.length ? `<section><h3>${plural(s.length, "peça já serve", "peças já servem")}</h3><ul class="minis">${s.slice(0, 10).map((i) => `<li class="mini-x">${mini(i)}<span>${esc(i.nome)}<small>${tamanho(i)}</small></span></li>`).join("")}</ul></section>` : ""}
        <section><h3>${levou.length ? `Já levou ${plural(levou.length, "peça", "peças")} daqui` : "Ainda não levou nada daqui"}</h3>${levou.length ? `<ul class="minis">${levou.slice(0, 6).map((i) => `<li class="mini-x">${mini(i)}<span>${esc(i.nome)}<small>${data(saiuHa(i), { day: "numeric", month: "long" })}</small></span></li>`).join("")}</ul>` : ""}</section>
      </div></div>
    <footer class="gaveta__pe">${c.status === "Pendente" ? `<button class="btn" type="button" data-sim>Aprovar cadastro</button><button class="btn btn--linha" type="button" data-nao>Recusar</button>` : c.status === "Recusado" ? `<button class="btn" type="button" data-sim>Aprovar mesmo assim</button>` : `<button class="btn btn--linha" type="button" data-fecha>Fechar</button>`}</footer>`, (el, fecha) => {
    $("[data-sim]", el)?.addEventListener("click", () => { fecha(); aprova([c.id]); });
    $("[data-nao]", el)?.addEventListener("click", () => { fecha(); recusa(c.id); });
  });
}

/* ---------- Ficha de uma peça ---------- */
const abrePeca = (id, el) => {
  const it = achaAqui(id); if (!it) return;
  const grupo = [...new Set($$("#root [data-id]").map((e) => e.dataset.id))].map(achaAqui).filter(Boolean);
  palco(it, { grupo: grupo.includes(it) ? grupo : [it], origem: el?.classList.contains("bloco") ? el : null, corpo: fichaPeca, liga: ligaPeca });
};
function passos(it) {
  const p = pedidoDe(it), fim = it.status === "Doado", saiu = fim ? saiuHa(it) : 0;
  const l = [["sobra", true, `${esc(veioDe(it))}<br>${data(it.dias)}`], ["segue", fim || !!p, p ? `${esc(quemDe(p))}<br>${vence(p)}` : fim ? `Reservada<br>${data(saiu + (it.resgate || 1))}` : it.status === "Em triagem" ? "Ainda em triagem" : "Ninguém reservou"], ["serve", fim, fim ? `${esc(foiPara(it))}<br>${data(saiu)}` : "Depois da retirada"]];
  return `<ol class="caminho">${l.map(([k, on, t]) => `<li class="${on ? "is-feito" : ""}"><b>${k}</b><span>${t}</span></li>`).join("")}</ol>`;
}
const fichaPeca = (it) => { const p = pedidoDe(it); return `
  <h2>${esc(it.nome)}</h2>${it.desc ? `<p class="palco__desc">${esc(it.desc)}</p>` : ""}
  ${passos(it)}
  ${p ? `<div class="bilhete-m"><span>Código de ${esc(primeiro(quemDe(p)))}</span><b>${p.code}</b><p>Reservou ${faz(p.ha)}. ${vence(p)}.</p></div>` : ""}
  ${fatos(it, [["Número", `#${it.id}`], ...(it.bairro ? [["Veio de", esc(it.bairro)]] : [])])}
  <div class="acoes">${p ? `<button class="btn" type="button" data-entrega>Confirmar entrega</button><button class="btn btn--linha" type="button" data-libera>Liberar reserva</button>` : ""}
    ${it.status === "Em triagem" ? `<button class="btn" type="button" data-publica>Publicar no catálogo</button>` : ""}${!p && it.status !== "Doado" ? `<button class="btn btn--linha" type="button" data-remove>${ph("trash", 18)}Remover do estoque</button>` : ""}</div>`; };
function ligaPeca(p, it) {
  const sai = (f) => { p.fecha(); setTimeout(f, 70); };
  $("[data-entrega]", p.ficha)?.addEventListener("click", () => entrega(it.id, sai));
  $("[data-libera]", p.ficha)?.addEventListener("click", () => libera(it.id, sai));
  $("[data-publica]", p.ficha)?.addEventListener("click", () => sai(() => { it.status = "Disponível"; registra(`Você publicou ${esc(minusc(it.nome))}`, "check"); aviso("A peça já está no catálogo."); render(); }));
  $("[data-remove]", p.ficha)?.addEventListener("click", () => pergunta(`Remover “${esc(it.nome)}”?`, "A peça sai do catálogo e da lista de quem doou. Isso não pode ser desfeito.", "Manter peça", "Remover peça", () => sai(() => { state.items = state.items.filter((x) => x !== it); state.others = state.others.filter((x) => x !== it); registra(`Você removeu ${esc(minusc(it.nome))}`, "trash"); aviso("Peça removida do estoque."); render(); }), { perigo: true }));
}
const ja = (f) => f();
function entrega(id, sai = ja) {
  const it = acha(id), p = it && pedidoDe(it); if (!p) return;
  pergunta(`Entregar “${esc(it.nome)}”?`, `Confira o código ${p.code}${ong().exigeDoc ? " e um documento com foto" : ""} de ${esc(quemDe(p))}.`, "Voltar", "Confirmar entrega", () => sai(() => {
    const b = $(`[data-bilhete="${it.id}"]`); b?.classList.add("is-rasga");
    setTimeout(() => { Object.assign(it, { resgate: Math.max(1, p.ha), ent: 0, status: "Doado" }); Object.assign(p, { ativo: false, ha: 0 }); state.oCodigo = ""; registra(`Você entregou ${esc(minusc(it.nome))} a <b>${esc(quemDe(p))}</b>`, "check-circle"); aviso(`Entregue. ${it.nome} já serve a ${primeiro(quemDe(p))}.`); render("lista"); }, espera(b ? 620 : 0));
  }));
}
function libera(id, sai = ja) {
  const it = acha(id), p = it && pedidoDe(it); if (!p) return;
  pergunta(`Liberar “${esc(it.nome)}”?`, `${esc(quemDe(p))} perde o código ${p.code} e a peça volta ao catálogo na hora.`, "Manter reserva", "Liberar reserva", () => sai(() => { it.status = "Disponível"; state.pedidos = state.pedidos.filter((x) => x !== p); registra(`Você liberou ${esc(minusc(it.nome))}`, "swap"); aviso("Reserva liberada. A peça voltou ao catálogo."); render("lista"); }), { perigo: true });
}

/* ---------- Registrar entrada ---------- */
function novaPeca() {
  gaveta(`<form class="gaveta__f" novalidate><div class="gaveta__m"><div class="palco__cena gaveta__v" aria-hidden="true"></div>
      <div class="gaveta__t"><h2>Registrar entrada</h2>
        ${campo("nn", "nome", "Nome da peça", "", { exemplo: "Ex.: Casaco de moletom azul", erro: "Dê um nome à peça." })}
        <div class="campo"><span class="rotulo">Tipo</span>${tipos("roupa")}</div>
        <div class="par"><div class="campo"><span class="rotulo">Tamanho</span>${tamanhosDD("roupa", "M")}</div>${campo("nd", "doador", "Quem doou", "", { opcional: true, max: 40, exemplo: "Balcão" })}</div>
        <div class="campo"><span class="rotulo">Condição</span>${notas("cond", 4)}</div>
        ${texto("no", "desc", "Observações <small>(opcional)</small>", "", "Defeitos, detalhes, marca")}
        ${chave("pub", "1", "Publicar agora", "Sem isso, a peça fica em triagem.", true)}</div></div>
    <footer class="gaveta__pe"><button class="btn" type="submit">Registrar peça</button><button class="btn btn--linha" type="button" data-fecha>Cancelar</button></footer></form>`, (el, fecha) => {
    const f = $("form", el), pv = $(".gaveta__v", el), it = () => ({ id: 0, nome: f.nome.value.trim(), cat: f.cat.value, tam: f.tam.value });
    const mostra = (nova) => {
      const x = it(), fc = ficha(x), im = imagem(x); if (im !== pv.dataset.im) { nova = true; pv.dataset.im = im; }
      if (nova) { pv.className = `palco__cena gaveta__v t-${{ roupa: "y", calcado: "s", brinquedo: "m", outro: "c" }[x.cat]} ${fc.p ? "tem-fio" : "tem-chao"}`; pv.innerHTML = `<svg class="palco__fio" viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M0 1Q50 19 100 1"/></svg><div class="palco__p" data-vem="dir"><span class="palco__tam"></span>${peca(x)}</div>`; }
      const t = $(".palco__tam", pv); t.textContent = letra(x); t.dataset.n = letra(x).length;
    };
    ligaDD(el); ligaNotas(el); limpaErro(f); mostra(true);
    $$('[name="cat"]', f).forEach((r) => r.addEventListener("change", () => { const s = CATS[f.cat.value].sizes; encheDD($("[data-dd]", el), s.map((v) => ({ v, l: v })), s[Math.floor(s.length / 2)]); mostra(true); }));
    f.tam.addEventListener("change", () => mostra()); f.nome.addEventListener("input", () => mostra());
    f.addEventListener("submit", (e) => {
      e.preventDefault(); const v = confere(f, ["nome"]); if (!v) return;
      const quem = f.doador.value.trim() || "Balcão", pub = $("[data-pub]", f).checked;
      state.others.unshift({ id: novoId(), ong: daqui(), nome: v.nome, cat: f.cat.value, tam: f.tam.value, cond: +f.cond.value, status: pub ? "Disponível" : "Em triagem", dias: 0, doador: quem, bairro: quem === "Balcão" ? "" : ong().bairro, desc: f.desc.value.trim(), img: "" });
      registra(`Você registrou ${esc(minusc(v.nome))}`, "plus"); fecha(); aviso(pub ? "Peça no varal." : "Peça guardada para triagem."); render();
    });
  });
}

/* ---------- Visão geral ---------- */
function movimento() {
  const l = [
    ...state.oLog.filter((x) => x.ong === daqui()).map((x) => ({ t: -1, q: "agora", txt: x.txt, icone: x.icone })),
    ...tudo().map((i) => ({ it: i, t: i.dias, q: faz(i.dias), txt: i.doador === "Balcão" ? `Chegou pelo balcão: <b>${esc(minusc(i.nome))}</b>` : `<b>${esc(veioDe(i))}</b> doou ${esc(minusc(i.nome))}` })),
    ...tudo().filter((i) => i.status === "Doado").map((i) => ({ it: i, t: saiuHa(i), q: faz(saiuHa(i)), txt: `<b>${esc(foiPara(i))}</b> levou ${esc(minusc(i.nome))}` })),
    ...reservas().map((r) => ({ it: r.it, t: r.ha, q: faz(r.ha), txt: `<b>${esc(quemDe(r))}</b> reservou ${esc(minusc(r.it.nome))}` })),
  ].sort((a, b) => a.t - b.t).slice(0, 6);
  return `<ul class="feed">${l.map((e) => `<li class="mini-x">${e.it ? mini(e.it) : `<span class="mini mini--ic">${ph(e.icone, 22)}</span>`}<p>${e.txt}<small>${e.q}</small></p></li>`).join("")}</ul>`;
}
function metaMes() {
  const g = ong().meta, hoje = new Date(), l = tudo().filter((i) => i.status === "Doado" && saiuHa(i) < hoje.getDate()).sort((a, b) => saiuHa(b) - saiuHa(a)), n = l.length, vagas = Math.max(g, Math.min(n, 25)), mes = hoje.toLocaleDateString("pt-BR", { month: "long" }), dias = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0).getDate() - hoje.getDate();
  return `<section class="meta" data-rv><div class="meta__t"><h2>${n >= g ? `Meta de ${mes} batida: ${plural(n, "entrega", "entregas")}.` : `${plural(n, "entrega", "entregas")} em ${mes}. ${g - n === 1 ? "Falta 1" : `Faltam ${g - n}`} em ${plural(dias, "dia", "dias")}.`}</h2>
      ${trilha("meta", [10, 15, 25].map((x) => [x, `${x} entregas`]), g, "Meta do mês")}</div>
    <div class="meta__fio" style="--vagas:${vagas}">${FIO}${Array.from({ length: vagas }, (_, i) => { const it = l[i], y = (4 * (i + 0.5)) / vagas * (1 - (i + 0.5) / vagas); return it
      ? `<button class="vaga" type="button" data-id="${it.id}" style="--y:${y.toFixed(3)}" aria-label="Ver ${esc(it.nome)}">${pendura(it) ? peca(it) : `${peca(it, { chao: true, cls: "peca--solta" })}`}</button>`
      : `<span class="vaga" style="--y:${y.toFixed(3)}"></span>`; }).join("")}</div></section>`;
}
const semanas = (n) => Array.from({ length: n }, (_, k) => { const a = (n - 1 - k) * 7, b = a + 7, l = tudo(); return { x: data(a + 6), dica: `${data(a + 6)} a ${data(a)}`, vem: l.filter((i) => i.dias >= a && i.dias < b).length, sai: l.filter((i) => i.status === "Doado" && saiuHa(i) >= a && saiuHa(i) < b).length }; });
const SERIES = [{ k: "vem", nome: "Recebidas", cor: "#e09c14" }, { k: "sai", nome: "Entregues", cor: "#2a4f8f" }];
export const inicio = tela({
  nome: "inicio",
  html() {
    const r = reservas().sort((a, b) => faltam(a) - faltam(b)), p = pendentes(), d = disponiveis(), logo = r.filter((x) => faltam(x) <= 1).length, h = new Date().getHours();
    const porTipo = Object.entries(CATS).map(([k, c]) => ({ k, c, l: d.filter((i) => i.cat === k) })).filter((x) => x.l.length).sort((a, b) => b.l.length - a.l.length);
    return {
      ativa: "inicio",
      abre: abertura({ palavra: "segue", h1: "Visão geral", cls: "cena--casa cena--ong",
        dentro: varalDe(r.map((x) => x.it), { rotulo: "Peças esperando a família buscar", cls: "varal--dono", legenda: (i) => { const x = r.find((y) => y.it === i); return `<b>${esc(quemDe(x))}</b>${vence(x)}`; } }) }),
      folha: `
        <div class="frase frase--busca"><h2>${h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"}, <b>${esc(primeiro(state.oStaff.nome))}</b>.<br>${logo ? `${plural(logo, "retirada vence", "retiradas vencem")} até amanhã.` : r.length ? `${plural(r.length, "peça espera", "peças esperam")} a família.` : "Nenhuma retirada marcada."}</h2>
          <form id="vf" role="search"><label class="busca">${ph("tag", 20)}<input id="cod" inputmode="numeric" maxlength="8" placeholder="Código de retirada" autocomplete="off" aria-label="Código de retirada"></label><button class="btn" type="submit">Conferir</button></form></div>
        ${p.length ? `<section><header class="cab"><h2>${p.length === 1 ? "Uma família quer entrar" : `${p.length} famílias querem entrar`}</h2><a class="elo" href="#/ong/cadastros">Ver os cadastros</a></header><div class="fichas-c"><div class="fichas">${p.slice(0, 4).map((c, i) => fichaCad(c, i)).join("")}</div></div></section>` : ""}
        <section class="mais-doa" data-rv><header class="cab"><h2>${plural(d.length, "peça livre", "peças livres")} no varal</h2><a class="elo" href="#/ong/estoque">Ver o estoque</a></header>
          <div class="etapas etapas--tipos">${porTipo.map(({ k, c, l }, n) => `<a class="etapa t-${["y", "n", "s", "m"][n]}" href="#/ong/estoque" data-tipo="${k}" style="--g:${1 + l.length / d.length};--n:${Math.min(l.length, 2)}"><span class="etapa__chao" aria-hidden="true">${l.slice(0, 2).map((i) => peca(i, { chao: true })).join("")}</span><span class="etapa__n" data-conta="${l.length}">${l.length}</span><span class="etapa__t"><b>${minusc(l.length === 1 ? c.label : c.plural)}</b></span></a>`).join("")}</div></section>
        ${metaMes()}
        <div class="dupla"><section class="dados" data-rv><header class="cab"><h2>As últimas 12 semanas</h2><a class="elo" href="#/ong/relatorios">Abrir relatórios</a></header>${toalhas(semanas(12), SERIES, "Peças recebidas e entregues por semana")}</section>
          <section class="dados dados--limpo" data-rv><h2>O que aconteceu</h2>${movimento()}</section></div>`,
    };
  },
  liga() {
    ligaFichas();
    $("#vf").addEventListener("submit", (e) => { e.preventDefault(); state.oCodigo = $("#cod").value; location.hash = "#/ong/retiradas"; });
    $$("[data-tipo]").forEach((a) => a.addEventListener("click", () => Object.assign(state.oFilter, { cat: a.dataset.tipo, status: "Disponível", q: "" })));
    $$("[data-meta]").forEach((b) => b.addEventListener("click", () => { ong().meta = +b.dataset.meta; setTimeout(render, 260); }));
  },
});

/* ---------- Cadastros ---------- */
const filaCad = () => { const f = state.oCad, q = f.q.trim().toLowerCase(); return state.cadastros.filter((c) => (f.tab === "Todos" || c.status === f.tab) && `${c.nome} ${c.bairro} ${c.idBenevo}`.toLowerCase().includes(q)).sort((a, b) => (f.tab === "Pendente" ? b.dias - a.dias : a.dias - b.dias)); };
const gradeCad = () => { const l = filaCad(), pend = state.oCad.tab === "Pendente" && !state.oCad.q; return l.length ? `<div class="fichas">${l.map((c, i) => fichaCad(c, i, true)).join("")}</div>` : `<div class="vazio"><h3>${pend ? "Ninguém esperando resposta" : "Nenhum cadastro encontrado"}</h3><p>${pend ? "Os pedidos novos aparecem aqui." : "Tente outro nome, bairro ou situação."}</p></div>`; };
export const cadastros = tela({
  nome: "cadastros",
  html() {
    const n = (s) => (s === "Todos" ? state.cadastros : state.cadastros.filter((c) => c.status === s)).length, p = n("Pendente");
    return {
      ativa: "cadastros", abre: faixa({ palavra: "entrem", pecas: empe(pendentes().flatMap(servemPara)), h1: p ? `${plural(p, "família pediu", "famílias pediram")} para entrar.` : "Todo mundo já teve resposta." }),
      folha: `<div class="filtros">${trilha("tab", [["Pendente", "Pendentes", p], ["Aprovado", "Aprovados", n("Aprovado")], ["Recusado", "Recusados", n("Recusado")], ["Todos", "Todos", n("Todos")]], state.oCad.tab, "Situação do cadastro")}${busca("cq", "Nome, bairro ou número", state.oCad.q)}</div>
        <div id="grade">${gradeCad()}</div><div class="lote" id="lote" role="region" aria-label="Selecionados" inert><b></b><button class="btn btn--p" type="button" data-lote="sim">Aprovar</button><button class="lote__x" type="button" data-lote="nao">Limpar</button></div>`,
    };
  },
  liga() {
    const f = state.oCad, grade = $("#grade"), lote = $("#lote"), sel = new Set();
    const mostra = () => { lote.classList.toggle("is-on", sel.size > 0); lote.inert = !sel.size; if (sel.size) $("b", lote).textContent = plural(sel.size, "selecionado", "selecionados"); };
    const liga = () => { ligaFichas(grade); $$("[data-marca]", grade).forEach((c) => c.addEventListener("change", () => { sel[c.checked ? "add" : "delete"](c.dataset.marca); c.closest(".fam").classList.toggle("is-marca", c.checked); mostra(); })); };
    const refaz = (suave) => { sel.clear(); mostra(); const t = () => { grade.innerHTML = gradeCad(); $$("[data-rv]", grade).forEach((x) => x.classList.add("on")); liga(); }; suave ? transicao(t, "lista") : t(); };
    liga();
    $$("[data-tab]").forEach((b) => b.addEventListener("click", () => { f.tab = b.dataset.tab; refaz(true); }));
    $("#cq").addEventListener("input", (e) => { f.q = e.target.value; refaz(false); });
    $$("[data-lote]").forEach((b) => b.addEventListener("click", () => (b.dataset.lote === "sim" ? aprova([...sel]) : refaz(false))));
  },
});

/* ---------- Estoque ---------- */
const SITUACAO = [["estoque", "Na ONG"], ["Disponível", "Livres"], ["Reservado", "Reservadas"], ["Em triagem", "Em triagem"], ["Doado", "Entregues"], ["todos", "Todas"]].map(([v, l]) => ({ v, l }));
const ORDEM = { nome: (i) => i.nome.toLowerCase(), cond: (i) => i.cond, dias: (i) => i.dias };
function linhasEstoque() {
  const f = state.oFilter, q = f.q.trim().toLowerCase(), s = state.oSort, v = ORDEM[s.k];
  return tudo().filter((i) => (f.cat === "todas" || i.cat === f.cat) && (f.status === "todos" || (f.status === "estoque" ? i.status !== "Doado" : i.status === f.status)) && `${i.nome} ${veioDe(i)} ${i.id}`.toLowerCase().includes(q)).sort((a, b) => (v(a) < v(b) ? -1 : v(a) > v(b) ? 1 : 0) * s.dir);
}
const situacao = (i) => { const p = pedidoDe(i); return i.status === "Doado" ? `Entregue<small>${data(saiuHa(i))}</small>` : p ? `Reservada<small>${vence(p)}</small>` : i.status === "Em triagem" ? "Em triagem" : "Livre"; };
function tabela() {
  const l = linhasEstoque(), s = state.oSort, n = state.oLimit;
  if (!l.length) return `<div class="vazio"><h3>Nenhuma peça assim</h3><p>Mude o tipo, a situação ou a busca.</p><button class="btn btn--linha" type="button" data-limpa>Limpar filtros</button></div>`;
  const th = (k, t, cls = "") => `<th class="${cls}" aria-sort="${s.k === k ? (s.dir > 0 ? "ascending" : "descending") : "none"}"><button type="button" data-ordem="${k}">${t}${ph("caret-down", 14)}</button></th>`;
  return `<table class="tabela"><thead><tr>${th("nome", "Peça")}<th class="c-md">Tipo</th><th class="c-sm">Tamanho</th>${th("cond", "Condição", "c-md")}<th class="c-md">Quem doou</th>${th("dias", "Chegou", "c-sm")}<th>Situação</th></tr></thead>
    <tbody>${l.slice(0, n).map((i) => `<tr class="mini-x" data-id="${i.id}" tabindex="0"><td><span class="tabela__p">${mini(i)}<span><b>${esc(i.nome)}</b><small><i class="so-celular">${tamanho(i)}</i><i class="fora-celular">#${i.id}</i></small></span></span></td><td class="c-md">${CATS[i.cat].label}</td><td class="c-sm">${esc(i.tam)}</td><td class="c-md">${estrelas(i.cond)}</td><td class="c-md">${esc(veioDe(i))}</td><td class="c-sm nb">${data(i.dias)}</td><td>${situacao(i)}</td></tr>`).join("")}</tbody></table>
    <p class="tabela__pe">${l.length > n ? `<button class="btn btn--linha" type="button" data-mais>Mostrar mais ${Math.min(30, l.length - n)}</button>` : ""}<span>${plural(l.length, "peça", "peças")}</span></p>`;
}
function baixaCsv() {
  const l = linhasEstoque(), q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`, a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["﻿" + ["Número;Peça;Tipo;Tamanho;Condição;Quem doou;Chegou;Situação", ...l.map((i) => [i.id, i.nome, CATS[i.cat].label, i.tam, CONDICOES[i.cond - 1], veioDe(i), data(i.dias, { day: "2-digit", month: "2-digit", year: "numeric" }), i.status === "Doado" ? "Entregue" : i.status].map(q).join(";"))].join("\n")], { type: "text/csv;charset=utf-8" }));
  a.download = `estoque-${daqui()}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); aviso(`${plural(l.length, "peça exportada", "peças exportadas")}.`);
}
const CSV = `<button class="btn btn--linha" type="button" data-csv>${ph("upload-simple", 18)}<span><i class="fora-celular">Exportar </i>CSV</span></button>`;
const ligaCsv = () => $$("[data-csv]").forEach((b) => b.addEventListener("click", baixaCsv));
export const estoque = tela({
  nome: "estoque",
  html() {
    const f = state.oFilter, g = guardadas().filter((i) => i.status !== "Doado"), livres = g.filter((i) => i.status === "Disponível"), r = g.filter((i) => i.status === "Reservado").length;
    return {
      ativa: "estoque",
      abre: faixa({ palavra: "varal", h1: `${plural(livres.length, "peça livre", "peças livres")} e ${plural(r, "reservada", "reservadas")}.`, acao: NOVA + CSV, cls: "cena--varal", dentro: varalDe(livres.filter(pendura).sort((a, b) => a.dias - b.dias), { rotulo: "Peças livres", legenda: (i) => `<b>${esc(i.nome)}</b>${tamanho(i)}` }) }),
      folha: `<div class="filtros">${trilha("cat", [["todas", "Todas", g.length], ...Object.entries(CATS).map(([k, c]) => [k, c.plural, g.filter((i) => i.cat === k).length])], f.cat, "Filtrar por tipo")}${busca("q", "Peça, doador ou número", f.q)}${dd("st", SITUACAO, f.status, "Situação")}</div><div id="tab">${tabela()}</div>`,
    };
  },
  liga() {
    const f = state.oFilter, cx = $("#tab");
    const liga = () => {
      ligaPecas(cx, abrePeca);
      $$("[data-ordem]", cx).forEach((b) => b.addEventListener("click", () => { const k = b.dataset.ordem; state.oSort = { k, dir: state.oSort.k === k ? -state.oSort.dir : k === "cond" ? -1 : 1 }; refaz(); $(`[data-ordem="${k}"]`, cx).focus(); }));
      $("[data-mais]", cx)?.addEventListener("click", () => { state.oLimit += 30; refaz(); });
      $("[data-limpa]", cx)?.addEventListener("click", () => { Object.assign(f, { cat: "todas", status: "estoque", q: "" }); render(); });
    };
    const refaz = () => { cx.innerHTML = tabela(); liga(); }, volta = () => { state.oLimit = 30; transicao(refaz, "lista"); };
    liga(); ligaCsv();
    $$("[data-cat]").forEach((b) => b.addEventListener("click", () => { f.cat = b.dataset.cat; volta(); }));
    $("#q").addEventListener("input", (e) => { f.q = e.target.value; state.oLimit = 30; refaz(); });
    $('[name="st"]').addEventListener("change", (e) => { f.status = e.target.value; volta(); });
  },
});

/* ---------- Retiradas ---------- */
const quatro = (s) => String(s || "").replace(/\D/g, "").slice(0, 4);
function resposta(n) {
  const code = "BNV-" + n, r = reservas().find((x) => x.code === code), usado = state.pedidos.find((x) => x.code === code && !x.ativo);
  if (r) return `<div class="confere__ok mini-x t-${tom(r.it)}"><span class="confere__p" aria-hidden="true">${FIO}${peca(r.it)}</span><div><h3>${esc(r.it.nome)}</h3><p>Para ${esc(quemDe(r))}. ${vence(r)}.</p><button class="btn" type="button" data-entrega="${r.it.id}">Confirmar entrega</button></div></div>`;
  return `<div class="confere__nao"><h3>${usado ? "Este código já foi usado" : "Código não encontrado"}</h3><p>${usado ? `A peça foi entregue a ${esc(quemDe(usado))} ${faz(usado.ha)}.` : "Confira os quatro números com a pessoa."}</p></div>`;
}
const ligaRetirada = (el = document) => { $$("[data-entrega]", el).forEach((b) => b.addEventListener("click", () => entrega(b.dataset.entrega))); $$("[data-libera]", el).forEach((b) => b.addEventListener("click", () => libera(b.dataset.libera))); };
export const retiradas = tela({
  nome: "retiradas",
  html() {
    const r = reservas(), saiu = tudo().filter((i) => i.status === "Doado").sort((a, b) => saiuHa(a) - saiuHa(b)), n = quatro(state.oCodigo);
    return {
      ativa: "retiradas", abre: faixa({ palavra: "confere", pecas: empe(r.map((x) => x.it), 1), h1: r.length ? `${plural(r.length, "peça espera", "peças esperam")} a família buscar.` : "Nenhuma peça esperando retirada." }),
      folha: `
        <section class="confere"><div class="confere__t"><h2>Chegou alguém?</h2><p>Digite os quatro números do código${ong().exigeDoc ? " e peça um documento com foto" : ""}.</p></div>
          <label class="casas"><input id="cod" inputmode="numeric" maxlength="4" autocomplete="off" value="${n}" aria-label="Código de retirada, quatro números">${[0, 1, 2, 3].map((i) => `<span data-c="${i}">${n[i] || ""}</span>`).join("")}</label>
          <div class="confere__r ${n.length === 4 ? "tem" : ""}" id="vres" aria-live="polite">${n.length === 4 ? resposta(n) : ""}</div></section>
        ${r.length ? `<section><header class="cab"><h2>Separadas e esperando</h2></header><div class="bilhetes">${r.map((p, i) => { const f = faltam(p); return `<article class="bilhete t-${tom(p.it)}" data-bilhete="${p.it.id}" style="view-transition-name:r${p.it.id};--i:${i}" data-rv>
          <button class="bilhete__p" type="button" data-id="${p.it.id}" aria-label="Ver ${esc(p.it.nome)}">${FIO}${letra(p.it) ? `<span class="bloco__tam" data-n="${letra(p.it).length}" aria-hidden="true">${letra(p.it)}</span>` : ""}${peca(p.it)}</button>
          <div class="bilhete__t"><h3>${esc(p.it.nome)}</h3><p>${esc(quemDe(p))} reservou ${faz(p.ha)}.</p><div class="prazo" style="--p:${Math.max(0, Math.min(1, p.ha / prazo()))}"><i></i><b>${vence(p)}</b><span>até ${data(-f, { day: "numeric", month: "long" })}</span></div></div>
          <div class="bilhete__c"><b>${p.code.replace("BNV-", "")}</b><button class="btn btn--p" type="button" data-entrega="${p.it.id}">Confirmar entrega</button><button class="elo" type="button" data-libera="${p.it.id}">Liberar reserva</button></div></article>`; }).join("")}</div></section>` : ""}
        <section data-rv><header class="cab"><h2>Já entregues</h2><p>${plural(saiu.length, "entrega", "entregas")} até hoje</p></header>
          <table class="tabela"><thead><tr><th>Peça</th><th>Levou</th><th class="c-md">Tempo até buscar</th><th class="c-sm">Quando</th></tr></thead><tbody>${saiu.slice(0, 8).map((i) => `<tr class="mini-x" data-id="${i.id}" tabindex="0"><td><span class="tabela__p">${mini(i)}<span><b>${esc(i.nome)}</b><small>${tamanho(i)}</small></span></span></td><td>${esc(foiPara(i))}</td><td class="c-md">${i.resgate ? plural(i.resgate, "dia", "dias") : "No mesmo dia"}</td><td class="c-sm nb">${faz(saiuHa(i))}</td></tr>`).join("")}</tbody></table></section>`,
    };
  },
  liga() {
    const inp = $("#cod"), res = $("#vres"), casas = $$(".casas span"); let ultimo = quatro(inp.value);
    const foco = () => casas.forEach((c, i) => c.classList.toggle("is-vez", document.activeElement === inp && i === Math.min(3, inp.value.length)));
    inp.addEventListener("input", () => {
      const v = quatro(inp.value); inp.value = v; state.oCodigo = v;
      casas.forEach((c, i) => { if (c.textContent !== (v[i] || "")) { c.textContent = v[i] || ""; if (v[i] && !calmo) c.animate([{ transform: "translateY(38%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 380, easing: "cubic-bezier(.22,1,.36,1)" }); } });
      foco(); if (v === ultimo) return; ultimo = v;
      if (v.length === 4) { res.innerHTML = resposta(v); ligaRetirada(res); } res.classList.toggle("tem", v.length === 4);
      if (v.length === 4 && $(".confere__nao", res) && !calmo) $(".casas").animate([0, -9, 8, -5, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 420 });
    });
    ["focus", "blur"].forEach((e) => inp.addEventListener(e, foco));
    ligaRetirada();
    if (matchMedia("(hover: hover)").matches && inp.value.length < 4) inp.focus({ preventScroll: true }); // quem abre esta tela veio digitar
  },
});

/* ---------- Relatórios ---------- */
const bairroDe = (it) => it.quemBairro || state.cadastros.find((c) => c.nome === foiPara(it))?.bairro || "Outros";
const agrupa = (l, f, bairro, ha) => Object.values(l.reduce((m, i) => { const k = f(i); (m[k] ||= { nome: k, sub: bairro(i), n: 0, u: 1e9 }); m[k].n++; m[k].u = Math.min(m[k].u, ha(i)); return m; }, {})).sort((a, b) => b.n - a.n || a.u - b.u).slice(0, 5).map((x) => ({ nome: x.nome, sub: `${esc(x.sub)}, ${faz(x.u)}`, n: x.n }));
function periodo(de, ate) {
  const l = tudo(), vem = l.filter((i) => i.dias >= de && i.dias < ate), sai = l.filter((i) => i.status === "Doado" && saiuHa(i) >= de && saiuHa(i) < ate), c = sai.filter((i) => i.resgate);
  return { vem, sai, fam: new Set(sai.map(foiPara)).size, noPrazo: c.length ? Math.round((c.filter((i) => i.resgate <= prazo()).length / c.length) * 100) : 100, espera: media(c, (i) => i.resgate) };
}
export const relatorios = tela({
  nome: "relatorios",
  html() {
    const d = state.oPeriod, n = d / 7, a = periodo(0, d), b = periodo(d, d * 2);
    const dif = (x, y) => (y ? (x === y ? "Igual ao período anterior" : `${Math.abs(Math.round(((x - y) / y) * 100))}% a ${x > y ? "mais" : "menos"} que antes`) : "Primeiro período com dados");
    const dias = [1, 2, 3, 4, 5, 6, 7].map((k) => ({ x: k === 7 ? "7+" : String(k), dica: k === 7 ? "7 dias ou mais" : plural(k, "dia", "dias"), n: a.sai.filter((i) => i.resgate && (k === 7 ? i.resgate >= 7 : i.resgate === k)).length }));
    const semana = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"], porDia = [1, 2, 3, 4, 5, 6, 0].map((k) => ({ x: semana[k], dica: semana[k], n: a.sai.filter((i) => new Date(Date.now() - saiuHa(i) * DIA).getDay() === k).length }));
    const uma = [{ k: "n", nome: "Entregas", cor: "#2a4f8f" }], bairros = Object.entries(a.sai.reduce((m, i) => { const k = bairroDe(i); m[k] = (m[k] || 0) + 1; return m; }, {})).sort((x, y) => y[1] - x[1]).slice(0, 6).map(([nome, q]) => ({ nome, n: q }));
    return {
      ativa: "relatorios", abre: faixa({ palavra: "rendeu", pecas: empe([...a.sai].sort((x, y) => saiuHa(x) - saiuHa(y)), 1), h1: `O que as últimas ${n} semanas renderam.`, acao: CSV }),
      folha: `
        <div class="filtros">${trilha("per", [[28, "4 semanas"], [84, "12 semanas"], [182, "26 semanas"]], d, "Período")}</div>
        <section class="somas">${[["y", a.vem.length, a.vem.length === 1 ? "peça chegou" : "peças chegaram", dif(a.vem.length, b.vem.length)], ["s", a.sai.length, a.sai.length === 1 ? "peça saiu" : "peças saíram", dif(a.sai.length, b.sai.length)], ["n", a.fam, a.fam === 1 ? "família atendida" : "famílias atendidas", dif(a.fam, b.fam)]].map(([t, q, l, x]) => `<div class="soma t-${t}"><b data-conta="${q}">${q}</b><span>${l}</span><small>${x}</small></div>`).join("")}</section>
        <section class="dados" data-rv><header class="cab"><h2>Semana a semana</h2></header>${toalhas(semanas(n), SERIES, "Peças recebidas e entregues por semana")}</section>
        <div class="dupla dupla--igual"><section class="dados" data-rv><h2>Quanto tempo até buscar</h2><p class="nota">${vir(a.espera)} dias em média, e ${a.noPrazo}% dentro do prazo de ${prazo()} dias.</p>${toalhas(dias, uma, "Entregas por dias até a retirada", { corte: prazo(), corteTxt: "prazo" })}</section>
          <section class="dados" data-rv><h2>Dias de mais movimento</h2><p class="nota">${plural(a.sai.length, "entrega", "entregas")} no período.</p>${toalhas(porDia, uma, "Entregas por dia da semana")}</section></div>
        <div class="tripla"><section class="dados" data-rv><h2>O que chegou</h2>${barras(Object.entries(CATS).map(([k, c]) => ({ nome: c.plural, n: a.vem.filter((i) => i.cat === k).length })), "#e09c14")}</section>
          <section class="dados" data-rv><h2>Em que estado</h2>${barras([5, 4, 3, 2, 1].map((k) => ({ nome: CONDICOES[k - 1], n: a.vem.filter((i) => i.cond === k).length })), "#e09c14")}</section>
          <section class="dados" data-rv><h2>Para onde foi</h2>${barras(bairros, "#2a4f8f")}</section></div>
        <div class="dupla dupla--igual"><section class="dados" data-rv><h2>Quem mais doou</h2>${barras(agrupa(a.vem, veioDe, (i) => i.bairro || state.profile.bairro, (i) => i.dias), "#e09c14")}</section>
          <section class="dados" data-rv><h2>Quem mais levou</h2>${barras(agrupa(a.sai, foiPara, bairroDe, saiuHa), "#2a4f8f")}</section></div>`,
    };
  },
  liga() { ligaCsv(); $$("[data-per]").forEach((b) => b.addEventListener("click", () => { state.oPeriod = +b.dataset.per; setTimeout(render, 260); })); },
});

/* ---------- Perfil da ONG ---------- */
const INFO = [["end", "Endereço"], ["bairro", "Bairro"], ["horario", "Horário"], ["telefone", "Telefone"], ["email", "E-mail"]];
const regra = (attr, t, d, ops, val, un) => `<div class="regra"><span><b>${t}</b><small>${d}</small></span>${trilha(attr, ops.map((x) => [x, `${x} ${un}`]), val, t)}</div>`;
export const perfil = tela({
  nome: "perfil",
  html() {
    const o = ong(), ed = state.oEdit, l = tudo(), saiu = l.filter((i) => i.status === "Doado"), a = abertaAgora(o);
    return {
      ativa: "perfil", abre: faixa({ palavra: "casa", pecas: [...new Set([...empe(disponiveis().filter((i) => i.cat === "brinquedo"), 3)])], h1: ed ? "O que as famílias precisam saber?" : `${esc(o.nome)}, desde ${esc(o.desde)}.`, acao: ed ? "" : `<button class="btn btn--linha" type="button" data-edita>${ph("pencil-simple", 18)}Editar perfil</button>` }),
      folha: `
        <section class="casa-m"><div class="casa-m__m" id="omapa" role="application" aria-label="Localização da ONG no mapa"></div>
          <div class="casa-m__t">${ed ? `<form id="of" novalidate><p class="nota">Toque no mapa para mudar o ponto de retirada.</p>${campo("p-nome", "nome", "Nome da ONG", o.nome, { erro: "Preencha este campo." })}${INFO.map(([k, r]) => campo("p-" + k, k, r, o[k], { erro: k === "email" ? "Informe um e-mail válido." : "Preencha este campo." })).join("")}${texto("p-desc", "desc", "Sobre a ONG", o.desc, "", 280)}<div class="acoes"><button class="btn" type="submit">Salvar perfil</button><button class="btn btn--linha" type="button" data-cancela>Cancelar</button></div></form>`
            : `<h2>${esc(o.nome)}</h2><p>${esc(o.desc)}</p><dl>${[["Onde", `${esc(o.end.replace(" · ", ", "))}`], ["Quando", `${esc(o.horario)}<small>${a.txt}</small>`], ["Telefone", esc(o.telefone)], ["E-mail", esc(o.email)], ["Responsável", `<a class="elo" href="#/ong/conta">${esc(state.oStaff.nome)}</a>`]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`}</div>
          <p class="mapa__cred">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>, <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a>, <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a></p></section>
        <section class="somas">${[["y", l.length, "peças recebidas", "bola"], ["s", saiu.length, "peças entregues", "tenis-corrida"], ["n", new Set(saiu.map(foiPara)).size, "famílias atendidas", "urso-cachecol"], ["m", new Set(l.map(veioDe)).size, "pessoas doaram", "mochila-vinho"]].map(([t, q, r, img]) => `<div class="soma mini-x t-${t}"><b data-conta="${q}">${q}</b><span>${r}</span><span class="soma__p" aria-hidden="true">${peca({ img, cat: "brinquedo" }, { chao: true })}</span></div>`).join("")}</section>
        <div class="dupla dupla--igual"><section class="dados" data-rv><h2>Regras de retirada</h2>
            ${regra("prazo", "Prazo para buscar", "Depois disso a peça volta ao catálogo.", [3, 5, 7], o.prazo, "dias")}${regra("limite", "Reservas por família", "Quantas peças ficam guardadas de uma vez.", [2, 3, 5], o.limite, "peças")}${regra("meta", "Meta do mês", "Aparece na visão geral.", [10, 15, 25], o.meta, "entregas")}
            ${chave("doc", "1", "Pedir documento com foto", "Junto com o código, na hora da entrega.", o.exigeDoc)}</section>
          <section class="vitrine" data-rv><h2>Como as famílias veem</h2><div class="mapa__p" inert>${fichaOng(o, true)}</div></section></div>
        <section data-rv><header class="cab"><h2>Em que estado as peças chegam</h2><p>Média de ${vir(media(l, (i) => i.cond))} em 5</p></header>${barras([5, 4, 3, 2, 1].map((k) => ({ nome: CONDICOES[k - 1], n: l.filter((i) => i.cond === k).length })), "#e09c14")}</section>`,
    };
  },
  liga() {
    const o = ong(), ed = state.oEdit, f = $("#of"); let ponto = [o.lat, o.lng], pino = null;
    const M = fazMapa($("#omapa"), { tema: "ceu", embutido: !ed, aoTocar: ed ? (p) => { ponto = p; pino?.move(p); } : null });
    if (M) { pino = M.poe(ponto, `<span class="pino__b" style="--i:0">${peca(marco(o), { chao: true })}<span class="pino__t">${esc(o.nome)}</span></span>`); M.vai(ponto, 15.2, innerWidth > 860 ? { left: $(".casa-m__t").offsetWidth, top: 60 } : { top: 60 }); }
    $("[data-edita]")?.addEventListener("click", () => { state.oEdit = true; render(); }); $("[data-cancela]")?.addEventListener("click", () => { state.oEdit = false; render(); });
    if (f) { limpaErro(f); f.addEventListener("submit", (e) => { e.preventDefault(); const v = confere(f, ["nome", ...INFO.map((x) => x[0])]); if (!v) return; Object.assign(o, v, { desc: f.desc.value.trim(), lat: ponto[0], lng: ponto[1] }); state.oEdit = false; registra("Você atualizou o perfil da ONG", "pencil-simple"); aviso("Perfil da ONG atualizado."); render(); }); }
    const opcao = (k, msg) => $$(`[data-${k}]`).forEach((b) => b.addEventListener("click", () => { o[k] = +b.dataset[k]; aviso(msg(o[k])); }));
    opcao("prazo", (v) => `Prazo para buscar: ${v} dias.`); opcao("limite", (v) => `Até ${v} reservas por família.`); opcao("meta", (v) => `Meta de ${v} entregas por mês.`);
    $("[data-doc]").addEventListener("change", (e) => { o.exigeDoc = e.target.checked; aviso(o.exigeDoc ? "O documento passa a ser pedido." : "O documento deixa de ser pedido."); });
  },
});

/* ---------- Minha conta ---------- */
const MEUS = [["nome", "Nome"], ["cargo", "Cargo"], ["email", "E-mail"], ["telefone", "Telefone"]];
function daEquipe(i) {
  const m = state.oTeam[i];
  dialogo(`<form novalidate><h2>${esc(m.nome)}</h2><p>${esc(m.email)}</p><div class="campo"><span class="rotulo">O que a pessoa cuida</span>${dd("funcao", Object.entries(FUNCOES).map(([v, a]) => ({ v, l: `${v}: ${a.toLowerCase()}` })), FUNCOES[m.funcao] ? m.funcao : "Coordenação", "Função")}</div>
    <div class="acoes"><button class="btn btn--linha" type="button" data-tira>Remover da equipe</button><button class="btn" type="submit">Salvar</button></div></form>`, (el, fecha) => {
    ligaDD(el);
    $("form", el).addEventListener("submit", (e) => { e.preventDefault(); const fn = e.target.funcao.value; Object.assign(m, { funcao: fn, acesso: FUNCOES[fn] }); registra(`Você mudou a função de <b>${esc(m.nome)}</b>`, "pencil-simple"); fecha(); aviso(`${primeiro(m.nome)} agora cuida de ${FUNCOES[fn].toLowerCase()}.`); render(); });
    $("[data-tira]", el).addEventListener("click", () => { fecha(); pergunta(`Remover ${esc(primeiro(m.nome))} da equipe?`, "O acesso ao painel termina na hora. Você pode convidar de novo depois.", "Manter", "Remover", () => { state.oTeam.splice(i, 1); registra(`Você removeu <b>${esc(m.nome)}</b> da equipe`, "x"); aviso(`${primeiro(m.nome)} saiu da equipe.`); render(); }, { perigo: true }); });
  });
}
const FUNCOES = { "Voluntário": "Estoque e retiradas", "Assistente social": "Cadastros", "Coordenação": "Tudo" };
export const conta = tela({
  nome: "conta",
  html() {
    const s = state.oStaff, o = ong(), hoje = state.oLog.filter((x) => x.ong === o.id);
    return {
      ativa: "conta", abre: faixa({ palavra: primeiro(s.nome).toLowerCase(), pecas: empe(disponiveis().filter((i) => i.cat !== "brinquedo")), h1: `${esc(s.cargo)} na ${esc(o.nome)}.` }),
      folha: `
        <section class="quem">${rostoGrande(s)}<div><h2>${esc(s.nome)}</h2><p>Na equipe desde ${esc(s.desde)}.</p></div><ul><li><b>${hoje.length}</b>${hoje.length === 1 ? "ação hoje" : "ações hoje"}</li><li><b>${state.oTeam.length}</b>na equipe</li></ul></section>
        <div class="dupla dupla--igual">${dados(s, MEUS, { fixos: [["Na equipe", "desde " + s.desde]] })}
          ${avisos("c", "triciclo", `${chave("notif", "cad", "Novos cadastros", "Quando uma família pedir para entrar.", s.notif.cad)}${chave("notif", "venc", "Reservas vencendo", "Um dia antes de o prazo acabar.", s.notif.venc)}${chave("notif", "parada", "Peças paradas", "Mais de 30 dias sem reserva.", s.notif.parada)}${chave("notif", "resumo", "Resumo da semana", "Toda segunda, por e-mail.", s.notif.resumo)}`)}</div>
        <section data-rv><header class="cab"><h2>Quem cuida da casa</h2><button class="btn btn--linha" type="button" data-convida>${ph("plus", 18)}Convidar</button></header>
          <ul class="equipe">${state.oTeam.map((m, i) => { const eu = m.nome === s.nome, dentro = `<b>${esc(primeiro(m.nome))}</b><span>${esc(m.nome.split(" ").slice(1).join(" "))}</span><p>${esc(m.funcao)}<small>Cuida de ${esc(m.acesso.toLowerCase())}</small></p><small class="equipe__q">${eu ? "É você" : m.convite ? "Convite enviado" : m.ativo === "agora" ? "Aqui agora" : "Entrou " + esc(m.ativo)}</small>`;
            return `<li class="t-${["y", "s", "m", "c"][i % 4]}">${eu ? `<div class="equipe__c">${dentro}</div>` : `<button class="equipe__c" type="button" data-pessoa="${i}" aria-label="${esc(m.nome)}, ${esc(m.funcao)}. Mudar função">${dentro}<i class="equipe__a" aria-hidden="true">Mudar função</i></button>`}</li>`; }).join("")}</ul></section>
        <div class="dupla dupla--igual"><section class="dados" data-rv><h2>O que você fez hoje</h2>${hoje.length ? `<ul class="feed">${hoje.slice(0, 6).map((x) => `<li><span class="mini mini--ic">${ph(x.icone, 22)}</span><p>${x.txt}<small>${new Date(x.t).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</small></p></li>`).join("")}</ul>` : `<p class="nota">Aprovações, entregas e mudanças de hoje aparecem aqui.</p>`}</section>
          <section class="dados" data-rv><h2>Acesso</h2><div class="regra"><span><b>Senha</b><small>Trocada há 3 meses.</small></span><button class="btn btn--linha" type="button" data-senha>Trocar senha</button></div><div class="regra"><span><b>Outros aparelhos</b><small>Um celular Android está conectado.</small></span><button class="btn btn--linha" type="button" data-fora>Desconectar</button></div></section></div>`,
    };
  },
  liga() {
    const s = state.oStaff, eu = state.oTeam.find((m) => m.nome === s.nome);
    ligaFoto(s); ligaAvisos("notif", (k, v) => { s.notif[k] = v; });
    ligaDados(s, MEUS, (k) => { if (eu) Object.assign(eu, { nome: s.nome, email: s.email, funcao: s.cargo }); if (k === "nome" || k === "cargo") { render(); $(`[data-linha="${k}"] button`)?.focus({ preventScroll: true }); } });
    $$("[data-pessoa]").forEach((b) => b.addEventListener("click", () => daEquipe(+b.dataset.pessoa)));
    $("[data-senha]").addEventListener("click", () => aviso(`Enviamos um link para ${s.email}.`));
    $("[data-fora]").addEventListener("click", (e) => { e.target.disabled = true; aviso("O outro aparelho foi desconectado."); });
    $("[data-convida]").addEventListener("click", () => dialogo(`<form class="ficha-edita" novalidate><h2>Convidar para a equipe</h2>${campo("inm", "nome", "Nome", "", { erro: "Informe o nome.", max: 50 })}${campo("iem", "email", "E-mail", "", { tipo: "email", erro: "Informe um e-mail válido." })}<div class="campo"><span class="rotulo">O que a pessoa cuida</span>${dd("funcao", Object.entries(FUNCOES).map(([v, a]) => ({ v, l: `${v}: ${a.toLowerCase()}` })), "Voluntário", "Função")}</div><div class="acoes"><button class="btn btn--linha" type="button" data-fecha>Cancelar</button><button class="btn" type="submit">Enviar convite</button></div></form>`, (el, fecha) => {
      const g = $("form", el); ligaDD(el); limpaErro(g);
      g.addEventListener("submit", (e) => { e.preventDefault(); const v = confere(g, ["nome", "email"]); if (!v) return; const fn = g.funcao.value; state.oTeam.push({ ...v, funcao: fn, acesso: FUNCOES[fn], convite: true }); registra(`Você convidou <b>${esc(v.nome)}</b>`, "envelope-simple"); fecha(); aviso(`Convite enviado para ${v.email}.`); render(); });
    }));
  },
});
