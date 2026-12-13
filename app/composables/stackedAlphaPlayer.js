// Affiche une vidéo « alpha empilé » (couleur en haut, masque en bas) dans un <canvas> transparent.
// WebGL : léger, fonctionne sur iPhone. Utilise la même <video> que le carrousel (aucun saut d'image).

const VERT = `
attribute vec2 p;
varying vec2 vUv;
void main() { vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }
`
const FRAG = `
precision mediump float;
uniform sampler2D t;
uniform float halfPx;
varying vec2 vUv;
void main() {
  float y = clamp(vUv.y, halfPx, 1.0 - halfPx) * 0.5;
  vec3 c = texture2D(t, vec2(vUv.x, 0.5 + y)).rgb;
  float a = clamp((texture2D(t, vec2(vUv.x, y)).r - 0.03) / 0.94, 0.0, 1.0);
  gl_FragColor = vec4(c * a, a); // alpha prémultiplié (canvas par défaut)
}
`

export function createStackedAlphaPlayer(canvas) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false })
  if (!gl) return { setVideo() {}, start() {}, stop() {}, destroy() {} }

  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
  const prog = gl.createProgram()
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  gl.useProgram(prog)

  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

  const tex = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  const halfPxLoc = gl.getUniformLocation(prog, 'halfPx')

  let video = null, running = false, raf = 0

  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr))
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr))
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    gl.viewport(0, 0, w, h)
  }

  let lastTime = -1, lastW = 0, lastH = 0
  function draw(force = false) {
    if (!video || video.readyState < 2) return
    size()
    // n'envoie une image que si la vidéo a avancé (ou si la taille a changé)
    if (!force && video.currentTime === lastTime && canvas.width === lastW && canvas.height === lastH) return
    lastTime = video.currentTime; lastW = canvas.width; lastH = canvas.height
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video)
    gl.uniform1f(halfPxLoc, 1 / (video.videoHeight || 1800))
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }

  // Vérifie à chaque rafraîchissement d'écran : robuste même si la vidéo se bloque un instant (iPhone)
  function loop() {
    if (!running) return
    if (video?.paused) video.play().catch(() => {})
    draw()
    raf = requestAnimationFrame(loop)
  }

  return {
    setVideo(v) { video = v },
    start() {
      if (running) return
      running = true
      if (video?.paused) video.play().catch(() => {})
      lastTime = -1
      draw(true)
      loop()
    },
    stop() {
      running = false
      cancelAnimationFrame(raf)
    },
    destroy() {
      this.stop()
      gl.deleteTexture(tex)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
    },
  }
}
