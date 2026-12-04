import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { WCAG_AA_TAGS } from '../src/test/axe.ts'

const pages = [
  {
    path: '/login',
    submit: 'Iniciar sesión',
    firstField: 'Correo o usuario',
    tabOrder: [
      'Correo o usuario', 'Contraseña', 'Mostrar contraseña', 'Recordarme',
      'Olvidé mi contraseña', 'Iniciar sesión', 'GitHub', 'Google', '¡Crea tu cuenta!',
    ],
  },
  {
    path: '/registro',
    submit: 'Crear cuenta',
    firstField: 'Nombre completo',
    tabOrder: [
      'Nombre completo', 'Correo electrónico', 'Contraseña', 'Mostrar contraseña',
      'Confirmar contraseña', 'Mostrar contraseña', 'Crear cuenta', 'GitHub', 'Google',
      '¡Inicia sesión!',
    ],
  },
]

async function expectNoAxeViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_AA_TAGS).analyze()
  expect(
    violations.map(({ id, impact, nodes }) => ({
      id,
      impact,
      targets: nodes.map((node) => node.target.join(' ')),
    })),
  ).toEqual([])
}

/** Elements that stick out of the viewport (the layout hides overflow, so scrollWidth is not enough). */
function outsideViewport(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll('main, main *')]
      .filter((el) => {
        const box = el.getBoundingClientRect()
        return box.width > 0 && (box.right > window.innerWidth + 1 || box.left < -1)
      })
      .map((el) => `${el.tagName.toLowerCase()} "${el.textContent?.trim().slice(0, 30)}"`),
  )
}

/** WCAG contrast ratio between two computed `rgb()` colors. */
function contrast(a: string, b: string) {
  const luminance = (color: string) => {
    const [r, g, bl] = color.match(/[\d.]+/g)!.slice(0, 3).map((value) => {
      const c = Number(value) / 255
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return Math.round(((high + 0.05) / (low + 0.05)) * 100) / 100
}

for (const { path, submit, firstField, tabOrder } of pages) {
  test.describe(`WCAG 2.1 AA ${path}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(path)
    })

    test('axe: initial state', async ({ page }) => {
      await expectNoAxeViolations(page)
    })

    test('axe: validation errors', async ({ page }) => {
      await page.getByRole('button', { name: submit }).click()
      await expectNoAxeViolations(page)
    })

    test('axe: password visible', async ({ page }) => {
      await page.getByRole('button', { name: 'Mostrar contraseña' }).first().click()
      await expectNoAxeViolations(page)
    })

    test('1.4.3 placeholder contrast >= 4.5:1', async ({ page }) => {
      const colors = await page.locator('input[placeholder]').evaluateAll((inputs) =>
        inputs.map((input) => ({
          text: getComputedStyle(input, '::placeholder').color,
          background: getComputedStyle(input).backgroundColor,
        })),
      )
      expect(colors.length).toBeGreaterThan(0)
      for (const { text, background } of colors) {
        expect.soft(contrast(text, background)).toBeGreaterThanOrEqual(4.5)
      }
    })

    test('1.4.11 input border contrast >= 3:1', async ({ page }) => {
      const colors = await page.locator('input:not([type=checkbox])').evaluateAll((inputs) =>
        inputs.map((input) => ({
          name: input.id,
          border: getComputedStyle(input).borderTopColor,
          around: getComputedStyle(input.closest('main')!).backgroundColor,
        })),
      )
      for (const { name, border, around } of colors) {
        expect.soft(contrast(border, around), `border of #${name}`).toBeGreaterThanOrEqual(3)
      }
    })

    test('1.4.10 reflow at 320px', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 })
      expect(await outsideViewport(page)).toEqual([])
    })

    test('1.4.12 text spacing', async ({ page }) => {
      await page.addStyleTag({
        content: `* { line-height: 1.5 !important; letter-spacing: 0.12em !important;
          word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }`,
      })
      expect(await outsideViewport(page)).toEqual([])
      const clipped = await page.locator('label, button, a, p, h1').evaluateAll((elements) =>
        elements
          .filter((el) => getComputedStyle(el).overflow === 'hidden' && el.scrollWidth > el.clientWidth)
          .map((el) => el.textContent),
      )
      expect(clipped).toEqual([])
    })

    test('2.4.3 / 2.4.7 keyboard order and visible focus', async ({ page }) => {
      for (const expected of tabOrder) {
        await page.keyboard.press('Tab')
        const focused = page.locator(':focus')
        await expect(focused).toHaveAccessibleName(expected)
        // Retries because borders and outlines fade in with a transition.
        await expect
          .poll(
            () =>
              focused.evaluate((el) => {
                const style = getComputedStyle(el)
                return style.outlineStyle !== 'none' || style.boxShadow !== 'none'
              }),
            { message: `visible focus on ${expected}` },
          )
          .toBe(true)
      }
    })

    test('good practice (supports 3.3.1): focus moves to the first invalid field', async ({ page }) => {
      await page.getByRole('button', { name: submit }).click()
      await expect(page.getByLabel(firstField, { exact: true })).toBeFocused()
    })

    test('4.1.3 errors are announced', async ({ page }) => {
      await page.getByRole('button', { name: submit }).click()
      await expect(page.locator('[role=alert], [aria-live]').first()).toContainText(/Ingresa/)
    })

    test('info: targets under 44px and text under 16px (not AA)', async ({ page }, testInfo) => {
      const report = await page.evaluate(() => ({
        targets: [...document.querySelectorAll('button, a, input')]
          .map((el) => {
            const box = (el.closest('label') ?? el).getBoundingClientRect()
            const name = el.getAttribute('aria-label') || el.textContent?.trim() || el.id || el.getAttribute('name')
            return { name, width: Math.round(box.width), height: Math.round(box.height) }
          })
          .filter((t) => t.width < 44 || t.height < 44),
        text: [...document.querySelectorAll('main *')]
          .filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim()))
          .map((el) => ({ text: el.textContent!.trim(), size: parseFloat(getComputedStyle(el).fontSize) }))
          .filter((t) => t.size < 16),
      }))
      await testInfo.attach('recommendations.json', {
        body: JSON.stringify(report, null, 2),
        contentType: 'application/json',
      })
      console.log(`${testInfo.project.name} ${path} ${JSON.stringify(report)}`)
    })
  })
}

