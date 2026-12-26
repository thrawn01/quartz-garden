import { Root } from "hast"
import { ComponentChildren } from "preact"
import { FilePath } from "../util/path"
import { htmlToJsx } from "../util/jsx"
import { concatenateResources } from "../util/resources"
import { PostArchive } from "./PostArchive"
import { PromptLine } from "./PromptLine"
import { Section, itemsAndClosingWords, namedItems, splitAtHeadings } from "./homeSections"
import { publishedPosts } from "./posts"
import style from "./styles/homePage.scss"
import { QuartzComponent, QuartzComponentProps } from "./types"

type Arrangement = (section: Section, props: QuartzComponentProps) => ComponentChildren

interface HomeFile {
  /** What the shell calls this section, as in `cd now`. */
  name: string
  command: string
  arrange: Arrangement
}

const POSTS_BEFORE_MORE = 8

const written = (nodes: unknown[], { fileData }: QuartzComponentProps) =>
  htmlToJsx(
    fileData.filePath as FilePath,
    { type: "root", children: nodes } as Root,
  ) as ComponentChildren

const asWritten: Arrangement = ({ content }, props) => written(content, props)

const asProjects: Arrangement = ({ content }, props) => {
  const { opening, sections } = splitAtHeadings(content, "h4")
  return (
    <>
      {written(opening, props)}
      <div class="projects">
        {sections.map((project) => (
          <section id={project.id} data-file={project.id}>
            <h3>{project.title}</h3>
            {written(project.content, props)}
          </section>
        ))}
      </div>
    </>
  )
}

const asLongListing: Arrangement = ({ content }, props) => (
  <dl class="long-listing">
    {namedItems(content).map(({ name, description }) => (
      <div>
        <dt>{written([name], props)}</dt>
        <dd>{written(description, props)}</dd>
      </div>
    ))}
  </dl>
)

const asNumberedLines: Arrangement = ({ content }, props) => (
  <ol class="numbered-lines">
    {itemsAndClosingWords(content).map((line) => (
      <li>{written(line, props)}</li>
    ))}
  </ol>
)

const asPostArchive: Arrangement = ({ content }, props) => (
  <>
    <PostArchive
      posts={publishedPosts(props.allFiles, props.cfg)}
      showAtFirst={POSTS_BEFORE_MORE}
      from={props.fileData.slug!}
      cfg={props.cfg}
    />
    {written(content, props)}
  </>
)

/** How each heading in content/index.md is shown. Headings not listed here appear as written. */
const HOME_FILES: Record<string, HomeFile> = {
  "things-im-doing-now": { name: "now", command: "ls ~/now", arrange: asProjects },
  "things-ive-built": { name: "built", command: "ls -l ~/built", arrange: asLongListing },
  "things-i-believe": {
    name: "believe.txt",
    command: "cat -n believe.txt",
    arrange: asNumberedLines,
  },
  "things-ive-done": { name: "history", command: "history", arrange: asWritten },
  blog: { name: "posts", command: "ls -t ~/posts", arrange: asPostArchive },
}

export const HomePage: QuartzComponent = (props: QuartzComponentProps) => {
  const { opening, sections } = splitAtHeadings((props.tree as Root).children, "h3")
  return (
    <article class="home-page popover-hint">
      <div class="introduction">{written(opening, props)}</div>
      {sections.map((section) => {
        const file = HOME_FILES[section.id] ?? {
          name: section.id,
          command: `cat ${section.id}.txt`,
          arrange: asWritten,
        }
        return (
          <section id={section.id} data-file={file.name}>
            <PromptLine command={file.command} />
            <h2>{section.title}</h2>
            {file.arrange(section, props)}
          </section>
        )
      })}
    </article>
  )
}

HomePage.css = concatenateResources(style, PostArchive.css, PromptLine.css)
HomePage.afterDOMLoaded = concatenateResources(
  PostArchive.afterDOMLoaded,
  PromptLine.afterDOMLoaded,
)
