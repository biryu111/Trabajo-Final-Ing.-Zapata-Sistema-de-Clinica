import { test, expect } from '@playwright/test';
import { mockDefaultApi } from './helpers/mock-api';

test.describe('Fase 2 E2E: Roles, Paneles, Buzón de Sugerencias y Deshacer Rápido', () => {
  test.beforeEach(async ({ page }) => {
    await mockDefaultApi(page);
  });

  test('11. Paciente envía una sugerencia con categoría PAGINA -> se refleja con éxito', async ({
    page,
  }) => {
    // Mock login como CLIENTE
    await page.route(/\/auth\/login/, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: {
            id: 'u-cliente-sug',
            nombre: 'Carlos Paciente',
            email: 'carlos@paciente.com',
            rol: 'CLIENTE',
            activo: true,
          },
          accessToken: 'mock-token-paciente',
          refreshToken: 'mock-refresh-paciente',
        }),
      });
    });

    let misSugerencias: any[] = [
      {
        id: 'sug-1',
        categoria: 'PAGINA',
        mensaje: 'Mejorar el contraste del modo oscuro.',
        creadoEn: new Date().toISOString(),
      },
    ];

    await page.route(/\/sugerencias\/mias/, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(misSugerencias),
      });
    });

    await page.route(/\/sugerencias$/, async (route) => {
      if (route.request().method() === 'POST') {
        const body = JSON.parse(route.request().postData() || '{}');
        const nueva = {
          id: 'sug-2',
          categoria: body.categoria,
          mensaje: body.mensaje,
          creadoEn: new Date().toISOString(),
        };
        misSugerencias = [nueva, ...misSugerencias];
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify(nueva),
        });
      } else {
        await route.continue();
      }
    });

    // Login
    await page.goto('/login');
    await page.fill('[data-testid="input-email"]', 'carlos@paciente.com');
    await page.fill('[data-testid="input-password"]', 'Password123!');
    await page.click('[data-testid="btn-login-submit"]');
    await expect(page).toHaveURL(/.*\/cliente\/dashboard/);

    // Navegar al Buzón de Sugerencias
    await page.goto('/cliente/sugerencias');
    await expect(page.locator('text=Buzón de Sugerencias y Mejora')).toBeVisible();

    // Llenar formulario de sugerencia
    await page.fill(
      'textarea',
      'Excelente atención en la plataforma, muy rápida y clara.'
    );
    await page.click('button:has-text("Enviar sugerencia")');

    // Confirmación de éxito
    await expect(
      page.locator('text=¡Muchas gracias! Tu sugerencia ha sido registrada')
    ).toBeVisible();
  });

  test('12. Administrador consulta Cambios Temporales y deshace una acción', async ({
    page,
  }) => {
    // Mock login como ADMIN
    await page.route(/\/auth\/login/, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: {
            id: 'u-admin-1',
            nombre: 'Admin General',
            email: 'admin@clinica.com',
            rol: 'ADMIN',
            activo: true,
            twoFactorEnabled: true,
          },
          accessToken: 'mock-token-admin',
          refreshToken: 'mock-refresh-admin',
        }),
      });
    });

    await page.route(/\/admin\/metricas/, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          citasHoy: 5,
          doctoresActivos: 3,
          clientesRegistrados: 20,
          totalCitas: 40,
          doctoresMasSolicitados: [],
          citasPorEstado: [],
        }),
      });
    });

    let cambiosTemporales = [
      {
        id: 'ct-sug-1',
        tipo: 'SUGERENCIA_ELIMINADA',
        entidad: 'Sugerencia',
        entidadId: 'sug-spam-1',
        descripcion: 'Eliminación de sugerencia spam de spam@mail.com',
        adminId: 'u-admin-1',
        creadoEn: new Date().toISOString(),
        expiraEn: new Date(Date.now() + 600000).toISOString(),
      },
    ];

    await page.route(/\/admin\/cambios-temporales/, async (route) => {
      // Don't intercept document navigations — only API (fetch/xhr) requests
      const resourceType = route.request().resourceType();
      if (resourceType === 'document') {
        await route.continue();
        return;
      }
      const url = route.request().url();
      if (route.request().method() === 'POST' && url.includes('/deshacer')) {
        cambiosTemporales = [];
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Cambio revertido exitosamente al estado anterior.' }),
        });
      } else if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(cambiosTemporales),
        });
      } else {
        await route.continue();
      }
    });

    // Login
    await page.goto('/login');
    await page.fill('[data-testid="input-email"]', 'admin@clinica.com');
    await page.fill('[data-testid="input-password"]', 'Admin123!');
    await page.click('[data-testid="btn-login-submit"]');
    await expect(page).toHaveURL(/.*\/admin\/dashboard/);

    // Navegar a Cambios Temporales
    await page.goto('/admin/cambios-temporales');
    await expect(page.locator('text=Cambios Temporales y Deshacer Rápido')).toBeVisible();
    await expect(page.locator('text=Eliminación de sugerencia spam de spam@mail.com')).toBeVisible();

    // Deshacer cambio
    await page.click('button:has-text("Deshacer Cambio")');
    await expect(page.locator('text=Cambio revertido exitosamente al estado anterior.')).toBeVisible();
  });

  test('13. Doctor con rol DOCTOR accede a su agenda y visualiza sus citas', async ({
    page,
  }) => {
    // Mock login como DOCTOR
    await page.route(/\/auth\/login/, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: {
            id: 'u-doctor-1',
            nombre: 'Dr. Roberto Mendoza',
            email: 'roberto@clinica.com',
            rol: 'DOCTOR',
            activo: true,
          },
          accessToken: 'mock-token-doctor',
          refreshToken: 'mock-refresh-doctor',
        }),
      });
    });

    // Mock agenda del doctor
    await page.route(/\/doctor\/agenda/, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: 'cita-doc-1',
            fecha: new Date().toISOString(),
            horaInicio: '09:00',
            horaFin: '09:30',
            estado: 'CONFIRMADA',
            paciente: {
              id: 'p-1',
              nombre: 'Ana María Gómez',
              telefono: '+51 987654321',
            },
            comentarioDoctor: 'Chequeo preventivo semestral',
          },
        ]),
      });
    });

    // Login como Doctor -> redirige directo a /doctor/agenda
    await page.goto('/login');
    await page.fill('[data-testid="input-email"]', 'roberto@clinica.com');
    await page.fill('[data-testid="input-password"]', 'Doctor123!');
    await page.click('[data-testid="btn-login-submit"]');

    await expect(page).toHaveURL(/.*\/doctor\/agenda/);
    await expect(page.locator('text=Agenda Médica y Pacientes')).toBeVisible();
    await expect(page.locator('text=Ana María Gómez')).toBeVisible();
    await expect(page.locator('text=09:00 - 09:30')).toBeVisible();
  });
});
