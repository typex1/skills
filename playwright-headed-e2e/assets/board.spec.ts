import { test, expect } from '@playwright/test';

test.describe('Task Board', () => {
  test('board loads with header, counters, and three columns', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('h1')).toContainText('Task Board');

    // Three kanban columns
    await expect(page.locator('.kanban-column')).toHaveCount(3);
    await expect(page.locator('.column-header h2', { hasText: 'To Do' })).toBeVisible();
    await expect(page.locator('.column-header h2', { hasText: 'In Progress' })).toBeVisible();
    await expect(page.locator('.column-header h2', { hasText: 'Completed' })).toBeVisible();

    // Counters
    await expect(page.locator('.counter', { hasText: 'Pending' })).toBeVisible();
    await expect(page.locator('.counter', { hasText: 'Completed' })).toBeVisible();
    await expect(page.locator('.counter', { hasText: 'Total' })).toBeVisible();
  });

  test('tasks from API render and match the Total counter', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Task Board');

    const totalText = await page
      .locator('.counter', { hasText: 'Total' })
      .locator('.counter-value')
      .innerText();
    const total = Number(totalText);

    await expect(page.locator('.task-card')).toHaveCount(total);
  });

  test('create a task, see it on the board, then delete it', async ({ page }) => {
    const title = `E2E Test Task ${Date.now()}`;

    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Task Board');

    // Create
    await page.getByRole('button', { name: 'New Task' }).click();
    await expect(page.locator('.modal h2', { hasText: 'New Task' })).toBeVisible();
    await page.locator('#title').fill(title);
    await page.locator('#description').fill('Created by Playwright e2e test');
    await page.getByRole('button', { name: 'Create Task' }).click();

    // Card should appear in the To Do column
    const card = page.locator('.task-card', { hasText: title });
    await expect(card).toBeVisible();
    const todoColumn = page.locator('.kanban-column', {
      has: page.locator('.column-header h2', { hasText: 'To Do' }),
    });
    await expect(todoColumn.locator('.task-card', { hasText: title })).toBeVisible();

    // Delete via card action + confirm dialog
    await card.locator('.btn-delete').click();
    await expect(page.locator('.modal-confirm')).toBeVisible();
    await expect(page.locator('.confirm-content p')).toContainText(title);
    await page.locator('.confirm-actions .btn-danger').click();

    await expect(page.locator('.task-card', { hasText: title })).toHaveCount(0);
  });

  test('changing status via dropdown moves the task between columns', async ({ page }) => {
    const title = `E2E Status Task ${Date.now()}`;

    await page.goto('/');
    await page.getByRole('button', { name: 'New Task' }).click();
    await page.locator('#title').fill(title);
    await page.getByRole('button', { name: 'Create Task' }).click();

    const card = page.locator('.task-card', { hasText: title });
    await expect(card).toBeVisible();

    // Move to In Progress via the status select
    await card.locator('.status-select').selectOption('in_progress');
    const inProgressColumn = page.locator('.kanban-column', {
      has: page.locator('.column-header h2', { hasText: 'In Progress' }),
    });
    await expect(inProgressColumn.locator('.task-card', { hasText: title })).toBeVisible();

    // Clean up: delete the task
    await card.locator('.btn-delete').click();
    await page.locator('.confirm-actions .btn-danger').click();
    await expect(page.locator('.task-card', { hasText: title })).toHaveCount(0);
  });
});
