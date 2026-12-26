import { Camera } from "./camera"
import type { Point } from "./camera"
import { LIGHTHOUSE_LAMP, MAST_TIP } from "./landmarks"
import { PALETTE, lit } from "./palette"
import type { Scene } from "./scenes"
import { FULL_TURN, clamp } from "./shapes"
import type { Slab } from "./shapes"
import { drawSigns } from "./signs"
import type { Signpost } from "./signs"
import { drawBeams, drawFireflies, drawMoon, drawStars } from "./sky"
import { Spin } from "./spin"
import { surveyTerrain } from "./terrain"
import type { Feature, Terrain } from "./terrain"

type FeatureOf<Kind extends Feature["kind"]> = Extract<Feature, { kind: Kind }>

/** An island that finished rising long ago. */
export const FULLY_RAISED = Infinity

const REST_POSE_SECONDS = 1.2
const FLOWER_HUES = ["white", "swirl", "white"] as const
const BELT_LENGTH = 0.65

/** Comes up fast, overshoots a little, and settles at 1. */
function springUp(progress: number): number {
  const p = clamp(progress)
  return p === 0 ? 0 : 1 + 2.6 * Math.pow(p - 1, 3) + 1.6 * Math.pow(p - 1, 2)
}

/** Draws one scene on one canvas. */
export class Island {
  readonly spin: Spin
  private readonly terrain: Terrain
  private readonly ctx: CanvasRenderingContext2D
  private camera = new Camera({ centerX: 0, centerY: 0, scale: 1 })
  private width = 0
  private height = 0
  private seconds = 0
  /** Seconds since the island began to rise. */
  private age = 0
  private lineWidth = 1

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly scene: Scene,
    private readonly still: boolean,
  ) {
    this.terrain = surveyTerrain(scene.map)
    this.spin = new Spin(still)
    this.ctx = canvas.getContext("2d")!
    this.fitCanvas()
  }

  fitCanvas() {
    const pixelRatio = Math.min(2, window.devicePixelRatio || 1)
    this.width = this.canvas.clientWidth
    this.height = this.canvas.clientHeight
    this.canvas.width = this.width * pixelRatio
    this.canvas.height = this.height * pixelRatio
    this.ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
    this.camera = new Camera(this.scene.frame(this.width, this.height))
    this.lineWidth = Math.max(0.9, this.camera.framing.scale * 0.0062)
  }

  /** How far a finger has to move to turn the island by one radian. */
  get dragRadius(): number {
    return this.camera.framing.scale * 0.9
  }

  isUnder(event: PointerEvent): boolean {
    const bounds = this.canvas.getBoundingClientRect()
    const { centerX, centerY, scale } = this.camera.framing
    const x = event.clientX - bounds.left - centerX
    const y = event.clientY - bounds.top - centerY
    return Math.abs(x) < scale * 1.4 && y < scale * 0.8 && y > -scale * 1.5
  }

  draw(milliseconds: number, age: number) {
    if (this.width === 0) return
    const { ctx, scene } = this
    this.seconds = this.still ? REST_POSE_SECONDS : milliseconds / 1000
    this.age = age
    const heading = scene.sway(this.seconds) + this.spin.angle
    this.camera.faceTo(heading)

    ctx.clearRect(0, 0, this.width, this.height)
    ctx.lineJoin = "round"
    ctx.lineCap = "round"
    ctx.lineWidth = this.lineWidth

    drawStars(ctx, this.width, this.height, this.seconds)
    drawMoon(ctx, scene.moon(this.width, this.height))
    if (age > 0.3) this.drawRipples()
    this.drawGround()
    this.drawFeatures()
    if (scene.lamp) this.drawLamp()
    else if (age > 3) drawFireflies(ctx, this.camera, this.seconds)
    if (scene.signs) {
      drawSigns(ctx, this.camera, this.signposts(), {
        width: this.width,
        heading,
        seconds: this.seconds,
        age,
        still: this.still,
      })
    }
  }

  private landmarks(): FeatureOf<"landmark">[] {
    return this.terrain.features.filter((feature) => feature.kind === "landmark")
  }

  private signposts(): Signpost[] {
    return this.landmarks().map(({ id, x, z }) => ({ id, x, z, ground: this.terrain.surface }))
  }

  private drawLamp() {
    const lighthouse = this.landmarks().find(({ id }) => id === "blog")
    if (!lighthouse) return
    const lamp = this.camera.project(
      lighthouse.x,
      lighthouse.z,
      this.terrain.surface + LIGHTHOUSE_LAMP,
    )
    drawBeams(this.ctx, lamp, this.camera.framing.scale, this.seconds)
  }

  private drawRipples() {
    const { ctx } = this
    const shore = this.terrain.ground[0].footprint
    const reach = 5 * this.scene.rippleGap
    ctx.strokeStyle = PALETTE.sea
    for (let ripple = 0; ripple < 5; ripple++) {
      const distance = ((ripple + this.seconds * 0.14) % 5) * this.scene.rippleGap
      ctx.globalAlpha = Math.max(0, 0.85 * (1 - distance / reach))
      ctx.setLineDash([8 + ripple * 4, 7 + ripple * 6])
      const size = 1.07 + distance
      this.trace(shore.map(([x, z]) => this.camera.project(x * size, z * size, 0)))
      ctx.stroke()
    }
    ctx.setLineDash([])
    ctx.globalAlpha = 1
  }

  private drawGround() {
    this.terrain.ground.forEach((layer, i) => {
      const size = springUp((this.age - 0.5 - i * 0.11) / 0.45)
      if (size > 0) this.drawSlab(layer, 0, 0, 0, size, 1)
    })
  }

  private drawFeatures() {
    const farthestFirst = [...this.terrain.features].sort(
      (a, b) => this.camera.nearness(a.x, a.z) - this.camera.nearness(b.x, b.z),
    )
    for (const feature of farthestFirst) {
      const size = springUp((this.age - feature.appears) / 0.5)
      if (size <= 0) continue
      switch (feature.kind) {
        case "flower":
          this.drawFlower(feature, size)
          break
        case "tree":
          this.drawTree(feature, size)
          break
        case "hill":
          this.drawHill(feature, size)
          break
        case "landmark":
          this.drawLandmark(feature)
          break
      }
    }
  }

  private breeze(x: number): number {
    return Math.sin(this.seconds * 1.6 + x * 5)
  }

  private drawFlower({ x, z, variety }: FeatureOf<"flower">, size: number) {
    const { ctx } = this
    const breeze = this.breeze(x)
    const radius = this.camera.framing.scale * 0.03 * size
    const root = this.camera.project(x, z, this.terrain.surface)
    const [headX, headY] = this.camera.project(x, z, this.terrain.surface + 0.13 * size)
    const leaningX = headX + breeze * radius * 0.4

    ctx.strokeStyle = PALETTE.stem
    ctx.beginPath()
    ctx.moveTo(...root)
    ctx.quadraticCurveTo(root[0], headY, leaningX, headY)
    ctx.stroke()

    ctx.fillStyle = PALETTE[FLOWER_HUES[variety]]
    for (let petal = 0; petal < 5; petal++) {
      const angle = (petal / 5) * FULL_TURN + breeze * 0.3
      ctx.beginPath()
      ctx.arc(
        leaningX + Math.cos(angle) * radius,
        headY + Math.sin(angle) * radius,
        radius * 0.72,
        0,
        FULL_TURN,
      )
      ctx.fill()
    }
    ctx.fillStyle = PALETTE.lamp
    ctx.beginPath()
    ctx.arc(leaningX, headY, radius * 0.62, 0, FULL_TURN)
    ctx.fill()
  }

  private drawTree({ x, z, slabs }: FeatureOf<"tree">, size: number) {
    const stretch = size * (1 + 0.03 * this.breeze(x))
    for (const slab of slabs) this.drawSlab(slab, x, z, this.terrain.surface, size, stretch)
  }

  private drawHill(hill: FeatureOf<"hill">, size: number) {
    const breath = 1 + 0.012 * Math.sin(this.seconds * 1.3 + hill.x * 4)
    for (const slab of hill.slabs) {
      this.drawSlab(slab, hill.x, hill.z, this.terrain.surface, size, size * breath)
    }
    if (size > 0.9 && hill.radius > 0.3) this.drawSwirl(hill, breath)
  }

  /** A spiral painted over the top of a hill, leaving out the part that faces away. */
  private drawSwirl({ x, z, radius, height }: FeatureOf<"hill">, breath: number) {
    const { ctx } = this
    ctx.strokeStyle = PALETTE.swirl
    ctx.lineWidth = this.lineWidth * 1.9
    ctx.beginPath()
    let drawing = false
    for (let step = 0; step <= 70; step++) {
      const along = step / 70
      const angle = along * FULL_TURN * 2.1 + x * 3
      const reach = 0.07 + along * 0.5
      const acrossX = Math.cos(angle) * reach
      const acrossZ = Math.sin(angle) * reach
      const rise = Math.sqrt(1 - reach * reach)
      const facesViewer = this.camera.nearness(acrossX, acrossZ) * 0.86 + rise * 0.5 >= 0.12
      if (facesViewer) {
        const spot = this.camera.project(
          x + acrossX * radius,
          z + acrossZ * radius,
          this.terrain.surface + rise * height * 1.02 * breath,
        )
        if (drawing) ctx.lineTo(...spot)
        else ctx.moveTo(...spot)
      }
      drawing = facesViewer
    }
    ctx.stroke()
    ctx.lineWidth = this.lineWidth
  }

  private drawLandmark({ id, x, z, slabs, appears }: FeatureOf<"landmark">) {
    const drop = (1 - clamp((this.age - appears) / 0.32)) * 0.8
    const ground = this.terrain.surface + drop
    const farthestFirst = slabs
      .map((slab) => this.setInMotion(slab))
      .sort((a, b) => a.order - b.order)
    for (const { slab } of farthestFirst) this.drawSlab(slab, x, z, ground, 1, 1)
    if (id === "dispatch" && this.age > 3) this.drawRadioWaves(x, z, ground)
  }

  /** Moves crates along their belt and gates up and down, and says when to draw each slab. */
  private setInMotion(slab: Slab): { slab: Slab; order: number } {
    if (slab.beltPosition !== undefined) {
      const along = (slab.beltPosition * 0.13 + this.seconds * 0.06) % BELT_LENGTH
      const offset = along - BELT_LENGTH / 2
      return { slab: { ...slab, offset }, order: 1 - this.camera.sideways * offset }
    }
    if (slab.opens) {
      const lift = 0.17 * Math.max(0, Math.sin(this.seconds * 1.3))
      return {
        slab: { ...slab, bottom: slab.bottom + lift, top: slab.top + lift },
        order: 0.5,
      }
    }
    return { slab, order: slab.bottom * 10 + this.camera.sideways * (slab.offset ?? 0) }
  }

  private drawRadioWaves(x: number, z: number, ground: number) {
    const { ctx } = this
    const { scale } = this.camera.framing
    const [tipX, tipY] = this.camera.project(x, z, ground + MAST_TIP)
    ctx.strokeStyle = PALETTE.lamp
    for (let wave = 0; wave < 3; wave++) {
      const spread = (this.seconds * 0.55 + wave / 3) % 1
      ctx.globalAlpha = 1 - spread
      ctx.beginPath()
      ctx.ellipse(
        tipX,
        tipY,
        scale * (0.07 + spread * 0.2),
        scale * (0.035 + spread * 0.1),
        0,
        0,
        FULL_TURN,
      )
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  }

  private drawSlab(
    slab: Slab,
    x: number,
    z: number,
    ground: number,
    size: number,
    stretch: number,
  ) {
    const { ctx } = this
    const middleX = x + (slab.offset ?? 0) * size
    const ringAt = (height: number) =>
      slab.footprint.map(([cornerX, cornerZ]) =>
        this.camera.project(
          middleX + cornerX * size,
          z + cornerZ * size,
          ground + height * stretch,
        ),
      )
    const foot = ringAt(slab.bottom)
    const rim = ringAt(slab.top)

    ctx.lineWidth = 0.7
    foot.forEach((footStart, i) => {
      const next = (i + 1) % foot.length
      const footEnd = foot[next]
      const alongX = footEnd[0] - footStart[0]
      const alongY = footEnd[1] - footStart[1]
      const facesAway =
        alongX * (rim[i][1] - footStart[1]) - alongY * (rim[i][0] - footStart[0]) <= 0
      if (facesAway) return

      const slope = alongY / (Math.hypot(alongX, alongY) || 1)
      const sunlight = clamp(0.55 - slope * 0.5)
      ctx.fillStyle = lit(slab.hue, 0.1 + sunlight * 0.34)
      ctx.strokeStyle = ctx.fillStyle
      this.trace([
        [footStart[0], footStart[1] + 0.7],
        [footEnd[0], footEnd[1] + 0.7],
        rim[next],
        rim[i],
      ])
      ctx.fill()
      ctx.stroke()
    })

    ctx.lineWidth = this.lineWidth
    ctx.fillStyle = lit(slab.hue, 0.34)
    ctx.strokeStyle = PALETTE[slab.hue]
    this.trace(rim)
    ctx.fill()
    ctx.stroke()
  }

  private trace(points: Point[]) {
    const { ctx } = this
    ctx.beginPath()
    points.forEach((point, i) => (i === 0 ? ctx.moveTo(...point) : ctx.lineTo(...point)))
    ctx.closePath()
  }
}
