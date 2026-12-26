import readingTime from "reading-time"
import { FullSlug, resolveRelative } from "../util/path"
import { concatenateResources } from "../util/resources"
import { PromptLine } from "./PromptLine"
import { Destination, SiteNav } from "./SiteNav"
import { isPost, publishedOn } from "./posts"
// @ts-ignore
import showLighthouse from "./scripts/lighthouse.inline"
import { commandThatPrints } from "./shellCommand"
import style from "./styles/pageHeading.scss"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

interface Options {
  destinations: Destination[]
}

/** The top of every page but the first: where you are, under the light of the blog's lighthouse. */
export default ((opts: Options) => {
  const PageHeading: QuartzComponent = ({ fileData, cfg }: QuartzComponentProps) => {
    const slug = fileData.slug!
    const tags = fileData.frontmatter?.tags ?? []
    return (
      <div class="page-heading">
        <canvas
          class="lighthouse"
          role="img"
          aria-label="A lighthouse on a tiny island at night, its lamp sweeping the sky"
        ></canvas>
        <div class="column">
          <SiteNav destinations={opts.destinations} slug={slug} />
          <div class="popover-hint">
            <PromptLine command={commandThatPrints(slug)} />
            <h1>{fileData.frontmatter?.title}</h1>
          </div>
          {(isPost(fileData) || tags.length > 0) && (
            <p class="page-facts">
              {isPost(fileData) && (
                <span>
                  <time datetime={publishedOn(fileData, cfg)}>{publishedOn(fileData, cfg)}</time>,{" "}
                  {Math.ceil(readingTime(fileData.text ?? "").minutes)} min read
                </span>
              )}
              {tags.map((tag) => (
                <a href={resolveRelative(slug, `tags/${tag}` as FullSlug)}>#{tag}</a>
              ))}
            </p>
          )}
        </div>
      </div>
    )
  }

  PageHeading.css = concatenateResources(style, SiteNav.css, PromptLine.css)
  PageHeading.afterDOMLoaded = concatenateResources(showLighthouse, PromptLine.afterDOMLoaded)
  return PageHeading
}) satisfies QuartzComponentConstructor<Options>
