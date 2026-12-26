import { Element, ElementContent, Root, RootContent } from "hast"
import { toString } from "hast-util-to-string"

/** One part of the home page: a heading, and everything up to the next one. */
export interface Section {
  id: string
  title: string
  content: RootContent[]
}

const isElement = (node: RootContent | ElementContent, ...tags: string[]): node is Element =>
  node.type === "element" && tags.includes(node.tagName)

const isBlank = (node: RootContent | ElementContent): boolean =>
  node.type === "text" && node.value.trim() === ""

export function splitAtHeadings(
  nodes: RootContent[],
  level: "h3" | "h4",
): { opening: RootContent[]; sections: Section[] } {
  const opening: RootContent[] = []
  const sections: Section[] = []
  for (const node of nodes) {
    if (isElement(node, level)) {
      const title = node.children.filter((child) => !isElement(child, "a"))
      sections.push({
        id: String(node.properties.id),
        title: toString({ type: "root", children: title } as Root),
        content: [],
      })
    } else {
      ;(sections.at(-1)?.content ?? opening).push(node)
    }
  }
  return { opening, sections }
}

const listItems = (nodes: RootContent[]): Element[] =>
  nodes
    .filter((node) => isElement(node, "ul", "ol"))
    .flatMap((list) => (list as Element).children.filter((item) => isElement(item, "li")))
    .map((item) => item as Element)

/** A list item such as "[Hubble](…) is a CLI tool", taken apart into its link and what follows. */
export interface NamedItem {
  name: ElementContent
  description: ElementContent[]
}

export function namedItems(nodes: RootContent[]): NamedItem[] {
  return listItems(nodes).map((item) => {
    const [name, ...rest] = item.children.filter((child) => !isBlank(child))
    return { name, description: startSentence(rest) }
  })
}

function startSentence([first, ...rest]: ElementContent[]): ElementContent[] {
  if (first?.type !== "text") return first ? [first, ...rest] : []
  const sentence = first.value.trimStart().replace(/^is /, "")
  return [{ ...first, value: sentence.charAt(0).toUpperCase() + sentence.slice(1) }, ...rest]
}

/** Every list item, with any paragraph written after the list as one last item. */
export function itemsAndClosingWords(nodes: RootContent[]): ElementContent[][] {
  const closingWords = nodes
    .filter((node) => isElement(node, "p"))
    .map((p) => (p as Element).children)
  return [...listItems(nodes).map((item) => item.children), ...closingWords]
}
