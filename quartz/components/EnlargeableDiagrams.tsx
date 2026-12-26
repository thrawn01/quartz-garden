// @ts-ignore
import enlargeOnTap from "./scripts/enlargeableDiagrams.inline"
import style from "./styles/enlargeableDiagrams.scss"
import { QuartzComponent, QuartzComponentConstructor } from "./types"

/** Lets readers open a picture at full size when the page had to shrink it. */
export default (() => {
  const EnlargeableDiagrams: QuartzComponent = () => (
    <dialog class="enlarged-diagram" aria-label="Enlarged picture">
      <form method="dialog">
        <span>Drag to look around</span>
        <button>close</button>
      </form>
      <div class="diagram"></div>
    </dialog>
  )

  EnlargeableDiagrams.css = style
  EnlargeableDiagrams.afterDOMLoaded = enlargeOnTap
  return EnlargeableDiagrams
}) satisfies QuartzComponentConstructor
