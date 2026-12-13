export async function mockApiForResponsiveTests(page) {
  await page.route('**/api/users/login', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ id: 7, token: 'test-token', username: 'test-user' }),
  }));
  await page.route('**/api/users/7', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ id: 7, token: 'test-token', username: 'test-user' }),
  }));
  await page.route('**/api/users/7/plants', (route) => route.fulfill({
    status: 200,
    json: [],
  }));
  await page.route('**/plantHub/**', (route) => route.abort());
}

export async function signInForResponsiveTests(page) {
  await page.goto('/');
  await page.getByLabel('Email lub nazwa użytkownika:').fill('test@example.com');
  await page.getByLabel('Hasło:').fill('test-password');
  await page.getByRole('button', { name: 'Zaloguj się' }).click();
  await expectPlantAddLink(page);
}

async function expectPlantAddLink(page) {
  await page.getByRole('link', { name: '+' }).waitFor({ state: 'visible' });
}
