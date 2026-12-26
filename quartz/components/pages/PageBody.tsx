import { concatenateResources } from "../../util/resources"
import { HomePage } from "../HomePage"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../types"
import ContentConstructor from "./Content"

/** The home page has its own arrangement. Every other page is shown as written. */
export default (() => {
  const Content = ContentConstructor()
  const PageBody: QuartzComponent = (props: QuartzComponentProps) =>
    props.fileData.slug === "index" ? <HomePage {...props} /> : <Content {...props} />

  PageBody.css = concatenateResources(HomePage.css, Content.css)
  PageBody.afterDOMLoaded = concatenateResources(HomePage.afterDOMLoaded, Content.afterDOMLoaded)
  return PageBody
}) satisfies QuartzComponentConstructor
