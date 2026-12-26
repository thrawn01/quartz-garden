import type { Camera } from "./camera"
import { LANDMARKS } from "./landmarks"
import type { LandmarkId } from "./landmarks"
import { LETTERING, OUTLINE, SKY } from "./palette"
import { FULL_TURN, clamp } from "./shapes"

type SignSize = "wide" | "phone" | "small"

const LETTER_SIZE: Record<SignSize, number> = { wide: 15, phone: 13, small: 12 }
const SIGN_FONT = '"Share Tech Mono", monospace'
const FIRST_SIGN_APPEARS = 3.9

/**
 * How high each sign hovers, at 48 headings round a full turn of the island. Worked out ahead of
 * time so that signs pass over and under each other instead of colliding. Each word is one heading
 * and holds one letter per landmark, in the order of LANDMARKS: a is the lowest, z the highest.
 * Moving a landmark means working these out again.
 */
const HOVER_PLAN: Record<SignSize, string> = {
  wide: [
    "bhhdfl bhhdfl bhhdfl bhhdfl bhhdfl haeaeb haeaea haeaea kaeaea aehage acgage abgahf",
    "ahgagb ahgagb aihaec aihaec aihaec aihagd ajhahe aihaha aihaha aegaei acgaei acgaeh",
    "acfaeh acfaeh adfaei adfaej adfaej aefaek aefaek aegaek afgael afgael afhaeo ciefga",
    "biefga bjefga ecfgha aaegej aaegej aaegei aaegei aaegei aaegeh aaegeh caeieh bhhdfl",
  ].join(" "),
  phone: [
    "hdlffl hdlffl hdlffl hdlffl hdlffl aqfaib aofaea aofaea adfafn acgafl acgafl achafl",
    "afhafl afhafl afhafl afhafl afhafk afhafk afhafk afhafk aghafk ahiafl kbhafm hbfaek",
    "hbfaej kbgaej adfjej adfjej aeflek aemaek afhaem afhbem afhbem aghaen aglaen aglaen",
    "gelfga gflfga dcjcga cbibga cbibga cbikel cbhkek cbhkek cbfkej cbfkej cbfkej hdlffl",
  ].join(" "),
  small: [
    "hdlffn hdlffn hdlffn hdlffn hdlffn kpfafa infafa infafa adhafn adhafl adhafl adhafl",
    "aghagm aghagm afhafl agiafl agiafl agiafl ahiafl ahiafl ahiafl ahiafl ibglfl ibfkfl",
    "ibfjfm ibfjfm mbfjfi obfkfi ahhafn afhafm afhafm aficem agiben agiben bhibet ahiaet",
    "aoiaeu fdpeer edpder cbmbep cbmbep cbmbeo cbmbeo cbkbek cbkcek cbkcek cbfpek hdlffn",
  ].join(" "),
}

const hoverHeights = Object.fromEntries(
  Object.entries(HOVER_PLAN).map(([size, plan]) => [
    size,
    plan
      .split(" ")
      .map((heading) =>
        [...heading].map((letter) => 0.56 + 0.06 * (letter.charCodeAt(0) - "a".charCodeAt(0))),
      ),
  ]),
) as Record<SignSize, number[][]>

const landmarkOrder = Object.keys(LANDMARKS) as LandmarkId[]

interface Sign {
  name: string
  opacity: number
  nearness: number
  /** Where the pointer lands on the landmark. */
  pointerX: number
  pointerY: number
  /** Middle of the board. */
  boardX: number
  boardY: number
  boardWidth: number
}

export interface Signpost {
  id: LandmarkId
  x: number
  z: number
  ground: number
}

