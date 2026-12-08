/* Site da Dominari. Agenda pelo Contrato de Módulo v1: com o módulo disponível, serviços e preços vêm dele; sem ele, valem os do config. */
(function () {
  "use strict";
  var C = window.SITE, agenda = false, pronta, servicos, mapa, base, atual = null, saiu = [];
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

  /* ---------- Escolha em dois passos ----------
     1) corte, barba, os dois ou outro serviço; 2) o que incluir. Cada combinação é um serviço que já existe na tabela,
     com preço próprio: nada é somado. O preço ao lado de cada adicional é o total do pedido com ele. */
  var BASES = [{ id: "corte", nome: "Corte", p: ["corte"] }, { id: "barba", nome: "Barba", p: ["barba"] }, { id: "ambos", nome: "Corte e barba", p: ["corte", "barba"] }, { id: "outro", nome: "Outro serviço", p: [] }];
  function partes(s) {
    var resto = "-" + s.codigo + "-", achadas = [];
    C.partes.forEach(function (p) { p.achar.forEach(function (a) { if (achadas.indexOf(p.id) < 0 && resto.indexOf("-" + a + "-") > -1) { resto = resto.replace("-" + a + "-", "-"); achadas.push(p.id); } }); });
    return /^[-e]*$/.test(resto) ? achadas : []; // parte desconhecida: o serviço fica só na tabela
  }
  function parte(id) { return C.partes.find(function (p) { return p.id === id; }); }
  function tem(l, x) { return l.indexOf(x) > -1; }
  function da(b) { return mapa.filter(function (m) { return m.p.length && ["corte", "barba"].every(function (x) { return tem(m.p, x) === tem(b.p, x); }); }); }
  // O maior serviço da tabela que cabe no que foi pedido (e que tem o adicional "com", se houver)
  function achar(b, extras, com) {
    var pode = b.p.concat(extras, com || []);
    return da(b).filter(function (m) { return (!com || tem(m.p, com)) && m.p.every(function (x) { return tem(pode, x); }); }).sort(function (x, y) { return y.p.length - x.p.length; })[0];
  }
  function extrasDe(m) { return m.p.filter(function (x) { return x !== "corte" && x !== "barba"; }); }
  function opcao(tipo, grupo, marcada, nome, valor, mudar) {
    var i = el("input", { type: tipo, name: grupo }), l = el("label", { class: "opcao" }, i, el("span", null, nome), el("b", null, valor)); i.checked = marcada; i.addEventListener("change", mudar); return l;
  }
  function bases() {
    $("[data-bases]").replaceChildren.apply($("[data-bases]"), BASES.filter(function (b) { return b.p.length ? achar(b, []) : da(b).length; }).map(function (b) {
      var precos = da(b).map(function (m) { return m.s.preco; }).filter(function (v) { return v != null; });
      return opcao("radio", "base", b === base, b.nome, b.p.length ? preco(achar(b, []).s) : precos.length ? "desde " + reais(Math.min.apply(null, precos)) : "", function () { base = b; atual = b.p.length ? achar(b, []) : null; saiu = []; window.Poste.impulso(); adicionais(); pedido(); });
    }));
  }
  function adicionais() {
    var caixa = $("[data-extras]"), linhas;
    $("[data-extras-titulo]").textContent = base.p.length ? "Quer incluir algo?" : "Qual serviço?";
    $("[data-extras-nota]").textContent = base.p.length ? "O valor ao lado é o total, já com " + base.nome.toLowerCase() + "." : "";
    if (!base.p.length) linhas = da(base).map(function (m) { return opcao("radio", "extra", m === atual, m.s.nome, preco(m.s), function () { atual = m; window.Poste.impulso(); pedido(); }); });
    else {
      var agora = extrasDe(atual);
      linhas = C.partes.filter(function (p) { return !tem(base.p, p.id) && da(base).some(function (m) { return tem(m.p, p.id); }); }).map(function (p) {
        var marcada = tem(agora, p.id), novo = marcada ? achar(base, agora.filter(function (x) { return x !== p.id; })) : achar(base, agora, p.id);
        if (!novo) return null;
        var l = opcao("checkbox", p.id, marcada, maiuscula(p.nome), preco(marcada ? atual.s : novo.s), function () {
          saiu = marcada ? [] : agora.filter(function (x) { return !tem(novo.p, x); }); atual = novo; window.Poste.impulso(); adicionais(); pedido(); caixa.querySelector("[name='" + p.id + "']").focus({ preventScroll: true });
        }); return l;
      }).filter(Boolean);
    }
    caixa.replaceChildren.apply(caixa, linhas);
  }
  function pedido() {
    var b = $("[data-pedido-botao]"), s = atual && atual.s;
    $("[data-pedido-nome]").textContent = s ? s.nome : "Escolha o serviço";
    $("[data-pedido-nota]").textContent = s ? preco(s) + ", " + tempo(s.duracao_min) : "";
    $("[data-pedido-troca]").textContent = saiu.length ? "Sem " + juntar(saiu.map(function (x) { return parte(x).nome; })) + ": não há esse combo." : "";
    b.textContent = s ? "Ver horários" : "Abrir agenda"; b.onclick = function () { agendar(s ? [s.codigo] : [], b); };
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
    mapa = servicos.map(function (s) { return { s: s, p: partes(s) }; }); 
    base = BASES.find(function (b) { return b.p.length && achar(b, []); }) || BASES[3]; atual = base.p.length ? achar(base, []) : null; saiu = [];
    bases(); adicionais(); pedido(); lista();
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
