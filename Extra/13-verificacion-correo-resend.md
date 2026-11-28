# Instrucciones — Verificación de correo con código (Resend) y recuperación de contraseña
## Proyecto: Sistema de Gestión Clínica (archivo Extra, LOTE 6)

Requiere los archivos 09–12 ya aplicados. Objetivo: que solo existan cuentas con un correo **real y accesible** para su dueño. Se verifica con un **código de 6 dígitos** enviado por correo (sin enlaces, para que nadie pueda imitarlo como phishing). El dominio ya está verificado en Resend (SPF/DKIM) y las variables `RESEND_API_KEY` y `EMAIL_FROM` ya existen en Render. **No pegues claves en el código ni en el repo.** No hagas `git push`, no ejecutes migraciones ni seeds contra producción: el dueño lo hace.

---

## 1. Reglas de oro
1. El código se guarda **solo hasheado** (HMAC-SHA256 con una clave del servidor, `EMAIL_CODE_PEPPER` en el entorno; si falta en producción, la aplicación no arranca). Nunca en texto plano, nunca en logs en producción.
2. Se genera con `crypto.randomInt(0, 1_000_000)` rellenado a 6 dígitos. Comparación en tiempo constante (`timingSafeEqual`).
3. Vence a los **15 minutos**, es de **un solo uso**, y se invalida tras **5 intentos fallidos**.
4. Anti-abuso: reenvío con espera de **60 s**, máximo **5 envíos por hora** por cuenta y por IP, y el guard de **Turnstile** de la fase 09 en registro y reenvío. Las respuestas de "reenviar" y "olvidé mi contraseña" son **siempre genéricas** ("Si el correo existe, enviamos un código") para no revelar qué correos están registrados.
5. El correo dice claramente que es un **proyecto universitario UNSCH de demostración** y "si no fuiste tú, ignora este mensaje".

## 2. Base de datos (migración nueva, no destructiva)
```prisma
enum PropositoCodigo { VERIFICAR_CORREO RESTABLECER_PASSWORD }

// Usuario
emailVerificadoEn DateTime?

model CodigoCorreo {
  id          String          @id @default(uuid())
  usuarioId   String
  proposito   PropositoCodigo
  codigoHash  String
  expiraEn    DateTime
  intentos    Int             @default(0)
  usadoEn     DateTime?
  creadoEn    DateTime        @default(now())
  usuario     Usuario         @relation(fields: [usuarioId], references: [id], onDelete: Cascade)
  @@index([usuarioId, proposito, creadoEn])
}
```
La migración **marca como verificadas (`emailVerificadoEn = now()`) todas las cuentas ya existentes** para no bloquear al administrador ni a las cuentas demo. Documenta esto en el README. Las cuentas `esDemo` nunca necesitan verificación.

## 3. Servicio de correo
- `EmailService` con una interfaz `enviar({ para, asunto, html, texto })` y dos implementaciones: **Resend** (paquete oficial `resend`, remitente `EMAIL_FROM`) y **Consola** (solo si `NODE_ENV !== 'production'`, imprime el código en el log de desarrollo). En pruebas se usa un mock.
- Si en producción falta `RESEND_API_KEY`, el registro responde `503 SERVICIO_CORREO_NO_DISPONIBLE` (falla cerrada, no deja crear cuentas sin verificar).
- Si Resend devuelve error o límite diario, responde un mensaje amable ("No pudimos enviar el correo, intenta en unos minutos"), registra el error **sin** incluir el código y deja evidencia en `AuditLog`.
- Plantilla HTML sencilla en español, con el código grande, vigencia de 15 minutos y el aviso universitario, más versión de texto plano. Colores neutros (sin depender de la paleta del tema).