/** Hangs a name over every landmark, each with a pointer straight down to its roof. */
export function drawSigns(
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  posts: Signpost[],
  view: { width: number; heading: number; seconds: number; age: number; still: boolean },
) {
  const size: SignSize = view.width >= 720 ? "wide" : view.width >= 350 ? "phone" : "small"
  const boardHeight = LETTER_SIZE[size] + 9

  ctx.font = `${LETTER_SIZE[size]}px ${SIGN_FONT}`
  ctx.textBaseline = "middle"
  ctx.textAlign = "center"
  ctx.lineWidth = 1.5

  const signs = posts
    .map((post) => raiseSign(ctx, camera, post, size, view))
    .filter((sign) => sign.opacity > 0)
    .sort((a, b) => a.nearness - b.nearness)
  spreadApart(signs, boardHeight, view.width)

  for (const sign of signs) drawPointer(ctx, sign)
  for (const sign of signs) drawBoard(ctx, sign, boardHeight)

  ctx.globalAlpha = 1
  ctx.textAlign = "start"
}

function raiseSign(
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  { id, x, z, ground }: Signpost,
  size: SignSize,
  view: { heading: number; seconds: number; age: number; still: boolean },
): Sign {
  const { name, roof } = LANDMARKS[id]
  const order = landmarkOrder.indexOf(id)
  const opacity = clamp((view.age - FIRST_SIGN_APPEARS - order * 0.14) / 0.35)
  const [pointerX, pointerY] = camera.project(x, z, ground + roof)
  const [, hoverY] = camera.project(x, z, ground + hoverHeight(size, order, view.heading))
  const bob = view.still ? 0 : Math.sin(view.seconds * 1.3) * 1.5
  return {
    name,
    opacity,
    nearness: camera.nearness(x, z),
    pointerX,
    pointerY,
    boardX: pointerX,
    boardY: hoverY - (1 - opacity) * 16 + bob,
    boardWidth: ctx.measureText(name).width + 14,
  }
}

function hoverHeight(size: SignSize, order: number, heading: number): number {
  const headings = hoverHeights[size]
  const turned = ((((heading / FULL_TURN) % 1) + 1) % 1) * headings.length
  const passed = Math.floor(turned) % headings.length
  const from = headings[passed][order]
  const to = headings[(passed + 1) % headings.length][order]
  return from + (to - from) * (turned - Math.floor(turned))
}

/** Slides boards sideways where they would still touch, without leaving their pointer behind. */
function spreadApart(signs: Sign[], boardHeight: number, canvasWidth: number) {
  const settle = (sign: Sign) => {
    const half = sign.boardWidth / 2
    const onCanvas = clamp(sign.boardX, half + 3, canvasWidth - half - 3)
    sign.boardX = clamp(onCanvas, sign.pointerX - half + 7, sign.pointerX + half - 7)
  }
  signs.forEach(settle)

  for (let pass = 0; pass < 4; pass++) {
    for (const left of signs) {
      for (const right of signs) {
        if (left === right || left.pointerX > right.pointerX) continue
        const overlapAcross =
          (left.boardWidth + right.boardWidth) / 2 + 3 - (right.boardX - left.boardX)
        const overlapDown = boardHeight + 3 - Math.abs(left.boardY - right.boardY)
        const push = Math.min(overlapAcross, overlapDown * 5)
        if (push <= 0) continue
        left.boardX -= push / 2
        right.boardX += push / 2
        settle(left)
        settle(right)
      }
    }
  }
}

function drawPointer(ctx: CanvasRenderingContext2D, sign: Sign) {
  const { pointerX: x, pointerY: y } = sign
  ctx.globalAlpha = sign.opacity
  ctx.strokeStyle = OUTLINE
  ctx.fillStyle = OUTLINE
  ctx.beginPath()
  ctx.moveTo(x, sign.boardY)
  ctx.lineTo(x, y - 9)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x - 5, y - 10)
  ctx.lineTo(x + 5, y - 10)
  ctx.lineTo(x, y - 2)
  ctx.fill()
}

function drawBoard(ctx: CanvasRenderingContext2D, sign: Sign, height: number) {
  const left = sign.boardX - sign.boardWidth / 2
  const top = sign.boardY - height / 2
  ctx.globalAlpha = sign.opacity
  ctx.fillStyle = SKY
  ctx.strokeStyle = OUTLINE
  ctx.fillRect(left, top, sign.boardWidth, height)
  ctx.strokeRect(left, top, sign.boardWidth, height)
  ctx.fillStyle = LETTERING
  ctx.fillText(sign.name, sign.boardX, sign.boardY + 0.5)
}