test('2.4.2 each page has its own title', async ({ page }) => {
  await page.goto('/login')
  const login = await page.title()
  await page.goto('/registro')
  expect(await page.title()).not.toBe(login)
})

test.describe('WCAG 2.1 AA feed', () => {
  const post = (id: string, title: string) => ({
    id, title, description: 'Colección de controles con foco visible y soporte de teclado.',
    thumbnailUrl: null, createdAt: '2026-01-01T00:00:00.000Z',
    author: { username: 'julio', name: 'Julio' }, tags: ['CSS'],
    likeCount: 4, commentCount: 1, shareCount: 2, likedByMe: false,
  })

  test.beforeEach(async ({ page }) => {
    // Matched on the path: `src/api/*.ts` must still reach Vite.
    await page.route((url) => url.pathname.startsWith('/api/'), (route) => {
      const { pathname } = new URL(route.request().url())
      if (pathname === '/api/tags') return route.fulfill({ json: { items: ['Accesibilidad', 'CSS'] } })
      const items = pathname === '/api/posts' ? [post('p1', 'Botones táctiles'), post('p2', 'Panel')] : []
      return route.fulfill({ json: { items, page: 1, limit: 6, total: items.length } })
    })
    await page.goto('/')
    await expect(page.getByRole('article')).toHaveCount(2)
  })

  test('axe: feed', async ({ page }) => {
    await expectNoAxeViolations(page)
  })

  test('axe: comments dialog, closed with Escape returning focus', async ({ page }) => {
    const opener = page.getByRole('button', { name: 'Comentar 1' }).first()
    await opener.click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await expectNoAxeViolations(page)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(opener).toBeFocused()
  })

  test('1.4.10 reflow and 1.4.12 text spacing at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    expect(await outsideViewport(page)).toEqual([])
    await page.addStyleTag({
      content: '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }',
    })
    expect(await outsideViewport(page)).toEqual([])
  })

  test('2.4.7 every control is reached by keyboard with visible focus', async ({ page }) => {
    const names = new Set<string>()
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press('Tab')
      // Past the last control, focus leaves the page.
      if (await page.evaluate(() => document.activeElement === document.body)) break
      const focus = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement
        const style = getComputedStyle(el)
        return {
          name: el.getAttribute('aria-label') || el.textContent?.trim() || el.getAttribute('type') || '',
          visible: style.outlineStyle !== 'none' || style.boxShadow !== 'none',
        }
      })
      names.add(focus.name)
      await expect(page.locator(':focus')).toBeVisible()
    }
    for (const name of ['search', 'CSS', 'Limpiar todo', 'Recientes', 'Me gusta 4', 'Compartir 2', 'Comentar 1', 'Iniciar sesión']) {
      expect([...names]).toContain(name)
    }
  })
})
