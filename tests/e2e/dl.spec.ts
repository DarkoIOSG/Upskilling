import { expect, test, type Page } from '@playwright/test';

const noOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const stored = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('upskilling.progress.v1') ?? '{}'));

test('the deep learning track has lessons, interview prep and review in its navigation', async ({
  page,
  isMobile,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Explore deep learning', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Deep learning theory.', exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(30);
  await expect(page.getByText(/30 lessons · 90 questions · 60 interview questions/)).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
  const bottom = page.getByRole('navigation', { name: 'Mobile navigation' });
  if (isMobile) {
    await expect(bottom.getByRole('button', { name: 'Learn DL' })).toBeVisible();
    await bottom.getByRole('button', { name: 'Interview' }).click();
  } else {
    const main = page.getByRole('navigation', { name: 'Main navigation' });
    await expect(main.getByRole('button', { name: 'Deep learning' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(page.getByRole('button', { name: /Theory & interview prep/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await main.getByRole('button', { name: 'Interview prep' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Interview prep.', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Interview prep.', exact: true })).toBeVisible();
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
  expect((await stored(page)).attempts[0].topicId).toBe('dl-networks');
});

test('a lesson shows interview questions with model points and a follow-up', async ({ page }) => {
  await page.goto('/#dl');
  await page.getByRole('textbox', { name: 'Search theory lessons' }).fill('Chinchilla');
  const card = page.getByRole('article').filter({
    has: page.getByRole('heading', {
      name: 'Compute-optimal training: Kaplan versus Chinchilla',
      exact: true,
    }),
  });
  await card.getByRole('button', { name: 'Read lesson', exact: true }).click();
  const section = page.getByRole('region', { name: 'Interview questions' });
  await expect(
    section.getByRole('heading', {
      name: 'What is the Chinchilla scaling law, and how did it change LLM training?',
    }),
  ).toBeVisible();
  await section
    .getByRole('button', { name: 'Show what a strong answer covers', exact: true })
    .first()
    .click();
  await expect(section.getByText('A strong answer covers').first()).toBeVisible();
  await expect(
    section.getByText('Why do recent models train far beyond 20 tokens per parameter?'),
  ).toBeVisible();
  await section
    .getByRole('button', { name: 'Show a good answer to the follow-up', exact: true })
    .click();
  await expect(section.getByText(/Chinchilla optimizes training compute only/)).toBeVisible();
  await expect(
    page.getByRole('link', { name: /UDL · 12\.7 · Decoder model example: GPT3 · p\. 222/ }),
  ).toHaveAttribute('href', 'https://udlbook.github.io/udlbook/');
  await page
    .getByRole('button', { name: 'Practise all of them in interview prep', exact: true })
    .click();
  await expect(page.getByRole('heading', { name: 'Interview prep.', exact: true })).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
});

test('interview prep saves your own ratings without changing mastery', async ({ page }) => {
  await page.goto('/#dl-interview');
  await expect(page.getByText('0 of 60 ready')).toBeVisible();
  await expect(page.getByText('Question 1 of 60')).toBeVisible();
  await expect(
    page.getByRole('heading', {
      name: 'Why do neural networks need nonlinear activation functions?',
    }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Show what a strong answer covers', exact: true }).click();
  await expect(page.getByText('Likely follow-up')).toBeVisible();
  await page.getByRole('button', { name: 'I could answer this', exact: true }).click();
  await expect(page.getByText('Question 2 of 60')).toBeVisible();
  await expect(page.getByText('1 of 60 ready')).toBeVisible();
  await page.getByRole('button', { name: 'Practise again', exact: true }).click();
  await expect(page.getByText('Question 3 of 60')).toBeVisible();
  const data = await stored(page);
  expect(data.interview).toEqual(['dl-networks-iq1']);
  expect(data.attempts ?? []).toEqual([]);
  await page.reload();
  await expect(page.getByText('1 of 60 ready')).toBeVisible();
  // A new round puts the questions you have not rated ready first.
  await expect(
    page.getByRole('heading', {
      name: 'What does the universal approximation theorem say, and why is it not the explanation for deep learning’s success?',
    }),
  ).toBeVisible();
  await page
    .getByRole('combobox', { name: 'Filter interview questions by module' })
    .selectOption('Scaling laws');
  await expect(page.getByText('Question 1 of 8')).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'What are neural scaling laws, and why are they useful?' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Read the lesson', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Scaling laws: loss as a power law', exact: true }),
  ).toBeVisible();
  await page.goto('/#progress');
  await expect(page.getByText(/1 of 60 interview questions you rated ready/)).toBeVisible();
});

test('the deep learning library labels each book and maps every unit', async ({ page }) => {
  await page.goto('/#dl');
  await page.getByRole('button', { name: 'Books & coverage', exact: true }).click();
  await expect(page.locator('.theory-coverage-row')).toHaveCount(67);
  await expect(page.getByText('PUBLISHED BOOK · PAID OR THROUGH A LIBRARY')).toBeVisible();
  await expect(page.getByText('REFERENCE ONLY · THE 2016 CLASSIC')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Download the free PDF' })).toHaveAttribute(
    'href',
    /UnderstandingDeepLearning_.*\.pdf$/,
  );
  await expect(
    page.getByRole('link', { name: /Chapter 9 · Regularization · pp\. 253–285/ }),
  ).toHaveAttribute('href', 'https://doi.org/10.1007/978-3-031-45468-4_9');
  expect(await noOverflow(page)).toBe(true);
});
