import { expect, test, type Page } from '@playwright/test';

const noOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const stored = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('upskilling.progress.v1') ?? '{}'));

test('the RL track has lessons, interview prep and review in its navigation', async ({
  page,
  isMobile,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Explore reinforcement learning', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Reinforcement learning theory.', exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(30);
  await expect(page.getByText(/30 lessons · 90 questions · 60 interview questions/)).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
  const bottom = page.getByRole('navigation', { name: 'Mobile navigation' });
  if (isMobile) {
    await expect(bottom.getByRole('button', { name: 'Learn RL' })).toBeVisible();
    await bottom.getByRole('button', { name: 'Interview' }).click();
  } else {
    const main = page.getByRole('navigation', { name: 'Main navigation' });
    await expect(main.getByRole('button', { name: 'RL theory' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(page.getByRole('button', { name: /MDPs to PPO/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await main.getByRole('button', { name: 'Interview prep' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Interview prep.', exact: true })).toBeVisible();
  await expect(page.getByText('0 of 60 ready')).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('heading', {
      name: 'How does reinforcement learning differ from supervised learning?',
    }),
  ).toBeVisible();
  if (isMobile) await bottom.getByRole('button', { name: 'Review' }).click();
  else
    await page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('button', { name: 'Review' })
      .click();
  await expect(page.getByText('Adaptive theory review · Question 1 of 5')).toBeVisible();
  await page.locator('.check-option').first().click();
  await page.getByRole('button', { name: 'Check theory answer', exact: true }).click();
  await expect(page.locator('.check-feedback')).toBeVisible();
  expect((await stored(page)).attempts[0].topicId).toBe('rl-rl-problem');
});

test('a lesson shows interview questions, a follow-up and its mapped sources', async ({ page }) => {
  await page.goto('/#rl');
  await page.getByRole('textbox', { name: 'Search theory lessons' }).fill('clipped surrogate');
  const card = page.getByRole('article').filter({
    has: page.getByRole('heading', { name: 'PPO’s clipped objective', exact: true }),
  });
  await card.getByRole('button', { name: 'Read lesson', exact: true }).click();
  const section = page.getByRole('region', { name: 'Interview questions' });
  await expect(
    section.getByRole('heading', {
      name: 'Write down PPO’s clipped objective and explain each part.',
    }),
  ).toBeVisible();
  await section
    .getByRole('button', { name: 'Show what a strong answer covers', exact: true })
    .first()
    .click();
  await expect(
    section.getByText('Why take the min instead of just using the clipped term?'),
  ).toBeVisible();
  await section
    .getByRole('button', { name: 'Show a good answer to the follow-up', exact: true })
    .click();
  await expect(section.getByText(/bounds the unclipped surrogate from below/)).toBeVisible();
  await expect(
    page.getByRole('link', { name: /PPO · 3 · Clipped surrogate objective · p\. 3/ }),
  ).toHaveAttribute('href', 'https://arxiv.org/pdf/1707.06347#page=3');
  await expect(
    page.getByRole('link', { name: /Spinning Up · Algorithms · Proximal Policy Optimization/ }),
  ).toHaveAttribute('href', 'https://spinningup.openai.com/en/latest/algorithms/ppo.html');
  await page
    .getByRole('button', { name: 'Practise all of them in interview prep', exact: true })
    .click();
  await expect(page.getByRole('heading', { name: 'Interview prep.', exact: true })).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
});

test('RL interview ratings are saved separately and filter by module', async ({ page }) => {
  await page.goto('/#rl-interview');
  await page.getByRole('button', { name: 'Show what a strong answer covers', exact: true }).click();
  await page.getByRole('button', { name: 'I could answer this', exact: true }).click();
  await expect(page.getByText('1 of 60 ready')).toBeVisible();
  expect((await stored(page)).interview).toEqual(['rl-rl-problem-iq1']);
  await page
    .getByRole('combobox', { name: 'Filter interview questions by module' })
    .selectOption('TRPO and PPO');
  await expect(page.getByText('Question 1 of 8')).toBeVisible();
  await expect(
    page.getByRole('heading', {
      name: 'Why can a policy-gradient update be catastrophic, and how do trust regions help?',
    }),
  ).toBeVisible();
  await page.goto('/#llm-interview');
  await expect(page.getByText('0 of 62 ready')).toBeVisible();
  await page.goto('/#progress');
  await expect(page.getByText(/\b1 of 60 interview questions you rated ready/)).toBeVisible();
});

test('the RL library maps Sutton and Barto by page and labels each source', async ({ page }) => {
  await page.goto('/#rl');
  await page.getByRole('button', { name: 'Books & coverage', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Your free reading library' })).toBeVisible();
  await expect(page.locator('.theory-coverage-row')).toHaveCount(97);
  await expect(page.getByText('CORE TEXT · FREE FROM THE AUTHORS')).toBeVisible();
  await expect(page.getByText('FREE ONLINE · OPENAI')).toBeVisible();
  await expect(page.getByText('KEY PAPER · FREE ON ARXIV')).toHaveCount(2);
  await expect(
    page.getByRole('link', { name: /^13\.5 · Actor–Critic Methods · p\. 331/ }),
  ).toHaveAttribute('href', 'http://incompleteideas.net/book/RLbook2020.pdf#page=353');
  expect(await noOverflow(page)).toBe(true);
});
