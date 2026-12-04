import { test, expect } from '@playwright/test';
import { mockDefaultApi } from './helpers/mock-api';

test.describe('Fase 7 E2E: Asistente Virtual IA VIP (API simulada)', () => {
  test.beforeEach(async ({ page }) => {
    await mockDefaultApi(page);
  });

  test('invitar usuario desde estado simulado, enviar mensaje y agotar cupo', async ({ page }) => {
    let mensajesRestantes = 1;

    await page.addInitScript(() => {
      localStorage.setItem('accessToken', 'fake-token-vip');
      localStorage.setItem('refreshToken', 'fake-refresh-vip');
      localStorage.setItem(
        'user',
        JSON.stringify({
          id: 'usr-vip-e2e',
          nombre: 'Paciente VIP',
          email: 'vip@clinica.com',
          rol: 'CLIENTE',
          activo: true,
          asistenteActivo: true,
          emailVerificadoEn: '2026-12-01T00:00:00.000Z',
          creadoEn: '2026-12-01T00:00:00.000Z',
        }),
      );
    });

    await page.route('**/api/asistente/estado', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          disponible: mensajesRestantes > 0,
          motivo: mensajesRestantes > 0 ? null : 'CUPO_AGOTADO',
          restantesHoy: mensajesRestantes,
          cupoDiario: 1,
          venceEn: null,
        }),
      });
    });

    await page.route('**/api/asistente/mensaje', async (route) => {
      if (mensajesRestantes > 0) {
        mensajesRestantes -= 1;
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            respuesta: 'Contamos con Medicina General, Cardiología y Pediatría (datos ficticios).',
            restantesHoy: mensajesRestantes,
          }),
        });
      } else {
        await route.fulfill({
          status: 429,
          contentType: 'application/json',
          body: JSON.stringify({
            statusCode: 429,
            error: {
              code: 'CUPO_AGOTADO',
              message: 'Has alcanzado tu límite diario de mensajes con el asistente.',
            },
          }),
        });
      }
    });

    await page.goto('/asistente-ia');

    // 1. Verifica acceso VIP y contador inicial
    await expect(page.getByTestId('asistente-contador')).toHaveText('Te quedan 1 mensajes hoy');

    // 2. Enviar primer mensaje y recibir respuesta
    await page.getByTestId('input-asistente-mensaje').fill('¿Qué especialidades tienen?');
    await page.getByTestId('btn-enviar-asistente').click();

    await expect(page.getByTestId('mensaje-asistente')).toContainText('Medicina General');
    await expect(page.getByTestId('asistente-contador')).toHaveText('Te quedan 0 mensajes hoy');

    // 3. Al agotar el cupo, el input queda deshabilitado y se muestra el aviso de cupo agotado
    await expect(page.getByTestId('asistente-error')).toContainText('agotado tu cupo diario');
    await expect(page.getByTestId('input-asistente-mensaje')).toBeDisabled();
  });
});
