import { concatenateResources } from "../util/resources"
import { PromptLine } from "./PromptLine"
// @ts-ignore
import raiseIsland from "./scripts/projectsIsland.inline"
import style from "./styles/homeHeading.scss"
import { QuartzComponent, QuartzComponentConstructor } from "./types"

interface Options {
  owner: string
}

const ISLAND_DESCRIPTION =
  "A small island at night in glowing contour lines, with round striped hills, trees and flowers. " +
  "The radio mast is dispatch, the striped tower is Tiger, the row of crates is Querator, " +
  "the gate is Gubernator, the screen is SuperRetro 16 and the lighthouse is the blog."

/** The top of the home page: the island of projects, and whose island it is. */
export default ((opts: Options) => {
  const HomeHeading: QuartzComponent = () => (
    <div class="home-heading">
      <div class="projects-island">
        <canvas role="img" aria-label={ISLAND_DESCRIPTION}></canvas>
        <p class="raising-step" aria-hidden="true"></p>
        <div class="island-controls">
          <button type="button" class="spin-island" aria-label="Spin the island">
            spin
          </button>
          <button type="button" class="raise-island">
            replay
          </button>
        </div>
      </div>
      <div class="column popover-hint">
        <PromptLine command="whoami" />
        <h1>{opts.owner}</h1>
      </div>
    </div>
  )

  HomeHeading.css = concatenateResources(style, PromptLine.css)
  HomeHeading.afterDOMLoaded = concatenateResources(raiseIsland, PromptLine.afterDOMLoaded)
  return HomeHeading
}) satisfies QuartzComponentConstructor<Options>
