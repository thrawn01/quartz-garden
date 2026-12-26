// @ts-ignore
import followReader from "./scripts/readingLine.inline"
import { fileNameOf } from "./shellCommand"
import style from "./styles/readingLine.scss"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

/** The status line of a pager such as less: which file this is, and how far through it you are. */
export default (() => {
  const ReadingLine: QuartzComponent = ({ fileData }: QuartzComponentProps) => (
    <div class="reading-line">
      <div class="column">
        <span class="file-name">{fileNameOf(fileData.slug!).split("/").at(-1)}</span>
        <a href="#quartz-root">top</a>
        <output aria-label="How far you have read">0%</output>
      </div>
    </div>
  )

  ReadingLine.css = style
  ReadingLine.afterDOMLoaded = followReader
  return ReadingLine
}) satisfies QuartzComponentConstructor
