/**
 * Pixel trail: draws a <video> into a WebGL canvas and pixelates it along the
 * pointer's path. The trail lives in a small 2D "mask" canvas that fades every
 * frame; the shader reads it to pick a block size per tile, so fresh trail
 * breaks into large blocks that refine back to the clean image as it fades.
 *
 * Block sizes are powers of two inside a fixed 64px tile, so neighbouring
 * blocks of different sizes always line up (a quadtree look, not mush).
 */

const VERTEX = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`

const FRAGMENT = `
precision mediump float;
uniform sampler2D uVideo;
uniform sampler2D uMask;
uniform vec2 uRes;       // canvas size in device pixels
uniform vec2 uVideoSize; // intrinsic video size
uniform float uTile;     // tile size in device pixels (largest block)
uniform float uLevels;   // how many block sizes, each half the one above
uniform float uStyle;    // 0 frost, 1 chalk, 2 bone, 3 snow
varying vec2 vUv;

// object-fit: cover, matching the plain <video> underneath.
vec2 cover(vec2 uv) {
  float screenAspect = uRes.x / uRes.y;
  float videoAspect = uVideoSize.x / uVideoSize.y;
  vec2 scale = screenAspect > videoAspect
    ? vec2(1.0, videoAspect / screenAspect)
    : vec2(screenAspect / videoAspect, 1.0);
  return (uv - 0.5) * scale + 0.5;
}

vec3 video(vec2 screenUv) {
  vec2 uv = cover(screenUv);
  return texture2D(uVideo, vec2(uv.x, 1.0 - uv.y)).rgb;
}

