import { expect, test } from '@playwright/test'

test('course map selects a phase and opens its lesson list', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Course map' })).toBeVisible()
  const map = page.getByRole('region', { name: 'Interactive course map' })
  const phase = map.getByRole('button', { name: /Phase 1:/ })
  await phase.click()
  await expect(phase).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('link', { name: /View all \d+ lessons/ }).click()
  await expect(page).toHaveURL('/#/phase/1')
  await expect(page.getByRole('link', { name: /Start lesson 1/ })).toBeVisible()
})

test('start learning, pass the quiz, save a note and continue', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Start learning' }).click()
  await expect(page).toHaveURL('/#/learn/spread')
  for (const name of ['99.90', '100.20', '1.00']) {
    await page.getByRole('button', { name, exact: true }).click()
  }
  await expect(page.getByText(/3 \/ 3 correct · Check passed/)).toBeVisible()
  const note = page.getByRole('textbox', { name: /Explain to a friend/ })
  await note.fill('Buy at the ask, sell at the bid.')
  await page.getByRole('button', { name: 'Finish lesson' }).click()
  await page.reload()
  await expect(note).toHaveValue('Buy at the ask, sell at the bid.')
  await expect(page.getByText(/Passed previously/)).toBeVisible()
  await expect(page.getByText(/Lesson complete ·/)).toBeVisible()
  await page.getByRole('link', { name: /Next: Who handles your order/ }).click()
  await expect(page).toHaveURL('/#/learn/market-plumbing')
  await page.getByRole('link', { name: 'QuantMetro home' }).click()
  await expect(page.getByRole('link', { name: 'Continue learning' })).toHaveAttribute('href', '#/learn/market-plumbing')
})

test('spread book charges the spread for a round trip and resets', async ({ page }) => {
  await page.goto('/#/learn/spread')
  const position = page.getByRole('status').filter({ hasText: 'Position:' })
  await page.getByRole('spinbutton', { name: 'Shares' }).fill('5')
  await page.getByRole('button', { name: 'Buy at market' }).click()
  await expect(position).toContainText('Position: 5 · Cash flow: −₹500.50')
  await page.getByRole('button', { name: 'Sell at market' }).click()
  await expect(position).toContainText('Position: 0 · Net result: −₹1.00')
  await page.getByRole('button', { name: 'Reset book' }).click()
  await expect(position).toContainText('Net result: ₹0.00')
})

test('spread lesson runs edited standard Python and restores the example', async ({ page }) => {
  test.setTimeout(60_000)
  await page.goto('/#/learn/spread')
  const editor = page.getByRole('textbox', { name: 'Python code' })
  const example = await editor.inputValue()
  await editor.fill('from statistics import mean\nprint("Mean price:", mean([99, 103]))')
  await page.getByRole('button', { name: 'Run code' }).click()
  await expect(page.getByText('Mean price: 101', { exact: true })).toBeVisible({ timeout: 45_000 })
  await page.getByRole('button', { name: 'Reset code' }).click()
  await expect(editor).toHaveValue(example)
})

test('mission answer and completion survive reload', async ({ page }) => {
  await page.goto('/#/phase/0')
  await page.getByRole('link', { name: /Open mission/ }).click()
  const answer = page.getByRole('textbox', { name: 'Your mission answer' })
  await answer.fill('Compare the execution price with the best quote.')
  await page.getByText(/Review your work/).click()
  await expect(page.getByRole('heading', { name: 'Model answer' })).toBeVisible()
  await page.getByRole('button', { name: 'Finish mission' }).click()
  await page.reload()
  await expect(answer).toHaveValue('Compare the execution price with the best quote.')
  await expect(page.getByText(/Mission complete ·/)).toBeVisible()
})

test.describe('mobile', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })

  test('start the first lesson by touch', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Start learning' }).tap()
    await expect(page.getByRole('heading', { name: 'The bid-ask spread' })).toBeVisible()
  })
})
