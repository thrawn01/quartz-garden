import type { Camera, Point } from "./camera"
import { LAMPLIGHT, PALETTE, SKY } from "./palette"
import { FULL_TURN, clamp, scatter } from "./shapes"

export interface Moon {
  x: number
  y: number
  radius: number
}

function disc(ctx: CanvasRenderingContext2D, [x, y]: Point, radius: number) {
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, FULL_TURN)
  ctx.fill()
}

export function drawStars(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  seconds: number,
) {
  ctx.fillStyle = PALETTE.white
  for (let star = 0; star < width / 16; star++) {
    ctx.globalAlpha = 0.25 + (0.35 * (1 + Math.sin(seconds * 1.3 + star * 2.1))) / 2
    const radius = scatter(star + 60) > 0.85 ? 1.5 : 0.9
    disc(ctx, [scatter(star) * width, scatter(star + 400) * height * 0.55], radius)
  }
  ctx.globalAlpha = 1
}

/** A crescent: a lit disc with a disc of sky laid over most of it. */
export function drawMoon(ctx: CanvasRenderingContext2D, { x, y, radius }: Moon) {
  ctx.fillStyle = PALETTE.lamp
  disc(ctx, [x, y], radius)
  ctx.fillStyle = SKY
  disc(ctx, [x - radius * 0.42, y - radius * 0.2], radius * 0.86)
}

export function drawFireflies(ctx: CanvasRenderingContext2D, camera: Camera, seconds: number) {
  ctx.fillStyle = PALETTE.lamp
  for (let fly = 0; fly < 26; fly++) {
    const glow = clamp(Math.sin(seconds * 1.7 + fly * 1.9) * 0.9 + 0.25)
    if (glow === 0) continue
    const spot = camera.project(
      (scatter(fly + 5) - 0.5) * 3.9 + Math.sin(seconds * 0.5 + fly) * 0.12,
      (scatter(fly + 50) - 0.5) * 1.2,
      0.34 + scatter(fly + 90) * 0.4 + Math.sin(seconds * 0.8 + fly * 2) * 0.06,
    )
    ctx.globalAlpha = glow * 0.22
    disc(ctx, spot, 6)
    ctx.globalAlpha = glow
    disc(ctx, spot, 1.8)
  }
  ctx.globalAlpha = 1
}

/** The two beams of a lighthouse lamp, sweeping round. */
export function drawBeams(
  ctx: CanvasRenderingContext2D,
  [x, y]: Point,
  scale: number,
  seconds: number,
) {
  for (const side of [0, Math.PI]) {
    const angle = seconds * 0.5 + side
    const across = Math.cos(angle)
    const length = scale * (1.2 + 1.5 * Math.abs(across))
    const endX = x + across * length
    const endY = y + Math.sin(angle) * length * 0.16
    const spread = scale * 0.2

    const fade = ctx.createLinearGradient(x, y, endX, endY)
    fade.addColorStop(0, `rgba(${LAMPLIGHT}, 0.42)`)
    fade.addColorStop(1, `rgba(${LAMPLIGHT}, 0)`)
    ctx.fillStyle = fade
    ctx.beginPath()
    ctx.moveTo(x, y - 2)
    ctx.lineTo(endX, endY - spread)
    ctx.lineTo(endX, endY + spread)
    ctx.lineTo(x, y + 2)
    ctx.fill()
  }
  ctx.fillStyle = PALETTE.lamp
  disc(ctx, [x, y], scale * 0.035)
}
