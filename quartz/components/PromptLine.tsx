import { concatenateResources } from "../util/resources"
// @ts-ignore
import typeWhenSeen from "./scripts/promptLine.inline"
import style from "./styles/promptLine.scss"

/** A shell command that types itself the first time it is seen. Decoration for the heading below it. */
export function PromptLine({ command }: { command: string }) {
  return (
    <p class="prompt-line" aria-hidden="true">
      <span class="typed">
        <span class="prompt">$</span> {command}
      </span>
    </p>
  )
}

PromptLine.css = concatenateResources(style)
PromptLine.afterDOMLoaded = concatenateResources(typeWhenSeen)
