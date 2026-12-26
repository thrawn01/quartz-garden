export type Point = [x: number, y: number]

/** Where the island sits on its canvas, in CSS pixels. */
export interface Framing {
  centerX: number
  centerY: number
  scale: number
}

const VIEWING_DISTANCE = 7

/** Looks down on the island from the front, and walks round it as the heading changes. */
export class Camera {
  private cos = 1
  private sin = 0

  constructor(readonly framing: Framing) {}

  faceTo(heading: number) {
    this.cos = Math.cos(heading)
    this.sin = Math.sin(heading)
  }

  /** How near a spot on the ground is to the viewer. Larger is nearer. */
  nearness(x: number, z: number): number {
    return x * this.sin + z * this.cos
  }

  /** How much of a sideways offset points towards the viewer. */
  get sideways(): number {
    return this.sin
  }

  project(x: number, z: number, height: number): Point {
    const across = x * this.cos - z * this.sin
    const near = this.nearness(x, z)
    const { centerX, centerY, scale } = this.framing
    const perspective = (VIEWING_DISTANCE / (VIEWING_DISTANCE - near * 0.86 - height * 0.5)) * scale
    return [centerX + across * perspective, centerY + (near * 0.5 - height * 0.86) * perspective]
  }
}
