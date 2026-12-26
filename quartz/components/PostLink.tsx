import { GlobalConfiguration } from "../cfg"
import { QuartzPluginData } from "../plugins/vfile"
import { FullSlug, resolveRelative } from "../util/path"
import { publishedOn } from "./posts"
import style from "./styles/postLink.scss"

interface Props {
  post: QuartzPluginData
  from: FullSlug
  cfg: GlobalConfiguration
}

export function PostLink({ post, from, cfg }: Props) {
  const date = publishedOn(post, cfg)
  return (
    <a class="post-link" href={resolveRelative(from, post.slug!)} data-no-popover="true">
      <time datetime={date}>{date}</time>
      <span class="title">{post.frontmatter?.title}</span>
    </a>
  )
}

PostLink.css = style
