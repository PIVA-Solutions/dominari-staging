/* O poste de barbeiro do logo, em 3D (WebGL2 puro, sem bibliotecas).
   É um objeto só, fixo na tela: cada seção tem em POSES onde ele fica ("x y inclinação profundidade escala brilho")
   e a rolagem leva de uma pose à outra. A segunda pose vale para telas em pé.
   Com um [data-ancora] na seção, x e y contam a partir dele: "ponta" encosta a bola de baixo nele, "meio" centraliza o poste, "lado" usa só o x. */
(function () {
  "use strict";
  var POSES = { abertura: ["0 0 -13 20 .98 1", "0 0 -25 22 .84 1"], servicos: ["0 0 7 -12 1.3 1", "0 0 0 0 1.12 1"], profissionais: ["0 0 0 -9 1.02 1", "0 0 0 -9 .44 1"], local: ["0 0 -7 -12 .86 1", "0 0 76 12 .4 1"] };
  function novo(tag, classe, ancora) { var n = document.createElement(tag); n.className = classe; if (ancora) n.dataset.ancora = ancora; return n; }
  function q(s) { return document.querySelector(s); }
  Object.keys(POSES).forEach(function (k) { var s = q('[data-secao="' + k + '"]'); s.dataset.poste = POSES[k][0]; s.dataset.posteM = POSES[k][1]; });
  q(".letreiro b").dataset.ancora = "ponta"; q(".profissionais ul").dataset.ancora = "meio"; q(".servicos").prepend(novo("div", "servicos-poste", "lado")); q(".local").prepend(novo("div", "local-poste", "meio"));
  var tela = novo("canvas", "tela"), pausa = novo("button", "pausa"), girando = true; tela.setAttribute("aria-hidden", "true"); q(".topo").before(tela);
  pausa.type = "button"; pausa.textContent = "Parar o poste"; q(".abertura .acoes").after(pausa);
  var gl = tela.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
  var calmo = matchMedia("(prefers-reduced-motion: reduce)"), raiz = document.documentElement;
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
      var r = s.getBoundingClientRect(), topo = r.top + scrollY - alt * .12, v = (larg / alt < .8 && s.dataset.posteM || s.dataset.poste).split(" ").map(Number);
      return { ancora: s.querySelector("[data-ancora]"), de: topo, ate: Math.max(topo, topo + r.height - alt * .76), v: v };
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
    b = ver(b); alvo = ver(a).map(function (x, k) { return x + (b[k] - x) * t; });
  }
  function desenhar(agora) {
    quadro = 0; var dt = antes ? Math.min(.05, (agora - antes) / 1000) : .016; antes = agora; mirar();
    if (!pose) { pose = alvo.slice(); if (!calmo.matches && scrollY < alt * .3) { pose[1] += 1.5; pose[2] += 40; vel = 2.6; } else luz = 1; }
    var k = calmo.matches ? 1 : 1 - Math.exp(-dt * 5.5), resto = 0;
    pose = pose.map(function (x, i) { var d = alvo[i] - x; resto = Math.max(resto, Math.abs(d) / (i === 2 || i === 3 ? 40 : 1)); return x + d * k; });
    olho = olho.map(function (x, i) { var d = mira[i] - x; resto = Math.max(resto, Math.abs(d)); return x + d * k * .6; });
    var andou = scrollY - rolagem; rolagem = scrollY; if (!calmo.matches) giro += andou / alt * .9;
    var sozinho = ligado && !calmo.matches && scrollY < alt * .8;
    vel += ((sozinho ? .16 : 0) - vel) * (1 - Math.exp(-dt * 1.7)); giro += vel * dt; luz += (1 - luz) * (1 - Math.exp(-dt * 2.4));

    var a = pose[2] * Math.PI / 180, b = pose[3] * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix3fv(u.R, false, [ca, sa, 0, -sa * cb, ca * cb, sb, sa * sb, -ca * sb, cb]);
    gl.uniform3f(u.T, pose[0] * 5 * larg / alt, pose[1] * 5, 0); gl.uniform1f(u.E, pose[4]); gl.uniform1f(u.asp, larg / alt);
    gl.uniform1f(u.giro, giro % 1); gl.uniform1f(u.luz, luz); gl.uniform1f(u.alfa, pose[5]); gl.uniform2f(u.olho, olho[0], olho[1]);
    gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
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
  pausa.addEventListener("click", function () { girando = ligado = !girando; if (!ligado) vel = 0; pausa.textContent = girando ? "Parar o poste" : "Girar o poste"; acordar(); });
})();
