import { GlobalConfiguration } from "../cfg"
import { QuartzPluginData } from "../plugins/vfile"
import { FullSlug } from "../util/path"
import { concatenateResources } from "../util/resources"
import { PostLink } from "./PostLink"
// @ts-ignore
import searchArchive from "./scripts/postArchive.inline"
import style from "./styles/postArchive.scss"

interface Props {
  posts: QuartzPluginData[]
  /** How many posts to list before the reader asks for the rest. */
  showAtFirst: number
  from: FullSlug
  cfg: GlobalConfiguration
}

/** Every post, newest first, with a search that reads like grep. */
export function PostArchive({ posts, showAtFirst, from, cfg }: Props) {
  const abridged = posts.length > showAtFirst
  return (
    <div class="post-archive" data-abridged={abridged ? "true" : undefined}>
      <div class="grep">
        <label for="grep-posts">
          <span class="prompt">$</span> grep -i<span class="spoken"> to search posts</span>
        </label>
        <input
          id="grep-posts"
          type="search"
          autocomplete="off"
          autocapitalize="off"
          spellcheck={false}
          placeholder="postgres"
        />
        <span aria-hidden="true">~/posts</span>
      </div>
      <p class="tally" aria-live="polite">
        {abridged ? `${showAtFirst} of ${posts.length}` : posts.length} posts, newest first
      </p>
      <ol class="post-list">
        {posts.map((post, age) => (
          <li data-slug={post.slug} data-older={age >= showAtFirst ? "true" : undefined}>
            <PostLink post={post} from={from} cfg={cfg} />
          </li>
        ))}
      </ol>
      {abridged && (
        <button type="button" class="show-all">
          Show all {posts.length} posts
        </button>
      )}
    </div>
  )
}

PostArchive.css = concatenateResources(style, PostLink.css)
PostArchive.afterDOMLoaded = searchArchive
