/* Site da Dominari. Agenda pelo Contrato de Módulo v1: com o módulo disponível, serviços e preços vêm dele; sem ele, valem os do config. */
(function () {
  "use strict";
  var C = window.SITE, $ = function (s) { return document.querySelector(s); }, agenda = false, servicos = C.servicos;
  function el(tag, attrs) { var n = document.createElement(tag); Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); }); [].slice.call(arguments, 2).forEach(function (c) { n.append(c); }); return n; }
  function li(x) { return el("li", null, x); }
  function reais(v) { return v == null ? "sob consulta" : "R$ " + Number(v).toFixed(2).replace(".", ",").replace(",00", ""); }
  function tempo(m) { var h = Math.floor(m / 60), r = m % 60; return (h ? h + " h" : "") + (h && r ? " " : "") + (r ? r + " min" : ""); }
  function simples(t) { return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function agendar(codigos) {
    if (agenda) return window.PIVAAgenda.abrir({ servicos: codigos });
    var nomes = servicos.filter(function (s) { return codigos.indexOf(s.codigo) > -1; }).map(function (s) { return s.nome; }).join(", ");
    if (C.whatsapp) return window.open("https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent("Olá! Quero marcar um horário" + (nomes ? ": " + nomes : "") + "."), "_blank", "noopener");
    $("[data-aviso]").textContent = "A agenda está fora do ar agora. Tente de novo em alguns minutos."; $("[data-aviso]").scrollIntoView({ block: "center" });
  }
  function atalhos() {
    $("[data-atalhos]").replaceChildren.apply($("[data-atalhos]"), C.atalhos.map(function (c) { return servicos.find(function (s) { return s.codigo === c; }); }).filter(Boolean).map(function (s) {
      var b = el("button", { type: "button" }, el("b", null, s.nome), el("span", null, reais(s.preco))); b.addEventListener("click", function () { agendar([s.codigo]); }); return li(b);
    }));
  }
  function lista() {
    var q = simples($("#busca").value.trim()), achados = servicos.filter(function (s) { return simples(s.nome).indexOf(q) > -1; }), grupos = [];
    achados.forEach(function (s) { if (grupos.indexOf(s.categoria) < 0) grupos.push(s.categoria); });
    $("[data-lista]").replaceChildren.apply($("[data-lista]"), grupos.length ? grupos.map(function (g, i) {
      var d = el("details", null, el("summary", null, g), el.apply(null, ["ul", null].concat(achados.filter(function (s) { return s.categoria === g; }).map(function (s) {
        var b = el("button", { type: "button", class: "servico", "data-codigo": s.codigo }, el("span", null, s.nome), el("small", null, tempo(s.duracao_min)), el("b", null, reais(s.preco))); b.addEventListener("click", function () { agendar([s.codigo]); }); return li(b);
      })))); d.open = !!q; return d;
    }) : [el("p", null, "Nenhum serviço com esse nome. Tente outra palavra.")]);
  }
  function carregar(m) { // resolve true só se o módulo respondeu em até 8 s
    return new Promise(function (ok) {
      var css = el("link", { rel: "stylesheet", href: m.base + "/piva-agenda.css" }), js = el("script", { src: m.base + "/piva-agenda.js" }), t = setTimeout(function () { ok({}); }, 8000);
      js.onerror = function () { clearTimeout(t); ok({}); };
      js.onload = function () { window.PIVAAgenda.iniciar({ empresa: m.empresa }).then(function (r) { clearTimeout(t); ok(r); }, function () { ok({}); }); };
      document.head.prepend(css); document.head.append(js);
    });
  }
  function mostrar() { atalhos(); lista(); document.body.dataset.agenda = agenda ? "sim" : "nao"; }

  $("[data-equipe]").append.apply($("[data-equipe]"), C.equipe.map(li));
  $("[data-endereco]").textContent = C.endereco; $("[data-mapa]").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Dominari Barber Club, " + C.endereco.replace(/\n/g, ", ")); $("[data-instagram]").href = C.instagram;
  C.info.forEach(function (i) { $("[data-info]").append(el("div", null, el("dt", null, i[0]), el("dd", null, i[1]))); });
  $("#busca").addEventListener("input", lista); $("[data-agendar]").addEventListener("click", function () { agendar([]); });
  if (!C.modulos.agenda.ativo) return mostrar();
  carregar(C.modulos.agenda).then(function (r) { agenda = r.disponivel === true; if (agenda) servicos = r.servicos; mostrar(); });
})();
