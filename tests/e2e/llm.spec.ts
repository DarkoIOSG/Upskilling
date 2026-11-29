import { expect, test, type Page } from '@playwright/test';

const noOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const stored = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('upskilling.progress.v1') ?? '{}'));
const switchTrack = async (page: Page, isMobile: boolean, name: RegExp) => {
  if (isMobile) await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('group', { name: 'Learning track' }).getByRole('button', { name }).click();
};

test('the LLM track has lessons, interview prep and review in its navigation', async ({
  page,
  isMobile,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Explore LLMs', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'LLM theory.', exact: true })).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(31);
  await expect(page.getByText(/31 lessons · 93 questions · 62 interview questions/)).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
  const bottom = page.getByRole('navigation', { name: 'Mobile navigation' });
  if (isMobile) {
    await expect(bottom.getByRole('button', { name: 'Learn LLMs' })).toBeVisible();
    await bottom.getByRole('button', { name: 'Interview' }).click();
  } else {
    const main = page.getByRole('navigation', { name: 'Main navigation' });
    await expect(main.getByRole('button', { name: 'LLM theory' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(page.getByRole('button', { name: /Attention to log-probs/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await main.getByRole('button', { name: 'Interview prep' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Interview prep.', exact: true })).toBeVisible();
  await expect(page.getByText('0 of 62 ready')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Question 1 of 62')).toBeVisible();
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
  expect((await stored(page)).attempts[0].topicId).toBe('llm-attention-idea');
});

test('a lesson shows interview questions, a follow-up and its mapped sources', async ({ page }) => {
  await page.goto('/#llm');
  await page.getByRole('textbox', { name: 'Search theory lessons' }).fill('rotary position');
  const card = page.getByRole('article').filter({
    has: page.getByRole('heading', { name: 'Rotary position embeddings (RoPE)', exact: true }),
  });
  await card.getByRole('button', { name: 'Read lesson', exact: true }).click();
  const section = page.getByRole('region', { name: 'Interview questions' });
  await expect(
    section.getByRole('heading', {
      name: 'Explain RoPE and why it is the standard choice in current LLMs.',
    }),
  ).toBeVisible();
  await section
    .getByRole('button', { name: 'Show what a strong answer covers', exact: true })
    .first()
    .click();
  await expect(
    section.getByText(
      'How do you apply the rotation in practice without building rotation matrices?',
    ),
  ).toBeVisible();
  await section
    .getByRole('button', { name: 'Show a good answer to the follow-up', exact: true })
    .click();
  await expect(section.getByText(/precompute cos and sin tables/)).toBeVisible();
  await expect(
    page.getByRole('link', { name: /Raschka · Bonus · Converting GPT to Llama 2/ }),
  ).toHaveAttribute('href', /converting-gpt-to-llama2\.ipynb$/);
  await expect(
    page.getByRole('link', { name: /Llama 3 · 3\.2 · Model architecture · p\. 6/ }),
  ).toHaveAttribute('href', 'https://arxiv.org/pdf/2407.21783#page=6');
  await page
    .getByRole('button', { name: 'Practise all of them in interview prep', exact: true })
    .click();
  await expect(page.getByRole('heading', { name: 'Interview prep.', exact: true })).toBeVisible();
  await expect(page.getByText('Question 1 of 62')).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
});

test('LLM interview ratings are saved separately from deep learning', async ({ page }) => {
  await page.goto('/#llm-interview');
  await expect(
    page.getByRole('heading', {
      name: 'Why did transformers replace RNNs for language modelling?',
    }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Show what a strong answer covers', exact: true }).click();
  await page.getByRole('button', { name: 'I could answer this', exact: true }).click();
  await expect(page.getByText('1 of 62 ready')).toBeVisible();
  expect((await stored(page)).interview).toEqual(['llm-attention-idea-iq1']);
  await page
    .getByRole('combobox', { name: 'Filter interview questions by module' })
    .selectOption('KV cache');
  await expect(page.getByText('Question 1 of 8')).toBeVisible();
  await expect(
    page.getByRole('heading', {
      name: 'Explain the difference between prefill and decode in LLM inference.',
    }),
  ).toBeVisible();
  await page.goto('/#dl-interview');
  await expect(page.getByText('0 of 60 ready')).toBeVisible();
  await page.goto('/#progress');
  await expect(page.getByText(/1 of 62 interview questions you rated ready/)).toBeVisible();
  await expect(
    page
      .locator('.theory-dashboard')
      .filter({ has: page.getByRole('heading', { name: 'Deep learning progress' }) })
      .getByText(/0 of 60 interview questions you rated ready/),
  ).toBeVisible();
});

test('the LLM library labels the paid books and links the key papers by page', async ({ page }) => {
  await page.goto('/#llm');
  await page.getByRole('button', { name: 'Books & coverage', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Your reading library' })).toBeVisible();
  await expect(page.locator('.theory-coverage-row')).toHaveCount(98);
  await expect(page.getByText('PAID BOOK · FREE CODE NOTEBOOKS')).toHaveCount(2);
  await expect(page.getByText('KEY PAPER · FREE ON ARXIV')).toHaveCount(3);
  // Paper cards start collapsed; the two books start open.
  await page
    .locator('.theory-book')
    .filter({ has: page.getByRole('heading', { name: 'Attention Is All You Need' }) })
    .locator('summary')
    .click();
  await expect(
    page.getByRole('link', { name: /^3\.2\.1 · Scaled dot-product attention · p\. 4/ }),
  ).toHaveAttribute('href', 'https://arxiv.org/pdf/1706.03762#page=4');
  await expect(page.getByRole('link', { name: /^3\.5 · Hiding future words/ })).toHaveAttribute(
    'href',
    'https://github.com/rasbt/LLMs-from-scratch/blob/main/ch03/01_main-chapter-code/ch03.ipynb',
  );
  expect(await noOverflow(page)).toBe(true);
});

test('switching between the two interview tracks does not carry state across', async ({
  page,
  isMobile,
}) => {
  await page.goto('/#dl');
  await page.getByRole('button', { name: 'Books & coverage', exact: true }).click();
  await expect(page.locator('.theory-coverage-row')).toHaveCount(67);
  await switchTrack(page, isMobile, /Attention to log-probs/);
  await expect(page.getByRole('heading', { name: 'LLM theory.', exact: true })).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(31);
  await expect(page.locator('.theory-coverage-row')).toHaveCount(0);
});
