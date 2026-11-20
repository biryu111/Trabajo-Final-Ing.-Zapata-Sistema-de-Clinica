import { test, expect } from '@playwright/test';
import { mockDefaultApi } from './helpers/mock-api';

test.describe('Fase 4 E2E: Diseño Moderno, Disclaimers Universitarios y Cumplimiento Legal', () => {
  test.beforeEach(async ({ page }) => {
    await mockDefaultApi(page);
  });

  test('16. Avisos de proyecto universitario UNSCH visibles en franja superior y en el pie de página', async ({
    page,
  }) => {
    await page.goto('/');

    // 1. Franja superior obligatoria
    const topBanner = page.locator('text=Proyecto universitario de la UNSCH.');
    await expect(topBanner).toBeVisible();
    await expect(page.locator('text=Sitio de demostración: no es una clínica real y ningún dato, doctor ni precio es real.')).toBeVisible();

    // 2. Footer en todas las páginas con texto completo
    const footerNotice = page.locator('text=Este es un proyecto universitario desarrollado en la Universidad Nacional de San Cristóbal de Huamanga (UNSCH)');
    await expect(footerNotice).toBeVisible();

    // Línea de emergencia 106 SAMU
    const samuEmergency = page.locator('text=En una emergencia real llama al 106 (SAMU)');
    await expect(samuEmergency).toBeVisible();

    // 3. Descartar la franja superior por sesión
    const closeBannerBtn = page.locator('button[aria-label="Cerrar aviso"]');
    await closeBannerBtn.click();
    await expect(topBanner).not.toBeVisible();
  });

  test('17. Navegación por páginas públicas nuevas (Nosotros, Ubicación, Calendario de salud, Asistente IA, Legal)', async ({
    page,
  }) => {
    // 1. /nosotros
    await page.goto('/nosotros');
    await expect(page.locator('h1:has-text("Cuidado con calidez y vocación")')).toBeVisible();
    await expect(page.locator('text=Historia ficticia creada con fines académicos')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Nuestra Misión' })).toBeVisible();

    // 2. /ubicacion
    await page.goto('/ubicacion');
    await expect(page.locator('h1:has-text("Sede Principal y Cómo Llegar")')).toBeVisible();
    await expect(page.locator('text=Jr. Ayacucho 123, Huamanga, Ayacucho').first()).toBeVisible();
    await expect(page.locator('iframe')).toBeVisible();

    // 3. /calendario-salud
    await page.goto('/calendario-salud');
    await expect(page.locator('h1:has-text("Calendario de Salud")')).toBeVisible();
    await expect(page.locator('text=Día Mundial de la Diabetes').first()).toBeVisible();

    // 4. /asistente-ia (con candado y maqueta deshabilitada)
    await page.goto('/asistente-ia');
    await expect(page.locator('h1:has-text("Próximamente: Asistente Virtual")')).toBeVisible();
    await expect(page.locator('text=Bloqueado 🔒')).toBeVisible();
    await page.fill('input[type="email"]', 'alumno.unsch@demo.edu.pe');
    await page.click('button:has-text("Avísame")');
    await expect(page.locator('text=¡Gracias por tu interés!')).toBeVisible();

    // 5. /terminos
    await page.goto('/terminos');
    await expect(page.locator('h1:has-text("Términos y Condiciones de Uso")')).toBeVisible();
    await expect(page.locator('text=Aviso de Naturaleza Académica')).toBeVisible();

    // 6. /privacidad
    await page.goto('/privacidad');
    await expect(page.locator('h1:has-text("Política de Privacidad")')).toBeVisible();
    await expect(page.locator('text=Ley N.° 29733').first()).toBeVisible();
    await expect(page.locator('text=Derechos ARCO')).toBeVisible();

    // 7. /cookies
    await page.goto('/cookies');
    await expect(page.locator('h1:has-text("Política de Cookies")')).toBeVisible();
    await expect(page.locator('text=Cookies Necesarias (Técnicas)')).toBeVisible();

    // 8. /libro-de-reclamaciones
    await page.goto('/libro-de-reclamaciones');
    await expect(page.locator('h1:has-text("Libro de Reclamaciones Virtual")')).toBeVisible();

    // Llenar formulario demostrativo
    await page.fill('input[placeholder="Ej. Juan Pérez Huamán"]', 'Carlos Huamán Demo');
    await page.fill('input[placeholder="8 dígitos"]', '12345678');
    await page.fill('input[placeholder="ejemplo@demo.edu.pe"]', 'carlos.demo@unsch.edu.pe');
    await page.fill('textarea[placeholder="Describe los hechos de forma clara..."]', 'Prueba de reclamo demostrativo para verificación académica.');
    await page.fill('textarea[placeholder="¿Qué solución esperas para este caso simulado?"]', 'Revisión técnica de la plataforma.');

    // Marcar conformidad académica
    await page.check('input[type="checkbox"]');

    // Enviar
    await page.click('button:has-text("Enviar Reclamación Demostrativa")');
    await expect(page.locator('text=¡Reclamación Demostrativa Registrada!')).toBeVisible();
    await expect(page.locator('text=REC-2026-')).toBeVisible();
  });

  test('18. Selector de modo oscuro/claro y consentimiento de cookies', async ({
    page,
  }) => {
    await page.goto('/');

    // 1. Verificar modo oscuro activo por defecto
    const html = page.locator('html');
    await expect(html).toHaveClass(/dark/);

    // 2. Conmutar a modo claro usando el botón sol/luna del navbar
    const themeToggleBtn = page.locator('button[title="Modo claro"]').first();
    await expect(themeToggleBtn).toBeVisible();
    await themeToggleBtn.click();

    // Ahora no debe tener la clase dark
    await expect(html).not.toHaveClass(/dark/);

    // 3. Conmutar de vuelta a modo oscuro
    const darkToggleBtn = page.locator('button[title="Modo oscuro"]').first();
    await expect(darkToggleBtn).toBeVisible();
    await darkToggleBtn.click();
    await expect(html).toHaveClass(/dark/);

    // 4. Banner de consentimiento de cookies
    const cookieBanner = page.locator('text=Privacidad y Cookies de Navegación');
    await expect(cookieBanner).toBeVisible();

    const acceptCookiesBtn = page.locator('button:has-text("Aceptar todas")');
    await acceptCookiesBtn.click();
    await expect(cookieBanner).not.toBeVisible();
  });
});
