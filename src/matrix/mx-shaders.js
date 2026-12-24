// 3DMatrix: shaders do desenho. Cores entram em 0..1 (sRGB direto, como todo o jogo). Só apresentação.
'use strict';

const MX_NOISE = `
  float mxH(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float mxN(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mxH(i), mxH(i + vec2(1.0, 0.0)), f.x), mix(mxH(i + vec2(0.0, 1.0)), mxH(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float mxF(vec2 p) { return mxN(p) * 0.55 + mxN(p * 2.1 + 7.3) * 0.3 + mxN(p * 4.3 - 3.1) * 0.15; }
`;

// energia: borda acesa (fresnel) e faixas que correm pela peça
const MX_ENERGY_VERT = `
  varying vec3 vN; varying vec3 vV; varying vec2 vUv;
  void main() {
    vec4 p = vec4(position, 1.0); vec3 n = normal;
    #ifdef USE_INSTANCING
      p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
    #endif
    vec4 mv = modelViewMatrix * p;
    vN = normalize(normalMatrix * n); vV = normalize(-mv.xyz); vUv = uv;
    gl_Position = projectionMatrix * mv;
  }`;
const MX_ENERGY_FRAG = `
  uniform vec3 color; uniform vec3 core; uniform float time, power, flow, bands, opacity;
  varying vec3 vN; varying vec3 vV; varying vec2 vUv;
  ${MX_NOISE}
  void main() {
    float rim = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), power);
    float s = mxF(vec2(vUv.x * bands - time * flow, vUv.y * 5.0 + time * flow * 0.3));
    float hot = smoothstep(0.45, 0.8, s);
    vec3 c = mix(color, core, clamp(hot * 0.8 + rim * 0.35, 0.0, 1.0));
    gl_FragColor = vec4(c, clamp(rim * 0.75 + hot * 0.7 + 0.12, 0.0, 1.0) * opacity);
  }`;

