import type { Hue } from "./palette"

export const FULL_TURN = Math.PI * 2

/** A corner of a footprint, on the ground. */
export type Corner = [x: number, z: number]

/**
 * A flat slab with straight sides. Everything on the island is a stack of slabs,
 * which is what gives it the look of a contour map.
 */
export interface Slab {
  footprint: Corner[]
  bottom: number
  top: number
  hue: Hue
  /** Sideways distance from the middle of the thing the slab belongs to. */
  offset?: number
  /** Position on a conveyor belt, for slabs that ride one. */
  beltPosition?: number
  /** Whether the slab opens and closes, like a gate. */
  opens?: boolean
}

export const clamp = (value: number, low = 0, high = 1): number =>
  Math.max(low, Math.min(high, value))

/** The same "random" number between 0 and 1 for the same seed, every time. */
export function scatter(seed: number): number {
  const noise = Math.sin(seed * 91.7 + 3.1) * 43758.5
  return noise - Math.floor(noise)
}

export function round(corners: number, radiusX: number, radiusZ = radiusX): Corner[] {
  return coastline(corners, radiusX, radiusZ, 0, 0)
}

/** A closed curve that wanders in and out, so land doesn't look drawn with a compass. */
export function coastline(
  corners: number,
  radiusX: number,
  radiusZ: number,
  wander: number,
  seed: number,
): Corner[] {
  return Array.from({ length: corners }, (_, i) => {
    const angle = (i / corners) * FULL_TURN
    const reach =
      1 + wander * (Math.sin(3 * angle + seed) + 0.55 * Math.sin(5 * angle + seed * 2.3))
    return [Math.cos(angle) * radiusX * reach, Math.sin(angle) * radiusZ * reach]
  })
}

export function box(halfWidth: number, halfDepth: number): Corner[] {
  return [
    [-halfWidth, -halfDepth],
    [halfWidth, -halfDepth],
    [halfWidth, halfDepth],
    [-halfWidth, halfDepth],
  ]
}

export function hillside(radius: number, height: number): Slab[] {
  const bands = Math.max(4, Math.round(height * 15))
  return Array.from({ length: bands }, (_, band) => {
    const low = ((band / bands) * FULL_TURN) / 4
    const high = (((band + 1) / bands) * FULL_TURN) / 4
    const reach = radius * Math.cos(low)
    return {
      footprint: coastline(30, reach, reach, 0.025, band * 0.3),
      bottom: height * Math.sin(low),
      top: height * Math.sin(high),
      hue: band % 2 ? "hillBand" : "hill",
    }
  })
}

export function ball(radius: number, middle: number, bands: number, hue: Hue, squash = 1): Slab[] {
  return Array.from({ length: bands }, (_, band) => {
    const latitude = (((band + 0.5) / bands) * FULL_TURN) / 2 - FULL_TURN / 4
    return {
      footprint: round(14, radius * Math.cos(latitude)),
      bottom: middle + ((band / bands) * 2 - 1) * radius * squash,
      top: middle + (((band + 1) / bands) * 2 - 1) * radius * squash,
      hue,
    }
  })
}

export const moveSideways = (slabs: Slab[], offset: number): Slab[] =>
  slabs.map((slab) => ({ ...slab, offset }))

/** Slabs of equal height piled up in alternating colours. */
export function stripes(
  count: number,
  base: number,
  thickness: number,
  footprint: (stripe: number) => Corner[],
  [first, second]: [Hue, Hue],
): Slab[] {
  return Array.from({ length: count }, (_, stripe) => ({
    footprint: footprint(stripe),
    bottom: base + stripe * thickness,
    top: base + (stripe + 1) * thickness,
    hue: stripe % 2 ? second : first,
  }))
}
