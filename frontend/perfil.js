// O que as telas de perfil têm em comum: números no varal, dados que se editam na própria linha, fita métrica e avisos com um brinquedo que reage.
import { ficha, $, $$, esc, ph, CATS, render, iniciais, aviso, peca, pendura } from "./comum.js?v=89";

const FIO = `<svg class="bloco__fio" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1Q50 19 100 1"/></svg>`;

/* ---------- Foto e números ---------- */
export const rostoGrande = (p) => `<label class="rosto rosto--g" title="Trocar foto do perfil">${p.foto ? `<img src="${esc(p.foto)}" alt="">` : iniciais(p.nome)}<input type="file" id="pfoto" accept="image/*" class="sr" aria-label="Trocar foto do perfil"><span class="rosto__c">${ph("camera", 24)}</span></label>`;
export const ligaFoto = (p) => $("#pfoto").addEventListener("change", (e) => { const a = e.target.files[0]; if (!a) return; p.foto = URL.createObjectURL(a); aviso("Foto atualizada."); render(); });
export const placar = (l) => `<div class="etapas etapas--perfil">${l.map(({ t, n, nome, resumo, href, pecas }) => `<a class="etapa t-${t}" href="${href}" data-rv>${pecas.some(pendura) ? `<span class="etapa__p" aria-hidden="true">${FIO}${pecas.filter(pendura).slice(0, 3).map((i) => peca(i)).join("")}</span>` : ""}<span class="etapa__c" aria-hidden="true">${pecas.filter((i) => ficha(i) && !pendura(i)).slice(0, 1).map((i) => peca(i)).join("")}</span><span class="etapa__n" data-conta="${n}">${n}</span><span class="etapa__t"><b>${nome}</b><small>${resumo}</small></span></a>`).join("")}</div>`;

/* ---------- Dados: clicar na linha edita ali mesmo ---------- */
export const DADOS = [["nome", "Nome"], ["email", "E-mail"], ["telefone", "Telefone"], ["bairro", "Bairro"], ["cidade", "Cidade"]];
const linha = (l, v) => `<button class="linha" type="button" aria-label="${l}: ${esc(v)}. Editar"><small>${l}</small><b>${esc(v)}</b>${ph("pencil-simple", 20)}</button>`;
export const dados = (p, campos, { fixos = [], nota = "" } = {}) => `<section class="dados" data-rv><h2>Seus dados</h2><ul class="linhas">${campos.map(([k, l]) => `<li data-linha="${k}">${linha(l, p[k])}</li>`).join("")}${fixos.map(([l, v]) => `<li><div class="linha linha--fixa"><small>${l}</small><b>${esc(v)}</b></div></li>`).join("")}</ul>${nota ? `<p class="nota">${nota}</p>` : ""}</section>`;
export function ligaDados(p, campos, salvou = () => {}) {
  $$("[data-linha]").forEach((li) => {
    const k = li.dataset.linha, nome = campos.find((c) => c[0] === k)[1];
    const mostra = (foco) => { li.className = ""; li.innerHTML = linha(nome, p[k]); const b = $("button", li); b.addEventListener("click", edita); if (foco) b.focus({ preventScroll: true }); };
    function edita() {
      li.className = "is-edita";
      li.innerHTML = `<form class="linha" novalidate><small>${nome}</small><input name="v" type="${k === "email" ? "email" : k === "telefone" ? "tel" : "text"}" value="${esc(p[k])}" maxlength="80" autocomplete="off" aria-label="${nome}"><button class="redondo" type="submit" aria-label="Salvar">${ph("check", 20)}</button><p class="linha__e" role="alert"></p></form>`;
      const f = $("form", li), i = $("input", f); let fim = false; i.focus({ preventScroll: true }); i.select();
      const certo = () => { const v = i.value.trim(); return v && (k !== "email" || /^\S+@\S+\.\S+$/.test(v)); };
      const salva = (foco) => {
        const v = i.value.trim(), mudou = v !== p[k]; fim = true; p[k] = v; mostra(foco); if (!mudou) return;
        li.classList.add("is-novo"); aviso(`${nome} ${k === "cidade" ? "atualizada" : "atualizado"}.`); salvou(k);
      };
      f.addEventListener("submit", (e) => { e.preventDefault(); if (certo()) return salva(true); i.setAttribute("aria-invalid", "true"); $(".linha__e", f).textContent = k === "email" ? "Informe um e-mail válido." : "Preencha este campo."; i.focus(); });
      i.addEventListener("input", () => { i.removeAttribute("aria-invalid"); $(".linha__e", f).textContent = ""; });
      i.addEventListener("keydown", (e) => { if (e.key === "Escape") { fim = true; mostra(true); } });
      f.addEventListener("focusout", (e) => { if (fim || f.contains(e.relatedTarget)) return; if (certo()) salva(false); else { fim = true; mostra(false); } });
    }
    $("button", li).addEventListener("click", edita);
  });
}

