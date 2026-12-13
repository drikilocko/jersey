import * as THREE from 'three'

// Moteur du carrousel 3D (cartes enroulées sur un cylindre), repris du Slider du portfolio.
// mode 'image' : photos recadrées (cover) aux coins arrondis, comme le portfolio.
// mode 'video' : vidéos détourées (alpha) affichées entières, sans fond (maillots).

const vertexShader = /* glsl */ `
  uniform vec2 uPlaneRes;
  uniform float uOffset;
  uniform float uCurveR;
  uniform float uY;
  uniform float uVelocity;
  uniform float uFlat;
  uniform float uBillboard;
  uniform float uScale;
  varying vec2 vUv;
  varying float vShade;

  void main() {
    vUv = uv;
    float lx = position.x * uPlaneRes.x;
    float x = uOffset + lx;
    float y = position.y * uPlaneRes.y + uY;

    // Enroulement sur un cylindre vu de l'extérieur
    float th = x / uCurveR;
    vec3 bent = vec3(sin(th) * uCurveR, y, (cos(th) - 1.0) * uCurveR);

    // Variante « facettes » : chaque carte reste plate, tangente au cylindre en son centre
    float tc = uOffset / uCurveR;
    vec3 flatCard = vec3(sin(tc) * uCurveR + cos(tc) * lx, y, (cos(tc) - 1.0) * uCurveR - sin(tc) * lx);

    vec3 p = mix(bent, flatCard, uFlat);
    th = mix(th, tc, uFlat);

    // Variante « face caméra » : la carte n'est ni enroulée ni tournée (aucune déformation),
    // elle est seulement placée sur l'arc et réduite (uScale)
    vec3 bill = vec3(sin(tc) * uCurveR + lx * uScale,
                     position.y * uPlaneRes.y * uScale + uY,
                     (cos(tc) - 1.0) * uCurveR);
    p = mix(p, bill, uBillboard);
    th = mix(th, tc * 0.35, uBillboard);

    // Légère déformation selon la vitesse
    p.z += sin(uv.x * 3.14159265) * uVelocity * (1.0 - uBillboard);

    // Plus la surface s'éloigne de face, plus elle s'assombrit
    vShade = cos(clamp(th, -1.57, 1.57));

    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const imageFragment = /* glsl */ `
  uniform sampler2D uTexture;
  uniform vec2 uImageRes;
  uniform vec2 uPlaneRes;
  uniform vec2 uLight;
  uniform float uActive;
  uniform float uRadius;
  uniform float uReady;
  uniform float uDim;
  uniform float uSpec;
  varying vec2 vUv;
  varying float vShade;

  vec2 coverUv(vec2 uv, vec2 plane, vec2 img) {
    float rp = plane.x / plane.y;
    float ri = img.x / img.y;
    vec2 scale = rp < ri ? vec2(rp / ri, 1.0) : vec2(1.0, ri / rp);
    return (uv - 0.5) * scale + 0.5;
  }

  void main() {
    vec2 uv = coverUv(vUv, uPlaneRes, uImageRes);
    uv = (uv - 0.5) * 0.96 + 0.5;
    uv += uLight * 0.008;
    vec3 color = mix(vec3(0.04), texture2D(uTexture, uv).rgb, uReady);

    // Cartes latérales assombries, carte centrale en pleine lumière (uDim = 0 : aucune)
    color *= mix(1.0, mix(0.55, 1.0, uActive) * mix(0.35, 1.0, vShade), uDim);

    // Reflet doux qui suit la souris
    vec2 lightPos = 0.5 + uLight * 0.55;
    float spec = smoothstep(0.9, 0.0, distance(vUv, lightPos));
    color += pow(spec, 3.0) * 0.14 * uActive * uSpec;

    // Coins arrondis (en pixels)
    vec2 q = abs(vUv - 0.5) * uPlaneRes - (uPlaneRes * 0.5 - uRadius);
    float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
    float mask = 1.0 - smoothstep(-1.0, 0.5, sd);

    gl_FragColor = vec4(color, mask);
  }
