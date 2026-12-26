import { FullSlug } from "../../util/path"

const LINES_KEPT = 4

type Answer = string | null
type Command = (argument: string) => Answer | Promise<Answer>

const scrollBehavior = (): ScrollBehavior =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"

const scrollTo = (target: Element, block: ScrollLogicalPosition = "start") =>
  target.scrollIntoView({ block, behavior: scrollBehavior() })

const visit = (path: string) => window.spaNavigate(new URL(path, window.location.origin))

/** "~/posts/Clean-Code.md" and "clean code" both name the same thing. */
const plainName = (path: string): string =>
  path
    .toLowerCase()
    .replace(/^[~./]+/, "")
    .replace(/\.(md|txt)$|\/$/g, "")
    .split("/")
    .at(-1)!
    .replace(/[\s_]+/g, "-")

const filesOnThisPage = () => [...document.querySelectorAll<HTMLElement>("[data-file]")]

/** A section of this page if there is one by that name, otherwise a page of the site. */
async function open(argument: string): Promise<Answer> {
  const name = plainName(argument)
  const here = filesOnThisPage().find(({ dataset }) => plainName(dataset.file!) === name)
  if (here) {
    scrollTo(here)
    return `Opening ${argument}.`
  }
  if (["posts", "blog"].includes(name)) {
    visit("/posts/")
    return "Opening all posts."
  }
  const slugs = Object.keys(await fetchData) as FullSlug[]
  const slug =
    slugs.find((candidate) => plainName(candidate) === name) ??
    slugs.find((candidate) => plainName(candidate).startsWith(name))
  if (!slug) return `${argument}: no such file. Type ls to see what’s here.`
  visit(`/${slug}`)
  return `Opening ${slug}.`
}

function listFiles(): Answer {
  const headings = [
    ...document.querySelectorAll(".center > article:not(.home-page) :is(h2, h3)"),
  ].map((heading) => (heading.tagName === "H3" ? "  " : "") + heading.textContent!.trim())
  if (headings.length > 0) return headings.join("\n")
  return filesOnThisPage()
    .map(({ dataset }) => dataset.file)
    .join("  ")
}

function grep(argument: string): Answer {
  const words = argument.toLowerCase().replace(/^["']|["']$/g, "")
  if (!words) return "Usage: grep <word>"

  const archive = document.querySelector<HTMLInputElement>(".post-archive .grep input")
  if (archive) {
    archive.value = words
    archive.dispatchEvent(new Event("input"))
    scrollTo(archive.closest("section") ?? archive)
    return `Searching posts for ${words}.`
  }

  const matches = [
    ...document.querySelectorAll(".center > article :is(p, li, h2, h3, h4, pre)"),
  ].filter((passage) => passage.textContent!.toLowerCase().includes(words))
  if (matches.length === 0) return `No match for ${words} on this page.`
  scrollTo(matches[0], "center")
  matches[0].classList.add("grep-match")
  setTimeout(() => matches[0].classList.remove("grep-match"), 4000)
  const tally = matches.length === 1 ? "1 match" : `${matches.length} matches`
  return `${tally} for ${words}. Jumping to the first.`
}

function readNeighbour(neighbour: "newer" | "older"): Answer {
  const link = document.querySelector<HTMLAnchorElement>(`[data-neighbour="${neighbour}"]`)
  if (!link) return `There is no ${neighbour} post from here.`
  link.click()
  return `Opening the ${neighbour} post.`
}

function tellIsland(request: "spinisland" | "raiseisland", answer: string): Answer {
  const island = document.querySelector(".projects-island canvas, canvas.lighthouse")
  if (!island) return "No island here."
  scrollTo(document.body)
  island.dispatchEvent(new CustomEvent(request))
  return answer
}

const commands: Record<string, Command> = {
  help: () =>
    "ls, cd, cat, grep, next, prev, top, spin, island, whoami, clear\nTry: cd posts, cat tiger, grep postgres",
  ls: (argument) => (argument ? open(argument) : listFiles()),
  cat: (argument) => (argument ? open(argument) : "Usage: cat <file>"),
  open: (argument) => (argument ? open(argument) : "Usage: open <file>"),
  cd: (argument) => {
    if (argument === "..") argument = window.location.pathname.startsWith("/posts/") ? "posts" : ""
    if (plainName(argument)) return open(argument)
    visit("/")
    return "Going home."
  },
  grep,
  next: () => readNeighbour("newer"),
  prev: () => readNeighbour("older"),
  history: () => open("history"),
  top: () => {
    scrollTo(document.body)
    return "Back to the top."
  },
  spin: () => tellIsland("spinisland", "Round it goes."),
  island: () => tellIsland("raiseisland", "Raising the island again."),
  whoami: () => "guest. The other one is Derrick.",
}

document.addEventListener("nav", () => {
  const shell = document.querySelector(".shell")
  if (!shell) return
  const prompt = shell.querySelector("form")!
  const input = prompt.querySelector("input")!
  const past = shell.querySelector(".shell-history")!

  async function run(event: SubmitEvent) {
    event.preventDefault()
    const line = input.value.trim()
    input.value = ""
    if (!line) return
    if (line === "clear") return past.replaceChildren()

    const [name, ...words] = line.split(/\s+/)
    const argument = words.filter((word) => !word.startsWith("-")).join(" ")
    const command = Object.hasOwn(commands, name.toLowerCase()) && commands[name.toLowerCase()]
    const answer = command
      ? await command(argument)
      : `${name}: command not found. Type help to see what works.`
    record(line, answer)
  }

  function record(line: string, answer: Answer) {
    const entry = document.createElement("li")
    const typed = document.createElement("p")
    typed.className = "prompt-line"
    typed.textContent = `$ ${line}`
    const reply = document.createElement("p")
    reply.textContent = answer
    entry.append(typed, reply)
    past.append(entry)
    while (past.children.length > LINES_KEPT) past.firstElementChild!.remove()
  }

  prompt.addEventListener("submit", run)
  window.addCleanup(() => prompt.removeEventListener("submit", run))
})
