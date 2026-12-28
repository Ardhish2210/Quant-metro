import { expect, test } from '@playwright/test'

const player = 'section[aria-label="Watch it happen"]'

test('the roadmap chart switches examples and lets you inspect individual points', async ({ page }) => {
  await page.goto('#/')
  const examples = page.getByRole('group', { name: 'Chart examples' })
  const point = page.getByRole('slider', { name: 'Inspect data point' })
  await expect(examples.getByRole('button', { name: 'Trend' })).toHaveAttribute('aria-pressed', 'true')
  await expect(point).toHaveAttribute('aria-valuetext', 'Point 24, value ₹142')
  await examples.getByRole('button', { name: 'Drawdown' }).click()
  await expect(page.getByText('from peak', { exact: true })).toBeVisible()
  await expect(point).toHaveAttribute('aria-valuetext', 'Point 24, value 108')
  await point.press('Home')
  await expect(point).toHaveAttribute('aria-valuetext', 'Point 1, value 100')
})

test('the command bar can pause motion without leaving the roadmap', async ({ page }) => {
  await page.goto('#/')
  const motion = page.getByRole('button', { name: 'Reduce animation' })
  await motion.click()
  await expect(motion).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'still')
  await expect(page.getByRole('checkbox', { name: 'Less animation' })).toBeChecked()
  await motion.click()
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'full')
})

test('reducing motion stops automatic lesson playback but keeps the controls usable', async ({ page }) => {
  await page.goto('#/learn/spread')
  const scene = page.locator(player)
  await expect(scene.getByRole('button', { name: 'Pause' })).toBeVisible()
  await page.getByRole('button', { name: 'Reduce animation' }).click()
  await expect(scene.getByRole('button', { name: 'Play' })).toBeVisible()
  await scene.getByRole('button', { name: 'Next step' }).click()
  await expect(scene.getByRole('img', { name: /Step 2 of 4/ })).toBeVisible()
})

test('lesson animation plays by itself, pauses and can be stepped through', async ({ page }) => {
  await page.goto('#/learn/spread')
  const scene = page.locator(player)
  await scene.scrollIntoViewIfNeeded()
  const steps = scene.getByRole('listitem').getByRole('button')
  await expect(steps.nth(1)).toHaveAttribute('aria-current', 'step', { timeout: 9000 })
  await scene.getByRole('button', { name: 'Pause' }).click()
  await expect(scene.getByRole('button', { name: 'Play' })).toBeVisible()
  await steps.last().click()
  await expect(scene.getByRole('img', { name: /Step 4 of 4/ })).toContainText('Gap ₹0.40')
  await expect(scene.getByRole('button', { name: 'Next step' })).toBeDisabled()
  await scene.getByRole('button', { name: 'Replay' }).click()
  await expect(steps.first()).toHaveAttribute('aria-current', 'step')
})

test('a wrong answer explains itself and a right one lights the lamp', async ({ page }) => {
  await page.goto('#/learn/spread')
  const check = page.locator('#check')
  await check.getByRole('button', { name: '0.50', exact: true }).click()
  await expect(check.getByText(/Not quite/)).toBeVisible()
  await expect(check.locator('[data-state=wrong]').first()).toBeVisible()
  await check.getByRole('button', { name: '1.00', exact: true }).click()
  await expect(check.getByText(/^Correct\./)).toBeVisible()
  await expect(check.getByText(/1 \/ 3 correct/)).toBeVisible()
})

test('less animation is remembered and stops the movement', async ({ page }) => {
  await page.goto('#/')
  await page.getByRole('checkbox', { name: 'Less animation' }).check()
  await page.reload()
  await expect(page.getByRole('checkbox', { name: 'Less animation' })).toBeChecked()
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'still')
  const art = page.locator('.board-art')
  await art.waitFor()
  const before = await art.screenshot()
  await page.waitForTimeout(600)
  expect((await art.screenshot()).equals(before)).toBe(true)
  await page.goto('#/learn/spread')
  await expect(page.locator(player).getByRole('button', { name: 'Play' })).toBeVisible()
  await expect(page.locator('[data-reveal]')).toHaveCount(0)
})

test('sections hidden before scrolling all appear by the end of the lesson', async ({ page }) => {
  await page.goto('#/learn/spread')
  await page.locator('[data-reveal=waiting]').first().waitFor({ state: 'attached' })
  for (let i = 0; i < 40; i++) {
    await page.mouse.wheel(0, 500)
    await page.waitForTimeout(40)
  }
  await expect(page.locator('[data-reveal=waiting]')).toHaveCount(0)
})

test('old saved progress without the animation setting still loads', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('quant-metro.progress', JSON.stringify({
    version: 1, light: false, green: false, deep: false, last: 'spread', done: ['spread'], passed: [], missions: [],
    notes: {}, cards: {}, days: [], reviews: [], discipline: [],
  })))
  await page.goto('#/progress')
  await expect(page.getByText('1/94')).toBeVisible()
  await expect(page.getByRole('alert')).toHaveCount(0)
})
