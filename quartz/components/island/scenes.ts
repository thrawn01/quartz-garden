import type { Framing } from "./camera"
import type { Moon } from "./sky"
import type { IslandMap } from "./terrain"

export interface Scene {
  map: IslandMap
  frame: (width: number, height: number) => Framing
  moon: (width: number, height: number) => Moon
  /** Which way the island faces when nobody is spinning it. */
  sway: (seconds: number) => number
  /** Distance between the ripples round the shore. */
  rippleGap: number
  /** Whether the island is raised from the sea on arrival, or is there already. */
  raised: "on arrival" | "already"
  signs: boolean
  lamp: boolean
}

const isPhone = (width: number) => width < 720

/** The big island on the home page: one landmark for each project, and a lighthouse for the blog. */
export const projectsIsland: Scene = {
  map: {
    radiusX: 1.25,
    radiusZ: 0.98,
    seed: 1.9,
    layers: 4,
    layerInset: 0.055,
    hills: [
      { x: -0.35, z: -0.2, radius: 0.4, height: 0.54 },
      { x: 0.3, z: -0.28, radius: 0.32, height: 0.38 },
      { x: -0.8, z: 0.1, radius: 0.19, height: 0.2 },
    ],
    landmarks: [
      { id: "querator", x: 0.21, z: 0.31 },
      { id: "tiger", x: -0.13, z: 0.58 },
      { id: "dispatch", x: 0.6, z: 0.04 },
      { id: "gubernator", x: 1, z: 0.02 },
      { id: "blog", x: -0.87, z: 0.35 },
      { id: "superretro", x: -0.57, z: 0.42 },
    ],
    trees: [
      [0.63, 0.4],
      [0.75, -0.39],
      [-0.95, -0.16],
      [0.05, -0.61],
      [-0.6, -0.61],
      [0.85, 0.29],
    ],
    treeSize: 0.8,
    flowers: [
      [0.29, 0.61],
      [0.1, 0.76],
      [-0.35, 0.69],
      [0.63, 0.64],
      [0.9, -0.18],
      [-0.71, 0.62],
    ],
  },
  frame: (width, height) =>
    isPhone(width)
      ? { centerX: width / 2, centerY: height * 0.72, scale: Math.min(width * 0.328, 118) }
      : { centerX: width / 2, centerY: height * 0.68, scale: 149 },
  moon: (width, height) =>
    isPhone(width)
      ? { x: width * 0.92, y: height * 0.08, radius: 15 }
      : { x: width * 0.9, y: height * 0.2, radius: Math.min(26, height * 0.1) },
  sway: (seconds) => 0.2 + Math.sin(seconds * 0.2) * 0.36,
  rippleGap: 0.075,
  raised: "on arrival",
  signs: true,
  lamp: false,
}

/** The blog's own little island, at the top of every other page. */
export const lighthouseIsland: Scene = {
  map: {
    radiusX: 0.62,
    radiusZ: 0.54,
    seed: 2.4,
    layers: 3,
    layerInset: 0.08,
    hills: [{ x: -0.24, z: -0.12, radius: 0.2, height: 0.26 }],
    landmarks: [{ id: "blog", x: 0.16, z: -0.04 }],
    trees: [
      [-0.1, 0.26],
      [0.42, 0.12],
      [0.02, -0.34],
    ],
    treeSize: 0.75,
    flowers: [
      [-0.36, 0.16],
      [0.14, 0.3],
      [0.32, 0.28],
    ],
  },
  frame: (width, height) =>
    isPhone(width)
      ? { centerX: width - 100, centerY: 98, scale: 104 }
      : { centerX: Math.min(width - 215, width / 2 + 385), centerY: height - 84, scale: 190 },
  moon: (width) =>
    isPhone(width)
      ? { x: 46, y: 92, radius: 13 }
      : { x: Math.min(width - 40, width / 2 + 560), y: 44, radius: 17 },
  sway: (seconds) => 0.3 + Math.sin(seconds * 0.25) * 0.4,
  rippleGap: 0.1,
  raised: "already",
  signs: false,
  lamp: true,
}
