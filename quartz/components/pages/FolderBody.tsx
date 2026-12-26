import { concatenateResources } from "../../util/resources"
import { PostArchive } from "../PostArchive"
import { publishedPosts } from "../posts"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../types"
import FolderContentConstructor from "./FolderContent"

/** The posts folder is a searchable archive. Every other folder is a plain listing. */
export default (() => {
  const FolderContent = FolderContentConstructor()
  const FolderBody: QuartzComponent = (props: QuartzComponentProps) => {
    if (props.fileData.slug !== "posts/index") return <FolderContent {...props} />
    const posts = publishedPosts(props.allFiles, props.cfg)
    return (
      <article class="popover-hint">
        <PostArchive
          posts={posts}
          showAtFirst={posts.length}
          from={props.fileData.slug}
          cfg={props.cfg}
        />
      </article>
    )
  }

  FolderBody.css = concatenateResources(FolderContent.css, PostArchive.css)
  FolderBody.afterDOMLoaded = PostArchive.afterDOMLoaded
  return FolderBody
}) satisfies QuartzComponentConstructor
