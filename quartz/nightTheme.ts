import { Theme as CodeTheme } from "rehype-pretty-code"
import { ColorScheme } from "./util/theme"

/** The one palette of the site. There is no light version, so Quartz gets this for both. */
export const nightColors: ColorScheme = {
  light: "#03151a", // sky: the background
  lightgray: "#24565e", // rules and borders
  gray: "#83aeb2", // dates and other quiet text
  darkgray: "#b4dede", // body text
  dark: "#eafffb", // headings
  secondary: "#6ff0d0", // links and commands
  tertiary: "#e9f58a", // the prompt, code and anything being pointed at
  highlight: "rgba(111, 240, 208, 0.1)",
  textHighlight: "rgba(233, 245, 138, 0.25)",
}

const color = (foreground: string, ...scope: string[]) => ({ scope, settings: { foreground } })

export const nightSyntax: CodeTheme = {
  name: "wippler-night",
  type: "dark",
  colors: { "editor.background": "#061d24", "editor.foreground": nightColors.dark },
  settings: [
    color(nightColors.gray, "comment", "punctuation.definition.comment"),
    color("#9cc9cc", "punctuation", "keyword.operator"),
    color(
      nightColors.tertiary,
      "keyword",
      "storage",
      "constant.numeric",
      "constant.language",
      "support.type.builtin",
    ),
    color("#8fe3b8", "string", "string punctuation"),
    color(
      "#6fc8f0",
      "entity.name.tag",
      "entity.name.function",
      "support.function",
      "support.type.property-name",
      "support.type.property-name punctuation",
    ),
  ],
}
