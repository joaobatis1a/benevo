// Entrada: a mesma corda liga a casa de quem doa, a ONG e a casa de quem recebe.
// As peças correm por ela enquanto a palavra muda: sobra, segue, serve. Cada etapa é a porta de uma conta.
import { $, $$, esc, state, peca, largura, fonte } from "./comum.js?v=87";
import { calmo, viagem, trocaPalavra, cena } from "./movimento.js?v=87";

const PASSOS = [
  { palavra: "sobra", id: "doador", papel: "Quero doar", quem: "Entrar como Ana, doadora", cor: "#f5b93c" },
  { palavra: "segue", id: "ong", papel: "Cuido da ONG", quem: "Entrar como Renata, coordenadora", cor: "#9cc8f0" },
  { palavra: "serve", id: "beneficiario", papel: "Preciso de algo", quem: "Entrar como Carla, beneficiária", cor: "#1f365c" },
];
// a peça do meio dá nome à viagem; as das pontas são baixas, e a legenda cabe embaixo delas
const VIAGENS = [
  { pecas: ["tenis-lilas", "cardiga-nordico", "sandalia-rosa"], fala: ["No armário da Ana,<br>o cardigã", "Na Casa Esperança,<br>ele", "No frio do Davi,<br>ele"] },
  { pecas: ["sandalia-rosa", "urso-cachecol", "tenis-vermelho"], fala: ["No quarto da Júlia,<br>o urso", "Na Casa Esperança,<br>ele", "No abraço da Lia,<br>ele"] },
  { pecas: ["botinha-coral", "mochila-vermelha", "tenis-cano-alto"], fala: ["No quarto da Ana,<br>a mochila", "Na Casa Esperança,<br>ela", "Nas costas do Davi,<br>ela"] },
  { pecas: ["tenis-vermelho", "vestido-rosa", "botinha-coral"], fala: ["No armário da Beatriz,<br>o vestido", "Na Casa Esperança,<br>ele", "Na festa da Lia,<br>ele"] },
  { pecas: ["tenis-cano-alto", "jaqueta-jeans", "luvas-la"], fala: ["No armário da Ana,<br>a jaqueta", "Na Casa Esperança,<br>ela", "No passeio do Davi,<br>ela"] },
  { pecas: ["luvas-la", "casaco-trancado", "tenis-lilas"], fala: ["Na casa da Renata,<br>o casaco", "Na Casa Esperança,<br>ele", "Nos ombros da Carla,<br>ele"] },
  { pecas: ["sandalia-rosa", "coelho-pano", "tenis-corrida"], fala: ["No quarto da Sofia,<br>o coelho", "Na Casa Esperança,<br>ele", "No sono da Lia,<br>ele"] },
];
export function entrada() {
  return `<main class="entrada" data-passo="0">
    <h1 class="sr">Benevo: o que sobra aí, serve aqui. Escolha uma conta para entrar.</h1>
    <i class="entrada__onda" aria-hidden="true"></i>
    <span class="marca entrada__marca" aria-hidden="true">benevo</span>
    <div class="cena entrada__cena" aria-hidden="true" style="--em:3.12">
      <p class="palavra" data-palavra="sobra">${[..."sobra"].map((c, n) => `<span data-l style="--n:${n};width:${largura(c)}em"><i>${c}</i></span>`).join("")}</p>
      <div class="entrada__falas"></div>
      <div class="corda"><svg class="varal__fio" preserveAspectRatio="none"><path class="varal__sombra"/><path/></svg>
        ${VIAGENS.map((v) => `<div class="viagem">${v.pecas.map((img) => peca({ img, cat: "roupa" }, { varal: true, grande: true, adia: true })).join("")}</div>`).join("")}
      </div>
    </div>
    <div class="portas portas--entrada">
      ${PASSOS.map((p) => `<button class="porta" type="button" data-conta="${p.id}"><span class="porta__t">${p.papel}</span><span class="porta__s">${p.quem}</span></button>`).join("")}
    </div>
  </main>`;
}
export function ligaEntrada() {
  const el = $(".entrada"), palavra = $(".palavra", el), onda = $(".entrada__onda", el), falas = $(".entrada__falas", el), portas = $$(".porta", el), grupos = $$(".viagem", el), palco = $(".corda", el);
  let passo = 0, qual = Math.floor(Math.random() * VIAGENS.length), preso = false, base = PASSOS[0].cor, relogio = 0;
  const estreita = () => el.clientWidth < 760;
  const carrega = (n) => $$("img[data-src]", grupos[n % VIAGENS.length]).forEach((im) => { im.src = im.dataset.src; im.removeAttribute("data-src"); });
  // onde o grupo para em cada etapa, sem encostar nas bordas
  const v = viagem(palco, (p, larg) => { const folga = Math.max(0.5 - larg / 2 - 0.03, 0); return estreita() ? 0.5 + (p - 1) * Math.min(folga, 0.06) : 0.5 + (p - 1) * Math.min(folga, 0.27); });
  const fala = () => {
    const velha = $(".is-on", falas), p = document.createElement("p");
    velha?.classList.remove("is-on"); if (velha) setTimeout(() => velha.remove(), calmo ? 0 : 500);
    p.innerHTML = VIAGENS[qual].fala[passo]; p.dataset.p = passo; falas.append(p); void p.offsetWidth; p.classList.add("is-on");
  };
  const banha = (cor) => {
    if (cor === base) return;
    const [x, y] = v.centro(qual), r = Math.hypot(Math.max(x, el.clientWidth - x), el.clientHeight - y) + 40;
    el.style.background = base; onda.style.background = cor; base = cor;
    onda.getAnimations().forEach((a) => a.cancel());
    if (!calmo) onda.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${r}px at ${x}px ${y}px)` }], { duration: 1150, easing: "cubic-bezier(.3,.1,.2,1)" });
  };
  const vai = (n, seco) => {
    passo = n; el.dataset.passo = n;
    v.vai(qual, n, seco); banha(PASSOS[n].cor); trocaPalavra(palavra, PASSOS[n].palavra, largura); fala();
    portas.forEach((p, k) => p.classList.toggle("is-on", k === n));
  };
  const troca = () => { v.vai(qual, 5); qual = (qual + 1) % VIAGENS.length; v.guarda(qual); carrega(qual); carrega(qual + 1); };
  const proximo = () => { if (document.hidden) return; if (preso) { troca(); v.vai(qual, passo); fala(); return; } if (passo < 2) return vai(passo + 1); troca(); vai(0); };
  const marca = () => { clearInterval(relogio); if (!calmo) relogio = setInterval(() => (el.isConnected ? proximo() : clearInterval(relogio)), 3600); };
  fonte.then(() => { const w = PASSOS[passo].palavra; $$("[data-l]", palavra).forEach((s, i) => { s.style.width = largura(w[i]) + "em"; }); });
  carrega(qual); carrega(qual + 1); if (calmo) vai(0, true); else setTimeout(() => el.isConnected && vai(0), 120);
  marca(); cena($(".entrada__cena", el));
  portas.forEach((p, k) => {
    const segura = () => { preso = true; if (k !== passo) vai(k); marca(); };
    p.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && segura());
    p.addEventListener("pointerleave", () => { preso = false; });
    p.addEventListener("focus", () => p.matches(":focus-visible") && segura());
    p.addEventListener("blur", () => { preso = false; });
    p.addEventListener("click", () => {
      const espera = calmo ? 0 : k === passo ? 80 : 700;
      clearInterval(relogio); if (k !== passo) vai(k);
      p.setAttribute("aria-busy", "true");
      setTimeout(() => { state.session = p.dataset.conta; state.editProfile = false; location.hash = "#/" + p.dataset.conta; }, espera);
    });
  });
}
