import { IslandShow } from "../island/IslandShow"
import { projectsIsland } from "../island/scenes"

document.addEventListener("nav", () => {
  const island = document.querySelector(".projects-island")
  const canvas = island?.querySelector("canvas")
  if (!island || !canvas) return

  const step = island.querySelector<HTMLElement>(".raising-step")!
  const raiseButton = island.querySelector<HTMLButtonElement>(".raise-island")!
  const spinButton = island.querySelector<HTMLButtonElement>(".spin-island")!

  const show = new IslandShow(canvas, projectsIsland)
  show.onStep = (current) => {
    step.textContent = current
    raiseButton.textContent = current === null ? "replay" : "skip"
  }
  show.reportStep()

  const listeners = new AbortController()
  const { signal } = listeners
  raiseButton.addEventListener("click", () => (show.rising ? show.finishRaising() : show.raise()), {
    signal,
  })
  spinButton.addEventListener("click", () => show.spin(), { signal })
  canvas.addEventListener("spinisland", () => show.spin(), { signal })
  canvas.addEventListener("raiseisland", () => show.raise(), { signal })
  window.addCleanup(() => {
    listeners.abort()
    show.stop()
  })
})
