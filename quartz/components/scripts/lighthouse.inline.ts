import { IslandShow } from "../island/IslandShow"
import { lighthouseIsland } from "../island/scenes"

document.addEventListener("nav", () => {
  const canvas = document.querySelector<HTMLCanvasElement>("canvas.lighthouse")
  if (!canvas) return

  const show = new IslandShow(canvas, lighthouseIsland)
  const spin = () => show.spin()
  canvas.addEventListener("spinisland", spin)
  window.addCleanup(() => {
    show.stop()
    canvas.removeEventListener("spinisland", spin)
  })
})
