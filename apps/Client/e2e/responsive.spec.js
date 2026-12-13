import { expect, test } from '@playwright/test';
import { mockApiForResponsiveTests, signInForResponsiveTests } from './responsive-test-helpers.js';

const viewports = [
  { name: 'mobile', width: 375, height: 812 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 900 },
];

for (const viewport of viewports) {
  test(`układ ${viewport.name} mieści się w oknie i pozwala użyć formularza`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await mockApiForResponsiveTests(page);
    await signInForResponsiveTests(page);

    await page.getByRole('link', { name: '+' }).click();
    await expect(page.getByPlaceholder('Nazwa rośliny')).toBeVisible();
    await expect(page.getByPlaceholder('Gatunek rośliny')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Dodaj roślinę' })).toBeVisible();

    const layout = await page.evaluate(() => {
      const appLayout = document.querySelector('.app-layout').getBoundingClientRect();
      const content = document.querySelector('.app-content').getBoundingClientRect();

      return {
        viewportWidth: document.documentElement.clientWidth,
        documentWidth: document.documentElement.scrollWidth,
        viewportHeight: window.innerHeight,
        appBottom: appLayout.bottom,
        contentBottom: content.bottom,
      };
    });

    expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
    expect(layout.appBottom).toBeLessThanOrEqual(layout.viewportHeight);
    expect(layout.contentBottom).toBeLessThanOrEqual(layout.viewportHeight);
  });
}
