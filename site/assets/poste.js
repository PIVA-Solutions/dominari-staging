/* Abertura: o logo oficial em 4 camadas (emblema, coroa, nome e lema) numa sala com luz, pó dourado e grão.
   As camadas entram em sequência (tema.css), seguem o ponteiro em profundidades diferentes e se desfazem com a rolagem.
   O poste 3D (mais abaixo) nasce invisível em cima do poste do D (.marca-poste) e sai dele quando a página desce. */
(function () {
  "use strict";
  var raiz = document.documentElement, ab = document.querySelector(".abertura"), h1 = ab && ab.querySelector("h1");
  if (!h1) return;
  var calmo = matchMedia("(prefers-reduced-motion: reduce)"), ponteiro = matchMedia("(hover: hover) and (pointer: fine)");
  function el(tag, classe, pai) { var n = document.createElement(tag); n.className = classe; n.setAttribute("aria-hidden", "true"); if (pai) pai.append(n); return n; }
  var marca = el("div", "marca"), caixa;
  el("div", "marca-luz", marca); caixa = el("div", "marca-caixa", marca); el("span", "marca-orbita", caixa);
  var imgs = ["emblema", "coroa", "nome", "lema"].map(function (n) { var i = el("img", "m-" + n, caixa); i.alt = ""; i.decoding = "async"; i.src = "assets/abertura-" + n + ".webp"; return i; });
  el("span", "marca-faisca", caixa); el("span", "marca-brilho", caixa); el("span", "marca-foco", caixa); el("span", "marca-poste", caixa);
  var po = el("canvas", "marca-po"); ab.prepend(po); h1.before(marca); raiz.dataset.abertura = "logo";
  var pronta = false; function abrir() { if (!pronta) { pronta = true; ab.classList.add("pronta"); acordar(); } }
  Promise.all(imgs.map(function (i) { return i.decode().catch(function () {}); })).then(abrir); setTimeout(abrir, 3500);

  // Pó dourado: pontos finos subindo e algumas bolhas desfocadas, desenhados de um sprite só
  var g = po.getContext("2d"), parts = [], W = 0, H = 0, sprites = {};
  function sprite(cor) { var c = document.createElement("canvas"), x = c.getContext("2d"), d = x.createRadialGradient(32, 32, 0, 32, 32, 32); c.width = c.height = 64;
    d.addColorStop(0, "rgba(" + cor + ",1)"); d.addColorStop(.25, "rgba(" + cor + ",.55)"); d.addColorStop(1, "rgba(" + cor + ",0)"); x.fillStyle = d; x.fillRect(0, 0, 64, 64); return c; }
  sprites.ouro = sprite("236,208,143"); sprites.luz = sprite("239,244,247");
  function particula(emQualquerAltura) { var grande = Math.random() < .12;
    return { x: Math.random() * W, y: emQualquerAltura ? Math.random() * H : H + 30, r: grande ? 10 + Math.random() * 22 : 2 + Math.random() * 5, v: 5 + Math.random() * 16, f: Math.random() * 6.3,
      a: grande ? .05 + Math.random() * .08 : .25 + Math.random() * .6, z: .35 + Math.random() * .9, s: Math.random() < .8 ? sprites.ouro : sprites.luz }; }
  function medirPo() { var d = Math.min(devicePixelRatio || 1, 2); W = ab.clientWidth; H = ab.clientHeight; po.width = Math.round(W * d); po.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0);
    var n = Math.round(Math.min(90, W * H / 15000)); parts = []; for (var i = 0; i < n; i++) parts.push(particula(true)); desenharPo(0, 0); }
  function desenharPo(dt, t) {
    g.clearRect(0, 0, W, H); g.globalCompositeOperation = "lighter";
    parts.forEach(function (p, i) {
      p.y -= p.v * p.z * dt; p.x += Math.sin(t * .4 + p.f) * 7 * dt; if (p.y < -40) parts[i] = p = particula(false);
      g.globalAlpha = p.a * (.55 + .45 * Math.sin(t * 1.7 + p.f * 3)) * (1 - sai);
      g.drawImage(p.s, p.x + cur[0] * 18 * p.z - p.r, p.y + cur[1] * 12 * p.z - p.r, p.r * 2, p.r * 2);
    });
    g.globalAlpha = 1;
  }

  // Ponteiro (ou um passeio lento da luz, no toque), rolagem e o laço de quadros
  var alvo = [0, 0], cur = [0, 0], foco = [50, 40], sai = 0, visivel = true, quadro = 0, antes = 0;
  function pode() { return pronta && visivel && !document.hidden && !calmo.matches && !raiz.dataset.parado; }
  function acordar() { if (!quadro && pode()) quadro = requestAnimationFrame(passo); }
  function passo(agora) {
    quadro = 0; var dt = antes ? Math.min(.05, (agora - antes) / 1000) : .016, t = agora / 1000, k = 1 - Math.exp(-dt * 4); antes = agora;
    if (!ponteiro.matches) { alvo = [Math.sin(t * .31) * .5, Math.sin(t * .23) * .35]; foco = [50 + Math.sin(t * .5) * 34, 42 + Math.sin(t * .37) * 26]; }
    cur = cur.map(function (x, i) { return x + (alvo[i] - x) * k; });
    marca.style.setProperty("--mx", cur[0].toFixed(3)); marca.style.setProperty("--my", cur[1].toFixed(3));
    marca.style.setProperty("--fx", foco[0].toFixed(1) + "%"); marca.style.setProperty("--fy", foco[1].toFixed(1) + "%");
    desenharPo(dt, t);
    if (pode()) quadro = requestAnimationFrame(passo); else antes = 0;
  }
  addEventListener("pointermove", function (e) {
    if (!ponteiro.matches) return; var r = caixa.getBoundingClientRect();
    alvo = [(e.clientX / innerWidth - .5) * 2, (e.clientY / innerHeight - .5) * 2]; foco = [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100];
  }, { passive: true });
  function rolar() { var s = calmo.matches ? 0 : Math.min(1, Math.max(0, scrollY / (innerHeight * .75))); if (s !== sai) { sai = s; ab.style.setProperty("--sai", s.toFixed(3)); } }
  addEventListener("scroll", rolar, { passive: true }); rolar();
  new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; acordar(); }).observe(ab);
  new ResizeObserver(medirPo).observe(ab);
  document.addEventListener("visibilitychange", acordar); document.addEventListener("dominari:pausa", acordar); calmo.addEventListener("change", function () { rolar(); acordar(); });
})();