`

const videoFragment = /* glsl */ `
  uniform sampler2D uTexture;
  uniform vec2 uImageRes;
  uniform vec2 uPlaneRes;
  uniform vec2 uLight;
  uniform float uActive;
  uniform float uReady;
  uniform float uFade;
  uniform float uStacked;
  uniform float uHalfPx;
  varying vec2 vUv;
  varying float vShade;

  // Le maillot entier tient dans la carte (pas de recadrage)
  vec2 containUv(vec2 uv, vec2 plane, vec2 img) {
    float rp = plane.x / plane.y;
    float ri = img.x / img.y;
    vec2 scale = rp > ri ? vec2(rp / ri, 1.0) : vec2(1.0, ri / rp);
    return (uv - 0.5) * scale + 0.5;
  }

  void main() {
    vec2 uv = containUv(vUv, uPlaneRes, uImageRes);
    uv -= uLight * 0.01;
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) discard;

    vec4 tex;
    if (uStacked > 0.5) {
      // Alpha empilé : couleur dans la moitié haute, masque (gris) dans la moitié basse
      float y = clamp(uv.y, uHalfPx, 1.0 - uHalfPx) * 0.5;
      float m = texture2D(uTexture, vec2(uv.x, y)).r;
      // le H.264 n'est jamais parfaitement noir / blanc : on recale le masque
      tex = vec4(texture2D(uTexture, vec2(uv.x, 0.5 + y)).rgb, clamp((m - 0.03) / 0.94, 0.0, 1.0));
    } else {
      tex = texture2D(uTexture, uv);
    }
    float alpha = tex.a * uReady * uFade;
    if (alpha < 0.004) discard;
    vec3 color = tex.rgb;

    // fond blanc : assombrissement léger des maillots latéraux
    color *= mix(0.82, 1.0, uActive) * mix(0.7, 1.0, vShade);

    vec2 lightPos = 0.5 + uLight * 0.55;
    float spec = smoothstep(0.9, 0.0, distance(vUv, lightPos));
    color += pow(spec, 3.0) * 0.12 * uActive;

    // Les maillots latéraux s'effacent légèrement
    alpha *= mix(0.65, 1.0, uActive) * smoothstep(0.0, 0.25, vShade);

    gl_FragColor = vec4(color, alpha);
  }
