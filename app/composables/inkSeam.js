// Transition « Ink Bleed » (variation 01 de Seam Transitions, Codrops, licence MIT),
// adaptée au site : l'image de la section 1 « saigne » dans la page blanche de la
// section 2 comme de l'encre sur du papier mouillé, au fil du défilement.
//
// Un canvas WebGL 2 chevauche le bord bas de la section 1 : `above` px dans l'image,
// `below` px dans la page blanche. Il ne peint que la différence avec la page :
// du blanc là où l'encre ronge l'image, l'image là où elle descend dans le blanc.
// Sans WebGL 2, le bord reste simplement net.

const header = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uSize;
uniform float uEdge;
uniform float uTravel;
uniform float uProgress;
uniform float uVelocity;
uniform sampler2D uHero;
uniform vec4 uHeroBox;
uniform vec3 uPaper;
uniform float uFade; // px du fondu du bord
uniform float uInk;  // force de l'encre, 0 à 1
uniform float uScroll; // 0 en haut de la section 1, 1 quand elle est recouverte
uniform float uInkUp;  // jusqu'où l'encre peut ronger l'image vers le haut, px
uniform float uView;   // hauteur de l'écran, px
in vec2 vPx;
out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v / 0.97;
}
// L'image telle que la page la dessine (cover, calée en haut)
vec3 photo(vec2 px) {
  vec2 uv = clamp((px - uHeroBox.xy) / uHeroBox.zw, 0.0, 1.0);
  return texture(uHero, uv).rgb;
}
// Ne peint que la différence avec la page (alpha prémultiplié)
vec4 paint(vec2 px, float h, vec3 dark) {
  float page = step(px.y, uEdge);
  float a = abs(h - page);
  float near = 1.0 - step(1.0, abs(px.y - uEdge));
  return mix(vec4(mix(dark, uPaper, page) * a, a), vec4(mix(uPaper, dark, h), 1.0), near);
}
`

const fragment = /* glsl */ `
void main() {
  vec2 px = vPx;
  float d = px.y - uEdge; // sous le bord de la section 1 : positif

  // ---- Voile blanc en arc ----
  // Rien au chargement : il naît au bas de la section 1 quand on défile vers le bas,
  // monte un peu plus vite que la page et recouvre l'image juste avant qu'elle sorte.
  float rise = 0.8 * max(uTravel, 0.0);
  float sag = min(min(0.35 * rise, 0.06 * uSize.x), 110.0);      // creux léger au centre
  float nx = px.x / uSize.x * 2.0 - 1.0;
  float archY = uEdge - rise + sag * (1.0 - nx * nx);

  // Collaboration avec l'encre (démo n°1) : le front du voile n'est pas une ligne lisse,
  // il avance en lobes et en filets comme de l'encre sur du papier mouillé, et se
  // reforme au fil du défilement. Calculé seulement près du front.
  float amp = min(0.22 * rise, 70.0) + min(abs(uVelocity) * 0.015, 25.0);
  if (rise > 0.5 && abs(px.y - archY) < amp * 1.7 + 24.0) {
    vec2 q = (px + uTravel * vec2(0.08, 0.47)) / 300.0;
    vec2 w = vec2(fbm(q), fbm(q + vec2(5.2, 1.3)));
    float lobes = fbm(q * 1.2 + 2.2 * w);
    float fray = fbm(px / 24.0 + 3.0 * w);
    float runs = pow(fbm(vec2(px.x / 26.0, (px.y - uTravel * 0.16) / 140.0)), 3.0);
    float g = (lobes - 0.42) * 2.8 + (fray - 0.5) * 0.35 + runs * 0.9;
    archY -= amp * tanh(g * 0.9);
  }
  float soft = 1.0 + 0.02 * rise + min(abs(uVelocity) * 0.003, 6.0); // bord doux, plus flou en défilement rapide
  float body = smoothstep(archY - soft, archY + soft, px.y);
  float depth = smoothstep(archY, archY + 0.45 * rise + 1.0, px.y);
  float op = mix(0.45, 1.0, depth);                                // léger en haut, plein en bas
  float arc = rise > 0.5 ? op * body : 0.0;

  // Loin au-dessus de l'arc et de l'encre : rien à peindre
  if (d < -uInkUp && arc <= 0.0) { outColor = vec4(0.0); return; }

  // ---- L'encre, sobre, autour du bord ----
  float cover = step(0.0, -d); // 1 = image, 0 = blanc
  if (uProgress > 0.0 && uInk > 0.0) { // encre désactivée par défaut (uInk = 0) : version épurée
    float down = uSize.y - uEdge;
    float up = uInkUp;
    vec2 q = (px + uTravel * vec2(0.08, 0.47)) / 300.0;
    vec2 w = vec2(fbm(q), fbm(q + vec2(5.2, 1.3)));
    float lobes = fbm(q * 1.2 + 2.2 * w);
    float fray = fbm(px / 24.0 + 3.0 * w);
    float runs = pow(fbm(vec2(px.x / 26.0, (px.y - uTravel * 0.16) / 140.0)), 3.0);
    float g = (lobes - 0.42) * 2.8 + (fray - 0.5) * 0.35 + runs * 0.9;
    float spread = (smoothstep(0.0, 0.35, uProgress) + min(abs(uVelocity) / 4000.0, 0.2)) * 0.6;
    float reach = g > 0.0 ? down * tanh(g * spread * 0.9) : -up * tanh(-g * spread * 0.5);
    float s = d - reach;
    float on = smoothstep(0.0, 0.03, uProgress);
    float soft = max((3.0 + min(abs(uVelocity) * 0.004, 8.0)) * on, 0.001);
    float h = 1.0 - smoothstep(-soft, soft, s);
    float band = max(uFade * smoothstep(0.0, 0.5, uProgress), 0.001);
    float edge = 1.0 - smoothstep(-band, band * 0.6, d);
    cover = mix(edge, h, uInk * on);
  }

  // le voile blanc recouvre l'image (et l'encre) là où il est
  cover = min(cover, 1.0 - arc);
  outColor = paint(px, cover, photo(px));
}`

const vertex = `#version 300 es
uniform vec2 uSize;
out vec2 vPx;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vPx = vec2(p.x, 1.0 - p.y) * uSize;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

