/* Site da Dominari. Agenda pelo Contrato de Módulo v1: com o módulo disponível, serviços e preços vêm dele; sem ele, valem os do config. */
(function () {
  "use strict";
  var C = window.SITE, agenda = false, pronta, servicos, mapa, escolha = ["corte"], recusada = null;
  function $(s) { return document.querySelector(s); }
  function $$(s) { return [].slice.call(document.querySelectorAll(s)); }
  function el(tag, attrs) { var n = document.createElement(tag); Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); }); [].slice.call(arguments, 2).forEach(function (c) { n.append(c); }); return n; }
  function li(x) { return el("li", null, x); }
  function reais(v) { return "R$ " + Number(v).toFixed(2).replace(".", ",").replace(",00", ""); }
  function preco(s) { return s.preco != null ? reais(s.preco) : C.aPartir[s.codigo] ? "a partir de " + reais(C.aPartir[s.codigo]) : "sob consulta"; }
  function tempo(m) { var h = Math.floor(m / 60), r = m % 60; return (h ? h + " h" : "") + (h && r ? " " : "") + (r ? r + " min" : ""); }
  function simples(t) { return t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function juntar(l) { return l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1]; }
  function maiuscula(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  /* ---------- Agendar ---------- */
  function agendar(codigos, botao) {
    botao.setAttribute("aria-busy", "true");
    pronta.then(function () {
      botao.removeAttribute("aria-busy"); botao.focus({ preventScroll: true });
      if (agenda) return window.PIVAAgenda.abrir({ servicos: codigos });
      var nomes = servicos.filter(function (s) { return codigos.indexOf(s.codigo) > -1; }).map(function (s) { return s.nome; }).join(", ");
      if (C.whatsapp) { location.href = "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent("Olá! Quero pedir um horário" + (nomes ? " para " + nomes : "") + ". #SITE"); return; }
      $("[data-aviso]").textContent = "A agenda está fora do ar agora. Tente de novo em alguns minutos."; $("[data-aviso]").scrollIntoView({ block: "center" });
    });
  }

  /* ---------- Escolha por partes ----------
     Cada serviço da tabela é um conjunto de partes (corte + barba...). A pessoa toca nas partes e o site acha o serviço
     que já existe com exatamente elas. O preço é sempre o desse serviço: nada é somado. */
  function partes(s) {
    var resto = "-" + s.codigo + "-", achadas = [];
    C.partes.forEach(function (p) { p.achar.forEach(function (a) { if (achadas.indexOf(p.id) < 0 && resto.indexOf("-" + a + "-") > -1) { resto = resto.replace("-" + a + "-", "-"); achadas.push(p.id); } }); });
    return /^[-e]*$/.test(resto) ? achadas : []; // serviço novo, com parte desconhecida: fica só na tabela
  }
  function parte(id) { return C.partes.find(function (p) { return p.id === id; }); }
  function nomes(ids) { return ids.map(function (i) { return parte(i).nome; }); }
  function com(ids) { return mapa.filter(function (m) { return m.p.length && ids.every(function (i) { return m.p.indexOf(i) > -1; }); }).sort(function (a, b) { return a.p.length - b.p.length; }); }
  function palavras() {
    $("[data-palavras]").replaceChildren.apply($("[data-palavras]"), C.partes.filter(function (p) { return com([p.id]).length; }).map(function (p) {
      var b = el("button", { type: "button", class: "palavra", "data-parte": p.id }, maiuscula(p.nome)); b.addEventListener("click", function () { tocar(p.id); }); return b;
    }));
  }
  function tocar(id) {
    recusada = null;
    if (escolha.indexOf(id) > -1) escolha = escolha.filter(function (x) { return x !== id; });
    else if (com(escolha.concat(id)).length) escolha = escolha.concat(id);
    else recusada = id;
    if (!recusada) window.Poste.impulso();
    pedido();
  }
  function pedido() {
    if (!com(escolha).length) escolha = [];
    var ordem = C.partes.map(function (p) { return p.id; }).filter(function (i) { return escolha.indexOf(i) > -1; }), melhor = ordem.length && com(ordem)[0];
    var frase = ordem.length ? "Hoje vou de " + juntar(nomes(ordem)) + "." : "Hoje vou de quê?", t, nota, rotulo, fazer;
    if ($("[data-frase]").textContent !== frase) $("[data-frase]").textContent = frase;
    $$(".palavra").forEach(function (b) { var id = b.dataset.parte, sim = escolha.indexOf(id) > -1; b.setAttribute("aria-pressed", sim); b.classList.toggle("fora", !sim && !com(escolha.concat(id)).length); });
    if (recusada) {
      var r = recusada; t = maiuscula(parte(r).nome) + " não entra nesse combo"; nota = "A tabela não tem essa combinação."; rotulo = "Trocar"; fazer = function () { escolha = []; tocar(r); };
    } else if (!ordem.length) {
      t = "Toque no que quer fazer"; nota = "ou vá direto à agenda"; rotulo = "Agendar horário"; fazer = function () { agendar([], this); };
    } else if (melhor.p.length === ordem.length) {
      t = melhor.s.nome; nota = preco(melhor.s) + ", " + tempo(melhor.s.duracao_min); rotulo = "Ver horários"; fazer = function () { agendar([melhor.s.codigo], this); };
    } else {
      var faltam = juntar(nomes(melhor.p.filter(function (i) { return ordem.indexOf(i) < 0; })));
      t = maiuscula(juntar(nomes(ordem))) + " só em combo"; nota = "Com " + faltam + ": " + preco(melhor.s); rotulo = "Incluir " + faltam; fazer = function () { escolha = melhor.p.slice(); window.Poste.impulso(); pedido(); };
    }
    $("[data-pedido-nome]").textContent = t; $("[data-pedido-nota]").textContent = nota; $("[data-pedido-botao]").textContent = rotulo; $("[data-pedido-botao]").onclick = fazer;
  }

  /* ---------- Tabela completa ---------- */
  function grupo(m) {
    if (!m.p.length) return m.s.categoria || "Outros";
    if (m.p.length === 1) return parte(m.p[0]).grupo;
    var corte = m.p.indexOf("corte") > -1, barba = m.p.indexOf("barba") > -1;
    return corte && barba ? "Combos de corte e barba" : corte ? "Combos de corte" : "Outros combos";
  }
  function lista() {
    var q = simples($("#busca").value.trim()), achados = mapa.filter(function (m) { return simples(m.s.nome).indexOf(q) > -1; }), grupos = C.grupos.slice();
    achados.forEach(function (m) { if (grupos.indexOf(grupo(m)) < 0) grupos.push(grupo(m)); });
    grupos = grupos.filter(function (g) { return achados.some(function (m) { return grupo(m) === g; }); });
    $("[data-lista]").replaceChildren.apply($("[data-lista]"), grupos.length ? grupos.map(function (g) {
      var d = el("details", null, el("summary", null, g), el.apply(null, ["ul", null].concat(achados.filter(function (m) { return grupo(m) === g; }).map(function (m) {
        var b = el("button", { type: "button", class: "servico", "data-codigo": m.s.codigo }, el("span", null, m.s.nome), el("small", null, tempo(m.s.duracao_min)), el("b", null, preco(m.s))); b.addEventListener("click", function () { agendar([m.s.codigo], b); }); return li(b);
      })))); d.open = !!q; return d;
    }) : [el("p", null, "Nenhum serviço com esse nome. Tente outra palavra.")]);
  }
  function resumo(l) { return JSON.stringify((l || []).map(function (s) { return [s.codigo, s.nome, s.preco, s.duracao_min]; }).sort()); }
  function mostrar(novos) {
    var igual = resumo(novos) === resumo(servicos); servicos = novos; if (igual) return; // nada mudou: não mexe no que a pessoa já está usando
    mapa = servicos.map(function (s) { return { s: s, p: partes(s) }; }); palavras(); pedido(); lista();
  }
  function carregar(m) { // resolve disponivel só se o módulo respondeu em até 8 s
    return new Promise(function (ok) {
      var css = el("link", { rel: "stylesheet", href: m.base + "/piva-agenda.css" }), js = el("script", { src: m.base + "/piva-agenda.js" }); setTimeout(function () { ok({}); }, 8000);
      js.onerror = function () { ok({}); };
      js.onload = function () { window.PIVAAgenda.iniciar({ empresa: m.empresa }).then(ok, function () { ok({}); }); };
      document.head.prepend(css); document.head.append(js);
    });
  }

  $("[data-equipe]").append.apply($("[data-equipe]"), C.equipe.map(function (n) { var p = n.split(" "); return el("li", null, el("span", null, p[0]), " ", el("span", null, p.slice(1).join(" "))); }));
  $("[data-endereco]").append(el("strong", null, C.endereco.split("\n")[0]), C.endereco.split("\n").slice(1).join("\n")); $("[data-mapa]").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Dominari Barber Club, " + C.endereco.replace(/\n/g, ", ")); $("[data-instagram]").href = C.instagram;
  C.info.forEach(function (i) { $("[data-info]").append(el("div", null, el("dt", null, i[0]), el("dd", null, i[1]))); });
  $("#busca").addEventListener("input", lista); $$("[data-agendar]").forEach(function (b) { b.addEventListener("click", function () { agendar([], b); }); });
  var girando = true; $("[data-pausa]").addEventListener("click", function () { girando = !girando; window.Poste.girar(girando); this.textContent = girando ? "Parar o poste" : "Girar o poste"; });
  mostrar(C.servicos);
  pronta = C.modulos.agenda.ativo ? carregar(C.modulos.agenda).then(function (r) { agenda = r.disponivel === true; if (agenda) mostrar(r.servicos); document.body.dataset.agenda = agenda ? "sim" : "nao"; }) : Promise.resolve();
})();
