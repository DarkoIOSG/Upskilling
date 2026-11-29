import { expect, test, type Page } from '@playwright/test';

const noOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const stored = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('upskilling.progress.v1') ?? '{}'));

for (const t of [
  {
    explore: 'Explore evals and data',
    heading: 'Evals and data theory.',
    lessons: 28,
    summary: /28 lessons · 84 questions · 56 interview questions/,
    mobile: 'Learn evals',
    nav: 'Evals and data',
    tagline: /Contamination to dedup/,
    ready: '0 of 56 ready',
    first: 'How would you design an evaluation for an LLM feature from scratch?',
    topic: 'evals-why-evals',
  },
  {
    explore: 'Explore LLM systems',
    heading: 'LLM systems theory.',
    lessons: 17,
    summary: /17 lessons · 51 questions · 34 interview questions/,
    mobile: 'Learn systems',
    nav: 'LLM systems',
    tagline: /Optional · senior roles/,
    ready: '0 of 34 ready',
    first: 'Estimate the GPU memory needed to train a 7B model with Adam.',
    topic: 'systems-training-memory',
  },
])
  test(`${t.nav}: lessons, interview prep and review are in the navigation`, async ({
    page,
    isMobile,
  }) => {
    await page.goto('/');
    await page.getByRole('button', { name: t.explore, exact: true }).click();
    await expect(page.getByRole('heading', { name: t.heading, exact: true })).toBeVisible();
    await expect(page.getByRole('article')).toHaveCount(t.lessons);
    await expect(page.getByText(t.summary)).toBeVisible();
    expect(await noOverflow(page)).toBe(true);
    const bottom = page.getByRole('navigation', { name: 'Mobile navigation' });
    const main = page.getByRole('navigation', { name: 'Main navigation' });
    if (isMobile) {
      await expect(bottom.getByRole('button', { name: t.mobile })).toBeVisible();
      await bottom.getByRole('button', { name: 'Interview' }).click();
    } else {
      await expect(main.getByRole('button', { name: t.nav })).toHaveAttribute(
        'aria-current',
        'page',
      );
      await expect(page.getByRole('button', { name: t.tagline })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      await main.getByRole('button', { name: 'Interview prep' }).click();
    }
    await expect(page.getByText(t.ready)).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: t.first })).toBeVisible();
    if (isMobile) await bottom.getByRole('button', { name: 'Review' }).click();
    else await main.getByRole('button', { name: 'Review' }).click();
    await expect(page.getByText('Adaptive theory review · Question 1 of 5')).toBeVisible();
    await page.locator('.check-option').first().click();
    await page.getByRole('button', { name: 'Check theory answer', exact: true }).click();
    await expect(page.locator('.check-feedback')).toBeVisible();
    expect((await stored(page)).attempts[0].topicId).toBe(t.topic);
  });

test('an evals lesson shows interview questions and links its sources', async ({ page }) => {
  await page.goto('/#evals');
  await page.getByRole('textbox', { name: 'Search theory lessons' }).fill('McNemar');
  const card = page.getByRole('article').filter({
    has: page.getByRole('heading', {
      name: 'Comparing two models on the same questions',
      exact: true,
    }),
  });
  await card.getByRole('button', { name: 'Read lesson', exact: true }).click();
  const section = page.getByRole('region', { name: 'Interview questions' });
  await section
    .getByRole('button', { name: 'Show what a strong answer covers', exact: true })
    .first()
    .click();
  await expect(section.getByText('When would you use a bootstrap here?')).toBeVisible();
  await expect(
    page.getByRole('link', { name: /Adding Error Bars · 4\.2 · Paired analysis · p\. 7/ }),
  ).toHaveAttribute('href', 'https://arxiv.org/pdf/2411.00640#page=7');
  expect(await noOverflow(page)).toBe(true);
});

test('opening a lesson in one track does not change another', async ({ page }) => {
  await page.goto('/#evals-interview');
  await page.getByRole('button', { name: 'Show what a strong answer covers', exact: true }).click();
  await page.getByRole('button', { name: 'I could answer this', exact: true }).click();
  await expect(page.getByText('1 of 56 ready')).toBeVisible();
  expect((await stored(page)).interview).toEqual(['evals-why-evals-iq1']);
  await page.getByRole('button', { name: 'Read the lesson', exact: true }).click();
  await expect(page.locator('.eyebrow', { hasText: /LESSON \d+ OF 28/ })).toBeVisible();
  await page.goto('/#systems');
  await expect(
    page.getByRole('heading', { name: 'LLM systems theory.', exact: true }),
  ).toBeVisible();
  await page.goto('/#systems-interview');
  await expect(page.getByText('0 of 34 ready')).toBeVisible();
  await page.goto('/#progress');
  const card = (heading: string) =>
    page
      .locator('.theory-dashboard')
      .filter({ has: page.getByRole('heading', { name: heading, exact: true }) });
  await expect(card('Evals and data progress')).toContainText('1 of 56 interview questions');
  await expect(card('LLM systems progress')).toContainText('0 of 34 interview questions');
});

test('both libraries list their sources and mark the paid book', async ({ page }) => {
  await page.goto('/#evals');
  await page.getByRole('button', { name: 'Books & coverage', exact: true }).click();
  await expect(page.getByText('CORE TEXT · PAID BOOK')).toBeVisible();
  await expect(page.getByText('KEY PAPER · FREE ON ARXIV')).toHaveCount(6);
  await expect(page.locator('.theory-coverage-row')).toHaveCount(83);
  expect(await noOverflow(page)).toBe(true);
  await page.goto('/#systems');
  await page.getByRole('button', { name: 'Books & coverage', exact: true }).click();
  await expect(page.getByText('CORE TEXT · FREE ONLINE')).toBeVisible();
  await expect(page.getByText('KEY PAPER · FREE ON ARXIV')).toHaveCount(7);
  await expect(page.locator('.theory-coverage-row')).toHaveCount(69);
  expect(await noOverflow(page)).toBe(true);
});

test('the overview marks LLM systems as optional and the sidebar fits nine tracks', async ({
  page,
  isMobile,
}) => {
  await page.goto('/');
  const card = page
    .locator('.theory-dashboard')
    .filter({ has: page.getByRole('heading', { name: 'LLM systems, from ZeRO to vLLM.' }) });
  await expect(card.getByText('OPTIONAL · FOR SENIOR ROLES')).toBeVisible();
  test.skip(isMobile, 'the sidebar is a drawer on phones');
  const group = page.getByRole('group', { name: 'Learning track' });
  await expect(group.getByRole('button')).toHaveCount(9);
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(
    page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('button', { name: 'My progress' }),
  ).toBeInViewport({ ratio: 1 });
});