## 4. Endpoints (todos con Turnstile, throttling y validación)
- `POST /auth/register` (ya existe): crea la cuenta con `emailVerificadoEn = null`, envía el código y responde `{ requiereVerificacion: true }`. **No** entrega tokens de sesión.
- `POST /auth/verificar-correo { email, codigo }`: valida, marca `emailVerificadoEn`, invalida códigos previos y entrega la sesión normal. Cuenta los intentos fallidos.
- `POST /auth/reenviar-codigo { email }`: respuesta genérica; respeta espera de 60 s y el tope por hora.
- `POST /auth/login` (ya existe): evalúa **primero** la contraseña. Si es correcta pero el correo no está verificado, responde `403 CORREO_NO_VERIFICADO` y envía un código nuevo (respetando la espera). Si la contraseña es incorrecta, se comporta como siempre (el bloqueo escalonado de la fase 09 sigue igual).
- `POST /auth/olvide-password { email }` y `POST /auth/restablecer-password { email, codigo, nuevaPassword }`: misma mecánica de código; la nueva contraseña cumple la política de la fase 09; al cambiarla se incrementa `tokenVersion` (cierra todas las sesiones) y se registra en `AuditLog`. Si la cuenta tiene 2FA, **sigue exigiendo 2FA** al iniciar sesión.
- Todas las variantes (`CORREO_VERIFICADO`, `CODIGO_ENVIADO`, `CODIGO_INCORRECTO`, `CODIGO_VENCIDO`, `PASSWORD_RESTABLECIDA`) quedan en `AuditLog` sin guardar el código.
- Variable `REQUIRE_EMAIL_VERIFICATION` (por defecto `true` en producción; `false` solo en pruebas/dev) para poder apagar la exigencia sin tocar código.

## 5. Interfaz
- Tras registrarse, pantalla **"Verifica tu correo"**: 6 casillas numéricas (`inputmode="numeric"`, `autocomplete="one-time-code"`, soporte de pegar, foco automático), temporizador "Reenviar en 60 s", botón "Cambiar correo", mensaje "Revisa también la carpeta de spam". Muestra el correo parcialmente oculto (`bi***@gmail.com`).
- Si el login devuelve `CORREO_NO_VERIFICADO`, llevar al usuario a esa misma pantalla.
- Enlace **"¿Olvidaste tu contraseña?"** en el login con el flujo de 2 pasos (código + nueva contraseña con botón mostrar/ocultar).
- Todo en modo claro y oscuro, con el tema y fondo actuales, textos legibles y errores claros (no solo "error").
- En **Usuarios y Roles** (admin): insignia "Correo verificado / sin verificar". **No se puede promover a ADMIN una cuenta sin correo verificado.**

## 6. Pruebas (CI en verde)
- Unitarias: generación y hash del código, vencimiento, un solo uso, bloqueo tras 5 intentos, espera de 60 s y tope por hora, respuestas genéricas (mismo cuerpo exista o no el correo), el código nunca aparece en logs.
- Integración: registro → código → verificación → sesión; login sin verificar → 403 y reenvío; recuperar contraseña invalida sesiones previas; promoción a ADMIN bloqueada sin verificación. Usa el mock de correo; **no** envíes correos reales en CI.
- Frontend: pantalla de código (pegar 6 dígitos, reenvío con cuenta regresiva, errores). E2E con API simulada: registro → verificación → panel; olvidé contraseña.

## 7. Tareas manuales del dueño (no del agente)
Probar con una cuenta real de Gmail y una de Hotmail/Outlook, revisar spam, confirmar que el correo llega desde `no-reply@clinicasaludbienestarintegral.site`, y tras el despliegue comprobar que su cuenta de administrador sigue entrando (quedó verificada por la migración).

## 8. Referencias para el informe
ISO/IEC 27001:2022 Anexo A 5.17 (información de autenticación) y 8.5 (autenticación segura); OWASP ASVS v4 capítulo 2 (autenticación, códigos de un solo uso y recuperación de credenciales) y OWASP Authentication/Forgot Password Cheat Sheets (respuestas genéricas contra enumeración de usuarios); RFC 7208 (SPF), RFC 6376 (DKIM) y RFC 7489 (DMARC) por la configuración de correo en Cloudflare + Resend; Ley N.° 29733 (finalidad y minimización: el correo se usa solo para verificar y recuperar la cuenta).