/* ---------- Avisos: o brinquedo se mexe quando um liga e cai quando todos estão desligados ---------- */
export const avisos = (t, img, itens) => `<section class="dados dados--cor lembra t-${t}" data-rv><header><h2>Avisos</h2><span class="lembra__b" aria-hidden="true">${peca({ img, cat: "brinquedo" }, { chao: true })}</span></header>${itens}</section>`;
export function ligaAvisos(attr, guarda) {
  const s = $(".lembra"), b = $(".lembra__b", s), cs = $$(`[data-${attr}]`, s), arruma = () => s.classList.toggle("is-mudo", !cs.some((c) => c.checked));
  arruma();
  cs.forEach((c) => c.addEventListener("change", () => {
    guarda(c.dataset[attr], c.checked); arruma(); b.classList.remove("is-avisa"); void b.offsetWidth; if (c.checked) b.classList.add("is-avisa");
    aviso(c.checked ? "Aviso ligado." : "Aviso desligado.");
  }));
}

/* ---------- Fita métrica: arrastar, tocar num número ou usar as setas muda o tamanho ---------- */
const ROTULO = { roupa: "Roupa", calcado: "Calçado" };
export const fita = (quem, cat, val) => { const s = CATS[cat].sizes, i = Math.max(0, s.indexOf(val)); return `<div class="fita" data-fita="${cat}" role="slider" tabindex="0" aria-label="${ROTULO[cat]} de ${esc(quem)}" aria-valuemin="0" aria-valuemax="${s.length - 1}" aria-valuenow="${i}" aria-valuetext="${s[i]}" style="--i:${i}"><small>${ROTULO[cat].toLowerCase()}</small><div class="fita__r" aria-hidden="true">${s.map((v, k) => `<span style="--d:${Math.min(1, Math.abs(k - i))}">${v}</span>`).join("")}</div></div>`; };
export function ligaFita(el, mudou) {
  const s = [...$(".fita__r", el).children], max = s.length - 1; let i = +el.getAttribute("aria-valuenow"), onde = i, x0 = 0, i0 = 0, pega = false, andou = false;
  const poe = (v) => { onde = v; el.style.setProperty("--i", v); s.forEach((e, k) => e.style.setProperty("--d", Math.min(1, Math.abs(k - v)).toFixed(3))); };
  const marca = (k) => { if (k === i) return; i = k; el.setAttribute("aria-valuenow", k); el.setAttribute("aria-valuetext", s[k].textContent); mudou(s[k].textContent); };
  const vai = (k) => { k = Math.max(0, Math.min(max, k)); poe(k); marca(k); };
  el.addEventListener("pointerdown", (e) => { if (e.button) return; pega = true; andou = false; x0 = e.clientX; i0 = i; el.setPointerCapture(e.pointerId); });
  el.addEventListener("pointermove", (e) => {
    if (!pega) return; const d = e.clientX - x0; if (!andou && Math.abs(d) < 5) return;
    andou = true; el.classList.add("is-puxada"); poe(Math.max(-0.35, Math.min(max + 0.35, i0 - d / s[0].offsetWidth))); marca(Math.max(0, Math.min(max, Math.round(onde))));
  });
  const solta = (e, vale) => {
    if (!pega) return; pega = false; el.classList.remove("is-puxada");
    if (andou) return vai(Math.round(onde));
    if (vale) { const c = el.getBoundingClientRect(); vai(i + Math.round((e.clientX - c.left - c.width / 2) / s[0].offsetWidth)); }
  };
  el.addEventListener("pointerup", (e) => solta(e, true)); el.addEventListener("pointercancel", (e) => solta(e, false));
  el.addEventListener("keydown", (e) => { const k = { ArrowRight: i + 1, ArrowUp: i + 1, ArrowLeft: i - 1, ArrowDown: i - 1, Home: 0, End: max }[e.key]; if (k != null) { e.preventDefault(); vai(k); } });
}
