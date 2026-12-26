import { GlobalConfiguration } from "../cfg"
import { QuartzPluginData } from "../plugins/vfile"
import { byDateAndAlphabetical } from "./PageList"
import { getDate } from "./Date"

export const isPost = ({ slug }: QuartzPluginData): boolean =>
  slug !== undefined && slug.startsWith("posts/") && slug !== "posts/index"

export function publishedPosts(
  allFiles: QuartzPluginData[],
  cfg: GlobalConfiguration,
): QuartzPluginData[] {
  return allFiles
    .filter((file) => isPost(file) && !file.frontmatter?.noindex)
    .sort(byDateAndAlphabetical(cfg))
}

export function publishedOn(post: QuartzPluginData, cfg: GlobalConfiguration): string {
  return getDate(cfg, post)?.toISOString().slice(0, "YYYY-MM-DD".length) ?? ""
}

const tagsOf = (post: QuartzPluginData): string[] => post.frontmatter?.tags ?? []

/** Posts sharing the most tags with this one, newest first. */
export function postsOnTheSameSubjects(
  post: QuartzPluginData,
  candidates: QuartzPluginData[],
  limit: number,
): QuartzPluginData[] {
  const subjects = new Set(tagsOf(post))
  const sharedTags = (other: QuartzPluginData) =>
    tagsOf(other).filter((tag) => subjects.has(tag)).length

  const closest = candidates
    .filter((other) => other.slug !== post.slug && sharedTags(other) > 0)
    .map((other, age) => ({ other, age, shared: sharedTags(other) }))
    .sort((a, b) => b.shared - a.shared || a.age - b.age)
    .slice(0, limit)
  return closest.sort((a, b) => a.age - b.age).map(({ other }) => other)
}
