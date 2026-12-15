// The editorial type trio (serif display, sans text, mono labels), loaded once and
// shared by every surface that uses the design system: the public site's `.site`
// wrapper and the IGCSC portal's `.ig` wrapper. Both read the same CSS variables,
// so the two surfaces can never drift apart in type.
// The fonts are self-hosted (see ./fonts.js) so the production build never has to
// download them from Google.
import { serif, sans, mono, inter } from './fonts'

/** Put on the wrapper element so the `--font-site-*` variables resolve inside it. */
export const siteFontVars = `${serif.variable} ${sans.variable} ${mono.variable} ${inter.variable}`