/* O poste de barbeiro do logo, em 3D (WebGL2 puro, sem bibliotecas).
   É um objeto só, fixo na tela: cada seção tem em POSES onde ele fica ("x y inclinação profundidade escala brilho")
   e a rolagem leva de uma pose à outra. A segunda pose vale para telas em pé.
   Com um [data-ancora] na seção, x e y contam a partir dele: "ponta" encosta a bola de baixo nele, "meio" centraliza o poste, "lado" usa só o x. */
(function () {
  "use strict";
  // Na abertura o poste fica invisível (brilho 0) em cima do poste do D do logo e, com a rolagem, sai dele.
  // A escala da abertura é calculada em medir(), pela altura de .marca-poste (data-altura).
  var POSES = { abertura: ["0 0 0 0 .3 0", "0 0 0 0 .3 0"], servicos: ["0 0 7 -12 1.3 1", "0 0 0 0 1.12 1"], profissionais: ["0 0 0 -9 1.02 1", "0 0 0 -9 .44 1"], local: ["0 0 -7 -12 .86 1", "0 0 76 12 .4 1"] };
  function novo(tag, classe, ancora) { var n = document.createElement(tag); n.className = classe; if (ancora) n.dataset.ancora = ancora; return n; }
  function q(s) { return document.querySelector(s); }
  Object.keys(POSES).forEach(function (k) { var s = q('[data-secao="' + k + '"]'); s.dataset.poste = POSES[k][0]; s.dataset.posteM = POSES[k][1]; });
  if (q(".marca-poste")) { q(".marca-poste").dataset.ancora = "meio"; q(".marca-poste").dataset.altura = "sim"; } else q(".letreiro b").dataset.ancora = "ponta"; q(".profissionais ul").dataset.ancora = "meio"; q(".servicos").prepend(novo("div", "servicos-poste", "lado")); q(".local").prepend(novo("div", "local-poste", "meio"));
  var tela = novo("canvas", "tela"), pausa = novo("button", "pausa"); tela.setAttribute("aria-hidden", "true"); q(".topo").before(tela);
  var calmo = matchMedia("(prefers-reduced-motion: reduce)"), raiz = document.documentElement;
  // Um botão só para todo o movimento da página: o poste e a abertura
  pausa.type = "button"; pausa.textContent = "Pausar animação"; q(".abertura .acoes").after(pausa);
  pausa.addEventListener("click", function () {
    var parar = !raiz.dataset.parado; if (parar) raiz.dataset.parado = "sim"; else delete raiz.dataset.parado;
    pausa.textContent = parar ? "Retomar animação" : "Pausar animação"; document.dispatchEvent(new Event("dominari:pausa"));
  });
  var gl = tela.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) { raiz.dataset.poste3d = "nao"; return; }

  var VERT = `#version 300 es
  in vec4 a; in vec3 n; uniform mat3 R; uniform vec3 T; uniform float E, asp; out vec3 P, N; out vec2 O; out float vidro;
  void main() {
    float s = sin(a.y), c = cos(a.y); vec3 p = vec3(a.x * s, a.z, a.x * c), m = vec3(n.x * s, n.y, n.x * c);
    P = R * p * E + T; N = R * m; O = vec2(a.y, a.z); vidro = a.w;
    float w = 16. - P.z; gl_Position = vec4(P.x * 3.2 / asp, P.y * 3.2, -P.z * .05 * w, w);
  }`;
  var FRAG = `#version 300 es
  precision highp float; in vec3 P, N; in vec2 O; in float vidro; uniform float giro, luz, alfa; uniform vec2 olho; out vec4 cor;
  float barra(float a, float c, float l) { float d = abs(mod(a - c + 3.14159, 6.28318) - 3.14159); return smoothstep(l, l * .35, d); }
  // A sala: escura, com as fitas de LED verticais dos espelhos
  vec3 sala(vec3 d) {
    float a = atan(d.x, d.z) + olho.x, v = smoothstep(1., .35, abs(d.y + olho.y));
    float led = barra(a, -1.15, .1) + barra(a, -.8, .05) + barra(a, 1.0, .16) + barra(a, 2.5, .1) + barra(a, -2.3, .14);
    float halo = barra(a, -1., .95) * .16 + barra(a, 1.05, .9) * .2;
    return vec3(.93, .97, 1.) * (led * 2.1 + halo) * v + vec3(.16, .13, .1) * smoothstep(-.4, 1., d.y) + vec3(.9, .95, 1.) * smoothstep(.72, .95, d.y) * .55;
  }
  float faixa(float p, float de, float ate, float w) { float m = (de + ate) * .5, h = (ate - de) * .5, d = abs(fract(p - m + .5) - .5); return smoothstep(h + w, h - w, d); }
  void main() {
    vec3 n = normalize(N), v = normalize(vec3(0., 0., 16.) - P), r = reflect(-v, n); float nv = max(dot(n, v), 0.), f = pow(1. - nv, 5.); vec3 c, s = sala(r);
    if (vidro > .5) {
      float p = O.x / 6.28318 * 2. + O.y * .6 - giro, w = fwidth(p) * .8 + .001;
      vec3 t = vec3(.012) + vec3(.66, .365, .095) * faixa(p, .0, .3, w) + vec3(.84, .86, .87) * faixa(p, .5, .8, w);
      c = t * (.1 + 1.02 * pow(nv, 1.35)) + s * (.1 + .9 * f);
      c *= 1. - .6 * smoothstep(2.95, 3.3, abs(O.y));
    } else c = s * mix(vec3(1., .62, .235), vec3(1., .9, .72), f) * 1.05 + vec3(.13, .075, .022) * (.35 + nv);
    c *= smoothstep(0., .22, nv) * .8 + .2; // borda macia, sem serrilhado
    c *= luz; c = c * (1. + c * .12) / (1. + c * .55); c = pow(c, vec3(1. / 2.2));
    cor = vec4(c, 1.) * alfa;
  }`;
  function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); return x; }

  // Perfil torneado, do meio para cima: [raio, altura]. Cada trecho tem normais próprias, para as quinas ficarem vivas.
  var trechos = [{ vidro: 1, p: [[.8, 0], [.8, 3.3]] }], cupula = [], bola = [], i, t;
  function reto() { trechos.push({ p: [].slice.call(arguments) }); }
  function toro(r, y, g) { var p = []; for (var i = 0; i <= 10; i++) { var t = -Math.PI / 2 + Math.PI * i / 10; p.push([r + g * Math.cos(t), y + g * Math.sin(t)]); } trechos.push({ p: p }); }
  reto([.8, 3.2], [.94, 3.2]); toro(.9, 3.28, .085); reto([.9, 3.36], [.9, 3.74]); reto([.9, 3.74], [.98, 3.74]); toro(.96, 3.82, .08);
  for (i = 0; i <= 10; i++) { t = i / 10 * Math.PI / 2; cupula.push([.28 + .64 * Math.cos(t), 3.9 + .42 * Math.sin(t)]); }
  trechos.push({ p: cupula }); toro(.27, 4.38, .07);
  for (i = 0; i <= 22; i++) { t = -1.15 + (Math.PI / 2 + 1.15) * i / 22; bola.push([Math.max(.36 * Math.cos(t), .0001), 4.76 + .36 * Math.sin(t)]); }
  trechos.push({ p: bola });

  var dados = [], idx = [], LADOS = 72;
  [1, -1].forEach(function (lado) {
    trechos.forEach(function (q) {
      var pts = q.p, base = dados.length / 7;
      pts.forEach(function (p, i) {
        var a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, pts.length - 1)], x = b[1] - a[1], y = a[0] - b[0], h = Math.hypot(x, y) || 1;
        for (var k = 0; k <= LADOS; k++) dados.push(p[0], k / LADOS * Math.PI * 2, p[1] * lado, q.vidro ? 1 : 0, x / h, y / h * lado, 0);
      });
      for (var i = 0; i < pts.length - 1; i++) for (var k = 0; k < LADOS; k++) { var a = base + i * (LADOS + 1) + k, b = a + LADOS + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    });
  });

  var u = {}, quadro = 0;
  function preparar() {
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(pr, 0, "a"); gl.bindAttribLocation(pr, 1, "n"); gl.linkProgram(pr); gl.useProgram(pr);
    ["R", "T", "E", "asp", "giro", "luz", "alfa", "olho"].forEach(function (n) { u[n] = gl.getUniformLocation(pr, n); });
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dados), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16);
    gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
  }

  var secoes = [].slice.call(document.querySelectorAll("[data-poste]")), poses = [], alvo, pose = null, larg, alt;
  var giro = 0, vel = 0, luz = 0, olho = [0, 0], mira = [0, 0], rolagem = scrollY, ligado = true, antes = 0;
  function medir() {
    larg = tela.clientWidth; alt = tela.clientHeight; var d = Math.max(1.5, Math.min(devicePixelRatio || 1, 2)), w = Math.round(larg * d), h = Math.round(alt * d);
    if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; gl.viewport(0, 0, w, h); }
    poses = secoes.map(function (s) {
      // a pose vale enquanto a seção ocupa a tela; a passagem acontece entre uma e outra
      var r = s.getBoundingClientRect(), topo = r.top + scrollY - alt * .12, v = (larg / alt < .8 && s.dataset.posteM || s.dataset.poste).split(" ").map(Number), an = s.querySelector("[data-ancora]");
      if (an && an.dataset.altura) v[4] = an.getBoundingClientRect().height / (1.024 * alt); // o poste mede 10,24 unidades de ponta a ponta
      return { ancora: an, de: topo, ate: Math.max(topo, topo + r.height - alt * .76), v: v };
    });
    poses[0].de = -1e4; poses[0].ate = alt * .04; acordar();
  }
  function girada(v, y) { // para onde vai o ponto (0, y, 0) do poste depois de inclinado
    var a = v[2] * Math.PI / 180, b = v[3] * Math.PI / 180; y *= v[4]; return [-Math.sin(a) * Math.cos(b) * y, Math.cos(a) * Math.cos(b) * y, Math.sin(b) * y];
  }
  function ver(p) { // pose da seção agora, já contando a âncora
    var v = p.v.slice(); if (!p.ancora) return v;
    var r = p.ancora.getBoundingClientRect(), x = (r.left + r.width / 2) / larg * 2 - 1, y = 1 - (r.top + r.height / 2) / alt * 2, q = girada(v, p.ancora.dataset.ancora === "ponta" ? -4.76 : 0), f = (16 - q[2]) / 16;
    if (p.ancora.dataset.ancora === "lado") y = q[1] = 0;
    v[0] += x * f - q[0] / (5 * larg / alt); v[1] += y * f - q[1] / 5; return v;
  }
  function mirar() {
    var y = scrollY, i = 0; if (calmo.matches) { alvo = ver(poses[0]); return; }
    while (i < poses.length - 1 && y > poses[i + 1].de) i++;
    var a = poses[i], b = poses[i + 1]; if (!b || y <= a.ate) { alvo = ver(a); return; }
    var t = Math.min(1, (y - a.ate) / Math.max(1, b.de - a.ate)); t = t * t * (3 - 2 * t);
    // saindo da abertura: o poste acende primeiro em cima do poste do D e só depois sai voando
    var tp = i === 0 ? t * t * t : t, tb = i === 0 ? Math.min(1, t * 4) : t;
    b = ver(b); alvo = ver(a).map(function (x, k) { return x + (b[k] - x) * (k === 5 ? tb : tp); });
  }
  function desenhar(agora) {
    quadro = 0; var dt = antes ? Math.min(.05, (agora - antes) / 1000) : .016; antes = agora; mirar();
    if (!pose) { pose = alvo.slice(); if (!calmo.matches && scrollY < alt * .3) { pose[1] += 1.5; pose[2] += 40; vel = 2.6; } else luz = 1; }
    var k = calmo.matches ? 1 : 1 - Math.exp(-dt * 5.5), resto = 0;
    pose = pose.map(function (x, i) { var d = alvo[i] - x; resto = Math.max(resto, Math.abs(d) / (i === 2 || i === 3 ? 40 : 1)); return x + d * k; });
    olho = olho.map(function (x, i) { var d = mira[i] - x; resto = Math.max(resto, Math.abs(d)); return x + d * k * .6; });
    var andou = scrollY - rolagem; rolagem = scrollY; if (!calmo.matches) giro += andou / alt * .9;
    var sozinho = ligado && !calmo.matches && scrollY < alt * .8 && pose[5] > .02; // invisível, não gasta quadro
    vel += ((sozinho ? .16 : 0) - vel) * (1 - Math.exp(-dt * 1.7)); giro += vel * dt; luz += (1 - luz) * (1 - Math.exp(-dt * 2.4));

    var a = pose[2] * Math.PI / 180, b = pose[3] * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix3fv(u.R, false, [ca, sa, 0, -sa * cb, ca * cb, sb, sa * sb, -ca * sb, cb]);
    gl.uniform3f(u.T, pose[0] * 5 * larg / alt, pose[1] * 5, 0); gl.uniform1f(u.E, pose[4]); gl.uniform1f(u.asp, larg / alt);
    gl.uniform1f(u.giro, giro % 1); gl.uniform1f(u.luz, luz); gl.uniform1f(u.alfa, pose[5]); gl.uniform2f(u.olho, olho[0], olho[1]);
    if (pose[5] > .003) gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    if (sozinho || resto > .0008 || Math.abs(vel) > .004 || luz < .995) acordar(); else antes = 0;
  }
  function acordar() { if (!quadro && !document.hidden && !gl.isContextLost()) quadro = requestAnimationFrame(desenhar); }

  preparar(); medir(); raiz.dataset.poste3d = "sim";
  addEventListener("scroll", acordar, { passive: true }); addEventListener("resize", medir);
  new ResizeObserver(medir).observe(document.body); document.addEventListener("visibilitychange", acordar);
  if (matchMedia("(hover: hover)").matches) addEventListener("pointermove", function (e) { if (calmo.matches) return; mira = [(e.clientX / larg - .5) * .9, (e.clientY / alt - .5) * .35]; acordar(); }, { passive: true });
  tela.addEventListener("webglcontextlost", function (e) { e.preventDefault(); });
  tela.addEventListener("webglcontextrestored", function () { preparar(); gl.viewport(0, 0, tela.width, tela.height); acordar(); });
  document.addEventListener("piva-site:escolha", function () { if (!calmo.matches) { vel += 1.1; acordar(); } });
  document.addEventListener("dominari:pausa", function () { ligado = !raiz.dataset.parado; if (!ligado) vel = 0; acordar(); });
})();
