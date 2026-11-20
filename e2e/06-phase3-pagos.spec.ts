import { test, expect } from '@playwright/test';
import { mockDefaultApi } from './helpers/mock-api';

test.describe('Fase 3 E2E: Precios, Pasarela de Pagos DEMO y Ganancias', () => {
  test.beforeEach(async ({ page }) => {
    await mockDefaultApi(page);
  });

  test('14. Paciente consulta Mis Pagos, ve aviso demo, completa pago demo de prueba y consulta comprobante', async ({
    page,
  }) => {
    // Mock login como CLIENTE
    await page.route(/\/auth\/login/, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: {
            id: 'u-cliente-pagos',
            nombre: 'Elena Paciente',
            email: 'elena@paciente.com',
            rol: 'CLIENTE',
            activo: true,
            consultasGratis: 2,
          },
          accessToken: 'mock-token-paciente',
          refreshToken: 'mock-refresh-paciente',
        }),
      });
    });

    let misPagosData = {
      citasPendientes: [
        {
          id: 'cita-pago-1',
          pacienteId: 'u-cliente-pagos',
          doctorId: 'doc-1',
          fecha: '2026-12-01T00:00:00.000Z',
          horaInicio: '09:00',
          horaFin: '09:30',
          estado: 'CONFIRMADA',
          monto: 120,
          estadoPago: 'PENDIENTE',
          doctor: {
            id: 'doc-1',
            nombre: 'Roberto Mendoza',
            especialidad: { nombre: 'Cardiología' },
          },
        },
      ],
      citasPagadas: [] as any[],
      citasGratis: [] as any[],
      citasReembolsadas: [] as any[],
      totalPendiente: '120.00',
      consultasGratis: 2,
    };

    await page.route(/\/pagos\/mios/, async (route) => {
      if (route.request().resourceType() === 'document') {
        await route.continue();
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(misPagosData),
      });
    });

    await page.route(/\/pagos$/, async (route) => {
      if (route.request().method() === 'POST') {
        const body = JSON.parse(route.request().postData() || '{}');
        const nuevoPago = {
          id: 'pago-demo-777',
          citaId: body.citaId,
          pacienteId: 'u-cliente-pagos',
          monto: 120,
          metodo: 'DEMO',
          estado: 'PAGADO',
          creadoEn: new Date().toISOString(),
        };

        const citaPagada = {
          ...misPagosData.citasPendientes[0],
          estadoPago: 'PAGADO',
          pago: nuevoPago,
        };
        misPagosData.citasPendientes = [];
        misPagosData.citasPagadas = [citaPagada];
        misPagosData.totalPendiente = '0.00';

        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(nuevoPago),
        });
      } else {
        await route.continue();
      }
    });

    await page.route(/\/pagos\/pago-demo-777\/comprobante/, async (route) => {
      if (route.request().resourceType() === 'document') {
        await route.continue();
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'pago-demo-777',
          citaId: 'cita-pago-1',
          pacienteId: 'u-cliente-pagos',
          monto: 120,
          metodo: 'DEMO',
          estado: 'PAGADO',
          creadoEn: new Date().toISOString(),
          cita: {
            id: 'cita-pago-1',
            fecha: '2026-12-01T00:00:00.000Z',
            horaInicio: '09:00',
            horaFin: '09:30',
            doctor: {
              nombre: 'Roberto Mendoza',
              especialidad: { nombre: 'Cardiología' },
            },
            paciente: {
              id: 'u-cliente-pagos',
              nombre: 'Elena Paciente',
              email: 'elena@paciente.com',
            },
          },
        }),
      });
    });

    // 1. Iniciar sesión
    await page.goto('/login');
    await page.fill('[data-testid="input-email"]', 'elena@paciente.com');
    await page.fill('[data-testid="input-password"]', 'Password123!');
    await page.click('[data-testid="btn-login-submit"]');
    await expect(page).toHaveURL(/.*\/cliente\/dashboard/);

    // 2. Navegar a Mis Pagos
    await page.goto('/cliente/pagos');
    await expect(page.locator('text=Mis Pagos y Ofertas')).toBeVisible();
    await expect(page.locator('text=Precios ficticios de demostración')).toBeVisible();
    await expect(page.locator('text=Dr. Roberto Mendoza')).toBeVisible();

    // 3. Abrir pasarela demo de pago
    await page.click('button:has-text("Pagar Ahora")');

    // 4. Verificar advertencia demo prominente
    await expect(
      page.locator('text=ESTO ES SOLO UNA DEMOSTRACIÓN DE UNA PASARELA DE PAGOS')
    ).toBeVisible();

    // 5. Confirmar pago de prueba
    await page.click('button:has-text("Confirmar Pago (Demostración de Prueba)")');

    // 6. Verificar confirmación de éxito y enlace al comprobante
    await expect(page.locator('text=¡Pago Demo Confirmado!')).toBeVisible({ timeout: 5000 });
    await page.click('text=Ver Comprobante');

    // 7. En página del comprobante
    await expect(page).toHaveURL(/.*\/cliente\/pagos\/pago-demo-777\/comprobante/);
    await expect(
      page.locator('text=COMPROBANTE DEMOSTRATIVO — SIN VALOR LEGAL NI TRIBUTARIO')
    ).toBeVisible();
    await expect(page.locator('text=S/ 120.00').first()).toBeVisible();
  });

  test('15. Administrador consulta el Panel de Ganancias con métricas y gráficos', async ({
    page,
  }) => {
    // Mock login como ADMIN
    await page.route(/\/auth\/login/, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: {
            id: 'u-admin-finanzas',
            nombre: 'Admin Finanzas',
            email: 'admin.finanzas@clinica.com',
            rol: 'ADMIN',
            activo: true,
            twoFactorEnabled: true,
          },
          accessToken: 'mock-token-admin',
          refreshToken: 'mock-refresh-admin',
        }),
      });
    });

    await page.route(/\/admin\/ganancias/, async (route) => {
      if (route.request().resourceType() === 'document') {
        await route.continue();
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          serie: [
            { periodo: '2026-09-01T00:00:00.000Z', total: '1500.00' },
            { periodo: '2026-10-01T00:00:00.000Z', total: '2400.00' },
            { periodo: '2026-11-01T00:00:00.000Z', total: '3800.00' },
          ],
          totalPeriodo: '7700.00',
          comparacionAnterior: 58,
          desglosePorEspecialidad: [
            { nombre: 'Cardiología', total: '3600.00' },
            { nombre: 'Pediatría', total: '2100.00' },
            { nombre: 'Medicina General', total: '2000.00' },
          ],
          desglosePorDoctor: [
            { nombre: 'Dr. Roberto Mendoza', total: '3600.00' },
            { nombre: 'Dra. Sofía Valdivia', total: '2100.00' },
          ],
          ticketPromedio: '85.00',
        }),
      });
    });

    // 1. Login como Admin
    await page.goto('/login');
    await page.fill('[data-testid="input-email"]', 'admin.finanzas@clinica.com');
    await page.fill('[data-testid="input-password"]', 'Admin123!');
    await page.click('[data-testid="btn-login-submit"]');
    await expect(page).toHaveURL(/.*\/admin\/dashboard/);

    // 2. Navegar a /admin/ganancias
    await page.goto('/admin/ganancias');
    await expect(page.locator('text=Panel de Ganancias')).toBeVisible();
    await expect(page.locator('text=Ganancias ficticias de demostración')).toBeVisible();
    await expect(page.locator('text=S/ 7700.00')).toBeVisible();
    await expect(page.locator('text=S/ 85.00')).toBeVisible();
    await expect(page.locator('text=Top Doctores por Facturación')).toBeVisible();
  });
});
