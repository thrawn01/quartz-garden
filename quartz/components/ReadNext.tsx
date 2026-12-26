import { QuartzPluginData } from "../plugins/vfile"
import { resolveRelative } from "../util/path"
import { concatenateResources } from "../util/resources"
import { PostLink } from "./PostLink"
import { PromptLine } from "./PromptLine"
import { isPost, postsOnTheSameSubjects, publishedPosts } from "./posts"
import style from "./styles/readNext.scss"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

const RELATED_POSTS = 4

/** What to read after a post: its neighbours in time, then posts on the same subjects. */
export default (() => {
  const ReadNext: QuartzComponent = ({ fileData, allFiles, cfg }: QuartzComponentProps) => {
    if (!isPost(fileData)) return null
    const slug = fileData.slug!
    const posts = publishedPosts(allFiles, cfg)
    const age = posts.findIndex((post) => post.slug === slug)
    const newer = age > 0 ? posts[age - 1] : undefined
    const older = age >= 0 ? posts[age + 1] : undefined
    const others = posts.filter((post) => post !== newer && post !== older)
    const related = postsOnTheSameSubjects(fileData, others, RELATED_POSTS)
    const fileStem = slug.slice("posts/".length).split("-").slice(0, 2).join("-")

    const neighbour = (label: "Newer" | "Older", post: QuartzPluginData) => (
      <p>
        <span>{label}</span>
        <a href={resolveRelative(slug, post.slug!)} data-neighbour={label.toLowerCase()}>
          {post.frontmatter?.title}
        </a>
      </p>
    )

    return (
      <div class="read-next">
        {(newer || older) && (
          <section>
            <PromptLine command={`ls -t | grep -C1 ${fileStem}`} />
            <h2>Read next</h2>
            <div class="neighbours">
              {newer && neighbour("Newer", newer)}
              {older && neighbour("Older", older)}
            </div>
          </section>
        )}
        {related.length > 0 && (
          <section>
            <PromptLine command={`grep -l '#${fileData.frontmatter?.tags?.[0]}' ~/posts`} />
            <h2>On the same subjects</h2>
            {related.map((post) => (
              <PostLink post={post} from={slug} cfg={cfg} />
            ))}
          </section>
        )}
      </div>
    )
  }

  ReadNext.css = concatenateResources(style, PostLink.css, PromptLine.css)
  ReadNext.afterDOMLoaded = PromptLine.afterDOMLoaded
  return ReadNext
}) satisfies QuartzComponentConstructor
