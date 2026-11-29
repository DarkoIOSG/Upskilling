import { expect, test, type Page } from '@playwright/test';

const noOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const stored = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('upskilling.progress.v1') ?? '{}'));

test('the RLHF track has lessons, interview prep and review in its navigation', async ({
  page,
  isMobile,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Explore RLHF', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'RLHF theory.', exact: true })).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(27);
  await expect(page.getByText(/27 lessons · 81 questions · 54 interview questions/)).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
  const bottom = page.getByRole('navigation', { name: 'Mobile navigation' });
  if (isMobile) {
    await expect(bottom.getByRole('button', { name: 'Learn RLHF' })).toBeVisible();
    await bottom.getByRole('button', { name: 'Interview' }).click();
  } else {
    const main = page.getByRole('navigation', { name: 'Main navigation' });
    await expect(main.getByRole('button', { name: 'RLHF theory' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(page.getByRole('button', { name: /Preferences to LoRA/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await main.getByRole('button', { name: 'Interview prep' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Interview prep.', exact: true })).toBeVisible();
  await expect(page.getByText('0 of 54 ready')).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Walk me through a modern LLM post-training pipeline.' }),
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
  expect((await stored(page)).attempts[0].topicId).toBe('rlhf-post-training');
});

test('a lesson shows interview questions, a follow-up and its mapped sources', async ({ page }) => {
  await page.goto('/#rlhf');
  await page.getByRole('textbox', { name: 'Search theory lessons' }).fill('Bradley');
  const card = page.getByRole('article').filter({
    has: page.getByRole('heading', {
      name: 'The Bradley–Terry model and reward modeling',
      exact: true,
    }),
  });
  await card.getByRole('button', { name: 'Read lesson', exact: true }).click();
  const section = page.getByRole('region', { name: 'Interview questions' });
  await expect(
    section.getByRole('heading', {
      name: 'Explain the Bradley–Terry model and how a reward model is trained with it.',
    }),
  ).toBeVisible();
  await section
    .getByRole('button', { name: 'Show what a strong answer covers', exact: true })
    .first()
    .click();
  await expect(
    section.getByText('What are the limitations of the Bradley–Terry assumption?'),
  ).toBeVisible();
  await section
    .getByRole('button', { name: 'Show a good answer to the follow-up', exact: true })
    .click();
  await expect(section.getByText(/intransitive preferences/)).toBeVisible();
  await expect(
    page.getByRole('link', { name: /Lambert · Reward Modeling · Training a Bradley-Terry/ }),
  ).toHaveAttribute(
    'href',
    'https://rlhfbook.com/c/05-reward-models#training-a-bradley-terry-reward-model',
  );
  await expect(page.getByRole('link', { name: /DPO · 3 · Preliminaries · p\. 3/ })).toHaveAttribute(
    'href',
    'https://arxiv.org/pdf/2305.18290#page=3',
  );
  expect(await noOverflow(page)).toBe(true);
});

test('RLHF interview ratings are saved separately and filter by module', async ({ page }) => {
  await page.goto('/#rlhf-interview');
  await page.getByRole('button', { name: 'Show what a strong answer covers', exact: true }).click();
  await page.getByRole('button', { name: 'I could answer this', exact: true }).click();
  await expect(page.getByText('1 of 54 ready')).toBeVisible();
  expect((await stored(page)).interview).toEqual(['rlhf-post-training-iq1']);
  await page
    .getByRole('combobox', { name: 'Filter interview questions by module' })
    .selectOption('LoRA and QLoRA');
  await expect(page.getByText('Question 1 of 6')).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Explain how LoRA works and why it is efficient.' }),
  ).toBeVisible();
  await page.goto('/#rl-interview');
  await expect(page.getByText('0 of 60 ready')).toBeVisible();
  await page.goto('/#progress');
  await expect(page.getByText(/1 of 54 interview questions you rated ready/)).toBeVisible();
});

test('the RLHF library links the book by section and the six papers by page', async ({ page }) => {
  await page.goto('/#rlhf');
  await page.getByRole('button', { name: 'Books & coverage', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Your free reading library' })).toBeVisible();
  await expect(page.locator('.theory-coverage-row')).toHaveCount(84);
  await expect(page.getByText('CORE TEXT · FREE ONLINE AND ON ARXIV')).toBeVisible();
  await expect(page.getByText('KEY PAPER · FREE ON ARXIV')).toHaveCount(6);
  await expect(
    page.getByRole('link', { name: /^Direct-Alignment Algorithms · DPO derivation/ }),
  ).toHaveAttribute('href', 'https://rlhfbook.com/c/08-direct-alignment#dpo-derivation');
  expect(await noOverflow(page)).toBe(true);
});