void main() {
  vec2 px = vUv * uRes;

  // One mask read per tile decides how far that tile breaks up.
  vec2 tileCenter = (floor(px / uTile) + 0.5) * uTile;
  // The mask canvas is uploaded top row first, while gl pixels count from the bottom.
  float m = texture2D(uMask, vec2(tileCenter.x / uRes.x, 1.0 - tileCenter.y / uRes.y)).a;

  // Level 0 is the clean image; levels 1..uLevels double the block up to the tile.
  float level = floor(clamp(m, 0.0, 0.999) * (uLevels + 1.0));
  if (level < 1.0) {
    gl_FragColor = vec4(video(vUv), 1.0);
    return;
  }
  float block = uTile / pow(2.0, uLevels - level);
  vec2 cell = floor(px / block);
  vec2 center = (cell + 0.5) * block;
  vec3 color = video(center / uRes);

  // Posterize brightness only, so each block keeps the colour ratios of the
  // video. Quantizing every channel separately splits the cool blue-greys of
  // the lake into blue and purple bands (the old iridescence).
  float k = level / uLevels; // finest blocks .. 1 (largest)
  float steps = mix(12.0, 5.0, k);
  float l = dot(color, vec3(0.299, 0.587, 0.114));
  float ql = floor(l * steps + 0.5) / steps;
  color = clamp(color * (ql / max(l, 0.02)), 0.0, 1.0);
  l = ql;

  vec2 f = fract(px / block);
  float edge = min(step(f.x, 1.0 / block) + step(f.y, 1.0 / block), 1.0);
  vec3 white = vec3(1.0);

  if (uStyle < 0.5) {
    // frost: a veil of white over softly desaturated blocks, white grid lines.
    color = mix(vec3(l), color, 0.65);
    color = mix(color, white, 0.10 + 0.14 * k);
    color = mix(color, white, edge * 0.30);
  } else if (uStyle < 1.5) {
    // chalk: highlights burn out to white, shadows keep the lake's colour.
    float hi = smoothstep(0.35, 0.85, l);
    color = mix(color, white, hi * (0.55 + 0.35 * k));
    color = mix(color, white, edge * 0.16);
  } else if (uStyle < 2.5) {
    // bone: near-monochrome warm white, darks pulled from the video.
    vec3 bone = vec3(1.0, 0.97, 0.90) * (0.30 + 0.85 * l);
    color = mix(color, bone, 0.80);
    color = mix(color, white, edge * 0.22);
  } else {
    // snow: the video barely changes; blocks lighten as they grow.
    color = mix(color, white, 0.06 + 0.22 * k * k);
    color = mix(color, white, edge * 0.12);
  }

  gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}`

export type TrailStyle = 'frost' | 'chalk' | 'bone' | 'snow'
export const TRAIL_STYLES: readonly TrailStyle[] = ['frost', 'chalk', 'bone', 'snow']

export interface PixelTrailOptions {
  /** Largest block size in CSS pixels. */
  tile?: number
  /** Number of block sizes; the smallest is tile / 2^(levels - 1). */
  levels?: number
  /** Trail brush radius in CSS pixels. */
  radius?: number
  /** Opacity of each brush stamp (0..1): how quickly the trail reaches the largest block. */
  strength?: number
  /** Fraction of the trail removed per 60fps frame (0..1); scaled to the real frame time. */
  fade?: number
  /** How the broken-up blocks are coloured. */
  style?: TrailStyle
}

export const TRAIL_DEFAULTS: Readonly<Required<PixelTrailOptions>> = {
  tile: 72,
  levels: 4,
  radius: 190,
  strength: 0.55,
  fade: 0.03,
  style: 'chalk',
}

const MIN_BLOCK = 2 // CSS pixels; anything finer just looks like the clean video
const MAX_LEVELS = 8

/** Most block sizes a tile can be halved into before they stop being visible. */
export function maxLevels(tile: number): number {
  return Math.min(MAX_LEVELS, Math.max(1, Math.floor(Math.log2(tile / MIN_BLOCK)) + 1))
}

/** Smallest block, in CSS pixels, for a tile split into `levels` sizes. */
export function smallestBlock(tile: number, levels: number): number {
  return tile / 2 ** (Math.min(levels, maxLevels(tile)) - 1)
}

const MASK_SCALE = 1 / 8 // the mask only needs to be coarse

export class PixelTrail {
  private gl: WebGLRenderingContext
  private program: WebGLProgram
  private videoTex: WebGLTexture
  private maskTex: WebGLTexture
  private mask = document.createElement('canvas')
  private maskCtx: CanvasRenderingContext2D
  private uniforms: Record<string, WebGLUniformLocation | null> = {}
  private raf = 0
  private last: { x: number; y: number } | null = null
  private lastMove = 0
  private lastFrame = 0
  private running = false
  private dpr = 1
  private opts: Required<PixelTrailOptions>

  /** Throws if WebGL is unavailable, so callers can fall back to the plain video. */
  constructor(
    private canvas: HTMLCanvasElement,
    private video: HTMLVideoElement,
    options: PixelTrailOptions = {}
  ) {
    this.opts = { ...TRAIL_DEFAULTS, ...options }
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false })
    const ctx = this.mask.getContext('2d')
    if (!gl || !ctx) throw new Error('WebGL unavailable')
    this.gl = gl
    this.maskCtx = ctx

    this.program = link(gl, VERTEX, FRAGMENT)
    gl.useProgram(this.program)
    for (const name of ['uVideo', 'uMask', 'uRes', 'uVideoSize', 'uTile', 'uLevels', 'uStyle'])
      this.uniforms[name] = gl.getUniformLocation(this.program, name)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const aPos = gl.getAttribLocation(this.program, 'aPos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    this.videoTex = texture(gl, gl.LINEAR)
    this.maskTex = texture(gl, gl.LINEAR)
    gl.uniform1i(this.uniforms.uVideo, 0)
    gl.uniform1i(this.uniforms.uMask, 1)

    this.resize()
    window.addEventListener('resize', this.resize)
    window.addEventListener('pointermove', this.onMove, { passive: true })
    document.addEventListener('visibilitychange', this.wake)
  }

  /** Draw one frame. Throws a SecurityError if the video is cross-origin without CORS. */
  renderOnce() {
    this.draw()
  }

  /** Change parameters on a running trail. */
  update(options: PixelTrailOptions) {
    Object.assign(this.opts, options)
    this.wake()
  }

  /** Keep rendering while the video plays; when paused, only while a trail is fading. */
  wake = () => {
    if (this.running || document.hidden) return
    this.running = true
    this.raf = requestAnimationFrame(this.tick)
  }

  destroy() {
    cancelAnimationFrame(this.raf)
    this.running = false
    window.removeEventListener('resize', this.resize)
    window.removeEventListener('pointermove', this.onMove)
    document.removeEventListener('visibilitychange', this.wake)
    this.gl.getExtension('WEBGL_lose_context')?.loseContext()
  }

  private tick = () => {
    this.draw()
    const trailAlive = performance.now() - this.lastMove < 2500
    if (!document.hidden && (!this.video.paused || trailAlive)) {
      this.raf = requestAnimationFrame(this.tick)
    } else {
      this.running = false
      this.lastFrame = 0
    }
  }

  private resize = () => {
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const w = Math.round(window.innerWidth * this.dpr)
    const h = Math.round(window.innerHeight * this.dpr)
    this.canvas.width = w
    this.canvas.height = h
    this.mask.width = Math.max(1, Math.round(window.innerWidth * MASK_SCALE))
    this.mask.height = Math.max(1, Math.round(window.innerHeight * MASK_SCALE))
    this.gl.viewport(0, 0, w, h)
    this.wake()
  }

  private onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
    const p = { x: e.clientX * MASK_SCALE, y: e.clientY * MASK_SCALE }
    const ctx = this.maskCtx
    const r = this.opts.radius * MASK_SCALE
    const from = this.last ?? p
    // Stamp along the segment so fast moves leave a continuous trail.
    const dist = Math.hypot(p.x - from.x, p.y - from.y)
    const stamps = Math.max(1, Math.ceil(dist / (r * 0.35)))
    for (let i = 1; i <= stamps; i++) {
      const x = from.x + ((p.x - from.x) * i) / stamps
      const y = from.y + ((p.y - from.y) * i) / stamps
      const g = ctx.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, `rgba(0,0,0,${this.opts.strength})`)
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.fillRect(x - r, y - r, r * 2, r * 2)
    }
    this.last = p
    this.lastMove = performance.now()
    this.wake()
  }

  private draw() {
    const { gl, video, maskCtx, mask } = this

    // Fade the trail by elapsed time, so it lasts as long at 30fps as at 120fps.
    const now = performance.now()
    const frames = this.lastFrame ? Math.min((now - this.lastFrame) / (1000 / 60), 6) : 1
    this.lastFrame = now
    const fade = 1 - Math.pow(1 - this.opts.fade, frames)
    maskCtx.globalCompositeOperation = 'destination-out'
    maskCtx.fillStyle = `rgba(0,0,0,${fade})`
    maskCtx.fillRect(0, 0, mask.width, mask.height)
    maskCtx.globalCompositeOperation = 'source-over'
    if (now - this.lastMove > 120) this.last = null

    if (video.readyState < video.HAVE_CURRENT_DATA) return

    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, this.videoTex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, this.maskTex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask)

    gl.uniform2f(this.uniforms.uRes, this.canvas.width, this.canvas.height)
    gl.uniform2f(this.uniforms.uVideoSize, video.videoWidth, video.videoHeight)
    gl.uniform1f(this.uniforms.uTile, this.opts.tile * this.dpr)
    const levels = Math.min(this.opts.levels, maxLevels(this.opts.tile))
    gl.uniform1f(this.uniforms.uLevels, levels)
    gl.uniform1f(this.uniforms.uStyle, TRAIL_STYLES.indexOf(this.opts.style))
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
}

function texture(gl: WebGLRenderingContext, filter: number) {
  const tex = gl.createTexture()
  if (!tex) throw new Error('texture')
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
  return tex
}

function link(gl: WebGLRenderingContext, vs: string, fs: string) {
  const program = gl.createProgram()
  if (!program) throw new Error('program')
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) throw new Error('shader')
    gl.shaderSource(shader, src)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(shader) ?? 'shader compile failed')
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(program) ?? 'program link failed')
  return program
}
