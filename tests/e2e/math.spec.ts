import { expect, test, type Page } from '@playwright/test';
import { mathQuestions } from '../../src/data/math-curriculum';

// These tests run real NumPy in the browser. The first start downloads the
// pinned Pyodide release and the NumPy wheel, so those steps allow extra time.
const PYTHON = { timeout: 90_000 };
const solution = (id: string) => mathQuestions.find((q) => q.id === id)!.solution;
const noOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const stored = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('upskilling.progress.v1') ?? '{}'));

test('the math track has its own path, theory and practice navigation', async ({
  page,
  isMobile,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Explore math for ML', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Math for machine learning.', exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(15);
  expect(await noOverflow(page)).toBe(true);
  const bottom = page.getByRole('navigation', { name: 'Mobile navigation' });
  if (isMobile) {
    await expect(bottom.getByRole('button', { name: 'Learn math' })).toBeVisible();
    await page.getByRole('button', { name: 'Open navigation' }).click();
  }
  const main = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(main.getByRole('button', { name: 'Math path' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(page.getByRole('button', { name: /Math for ML/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await main.getByRole('button', { name: 'Math theory' }).click();
  await expect(page.getByRole('heading', { name: 'Math theory.', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Math theory.', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Open the math path', exact: true }).click();
  await page.getByRole('textbox', { name: 'Search math concepts' }).fill('mutual information');
  await expect(page.getByRole('article')).toHaveCount(1);
  await page.getByRole('button', { name: 'Short lesson', exact: true }).click();
  const lesson = page.getByRole('dialog');
  await lesson.getByRole('button', { name: 'Quick check (2)', exact: true }).click();
  await expect(
    lesson.getByText('What is the entropy of a fair six-sided die, in bits?'),
  ).toBeVisible();
  await lesson.getByRole('button', { name: 'Close dialog', exact: true }).click();
  await page.goto('/#overview');
  await page.reload();
  if (isMobile) await expect(bottom.getByRole('button', { name: 'Learn math' })).toBeVisible();
});

test('math practice: NumPy runs in the browser, a missed edge case, then an independent success', async ({
  page,
}) => {
  await page.goto('/#math');
  await page.getByRole('button', { name: 'Start math practice', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Cosine similarity', exact: true })).toBeVisible();
  const editor = page.getByRole('textbox', { name: 'Code editor for solution.py' });
  await editor.fill(
    'import numpy as np\n\n\ndef cosine_similarity(a, b):\n    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))\n',
  );
  await page.getByRole('button', { name: 'Run tests', exact: true }).click();
  const results = page.getByRole('region', { name: 'Test results' });
  await expect(results.getByText('2 of 2 passed')).toBeVisible(PYTHON);
  await expect(page.getByText('Python 3.14 and NumPy are ready in your browser.')).toBeVisible();
  await page.getByRole('button', { name: 'Check answer', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Let’s work through this.' })).toBeVisible(PYTHON);
  await expect(results.getByText('6 of 7 passed')).toBeVisible();
  await expect(
    results.getByText('A zero vector gives 0.0 instead of dividing by zero'),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Walk me through the solution' }).click();
  await editor.fill(solution('math-vectors-1'));
  await page.getByRole('button', { name: 'Check answer', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Nice work. Now you know the way.' })).toBeVisible(
    PYTHON,
  );
  await expect(results.getByText('7 of 7 passed')).toBeVisible();
  await page.getByRole('button', { name: 'Next exercise', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Project onto a subspace', exact: true }),
  ).toBeVisible();
  await editor.fill(solution('math-vectors-2'));
  await page.getByRole('button', { name: 'Check answer', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'You’ve got it.' })).toBeVisible(PYTHON);
  expect(await noOverflow(page)).toBe(true);
  const data = await stored(page);
  expect(data.attempts.map((a: { questionId: string }) => a.questionId)).toEqual([
    'math-vectors-1',
    'math-vectors-1',
    'math-vectors-2',
  ]);
  expect(data.topics['math-vectors'].masteredQuestions).toEqual(['math-vectors-2']);
});

test('a math test-writing exercise is graded against planted bugs', async ({ page }) => {
  await page.goto('/#math');
  await page.getByRole('textbox', { name: 'Search math concepts' }).fill('log-sum-exp');
  await page.getByRole('article').getByRole('button', { name: 'Practice', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Log-sum-exp', exact: true })).toBeVisible();
  await page
    .getByRole('textbox', { name: 'Code editor for solution.py' })
    .fill(solution('math-softmax-1'));
  await page.getByRole('button', { name: 'Check answer', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'You’ve got it.' })).toBeVisible(PYTHON);
  await page.getByRole('button', { name: 'Next exercise', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Test a softmax', exact: true })).toBeVisible();
  await expect(page.getByLabel('activations.py (read only)')).toContainText('def softmax(z)');
  await page.getByRole('button', { name: 'Check answer', exact: true }).click();
  await expect(page.getByText('Planted bugs caught: 1 of 4')).toBeVisible(PYTHON);
  await expect(
    page.getByText(
      'A version that subtracts one maximum for the whole batch instead of one per row still passes your tests.',
    ),
  ).toBeVisible();
  await page
    .getByRole('textbox', { name: 'Code editor for test_solution.py' })
    .fill(solution('math-softmax-2'));
  await page.getByRole('button', { name: 'Check answer', exact: true }).click();
  await expect(page.getByText('Planted bugs caught: 4 of 4')).toBeVisible(PYTHON);
  await expect(
    page.getByRole('heading', { name: 'Nice work. Now you know the way.' }),
  ).toBeVisible();
});

test('math theory lessons, review and the reading library with page links', async ({ page }) => {
  await page.goto('/#math-theory');
  await expect(page.getByRole('article')).toHaveCount(40);
  await page.getByRole('textbox', { name: 'Search theory lessons' }).fill('Gibbs');
  const card = page.getByRole('article').filter({
    has: page.getByRole('heading', { name: 'KL divergence and Gibbs’ inequality', exact: true }),
  });
  await card.getByRole('button', { name: 'Read lesson', exact: true }).click();
  await expect(
    page.getByRole('link', { name: /MacKay · 2\.6 · Gibbs’ inequality/ }),
  ).toHaveAttribute('href', 'https://www.inference.org.uk/itprnn/book.pdf#page=46');
  await page.getByRole('button', { name: 'Practice this lesson', exact: true }).click();
  await expect(page.getByText('Lesson practice · Question 1 of 3')).toBeVisible();
  await page.locator('.check-option').first().click();
  await page.getByRole('button', { name: 'Check theory answer', exact: true }).click();
  await expect(page.locator('.check-feedback')).toBeVisible();
  expect((await stored(page)).attempts[0].topicId).toBe('mt-kl');
  await page.getByRole('button', { name: 'Books & coverage', exact: true }).click();
  await expect(page.locator('.theory-coverage-row')).toHaveCount(73);
  await expect(page.getByRole('link', { name: 'Read the free PDF' })).toHaveAttribute(
    'href',
    'https://mml-book.github.io/book/mml-book.pdf',
  );
  await expect(page.getByText('FREE PAPERS AND NOTES').first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Go further: free next books' })).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
});
