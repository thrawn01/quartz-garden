document.addEventListener("nav", () => {
  const article = document.querySelector(".center > article")
  const progress = document.querySelector<HTMLOutputElement>(".reading-line output")
  if (!article || !progress) return

  const update = () => {
    const { top, height } = article.getBoundingClientRect()
    const read = Math.min(1, Math.max(0, (window.innerHeight - top) / height))
    progress.textContent = read === 1 ? "(END)" : `${Math.round(read * 100)}%`
  }
  update()

  const listeners = new AbortController()
  const { signal } = listeners
  window.addEventListener("scroll", update, { passive: true, signal })
  window.addEventListener("resize", update, { signal })
  window.addCleanup(() => listeners.abort())
})
