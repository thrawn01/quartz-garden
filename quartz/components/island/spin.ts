import { FULL_TURN, clamp } from "./shapes"

const SECONDS_PER_WHIRL = 2.6
const FASTEST_FLICK = 9
const DRAG_THRESHOLD = 6
const LONGEST_TAP_MS = 500
const FLICK_WINDOW_MS = 90

interface Hold {
  pointer: number
  startX: number
  startedAt: number
  lastX: number
  lastAt: number
  dragged: boolean
  /** The hold stopped an island that was already turning. */
  caughtMidSpin: boolean
}

/** What the reader has done to the island: dragged it, flicked it, or tapped it for a full turn. */
export class Spin {
  angle = 0
  private speed = 0
  private whirl: { from: number; progress: number } | null = null
  private hold: Hold | null = null

  constructor(private readonly still: boolean) {}

  get turning(): boolean {
    return this.hold !== null || this.whirl !== null || this.speed !== 0
  }

  /** Once round, or an eighth of a turn at once for readers who asked for less motion. */
  whirlOnce() {
    if (this.still) {
      this.angle += FULL_TURN / 8
      return
    }
    this.speed = 0
    this.whirl = { from: this.angle, progress: 0 }
  }

  coast(seconds: number) {
    if (this.whirl) {
      this.whirl.progress = Math.min(1, this.whirl.progress + seconds / SECONDS_PER_WHIRL)
      const eased = (1 - Math.cos(this.whirl.progress * Math.PI)) / 2
      this.angle = this.whirl.from + FULL_TURN * eased
      if (this.whirl.progress === 1) this.whirl = null
    } else if (!this.hold && this.speed !== 0) {
      this.angle += this.speed * seconds
      this.speed *= Math.exp(-1.9 * seconds)
      if (this.still || Math.abs(this.speed) < 0.03) this.speed = 0
    }
  }

  grab(event: PointerEvent) {
    if (this.hold) return
    const caughtMidSpin = this.whirl !== null || Math.abs(this.speed) > 0.3
    this.whirl = null
    this.speed = 0
    this.hold = {
      pointer: event.pointerId,
      startX: event.clientX,
      startedAt: event.timeStamp,
      lastX: event.clientX,
      lastAt: event.timeStamp,
      dragged: false,
      caughtMidSpin,
    }
  }

  holdsPointer(event: PointerEvent): boolean {
    return this.hold?.pointer === event.pointerId
  }

  drag(event: PointerEvent, radius: number) {
    const { hold } = this
    if (!hold || !this.holdsPointer(event)) return
    if (!hold.dragged && Math.abs(event.clientX - hold.startX) < DRAG_THRESHOLD) return
    hold.dragged = true

    const turned = -(event.clientX - hold.lastX) / radius
    const seconds = Math.max(0.004, (event.timeStamp - hold.lastAt) / 1000)
    this.angle += turned
    this.speed = this.speed * 0.6 + clamp(turned / seconds, -FASTEST_FLICK, FASTEST_FLICK) * 0.4
    hold.lastX = event.clientX
    hold.lastAt = event.timeStamp
  }

  /** `cancelled` when the browser took the gesture over, to scroll the page for example. */
  release(event: PointerEvent, cancelled: boolean) {
    const { hold } = this
    if (!hold || !this.holdsPointer(event)) return
    this.hold = null

    const flicked = hold.dragged && event.timeStamp - hold.lastAt <= FLICK_WINDOW_MS
    if (!flicked) this.speed = 0

    const tapped = !hold.dragged && event.timeStamp - hold.startedAt < LONGEST_TAP_MS
    if (tapped && !cancelled && !hold.caughtMidSpin) this.whirlOnce()
  }
}
