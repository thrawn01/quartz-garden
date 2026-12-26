type Rgb = [number, number, number]

const NIGHT = "#03151a"

export const PALETTE = {
  sand: "#d8e8a8",
  grass: "#2fbf9a",
  meadow: "#5fe6c0",
  hill: "#35a8a8",
  hillBand: "#9ff0dc",
  swirl: "#e9f58a",
  leaf: "#4fe0a0",
  blueLeaf: "#58b8e0",
  trunk: "#a8b49a",
  sea: "#2b8a9c",
  stone: "#9cc0c4",
  white: "#f4fffb",
  paint: "#4aa8d8",
  tigerStripe: "#f0f07a",
  shadowStripe: "#2a5a66",
  crate: "#e9f58a",
  gate: "#6fc8f0",
  screen: "#58b8e0",
  lamp: "#fbffb8",
  stem: "#4fe0a0",
} as const

export type Hue = keyof typeof PALETTE

export const SKY = NIGHT
export const OUTLINE = "#6ff0d0"
export const LETTERING = "#d4fff4"
export const LAMPLIGHT = "251, 255, 184"

const toRgb = (hex: string): Rgb =>
  [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)) as Rgb

const nightRgb = toRgb(NIGHT)

/** The hue as it looks at night: `light` 0 leaves only the dark sky, 1 the full colour. */
export function lit(hue: Hue, light: number): string {
  const channels = toRgb(PALETTE[hue]).map((channel, i) =>
    Math.round(nightRgb[i] + (channel - nightRgb[i]) * light),
  )
  return `rgb(${channels.join()})`
}
