import { expect, test, type Page } from '@playwright/test';
import { pyQuestions } from '../../src/data/python-curriculum';

// These tests run real Python in the browser. The first start downloads the
// pinned Pyodide release, so Python-dependent steps allow extra time.
const PYTHON = { timeout: 90_000 };
const solution = (id: string) => pyQuestions.find((q) => q.id === id)!.solution;
const noOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const stored = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('upskilling.progress.v1') ?? '{}'));

test('switching tracks changes the workspace navigation and keeps SQL as the default', async ({
  page,
  isMobile,
}) => {
  await page.goto('/');
  const bottom = page.getByRole('navigation', { name: 'Mobile navigation' });
  if (isMobile) await expect(bottom.getByRole('button', { name: 'Learn SQL' })).toBeVisible();
  await page.getByRole('button', { name: 'Explore Python and backend', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Python & backend.', exact: true })).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
  if (isMobile) {
    await expect(bottom.getByRole('button', { name: 'Learn Python' })).toBeVisible();
    await page.getByRole('button', { name: 'Open navigation' }).click();
  }
  const main = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(main.getByRole('button', { name: 'Python path' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(page.getByRole('button', { name: /Python & backend/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await main.getByRole('button', { name: 'Backend theory' }).click();
  await expect(page.getByRole('heading', { name: 'Backend theory.', exact: true })).toBeVisible();
  await page.goto('/#overview');
  await page.reload();
  if (isMobile) await expect(bottom.getByRole('button', { name: 'Learn Python' })).toBeVisible();
  if (isMobile) await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('button', { name: /Database learning/ }).click();
  await expect(page.getByRole('heading', { name: 'One concept at a time.' })).toBeVisible();
});

test('python practice: run, wrong answer, guided fix, then an independent success', async ({
  page,
}) => {
  await page.goto('/#python');
  await page.getByRole('button', { name: 'Start Python practice', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Say hello', exact: true })).toBeVisible();
  const editor = page.getByRole('textbox', { name: 'Code editor for solution.py' });
  await editor.fill('def greeting(name):\n    print(f"Hello, {name}!")\n');
  await page.getByRole('button', { name: 'Run tests', exact: true }).click();
  const results = page.getByRole('region', { name: 'Test results' });
  await expect(results.getByText('0 of 2 passed')).toBeVisible(PYTHON);
  // Output printed during a failing test is shown with that test's failure.
  await expect(results.getByText(/Printed output:\s+Hello, Ada!/)).toBeVisible();
  await page.getByRole('button', { name: 'Check answer', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Let’s work through this.' })).toBeVisible(PYTHON);
  await expect(results.getByText('Extra check').first()).toBeVisible();
  await page.getByRole('button', { name: 'Walk me through the solution' }).click();
  await editor.fill(solution('py-functions-1'));
  await page.getByRole('button', { name: 'Check answer', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Nice work. Now you know the way.' })).toBeVisible(
    PYTHON,
  );
  await expect(results.getByText('5 of 5 passed')).toBeVisible();
  await page.getByRole('button', { name: 'Next exercise', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'A default argument', exact: true }),
  ).toBeVisible();
  await editor.fill(solution('py-functions-2'));
  await page.getByRole('button', { name: 'Check answer', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'You’ve got it.' })).toBeVisible(PYTHON);
  expect(await noOverflow(page)).toBe(true);
  const data = await stored(page);
  expect(data.attempts.map((a: { questionId: string }) => a.questionId)).toEqual([
    'py-functions-1',
    'py-functions-1',
    'py-functions-2',
  ]);
  expect(data.topics['py-functions'].masteredQuestions).toEqual(['py-functions-2']);
});

test('real FastAPI and test-writing exercises are graded in the browser', async ({ page }) => {
  await page.goto('/#python');
  await page.getByRole('textbox', { name: 'Search Python concepts' }).fill('errors with');
  await page.getByRole('article').getByRole('button', { name: 'Practice', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Not found means 404', exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel('test_examples.py (read only)')).toContainText(
    'def test_missing(client)',
  );
  await page.getByRole('button', { name: 'conftest.py', exact: true }).click();
  await expect(page.getByLabel('conftest.py (read only)')).toContainText('def client(app_module)');
  await page
    .getByRole('textbox', { name: 'Code editor for main.py' })
    .fill(solution('py-api-errors-1'));
  await page.getByRole('button', { name: 'Check answer', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'You’ve got it.' })).toBeVisible(PYTHON);
  await expect(page.getByText('5 of 5 passed')).toBeVisible();

  await page.goto('/#python');
  await page.getByRole('textbox', { name: 'Search Python concepts' }).fill('write tests');
  await page.getByRole('article').getByRole('button', { name: 'Practice', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Test a username rule', exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel('usernames.py (read only)')).toContainText('def is_valid_username');
  await page.getByRole('button', { name: 'Check answer', exact: true }).click();
  await expect(page.getByText('Planted bugs caught: 0 of 3')).toBeVisible(PYTHON);
  await expect(
    page.getByText('A version that accepts uppercase letters still passes your tests.'),
  ).toBeVisible();
  await page
    .getByRole('textbox', { name: 'Code editor for test_solution.py' })
    .fill(solution('py-pytest-1'));
  await page.getByRole('button', { name: 'Check answer', exact: true }).click();
  await expect(page.getByText('Planted bugs caught: 3 of 3')).toBeVisible(PYTHON);
  await expect(
    page.getByRole('heading', { name: 'Nice work. Now you know the way.' }),
  ).toBeVisible();
});

test('a runaway loop is stopped and Python restarts', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The restart path is the same on every viewport.');
  test.setTimeout(150_000);
  await page.goto('/#python');
  await page.getByRole('button', { name: 'Start Python practice', exact: true }).click();
  const editor = page.getByRole('textbox', { name: 'Code editor for solution.py' });
  await editor.fill('while True:\n    pass\n');
  await page.getByRole('button', { name: 'Run tests', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('ran for more than 12 seconds', PYTHON);
  await editor.fill(solution('py-functions-1'));
  await page.getByRole('button', { name: 'Run tests', exact: true }).click();
  await expect(page.getByText('2 of 2 passed')).toBeVisible(PYTHON);
});

test('build project checklist is saved, and links open practice and theory', async ({ page }) => {
  await page.goto('/#build');
  await expect(page.getByRole('heading', { name: 'Build and ship a Tasks API.' })).toBeVisible();
  await expect(page.locator('.build-milestone')).toHaveCount(7);
  await expect(page.getByText('uv init --app --no-package tasks-api')).toBeVisible();
  await page.getByRole('checkbox', { name: 'git log --oneline shows your first commit' }).check();
  await expect(page.getByText('1 of 24 checks done')).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
  await page.reload();
  await expect(
    page.getByRole('checkbox', { name: 'git log --oneline shows your first commit' }),
  ).toBeChecked();
  expect((await stored(page)).checklist).toEqual(['setup-commit']);
  await page
    .locator('.build-milestone')
    .first()
    .getByRole('button', { name: 'Modules, packages and virtual environments' })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Modules, packages and virtual environments', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Show a worked example', exact: true }).click();
  await expect(page.getByText('A worked example', { exact: true })).toBeVisible();
});

test('backend theory lessons, review and the complete reading library', async ({ page }) => {
  await page.goto('/#backend');
  await expect(page.getByRole('article')).toHaveCount(41);
  await page.getByRole('textbox', { name: 'Search theory lessons' }).fill('rebase');
  const card = page.getByRole('article').filter({
    has: page.getByRole('heading', { name: 'Branches, merges and rebases', exact: true }),
  });
  await card.getByRole('button', { name: 'Practice questions', exact: true }).click();
  await expect(page.getByText('Lesson practice · Question 1 of 3')).toBeVisible();
  await page.locator('.check-option').first().click();
  await page.getByRole('button', { name: 'Check theory answer', exact: true }).click();
  await expect(page.locator('.check-feedback')).toBeVisible();
  const data = await stored(page);
  expect(data.attempts[0].topicId).toBe('be-git-branches');
  await page.getByRole('button', { name: 'Books & coverage', exact: true }).click();
  await expect(page.locator('.theory-coverage-row')).toHaveCount(117);
  await expect(page.getByRole('link', { name: 'Read Think Python free' })).toHaveAttribute(
    'href',
    'https://allendowney.github.io/ThinkPython/',
  );
  await expect(page.getByRole('link', { name: 'Read Pro Git free' })).toHaveAttribute(
    'href',
    'https://git-scm.com/book/en/v2',
  );
  await expect(
    page.getByRole('heading', { name: 'Go deeper: recommended paid books' }),
  ).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
});
