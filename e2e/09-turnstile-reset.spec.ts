import { test, expect } from '@playwright/test';
import { mockDefaultApi } from './helpers/mock-api';

test.describe('Parte 2 E2E: Reinicio de Turnstile tras error del servidor', () => {
  test('registro con correo repetido reinicia el botón hasta tener un nuevo token y permite segundo intento exitoso', async ({
    page,
  }) => {
    await mockDefaultApi(page);

    // Simular window.turnstile controlado en el navegador
    await page.addInitScript(() => {
      let cb: ((t: string) => void) | null = null;
      (window as any).__triggerTurnstile = (tok: string) => {
        if (cb) cb(tok);
      };
      (window as any).turnstile = {
        render: (_el: any, params: any) => {
          cb = params.callback;
          setTimeout(() => {
            if (cb) cb('TOKEN_1');
          }, 50);
          return 'w-e2e-1';
        },
        reset: () => {
          (window as any).__turnstileResetCount = ((window as any).__turnstileResetCount || 0) + 1;
        },
        remove: () => {},
      };
    });

    let intento = 0;
    await page.route('**/api/auth/register', async (route) => {
      intento += 1;
      if (intento === 1) {
        await route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({
            statusCode: 400,
            error: { message: 'El correo electrónico ya está registrado' },
          }),
        });
      } else {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            requiereVerificacion: true,
            email: 'nuevo@clinica.com',
          }),
        });
      }
    });

    await page.goto('/registro');

    await page.getByTestId('input-nombre').fill('Alan Garcia');
    await page.getByTestId('input-email').fill('repetido@clinica.com');
    await page.getByTestId('input-password').fill('Password123!');
    await page.getByTestId('checkbox-terminos').check();

    const submitBtn = page.getByTestId('btn-register-submit');
    await expect(submitBtn).toBeEnabled();

    // Primer intento: falla con 400
    await submitBtn.click();

    await expect(page.getByTestId('turnstile-reverify-notice')).toContainText(
      'Verifica de nuevo que eres humano',
    );
    await expect(submitBtn).toBeDisabled();

    // Emitir segundo token y cambiar correo
    await page.evaluate(() => (window as any).__triggerTurnstile('TOKEN_2'));
    await page.getByTestId('input-email').fill('nuevo@clinica.com');
    await expect(submitBtn).toBeEnabled();

    await submitBtn.click();
    await expect(page).toHaveURL(/\/verificar-correo/);
  });
});