const MARGIN = 32 // px gardés libres autour des textes
const HEAD = 0.36 // hauteur du visage dans l'image (0 = haut, 1 = bas)

// Cadrage de la photo dans la section 1 : couvre toute la section (cover) et,
// quand l'image dépasse en hauteur (grands écrans), place le visage au milieu
// de l'écran au lieu de le couper en bas.
export function frame(w, h, iw, ih, view = h) {
  const scale = Math.max(w / iw, h / ih)
  const width = iw * scale
  const height = ih * scale
  const y = Math.min(0, Math.max(h - height, Math.min(h, view) * 0.5 - HEAD * height))
  return { x: (w - width) / 2, y, width, height }
}

/**
 * @param {{ hero: HTMLElement, image: HTMLElement, next: HTMLElement, text: HTMLElement, el: HTMLElement, src: string }} o
 *   hero : la section 1 ; image : le calque qui porte la photo ; next : la section 2 ;
 *   text : le premier texte de la section 2 ; el : la boîte du joint ; src : l'image.
 */
export function createInkSeam(o) {
  const { hero, image, next, text, el, src } = o // src : liste d'images superposées (fond d'abord)
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false })
  if (!gl) return () => {}
  el.append(canvas)

  const compile = (type, source) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, source)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
    return s
  }
  const program = gl.createProgram()
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex))
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, header + fragment))
  gl.linkProgram(program)
  gl.useProgram(program)
  gl.disable(gl.DEPTH_TEST)
  const loc = {}
  const at = name => (loc[name] ??= gl.getUniformLocation(program, name))

  let img = null
  let ready = false
  let disposed = false
  const u = { uScroll: 0, uInkUp: 300, uView: 800, uFade: 90, uInk: 0.0, uTravel: 0, uProgress: 0, uVelocity: 0, uPaper: [1, 1, 1], uSize: [1, 1], uEdge: 0, uHeroBox: [0, 0, 1, 1] }

  // Place disponible : au-dessus du bord (dans l'image, sans texte) et en dessous
  // (jusqu'à 32 px du premier texte de la section 2)
  const roomUp = () => hero.offsetHeight // toute la section 1 : le voile en arc monte jusqu'en haut
  const roomDown = () => Math.max(0, Math.round(text.getBoundingClientRect().top - next.getBoundingClientRect().top - MARGIN))

  function resize() {
    const above = roomUp()
    const below = roomDown()
    el.style.setProperty('--above', `${above}px`)
    el.style.setProperty('--below', `${below}px`)
    // la photo continue sous la page blanche (rognée par la section 1)
    hero.style.setProperty('--bleed', `${below}px`)
    const width = el.clientWidth
    const height = above + below
    const dpr = Math.min(matchMedia('(pointer: coarse)').matches ? 1 : 1.25, devicePixelRatio || 1)
    canvas.width = Math.max(1, Math.round(width * dpr))
    canvas.height = Math.max(1, Math.round(height * dpr))
    u.uSize = [width, height]
    u.uEdge = above
    u.uInkUp = Math.round(Math.min(hero.offsetHeight * 0.45, innerHeight * 0.55))
    u.uView = innerHeight
    if (ready) {
      // background-size: cover, background-position: center top, sur (largeur × hauteur + bleed)
      const box = frame(image.offsetWidth, hero.offsetHeight, img.naturalWidth, img.naturalHeight, innerHeight)
      image.style.backgroundSize = `${box.width}px ${box.height}px`
      image.style.backgroundPosition = `${box.x}px ${box.y}px`
      u.uHeroBox = [box.x, box.y - (hero.offsetHeight - above), box.width, box.height]
    }
    render()
  }

  function render() {
    if (!ready || disposed) return
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.useProgram(program)
    for (const [name, value] of Object.entries(u)) {
      const l = at(name)
      if (l === null) continue
      if (typeof value === 'number') gl.uniform1f(l, value)
      else gl[`uniform${value.length}fv`](l, value)
    }
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  // À chaque image : où en est le bord de la section 1 et à quelle vitesse va la page
  let raf = 0
  const last = { scroll: NaN, travel: NaN, velocity: 0, y: scrollY, time: performance.now() }
  function tick(now) {
    raf = requestAnimationFrame(tick)
    const y = scrollY
    const dt = Math.max((now - last.time) / 1000, 1 / 120)
    const speed = (y - last.y) / dt
    last.y = y
    last.time = now
    u.uVelocity += (speed - u.uVelocity) * 0.3
    if (Math.abs(u.uVelocity) < 2) u.uVelocity = 0
    const hr = hero.getBoundingClientRect()
    const bottom = hr.bottom
    u.uScroll = Math.min(1, Math.max(0, -hr.top / Math.max(1, hr.height - innerHeight * 0.35)))
    if (u.uScroll !== last.scroll) {
      last.scroll = u.uScroll
      const e = u.uScroll * u.uScroll * (3 - 2 * u.uScroll)
      image.style.transform = `translate3d(0, ${(-hr.top * 0.22).toFixed(1)}px, 0) scale(${(1 + 0.06 * e).toFixed(4)})`
    }
    u.uTravel = innerHeight - bottom
    u.uProgress = Math.min(1, Math.max(0, u.uTravel / innerHeight))
    const r = el.getBoundingClientRect()
    const inView = r.top < innerHeight && r.bottom > 0
    if (!inView || (u.uTravel === last.travel && u.uVelocity === last.velocity)) return
    last.travel = u.uTravel
    last.velocity = u.uVelocity
    render()
  }

  // Les calques de la section 1 fusionnés en une seule texture (fond puis joueur détouré)
  const layers = (Array.isArray(src) ? src : [src]).map(url => {
    const i = new Image()
    i.src = url
    return i.decode().then(() => i)
  })
  Promise.all(layers).then(list => {
    if (disposed) return
    const base = list[0]
    const flat = document.createElement('canvas')
    flat.width = base.naturalWidth
    flat.height = base.naturalHeight
    const ctx = flat.getContext('2d')
    for (const l of list) ctx.drawImage(l, 0, 0, flat.width, flat.height)
    img = { naturalWidth: flat.width, naturalHeight: flat.height }
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, flat)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.uniform1i(at('uHero'), 0)
    ready = true
    resize()
    raf = requestAnimationFrame(tick)
  }).catch(() => {})

  // la largeur seule (pas la barre d'adresse du téléphone) relance le calcul
  let lastW = innerWidth
  const onResize = () => {
    if (innerWidth === lastW && ready && matchMedia('(pointer: coarse)').matches) return
    lastW = innerWidth
    resize()
  }
  addEventListener('resize', onResize)
  const ro = new ResizeObserver(() => resize())
  ro.observe(next)

  return () => {
    disposed = true
    cancelAnimationFrame(raf)
    removeEventListener('resize', onResize)
    ro.disconnect()
    canvas.remove()
    hero.style.removeProperty('--bleed')
    image.style.transform = ''
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
