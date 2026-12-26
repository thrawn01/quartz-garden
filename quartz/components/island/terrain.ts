import { LANDMARKS } from "./landmarks"
import type { LandmarkId } from "./landmarks"
import { ball, coastline, hillside, round } from "./shapes"
import type { Slab } from "./shapes"

/** Where everything stands on one island. Distances are in island widths, from its middle. */
export interface IslandMap {
  radiusX: number
  radiusZ: number
  seed: number
  layers: number
  /** How much narrower each layer of ground is than the one below it. */
  layerInset: number
  hills: { x: number; z: number; radius: number; height: number }[]
  landmarks: { id: LandmarkId; x: number; z: number }[]
  trees: [x: number, z: number][]
  treeSize: number
  flowers: [x: number, z: number][]
}

interface Placed {
  x: number
  z: number
  /** Seconds into the raising of the island at which this appears. */
  appears: number
}

export type Feature = Placed &
  (
    | { kind: "hill"; slabs: Slab[]; radius: number; height: number }
    | { kind: "landmark"; slabs: Slab[]; id: LandmarkId }
    | { kind: "tree"; slabs: Slab[] }
    | { kind: "flower"; variety: number }
  )

export interface Terrain {
  ground: Slab[]
  /** Height of the grass that everything stands on. */
  surface: number
  features: Feature[]
}

const LAYER_THICKNESS = 0.055

export function surveyTerrain(map: IslandMap): Terrain {
  const ground = Array.from({ length: map.layers }, (_, layer): Slab => {
    const inset = 1 - layer * map.layerInset
    return {
      footprint: coastline(
        56,
        map.radiusX * inset,
        map.radiusZ * inset,
        0.055,
        map.seed + layer * 0.12,
      ),
      bottom: layer * LAYER_THICKNESS,
      top: (layer + 1) * LAYER_THICKNESS,
      hue: layer === 0 ? "sand" : layer % 2 ? "grass" : "meadow",
    }
  })

  const features: Feature[] = [
    ...map.hills.map(
      (hill, i): Feature => ({
        kind: "hill",
        ...hill,
        slabs: hillside(hill.radius, hill.height),
        appears: 1 + i * 0.2,
      }),
    ),
    ...map.landmarks.map(
      ({ id, x, z }, i): Feature => ({
        kind: "landmark",
        id,
        x,
        z,
        slabs: LANDMARKS[id].slabs,
        appears: 2.1 + i * 0.28,
      }),
    ),
    ...map.trees.map(
      ([x, z], i): Feature => ({
        kind: "tree",
        x,
        z,
        slabs: tree(map.treeSize, i % 3 === 1 ? "blueLeaf" : "leaf"),
        appears: 1.7 + i * 0.06,
      }),
    ),
    ...map.flowers.map(
      ([x, z], i): Feature => ({ kind: "flower", x, z, variety: i % 3, appears: 2 + i * 0.05 }),
    ),
  ]

  return { ground, surface: map.layers * LAYER_THICKNESS, features }
}

function tree(size: number, foliage: "leaf" | "blueLeaf"): Slab[] {
  return [
    { footprint: round(7, 0.018 * size), bottom: 0, top: 0.12 * size, hue: "trunk" },
    ...ball(0.085 * size, 0.19 * size, 5, foliage),
  ]
}
