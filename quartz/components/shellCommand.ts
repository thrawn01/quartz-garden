import { FullSlug, isFolderPath, simplifySlug } from "../util/path"

/** The command that would print this page, if the site were a home directory. */
export function commandThatPrints(slug: FullSlug): string {
  const path = simplifySlug(slug).replace(/\/$/, "")
  if (path === "tags") return "ls ~/tags"
  if (path.startsWith("tags/")) return `grep -l '#${path.slice("tags/".length)}' ~/posts`
  return isFolderPath(slug) ? `ls ~/${path}` : `cat ~/${fileNameOf(slug, path)}`
}

export function fileNameOf(slug: FullSlug, path = simplifySlug(slug) as string): string {
  return `${path}.md`
}
