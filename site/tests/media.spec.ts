import { expect, test } from '@playwright/test'
import { phases } from '../content/course.ts'

test('reader speaks successive passages, pauses, changes pace and stops on navigation', async ({ page }) => {
  await page.goto('/#/learn/spread')
  await page.locator('#recall').waitFor()
  await page.getByRole('button', { name: 'Listen to this page' }).click()
  const reader = page.getByRole('region', { name: 'Page reader' })
  await expect(reader.getByRole('status')).toHaveText(/Reading · 2 of/, { timeout: 15000 })
  await reader.getByRole('button', { name: 'Pause' }).click()
  await expect(reader.getByRole('status')).toHaveText(/Paused · 2 of/)
  await reader.getByLabel('Reading pace').selectOption({ label: 'Slow' })
  await reader.getByRole('button', { name: 'Next passage' }).click()
  await expect(reader.getByRole('status')).toHaveText(/Paused · 3 of/)
  await reader.getByRole('button', { name: 'Resume' }).click()
  await expect(reader.getByRole('status')).toHaveText(/Reading · 3 of/)
  await expect(reader.getByLabel('Read from').locator('option').filter({ hasText: 'A deeper look' }).first()).toBeAttached()
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Videos' }).click()
  await expect(reader).not.toBeAttached()
  await expect(page.getByRole('heading', { name: 'Video library' })).toBeVisible()
})

test('all course endings have the right recap and every film covers every lesson', async ({ page }) => {
  test.setTimeout(90000)
  await page.goto('/#/videos')
  await expect(page.locator('video')).toHaveCount(phases.length)
  for (const [i, phase] of phases.entries()) {
    const video = page.locator('video').first()
    for (const route of [`/phase/${i}`, `/phase/${i}/mission`, `/learn/${phase.lessons.at(-1)!.id}`, `/videos/${i}`]) {
      await page.goto(`/#${route}`)
      await expect(video).toHaveAttribute('src', new RegExp(`/films/phase-${i}\\.mp4$`))
      await expect(video.locator('track')).toHaveAttribute('src', new RegExp(`/films/phase-${i}\\.vtt$`))
      await expect(page.locator('.recap-chapters button')).toHaveCount(phase.lessons.length)
    }
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(phase.title)
    await page.locator('.recap-chapters button').last().click()
    await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(90)
    await expect.poll(() => video.evaluate(v => v.readyState)).toBeGreaterThanOrEqual(2)
    const duration = await video.evaluate(v => v.duration)
    expect(duration).toBeGreaterThanOrEqual(120)
    expect(duration).toBeLessThanOrEqual(300)
    await expect(page.locator('.recap-chapters a').last()).toHaveAttribute('href', `#/learn/${phase.lessons.at(-1)!.id}`)
  }
})

test('video playback and the on-device reader take turns on a small screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 })
  await page.goto('/#/videos/0')
  const player = page.locator('video').first()
  await page.locator('.recap-chapters button').first().click()
  await expect.poll(() => player.evaluate(v => v.currentTime)).toBeGreaterThan(.2)
  await page.getByRole('button', { name: 'Listen to this page' }).click()
  const reader = page.getByRole('region', { name: 'Page reader' })
  await expect(reader.getByRole('status')).toContainText('Reading')
  expect(await player.evaluate(v => v.paused)).toBe(true)
  await player.evaluate(v => v.play())
  await expect(reader.getByRole('status')).toContainText('Paused')
  await reader.getByRole('button', { name: 'Stop reading' }).click()
  await expect(reader).toBeHidden()
  expect(await page.locator('html').evaluate(el => el.scrollWidth)).toBeLessThanOrEqual(360)
})
