export function generarPlantillaVerificacion(codigo: string) {
  const asunto = 'Verificación de correo — Clínica Salud y Bienestar (UNSCH)';

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verifica tu correo electrónico</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #1e293b; margin: 0; padding: 24px; line-height: 1.5; }
    .container { max-width: 540px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
    .header { background: #0f172a; padding: 28px 24px; text-align: center; color: #ffffff; }
    .header h1 { margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.025em; }
    .content { padding: 32px 24px; text-align: center; }
    .badge { display: inline-block; background: #f1f5f9; color: #475569; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; padding: 4px 12px; rounded-full: 9999px; border-radius: 9999px; margin-bottom: 16px; }
    .code-box { background: #f8fafc; border: 2px dashed #cbd5e1; border-radius: 12px; padding: 20px; margin: 24px 0; text-align: center; }
    .code { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #0f172a; }
    .notice { font-size: 13px; color: #64748b; margin-top: 16px; }
    .footer { background: #f8fafc; padding: 20px 24px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b; text-align: center; }
    .alert-box { background: #eff6ff; border-left: 4px solid #3b82f6; padding: 12px 16px; text-align: left; margin-top: 20px; border-radius: 4px; font-size: 12px; color: #1e40af; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Clínica Salud &amp; Bienestar Integral</h1>
    </div>
    <div class="content">
      <span class="badge">Código de Seguridad</span>
      <h2 style="margin: 0 0 8px 0; font-size: 18px; color: #0f172a;">Confirma tu dirección de correo</h2>
      <p style="margin: 0; font-size: 14px; color: #475569;">
        Ingresa el siguiente código de 6 dígitos en la aplicación para activar tu cuenta:
      </p>

      <div class="code-box">
        <div class="code">${codigo}</div>
      </div>

      <p class="notice">
        ⏱️ Este código vence en <strong>15 minutos</strong> y es de un solo uso.
      </p>

      <div class="alert-box">
        <strong>Aviso Importante:</strong> Este es un <strong>proyecto universitario de la UNSCH</strong> con fines de demostración académica. Si no creaste una cuenta, puedes ignorar este mensaje de forma segura.
      </div>
    </div>
    <div class="footer">
      Universidad Nacional de San Cristóbal de Huamanga (UNSCH) &bull; Ayacucho, Perú<br>
      No compartas este código con nadie por razones de seguridad.
    </div>
  </div>
</body>
</html>`;

  const texto = `Clínica Salud & Bienestar Integral (UNSCH)
Confirma tu dirección de correo electrónico

Tu código de verificación de 6 dígitos es:
${codigo}

⏱️ Este código vence en 15 minutos y es de un solo uso.

AVISO: Este es un proyecto universitario de la UNSCH con fines de demostración académica. Si no fuiste tú quien solicitó este registro, ignora este mensaje.`;

  return { asunto, html, texto };
}

export function generarPlantillaRestablecer(codigo: string) {
  const asunto = 'Recuperación de contraseña — Clínica Salud y Bienestar (UNSCH)';

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Restablecer contraseña</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #1e293b; margin: 0; padding: 24px; line-height: 1.5; }
    .container { max-width: 540px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
    .header { background: #0f172a; padding: 28px 24px; text-align: center; color: #ffffff; }
    .header h1 { margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.025em; }
    .content { padding: 32px 24px; text-align: center; }
    .badge { display: inline-block; background: #fef2f2; color: #991b1b; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; padding: 4px 12px; border-radius: 9999px; margin-bottom: 16px; }
    .code-box { background: #f8fafc; border: 2px dashed #cbd5e1; border-radius: 12px; padding: 20px; margin: 24px 0; text-align: center; }
    .code { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #0f172a; }
    .notice { font-size: 13px; color: #64748b; margin-top: 16px; }
    .footer { background: #f8fafc; padding: 20px 24px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b; text-align: center; }
    .alert-box { background: #eff6ff; border-left: 4px solid #3b82f6; padding: 12px 16px; text-align: left; margin-top: 20px; border-radius: 4px; font-size: 12px; color: #1e40af; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Clínica Salud &amp; Bienestar Integral</h1>
    </div>
    <div class="content">
      <span class="badge">Restablecer Contraseña</span>
      <h2 style="margin: 0 0 8px 0; font-size: 18px; color: #0f172a;">Solicitud de cambio de contraseña</h2>
      <p style="margin: 0; font-size: 14px; color: #475569;">
        Hemos recibido una solicitud para restablecer la contraseña de tu cuenta. Ingresa este código:
      </p>

      <div class="code-box">
        <div class="code">${codigo}</div>
      </div>

      <p class="notice">
        ⏱️ Este código vence en <strong>15 minutos</strong> y es de un solo uso.
      </p>

      <div class="alert-box">
        <strong>Aviso Importante:</strong> Este es un <strong>proyecto universitario de la UNSCH</strong> con fines de demostración académica. Si no solicitaste restablecer tu contraseña, ignora este mensaje; tu contraseña actual no cambiará.
      </div>
    </div>
    <div class="footer">
      Universidad Nacional de San Cristóbal de Huamanga (UNSCH) &bull; Ayacucho, Perú<br>
      Por tu seguridad, nunca compartas este código con terceros.
    </div>
  </div>
</body>
</html>`;

  const texto = `Clínica Salud & Bienestar Integral (UNSCH)
Restablecer contraseña

Tu código de recuperación de 6 dígitos es:
${codigo}

⏱️ Este código vence en 15 minutos y es de un solo uso.

AVISO: Este es un proyecto universitario de la UNSCH con fines de demostración académica. Si no fuiste tú quien solicitó restablecer la contraseña, ignora este mensaje.`;

  return { asunto, html, texto };
}
