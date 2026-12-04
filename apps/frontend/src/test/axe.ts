import axe from 'axe-core'

export const WCAG_AA_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']

/** WCAG 2.1 A/AA violations in jsdom. Contrast needs a real browser (see e2e/). */
export async function findViolations(context: Element) {
  const { violations } = await axe.run(context, {
    runOnly: { type: 'tag', values: WCAG_AA_TAGS },
    rules: { 'color-contrast': { enabled: false } },
  })
  return violations.map(({ id, impact, nodes }) => ({
    id,
    impact,
    targets: nodes.map((node) => node.target.join(' ')),
  }))
}
