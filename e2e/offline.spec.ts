import { expect, test } from '@playwright/test'
import { pl } from '../src/i18n/locales/pl.ts'

const { crew, teams, matches, scoreboard } = pl
const POINTS_TO_WIN = 15

test('plays a whole tournament without a connection', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await context.setOffline(true)
  await page.reload()

  await page.getByRole('button', { name: crew.paste }).click()
  const roster = Array.from(
    { length: 12 },
    (_, index) => `${crew.playerName} ${'ABCDEFGHIJKL'[index]} ${(index % 10) + 1}`,
  )
  await page.getByRole('dialog').getByRole('textbox').fill(roster.join('\n'))
  await page.getByRole('dialog').getByRole('button', { name: crew.add }).click()
  await page.getByRole('link', { name: crew.next }).click()

  await page.getByRole('radio', { name: '3' }).check()
  await page.getByRole('link', { name: teams.next }).click()
  await page.getByRole('radio', { name: matches.formats.setTo15 }).check()
  await page.getByRole('button', { name: matches.create(3) }).click()
  await page.getByRole('listitem').first().getByRole('link').click()

  for (const [home, away] of ['AB', 'AC', 'BC']) {
    await page.getByRole('button', { name: teams.team(home) }).click()
    for (let points = 0; points < POINTS_TO_WIN; points++) {
      await page.getByRole('button', { name: scoreboard.addPoint(teams.team(home), points) }).click()
    }
    await expect(page.getByRole('status')).toHaveText(scoreboard.winner(teams.team(home)))
    await expect(page.getByText(teams.team(away))).toBeVisible()
    await page.getByRole('link', { name: home === 'B' ? scoreboard.finish : scoreboard.next }).click()
  }

  await page.reload()
  await expect(page.getByRole('row')).toHaveText([/./, /A.*2.*30:0/, /B.*1.*15:15/, /C.*0.*0:30/])
})

test('opens the example from the first screen', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: crew.loadDemo }).click()
  await expect(page.getByRole('row')).toHaveCount(4)
})