`

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
const mod = (a, n) => ((a % n) + n) % n
const wrap = (d, n) => mod(d + n / 2, n) - n / 2 // écart d'index dans [-n/2, n/2[ (boucle infinie)

/**
 * @param {object} o
 * @param {HTMLElement} o.section   section qui contient le canvas (taille de référence)
 * @param {HTMLCanvasElement} o.canvas
 * @param {SVGPathElement} [o.arc]  arc de progression
 * @param {'image'|'video'} o.mode
 * @param {Array} o.items          image : chemins ; video : { webm, mov }
 * @param {number} [o.copies]      répétitions (le cylindre a besoin d'assez de cartes)
 * @param {object} o.slide         { desktop: {width,height,gap}, mobile: {...} } en px de maquette
 * @param {number} [o.curve]       rayon du cylindre (× écart entre cartes)
 * @param {number} [o.maxHeight]   hauteur max d'une carte (fraction de la section)
 * @param {number} [o.offsetY]     décalage vertical (unités de maquette, ordinateur)
 * @param {number} [o.segment]     longueur du segment de l'arc (sur 100)
 * @param {(i:number)=>void} [o.onOpen]  clic sur la carte centrale (index réel)
 */
export function createCylinderCarousel(o) {
  const {
    section: el, canvas: cv, arc, mode, items, slide,
    copies = 1, curve = 1.3, maxHeight = 0.72, offsetY: offY = -14,
    motionLerp = 0.08, wheelSensitivity = 1.35, snapDelay = 110, flick = 220,
    onOpen, onVisible,
    flat = false,       // cartes plates en facettes (au lieu de courbées)
    perspective = 1400, // distance caméra (px) : plus petit = perspective plus forte
    dim = true,         // assombrir les cartes latérales
    radius = 6,         // coins arrondis (unités de maquette)
    tilt = true,        // inclinaison qui suit la souris
    spec = tilt,        // reflet qui suit la souris
    hideAngle = 1.5,    // angle au-delà duquel une carte est masquée (rad)
    billboard = false,  // cartes face caméra : pas de déformation sur les côtés, juste plus petites
    sideScale = 1,      // taille des cartes voisines (1 = comme la carte centrale)
    maxVisible = Infinity, // au-delà de cet écart (en cartes), la carte disparaît en fondu
    interactive = true, // false : aucune réaction à la souris / au pavé / au clavier
    autoplay = 0,       // défilement automatique continu (cartes par seconde, 0 = arrêt)
    roll = 0,           // inclinaison fixe du carrousel (degrés, sens inverse des aiguilles)
  } = o

  const N_REAL = items.length
  const N = N_REAL * copies
  const segment = o.segment ?? Math.max(100 / N_REAL, 12)

  // ---- État ----
  let pos = 0, target = 0, prevPos = 0, velocity = 0
  let tiltTX = 0, tiltTY = 0, tiltX = 0, tiltY = 0
  let lightTX = 0, lightTY = 0, lightX = 0, lightY = 0
  let drag = null, wheelBase = null, snapTimer = 0
  let vw = 1, vh = 1, isMobile = false, unit = 1
  let inView = false, forceRender = true, lastState = null, lastRenderAt = 0, lastTime = 0
  let prevRenderAt = 0, frameTimes = [], lastProgress = -1, rafId = 0
  let hiddenMesh = -1 // carte masquée pendant qu'elle « vole » vers le pop-up

  // ---- Scène ----
  const renderer = new THREE.WebGLRenderer({
    canvas: cv,
    antialias: window.devicePixelRatio < 1.25,
    alpha: true,
    powerPreference: 'high-performance',
  })
  // Téléphones / tablettes : moins de pixels à calculer (l'écran est petit, la différence ne se voit pas)
  const coarse = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 700
  let pixelRatio = Math.min(window.devicePixelRatio, coarse ? (mode === 'video' ? 1.25 : 1) : (mode === 'video' ? 1.5 : 1.25))
  let newFrame = false // une nouvelle image vidéo est arrivée depuis le dernier rendu
  renderer.setPixelRatio(pixelRatio)
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(45, 1, 1, 20000)
  const group = new THREE.Group()
  scene.add(group)
  const geometry = new THREE.PlaneGeometry(1, 1, 64, 8)
  const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1)
  blank.needsUpdate = true

  // Une ressource (image ou vidéo) par élément, partagée par ses copies
  const loader = new THREE.TextureLoader()
  const assets = items.map(item => {
    const a = { video: null, texture: null, res: new THREE.Vector2(16, 10), materials: [] }
    const ready = (tex, w, h) => {
      tex.minFilter = THREE.LinearFilter
      tex.magFilter = THREE.LinearFilter
      tex.generateMipmaps = false
      a.texture = tex
      a.res.set(w, h)
      a.materials.forEach(m => {
        m.uniforms.uTexture.value = tex
        m.uniforms.uReady.value = 1
      })
      forceRender = true
    }
    if (mode === 'video') {
      const v = (a.video = document.createElement('video'))
      // attributs indispensables sur iPhone : lecture automatique muette, dans la page
      v.muted = true
      v.defaultMuted = true
      v.loop = true
      v.playsInline = true
      v.autoplay = true
      v.preload = 'auto'
      v.crossOrigin = 'anonymous'
      v.setAttribute('muted', '')
      v.setAttribute('playsinline', '')
      v.setAttribute('webkit-playsinline', '')
      const sources = item.stacked
        ? [[(coarse && item.stackedSmall) || item.stacked, 'video/mp4']] // alpha empilé H.264 : fonctionne partout (Safari / iPhone compris)
        : [[item.webm, 'video/webm'], [item.mov, 'video/quicktime']]
      for (const [src, type] of sources) {
        if (!src) continue
        const s = document.createElement('source')
        s.src = src
        s.type = type
        v.appendChild(s)
      }
      v.addEventListener('loadeddata', () => {
        v.playbackRate = item.playbackRate ?? (item.stacked ? 1 : 1.4)
        // vidéo empilée : la moitié haute seulement donne les proportions du maillot
        const h = item.stacked ? v.videoHeight / 2 : v.videoHeight
        ready(new THREE.VideoTexture(v), v.videoWidth, h)
        // ne redessiner qu'à chaque nouvelle image de la vidéo (30 i/s) au lieu de chaque rafraîchissement d'écran
        if ('requestVideoFrameCallback' in v) {
          const onFrame = () => { newFrame = true; v.requestVideoFrameCallback(onFrame) }
          v.requestVideoFrameCallback(onFrame)
          a.frameSync = true
        }
        a.materials.forEach(m => { m.uniforms.uHalfPx.value = 1 / v.videoHeight })
      }, { once: true })
      v.load()
    } else {
      loader.load(item, tex => ready(tex, tex.image.width, tex.image.height))
    }
    return a
  })

  const meshes = Array.from({ length: N }, (_, i) => {
    const a = assets[i % N_REAL]
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader: mode === 'video' ? videoFragment : imageFragment,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTexture: { value: a.texture || blank },
        uImageRes: { value: a.res },
        uReady: { value: a.texture ? 1 : 0 },
        uPlaneRes: { value: new THREE.Vector2(1, 1) },
        uOffset: { value: 0 },
        uCurveR: { value: 1000 },
        uY: { value: 0 },
        uLight: { value: new THREE.Vector2() },
        uVelocity: { value: 0 },
        uActive: { value: 0 },
        uRadius: { value: 0 },
        uFlat: { value: flat ? 1 : 0 },
        uBillboard: { value: billboard ? 1 : 0 },
        uScale: { value: 1 },
        uFade: { value: 1 },
        uStacked: { value: mode === 'video' && items[i % N_REAL].stacked ? 1 : 0 },
        uHalfPx: { value: 0.002 },
        uDim: { value: dim ? 1 : 0 },
        uSpec: { value: spec ? 1 : 0 },
      },
    })
    a.materials.push(material)
    const mesh = new THREE.Mesh(geometry, material)
    mesh.frustumCulled = false // la géométrie est déplacée dans le shader
    group.add(mesh)
    return mesh
  })

  // ---- Dimensions ----
  function onResize() {
    vw = el.clientWidth
    vh = el.clientHeight
    isMobile = window.innerWidth < 768
    unit = vw / (isMobile ? 390 : 1536)
    // 1 unité 3D = 1 pixel CSS à z = 0 ; une perspective donnée suit la taille de l'écran
    const persp = isMobile && o.mobilePerspective ? o.mobilePerspective : o.perspective && perspective
    const dist = persp ? persp * unit : 1400
    camera.position.z = dist
    camera.fov = (2 * Math.atan(vh / 2 / dist) * 180) / Math.PI
    camera.aspect = vw / vh
    camera.updateProjectionMatrix()
    renderer.setSize(vw, vh, false)
    forceRender = true
  }

  // Zones réservées (px) en haut / en bas de la section, ex. un titre : les cartes se placent
  // et se dimensionnent dans l'espace restant, sans jamais toucher ce qui est réservé
  const reserved = () => ({ top: o.reserveTop?.() || 0, bottom: o.reserveBottom?.() || 0 })

  function sizes() {
    const s = slide[isMobile ? 'mobile' : 'desktop']
    const r = reserved()
    const avail = r.top || r.bottom ? Math.max(vh * 0.3, vh - r.top - r.bottom) / vh : 1
    const u = Math.min(unit, (vh * maxHeight * avail) / s.height) // tient dans les écrans peu hauts
    return { width: s.width * u, height: s.height * u, step: (s.width + s.gap) * u }
  }

  const offsetY = () => {
    const r = reserved()
    return (isMobile ? 0 : offY) * unit + (r.bottom - r.top) / 2 // centré dans l'espace libre
  }
  const realIndexOf = p => mod(Math.round(p), N) % N_REAL
  const goTo = p => { target = p }

  // ---- Pavé tactile : suit le geste en direct, puis se cale sur une carte ----
  function scheduleSnap() {
    clearTimeout(snapTimer)
    if (wheelBase === null) wheelBase = Math.round(pos)
    snapTimer = setTimeout(() => {
      const diff = target - wheelBase
      const steps = Math.abs(diff) > 0.06 ? Math.sign(diff) * Math.max(1, Math.round(Math.abs(diff))) : 0
      goTo(wheelBase + steps)
      wheelBase = null
    }, snapDelay)
  }

  function onWheel(e) {
    const f = e.deltaMode === 1 ? 16 : 1
    const dx = e.deltaX * f
    const dy = e.deltaY * f
    // Geste surtout vertical : Lenis fait défiler la page
    if (Math.abs(dx) <= Math.abs(dy) * 0.8 && !e.shiftKey) return
    e.preventDefault()
    e.stopPropagation() // Lenis ne voit pas ce geste horizontal
    const delta = e.shiftKey && !dx ? dy : dx
    target += (delta * wheelSensitivity) / sizes().step
    scheduleSnap()
  }

  function onKey(e) {
    if (!inView || document.querySelector('.modal.active') || document.documentElement.classList.contains('pstory-open')) return
    if (e.key === 'ArrowRight') goTo(Math.round(target) + 1)
    if (e.key === 'ArrowLeft') goTo(Math.round(target) - 1)
    if (e.key === 'Enter' && onOpen) onOpen(realIndexOf(target))
  }

  // 0 = carte centrale, -1 / 1 = voisine, null = rien
  function hitTest(clientX, clientY) {
    const r = cv.getBoundingClientRect()
    const x = clientX - r.left
    const y = clientY - r.top
    const { width, height } = sizes()
    const cx = vw / 2
    const cy = vh / 2 - offsetY()
    if (Math.abs(y - cy) > height / 2) return null
    if (Math.abs(x - cx) <= width / 2) return 0
    return x < cx ? -1 : 1
  }

  function onPointerDown(e) {
    if (e.button !== undefined && e.button !== 0) return
    clearTimeout(snapTimer)
    wheelBase = null
    drag = { x: e.clientX, y: e.clientY, start: target, moved: 0, vx: 0, lastX: e.clientX, lastT: performance.now() }
  }

  function onPointerMove(e) {
    const r = cv.getBoundingClientRect()
    const nx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1)
    const ny = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1)
    if (tilt) {
      tiltTX = ny * 0.06
      tiltTY = nx * 0.08
    }
    if (spec) {
      lightTX = nx
      lightTY = -ny
    }

    if (drag) {
      const now = performance.now()
      const dt = Math.max(1, now - drag.lastT)
      drag.vx = drag.vx * 0.7 + ((e.clientX - drag.lastX) / dt) * 0.3 // vitesse lissée (px/ms)
      drag.lastX = e.clientX
      drag.lastT = now
      const dx = e.clientX - drag.x
      const dy = e.clientY - drag.y
      drag.moved = Math.max(drag.moved, Math.abs(dx), Math.abs(dy))
      // Verrouillage d'axe : un geste vertical fait défiler la page, pas le carrousel
      if (!drag.axis && drag.moved > 8) drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
      if (drag.axis === 'y') return
      // Sur téléphone, le doigt déplace moins (moins sensible)
      target = drag.start - (dx * (isMobile ? 0.8 : 1.3)) / sizes().step
    } else if (inView) {
      cv.style.cursor = onOpen && hitTest(e.clientX, e.clientY) === 0 ? 'pointer' : ''
    }
  }

  function onPointerUp(e) {
    if (!drag) return
    const { moved, vx, lastT, axis, start } = drag
    drag = null
    if (axis === 'y') return goTo(Math.round(start))
    if (moved < 6) {
      const hit = hitTest(e.clientX, e.clientY)
      const current = Math.round(pos)
      if (hit === 0 && onOpen) return onOpen(realIndexOf(current))
      if (hit === -1 || hit === 1) return goTo(current + hit)
    }
    // Élan : un geste rapide lance vers la carte suivante
    const v = performance.now() - lastT > 80 ? 0 : vx
    let next = Math.round(target - (v * flick * (isMobile ? 0.45 : 1.3)) / sizes().step)
    // Téléphone : au plus un maillot par geste
    if (isMobile) next = clamp(next, Math.round(start) - 1, Math.round(start) + 1)
    goTo(next)
  }

  function onPointerCancel() {
    if (!drag) return
    drag = null
    goTo(Math.round(target))
  }

  // ---- Rendu ----
  if (arc) arc.setAttribute('stroke-dasharray', `${segment} 200`)
  function updateProgress() {
    if (!arc) return
    const progress = N_REAL > 1 ? clamp(mod(pos + 0.5, N_REAL) - 0.5, 0, N_REAL - 1) / (N_REAL - 1) : 0
    if (Math.abs(progress - lastProgress) > 0.001) {
      lastProgress = progress
      arc.setAttribute('stroke-dashoffset', (-progress * (100 - segment)).toFixed(2))
    }
  }

  function layout() {
    const card = sizes()
    const curveR = card.step * (isMobile && o.mobileCurve ? o.mobileCurve : curve)
    const v = clamp(velocity, -0.12, 0.12)
    const y = offsetY()
    group.rotation.x = tiltX
    group.rotation.y = tiltY
    group.rotation.z = (roll * Math.PI) / 180

    const visible = new Set()
    meshes.forEach((mesh, i) => {
      const offset = wrap(i - pos, N)
      const u = mesh.material.uniforms
      const a = offset * card.step
      u.uPlaneRes.value.set(card.width, card.height)
      u.uOffset.value = a
      u.uCurveR.value = curveR
      u.uY.value = y
      u.uLight.value.set(lightX, lightY)
      u.uVelocity.value = v * -700 * unit
      u.uActive.value = clamp(1 - Math.abs(offset), 0, 1)
      u.uScale.value = sideScale + (1 - sideScale) * u.uActive.value
      const fade = clamp((maxVisible - Math.abs(offset)) / 0.5, 0, 1)
      u.uFade.value = fade
      u.uRadius.value = radius * unit
      // masque les cartes passées derrière le cylindre
      mesh.visible = (Math.abs(a) - card.width / 2) / curveR < hideAngle && fade > 0 && i !== hiddenMesh
      if (mesh.visible || i === hiddenMesh) visible.add(i % N_REAL) // la vidéo du pop-up continue
    })

    assets.forEach((a, i) => {
      if (!a.video) return
      const on = inView && visible.has(i)
      if (on && a.video.paused) a.video.play().catch(() => {})
      else if (!on && !a.video.paused) a.video.pause()
    })
  }

  function tick(now) {
    // Amortissement indépendant de la fréquence d'affichage (60, 120, 144 Hz…)
    const dt = Math.min(64, lastTime ? now - lastTime : 16.67)
    lastTime = now
    const k = 1 - Math.pow(1 - motionLerp, dt / 16.67)

    // Défilement automatique continu (boucle infinie : la dernière carte revient en premier)
    if (autoplay && inView) {
      target += (autoplay * dt) / 1000
      if (pos > N * 1000) { pos -= N * 1000; target -= N * 1000; prevPos -= N * 1000 }
    }

    pos += (target - pos) * k
    if (Math.abs(target - pos) < 0.0004) pos = target
    velocity += (pos - prevPos - velocity) * Math.min(1, 0.2 * (dt / 16.67))
    prevPos = pos
    tiltX += (tiltTX - tiltX) * k
    tiltY += (tiltTY - tiltY) * k
    lightX += (lightTX - lightX) * k
    lightY += (lightTY - lightY) * k
    updateProgress()

    // On ne redessine que si l'image change (vidéos en lecture = rendu continu)
    const videoPlaying = newFrame || assets.some(a => a.video && a.texture && !a.video.paused && !a.frameSync)
    newFrame = false
    const state = [pos, tiltX, tiltY, lightX, lightY, velocity]
    const changed = forceRender || videoPlaying || now - lastRenderAt > 500 || !lastState
      || state.some((s, i) => Math.abs(s - lastState[i]) > 0.0002)
    if (inView && changed) {
      layout()
      renderer.render(scene, camera)
      adaptQuality(now)
      lastState = state
      lastRenderAt = now
      forceRender = false
    }
    rafId = requestAnimationFrame(tick)
  }

  // Qualité adaptative : baisse la résolution une fois si la machine peine
  function adaptQuality(now) {
    const dt = now - prevRenderAt
    prevRenderAt = now
    if (pixelRatio <= 0.85 || dt > 100) return
    frameTimes = frameTimes.concat(dt).slice(-45)
    if (frameTimes.length < 45) return
    const avg = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length
    if (avg > 22) {
      pixelRatio = pixelRatio > 1 ? 1 : 0.85
      renderer.setPixelRatio(pixelRatio)
      renderer.setSize(vw, vh, false)
      frameTimes = []
      forceRender = true
    }
  }

  // Ne dessine (et ne lit les vidéos) que quand la section est à l'écran
  const io = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    if (inView) {
      onVisible?.()
      forceRender = true
    } else {
      assets.forEach(a => a.video?.pause())
    }
  }, { threshold: 0.05 })
  io.observe(el)

  const refresh = () => { forceRender = true }
  const unlockVideos = () => {
    assets.forEach(a => { if (a.video && inView) a.video.play().catch(() => {}) })
  }
  if (mode === 'video') {
    window.addEventListener('touchstart', unlockVideos, { passive: true })
    window.addEventListener('pointerdown', unlockVideos)
  }
  if (interactive) {
    el.addEventListener('wheel', onWheel, { passive: false })
    cv.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerCancel)
    window.addEventListener('keydown', onKey)
  } else {
    cv.style.cursor = 'default'
    cv.style.pointerEvents = 'none'
  }
  window.addEventListener('resize', onResize)
  document.addEventListener('visibilitychange', refresh)
  window.addEventListener('focus', refresh)
  cv.addEventListener('webglcontextrestored', refresh)

  onResize()
  rafId = requestAnimationFrame(tick)

  function destroy() {
    cancelAnimationFrame(rafId)
    clearTimeout(snapTimer)
    io.disconnect()
    el.removeEventListener('wheel', onWheel)
    cv.removeEventListener('pointerdown', onPointerDown)
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerup', onPointerUp)
    window.removeEventListener('pointercancel', onPointerCancel)
    window.removeEventListener('keydown', onKey)
    window.removeEventListener('resize', onResize)
    document.removeEventListener('visibilitychange', refresh)
    window.removeEventListener('focus', refresh)
    window.removeEventListener('touchstart', unlockVideos)
    window.removeEventListener('pointerdown', unlockVideos)
    assets.forEach(a => { a.video?.pause(); a.texture?.dispose() })
    meshes.forEach(m => m.material.dispose())
    blank.dispose()
    geometry.dispose()
    renderer.dispose()
  }

  // ---- API pour le pop-up (transition « la carte s'agrandit ») ----
  const api = destroy
  // Rectangle à l'écran de la carte centrale (coordonnées de la fenêtre)
  api.getCenterRect = () => {
    const r = cv.getBoundingClientRect()
    const { width, height } = sizes()
    const cx = r.left + vw / 2
    const cy = r.top + vh / 2 - offsetY()
    return { left: cx - width / 2, top: cy - height / 2, width, height }
  }
  api.hideCenter = hide => {
    hiddenMesh = hide ? mod(Math.round(pos), N) : -1
    forceRender = true
  }
  api.getVideo = i => assets[i % N_REAL]?.video || null
  return api
}
