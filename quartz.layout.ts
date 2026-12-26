import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"
import { QuartzComponentProps } from "./quartz/components/types"

const isHome = ({ fileData }: QuartzComponentProps) => fileData.slug === "index"
const isAnythingElse = (page: QuartzComponentProps) => !isHome(page)
const isReading = ({ fileData }: QuartzComponentProps) =>
  !/^(404|tags(\/.*)?|(.*\/)?index)$/.test(fileData.slug!)

// components shared across all pages
export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [
    Component.ConditionalRender({
      component: Component.HomeHeading({ owner: "Derrick Wippler" }),
      condition: isHome,
    }),
    Component.ConditionalRender({
      component: Component.PageHeading({
        destinations: [
          { name: "home", url: "/", covers: (slug) => slug === "index" },
          { name: "blog", url: "/posts/", covers: (slug) => /^(posts|tags)(\/|$)/.test(slug) },
          { name: "about", url: "/about", covers: (slug) => slug === "about" },
        ],
      }),
      condition: isAnythingElse,
    }),
  ],
  afterBody: [
    Component.ReadNext(),
    Component.EnlargeableDiagrams(),
    Component.ConditionalRender({
      component: Component.ReadingLine(),
      condition: isReading,
    }),
  ],
  footer: Component.SiteFooter({
    shelves: [
      {
        title: "Site map",
        links: {
          "About Me": "/about",
          "All Blog Posts": "/posts/",
          "RSS Feed": "/index.xml",
        },
      },
      {
        title: "Reading",
        links: {
          "Software Internals": "/software-internals/Topics",
          SlateDB: "/slatedb/Contents",
          Concepts: "/concepts/",
          Quotes: "/quotes/",
        },
      },
      {
        title: "Elsewhere",
        links: {
          LinkedIn: "https://www.linkedin.com/in/thrawn01",
          GitHub: "https://github.com/thrawn01",
          Medium: "https://medium.com/@thrawn01",
          Twitter: "https://twitter.com/thrawn01",
        },
      },
    ],
  }),
}

// components for pages that display a single page (e.g. a single note)
export const defaultContentPageLayout: PageLayout = {
  beforeBody: [],
  left: [],
  right: [],
}

// components for pages that display lists of pages  (e.g. tags or folders)
export const defaultListPageLayout: PageLayout = {
  beforeBody: [],
  left: [],
  right: [],
}
