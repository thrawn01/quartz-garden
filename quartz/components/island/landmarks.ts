import { ball, box, moveSideways, round, stripes } from "./shapes"
import type { Slab } from "./shapes"

/** A building on the island that stands for one project, or for the blog. */
export interface Landmark {
  name: string
  slabs: Slab[]
  /** Height of the spot the landmark's sign points at. */
  roof: number
}

const radioMast: Slab[] = [
  { footprint: box(0.12, 0.1), bottom: 0, top: 0.08, hue: "stone" },
  ...stripes(6, 0.08, 0.075, () => round(8, 0.024), ["paint", "white"]),
  ...ball(0.05, 0.57, 4, "lamp"),
]

const battlement: Slab[] = [
  { footprint: box(0.032, 0.03), bottom: 0.33, top: 0.4, hue: "tigerStripe" },
]
const stripedTower: Slab[] = [
  ...stripes(6, 0, 0.055, (stripe) => round(16, 0.12 - stripe * 0.004, 0.1), [
    "tigerStripe",
    "shadowStripe",
  ]),
  ...moveSideways(battlement, -0.07),
  ...moveSideways(battlement, 0.07),
]

const queueOfCrates: Slab[] = [
  { footprint: box(0.33, 0.07), bottom: 0, top: 0.06, hue: "stone" },
  ...Array.from(
    { length: 5 },
    (_, beltPosition): Slab => ({
      footprint: box(0.045, 0.045),
      bottom: 0.06,
      top: 0.15,
      hue: "crate",
      beltPosition,
    }),
  ),
]

const gatepost: Slab[] = [
  { footprint: round(12, 0.055), bottom: 0, top: 0.34, hue: "gate" },
  ...ball(0.06, 0.37, 3, "white"),
]
const tollGate: Slab[] = [
  ...moveSideways(gatepost, -0.13),
  ...moveSideways(gatepost, 0.13),
  { footprint: box(0.09, 0.02), bottom: 0.05, top: 0.09, hue: "lamp", opens: true },
]

const gameScreen: Slab[] = [
  { footprint: box(0.16, 0.045), bottom: 0, top: 0.3, hue: "white" },
  { footprint: box(0.11, 0.05), bottom: 0.09, top: 0.24, hue: "screen" },
]

const lighthouse: Slab[] = [
  { footprint: round(14, 0.1), bottom: 0, top: 0.05, hue: "stone" },
  ...stripes(6, 0.05, 0.07, (stripe) => round(14, 0.062 - stripe * 0.004), ["white", "paint"]),
  { footprint: round(14, 0.055), bottom: 0.47, top: 0.49, hue: "shadowStripe" },
  { footprint: round(10, 0.032), bottom: 0.49, top: 0.56, hue: "lamp" },
  ...ball(0.045, 0.57, 3, "paint", 0.7),
]

export const MAST_TIP = 0.57
export const LIGHTHOUSE_LAMP = 0.525

export const LANDMARKS = {
  querator: { name: "Querator", slabs: queueOfCrates, roof: 0.16 },
  tiger: { name: "Tiger", slabs: stripedTower, roof: 0.41 },
  dispatch: { name: "dispatch", slabs: radioMast, roof: 0.63 },
  gubernator: { name: "Gubernator", slabs: tollGate, roof: 0.3 },
  blog: { name: "Blog", slabs: lighthouse, roof: 0.62 },
  superretro: { name: "SuperRetro 16", slabs: gameScreen, roof: 0.31 },
} satisfies Record<string, Landmark>

export type LandmarkId = keyof typeof LANDMARKS
