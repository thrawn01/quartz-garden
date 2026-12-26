import { FullSlug } from "../util/path"
import style from "./styles/siteNav.scss"

export interface Destination {
  name: string
  url: string
  /** Whether a page belongs to this part of the site. */
  covers: (slug: FullSlug) => boolean
}

export function SiteNav({ destinations, slug }: { destinations: Destination[]; slug: FullSlug }) {
  return (
    <nav class="site-nav" aria-label="Site">
      {destinations.map(({ name, url, covers }) => (
        <a href={url} aria-current={covers(slug) ? "true" : undefined}>
          {name}
        </a>
      ))}
    </nav>
  )
}

SiteNav.css = style
