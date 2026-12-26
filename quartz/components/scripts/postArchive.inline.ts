import { FullSlug } from "../../util/path"

document.addEventListener("nav", () => {
  const archive = document.querySelector<HTMLElement>(".post-archive")
  if (!archive) return

  const search = archive.querySelector<HTMLInputElement>(".grep input")!
  const tally = archive.querySelector<HTMLElement>(".tally")!
  const showAll = archive.querySelector<HTMLButtonElement>(".show-all")
  const entries = [...archive.querySelectorAll<HTMLLIElement>(".post-list > li")]
  const tallyAtRest = tally.textContent
  const listeners = new AbortController()
  const { signal } = listeners

  let latestSearch = ""
  async function grep() {
    const words = search.value.trim().toLowerCase()
    latestSearch = words
    if (words === "") {
      delete archive!.dataset.searching
      entries.forEach((entry) => (entry.hidden = false))
      tally.textContent = showAll?.hidden ? `${entries.length} posts, newest first` : tallyAtRest
      return
    }

    const index = await fetchData
    if (latestSearch !== words) return
    archive!.dataset.searching = "true"
    for (const entry of entries) {
      const post = index[entry.dataset.slug as FullSlug]
      const text = [entry.textContent, post?.tags.join(" "), post?.content].join(" ")
      entry.hidden = !text.toLowerCase().includes(words)
    }
    const found = entries.filter((entry) => !entry.hidden).length
    tally.textContent =
      found === 0
        ? `No posts mention ${words}. Try a shorter word.`
        : `${found} ${found === 1 ? "post mentions" : "posts mention"} ${words}`
  }

  search.addEventListener("input", grep, { signal })
  showAll?.addEventListener(
    "click",
    () => {
      delete archive.dataset.abridged
      showAll.hidden = true
      tally.textContent = `${entries.length} posts, newest first`
      archive.querySelector<HTMLAnchorElement>("li[data-older] a")?.focus()
    },
    { signal },
  )
  window.addCleanup(() => listeners.abort())
})
