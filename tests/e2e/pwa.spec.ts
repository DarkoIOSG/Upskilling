import { expect, test } from '@playwright/test';
test.skip(!process.env.TEST_PRODUCTION, 'Offline caching is enabled in the production build only.');
test('production SQL loads, runaway query stops, and loaded tools work offline', async ({
  page,
  context,
}) => {
  await page.goto('/#study');
  await expect(page.getByRole('heading', { name: 'Your first query' })).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page
    .getByRole('textbox', { name: 'SQL query' })
    .fill('WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x+1 FROM n) SELECT SUM(x) FROM n;');
  await page.getByRole('button', { name: 'Run query', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('took too long', { timeout: 8000 });
  await page
    .getByRole('textbox', { name: 'SQL query' })
    .fill('SELECT name, salary FROM employees;');
  await page.getByRole('button', { name: 'Run query', exact: true }).click();
  await expect(page.getByRole('cell', { name: 'Alex', exact: true })).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Your first query' })).toBeVisible();
  await page
    .getByRole('textbox', { name: 'SQL query' })
    .fill('SELECT name, salary FROM employees;');
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByRole('heading', { name: 'You’ve got it.' })).toBeVisible();
  await page.goto('/#path');
  await page.getByRole('button', { name: 'Short lesson', exact: true }).first().click();
  const lesson = page.getByRole('dialog');
  await lesson.getByRole('button', { name: 'Tips & tricks', exact: true }).click();
  await expect(lesson.getByText('Common mistake', { exact: true })).toBeVisible();
  await lesson.getByRole('button', { name: 'Quick check (2)', exact: true }).click();
  await lesson.getByRole('radio', { name: 'No guaranteed order', exact: true }).check();
  await lesson
    .getByRole('button', { name: 'Check understanding, question 1', exact: true })
    .click();
  await expect(lesson.getByText('That’s right.', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Close dialog', exact: true }).click();
  await page.goto('/#theory');
  await page
    .getByRole('article')
    .first()
    .getByRole('button', { name: 'Read lesson', exact: true })
    .click();
  await page.getByRole('button', { name: 'Show a worked example', exact: true }).click();
  await expect(page.getByText('A worked example', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Practice this lesson', exact: true }).click();
  await page.getByRole('radio', { name: 'Data redundancy', exact: true }).check();
  await page.getByRole('button', { name: 'Check theory answer', exact: true }).click();
  await expect(page.getByText('Independent answer saved.', { exact: true })).toBeVisible();
  await context.setOffline(false);
});

test('production Python practice works offline after one online start', async ({
  page,
  context,
}) => {
  test.setTimeout(180_000);
  const solution =
    'def greeting(name: str) -> str:\n    return f"Hello, {name.strip() or \'world\'}!"\n';
  await page.goto('/#python-study');
  await page.evaluate(() => navigator.serviceWorker.ready);
  // Reload once so the service worker controls the page and the Python worker.
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Say hello' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Code editor for solution.py' }).fill(solution);
  await page.getByRole('button', { name: 'Run tests', exact: true }).click();
  await expect(page.getByText('2 of 2 passed')).toBeVisible({ timeout: 120_000 });
  const cached = await page.evaluate(async () =>
    (await caches.keys()).filter((key) => key.startsWith('pyodide-')),
  );
  expect(cached).toEqual(['pyodide-314.0.8']);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Say hello' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Code editor for solution.py' }).fill(solution);
  await page.getByRole('button', { name: 'Check answer', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'You’ve got it.' })).toBeVisible({
    timeout: 120_000,
  });
  await context.setOffline(false);
});

test('production math practice loads NumPy once and then works offline', async ({
  page,
  context,
}) => {
  test.setTimeout(180_000);
  const solution =
    'import numpy as np\n\n\ndef cosine_similarity(a, b):\n    n = np.linalg.norm(a) * np.linalg.norm(b)\n    return 0.0 if n == 0 else float(a @ b / n)\n';
  await page.goto('/#math-study');
  await page.evaluate(() => navigator.serviceWorker.ready);
  // Reload once so the service worker controls the page and the Python worker.
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Cosine similarity' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Code editor for solution.py' }).fill(solution);
  await page.getByRole('button', { name: 'Run tests', exact: true }).click();
  await expect(page.getByText('2 of 2 passed')).toBeVisible({ timeout: 120_000 });
  const wheels = await page.evaluate(async () => {
    const cache = await caches.open('pyodide-314.0.8');
    return (await cache.keys()).map((r) => r.url).filter((url) => url.includes('numpy'));
  });
  expect(wheels).toHaveLength(1);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Cosine similarity' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Code editor for solution.py' }).fill(solution);
  await page.getByRole('button', { name: 'Check answer', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'You’ve got it.' })).toBeVisible({
    timeout: 120_000,
  });
  await context.setOffline(false);
});
