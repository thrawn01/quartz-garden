import { concatenateResources } from "../util/resources"
import { PromptLine } from "./PromptLine"
// @ts-ignore
import answerCommands from "./scripts/shell.inline"
import style from "./styles/siteFooter.scss"
import { QuartzComponent, QuartzComponentConstructor } from "./types"

interface Shelf {
  title: string
  links: Record<string, string>
}

interface Options {
  shelves: Shelf[]
}

/** The bottom of every page: the rest of the site, and a shell to get there. */
export default ((opts: Options) => {
  const SiteFooter: QuartzComponent = () => (
    <footer class="site-footer">
      <section id="links" data-file="links">
        <PromptLine command="ls ~/links" />
        <h2>Find your way around</h2>
        <div class="shelves">
          {opts.shelves.map(({ title, links }) => (
            <nav aria-label={title}>
              <h3>{title}</h3>
              {Object.entries(links).map(([name, url]) => (
                <a href={url}>{name}</a>
              ))}
            </nav>
          ))}
        </div>
      </section>
      <section class="shell" aria-label="Shell">
        <ol class="shell-history" aria-live="polite"></ol>
        <form>
          <label for="shell-command">
            <span class="prompt">$</span>
            <span class="spoken"> Type a command</span>
          </label>
          <input
            id="shell-command"
            autocomplete="off"
            autocapitalize="off"
            spellcheck={false}
            placeholder="type help"
          />
        </form>
      </section>
    </footer>
  )

  SiteFooter.css = concatenateResources(style, PromptLine.css)
  SiteFooter.afterDOMLoaded = concatenateResources(answerCommands, PromptLine.afterDOMLoaded)
  return SiteFooter
}) satisfies QuartzComponentConstructor<Options>
