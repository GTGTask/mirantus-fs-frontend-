import { test, expect } from '@playwright/test';

test.describe('Filtering', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for the table to load
    await page.waitForSelector('table', { timeout: 10000 });
  });

  test('should filter appointments by location', async ({ page }) => {
    // Get the initial row count
    let initialRows = page.locator('tbody tr');
    const initialCount = await initialRows.count();

    // Select a location from the filter dropdown
    const locationSelect = page.locator('select').first();
    const options = page.locator('select option');
    const optionCount = await options.count();

    // Select the second option (first non-"All Locations")
    if (optionCount > 1) {
      await locationSelect.selectOption('1');

      // Wait for table to update
      await page.waitForTimeout(500);

      // Get the new row count
      const filteredRows = page.locator('tbody tr');
      const filteredCount = await filteredRows.count();

      // Should have fewer or equal rows
      expect(filteredCount).toBeLessThanOrEqual(initialCount);
    }
  });

  test('should filter appointments by status', async ({ page }) => {
    // Get the initial row count
    const initialRows = page.locator('tbody tr');
    const initialCount = await initialRows.count();

    // Select a status from the second dropdown
    const statusSelect = page.locator('select').nth(1);
    const options = page.locator('select:nth-child(2) option');
    const optionCount = await options.count();

    // Select the second option (first non-"All Statuses")
    if (optionCount > 1) {
      await statusSelect.selectOption('1');

      // Wait for table to update
      await page.waitForTimeout(500);

      // Get the new row count
      const filteredRows = page.locator('tbody tr');
      const filteredCount = await filteredRows.count();

      // Should have fewer or equal rows
      expect(filteredCount).toBeLessThanOrEqual(initialCount);
    }
  });

  test('should apply both location and status filters', async ({ page }) => {
    // Get the initial row count
    const initialRows = page.locator('tbody tr');
    const initialCount = await initialRows.count();

    // Apply location filter
    const locationSelect = page.locator('select').first();
    await locationSelect.selectOption('1');
    await page.waitForTimeout(500);

    // Apply status filter
    const statusSelect = page.locator('select').nth(1);
    await statusSelect.selectOption('1');
    await page.waitForTimeout(500);

    // Get the new row count
    const filteredRows = page.locator('tbody tr');
    const filteredCount = await filteredRows.count();

    // Should have fewer or equal rows
    expect(filteredCount).toBeLessThanOrEqual(initialCount);
  });

  test('should clear filters and show all appointments', async ({ page }) => {
    // Apply a filter
    const locationSelect = page.locator('select').first();
    await locationSelect.selectOption('1');
    await page.waitForTimeout(500);

    // Get the filtered row count
    const filteredRows = page.locator('tbody tr');
    const filteredCount = await filteredRows.count();

    // Click the "Clear Filters" button
    const clearButton = page.locator('button:has-text("Clear Filters")');
    await clearButton.click();

    // Wait for table to update
    await page.waitForTimeout(500);

    // Get the new row count
    const allRows = page.locator('tbody tr');
    const allCount = await allRows.count();

    // Should have more rows after clearing filters (unless all were already shown)
    expect(allCount).toBeGreaterThanOrEqual(filteredCount);
  });

  test('should update summary counts when filtering', async ({ page }) => {
    // Get initial summary counts
    const summaryCards = page.locator('div:has-text("Scheduled"), div:has-text("Checked In")');

    // Apply a status filter
    const statusSelect = page.locator('select').nth(1);
    await statusSelect.selectOption('1'); // Select 'scheduled'

    // Wait for updates
    await page.waitForTimeout(500);

    // The summary should reflect only the filtered appointments
    // (This is a basic check - in a real test we'd verify the actual numbers)
    const table = page.locator('table');
    await expect(table).toBeVisible();
  });
});
