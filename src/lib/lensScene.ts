/**
 * Escena de portada: la foto se alumbra como con flash y los lentes reflejan
 * el proyecto elegido. Al hacer scroll la cámara entra por el lente derecho.
 * WebGL sin librerías: es un solo plano con un shader.
 */
const FOTO = { w: 1086, h: 1448 };
// Contorno de cada lente, en pixeles de la foto.
const IZQ = [[394, 413], [403, 398], [423, 387], [450, 381], [480, 379], [513, 381], [543, 387], [567, 397], [579, 410], [581, 430], [578, 457], [570, 483], [557, 507], [537, 523], [510, 531], [480, 533], [450, 530], [423, 522], [405, 503], [397, 477], [393, 443]];
const DER = [[648, 427], [652, 410], [665, 397], [690, 387], [720, 383], [753, 382], [787, 387], [817, 396], [835, 408], [843, 430], [842, 457], [837, 483], [825, 510], [807, 528], [780, 539], [750, 541], [720, 538], [693, 528], [673, 510], [658, 483], [650, 455]];
const REGION = { x: 384, y: 370, w: 470, h: 178 };
const GIRO = 0.022; // inclinación de los lentes en la foto, en radianes
const OJOS = { izq: "487., 456.", der: "746., 462.", w: 206, h: 168 }; // centro y tamaño de cada lente
const CENTRO = { x: 746, y: 460 };

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform vec3 uView; uniform float uZoom, uFlash, uTime, uMix, uGlow;
uniform vec2 uPointer; uniform vec4 uRegion; uniform vec3 uEnd;
uniform sampler2D uFoto, uMask, uA, uB;
out vec4 o;
float hash(vec2 v){ return fract(sin(dot(v, vec2(12.9898, 78.233))) * 43758.5453); }
vec2 cubrir(vec2 uv, float aspecto){           // uv 0..1 sobre un marco -> uv de imagen 16:9
  float a = 16. / 9.; vec2 q = uv - .5;
  if (aspecto > a) q.y *= a / aspecto; else q.x *= aspecto / a;
  return q + .5;
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 img = uView.xy + px * uView.z;
  vec2 uv = img / vec2(${FOTO.w}., ${FOTO.h}.);
  vec3 foto = texture(uFoto, uv).rgb;
  float lum = dot(foto, vec3(.299, .587, .114));

  // Revelado: sombras azul acero, piel casi natural
  vec3 col = mix(vec3(lum) * vec3(.8, .93, 1.05), foto, .86);
  col = pow(col, vec3(1.12)) * 1.12;

  // Luz de flash: sigue al puntero y cae rapido
  vec2 d = (px - uPointer) / max(uRes.x, uRes.y);
  float haz = exp(-dot(d, d) * 9.);
  vec2 c = (px - uRes * vec2(.5, .42)) / uRes;
  float vin = 1. - smoothstep(.25, 1.05, length(c * vec2(1., 1.15)));
  float luz = .5 + .42 * vin + .4 * haz + uFlash * 0.6;
  col *= mix(luz, 1., uZoom * .6);

  // Bajo los lentes la luz se cae, hasta que la cámara se acerca
  col *= 1. - .62 * smoothstep(545., 700., img.y) * (1. - uZoom);

  // Lentes
  vec2 q = (img - uRegion.xy) / uRegion.zw;
  float m = (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) ? texture(uMask, q).r : 0.;
  m = smoothstep(.35, .65, m);
  if (m > 0.) {
    // Cada lente refleja la escena completa, girada con el armazón
    vec2 r0 = img - (img.x < 616. ? vec2(${OJOS.izq}) : vec2(${OJOS.der}));
    vec2 e = vec2(r0.x * ${Math.cos(GIRO).toFixed(4)} + r0.y * ${Math.sin(GIRO).toFixed(4)}, r0.y * ${Math.cos(GIRO).toFixed(4)} - r0.x * ${Math.sin(GIRO).toFixed(4)}) / vec2(${OJOS.w}., ${OJOS.h}.);
    vec2 qb = .5 + e * (.92 + .5 * dot(e, e));
    float pant = smoothstep(.45, 1., uZoom);
    vec2 s = px / uRes;
    vec2 ru = mix(cubrir(qb, ${(OJOS.w / OJOS.h).toFixed(4)}), cubrir(s, uRes.x / uRes.y), pant);
    float corte = smoothstep(0., .12, uMix * 1.24 - .12 - ru.x + .12);
    vec3 r = mix(texture(uA, ru).rgb, texture(uB, ru).rgb, corte);
    float brillo = smoothstep(.2, .75, lum) * (1. - pant);
    vec3 dentro = r * mix(.92, 1., pant) * uGlow + brillo * vec3(.1, .13, .15);
    dentro = mix(dentro, uEnd, smoothstep(.9, 1., uZoom));
    col = mix(col, dentro, m);
  }
  float g = hash(px + fract(uTime) * 91.7) - .5;
  col += g * .06 * (1. - smoothstep(.7, 1., uZoom));
  o = vec4(col, 1.);
}`;

export type LensScene = {
  zoom(v: number): void;
  show(i: number): void;
  flash(): void;
  destroy(): void;
};

const cargar = (src: string) =>
  new Promise<HTMLImageElement>((ok, mal) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = mal;
    i.src = src;
  });

function mascara() {
  const k = 4;
  const c = document.createElement("canvas");
  c.width = REGION.w * k;
  c.height = REGION.h * k;
  const x = c.getContext("2d")!;
  x.fillStyle = "#000";
  x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = "#fff";
  x.filter = "blur(3px)";
  for (const forma of [IZQ, DER]) {
    const p = forma.map(([a, b]) => [(a - REGION.x) * k, (b - REGION.y) * k]);
    const medio = (i: number) => {
      const a = p[i % p.length], b = p[(i + 1) % p.length];
      return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    };
    x.beginPath();
    x.moveTo(medio(0)[0], medio(0)[1]);
    for (let i = 1; i <= p.length; i++) {
      const m = medio(i);
      x.quadraticCurveTo(p[i % p.length][0], p[i % p.length][1], m[0], m[1]);
    }
    x.fill();
  }
  return c;
}

export async function crearEscena(
  canvas: HTMLCanvasElement,
  imagenes: string[],
  opts: { quieto: boolean; fin: [number, number, number]; listo: () => void; vivo: () => boolean },
): Promise<LensScene | null> {
  // Primero las imágenes: si el componente ya se desmontó, no se toca el lienzo.
  const [foto, ...refl] = await Promise.all(["/media/portada-azul.webp", ...imagenes].map(cargar));
  if (!opts.vivo()) return null;
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return null;

  const compilar = (tipo: number, src: string) => {
    const s = gl.createShader(tipo)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compilar(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compilar(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  const U = Object.fromEntries(
    ["uRes", "uView", "uZoom", "uFlash", "uTime", "uMix", "uGlow", "uPointer", "uRegion", "uEnd", "uFoto", "uMask", "uA", "uB"].map((n) => [n, u(n)]),
  );

  const textura = (fuente: TexImageSource) => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fuente);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };

  const tFoto = textura(foto);
  const tMask = textura(mascara());
  const tRefl = refl.map(textura);

  let W = 0, H = 0, dpr = 1;
  let zoom = 0, flash = opts.quieto ? 0 : 1, a = 0, b = 0, mix = 1, visible = true, raf = 0, vivo = true;
  const puntero = { x: 0.5, y: 0.4, tx: 0.5, ty: 0.4, ultimo: 0 };

  const medir = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    W = Math.max(1, Math.round(canvas.clientWidth * dpr));
    H = Math.max(1, Math.round(canvas.clientHeight * dpr));
    canvas.width = W;
    canvas.height = H;
    gl.viewport(0, 0, W, H);
   
  };
  const vista = () => {
    const s0 = Math.max(W / FOTO.w, H / FOTO.h);
    const lim = (v: number, tam: number, foto: number) => Math.min(Math.max(v, 0), Math.max(0, foto - tam));
    const x0 = lim(616 - (W / s0) * 0.5, W / s0, FOTO.w);
    const y0 = lim(458 - (H / s0) * 0.37, H / s0, FOTO.h);
    if (zoom <= 0) return [x0, y0, 1 / s0];
    const s1 = Math.max(W / 126, H / 98);
    const t = zoom * zoom * (3 - 2 * zoom);
    const s = s0 * Math.pow(s1 / s0, t);
    const cx = (CENTRO.x - x0) * s0, cy = (CENTRO.y - y0) * s0; // donde empieza el lente en pantalla
    const px = cx + (W / 2 - cx) * t, py = cy + (H / 2 - cy) * t;
    return [CENTRO.x - px / s, CENTRO.y - py / s, 1 / s];
  };

  const inicio = performance.now();
  let previo = inicio;
  const cuadro = (ahora: number) => {
    raf = 0;
    if (!vivo) return;
    const dt = Math.min(0.05, (ahora - previo) / 1000);
    previo = ahora;
    const t = (ahora - inicio) / 1000;
    if (!opts.quieto && ahora - puntero.ultimo > 2500) {
      puntero.tx = 0.5 + Math.sin(t * 0.45) * 0.26;
      puntero.ty = 0.42 + Math.cos(t * 0.37) * 0.16;
    }
    const k = 1 - Math.exp(-dt * 5);
    puntero.x += (puntero.tx - puntero.x) * k;
    puntero.y += (puntero.ty - puntero.y) * k;
    flash *= Math.exp(-dt * 3.4);
    if (mix < 1) mix = Math.min(1, mix + dt * 1.9);

    gl.uniform2f(U.uRes, W, H);
    gl.uniform3f(U.uView, ...(vista() as [number, number, number]));
    gl.uniform1f(U.uZoom, zoom);
    gl.uniform1f(U.uFlash, flash);
    gl.uniform1f(U.uTime, opts.quieto ? 0 : t);
    gl.uniform1f(U.uMix, 1 - Math.pow(1 - mix, 3));
    gl.uniform1f(U.uGlow, 1);
    gl.uniform2f(U.uPointer, puntero.x * W, puntero.y * H);
    gl.uniform4f(U.uRegion, REGION.x, REGION.y, REGION.w, REGION.h);
    gl.uniform3f(U.uEnd, ...opts.fin);
    [tFoto, tMask, tRefl[a], tRefl[b]].forEach((tex, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, tex);
    });
    gl.uniform1i(U.uFoto, 0);
    gl.uniform1i(U.uMask, 1);
    gl.uniform1i(U.uA, 2);
    gl.uniform1i(U.uB, 3);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (visible && (!opts.quieto || mix < 1)) pedir();
  };
  const pedir = () => {
    if (!raf && vivo) raf = requestAnimationFrame(cuadro);
  };

  const ro = new ResizeObserver(() => { medir(); pedir(); });
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) pedir(); });
  io.observe(canvas);
  const mover = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    const r = canvas.getBoundingClientRect();
    puntero.tx = (e.clientX - r.left) / r.width;
    puntero.ty = (e.clientY - r.top) / r.height;
    puntero.ultimo = performance.now();
  };
  window.addEventListener("pointermove", mover, { passive: true });

  medir();
  cuadro(performance.now());
  opts.listo();

  return {
    zoom(v) { zoom = v; pedir(); },
    show(i) { if (i === b) return; a = b; b = i; mix = 0; pedir(); },
    flash() { if (!opts.quieto) flash = 0.7; },
    destroy() {
      vivo = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", mover);
    },
  };
}
