import { test, expect } from '@playwright/test';

test.describe('Reschedule Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for the table to load
    await page.waitForSelector('table', { timeout: 10000 });
  });

  test('should open reschedule modal and fill form', async ({ page }) => {
    // Find the first reschedule button
    const rescheduleButton = page.locator('button:has-text("Reschedule")').first();

    // Click the reschedule button
    await rescheduleButton.click();

    // Wait for the modal to appear
    await page.waitForSelector('input[type="datetime-local"]', { timeout: 5000 });

    // Verify modal content
    const modal = page.locator('div:has-text("Reschedule Appointment")');
    await expect(modal).toBeVisible();
  });

  test('should validate future date requirement', async ({ page }) => {
    const rescheduleButton = page.locator('button:has-text("Reschedule")').first();
    await rescheduleButton.click();

    // Wait for the modal to appear
    await page.waitForSelector('input[type="datetime-local"]');

    // Get the current date/time input
    const dateTimeInput = page.locator('input[type="datetime-local"]').first();
    const currentValue = await dateTimeInput.inputValue();

    // Clear and try to set a past date (set to yesterday)
    await dateTimeInput.fill('2026-06-23T10:00');

    // Get the practitioner input (should already be filled)
    const practitionerInput = page.locator('input[placeholder="Enter practitioner name"]');

    // Make sure practitioner is filled
    await practitionerInput.fill('Dr. Test');

    // Submit the form
    const submitButton = page.locator('button:has-text("Reschedule")').last();
    await submitButton.click();

    // Wait for validation error to appear
    await page.waitForTimeout(500);

    // Verify validation error message appears
    const errorMessage = page.locator('text="past"');
    await expect(errorMessage).toBeVisible();
  });

  test('should successfully reschedule appointment', async ({ page }) => {
    const rescheduleButton = page.locator('button:has-text("Reschedule")').first();
    await rescheduleButton.click();

    // Wait for the modal to appear
    await page.waitForSelector('input[type="datetime-local"]');

    // Fill in the form with valid future date
    const dateTimeInput = page.locator('input[type="datetime-local"]').first();
    const practitionerInput = page.locator('input[placeholder="Enter practitioner name"]');

    // Set a future date (5 days from now)
    await dateTimeInput.fill('2026-06-29T15:30');
    await practitionerInput.fill('Dr. New Practitioner');

    // Submit the form
    const submitButton = page.locator('button:has-text("Reschedule")').last();
    await submitButton.click();

    // Wait for the modal to close
    await page.waitForTimeout(1000);

    // Verify the modal is closed
    const modal = page.locator('div:has-text("Reschedule Appointment")');
    await expect(modal).not.toBeVisible({ timeout: 5000 });

    // Verify the table is still visible (not hidden behind closed modal)
    await page.waitForSelector('table', { timeout: 5000 });
  });

  test('should require both appointment time and practitioner', async ({ page }) => {
    const rescheduleButton = page.locator('button:has-text("Reschedule")').first();
    await rescheduleButton.click();

    // Wait for the modal to appear
    await page.waitForSelector('input[type="datetime-local"]');

    // Try to submit with empty fields
    const submitButton = page.locator('button:has-text("Reschedule")').last();
    await submitButton.click();

    // Wait for validation errors
    await page.waitForTimeout(500);

    // Verify error messages appear
    const practitionerError = page.locator('text="required"');
    await expect(practitionerError).toBeVisible();
  });

  test('should cancel reschedule modal', async ({ page }) => {
    const rescheduleButton = page.locator('button:has-text("Reschedule")').first();
    await rescheduleButton.click();

    // Wait for the modal to appear
    await page.waitForSelector('input[type="datetime-local"]');

    // Click the Cancel button
    const cancelButton = page.locator('button:has-text("Cancel")').first();
    await cancelButton.click();

    // Wait for the modal to close
    await page.waitForTimeout(500);

    // Verify the modal is closed
    const modal = page.locator('div:has-text("Reschedule Appointment")');
    await expect(modal).not.toBeVisible({ timeout: 5000 });
  });
});
