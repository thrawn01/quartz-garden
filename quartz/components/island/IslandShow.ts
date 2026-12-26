import { FULLY_RAISED, Island } from "./Island"
import type { Scene } from "./scenes"

/** What the island is doing while it rises from the sea, and when each step starts. */
const RAISING_STEPS: [seconds: number, step: string][] = [
  [0.1, "$ ./island up"],
  [0.6, "raising the ground"],
  [1.1, "rounding off the hills"],
  [1.8, "planting trees"],
  [2.3, "setting up the projects"],
  [3.7, "hanging the signs"],
]
const RAISED_AFTER = 4.8

const FRAME_MS = 32
const FRAME_MS_WHILE_TURNING = 12

/** Keeps an island moving on the page: raises it, lets readers spin it, and rests when unseen. */
export class IslandShow {
  /** Called with the current step while the island rises, and with null once it is up. */
  onStep: (step: string | null) => void = () => {}

  private readonly island: Island
  private readonly still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  private readonly listeners = new AbortController()
  private readonly resizing: ResizeObserver
  private readonly watching: IntersectionObserver
  private age: number
  private visible = true
  private stale = true
  private lastFrame = performance.now()
  private frame = 0

  constructor(
    private readonly canvas: HTMLCanvasElement,
    scene: Scene,
  ) {
    this.island = new Island(canvas, scene, this.still)
    this.age = scene.raised === "already" || this.still ? FULLY_RAISED : 0

    this.resizing = new ResizeObserver(() => {
      this.island.fitCanvas()
      this.island.draw(performance.now(), this.age)
    })
    this.resizing.observe(canvas)
    this.watching = new IntersectionObserver((entries) => {
      this.visible = entries[entries.length - 1].isIntersecting
    })
    this.watching.observe(canvas)

    this.listenForSpins()
    // Signs are measured in this font, so draw again once it is here
    document.fonts.load('15px "Share Tech Mono"').then(() => (this.stale = true))
    this.frame = requestAnimationFrame(this.tick)
  }

  get rising(): boolean {
    return this.age !== FULLY_RAISED
  }

  raise() {
    this.age = this.still ? FULLY_RAISED : 0
    this.reportStep()
  }

  finishRaising() {
    this.age = FULLY_RAISED
    this.stale = true
    this.reportStep()
  }

  spin() {
    this.island.spin.whirlOnce()
    this.stale = true
  }

  stop() {
    cancelAnimationFrame(this.frame)
    this.listeners.abort()
    this.resizing.disconnect()
    this.watching.disconnect()
  }

  reportStep() {
    const reached = RAISING_STEPS.filter(([seconds]) => seconds <= this.age)
    this.onStep(this.rising ? (reached[reached.length - 1]?.[1] ?? "") : null)
  }

  private tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick)
    const { spin } = this.island
    const elapsed = now - this.lastFrame
    if (elapsed < (spin.turning ? FRAME_MS_WHILE_TURNING : FRAME_MS)) return
    const seconds = Math.min(0.1, elapsed / 1000)
    this.lastFrame = now

    spin.coast(seconds)
    if (this.rising) {
      this.age += seconds
      if (this.age > RAISED_AFTER) this.age = FULLY_RAISED
      this.reportStep()
    }

    if (!this.visible || (this.still && !this.stale)) return
    this.stale = false
    this.island.draw(now, this.age)
  }

  /** Sideways drags turn the island. Up-and-down swipes are left to scroll the page. */
  private listenForSpins() {
    const { canvas, island } = this
    const { signal } = this.listeners
    canvas.style.touchAction = "pan-y"

    canvas.addEventListener(
      "pointerdown",
      (event) => {
        if (event.button !== 0 || !island.isUnder(event)) return
        island.spin.grab(event)
        canvas.setPointerCapture(event.pointerId)
        canvas.style.cursor = "grabbing"
      },
      { signal },
    )
    canvas.addEventListener(
      "pointermove",
      (event) => {
        if (island.spin.holdsPointer(event)) {
          island.spin.drag(event, island.dragRadius)
          this.stale = true
        } else {
          canvas.style.cursor = island.isUnder(event) ? "grab" : ""
        }
      },
      { signal },
    )
    for (const ending of ["pointerup", "pointercancel"] as const) {
      canvas.addEventListener(
        ending,
        (event) => {
          island.spin.release(event, ending === "pointercancel")
          canvas.style.cursor = ""
          this.stale = true
        },
        { signal },
      )
    }
  }
}
