import { expect, test } from '@playwright/test';

async function mockApi(page, { loginStatus = 200 } = {}) {
  const plants = [];

  await page.route('**/api/users/login', (route) => {
    if (loginStatus !== 200) {
      return route.fulfill({ status: loginStatus, body: 'Unauthorized' });
    }

    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ id: 7, token: 'test-token', username: 'test-user' }),
    });
  });

  await page.route('**/api/users/7', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ id: 7, token: 'test-token', username: 'test-user' }),
  }));

  await page.route('**/api/users/7/plants', async (route) => {
    if (route.request().method() === 'GET') {
      return route.fulfill({ status: 200, json: plants });
    }

    if (route.request().method() === 'POST') {
      const requestBody = route.request().postDataJSON();
      const plant = { ...requestBody, id: 101, healthStatus: 'Healthy' };
      plants.push(plant);

      return route.fulfill({
        status: 200,
        json: { id: plant.id, response: `Dodano roślinę: ${plant.name}, ${plant.species}` },
      });
    }

    return route.fulfill({ status: 405, body: 'Method not allowed' });
  });

  await page.route('**/plantHub/**', (route) => route.abort());
}

async function logIn(page) {
  await page.goto('/');
  await page.getByLabel('Email lub nazwa użytkownika:').fill('test@example.com');
  await page.getByLabel('Hasło:').fill('test-password');
  await page.getByRole('button', { name: 'Zaloguj się' }).click();
}

test('użytkownik tworzy roślinę i widzi ją na liście po powrocie', async ({ page }) => {
  await mockApi(page);

  await logIn(page);
  await page.getByRole('link', { name: '+' }).click();
  await expect(page.getByRole('heading', { name: 'Create Plant' })).toBeVisible();

  await page.getByPlaceholder('Nazwa rośliny').fill('Monstera salon');
  await page.getByPlaceholder('Gatunek rośliny').fill('Monstera deliciosa');

  const createRequest = page.waitForRequest((request) =>
    request.method() === 'POST' && request.url().endsWith('/api/users/7/plants'));
  await page.getByRole('button', { name: 'Dodaj roślinę' }).click();
  const request = await createRequest;

  expect(request.headers().authorization).toBe('Bearer test-token');
  expect(request.postDataJSON()).toEqual({
    name: 'Monstera salon',
    species: 'Monstera deliciosa',
    imageUrl: '',
  });
  await expect(page.locator('.plant-add-info-section p'))
    .toContainText('Dodano roślinę: Monstera salon, Monstera deliciosa');

  await page.getByRole('button', { name: 'Back to List' }).click();
  await expect(page.getByRole('heading', { name: 'Monstera salon' })).toBeVisible();
  await expect(page.getByText('Specie: Monstera deliciosa')).toBeVisible();
});

test('nieprawidłowe dane logowania nie otwierają aplikacji', async ({ page }) => {
  await mockApi(page, { loginStatus: 401 });

  await logIn(page);

  await expect(page.getByText('Nieprawidłowy login lub hasło')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Logowanie' })).toBeVisible();
});