// buraco negro num quadro virado para a câmera: horizonte preto, anel de fótons e disco inclinado que some atrás e
// passa na frente, mais claro do lado que vem para nós
const MX_QUAD_VERT = `varying vec2 vP; void main() { vP = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const MX_HOLE_FRAG = `
  uniform vec3 color, hot; uniform float time, tilt, roll, open, opacity;
  varying vec2 vP;
  ${MX_NOISE}
  void main() {
    float c = cos(roll), s = sin(roll);
    vec2 p = mat2(c, -s, s, c) * vP; float r = length(p);
    float R = 0.27 * open;
    float hole = 1.0 - smoothstep(R - 0.015, R + 0.004, r);
    float ph = exp(-pow((r - R * 1.09) / 0.017, 2.0));
    // disco: elipse achatada por tilt; a parte de cima dobra por cima do horizonte (a luz curva)
    float bend = p.y > 0.0 ? 0.62 : 1.0;
    vec2 q = vec2(p.x, p.y / max(tilt * bend + 0.05, 0.05)); float dr = length(q), a = atan(q.y, q.x);
    float band = smoothstep(R * 1.35, R * 1.75, dr) * (1.0 - smoothstep(R * 2.3, R * 3.5, dr));
    float st = mxF(vec2(a * 2.2 + time * 1.4 / max(dr, 0.2), dr * 17.0 - time * 0.5));
    float dop = 0.65 + 0.55 * (-q.x / max(dr, 0.001));
    float disc = band * (0.35 + 0.95 * st) * dop;
    float front = p.y < 0.0 ? 1.0 : 1.0 - hole;
    // arco de lente por cima e por baixo do horizonte
    float arc = exp(-pow((r - R * 1.42) / 0.05, 2.0)) * (0.35 + 0.65 * mxF(vec2(atan(p.y, p.x) * 3.0 + time, r * 9.0))) * 0.7;
    float glow = exp(-r * 3.4) * 0.35 * open;
    float l = disc * front + ph * 1.2 + arc * (1.0 - hole) + glow * (1.0 - hole);
    vec3 col = mix(color, hot, clamp(l * 0.75, 0.0, 1.0)) * l;
    float al = clamp(max(hole, l), 0.0, 1.0) * (1.0 - smoothstep(0.86, 1.0, r));
    gl_FragColor = vec4(col * al, al) * opacity;
  }`;

// tornado: casca de revolução torcida; o perfil (raio embaixo, no meio, em cima) e o balanço vêm por uniforme
const MX_VORTEX_VERT = `
  uniform float time, rBase, rTop, height, sway, twist, shell, pinch;
  varying vec2 vUv; varying float vFace; varying float vH; varying float vZ;
  void main() {
    float h = uv.y, a = uv.x * 6.2831853;
    float r = mix(rBase, rTop, pow(h, 2.1)) * (1.0 - pinch * sin(h * 3.14159) * 0.55) * shell;
    r *= 1.0 + 0.05 * sin(a * 3.0 + time * 7.0 + h * 9.0) + 0.05 * sin(h * 26.0 - time * 6.0);
    vec3 p = vec3(cos(a) * r, h * height, sin(a) * r);
    p.x += sin(time * 1.7 + h * 3.4) * sway * h; p.z += cos(time * 1.3 + h * 2.6) * sway * h;
    vZ = p.z / max(r, 1.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec3 n = normalize(normalMatrix * vec3(cos(a), 0.18, sin(a)));
    vFace = dot(n, normalize(-mv.xyz)); vUv = vec2(uv.x, h); vH = h;
    gl_Position = projectionMatrix * mv;
  }`;
const MX_VORTEX_FRAG = `
  uniform vec3 color, deep, hot; uniform float time, twist, spin, density, opacity, flash;
  varying vec2 vUv; varying float vFace; varying float vH; varying float vZ;
  ${MX_NOISE}
  // faixas compridas que sobem torcidas: ruído esticado na volta; duas janelas para fechar a emenda em uv.x = 0
  float mxW(float k, float rows, float sp) {
    float u = vUv.x * k + vH * twist - time * spin * sp, w = smoothstep(0.0, 0.14, vUv.x), y = vH * rows - vUv.x * 1.5;
    return mix(mxF(vec2(u + k, y + 1.5)), mxF(vec2(u, y)), w);
  }
  void main() {
    float n = mxW(2.4, 15.0, 1.0), m = mxW(1.6, 34.0, 1.5);
    float body = smoothstep(1.02 - density, 1.12 - density, n + 0.1);           // borda dura: mancha de tinta, não fumaça
    float ink = body - smoothstep(1.06 - density, 1.16 - density, n + 0.1);      // o contorno dela
    float line = smoothstep(0.62, 0.66, m);                                     // fios claros de vento
    float edge = pow(1.0 - min(abs(vFace), 1.0), 2.4);
    vec3 c = mix(deep, color, step(0.52, n) * 0.55 + step(0.62, n) * 0.45);
    c = mix(c, deep * 0.35, clamp(ink * 1.6, 0.0, 1.0));
    c = mix(c, hot, clamp(line + flash * body, 0.0, 1.0));
    float a = clamp(body * 0.78 + line * 0.7 + edge * 0.45, 0.0, 1.0);
    a *= mix(1.0, 0.42, smoothstep(-0.05, 0.35, vZ));                            // a metade da frente deixa ver quem está dentro
    a *= smoothstep(0.0, 0.04, vH) * (1.0 - smoothstep(0.72, 1.0, vH));
    gl_FragColor = vec4(c, a * opacity);
  }`;

// olho: esfera em que a íris olha para +z local; `look` desvia, `lid` por cópia fecha a pálpebra (0 aberta, 1 fechada)
const MX_EYE_VERT = `
  attribute float lid; varying vec3 vO; varying float vLid;
  void main() {
    vO = normalize(position); vLid = lid; vec4 p = vec4(position, 1.0);
    #ifdef USE_INSTANCING
      p = instanceMatrix * p;
    #endif
    gl_Position = projectionMatrix * modelViewMatrix * p;
  }`;
const MX_EYE_FRAG = `
  uniform vec3 white, iris, skin, pupil; uniform vec2 look; uniform float slit, opacity;
  varying vec3 vO; varying float vLid;
  void main() {
    vec3 o = normalize(vO);
    float cover = abs(o.y) / max(sqrt(max(1.0 - o.x * o.x * 0.82, 0.02)), 0.05);
    float open = 1.0 - vLid;
    vec2 d = o.xy - look * 0.45; float r = length(d);
    vec3 c = white * (0.82 + 0.18 * o.y);
    float inI = (1.0 - smoothstep(0.46, 0.49, r)) * step(0.0, o.z);
    c = mix(c, iris * (0.72 + 0.6 * smoothstep(0.12, 0.44, r)), inI);
    float pr = length(d * vec2(slit, 1.0));
    c = mix(c, pupil, (1.0 - smoothstep(0.2, 0.23, pr)) * step(0.0, o.z));
    c = mix(c, vec3(0.03), inI * smoothstep(0.42, 0.46, r));
    c = mix(c, vec3(1.0), 1.0 - smoothstep(0.07, 0.1, length(d - vec2(-0.16, 0.2))));
    float lidM = smoothstep(open * 0.86 - 0.02, open * 0.86, cover);
    float line = lidM * (1.0 - smoothstep(open * 0.86 + 0.05, open * 0.86 + 0.09, cover));
    c = mix(c, skin, lidM); c = mix(c, vec3(0.03), line);
    if (o.z < 0.05) c = skin;
    gl_FragColor = vec4(c, opacity);
  }`;

// fita: cor e transparência por vértice, miolo mais claro que a borda
const MX_RIBBON_VERT = `attribute float al; varying float vA; varying vec2 vUv; void main() { vA = al; vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const MX_RIBBON_FRAG = `
  uniform vec3 color, core; uniform float opacity; varying float vA; varying vec2 vUv;
  void main() {
    float m = 1.0 - abs(vUv.y * 2.0 - 1.0);
    gl_FragColor = vec4(mix(color, core, smoothstep(0.35, 0.95, m)), vA * smoothstep(0.0, 0.35, m) * opacity);
  }`;
