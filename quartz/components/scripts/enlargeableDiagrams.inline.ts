/** Below this, opening the picture would hardly make it any bigger. */
const WORTH_ENLARGING = 1.2

document.addEventListener("nav", () => {
  const dialog = document.querySelector<HTMLDialogElement>("dialog.enlarged-diagram")
  if (!dialog) return
  const frame = dialog.querySelector(".diagram")!
  const listeners = new AbortController()
  const { signal } = listeners

  function enlarge(picture: HTMLImageElement) {
    const enlarged = new Image()
    enlarged.src = picture.src
    enlarged.alt = picture.alt
    frame.replaceChildren(enlarged)
    dialog!.showModal()
  }

  function offerToEnlarge(picture: HTMLImageElement) {
    if (picture.naturalWidth < picture.clientWidth * WORTH_ENLARGING) return
    const button = document.createElement("button")
    button.type = "button"
    button.className = "enlarge"
    button.setAttribute("aria-label", `Enlarge the picture ${picture.alt}`.trim())
    picture.replaceWith(button)
    button.append(picture)
    button.addEventListener("click", () => enlarge(picture), { signal })
  }

  for (const picture of document.querySelectorAll<HTMLImageElement>(".center > article img")) {
    if (picture.closest("a, button")) continue
    if (picture.complete) offerToEnlarge(picture)
    else picture.addEventListener("load", () => offerToEnlarge(picture), { once: true, signal })
  }
  window.addCleanup(() => {
    listeners.abort()
    dialog.close()
  })
})
