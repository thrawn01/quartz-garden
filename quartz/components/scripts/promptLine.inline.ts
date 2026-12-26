const TYPING_STARTS_MS = 260
const MS_PER_LETTER = 34

document.addEventListener("nav", () => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

  const firstSeen = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue
        firstSeen.unobserve(target)
        const letters = target.textContent!.length
        target.animate(
          [{ clipPath: "inset(-4px 100% -4px 0)" }, { clipPath: "inset(-4px 0 -4px 0)" }],
          {
            duration: TYPING_STARTS_MS + letters * MS_PER_LETTER,
            easing: `steps(${letters})`,
          },
        )
      }
    },
    { rootMargin: "0px 0px -12% 0px" },
  )
  document.querySelectorAll(".prompt-line .typed").forEach((line) => firstSeen.observe(line))
  window.addCleanup(() => firstSeen.disconnect())
})
